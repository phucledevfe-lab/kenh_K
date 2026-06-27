document.addEventListener('DOMContentLoaded', () => {

    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    const menuIcon = menuToggle ? menuToggle.querySelector('ion-icon') : null;

    const closeMobileMenu = () => {
        if (!menuToggle || !mainNav) return;
        mainNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        if (menuIcon) menuIcon.setAttribute('name', 'menu-outline');
    };

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            const isOpen = mainNav.classList.contains('is-open');
            if (isOpen) {
                closeMobileMenu();
            } else {
                mainNav.classList.add('is-open');
                menuToggle.setAttribute('aria-expanded', 'true');
                if (menuIcon) menuIcon.setAttribute('name', 'close-outline');
            }
        });

        mainNav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMobileMenu);
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 1024) closeMobileMenu();
        });
    }

    const moreItem = document.querySelector('.nav-more');
    const moreToggle = document.getElementById('moreToggle');

    const closeMoreMenu = () => {
        if (!moreItem || !moreToggle) return;
        moreItem.classList.remove('is-open');
        moreToggle.setAttribute('aria-expanded', 'false');
    };

    if (moreItem && moreToggle) {
        moreToggle.addEventListener('click', (event) => {
            event.stopPropagation();
            const isOpen = moreItem.classList.contains('is-open');
            if (isOpen) {
                closeMoreMenu();
            } else {
                moreItem.classList.add('is-open');
                moreToggle.setAttribute('aria-expanded', 'true');
            }
        });

        document.addEventListener('click', (event) => {
            if (!moreItem.contains(event.target)) closeMoreMenu();
        });
    }

    const searchToggle = document.getElementById('searchToggle');
    const searchPanel = document.getElementById('searchPanel');
    const searchPanelClose = document.getElementById('searchPanelClose');
    const searchInput = document.getElementById('searchInput');
    const headerInner = document.querySelector('.header-inner');

    const closeSearchPanel = () => {
        if (!searchPanel || !searchToggle) return;
        searchPanel.classList.remove('is-open');
        searchToggle.classList.remove('is-active');
        searchToggle.setAttribute('aria-expanded', 'false');
        if (headerInner) headerInner.classList.remove('search-open');
    };

    const openSearchPanel = () => {
        if (!searchPanel || !searchToggle) return;
        searchPanel.classList.add('is-open');
        searchToggle.classList.add('is-active');
        searchToggle.setAttribute('aria-expanded', 'true');
        if (headerInner) headerInner.classList.add('search-open');
        if (searchInput) window.setTimeout(() => searchInput.focus(), 160);
    };

    if (searchToggle && searchPanel) {
        searchToggle.addEventListener('click', (event) => {
            event.stopPropagation();
            const isOpen = searchPanel.classList.contains('is-open');
            isOpen ? closeSearchPanel() : openSearchPanel();
        });

        if (searchPanelClose) {
            searchPanelClose.addEventListener('click', closeSearchPanel);
        }

        document.addEventListener('click', (event) => {
            if (!searchPanel.contains(event.target) && !searchToggle.contains(event.target)) {
                closeSearchPanel();
            }
        });

        searchPanel.addEventListener('click', (event) => event.stopPropagation());

        window.addEventListener('resize', () => {
            if (window.innerWidth > 1024) closeSearchPanel();
        });
    }

    const searchSuggestions = document.getElementById('searchSuggestions');
    const searchResultsLabel = document.getElementById('searchResultsLabel');
    const searchEmpty = document.getElementById('searchEmpty');

    if (searchInput && searchSuggestions) {
        const searchItems = Array.from(searchSuggestions.querySelectorAll('.search-item'));

        const normalize = (text) => text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[̀-ͯ]/g, '')
            .replace(/đ/g, 'd');

        const runSearch = () => {
            const raw = searchInput.value.trim();
            const query = normalize(raw);
            let visible = 0;

            searchItems.forEach((item) => {
                const title = normalize(item.getAttribute('data-title') || '');
                const match = !query || title.includes(query);
                item.classList.toggle('is-hidden', !match);
                if (match) visible += 1;
            });

            if (searchResultsLabel) {
                searchResultsLabel.textContent = raw ? 'Kết quả cho "' + raw + '"' : 'Bài viết mới nhất';
            }
            if (searchEmpty) searchEmpty.hidden = visible !== 0;
        };

        searchInput.addEventListener('input', runSearch);

        if (searchPanelClose) {
            searchPanelClose.addEventListener('click', () => {
                searchInput.value = '';
                runSearch();
            });
        }
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeSearchPanel();
            closeMoreMenu();
        }
    });

    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle ? themeToggle.querySelector('ion-icon') : null;
    const rootEl = document.documentElement;

    const applyTheme = (theme) => {
        rootEl.setAttribute('data-theme', theme);
        if (themeIcon) themeIcon.setAttribute('name', theme === 'dark' ? 'sunny-outline' : 'moon-outline');
        if (themeToggle) themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    };

    let savedTheme = 'light';
    try {
        savedTheme = localStorage.getItem('kenhk-theme') ||
            (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } catch (error) {
        savedTheme = 'light';
    }
    applyTheme(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const next = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            try {
                localStorage.setItem('kenhk-theme', next);
            } catch (error) { }
        });
    }

    const revealEls = document.querySelectorAll('.reveal');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

        revealEls.forEach((el) => revealObserver.observe(el));
    }

    const topics = document.querySelector('.topics');
    const topicsMore = document.getElementById('topicsMore');

    if (topics && topicsMore) {
        const moreLabel = topicsMore.childNodes[0];
        topicsMore.addEventListener('click', () => {
            const expanded = topics.classList.toggle('is-expanded');
            topicsMore.setAttribute('aria-expanded', expanded ? 'true' : 'false');
            if (moreLabel) moreLabel.textContent = expanded ? 'Thu gọn ' : 'Xem thêm ';
        });
    }

    const circuitCanvas = document.getElementById('personCircuit');

    if (circuitCanvas && !prefersReducedMotion) {
        const ctx = circuitCanvas.getContext('2d');
        const personSection = circuitCanvas.closest('.person');
        let particles = [];
        let width = 0;
        let height = 0;
        let dpr = 1;
        let frame = 0;
        let rafId = null;

        const resizeCircuit = () => {
            const rect = (personSection || circuitCanvas).getBoundingClientRect();
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = Math.max(1, Math.floor(rect.width * dpr));
            height = Math.max(1, Math.floor(rect.height * dpr));
            circuitCanvas.width = width;
            circuitCanvas.height = height;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const logicalW = width / dpr;
            const logicalH = height / dpr;
            particles = Array.from({ length: Math.min(90, Math.floor(logicalW / 10)) }, () => ({
                x: Math.random() * logicalW,
                y: Math.random() * logicalH,
                vx: (Math.random() - .5) * .32,
                vy: (Math.random() - .5) * .32,
                r: Math.random() * 1.8 + .8,
                hue: Math.random() > .55 ? 220 : 262
            }));
        };

        const renderCircuit = (time) => {
            frame += 1;
            const logicalW = width / dpr;
            const logicalH = height / dpr;
            ctx.clearRect(0, 0, logicalW, logicalH);

            particles.forEach((p, i) => {
                p.x += p.vx;
                p.y += p.vy + Math.sin((frame + i * 13) * .012) * .035;
                if (p.x < -10) p.x = logicalW + 10;
                if (p.x > logicalW + 10) p.x = -10;
                if (p.y < -10) p.y = logicalH + 10;
                if (p.y > logicalH + 10) p.y = -10;

                ctx.beginPath();
                ctx.fillStyle = `hsla(${p.hue}, 92%, 62%, .48)`;
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();

                for (let j = i + 1; j < particles.length; j += 1) {
                    const q = particles[j];
                    const dx = p.x - q.x;
                    const dy = p.y - q.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const max = 110;
                    if (dist < max) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(37, 99, 235, ${(.14 * (1 - dist / max)).toFixed(3)})`;
                        ctx.lineWidth = .8;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }
            });

            rafId = window.requestAnimationFrame(renderCircuit);
        };

        resizeCircuit();
        window.addEventListener('resize', resizeCircuit);
        rafId = window.requestAnimationFrame(renderCircuit);

        document.addEventListener('visibilitychange', () => {
            if (document.hidden && rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            } else if (!document.hidden && !rafId) {
                rafId = window.requestAnimationFrame(renderCircuit);
            }
        });
    }

    const reportIcons = document.querySelectorAll('canvas.report-icon');

    const drawReportIcon = (canvas) => {
        const ctx = canvas.getContext('2d');
        const styles = window.getComputedStyle(canvas);
        const bg = styles.getPropertyValue('--report-bg').trim() || '#E7EAFF';
        const accent = styles.getPropertyValue('--report-accent').trim() || '#2563EB';
        const fold = styles.getPropertyValue('--report-fold').trim() || '#C6CEFF';
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.max(1, Math.floor(rect.width));
        const height = Math.max(1, Math.floor(rect.height));
        const radius = 7;
        const foldSize = 17;

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        ctx.beginPath();
        ctx.moveTo(radius, 0);
        ctx.lineTo(width - foldSize, 0);
        ctx.lineTo(width, foldSize);
        ctx.lineTo(width, height - radius);
        ctx.quadraticCurveTo(width, height, width - radius, height);
        ctx.lineTo(radius, height);
        ctx.quadraticCurveTo(0, height, 0, height - radius);
        ctx.lineTo(0, radius);
        ctx.quadraticCurveTo(0, 0, radius, 0);
        ctx.closePath();
        ctx.fillStyle = bg;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(width - foldSize, 0);
        ctx.lineTo(width, foldSize);
        ctx.lineTo(width - foldSize, foldSize);
        ctx.quadraticCurveTo(width - foldSize - 3, foldSize, width - foldSize - 3, foldSize - 3);
        ctx.lineTo(width - foldSize - 3, 3);
        ctx.quadraticCurveTo(width - foldSize - 3, 0, width - foldSize, 0);
        ctx.closePath();
        ctx.fillStyle = fold;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(width - foldSize, 0);
        ctx.lineTo(width, foldSize);
        ctx.strokeStyle = 'rgba(255, 255, 255, .62)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = accent;
        ctx.font = '800 13px "Be Vietnam Pro", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PDF', width / 2, height / 2 + 3);
    };

    reportIcons.forEach(drawReportIcon);
    window.addEventListener('resize', () => reportIcons.forEach(drawReportIcon));

    const heroSlider = document.getElementById('heroSlider');
    const heroTrack = document.getElementById('heroTrack');

    if (heroSlider && heroTrack) {
        const slides = heroTrack.children.length;
        const heroNext = document.getElementById('heroNext');
        const heroPrev = document.getElementById('heroPrev');
        let current = 0;
        let autoTimer = null;

        const goTo = (index) => {
            current = (index + slides) % slides;
            heroTrack.style.transform = `translateX(-${current * 100}%)`;
        };

        const startAuto = () => {
            stopAuto();
            autoTimer = window.setInterval(() => goTo(current + 1), 5000);
        };

        const stopAuto = () => {
            if (autoTimer) window.clearInterval(autoTimer);
            autoTimer = null;
        };

        if (heroNext) heroNext.addEventListener('click', () => { goTo(current + 1); startAuto(); });
        if (heroPrev) heroPrev.addEventListener('click', () => { goTo(current - 1); startAuto(); });

        let startX = 0;
        let swiping = false;

        heroSlider.addEventListener('touchstart', (event) => {
            startX = event.touches[0].clientX;
            swiping = true;
            stopAuto();
        }, { passive: true });

        heroSlider.addEventListener('touchend', (event) => {
            if (!swiping) return;
            swiping = false;
            const deltaX = event.changedTouches[0].clientX - startX;
            if (Math.abs(deltaX) > 40) {
                goTo(current + (deltaX < 0 ? 1 : -1));
            }
            startAuto();
        }, { passive: true });

        heroSlider.addEventListener('mouseenter', stopAuto);
        heroSlider.addEventListener('mouseleave', startAuto);

        startAuto();
    }

    const newsletterForm = document.querySelector('.newsletter-form');

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const input = newsletterForm.querySelector('input');
            if (input && input.value.trim()) {
                input.value = '';
                input.placeholder = 'Cảm ơn bạn đã đăng ký!';
            }
        });
    }

});