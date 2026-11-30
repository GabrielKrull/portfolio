// ========================================
// MODO HACKER
// Só liga quando o botão do rodapé é apertado (não fica salvo)
// ========================================

(function() {
    'use strict';

    const root = document.documentElement;
    const botao = document.getElementById('hackerToggle');
    const canvas = document.getElementById('matrix');
    const boot = document.getElementById('boot');
    const log = document.getElementById('boot-log');
    if (!botao || !canvas || !boot || !log) return;

    const reduzMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    const TAMANHO = 16;
    const SIMBOLOS = '01<>/{}[]$#=+*;アイウエオカキクケコ';
    let colunas = [];
    let chuva = null;
    let bootTimer = null;

    // Botão de saída fixo
    const sair = document.createElement('button');
    sair.type = 'button';
    sair.className = 'hacker-exit';
    sair.textContent = '[x] sair do terminal';
    sair.addEventListener('click', desligar);
    document.body.appendChild(sair);

    function ajustarCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        colunas = Array.from(
            { length: Math.ceil(canvas.width / TAMANHO) },
            () => Math.floor(Math.random() * canvas.height / TAMANHO)
        );
    }

    function desenhar() {
        // Apaga aos poucos mantendo o canvas transparente
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#39ff14';
        ctx.font = `${TAMANHO}px monospace`;

        colunas.forEach((linha, i) => {
            const simbolo = SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)];
            ctx.fillText(simbolo, i * TAMANHO, linha * TAMANHO);
            const fim = linha * TAMANHO > canvas.height && Math.random() > 0.975;
            colunas[i] = fim ? 0 : linha + 1;
        });
    }

    function iniciarChuva() {
        if (reduzMovimento) return;
        ajustarCanvas();
        clearInterval(chuva);
        chuva = setInterval(desenhar, 60);
        window.addEventListener('resize', ajustarCanvas);
    }

    function pararChuva() {
        clearInterval(chuva);
        window.removeEventListener('resize', ajustarCanvas);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    function fecharBoot() {
        clearTimeout(bootTimer);
        boot.classList.remove('running');
        boot.onclick = null;
    }

    function rodarBoot() {
        const linhas = [
            '> iniciando terminal...',
            '> carregando kernel ............ OK',
            '> montando /portfolio .......... OK',
            '> descriptografando projetos ... OK',
            '> acesso liberado. bem-vindo, visitante_'
        ];
        let i = 0;
        log.textContent = '';
        boot.classList.add('running');
        boot.onclick = fecharBoot; // clique pula a animação

        (function proxima() {
            if (i < linhas.length) {
                log.textContent += linhas[i++] + '\n';
                bootTimer = setTimeout(proxima, 280);
            } else {
                bootTimer = setTimeout(fecharBoot, 500);
            }
        })();
    }

    function atualizarBotao(ativo) {
        botao.setAttribute('aria-pressed', String(ativo));
        botao.querySelector('.hacker-btn-label').textContent =
            ativo ? 'Voltar ao normal' : 'Ativar modo hacker';
    }

    function ligar() {
        root.setAttribute('data-mode', 'hacker');
        atualizarBotao(true);
        if (!reduzMovimento) rodarBoot();
        window.scrollTo({ top: 0, behavior: 'instant' });
        iniciarChuva();
    }

    function desligar() {
        fecharBoot();
        pararChuva();
        root.removeAttribute('data-mode');
        atualizarBotao(false);
    }

    botao.addEventListener('click', () => {
        if (root.getAttribute('data-mode') === 'hacker') desligar();
        else ligar();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && boot.classList.contains('running')) fecharBoot();
    });
})();
