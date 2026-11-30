// ========================================
// INTERACTIVITY UPGRADE - Gabriel Krull Portfolio
// Animações, Eye Tracker, Navegação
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
        const sections = ['inicio', 'projetos', 'sobre', 'contato']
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
    // EYE TRACKER - Inspired by hancore.dev
    // ========================================
    function initEyeTracker() {
        if (prefersReducedMotion || window.innerWidth < 968) {
            return;
        }
        
        const eyeTracker = document.getElementById('eyeTracker');
        const heroVisualTrigger = document.getElementById('hero-visual-trigger');
        
        if (!eyeTracker || !heroVisualTrigger) {
            return;
        }
        
        let mouseX = 0, mouseY = 0;
        let currentX = 0, currentY = 0;
        let isInZone = false;
        let animationId = null;
        
        heroVisualTrigger.addEventListener('mouseenter', () => {
            isInZone = true;
            eyeTracker.classList.add('active');
            if (!animationId) {
                startTracking();
            }
        });
        
        heroVisualTrigger.addEventListener('mouseleave', () => {
            isInZone = false;
            eyeTracker.classList.remove('active');
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        });
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });
        
        function startTracking() {
            function updateEye() {
                if (!isInZone) {
                    if (animationId) {
                        cancelAnimationFrame(animationId);
                        animationId = null;
                    }
                    return;
                }
                
                const rect = eyeTracker.getBoundingClientRect();
                const eyeCenterX = rect.left + rect.width / 2;
                const eyeCenterY = rect.top + rect.height / 2;
                
                const dx = mouseX - eyeCenterX;
                const dy = mouseY - eyeCenterY;
                
                currentX += dx * 0.15;
                currentY += dy * 0.15;
                
                // Limit movement
                const maxDist = 20;
                const dist = Math.sqrt(currentX * currentX + currentY * currentY);
                if (dist > maxDist) {
                    currentX = (currentX / dist) * maxDist;
                    currentY = (currentY / dist) * maxDist;
                }
                
                eyeTracker.style.left = (mouseX - dx * 0.3) + currentX * 0.5 + 'px';
                eyeTracker.style.top = (mouseY - dy * 0.3) + currentY * 0.5 + 'px';
                
                animationId = requestAnimationFrame(updateEye);
            }
            updateEye();
        }
        
        // Initialize position
        const triggerRect = heroVisualTrigger.getBoundingClientRect();
        eyeTracker.style.left = triggerRect.left + triggerRect.width / 2 + 'px';
        eyeTracker.style.top = triggerRect.top + triggerRect.height / 2 + 'px';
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
        initEyeTracker();
        initSmoothScroll();
        initCopyEmail();
    }
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();
