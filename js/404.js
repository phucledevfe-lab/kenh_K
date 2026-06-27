document.addEventListener('DOMContentLoaded', () => {
    const nav = document.getElementById('notfoundNav');
    const menu = document.getElementById('notfoundMenu');
    const menuIcon = menu ? menu.querySelector('ion-icon') : null;
    const themeToggle = document.getElementById('theme404Toggle');
    const searchForm = document.querySelector('.notfound-search');
    const canvas = document.getElementById('notfoundCanvas');
    const visual = document.querySelector('[data-tilt]');
    const revealItems = document.querySelectorAll('.reveal-card');

    if (menu && nav) {
        menu.addEventListener('click', () => {
            const open = nav.classList.toggle('is-open');
            menu.setAttribute('aria-expanded', String(open));
            if (menuIcon) menuIcon.setAttribute('name', open ? 'close-outline' : 'menu-outline');
        });
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const root = document.documentElement;
            const dark = root.getAttribute('data-theme') === 'dark';
            root.setAttribute('data-theme', dark ? 'light' : 'dark');
            const icon = themeToggle.querySelector('ion-icon');
            if (icon) icon.setAttribute('name', dark ? 'moon-outline' : 'sunny-outline');
        });
    }

    if (searchForm) {
        searchForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const input = searchForm.querySelector('input');
            if (input) {
                input.value = '';
                input.placeholder = 'Mình đang tìm giúp bạn...';
            }
        });
    }

    if (visual) {
        visual.addEventListener('pointermove', (event) => {
            const rect = visual.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - .5;
            const y = (event.clientY - rect.top) / rect.height - .5;
            visual.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
        });
        visual.addEventListener('pointerleave', () => {
            visual.style.transform = '';
        });
    }

    if (revealItems.length) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: .16 });
        revealItems.forEach((item) => observer.observe(item));
    }

    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let width = 0;
        let height = 0;
        let frame = 0;

        const hero = document.querySelector('.notfound-hero');

        const resize = () => {
            const heroBottom = hero ? hero.offsetTop + hero.offsetHeight : window.innerHeight;
            width = canvas.width = window.innerWidth * window.devicePixelRatio;
            height = canvas.height = heroBottom * window.devicePixelRatio;
            canvas.style.width = `${window.innerWidth}px`;
            canvas.style.height = `${heroBottom}px`;
            particles = Array.from({ length: Math.min(64, Math.floor(window.innerWidth / 18)) }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - .5) * .28 * window.devicePixelRatio,
                vy: (Math.random() - .5) * .28 * window.devicePixelRatio,
                r: (Math.random() * 1.9 + .9) * window.devicePixelRatio,
                hue: Math.random() > .55 ? 220 : 262
            }));
        };

        const draw = () => {
            frame += 1;
            ctx.clearRect(0, 0, width, height);
            particles.forEach((p, i) => {
                p.x += p.vx;
                p.y += p.vy + Math.sin((frame + i * 13) * .012) * .035;
                if (p.x < -20) p.x = width + 20;
                if (p.x > width + 20) p.x = -20;
                if (p.y < -20) p.y = height + 20;
                if (p.y > height + 20) p.y = -20;

                ctx.beginPath();
                ctx.fillStyle = `hsla(${p.hue}, 92%, 62%, .42)`;
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();

                for (let j = i + 1; j < particles.length; j += 1) {
                    const q = particles[j];
                    const dx = p.x - q.x;
                    const dy = p.y - q.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const max = 140 * window.devicePixelRatio;
                    if (dist < max) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(37, 99, 235, ${(.12 * (1 - dist / max)).toFixed(3)})`;
                        ctx.lineWidth = window.devicePixelRatio;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }
            });
            window.requestAnimationFrame(draw);
        };

        resize();
        draw();
        window.addEventListener('resize', resize);
    }
});