// ============================================================
// supabase.js – Conexión con la base de datos
// ============================================================

const SUPABASE_URL = 'https://hosacqvjlmvcbpdemmbs.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_82K_As7W2pUWns9en10ZJw_uNZT34UT';

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Función para comprobar si el usuario está logueado
async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
}

// Función para registrar un usuario
async function signUp(email, password, metadata = {}) {
    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
            data: metadata // Aquí se guardan el nombre, teléfono, etc.
        }
    });
    return { data, error };
}

// Función para iniciar sesión
async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });
    return { data, error };
}

// Función para cerrar sesión
async function signOut() {
    await supabase.auth.signOut();
    window.location.href = '/'; // Volver a la landing
}