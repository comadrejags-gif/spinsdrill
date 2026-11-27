// ============================================================
// i18n.js – Motor de traducción bilingüe (ES/EN)
// ============================================================

const I18N = {
    current: 'es',
    dict: {},

    async init() {
        // 1. Detectar idioma: localStorage > navegador > por defecto 'en'
        const saved = localStorage.getItem('spinsdrill-lang');
        const browser = (navigator.language || 'es').slice(0, 2);
        this.current = saved || (['es', 'en'].includes(browser) ? browser : 'en');

        // 2. Cargar el diccionario
        await this.load(this.current);

        // 3. Renderizar los textos en el HTML
        this.render();
        document.documentElement.lang = this.current;

        // 4. Actualizar los botones de idioma (activo/inactivo)
        this.updateLangButtons();
    },

    async load(lang) {
        try {
            const res = await fetch(`/landing/locales/${lang}.json`);
            this.dict = await res.json();
        } catch (error) {
            console.error(`Error cargando idioma ${lang}:`, error);
        }
    },

    async setLang(lang) {
        this.current = lang;
        localStorage.setItem('spinsdrill-lang', lang);
        await this.load(lang);
        this.render();
        document.documentElement.lang = lang;
        this.updateLangButtons();
    },

    t(key) {
        const parts = key.split('.');
        let node = this.dict;
        for (const p of parts) {
            if (node == null) return key;
            node = node[p];
        }
        return typeof node === 'string' ? node : key;
    },

    render() {
        // Reemplazar textos
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            el.textContent = this.t(key);
        });

        // Reemplazar placeholders (si los hay en el futuro)
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            el.setAttribute('placeholder', this.t(el.getAttribute('data-i18n-placeholder')));
        });
    },

    updateLangButtons() {
        document.querySelectorAll('[data-lang]').forEach(btn => {
            if (btn.getAttribute('data-lang') === this.current) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
};

// Exponer globalmente
window.I18N = I18N;