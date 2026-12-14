// ========================================
// INTERACTIVITY UPGRADE - Gabriel Krull Portfolio
// Animações e Navegação
// ========================================

(function() {
    'use strict';
    
    // Detect prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    // ========================================
    // SCROLL REVEAL
    // ========================================
    function initScrollReveal() {
        if (prefersReducedMotion) {
            // Show all elements immediately
            document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
                el.classList.add('active');
            });
            return;
        }
        
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);
        
        document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
            observer.observe(el);
        });
    }
    
    // ========================================
    // ACTIVE NAV LINK ON SCROLL
    // ========================================
    function initActiveNavLink() {
        const sections = ['inicio', 'projetos', 'sobre', 'curriculo', 'contato']
            .map(id => document.getElementById(id))
            .filter(Boolean);
        const navLinks = document.querySelectorAll('.nav-link');

        function update() {
            const line = window.innerHeight * 0.4;
            let current = 'inicio';
            sections.forEach(section => {
                if (section.getBoundingClientRect().top <= line) current = section.id;
            });
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
                current = 'contato';
            }
            navLinks.forEach(link => {
                link.classList.toggle('active', link.getAttribute('href') === '#' + current);
            });
        }

        window.addEventListener('scroll', update, { passive: true });
        update();
    }

    // ========================================
    // SMOOTH SCROLL FOR NAV LINKS
    // ========================================
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                const href = this.getAttribute('href');
                if (href === '#') return;
                
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    const headerHeight = document.querySelector('.header')?.offsetHeight || 80;
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
    
    // ========================================
    // COPY EMAIL FUNCTIONALITY
    // ========================================
    function initCopyEmail() {
        const toast = document.getElementById('toast');
        let timer = null;

        document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
            link.addEventListener('click', () => {
                if (!navigator.clipboard || !toast) return;
                // Só o endereço, sem assunto/corpo; o texto e o ícone do link ficam intactos
                const email = link.getAttribute('href').replace('mailto:', '').split('?')[0];
                navigator.clipboard.writeText(email).then(() => {
                    toast.textContent = 'E-mail copiado: ' + email;
                    toast.classList.add('show');
                    clearTimeout(timer);
                    timer = setTimeout(() => toast.classList.remove('show'), 2500);
                }).catch(() => {});
            });
        });
    }

    // ========================================
    // INITIALIZE ALL
    // ========================================
    function init() {
        initScrollReveal();
        initActiveNavLink();
        initSmoothScroll();
        initCopyEmail();
    }
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();
