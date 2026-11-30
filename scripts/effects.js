// ========================================
// EFEITOS: progresso, brilho, faixa e cascatas
// Roda depois de script.js (usa habilidades e os cards já criados)
// ========================================

(function() {
    'use strict';

    const root = document.documentElement;
    const reduzMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Índice para animar em sequência
    ['#lista-habilidades', '#lista-projetos'].forEach(seletor => {
        document.querySelectorAll(seletor + ' > *').forEach((el, i) => el.style.setProperty('--i', i));
    });

    // Faixa de tecnologias: duas metades iguais para o loop não ter emenda
    const faixa = document.getElementById('marquee-track');
    if (faixa) {
        const metade = [...habilidades, ...habilidades, ...habilidades]
            .map(nome => `<span class="marquee-item">${nome}</span>`)
            .join('');
        faixa.innerHTML = metade + metade;
    }

    // Barra de progresso
    function atualizarProgresso() {
        const total = root.scrollHeight - window.innerHeight;
        root.style.setProperty('--progress', total > 0 ? window.scrollY / total : 0);
    }
    window.addEventListener('scroll', atualizarProgresso, { passive: true });
    window.addEventListener('resize', atualizarProgresso);
    atualizarProgresso();

    // Brilho que segue o mouse no hero e nos cards
    function seguirMouse(el, x, y) {
        if (!el || reduzMovimento) return;
        el.addEventListener('pointermove', e => {
            const r = el.getBoundingClientRect();
            el.style.setProperty(x, `${e.clientX - r.left}px`);
            el.style.setProperty(y, `${e.clientY - r.top}px`);
        });
    }
    seguirMouse(document.querySelector('.hero'), '--hx', '--hy');
    document.querySelectorAll('.project-card').forEach(card => seguirMouse(card, '--mx', '--my'));

    // Reinicia uma animação de destaque
    function destacar(el) {
        if (!el) return;
        el.classList.remove('destaque');
        void el.offsetWidth;
        el.classList.add('destaque');
        setTimeout(() => el.classList.remove('destaque'), 1500);
    }

    // "Habilidades" no menu: no desktop elas já estão na tela, então pisca
    document.querySelectorAll('a[href="#habilidades"]').forEach(link => {
        link.addEventListener('click', () => destacar(document.getElementById('habilidades')));
    });

    // Botão "Fazer o quiz"
    const btnPerfil = document.getElementById('btn-ver-perfil');
    if (btnPerfil) {
        btnPerfil.addEventListener('click', () => {
            const quiz = document.getElementById('quiz');
            quiz.scrollIntoView({ behavior: reduzMovimento ? 'auto' : 'smooth', block: 'center' });
            destacar(quiz);
            document.getElementById('btn-visual').focus({ preventScroll: true });
        });
    }
})();
