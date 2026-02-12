const App = (() => {
    const $ = s => document.querySelector(s);

    const el = {
        btn: $('#darkModeToggle'),
        img: $('#darkModeToggle .theme-icon-img'),
        txt: $('#darkModeToggle .theme-text')
    };

    function applyTheme(isDark) {
        document.body.classList.toggle('dark-mode', isDark);

        if (el.img) {
            el.img.src = `assets/icons/${isDark ? 'light' : 'dark'}-mode.png`;
            el.img.alt = `${isDark ? 'Light' : 'Dark'} Mode`;
        }

        if (el.txt) {
            el.txt.textContent = `${isDark ? 'Light' : 'Dark'} Mode`;
        }

        localStorage.setItem('darkMode', isDark ? 'enabled' : 'disabled');
    }

    function init() {
        const isDark = localStorage.getItem('darkMode') === 'enabled';
        applyTheme(isDark);

        el.btn?.addEventListener('click', () => {
            applyTheme(!document.body.classList.contains('dark-mode'));
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();

