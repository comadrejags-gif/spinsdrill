// ============================================================
// landing.js – Lógica principal de la landing
// ============================================================

document.addEventListener('DOMContentLoaded', async () => {

    // 1. Inicializar i18n
    await window.I18N.init();

    // 2. Eventos de cambio de idioma
    document.querySelectorAll('[data-lang]').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const lang = e.target.getAttribute('data-lang');
            await window.I18N.setLang(lang);
        });
    });

    // 3. Lógica del Banner de Cookies (GDPR)
    initCookieBanner();

    // 4. Lógica de la demo interactiva
    if (typeof initDemo === 'function') {
        initDemo();
    }
});

// ============================================================
// GESTIÓN DE COOKIES (GDPR)
// ============================================================
function initCookieBanner() {
    const banner = document.getElementById('cookie-banner');
    const btnAccept = document.getElementById('cookie-accept');
    const btnReject = document.getElementById('cookie-reject');

    // Verificamos si ya ha tomado una decisión
    const cookieConsent = localStorage.getItem('spinsdrill-cookie-consent');

    if (!cookieConsent) {
        // Si no hay decisión, mostramos el banner (quitando la clase hidden)
        banner.classList.remove('hidden');
    }

    // Acción al Aceptar
    if (btnAccept) {
        btnAccept.addEventListener('click', () => {
            localStorage.setItem('spinsdrill-cookie-consent', 'accepted');
            banner.classList.add('hidden');
            // Aquí en el futuro activaremos Google Analytics o Plausible
            // if (typeof activateTracking === 'function') activateTracking();
        });
    }

    // Acción al Rechazar
    if (btnReject) {
        btnReject.addEventListener('click', () => {
            localStorage.setItem('spinsdrill-cookie-consent', 'rejected');
            banner.classList.add('hidden');
            // No activamos ningún script de tracking
        });
    }
}