// ============================================================
// init.js – Archivo puente (Bootstrap) de la aplicación
// ============================================================

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Verificamos la sesión de Supabase
    const session = await checkAuth();

    if (!session) {
        window.location.href = '/app/login.html';
        return;
    }

    // 2. Si HAY sesión, verificamos la suscripción
    const profile = await getUserProfile();
    if (!profile || (profile.subscription_status !== 'active' && profile.subscription_status !== 'trialing')) {
        window.location.href = '/app/paywall.html';
        return;
    }

    console.log("✅ Suscripción activa. Cargando la app...");

    // 3. Cargamos solo app.js (que ya carga los escenarios desde Supabase)
    const loadScript = (src) => {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.body.appendChild(script);
        });
    };

    try {
        await loadScript('/app/app.js');

        if (typeof initApp === 'function') {
            initApp();
        }
    } catch (error) {
        console.error("❌ Error al cargar los scripts:", error);
    }
});