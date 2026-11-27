// ============================================================
// demo.js – Lógica de la demo interactiva
// ============================================================

const DEMO_IDS = [1, 3, 5, 7, 9];
const DEMO_MAX_HANDS = 5;

let demoState = {
    handIndex: 0,
    currentScenario: null,
    correct: 0,
    timerInterval: null,
    timeLeft: 15,
    isPlaying: false
};

// Elementos del DOM
const demoTableContainer = document.getElementById('demo-table-container');
const demoTimerDiv = document.getElementById('demo-timer');
const demoActionsDiv = document.getElementById('demo-actions');
const demoFeedbackDiv = document.getElementById('demo-feedback');
const demoOverlay = document.getElementById('demo-result-overlay');
const demoResultTitle = document.getElementById('demo-result-title');

// Nuevos elementos
const demoStartOverlay = document.getElementById('demo-start-overlay');
const demoStartBtn = document.getElementById('demo-start-btn');
const demoStopBtn = document.getElementById('demo-stop-btn');

// 1. Inicializar (se llama desde landing.js al cargar la página)
function initDemo() {
    if (typeof scenarios === 'undefined') {
        console.error('No se pudo cargar scenarios.js');
        return;
    }
    // Mostramos la mesa con la primera mano de fondo (pero sin timer)
    const sc = scenarios.find(s => s.id === DEMO_IDS[0]);
    if (sc) renderDemoTable(sc);
}

// 2. Comenzar la demo (al pulsar el botón)
function startDemo() {
    demoState.handIndex = 0;
    demoState.correct = 0;
    demoState.isPlaying = true;

    demoStartOverlay.classList.add('hidden');
    demoOverlay.classList.add('hidden');
    demoStopBtn.classList.remove('hidden');
    demoTimerDiv.classList.remove('hidden');
    demoActionsDiv.classList.remove('hidden');
    demoTableContainer.style.opacity = '1';

    loadDemoHand();
}

// 3. Cargar una mano
function loadDemoHand() {
    if (!demoState.isPlaying) return;

    if (demoState.handIndex >= DEMO_MAX_HANDS) {
        finishDemo();
        return;
    }

    const id = DEMO_IDS[demoState.handIndex];
    const sc = scenarios.find(s => s.id === id);

    if (!sc) {
        demoState.handIndex++;
        loadDemoHand();
        return;
    }

    demoState.currentScenario = sc;
    renderDemoTable(sc);
    resetDemoTimer();
    demoFeedbackDiv.innerHTML = '';
    demoActionsDiv.classList.remove('disabled');
}

// 4. Renderizar la mesa
function renderDemoTable(sc) {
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

        const actionObj = (sc.actions || []).find(a => a.position === pos);
        let actionClass = 'pending';
        let actionLabel = '';

        if (!isHero && actionObj) {
            const map = { fold: 'folded', limp: 'limped', raise: 'raised', allin: 'allin' };
            actionClass = map[actionObj.type] || 'pending';

            // Creamos el texto de la acción
            if (actionObj.type === 'raise' && actionObj.size) {
                actionLabel = `RAISE ${actionObj.size}BB`;
            } else if (actionObj.type === 'allin') {
                actionLabel = 'ALL-IN';
            } else {
                actionLabel = actionObj.type.toUpperCase(); // FOLD, LIMP, CALL
            }
        }

        html += `
      <div class="seat ${isHero ? 'hero' : actionClass}" data-position="${pos}" style="position: absolute; ${getSeatPosition(pos)}">
        <div class="position">${pos}</div>
        <div class="cards">${cardsHtml}</div>
        <div class="stack">${stack} (${bb}bb)</div>
        ${actionLabel ? `<div class="action-badge">${actionLabel}</div>` : ''}
      </div>
    `;
    });

    demoTableContainer.innerHTML = html;
}

function getSeatPosition(pos) {
    if (pos === 'BTN') return 'bottom: 25px; left: 50%; transform: translateX(-50%); width: 120px;';
    if (pos === 'SB') return 'top: 25px; left: 15%; width: 120px;';
    if (pos === 'BB') return 'top: 25px; right: 15%; width: 120px;';
    return '';
}

// 5. Temporizador
function resetDemoTimer() {
    clearInterval(demoState.timerInterval);
    demoState.timeLeft = 15;
    demoTimerDiv.textContent = demoState.timeLeft;

    demoState.timerInterval = setInterval(() => {
        demoState.timeLeft--;
        demoTimerDiv.textContent = demoState.timeLeft;

        if (demoState.timeLeft <= 0) {
            clearInterval(demoState.timerInterval);
            handleDemoTimeout();
        }
    }, 1000);
}

function handleDemoTimeout() {
    demoFeedbackDiv.innerHTML = '<p class="timeout">⏱️ Tiempo agotado.</p>';
    demoActionsDiv.classList.add('disabled');
    demoState.handIndex++;
    setTimeout(loadDemoHand, 2500);
}

// 6. Evaluar acción
function handleDemoAction(action) {
    if (!demoState.isPlaying || demoActionsDiv.classList.contains('disabled')) return;

    clearInterval(demoState.timerInterval);
    demoActionsDiv.classList.add('disabled');

    const sc = demoState.currentScenario;
    const isValid = sc.validActions.includes(action);

    if (isValid) {
        demoState.correct++;
        demoFeedbackDiv.innerHTML = `<p class="correct">✅ ¡Correcto! ${sc.explanation || ''}</p>`;
    } else {
        demoFeedbackDiv.innerHTML = `<p class="incorrect">❌ Incorrecto. ${sc.explanation || ''}</p>`;
    }

    demoState.handIndex++;
    setTimeout(loadDemoHand, 3500);
}

// 7. Terminar (fin normal)
function finishDemo() {
    demoState.isPlaying = false;
    clearInterval(demoState.timerInterval);

    // Ocultamos la mesa y los controles para que el overlay destaque
    demoTableContainer.style.opacity = '0.3';
    demoTimerDiv.classList.add('hidden');
    demoActionsDiv.classList.add('hidden');
    demoStopBtn.classList.add('hidden');
    demoFeedbackDiv.innerHTML = ''; // Limpiamos el feedback para que no haya distracciones

    // Mostramos el resultado
    demoOverlay.classList.remove('hidden');

    const titleTemplate = window.I18N.t('demo.result_title');
    demoResultTitle.textContent = titleTemplate.replace('{correct}', demoState.correct);
}

// 8. Detener manualmente
function stopDemo() {
    demoState.isPlaying = false;
    clearInterval(demoState.timerInterval);
    demoStartOverlay.classList.remove('hidden');
    demoStopBtn.classList.add('hidden');
    demoTimerDiv.classList.add('hidden');
    demoActionsDiv.classList.add('hidden');
    demoFeedbackDiv.innerHTML = '';
    demoTableContainer.style.opacity = '1';

    // Volver a mostrar la primera mano de fondo
    const sc = scenarios.find(s => s.id === DEMO_IDS[0]);
    if (sc) renderDemoTable(sc);
}

// 9. Event Listeners
demoStartBtn.addEventListener('click', startDemo);
demoStopBtn.addEventListener('click', stopDemo);

demoActionsDiv.addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') return;
    const action = e.target.dataset.action;
    handleDemoAction(action);
});