// ========================================
// IDIOMA PT / EN
// Troca os textos da página usando o dicionário de traducoes.js,
// inclusive os que os outros scripts criam depois.
// ========================================

(function() {
    'use strict';

    const botao = document.getElementById('idiomaToggle');
    const dicionario = window.TRADUCOES;
    if (!botao || !dicionario) return;

    const ATRIBUTOS = ['aria-label', 'placeholder', 'alt', 'content'];
    const IGNORAR = 'script, style, .material-icons, #pokeJson, #idiomaToggle, .idioma-cortina';
    const originais = new WeakMap(); // nó -> { atributo: { pt, en } }
    const reduzMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let idioma = 'pt';
    let trocando = false;

    function traduzirLinha(linha) {
        const chave = linha.replace(/\s+/g, ' ').trim();
        if (!chave) return linha;

        let traducao = Object.hasOwn(dicionario.textos, chave) ? dicionario.textos[chave] : null;
        if (traducao === null) {
            const padrao = dicionario.padroes.find(([regex]) => regex.test(chave));
            if (!padrao) return linha;
            traducao = chave.replace(padrao[0], padrao[1]);
        }
        // Mantém os espaços das pontas
        return linha.match(/^\s*/)[0] + traducao + linha.match(/\s*$/)[0];
    }

    function traduzir(texto) {
        const inteiro = traduzirLinha(texto);
        if (inteiro !== texto || !texto.includes('\n')) return inteiro;
        return texto.split('\n').map(traduzirLinha).join('\n'); // log do modo hacker
    }

    // Aplica o idioma atual a um texto ou atributo, guardando o original
    function aplicar(no, campo) {
        const ehTexto = campo === 'texto';
        const valor = ehTexto ? no.nodeValue : no.getAttribute(campo);
        if (!valor) return;

        const registro = originais.get(no) ?? {};
        const salvo = registro[campo];
        // Se o valor não é a nossa tradução, outro script escreveu um texto novo
        const portugues = salvo && valor === salvo.en ? salvo.pt : valor;
        const ingles = traduzir(portugues);
        if (ingles === portugues) return;

        registro[campo] = { pt: portugues, en: ingles };
        originais.set(no, registro);

        const novo = idioma === 'en' ? ingles : portugues;
        if (novo === valor) return;
        if (ehTexto) no.nodeValue = novo;
        else no.setAttribute(campo, novo);
    }

    function percorrer(raiz) {
        if (raiz.nodeType === Node.TEXT_NODE) {
            if (!raiz.parentElement?.closest(IGNORAR)) aplicar(raiz, 'texto');
            return;
        }
        if (raiz.nodeType !== Node.ELEMENT_NODE) return;

        [raiz, ...raiz.querySelectorAll('*')].forEach(elemento => {
            if (elemento.closest(IGNORAR)) return;
            ATRIBUTOS.forEach(atributo => {
                if (elemento.hasAttribute(atributo)) aplicar(elemento, atributo);
            });
            elemento.childNodes.forEach(filho => {
                if (filho.nodeType === Node.TEXT_NODE) aplicar(filho, 'texto');
            });
        });
    }

    function atualizarPagina() {
        document.documentElement.lang = idioma === 'en' ? 'en' : 'pt-br';
        percorrer(document.documentElement);

        botao.classList.toggle('em-ingles', idioma === 'en');
        botao.setAttribute('aria-label', idioma === 'en' ? 'Mudar para português' : 'Switch to English');
    }

    // Textos criados ou alterados depois (projetos, Pokédex, conquistas...)
    new MutationObserver(mudancas => {
        mudancas.forEach(m => {
            if (m.type === 'childList') m.addedNodes.forEach(percorrer);
            else if (m.type === 'characterData') percorrer(m.target);
            else if (!m.target.closest(IGNORAR)) aplicar(m.target, m.attributeName);
        });
    }).observe(document.documentElement, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ATRIBUTOS
    });

    function definir(novo) {
        idioma = novo;
        atualizarPagina();
        try {
            localStorage.setItem('idioma', idioma);
        } catch (e) {}
    }

    // ----- Cortina de transição -----
    const cortina = document.createElement('div');
    cortina.className = 'idioma-cortina';
    cortina.setAttribute('aria-hidden', 'true');
    const saudacao = document.createElement('strong');
    const legenda = document.createElement('span');
    cortina.append(saudacao, legenda);
    document.body.appendChild(cortina);

    const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));

    async function trocar() {
        if (trocando) return;
        const novo = idioma === 'pt' ? 'en' : 'pt';

        if (reduzMovimento) {
            definir(novo);
            return;
        }

        trocando = true;
        saudacao.textContent = novo === 'en' ? 'Hello!' : 'Olá!';
        legenda.textContent = novo === 'en' ? 'Now speaking English' : 'Agora em português';
        cortina.className = 'idioma-cortina entrando';
        await esperar(450);
        definir(novo); // troca enquanto a tela está coberta
        await esperar(550);
        cortina.className = 'idioma-cortina saindo';
        await esperar(450);
        cortina.className = 'idioma-cortina';
        trocando = false;
    }

    botao.addEventListener('click', trocar);

    // ?lang=en no link abre direto em inglês (bom para mandar a recrutadores)
    const pedido = new URLSearchParams(window.location.search).get('lang');
    let salvo = null;
    try {
        salvo = localStorage.getItem('idioma');
    } catch (e) {}
    const inicial = pedido ?? salvo;
    idioma = inicial === 'en' ? 'en' : 'pt';
    atualizarPagina();
})();
