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
    endTime: null,
    history: []
};

let sessionsHistory = []; // Se cargará desde localStorage

// Elementos del DOM
const tableDiv = document.getElementById('table');
const timerDiv = document.getElementById('timer');
const actionsDiv = document.getElementById('actions');
const feedbackDiv = document.getElementById('feedback');
const homeScreen = document.getElementById('home-screen');
const practiceScreen = document.getElementById('practice-screen');
const startBtn = document.getElementById('start-practice');
const endBtn = document.getElementById('end-practice');
const statsSummary = document.getElementById('stats-summary');
const visualFeedback = document.getElementById('visual-feedback');
const visualIcon = document.getElementById('visual-icon');
const btnCall = document.getElementById('btn-call');
const resultsScreen = document.getElementById('results-screen');
const resultsSummary = document.getElementById('results-summary');
const resultsGrid = document.getElementById('results-grid');
const backToHomeBtn = document.getElementById('back-to-home');
const handDetailModal = document.getElementById('hand-detail-modal');
const handDetailTable = document.getElementById('hand-detail-table');
const handDetailExplanation = document.getElementById('hand-detail-explanation');
const closeHandDetailBtn = document.getElementById('close-hand-detail');
const scenariosCounter = document.getElementById('scenarios-counter');

const actionTypeToClass = {
    'fold': 'folded',
    'limp': 'limped',
    'raise': 'raised',
    'allin': 'allin',
    'pending': 'pending'
};

async function loadCloudStats() {
    const profile = await getUserProfile();
    if (profile) {
        const streakEl = document.getElementById('streak-display');
        if (streakEl) {
            streakEl.innerHTML = `🔥 Racha: ${profile.current_streak || 0} días <span style="font-size: 0.9rem; color: #94a3b8; font-weight: normal;">(Récord: ${profile.longest_streak || 0})</span>`;
        }

        if (statsSummary) {
            const totalHands = profile.total_hands || 0;
            const totalCorrect = profile.correct_hands || 0;
            const totalTime = profile.total_time_seconds || 0;
            const accuracy = totalHands > 0 ? Math.round((totalCorrect / totalHands) * 100) : 0;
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
        // Actualizar el contador de escenarios
        if (scenariosCounter && cloudScenarios.length > 0) {
            scenariosCounter.textContent = `📚 ${cloudScenarios.length} escenarios disponibles`;
        } else if (scenariosCounter) {
            scenariosCounter.textContent = `📚 Cargando escenarios...`;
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
    if (!cloudScenarios || cloudScenarios.length === 0) {
        console.error("No hay escenarios cargados en la nube.");
        return;
    }

    session.totalQuestions++;
    actionsDiv.classList.remove('disabled');

    const randomIndex = Math.floor(Math.random() * cloudScenarios.length);
    currentScenario = cloudScenarios[randomIndex];

    renderTable();
    resetTimer();
    feedbackDiv.innerHTML = '';

    // Lógica para cambiar Call por Check
    if (btnCall) {
        const isHeroBB = currentScenario.heroPosition === 'BB';
        const hasPreviousRaise = currentScenario.actions.some(a =>
            (a.type === 'raise' || a.type === 'allin') && a.position !== 'BB'
        );

        if (isHeroBB && !hasPreviousRaise) {
            btnCall.textContent = 'Check';
            btnCall.dataset.action = 'check';
        } else {
            btnCall.textContent = 'Call';
            btnCall.dataset.action = 'call';
        }
    }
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

    // Guardar timeout en el historial
    session.history.push({
        scenario: currentScenario,
        userAction: 'timeout',
        correct: false
    });

    feedbackDiv.innerHTML += '<p class="timeout">⏱️ Tiempo agotado. ¡Más rápido la próxima!</p>';
    setTimeout(loadRandomScenario, 1500);
}

actionsDiv.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') return;
    const action = e.target.dataset.action;
    handleUserAction(action);
});

function evaluateAction(action) {
    clearInterval(timerInterval);
    const isValid = currentScenario.validActions.includes(action);

    // Guardar en el historial de la sesión
    session.history.push({
        scenario: currentScenario,
        userAction: action,
        correct: isValid
    });

    const visualFeedback = document.getElementById('visual-feedback');
    const visualIcon = document.getElementById('visual-icon');

    if (isValid) {
        session.correct++;
        visualIcon.textContent = '✅';
    } else {
        session.incorrect++;
        visualIcon.textContent = '❌';
    }

    visualFeedback.classList.remove('hidden');
    actionsDiv.classList.add('disabled');

    setTimeout(() => {
        visualFeedback.classList.add('hidden');
        if (isValid) {
            feedbackDiv.innerHTML += `<p class="correct">✅ Correcto: ${currentScenario.explanation}</p>`;
        } else {
            feedbackDiv.innerHTML += `<p class="incorrect">❌ Incorrecto. ${currentScenario.explanation}</p>`;
        }
    }, 1500);

    setTimeout(loadRandomScenario, 2000);
}

function handleUserAction(action) {
    if (action === 'raise') {
        evaluateAction('raise');
        return;
    }
    evaluateAction(action);
}

function startSession() {
    session = {
        totalQuestions: 0,
        correct: 0,
        incorrect: 0,
        timeout: 0,
        startTime: new Date(),
        endTime: null,
        history: []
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

        await loadCloudStats();

    } catch (error) {
        console.error("No se pudo guardar en la nube, pero se guardó en local:", error);
    }
}

function formatTime(sec) {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}m ${secs}s`;
}

function showResultsScreen() {
    const total = session.history.length;
    const correct = session.history.filter(h => h.correct).length;
    resultsSummary.textContent = `Has acertado ${correct} de ${total} manos`;

    resultsGrid.innerHTML = '';
    session.history.forEach((hand, index) => {
        const handDiv = document.createElement('div');
        handDiv.className = `result-hand ${hand.correct ? 'correct' : 'incorrect'}`;
        handDiv.dataset.index = index;

        const cardsHtml = hand.scenario.heroCards.map(card => {
            const symbols = { hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠' };
            return `<span class="mini-card" data-suit="${card.suit}">${card.rank}${symbols[card.suit]}</span>`;
        }).join('');

        handDiv.innerHTML = `
            <div class="mini-cards">${cardsHtml}</div>
            <div class="result-icon">${hand.correct ? '✅' : '❌'}</div>
        `;

        handDiv.addEventListener('click', () => openHandDetail(hand));
        resultsGrid.appendChild(handDiv);
    });

    practiceScreen.classList.add('hidden');
    resultsScreen.classList.remove('hidden');
}

function openHandDetail(hand) {
    const sc = hand.scenario;
    const positions = ['BTN', 'SB', 'BB'];
    let html = '';

    positions.forEach(pos => {
        const isHero = pos === sc.heroPosition;
        const stack = sc.stacks[positions.indexOf(pos)];
        if (stack === 0) return;

        const bb = Math.round(stack / (sc.bigBlind || 20));
        let cardsHtml = '';
        if (isHero) {
            cardsHtml = sc.heroCards.map(card => {
                const symbols = { hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠' };
                return `<span class="card" data-suit="${card.suit}">${card.rank}${symbols[card.suit]}</span>`;
            }).join('');
        } else {
            cardsHtml = `<span class="card back">?</span><span class="card back">?</span>`;
        }

        let actionClass = isHero ? 'hero' : 'pending';
        if (!isHero) {
            const actionObj = (sc.actions || []).find(a => a.position === pos);
            if (actionObj) {
                actionClass = actionTypeToClass[actionObj.type] || 'pending';
            }
        }

        // Usamos las clases de posición que ya tienes definidas en styles.css
        html += `
            <div class="seat ${actionClass}" data-position="${pos}">
                <div class="position">${pos}</div>
                <div class="cards">${cardsHtml}</div>
                <div class="stack">${stack} (${bb}bb)</div>
            </div>
        `;
    });

    handDetailTable.innerHTML = html;

    const resultText = hand.correct ? '✅ Correcto' : '❌ Incorrecto';
    handDetailExplanation.innerHTML = `
        <p><strong>${resultText}</strong> - Tu acción: <em>${hand.userAction}</em></p>
        <p><strong>Acción previa:</strong> ${sc.actionSequenceText || 'N/A'}</p>
        <p><strong>Explicación:</strong> ${sc.explanation || 'Sin explicación disponible'}</p>
    `;

    handDetailModal.classList.remove('hidden');
}

async function initApp() {
    loadHistory();
    await loadScenariosFromCloud();   // <-- Primero cargar escenarios
    await loadCloudStats();

    homeScreen.classList.remove('hidden');
    practiceScreen.classList.add('hidden');

    startBtn.onclick = () => {
        startSession();
        homeScreen.classList.add('hidden');
        resultsScreen.classList.add('hidden'); // <-- AÑADE ESTA LÍNEA
        practiceScreen.classList.remove('hidden');

        setTimeout(() => {
            loadRandomScenario();
        }, 100);
    };

    endBtn.onclick = async () => {
        await endSession();
        showResultsScreen(); // <-- En lugar de ocultar practice y mostrar home
    };

    backToHomeBtn.onclick = () => {
        resultsScreen.classList.add('hidden');
        homeScreen.classList.remove('hidden');
    };

    closeHandDetailBtn.onclick = () => {
        handDetailModal.classList.add('hidden');
    };

    const manageSubBtn = document.getElementById('manage-subscription');
    if (manageSubBtn) {
        manageSubBtn.onclick = async () => {
            try {
                const { data: { session } } = await window.supabaseClient.auth.getSession();

                if (!session || !session.access_token) {
                    alert('Debes iniciar sesión para gestionar tu suscripción.');
                    return;
                }

                const response = await fetch('https://hosacqvjlmvcbpdemmbs.supabase.co/functions/v1/create-portal-session', {
                    method: 'POST',
                    headers: {
                        'Authorization': 'Bearer ' + session.access_token,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({})
                });

                // Verificar que la respuesta sea JSON antes de parsear
                const contentType = response.headers.get('content-type');
                if (!contentType || !contentType.includes('application/json')) {
                    const text = await response.text();
                    console.error('Respuesta no JSON:', text);
                    alert('Error del servidor. Inténtalo de nuevo más tarde.');
                    return;
                }

                const data = await response.json();

                if (data.url) {
                    window.location.href = data.url;
                } else {
                    console.error('No se recibió URL del portal:', data);
                    alert('No se pudo abrir el portal. Inténtalo de nuevo.');
                }
            } catch (error) {
                console.error('Error abriendo el portal:', error);
                alert('No se pudo abrir el portal de gestión. Inténtalo de nuevo.');
            }
        };
    }
}