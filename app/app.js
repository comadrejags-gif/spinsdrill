// Estado global
let currentScenario = null;
let timerInterval = null;
let timeLeft = 15;
let sessionStats = { correct: 0, incorrect: 0, timeout: 0 };
let chronoInterval = null;
let cloudScenarios = [];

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
        // 1. Actualizar racha
        const streakEl = document.getElementById('streak-display');
        if (streakEl) {
            streakEl.innerHTML = `🔥 Racha: ${profile.current_streak || 0} días <span style="font-size: 0.9rem; color: #94a3b8; font-weight: normal;">(Récord: ${profile.longest_streak || 0})</span>`;
        }

        // 2. Actualizar el resumen de estadísticas con los datos de la nube
        if (statsSummary) {
            const totalHands = profile.total_hands || 0;
            const totalCorrect = profile.correct_hands || 0;
            const totalTime = profile.total_time_seconds || 0;
            const accuracy = totalHands > 0 ? Math.round((totalCorrect / totalHands) * 100) : 0;

            // Contamos las sesiones locales (esto podríamos pasarlo a Supabase en el futuro)
            const totalSessions = sessionsHistory.length;

            statsSummary.innerHTML = `
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; text-align: left; padding: 10px;">
                    <div>
                        <p style="color: #94a3b8; font-size: 0.85rem; margin-bottom: 2px;">Manos vistas</p>
                        <p style="font-size: 1.2rem; font-weight: bold; margin: 0;">${totalHands}</p>
                    </div>
                    <div>
                        <p style="color: #94a3b8; font-size: 0.85rem; margin-bottom: 2px;">Precisión</p>
                        <p style="font-size: 1.2rem; font-weight: bold; margin: 0; color: ${accuracy >= 70 ? '#4ade80' : '#f87171'};">${accuracy}%</p>
                    </div>
                    <div>
                        <p style="color: #94a3b8; font-size: 0.85rem; margin-bottom: 2px;">Tiempo total</p>
                        <p style="font-size: 1.2rem; font-weight: bold; margin: 0;">${formatTime(totalTime)}</p>
                    </div>
                    <div>
                        <p style="color: #94a3b8; font-size: 0.85rem; margin-bottom: 2px;">Sesiones</p>
                        <p style="font-size: 1.2rem; font-weight: bold; margin: 0;">${totalSessions}</p>
                    </div>
                </div>
            `;
        }
    }
}

async function loadScenariosFromCloud() {
    const { data, error } = await window.supabaseClient
        .from('scenarios')
        .select('*');

    if (error) {
        console.error("❌ Error cargando escenarios:", error);
        return;
    }

    // Mapeamos los datos de la tabla SQL al formato que espera tu app
    cloudScenarios = data.map(s => ({
        id: s.id,
        gameType: s.game_type,
        heroPosition: s.hero_position,
        stacks: s.stacks,
        bigBlind: s.big_blind,
        heroCards: s.hero_cards,
        actions: s.actions,
        situation: s.situation,
        actionSequenceText: s.action_sequence_text,
        validActions: s.valid_actions,
        explanation: s.explanation
    }));

    console.log(`✅ ${cloudScenarios.length} escenarios cargados desde la nube.`);
}

function loadHistory() {
    const stored = localStorage.getItem('spinsdrill_sessions');
    sessionsHistory = stored ? JSON.parse(stored) : [];
}

// Cargar un escenario aleatorio
function loadRandomScenario() {
    // Si no hay escenarios en la nube, no podemos cargar nada
    if (!cloudScenarios || cloudScenarios.length === 0) {
        console.error("No hay escenarios cargados en la nube.");
        return;
    }

    session.totalQuestions++;
    actionsDiv.classList.remove('disabled');

    // Elegimos un escenario de la nube
    const randomIndex = Math.floor(Math.random() * cloudScenarios.length);
    currentScenario = cloudScenarios[randomIndex];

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
        const bb = Math.round(stack / (currentScenario.bigBlind || 20));
        let cardsHtml = '';

        if (stack === 0) return;

        if (isHero) {
            cardsHtml = currentScenario.heroCards.map(card => {
                let rank = card.rank || card;
                let suit = card.suit || null;
                let suitSymbol = '';
                let suitClass = '';
                if (suit) {
                    const symbols = { hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠' };
                    suitSymbol = symbols[suit];
                    suitClass = suit;
                }
                return `<span class="card" data-suit="${suitClass}">${rank}${suitSymbol}</span>`;
            }).join('');
        } else {
            cardsHtml = `<span class="card back">?</span><span class="card back">?</span>`;
        }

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

    const sb = (currentScenario.bigBlind || 20) / 2;
    const blindsInfo = `Blinds: ${sb}/${currentScenario.bigBlind || 20}`;
    feedbackDiv.innerHTML += `<p><strong>${blindsInfo}</strong></p>`;
    feedbackDiv.innerHTML = `<p><strong>Acción previa:</strong> ${currentScenario.actionSequenceText}</p>`;
}

function formatStack(chips) {
    if (chips >= 1000) {
        return (chips / 1000).toFixed(1) + 'k';
    }
    return chips.toString();
}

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
    session.timeout++;
    raiseModal.classList.add('hidden');
    feedbackDiv.innerHTML += '<p class="timeout">⏱️ Tiempo agotado. ¡Más rápido la próxima!</p>';
    setTimeout(loadRandomScenario, 3000);
}

actionsDiv.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') return;
    const action = e.target.dataset.action;
    handleUserAction(action);
});

function evaluateAction(action) {
    raiseModal.classList.add('hidden');
    clearInterval(timerInterval);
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
        const bb = currentScenario.bigBlind || 20;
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

function startSession() {
    session = {
        totalQuestions: 0,
        correct: 0,
        incorrect: 0,
        timeout: 0,
        startTime: new Date(),
        endTime: null
    };

    clearInterval(chronoInterval);
    chronoInterval = setInterval(updateChrono, 1000);
}

function updateChrono() {
    if (!session.startTime) return;
    const now = new Date();
    const diffMs = now - session.startTime;
    const diffSec = Math.floor(diffMs / 1000);
    const mins = Math.floor(diffSec / 60).toString().padStart(2, '0');
    const secs = (diffSec % 60).toString().padStart(2, '0');

    const chronoEl = document.getElementById('chrono-display');
    if (chronoEl) {
        chronoEl.textContent = `${mins}:${secs}`;
    }

    if (diffSec === 300) {
        console.log("🏆 ¡Hito alcanzado: 5 minutos!");
    }
    if (diffSec === 600) {
        console.log("🏆 ¡Hito alcanzado: 10 minutos!");
    }
    if (diffSec === 900) {
        console.log("🏆 ¡Hito alcanzado: 15 minutos!");
    }
}

async function endSession() {
    clearInterval(chronoInterval);
    session.endTime = new Date();
    const durationMs = session.endTime - session.startTime;
    const durationSec = Math.round(durationMs / 1000);

    const sessionToSave = { ...session, durationSec, date: new Date().toISOString() };
    sessionsHistory.push(sessionToSave);
    localStorage.setItem('spinsdrill_sessions', JSON.stringify(sessionsHistory));

    try {
        let profile = await getUserProfile();

        const newTotalHands = (profile?.total_hands || 0) + session.totalQuestions;
        const newCorrectHands = (profile?.correct_hands || 0) + session.correct;
        const newTotalTime = (profile?.total_time_seconds || 0) + durationSec;

        const user = await window.supabaseClient.auth.getUser();
        if (user.data.user) {
            const { data: streakData, error: streakError } = await window.supabaseClient
                .rpc('update_training_streak', {
                    p_user_id: user.data.user.id,
                    p_duration_seconds: durationSec
                });

            if (streakData && streakData[0].is_new_day) {
                console.log(`🔥 ¡Racha actualizada! Llevas ${streakData[0].current_streak} días.`);
            }
        }

        await updateUserProfile({
            total_hands: newTotalHands,
            correct_hands: newCorrectHands,
            total_time_seconds: newTotalTime
        });

        // Recargamos los datos de la nube para que la pantalla de inicio se actualice
        await loadCloudStats();

    } catch (error) {
        console.error("No se pudo guardar en la nube, pero se guardó en local:", error);
    }

    startSession();
}

function formatTime(sec) {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}m ${secs}s`;
}

// ==========================================
// FUNCIÓN DE INICIALIZACIÓN (Llamada desde init.js)
// ==========================================
async function initApp() {
    // 1. Cargar historial local y estadísticas de la nube
    loadHistory();
    await loadCloudStats();

    // 2.1 Cargar los escenarios desde Supabase
    await loadScenariosFromCloud();

    // 2.2 Asegurarnos de que las pantallas están en su sitio
    homeScreen.classList.remove('hidden');
    practiceScreen.classList.add('hidden');

    // 3. Detectar duplicados en consola
    detectDuplicates();

    // 4. Asignar eventos a los botones
    startBtn.onclick = () => {
        startSession();
        homeScreen.classList.add('hidden');
        practiceScreen.classList.remove('hidden');

        setTimeout(() => {
            loadRandomScenario();
        }, 100);
    };

    endBtn.onclick = async () => {
        await endSession(); // Ahora es asíncrono y espera a que se guarde y recarguen los datos
        practiceScreen.classList.add('hidden');
        homeScreen.classList.remove('hidden');
    };
}