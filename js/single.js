document.addEventListener('DOMContentLoaded', () => {

    const HEADER_OFFSET = 88;

    const progressBar = document.querySelector('#readProgress span');
    const article = document.querySelector('.single-article');

    const updateProgress = () => {
        if (!progressBar || !article) return;
        const rect = article.getBoundingClientRect();
        const total = article.offsetHeight - window.innerHeight;
        const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 0));
        const pct = total > 0 ? (scrolled / total) * 100 : 0;
        progressBar.style.width = pct + '%';
    };

    const tocNav = document.getElementById('tocNav');
    const tocModalNav = document.getElementById('tocModalNav');
    const tocFloatBtn = document.getElementById('tocFloatBtn');
    const tocModal = document.getElementById('tocModal');
    const tocModalClose = document.getElementById('tocModalClose');

    if (tocNav && tocModalNav) {
        tocModalNav.innerHTML = tocNav.innerHTML;
    }

    const tocLinks = Array.from(document.querySelectorAll('#tocNav a, #tocModalNav a'));
    const sections = tocLinks
        .map((link) => ({ link, el: document.getElementById(link.getAttribute('href').slice(1)) }))
        .filter((item) => item.el);

    const openTocModal = () => {
        if (!tocModal || !tocFloatBtn) return;
        tocModal.classList.add('is-open');
        tocModal.setAttribute('aria-hidden', 'false');
        tocFloatBtn.setAttribute('aria-expanded', 'true');
    };

    const closeTocModal = () => {
        if (!tocModal || !tocFloatBtn) return;
        tocModal.classList.remove('is-open');
        tocModal.setAttribute('aria-hidden', 'true');
        tocFloatBtn.setAttribute('aria-expanded', 'false');
    };

    const updateTocFloatVisibility = () => {
        if (!tocFloatBtn || !article) return;
        const isMobileToc = window.innerWidth <= 1024;
        const rect = article.getBoundingClientRect();
        const inArticleRange = rect.top < window.innerHeight - 120 && rect.bottom > 160;
        const shouldShow = isMobileToc && inArticleRange;
        tocFloatBtn.classList.toggle('is-hidden', !shouldShow);
        if (!shouldShow) closeTocModal();
    };

    if (tocFloatBtn && tocModal) {
        tocFloatBtn.addEventListener('click', openTocModal);
        tocModal.addEventListener('click', (event) => {
            if (event.target === tocModal) closeTocModal();
        });
    }

    if (tocModalClose) {
        tocModalClose.addEventListener('click', closeTocModal);
    }

    const setActiveSection = () => {
        if (!sections.length) return;
        let activeIndex = 0;
        sections.forEach((section, index) => {
            if (section.el.getBoundingClientRect().top <= HEADER_OFFSET + 16) activeIndex = index;
        });
        const activeHref = sections[activeIndex].link.getAttribute('href');
        tocLinks.forEach((link) => link.classList.remove('is-active'));
        tocLinks.forEach((link) => {
            if (link.getAttribute('href') === activeHref) link.classList.add('is-active');
        });
    };

    tocLinks.forEach((link) => {
        link.addEventListener('click', (event) => {
            const target = document.getElementById(link.getAttribute('href').slice(1));
            if (!target) return;
            event.preventDefault();
            const top = target.getBoundingClientRect().top + window.pageYOffset - HEADER_OFFSET;
            window.scrollTo({ top, behavior: 'smooth' });
            if (history.replaceState) history.replaceState(null, '', link.getAttribute('href'));
            closeTocModal();
        });
    });

    let ticking = false;
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
            updateProgress();
            setActiveSection();
            updateTocFloatVisibility();
            ticking = false;
        });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateProgress();
    setActiveSection();
    updateTocFloatVisibility();

    const copyLink = async () => {
        const url = window.location.href;
        try {
            await navigator.clipboard.writeText(url);
        } catch (error) {
            const temp = document.createElement('textarea');
            temp.value = url;
            temp.setAttribute('readonly', '');
            temp.style.position = 'absolute';
            temp.style.left = '-9999px';
            document.body.appendChild(temp);
            temp.select();
            try { document.execCommand('copy'); } catch (err) { /* noop */ }
            document.body.removeChild(temp);
        }
    };

    document.querySelectorAll('[data-copy-link]').forEach((btn) => {
        btn.addEventListener('click', () => {
            copyLink();
            const icon = btn.querySelector('ion-icon');
            btn.classList.add('is-copied');
            if (icon) icon.setAttribute('name', 'checkmark-outline');
            window.setTimeout(() => {
                btn.classList.remove('is-copied');
                if (icon) icon.setAttribute('name', 'link-outline');
            }, 1600);
        });
    });

    document.querySelectorAll('[data-bookmark]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const pressed = btn.getAttribute('aria-pressed') === 'true';
            btn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
            const icon = btn.querySelector('ion-icon');
            if (icon) icon.setAttribute('name', pressed ? 'bookmark-outline' : 'bookmark');
        });
    });

    document.querySelectorAll('.newsletter-form').forEach((form) => {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const input = form.querySelector('input');
            if (input && input.value.trim()) {
                input.value = '';
                input.placeholder = 'Cảm ơn bạn đã đăng ký!';
            }
        });
    });

});
