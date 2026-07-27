document.addEventListener('DOMContentLoaded', () => {
 
    /* ---------------------------------------------------------------------
       1. menu mobile
    --------------------------------------------------------------------- */
    const navbar = document.querySelector('.navbar');
    const menuBtn = document.querySelector('#menu-btn');
 
    menuBtn?.addEventListener('click', () => navbar.classList.toggle('active'));
    navbar?.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => navbar.classList.remove('active'));
    });
 
 
    /* ---------------------------------------------------------------------
       2. header: fundo sólido ao rolar + scroll-spy
    --------------------------------------------------------------------- */
    const header = document.querySelector('#siteHeader');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.navbar a');
 
    function onScrollHeader() {
        header.classList.toggle('scrolled', window.scrollY > 40);
    }
 
    function onScrollSpy() {
        let current = '';
        sections.forEach(section => {
            const top = section.offsetTop - 130;
            if (window.scrollY >= top) current = section.getAttribute('id');
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
        });
    }
 
 
    /* ---------------------------------------------------------------------
       3. gauge de torra — leitura de progresso da página
    --------------------------------------------------------------------- */
    const gaugeFill = document.querySelector('#gaugeFill');
    const gaugeLabel = document.querySelector('#gaugeLabel');
    const CIRCUMFERENCE = 169.6;
 
    function onScrollGauge() {
        const doc = document.documentElement;
        const scrollable = doc.scrollHeight - doc.clientHeight;
        const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        if (gaugeFill) gaugeFill.style.strokeDashoffset = (CIRCUMFERENCE * (1 - progress)).toFixed(1);
        if (gaugeLabel) gaugeLabel.textContent = String(Math.round(progress * 100)).padStart(2, '0');
    }
 
 
    /* ---------------------------------------------------------------------
       4. voltar ao topo
    --------------------------------------------------------------------- */
    const backToTop = document.querySelector('#backToTop');
 
    function onScrollBackToTop() {
        backToTop?.classList.toggle('show', window.scrollY > 500);
    }
 
    backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
 
    window.addEventListener('scroll', () => {
        onScrollHeader();
        onScrollSpy();
        onScrollGauge();
        onScrollBackToTop();
    });
    onScrollHeader();
    onScrollSpy();
    onScrollGauge();
    onScrollBackToTop();
 
 
    /* ---------------------------------------------------------------------
       5. reveal on scroll
    --------------------------------------------------------------------- */
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15 });
 
    document.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));
 
 
    /* ---------------------------------------------------------------------
       6. intensidade do menu — gera os pontos a partir de data-level
    --------------------------------------------------------------------- */
    document.querySelectorAll('.item-intensity').forEach(el => {
        const level = parseInt(el.dataset.level, 10) || 0;
        for (let i = 1; i <= 5; i++) {
            const dot = document.createElement('i');
            if (i <= level) dot.classList.add('on');
            el.appendChild(dot);
        }
    });
 
 
    /* ---------------------------------------------------------------------
       7. filtro do menu
    --------------------------------------------------------------------- */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-list li');
    const menuEmpty = document.querySelector('.menu-empty');
 
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
 
            const filter = btn.dataset.filter;
            let visibleCount = 0;
 
            menuItems.forEach(item => {
                const match = filter === 'todos' || item.dataset.category === filter;
                item.style.display = match ? '' : 'none';
                if (match) visibleCount++;
            });
 
            if (menuEmpty) menuEmpty.hidden = visibleCount !== 0;
        });
    });
 
 
    /* ---------------------------------------------------------------------
       8. favoritos do menu (persistem entre visitas)
    --------------------------------------------------------------------- */
    const FAV_KEY = 'cafena-favoritos';
 
    function loadFavorites() {
        try { return JSON.parse(localStorage.getItem(FAV_KEY)) || []; }
        catch { return []; }
    }
    function saveFavorites(list) {
        try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); }
        catch { /* localStorage indisponível — sem problema, apenas não persiste */ }
    }
 
    let favorites = loadFavorites();
 
    menuItems.forEach((item, index) => {
        const favBtn = item.querySelector('.fav-btn');
        const itemName = item.querySelector('.item-name')?.textContent.trim() || `item-${index}`;
 
        if (favorites.includes(itemName)) favBtn.classList.add('active');
 
        favBtn.addEventListener('click', () => {
            const isActive = favBtn.classList.toggle('active');
            if (isActive) {
                if (!favorites.includes(itemName)) favorites.push(itemName);
                showToast(`${itemName} adicionado aos favoritos`);
            } else {
                favorites = favorites.filter(name => name !== itemName);
            }
            saveFavorites(favorites);
        });
    });
 
 
    /* ---------------------------------------------------------------------
       9. carrossel de citação única (fade)
    --------------------------------------------------------------------- */
    const quoteSlides = Array.from(document.querySelectorAll('.quote-slide'));
    const quoteIndexEl = document.querySelector('#quoteIndex');
    const prevBtn = document.querySelector('#prevReview');
    const nextBtn = document.querySelector('#nextReview');
    let currentQuote = 0;
    let quoteTimer = null;
 
    function goToQuote(index) {
        currentQuote = (index + quoteSlides.length) % quoteSlides.length;
        quoteSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === currentQuote));
        if (quoteIndexEl) quoteIndexEl.textContent = String(currentQuote + 1).padStart(2, '0');
    }
 
    function startQuoteAutoplay() {
        stopQuoteAutoplay();
        quoteTimer = setInterval(() => goToQuote(currentQuote + 1), 6000);
    }
    function stopQuoteAutoplay() {
        if (quoteTimer) clearInterval(quoteTimer);
    }
 
    prevBtn?.addEventListener('click', () => { goToQuote(currentQuote - 1); startQuoteAutoplay(); });
    nextBtn?.addEventListener('click', () => { goToQuote(currentQuote + 1); startQuoteAutoplay(); });
 
    const quoteStage = document.querySelector('.quote-stage');
    quoteStage?.addEventListener('mouseenter', stopQuoteAutoplay);
    quoteStage?.addEventListener('mouseleave', startQuoteAutoplay);
 
    if (quoteSlides.length) startQuoteAutoplay();
 
 
    /* ---------------------------------------------------------------------
       10. toast de feedback
    --------------------------------------------------------------------- */
    const toast = document.querySelector('#toast');
    let toastTimer = null;
 
    function showToast(message, isError = false) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.toggle('error', isError);
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
    }
 
 
    /* ---------------------------------------------------------------------
       11. validação do formulário de contacto
    --------------------------------------------------------------------- */
    const form = document.querySelector('#contactForm');
    const nameInput = document.querySelector('#nameInput');
    const emailInput = document.querySelector('#emailInput');
    const messageInput = document.querySelector('#messageInput');
 
    const validators = {
        name: (value) => value.trim().length >= 2 ? '' : 'Indique o seu nome (mín. 2 letras).',
        email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? '' : 'Indique um email válido.',
        message: (value) => value.trim().length >= 10 ? '' : 'Escreva pelo menos 10 caracteres.',
    };
 
    function validateField(input, key) {
        const field = input.closest('.field');
        const errorEl = field?.querySelector('.field-error');
        const message = validators[key] ? validators[key](input.value) : '';
 
        field?.classList.toggle('has-error', Boolean(message));
        if (errorEl) errorEl.textContent = message;
        return !message;
    }
 
    [[nameInput, 'name'], [emailInput, 'email'], [messageInput, 'message']].forEach(([input, key]) => {
        input?.addEventListener('blur', () => validateField(input, key));
        input?.addEventListener('input', () => {
            if (input.closest('.field')?.classList.contains('has-error')) validateField(input, key);
        });
    });
 
    form?.addEventListener('submit', (event) => {
        event.preventDefault();
 
        const isNameValid = validateField(nameInput, 'name');
        const isEmailValid = validateField(emailInput, 'email');
        const isMessageValid = validateField(messageInput, 'message');
 
        if (!isNameValid || !isEmailValid || !isMessageValid) {
            showToast('Verifique os campos assinalados.', true);
            return;
        }
 
        const submitBtn = form.querySelector('.form-submit');
        submitBtn.classList.add('loading');
        submitBtn.querySelector('.btn-text').textContent = 'a enviar...';
 
        // simulação de envio — substituir por uma chamada real ao backend/API
        setTimeout(() => {
            submitBtn.classList.remove('loading');
            submitBtn.querySelector('.btn-text').textContent = 'enviar mensagem';
            showToast(`Obrigado, ${nameInput.value.trim().split(' ')[0]}! Mensagem enviada.`);
            form.reset();
        }, 900);
    });
 
 
    /* ---------------------------------------------------------------------
       12. ano atual no rodapé
    --------------------------------------------------------------------- */
    const yearEl = document.querySelector('#year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
 
});