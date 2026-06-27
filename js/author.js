document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('authorHeroCanvas');
    const hero = document.querySelector('.author-hero');
    const art = document.querySelector('.author-hero-art');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (art && !prefersReducedMotion) {
        art.addEventListener('pointermove', (event) => {
            const rect = art.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - .5;
            const y = (event.clientY - rect.top) / rect.height - .5;
            art.style.transform = `perspective(900px) rotateY(${x * 4}deg) rotateX(${-y * 4}deg) translate3d(0, -2px, 0)`;
        });

        art.addEventListener('pointerleave', () => {
            art.style.transform = '';
        });
    }

    if (!canvas || !hero || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    let particles = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let rafId = null;

    const resize = () => {
        const rect = hero.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = Math.max(1, Math.floor(rect.width * dpr));
        height = Math.max(1, Math.floor(rect.height * dpr));
        canvas.width = width;
        canvas.height = height;
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
        particles = Array.from({ length: Math.min(58, Math.floor(rect.width / 20)) }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - .5) * .22 * dpr,
            vy: (Math.random() - .5) * .22 * dpr,
            r: (Math.random() * 1.4 + .7) * dpr,
            hue: Math.random() > .58 ? 220 : 258
        }));
    };

    const draw = () => {
        frame += 1;
        ctx.clearRect(0, 0, width, height);
        particles.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy + Math.sin((frame + i * 17) * .012) * .025 * dpr;
            if (p.x < -20) p.x = width + 20;
            if (p.x > width + 20) p.x = -20;
            if (p.y < -20) p.y = height + 20;
            if (p.y > height + 20) p.y = -20;

            ctx.beginPath();
            ctx.fillStyle = `hsla(${p.hue}, 92%, 62%, .28)`;
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();

            for (let j = i + 1; j < particles.length; j += 1) {
                const q = particles[j];
                const dx = p.x - q.x;
                const dy = p.y - q.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const max = 118 * dpr;
                if (dist < max) {
                    ctx.beginPath();
                    ctx.strokeStyle = `rgba(37, 99, 235, ${(.075 * (1 - dist / max)).toFixed(3)})`;
                    ctx.lineWidth = .8 * dpr;
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.stroke();
                }
            }
        });
        rafId = window.requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
        } else if (!document.hidden && !rafId) {
            rafId = window.requestAnimationFrame(draw);
        }
    });
});
