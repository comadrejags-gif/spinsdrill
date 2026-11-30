// ============================================================
// supabase.js – Conexión con la base de datos
// ============================================================

const SUPABASE_URL = 'https://hosacqvjlmvcbpdemmbs.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_82K_As7W2pUWns9en10ZJw_uNZT34UT';

// Verificamos que la librería de Supabase se haya cargado desde el CDN
if (window.supabase) {
    window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log("✅ Supabase inicializado correctamente");
} else {
    console.error("❌ Error: La librería de Supabase no se cargó. Revisa el CDN en el HTML.");
}

// Comprobar sesión
async function checkAuth() {
    if (!window.supabaseClient) return null;
    const { data: { session } } = await window.supabaseClient.auth.getSession();
    return session;
}

// Función de registro
async function signUp(email, password, metadata = {}) {
    const { data, error } = await window.supabaseClient.auth.signUp({
        email: email,
        password: password,
        options: { data: metadata }
    });
    return { data, error };
}

// Función de login
async function signIn(email, password) {
    const { data, error } = await window.supabaseClient.auth.signInWithPassword({
        email: email,
        password: password,
    });
    return { data, error };
}

// Función de logout
async function signOut() {
    if (window.supabaseClient) {
        await window.supabaseClient.auth.signOut();
        window.location.href = '/';
    }
}

// ============================================================
// Funciones para la base de datos (Perfiles)
// ============================================================

// Obtener los datos del usuario actual
async function getUserProfile() {
    // Obtenemos la sesión actual
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    if (!user) return null;

    // Buscamos en la tabla 'profiles' el registro que coincida con el ID del usuario
    const { data, error } = await window.supabaseClient
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (error) {
        console.error("Error al obtener el perfil:", error);
        return null;
    }
    return data;
}

// Guardar o actualizar los datos del usuario
async function updateUserProfile(stats) {
    const { data: { user } } = await window.supabaseClient.auth.getUser();
    if (!user) return;

    const { error } = await window.supabaseClient
        .from('profiles')
        .upsert({
            id: user.id,
            email: user.email,
            ...stats // Aquí pasamos los datos nuevos (total_hands, correct_hands, etc.)
        });

    if (error) {
        console.error("Error al actualizar el perfil:", error);
    } else {
        console.log("✅ Progreso guardado en la nube");
    }
}