// ========================================
// TEMA CLARO / ESCURO
// ========================================

const btnTema = document.getElementById('modoClaroEscuro');
const htmlEl = document.documentElement;

if (btnTema) {
    const icon = btnTema.querySelector('.material-icons');

    function atualizarBotaoTema() {
        const escuro = htmlEl.getAttribute('data-theme') === 'dark';
        icon.textContent = escuro ? 'light_mode' : 'dark_mode';
        btnTema.setAttribute('aria-label', escuro ? 'Ativar tema claro' : 'Ativar tema escuro');
    }

    btnTema.addEventListener('click', () => {
        const novoTema = htmlEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        htmlEl.setAttribute('data-theme', novoTema);
        localStorage.setItem('theme', novoTema);
        atualizarBotaoTema();
    });

    atualizarBotaoTema();
}

// ========================================
// MENU HAMBURGER (MOBILE)
// ========================================

const menuBurger = document.getElementById("menu-burger");
const menuNav = document.getElementById("menu");

if (menuBurger && menuNav) {
    menuBurger.addEventListener("click", () => {
        menuBurger.classList.toggle("active");
        const aberto = menuNav.classList.toggle("open");
        menuBurger.setAttribute("aria-expanded", String(aberto));
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && menuNav.classList.contains("open")) menuBurger.click();
    });

    // Fecha menu ao clicar em link
    menuNav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            menuBurger.classList.remove("active");
            menuNav.classList.remove("open");
            menuBurger.setAttribute("aria-expanded", "false");
        });
    });
}

// ========================================
// HABILIDADES
// ========================================

let habilidades = ["HTML", "CSS", "JS", "Python", "SQL", "Java", "Linux"];

const listaHabilidades = document.getElementById("lista-habilidades");

const iconesHabilidades = {
    HTML: "code",
    CSS: "palette",
    JS: "javascript",
    Python: "terminal",
    SQL: "storage",
    Java: "coffee",
    Linux: "laptop"
};

if (listaHabilidades) {
    listaHabilidades.innerHTML = '';
    for (let i = 0; i < habilidades.length; i++) {
        const skillItem = document.createElement("div");
        skillItem.classList.add("skill-item");
        skillItem.innerHTML = `
            <span class="material-icons skill-icon">${iconesHabilidades[habilidades[i]] ?? "star"}</span>
            <span class="skill-name">${habilidades[i]}</span>
        `;
        listaHabilidades.appendChild(skillItem);
    }
}

// ========================================
// PROJETOS
// ========================================

let projetos = [
    {
        nome: "EstaciON",
        categoria: "APLICAÇÃO DESKTOP",
        descricao: "Aplicação desktop feita para controle de estacionamento, com interface gráfica, banco de dados e gerador de relatórios.",
        tecnologias: ["Python", "Tkinter", "SQLite", "fpdf2"],
        link: "https://github.com/GabrielKrull/EstaciON",
        imagem: "img/estacion-app.png",
        posicao: "left top"
    },
    {
        nome: "FrameForge",
        categoria: "APLICAÇÃO DESKTOP",
        descricao: "Aplicativo nativo para Windows que recebe vídeo e áudio de placas de captura HDMI por USB, com preview de baixa latência, diagnóstico de FPS e saída por câmera virtual para o OBS Studio.",
        tecnologias: ["C++", "Windows", "OBS Studio"],
        link: "https://github.com/GabrielKrull/FrameForge",
        imagem: "img/frameforge-app.webp"
    },
    {
        nome: "Agência Dany Beer",
        categoria: "LANDING PAGE",
        descricao: "Landing page do ponto parceiro de logística do Mercado Livre Dany Beer Conveniência, com retirada de compras, despacho de vendas e devoluções.",
        tecnologias: ["React", "Vite", "JavaScript"],
        link: "https://github.com/GabrielKrull/Agencia-Dany-Beer",
        imagem: "img/dany-beer-site.png"
    },
    {
        nome: "ResET",
        categoria: "APLICAÇÃO WEB",
        descricao: "Um espaço privado que criei para mim e meus amigos conversarmos, trocarmos mensagens e nos encontrarmos por voz. O acesso é restrito ao nosso grupo e somente por convite.",
        tecnologias: ["Chat", "Sala de voz", "Cloudflare Workers"],
        link: "https://reset-api.bielpoow.workers.dev/",
        imagem: "img/reset-app.png"
    }
];

const listaProjetos = document.getElementById("lista-projetos");

if (listaProjetos) {
    listaProjetos.innerHTML = '';
    for (let i = 0; i < projetos.length; i++) {
        const card = document.createElement("article");
        card.classList.add("project-card");
        card.innerHTML = `
            <div class="project-card-image">
                ${projetos[i].imagem
                    ? `<img src="${projetos[i].imagem}" alt="Tela do ${projetos[i].nome}" class="project-card-shot" loading="lazy"${projetos[i].posicao ? ` style="object-position:${projetos[i].posicao}"` : ''}>`
                    : `<div class="project-card-placeholder">
                    <span class="project-placeholder-initials">${projetos[i].nome.substring(0, 2).toUpperCase()}</span>
                </div>`}
                <a href="${projetos[i].link}" target="_blank" rel="noopener noreferrer" class="project-card-arrow" aria-label="Ver projeto ${projetos[i].nome}">
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M6.75 11.25L11.25 6.75M11.25 6.75H6.75M11.25 6.75V11.25" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </a>
            </div>
            <div class="project-card-content">
                <span class="project-card-category">${projetos[i].categoria}</span>
                <h3 class="project-card-title">${projetos[i].nome}</h3>
                <p class="project-card-desc">${projetos[i].descricao}</p>
                <ul class="project-tags">${projetos[i].tecnologias.map(t => `<li>${t}</li>`).join('')}</ul>
                <a href="${projetos[i].link}" target="_blank" rel="noopener noreferrer" class="project-card-link">
                    <span>Ver projeto</span>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3.333 8H12.667M12.667 8L8 3.333M12.667 8L8 12.667" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </a>
            </div>
        `;
        listaProjetos.appendChild(card);
    }
}
