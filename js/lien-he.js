document.addEventListener('DOMContentLoaded', () => {
    const revealItems = document.querySelectorAll('.reveal-contact');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visual = document.querySelector('[data-contact-tilt]');
    const canvas = document.getElementById('contactCanvas');
    const contactForm = document.querySelector('.contact-form');
    const newsletterForms = document.querySelectorAll('.author-newsletter-strip form');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealItems.forEach((item) => item.classList.add('is-visible'));
    } else {
        const observer = new IntersectionObserver((entries, instance) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    instance.unobserve(entry.target);
                }
            });
        }, { threshold: .14, rootMargin: '0px 0px -8% 0px' });

        revealItems.forEach((item) => observer.observe(item));
    }

    if (visual && !prefersReducedMotion) {
        visual.addEventListener('pointermove', (event) => {
            const rect = visual.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - .5;
            const y = (event.clientY - rect.top) / rect.height - .5;
            visual.style.transform = `perspective(1000px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
        });

        visual.addEventListener('pointerleave', () => {
            visual.style.transform = '';
        });
    }

    if (contactForm) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const button = contactForm.querySelector('.contact-submit');
            if (button) {
                button.classList.add('is-sent');
                button.innerHTML = 'Đã gửi liên hệ <ion-icon name="checkmark-outline"></ion-icon>';
                window.setTimeout(() => {
                    button.classList.remove('is-sent');
                    button.innerHTML = 'Gửi liên hệ <ion-icon name="arrow-forward-outline"></ion-icon>';
                }, 2400);
            }
            contactForm.reset();
        });
    }

    newsletterForms.forEach((form) => {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            const input = form.querySelector('input');
            if (input) {
                input.value = '';
                input.placeholder = 'Cảm ơn bạn đã đăng ký!';
            }
        });
    });

    if (canvas && !prefersReducedMotion) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let width = 0;
        let height = 0;
        let dpr = 1;
        let frame = 0;
        let rafId = null;

        const resize = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            const hero = document.querySelector('.contact-hero');
            const canvasHeight = hero ? Math.max(500, hero.offsetTop + hero.offsetHeight + 70) : 520;
            width = Math.floor(window.innerWidth * dpr);
            height = Math.floor(canvasHeight * dpr);
            canvas.width = width;
            canvas.height = height;
            canvas.style.height = `${canvasHeight}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const logicalW = width / dpr;
            const logicalH = height / dpr;
            particles = Array.from({ length: Math.min(72, Math.floor(logicalW / 18)) }, () => ({
                x: Math.random() * logicalW,
                y: Math.random() * logicalH,
                vx: (Math.random() - .5) * .28,
                vy: (Math.random() - .5) * .24,
                r: Math.random() * 1.8 + .8,
                hue: Math.random() > .5 ? 220 : 262
            }));
        };

        const draw = () => {
            frame += 1;
            const logicalW = width / dpr;
            const logicalH = height / dpr;
            ctx.clearRect(0, 0, logicalW, logicalH);

            particles.forEach((p, index) => {
                p.x += p.vx;
                p.y += p.vy + Math.sin((frame + index * 11) * .014) * .035;

                if (p.x < -16) p.x = logicalW + 16;
                if (p.x > logicalW + 16) p.x = -16;
                if (p.y < -16) p.y = logicalH + 16;
                if (p.y > logicalH + 16) p.y = -16;

                ctx.beginPath();
                ctx.fillStyle = `hsla(${p.hue}, 92%, 62%, .42)`;
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();

                for (let i = index + 1; i < particles.length; i += 1) {
                    const q = particles[i];
                    const dx = p.x - q.x;
                    const dy = p.y - q.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const max = 126;

                    if (dist < max) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(37, 99, 235, ${(.13 * (1 - dist / max)).toFixed(3)})`;
                        ctx.lineWidth = .9;
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(q.x, q.y);
                        ctx.stroke();
                    }
                }
            });

            rafId = window.requestAnimationFrame(draw);
        };

        resize();
        rafId = window.requestAnimationFrame(draw);
        window.addEventListener('resize', resize);

        document.addEventListener('visibilitychange', () => {
            if (document.hidden && rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = null;
            } else if (!document.hidden && !rafId) {
                rafId = window.requestAnimationFrame(draw);
            }
        });
    }
});
