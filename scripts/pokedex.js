// ========================================
// POKÉDEX AO VIVO - demonstração de consumo de API (PokéAPI)
// ========================================

(function() {
    'use strict';

    const modulo = document.getElementById('pokedex');
    if (!modulo) return;

    const API = 'https://pokeapi.co/api/v2/pokemon/';
    const TOTAL = 1025; // último número da Pokédex nacional

    const TIPOS = {
        normal: ['Normal', '#c6c6a7'], fire: ['Fogo', '#f5ac78'], water: ['Água', '#9db7f5'],
        electric: ['Elétrico', '#fae078'], grass: ['Planta', '#a7db8d'], ice: ['Gelo', '#bce6e6'],
        fighting: ['Lutador', '#e8958f'], poison: ['Venenoso', '#d8a0d8'], ground: ['Terrestre', '#ebd69d'],
        flying: ['Voador', '#c6b7f5'], psychic: ['Psíquico', '#fa92b2'], bug: ['Inseto', '#c6d16e'],
        rock: ['Pedra', '#d1c17d'], ghost: ['Fantasma', '#b9a9d6'], dragon: ['Dragão', '#b29cfa'],
        dark: ['Sombrio', '#c4b0a2'], steel: ['Aço', '#d1d1e0'], fairy: ['Fada', '#f4bdc9']
    };

    const STATS = {
        'hp': 'HP', 'attack': 'Ataque', 'defense': 'Defesa',
        'special-attack': 'Atq. especial', 'special-defense': 'Def. especial', 'speed': 'Velocidade'
    };

    const el = id => document.getElementById(id);
    const form = el('formPoke');
    const input = el('inputNomePoke');
    const status = el('pokeStatus');
    const cartao = el('mostrarPoke');
    const imagem = el('pokeImg');
    const anterior = el('pokeAnterior');
    const proximo = el('pokeProximo');

    const cache = new Map();
    let atual = null;
    let pedido = null; // permite cancelar a busca anterior
    let jaBuscou = false;

    function mostrarStatus(texto, tipo) {
        status.textContent = texto;
        status.className = 'poke-status' + (tipo ? ' ' + tipo : '');
    }

    function mostrarRequisicao(termo, resultado) {
        el('pokeRequest').textContent = `GET /api/v2/pokemon/${termo}`;
        el('pokeResponse').textContent = resultado;
    }

    function criar(tag, classe, texto) {
        const novo = document.createElement(tag);
        if (classe) novo.className = classe;
        if (texto !== undefined) novo.textContent = texto;
        return novo;
    }

    function desenhar(dados) {
        atual = dados;
        const nome = dados.name.replace(/-/g, ' ');
        const arte = dados.sprites.other?.['official-artwork']?.front_default ?? dados.sprites.front_default;

        imagem.hidden = !arte;
        if (arte) imagem.src = arte;
        imagem.alt = arte ? `Ilustração de ${nome}` : '';

        el('pokeNumero').textContent = '#' + String(dados.id).padStart(4, '0');
        el('pokeNome').textContent = nome;

        el('pokeTipos').replaceChildren(...dados.types.map(({ type }) => {
            const [rotulo, cor] = TIPOS[type.name] ?? [type.name, '#d1d1d1'];
            const item = criar('li', 'poke-type', rotulo);
            item.style.backgroundColor = cor;
            return item;
        }));

        // A API devolve altura em decímetros e peso em hectogramas
        const numero = valor => (valor / 10).toLocaleString('pt-BR');
        el('pokeAltura').textContent = `${numero(dados.height)} m`;
        el('pokePeso').textContent = `${numero(dados.weight)} kg`;

        el('pokeStats').replaceChildren(...dados.stats.map(({ stat, base_stat }) => {
            const linha = criar('li', 'poke-stat');
            const barra = criar('span', 'poke-bar');
            barra.setAttribute('aria-hidden', 'true');
            const preenchimento = criar('span');
            preenchimento.style.width = `${Math.min(base_stat / 180, 1) * 100}%`;
            barra.appendChild(preenchimento);
            linha.append(criar('span', '', STATS[stat.name] ?? stat.name), barra, criar('strong', '', base_stat));
            return linha;
        }));

        el('pokeJson').textContent = JSON.stringify({
            id: dados.id,
            name: dados.name,
            height: dados.height,
            weight: dados.weight,
            types: dados.types.map(t => t.type.name),
            stats: Object.fromEntries(dados.stats.map(s => [s.stat.name, s.base_stat]))
        }, null, 2);

        // Formas alternativas têm id acima do total e ficam sem navegação
        anterior.disabled = dados.id <= 1 || dados.id > TOTAL;
        proximo.disabled = dados.id >= TOTAL;
        cartao.hidden = false;
    }

    // Avisa as conquistas (a carga automática não conta)
    function registrarVisto(id) {
        document.dispatchEvent(new CustomEvent('pokemon:visto', { detail: id }));
    }

    async function buscar(termo, automatico = false) {
        termo = String(termo).trim().toLowerCase();
        jaBuscou = true;
        pedido?.abort();
        pedido = new AbortController();
        const { signal } = pedido;

        if (cache.has(termo)) {
            desenhar(cache.get(termo));
            if (!automatico) registrarVisto(atual.id);
            cartao.classList.remove('carregando');
            mostrarRequisicao(termo, 'em cache');
            mostrarStatus(`${atual.name} carregado.`, 'sr-only');
            return;
        }

        mostrarStatus('Buscando...');
        mostrarRequisicao(termo, 'aguardando...');
        cartao.classList.add('carregando');
        const inicio = performance.now();

        try {
            const resposta = await fetch(API + encodeURIComponent(termo), { signal });
            const tempo = Math.round(performance.now() - inicio);
            mostrarRequisicao(termo, `${resposta.status} · ${tempo} ms`);

            if (resposta.status === 404) {
                cartao.hidden = true;
                mostrarStatus('Nenhum Pokémon com esse nome ou número. Confira a escrita.', 'erro');
                return;
            }
            if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

            const dados = await resposta.json();
            if (signal.aborted) return;
            cache.set(termo, dados);
            desenhar(dados);
            if (!automatico) registrarVisto(dados.id);
            mostrarStatus(`${dados.name} carregado.`, 'sr-only');
        } catch (erro) {
            if (signal.aborted) return;
            mostrarRequisicao(termo, 'falhou');
            mostrarStatus('Não consegui falar com a PokéAPI. Tente de novo em instantes.', 'erro');
        } finally {
            if (!signal.aborted) cartao.classList.remove('carregando');
        }
    }

    form.addEventListener('submit', e => {
        e.preventDefault();
        // Aceita "Mr Mime", "#25" etc.
        const termo = input.value.trim().toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^a-z0-9-]/g, '')
            .replace(/^0+(?=\d)/, '');

        if (!termo) {
            input.classList.add('input-erro');
            setTimeout(() => input.classList.remove('input-erro'), 600);
            input.focus();
            return;
        }
        buscar(termo);
    });

    modulo.querySelectorAll('[data-poke]').forEach(botao => {
        botao.addEventListener('click', () => buscar(botao.dataset.poke));
    });

    el('pokeAleatorio').addEventListener('click', () => buscar(1 + Math.floor(Math.random() * TOTAL)));
    anterior.addEventListener('click', () => atual && buscar(atual.id - 1));
    proximo.addEventListener('click', () => atual && buscar(atual.id + 1));

    // Só chama a API quando a seção está chegando na tela
    const observador = new IntersectionObserver(entradas => {
        if (!entradas.some(e => e.isIntersecting)) return;
        observador.disconnect();
        if (!jaBuscou) buscar('pikachu', true);
    }, { rootMargin: '200px' });
    observador.observe(modulo);
})();
