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

    console.log("✅ Usuario autenticado:", session.user.email);

    // 2. Verificamos el estado de la suscripción en la base de datos
    const profile = await getUserProfile();

    // Si el perfil no existe, o el status no es 'active' o 'trialing', lo mandamos al paywall
    if (!profile || (profile.subscription_status !== 'active' && profile.subscription_status !== 'trialing')) {
        console.log("⚠️ Suscripción no activa. Redirigiendo al Paywall...");
        window.location.href = '/app/paywall.html';
        return;
    }

    console.log("✅ Suscripción activa. Cargando la app...");

    // 3. Cargamos las dependencias (Promesas para asegurar el orden)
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
        await loadScript('/app/scenarios.js');
        await loadScript('/app/filters.js');
        await loadScript('/app/app.js');

        if (typeof initApp === 'function') {
            initApp();
        }
    } catch (error) {
        console.error("❌ Error al cargar los scripts:", error);
    }
});