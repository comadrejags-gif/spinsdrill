// Estado global
let currentScenario = null;
let timerInterval = null;
let timeLeft = 15;
let sessionStats = { correct: 0, incorrect: 0, timeout: 0 };

// Estructura de datos
let session = {
    totalQuestions: 0,
    correct: 0,
    incorrect: 0,
    timeout: 0,
    startTime: null,
    endTime: null
};

let sessionsHistory = []; // Se cargará desde localStorage

// Elementos del DOM
const tableDiv = document.getElementById('table');
const timerDiv = document.getElementById('timer');
const actionsDiv = document.getElementById('actions');
const feedbackDiv = document.getElementById('feedback');
const raiseModal = document.getElementById('raise-modal');
const cancelRaiseBtn = document.getElementById('cancel-raise');
const homeScreen = document.getElementById('home-screen');
const practiceScreen = document.getElementById('practice-screen');
const startBtn = document.getElementById('start-practice');
const endBtn = document.getElementById('end-practice');
const statsSummary = document.getElementById('stats-summary');

const actionTypeToClass = {
    'fold': 'folded',
    'limp': 'limped',
    'raise': 'raised',
    'allin': 'allin',
    'pending': 'pending'
};

function detectDuplicates() {
    const seen = new Map();
    const duplicates = [];

    scenarios.forEach(s => {
        // Creamos una clave única que representa la esencia del escenario
        const key = [
            s.heroPosition,
            s.stacks.join('-'),
            s.heroCards.map(c => `${c.rank}${c.suit}`).join(''),
            s.actions.map(a => `${a.position}:${a.type}`).join(',')
        ].join('|');

        if (seen.has(key)) {
            duplicates.push({ original: seen.get(key), duplicado: s.id });
        } else {
            seen.set(key, s.id);
        }
    });

    if (duplicates.length === 0) {
        console.log('✅ No hay escenarios duplicados.');
    } else {
        console.warn('⚠️ Escenarios duplicados encontrados:');
        duplicates.forEach(d => {
            console.warn(`  - Escenario id ${d.duplicado} es duplicado del id ${d.original}`);
        });
    }
    return duplicates;
}

async function loadCloudStats() {
    const profile = await getUserProfile();
    if (profile) {
        // Aquí actualizamos el HTML con los datos reales
        console.log("Datos cargados de la nube:", profile);

        // Ejemplo: Si tienes un div con id="stat-total-hands", lo actualizas
        // document.getElementById('stat-total-hands').textContent = profile.total_hands;
    }
}

function loadHistory() {
    const stored = localStorage.getItem('spinsdrill_sessions');
    sessionsHistory = stored ? JSON.parse(stored) : [];
}

loadHistory();

// Cargar un escenario aleatorio
function loadRandomScenario() {
    session.totalQuestions++;
    actionsDiv.classList.remove('disabled');
    const randomIndex = Math.floor(Math.random() * scenarios.length);
    currentScenario = scenarios[randomIndex];
    renderTable();
    resetTimer();
    feedbackDiv.innerHTML = '';
}

// Dibujar la mesa con los datos del escenario
function renderTable() {
    const positions = ['BTN', 'SB', 'BB'];
    let html = '';
    positions.forEach(pos => {
        const isHero = pos === currentScenario.heroPosition;
        const stack = currentScenario.stacks[positions.indexOf(pos)];
        const bb = Math.round(stack / (currentScenario.bigBlind || 20)); // ciega grande
        let cardsHtml = '';
        // Si el stack es 0, este asiento no participa (eliminado en HU)
        if (stack === 0) return; // saltamos este asiento
        if (isHero) {
            cardsHtml = currentScenario.heroCards.map(card => {
                let rank = card.rank || card;
                let suit = card.suit || null;
                let suitSymbol = '';
                let suitClass = '';
                if (suit) {
                    const symbols = { hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠' };
                    suitSymbol = symbols[suit];
                    suitClass = suit; // Guardamos el palo para usarlo como clase
                }
                return `<span class="card" data-suit="${suitClass}">${rank}${suitSymbol}</span>`;
            }).join('');
        } else {
            cardsHtml = `<span class="card back">?</span><span class="card back">?</span>`;
        }

        // Determinar clase de acción previa
        let actionClass = '';
        if (!isHero) {
            const actionObj = currentScenario.actions.find(a => a.position === pos);
            if (actionObj) {
                actionClass = actionTypeToClass[actionObj.type] || 'pending';
            } else {
                actionClass = 'pending';
            }
        } else {
            actionClass = 'hero';
        }

        if (currentScenario.gameType === 'HU') {
            tableDiv.classList.add('hu');
        } else {
            tableDiv.classList.remove('hu');
        }

        html += `
      <div class="seat ${actionClass}" data-position="${pos}">
        <div class="position">${pos}</div>
        <div class="cards">${cardsHtml}</div>
        <div class="stack">${stack} (${bb}bb)</div>
        <div class="action-indicator">${actionClass !== 'pending' && actionClass !== 'hero' ? actionClass.toUpperCase() : ''}</div>
      </div>
    `;
    });
    tableDiv.innerHTML = html;

    // Mostrar ciegas actuales
    const sb = (currentScenario.bigBlind || 20) / 2;
    const blindsInfo = `Blinds: ${sb}/${currentScenario.bigBlind || 20}`;
    feedbackDiv.innerHTML += `<p><strong>${blindsInfo}</strong></p>`;
    // Mostrar texto de acción previa
    feedbackDiv.innerHTML = `<p><strong>Acción previa:</strong> ${currentScenario.actionSequenceText}</p>`;
}

function formatStack(chips) {
    if (chips >= 1000) {
        return (chips / 1000).toFixed(1) + 'k';
    }
    return chips.toString();
}

// Temporizador
function resetTimer() {
    clearInterval(timerInterval);
    timeLeft = 15;
    timerDiv.textContent = timeLeft;
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDiv.textContent = timeLeft;
        if (timeLeft <= 5) {
            timerDiv.classList.add('warning');
        } else {
            timerDiv.classList.remove('warning');
        }
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            handleTimeout();
        }
    }, 1000);
}

function handleTimeout() {
    // Si el modal estaba abierto, lo cerramos
    session.timeout++;
    raiseModal.classList.add('hidden');
    feedbackDiv.innerHTML += '<p class="timeout">⏱️ Tiempo agotado. ¡Más rápido la próxima!</p>';
    setTimeout(loadRandomScenario, 3000);
}

// Manejar clics en botones
actionsDiv.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') return;
    const action = e.target.dataset.action;
    handleUserAction(action);
});

function evaluateAction(action) {
    raiseModal.classList.add('hidden'); // por si el usuario eligió una opción
    clearInterval(timerInterval); // detenemos el temporizador al evaluar
    const isValid = currentScenario.validActions.includes(action);
    if (isValid) {
        session.correct++;
        feedbackDiv.innerHTML += `<p class="correct">✅ Correcto: ${currentScenario.explanation}</p>`;
        actionsDiv.classList.add('disabled');
    } else {
        session.incorrect++;
        feedbackDiv.innerHTML += `<p class="incorrect">❌ Incorrecto. ${currentScenario.explanation}</p>`;
        actionsDiv.classList.add('disabled');
    }
    setTimeout(loadRandomScenario, 5000);
}

function handleUserAction(action) {
    if (action === 'raise') {
        raiseModal.classList.remove('hidden');

        const bb = currentScenario.bigBlind || 20; // si no hay bigBlind, usamos 20
        document.querySelector('[data-raise="2bb"]').textContent = `2bb (${bb * 2})`;
        document.querySelector('[data-raise="3bb"]').textContent = `3bb (${bb * 3})`;
        document.querySelector('[data-raise="allin"]').textContent = `All‑in`;
        return;
    }
    evaluateAction(action);
}

raiseModal.addEventListener('click', (e) => {
    const raiseType = e.target.dataset.raise;
    if (!raiseType) return;
    raiseModal.classList.add('hidden');
    if (raiseType === 'allin') {
        evaluateAction('allin');
    } else {
        evaluateAction('raise');
    }
});

cancelRaiseBtn.addEventListener('click', () => {
    raiseModal.classList.add('hidden');
});

// Reinicia los contadores de la sesión
function startSession() {
    session = {
        totalQuestions: 0,
        correct: 0,
        incorrect: 0,
        timeout: 0,
        startTime: new Date(),
        endTime: null
    };
}

async function endSession() {
    session.endTime = new Date();
    const durationMs = session.endTime - session.startTime;
    const durationSec = Math.round(durationMs / 1000);

    const sessionToSave = { ...session, durationSec, date: new Date().toISOString() };
    sessionsHistory.push(sessionToSave);
    localStorage.setItem('spinsdrill_sessions', JSON.stringify(sessionsHistory));

    // --- NUEVA LÓGICA PARA SUPABASE ---
    try {
        // 1. Obtener datos actuales del usuario
        let profile = await getUserProfile();

        // 2. Calcular los nuevos totales
        const newTotalHands = (profile?.total_hands || 0) + session.totalQuestions;
        const newCorrectHands = (profile?.correct_hands || 0) + session.correct;
        const newTotalTime = (profile?.total_time_seconds || 0) + durationSec;

        // (Aquí podríamos calcular la racha más adelante)

        // 3. Enviar a Supabase
        await updateUserProfile({
            total_hands: newTotalHands,
            correct_hands: newCorrectHands,
            total_time_seconds: newTotalTime
        });

    } catch (error) {
        console.error("No se pudo guardar en la nube, pero se guardó en local:", error);
    }
    // ---------------------------------

    startSession(); // Reiniciamos la sesión local
}
function displayStatsSummary() {
    const totalSessions = sessionsHistory.length;
    const totalDurationSec = sessionsHistory.reduce((sum, s) => sum + s.durationSec, 0);
    const totalCorrect = sessionsHistory.reduce((sum, s) => sum + s.correct, 0);
    const totalIncorrect = sessionsHistory.reduce((sum, s) => sum + s.incorrect, 0);
    const totalTimeout = sessionsHistory.reduce((sum, s) => sum + s.timeout, 0);
    const totalQuestions = totalCorrect + totalIncorrect + totalTimeout;

    let shortest = null, longest = null;
    sessionsHistory.forEach(s => {
        if (!shortest || s.durationSec < shortest.durationSec) shortest = s;
        if (!longest || s.durationSec > longest.durationSec) longest = s;
    });

    statsSummary.innerHTML = `
    <p>Sesiones: ${totalSessions}</p>
    <p>Tiempo total: ${formatTime(totalDurationSec)}</p>
    <p>Sesión más corta: ${shortest ? formatTime(shortest.durationSec) : '--'}</p>
    <p>Sesión más larga: ${longest ? formatTime(longest.durationSec) : '--'}</p>
    <p>Manos vistas: ${totalQuestions}</p>
    <p>Correctas: ${totalCorrect}</p>
    <p>Incorrectas: ${totalIncorrect}</p>
    <p>Timeouts: ${totalTimeout}</p>
  `;
}

function formatTime(sec) {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}m ${secs}s`;
}

// ==========================================
// INICIALIZACIÓN DE LA APP
// ==========================================

// Función que se ejecuta al cargar la página
async function initApp() {
    // 1. Cargar historial y estadísticas
    loadHistory();
    await loadCloudStats();

    // 2. Mostrar la pantalla de inicio
    homeScreen.classList.remove('hidden');
    practiceScreen.classList.add('hidden');

    // 3. Actualizar los textos de inicio
    displayStatsSummary();
    detectDuplicates();

    // 4. Configurar el botón de Iniciar Práctica
    const startBtn = document.getElementById('start-practice');
    if (startBtn) {
        // Usamos una función anónima para no duplicar eventos
        startBtn.onclick = () => {
            startSession();
            homeScreen.classList.add('hidden');
            practiceScreen.classList.remove('hidden');

            // Retraso para que la mesa se dibuje correctamente
            setTimeout(() => {
                loadRandomScenario();
            }, 100);
        };
    }

    // 5. Configurar el botón de Terminar Práctica
    const endBtn = document.getElementById('end-practice');
    if (endBtn) {
        endBtn.onclick = () => {
            endSession();
            practiceScreen.classList.add('hidden');
            homeScreen.classList.remove('hidden');
            displayStatsSummary();
        };
    }
}

// Ejecutar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});