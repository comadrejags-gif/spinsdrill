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

    // 2. Cargamos las dependencias en orden (usando promesas)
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
        // Cargamos scenarios y filters primero (datos)
        await loadScript('/app/scenarios.js');
        await loadScript('/app/filters.js');

        // Luego cargamos la lógica principal de la app
        await loadScript('/app/app.js');

        console.log("✅ Scripts cargados. Iniciando app...");

        // 3. Una vez cargado todo, llamamos a initApp
        if (typeof initApp === 'function') {
            initApp();
        } else {
            console.error("❌ La función initApp no está definida en app.js");
        }
    } catch (error) {
        console.error("❌ Error al cargar los scripts de la app:", error);
    }
});