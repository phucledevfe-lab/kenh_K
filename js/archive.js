document.addEventListener('DOMContentLoaded', () => {
    const sortButtons = document.querySelectorAll('[data-archive-sort]');
    const tagWrap = document.querySelector('[data-archive-tags]');
    const tagButtons = document.querySelectorAll('.archive-tags button');
    const sortMenu = document.querySelector('[data-sort-menu]');
    const newsletterForm = document.querySelector('.archive-newsletter form');

    sortButtons.forEach((button) => {
        button.addEventListener('click', () => {
            sortButtons.forEach((item) => item.classList.remove('is-active'));
            button.classList.add('is-active');
        });
    });

    tagButtons.forEach((button) => {
        button.addEventListener('click', () => {
            tagButtons.forEach((item) => item.classList.remove('is-active'));
            button.classList.add('is-active');
        });
    });

    if (tagWrap) {
        const moreButton = tagWrap.querySelector('.archive-tags-more');
        if (moreButton) {
            moreButton.addEventListener('click', () => {
                const isOpen = tagWrap.classList.toggle('is-open');
                moreButton.setAttribute('aria-expanded', String(isOpen));
            });
        }
    }

    if (sortMenu) {
        const toggle = sortMenu.querySelector(':scope > button');
        const current = sortMenu.querySelector('[data-sort-current]');
        const options = sortMenu.querySelectorAll('.archive-sort-menu button');

        const closeSort = () => {
            sortMenu.classList.remove('is-open');
            if (toggle) toggle.setAttribute('aria-expanded', 'false');
        };

        toggle.addEventListener('click', (event) => {
            event.stopPropagation();
            const isOpen = sortMenu.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', String(isOpen));
        });

        options.forEach((option) => {
            option.addEventListener('click', () => {
                options.forEach((item) => {
                    item.classList.remove('is-active');
                    item.setAttribute('aria-selected', 'false');
                });
                option.classList.add('is-active');
                option.setAttribute('aria-selected', 'true');
                if (current) current.textContent = option.textContent.trim();
                closeSort();
            });
        });

        document.addEventListener('click', (event) => {
            if (!sortMenu.contains(event.target)) closeSort();
        });
    }

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const input = newsletterForm.querySelector('input');
            if (input) input.value = '';
        });
    }
});