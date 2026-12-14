// ========================================
// CONQUISTAS
// O progresso fica salvo no navegador do visitante (localStorage)
// ========================================

(function() {
    'use strict';

    const CHAVE = 'conquistas';
    const META_POKEMON = 5;

    const CONQUISTAS = [
        { id: 'tema', icone: 'contrast', nome: 'Lado Sombrio da Força', dica: 'Troque o tema do site.' }, // Star Wars
        { id: 'projeto', icone: 'code', nome: 'Elementar, meu caro Watson', dica: 'Abra um dos projetos.' }, // Sherlock Holmes
        { id: 'pokemon', icone: 'catching_pokemon', nome: 'Temos que pegar!', dica: `Encontre ${META_POKEMON} Pokémon diferentes na Pokédex.` }, // Pokémon
        { id: 'json', icone: 'data_object', nome: 'O que tem na caixa?!', dica: 'Veja os dados que a API respondeu.' }, // Seven
        { id: 'curriculo', icone: 'description', nome: 'Arquivo X', dica: 'Abra ou baixe o currículo.' }, // Arquivo X
        { id: 'fim', icone: 'flag', nome: 'Ao infinito e além', dica: 'Chegue até o final da página.' }, // Toy Story
        { id: 'hacker', icone: 'terminal', nome: 'Pílula vermelha', dica: 'Descubra o outro lado do portfólio.' }, // Matrix
        { id: 'contato', icone: 'handshake', nome: 'Uma proposta irrecusável', dica: 'Use um dos meios de contato.' } // O Poderoso Chefão
    ];

    function carregar() {
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE));
            return {
                feitas: new Set(Array.isArray(salvo?.feitas) ? salvo.feitas : []),
                pokemons: new Set(Array.isArray(salvo?.pokemons) ? salvo.pokemons : [])
            };
        } catch (e) {
            return { feitas: new Set(), pokemons: new Set() };
        }
    }

    let estado = carregar();

    function salvar() {
        try {
            localStorage.setItem(CHAVE, JSON.stringify({
                feitas: [...estado.feitas],
                pokemons: [...estado.pokemons]
            }));
        } catch (e) {} // sem armazenamento, vale só durante a visita
    }

    function criar(tag, classe, texto) {
        const novo = document.createElement(tag);
        if (classe) novo.className = classe;
        if (texto !== undefined) novo.textContent = texto;
        return novo;
    }

    function icone(nome) {
        const novo = criar('span', 'material-icons', nome);
        novo.setAttribute('aria-hidden', 'true');
        return novo;
    }

    // ----- Botão flutuante -----
    const botao = criar('button', 'conquistas-botao');
    botao.type = 'button';
    botao.setAttribute('aria-expanded', 'false');
    botao.setAttribute('aria-controls', 'conquistas-painel');
    const contador = criar('span');
    botao.append(icone('emoji_events'), contador);

    // ----- Painel -----
    const painel = criar('div', 'conquistas-painel');
    painel.id = 'conquistas-painel';
    painel.setAttribute('role', 'dialog');
    painel.setAttribute('aria-labelledby', 'conquistas-titulo');
    painel.hidden = true;

    const topo = criar('div', 'conquistas-topo');
    const titulo = criar('h2', 'conquistas-titulo', 'Conquistas');
    titulo.id = 'conquistas-titulo';
    const fechar = criar('button', 'conquistas-fechar');
    fechar.type = 'button';
    fechar.setAttribute('aria-label', 'Fechar conquistas');
    fechar.appendChild(icone('close'));
    topo.append(titulo, fechar);

    const resumo = criar('p', 'conquistas-resumo');
    const barra = criar('div', 'conquistas-barra');
    barra.setAttribute('aria-hidden', 'true');
    const preenchimento = criar('span');
    barra.appendChild(preenchimento);
    const lista = criar('ul', 'conquistas-lista');
    const zerar = criar('button', 'conquistas-zerar', 'Recomeçar do zero');
    zerar.type = 'button';
    painel.append(topo, resumo, barra, lista, zerar);

    // ----- Aviso de conquista desbloqueada -----
    const aviso = criar('div', 'conquistas-aviso');
    aviso.setAttribute('role', 'status');

    document.body.append(botao, painel, aviso);

    function desenhar() {
        const feitas = CONQUISTAS.filter(c => estado.feitas.has(c.id)).length;
        const total = CONQUISTAS.length;

        contador.textContent = `${feitas}/${total}`;
        botao.setAttribute('aria-label', `Conquistas: ${feitas} de ${total}`);
        resumo.textContent = feitas === total
            ? 'Você zerou o portfólio! 🎉'
            : `${feitas} de ${total} desbloqueadas`;
        preenchimento.style.width = `${(feitas / total) * 100}%`;

        lista.replaceChildren(...CONQUISTAS.map(c => {
            const feita = estado.feitas.has(c.id);
            const item = criar('li', 'conquista' + (feita ? ' feita' : ''));
            const texto = criar('div');
            let dica = c.dica;
            if (c.id === 'pokemon' && !feita) dica += ` (${estado.pokemons.size}/${META_POKEMON})`;
            texto.append(criar('strong', '', c.nome), criar('span', '', dica));
            item.append(icone(feita ? c.icone : 'lock'), texto);
            if (feita) item.appendChild(criar('span', 'sr-only', 'Desbloqueada'));
            return item;
        }));
    }

    const fila = [];
    let avisando = false;

    function proximoAviso() {
        const mensagem = fila.shift();
        avisando = Boolean(mensagem);
        if (!mensagem) return;

        const texto = criar('div');
        texto.append(criar('span', '', mensagem.rotulo), criar('strong', '', mensagem.nome));
        aviso.replaceChildren(icone(mensagem.icone), texto);
        aviso.classList.add('visivel-aviso');

        setTimeout(() => {
            aviso.classList.remove('visivel-aviso');
            setTimeout(proximoAviso, 350);
        }, 2800);
    }

    function avisar(rotulo, nome, nomeIcone) {
        fila.push({ rotulo, nome, icone: nomeIcone });
        if (!avisando) proximoAviso();
    }

    function desbloquear(id) {
        const conquista = CONQUISTAS.find(c => c.id === id);
        if (!conquista || estado.feitas.has(id)) return;

        estado.feitas.add(id);
        salvar();
        desenhar();
        avisar('Conquista desbloqueada', conquista.nome, conquista.icone);

        if (CONQUISTAS.every(c => estado.feitas.has(c.id))) {
            avisar('Todas as conquistas', 'Você zerou o portfólio!', 'emoji_events');
        }
    }

    function abrirPainel(abrir) {
        painel.hidden = !abrir;
        botao.setAttribute('aria-expanded', String(abrir));
        if (abrir) fechar.focus();
    }

    botao.addEventListener('click', () => abrirPainel(painel.hidden));
    fechar.addEventListener('click', () => {
        abrirPainel(false);
        botao.focus();
    });
    zerar.addEventListener('click', () => {
        estado = { feitas: new Set(), pokemons: new Set() };
        salvar();
        desenhar();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !painel.hidden) {
            abrirPainel(false);
            botao.focus();
        }
    });

    // ----- Gatilhos -----
    const GATILHOS = [
        ['#modoClaroEscuro', 'tema'],
        ['.project-card a', 'projeto'],
        ['a[href$=".pdf"]', 'curriculo'],
        ['#hackerToggle', 'hacker'],
        ['a[href^="mailto:"], a[href*="linkedin.com"]', 'contato']
    ];

    // Fase de captura: o clique conta mesmo se outro script interromper o evento
    document.addEventListener('click', e => {
        if (!painel.hidden && !painel.contains(e.target) && !botao.contains(e.target)) {
            abrirPainel(false);
        }
        GATILHOS.forEach(([seletor, id]) => {
            if (e.target.closest(seletor)) desbloquear(id);
        });
    }, true);

    document.querySelector('.poke-request details')?.addEventListener('toggle', e => {
        if (e.target.open) desbloquear('json');
    });

    // Disparado por pokedex.js quando o visitante busca um Pokémon
    document.addEventListener('pokemon:visto', e => {
        if (estado.feitas.has('pokemon')) return;
        estado.pokemons.add(e.detail);
        salvar();
        desenhar();
        if (estado.pokemons.size >= META_POKEMON) desbloquear('pokemon');
    });

    const fim = document.querySelector('.footer-bottom');
    if (fim) {
        const observador = new IntersectionObserver(entradas => {
            // Exige rolagem, para não contar numa tela que já mostra a página inteira
            if (entradas.some(e => e.isIntersecting) && window.scrollY > 0) {
                desbloquear('fim');
            }
        }, { threshold: 0.5 });
        observador.observe(fim);
    }

    desenhar();
})();
