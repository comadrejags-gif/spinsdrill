// ============================================================
// supabase.js – Conexión con la base de datos
// ============================================================

// Asegúrate de que estas dos variables tengan tus datos reales
const SUPABASE_URL = 'https://hosacqvjlmvcbpdemmbs.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_82K_As7W2pUWns9en10ZJw_uNZT34UT'; // ¡Pega tu clave completa aquí!

// Crear el cliente
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
console.log("✅ Supabase inicializado correctamente");

// Comprobar sesión
async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    return session;
}

// Función de registro
async function signUp(email, password, metadata = {}) {
    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: { data: metadata }
    });
    return { data, error };
}

// Función de login
async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });
    return { data, error };
}