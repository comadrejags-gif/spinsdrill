// ============================================================
// filters.js – Cálculos y filtrado de escenarios
// ============================================================

const RANK_ORDER = '23456789TJQKA';

// Normaliza rank: acepta '10' o 'T'
function normalizeRank(r) {
  const up = String(r).toUpperCase();
  return up === '10' ? 'T' : up;
}

// --- Stack efectivo en bb ---
function getEffectiveStackBB(scenario) {
  const bb = scenario.bigBlind || 20;
  const positions = ['BTN', 'SB', 'BB'];
  const heroIdx = positions.indexOf(scenario.heroPosition);
  const heroStack = scenario.stacks[heroIdx] || 0;
  const villainStacks = scenario.stacks.filter((s, i) => i !== heroIdx && s > 0);
  const effective = Math.min(heroStack, ...villainStacks);
  return Math.round(effective / bb);
}

// --- Etiquetas de la mano ---
function getHandTags(heroCards) {
  const tags = [];
  if (!Array.isArray(heroCards) || heroCards.length !== 2) return tags;

  const r1 = RANK_ORDER.indexOf(normalizeRank(heroCards[0].rank));
  const r2 = RANK_ORDER.indexOf(normalizeRank(heroCards[1].rank));
  if (r1 < 0 || r2 < 0) return tags;

  const high = Math.max(r1, r2);
  const low = Math.min(r1, r2);
  const gap = high - low;
  const isPair = r1 === r2;
  const isSuited = heroCards[0].suit === heroCards[1].suit;

  if (isPair) tags.push('pair');
  else tags.push(isSuited ? 'suited' : 'offsuit');

  if (!isPair && r1 >= 8 && r2 >= 8) tags.push('broadway');
  if (!isPair && gap === 1) tags.push('connector');
  if (!isPair && gap === 2) tags.push('gapper');
  if (!isPair && gap >= 3) tags.push('wide-gap');
  if (isSuited && gap === 1) tags.push('suited-connector');
  if (isSuited && gap === 2) tags.push('suited-gapper');
  if (high === 12 && !isPair) tags.push('ace-x');
  if (isPair && high >= 10) tags.push('premium-pair');
  if (high === 12 && low === 11) tags.push('AK');

  return tags;
}

// --- Situación (derivada de las acciones) ---
function getSituationType(scenario) {
  const priorActions = (scenario.actions || []).filter(
    a => a.position !== scenario.heroPosition &&
      a.type !== 'pending' &&
      a.type !== 'eliminated'
  );

  const raises = priorActions.filter(a => a.type === 'raise');
  const allins = priorActions.filter(a => a.type === 'allin');
  const limps = priorActions.filter(a => a.type === 'limp');

  if (allins.length > 0) return 'vs-shove';
  if (raises.length >= 2) return 'vs-3bet+';
  if (raises.length === 1) return 'vs-open';
  if (limps.length > 0) return 'vs-limp';
  return 'RFI'; // primero en actuar
}

// --- Filtrado principal ---
function filterScenarios(list, filters = {}) {
  return list.filter(s => {
    // Tipo de juego
    if (filters.gameType && filters.gameType !== 'all') {
      const gt = s.gameType || '3way';
      if (gt !== filters.gameType) return false;
    }

    // Stack efectivo en bb
    const effBB = getEffectiveStackBB(s);
    if (filters.minStackBB != null && effBB < filters.minStackBB) return false;
    if (filters.maxStackBB != null && effBB > filters.maxStackBB) return false;

    // Tamaño de ciega
    const bb = s.bigBlind || 20;
    if (filters.minBB != null && bb < filters.minBB) return false;
    if (filters.maxBB != null && bb > filters.maxBB) return false;

    // Posiciones
    if (filters.positions && filters.positions.length) {
      if (!filters.positions.includes(s.heroPosition)) return false;
    }

    // Etiquetas de mano (OR: si coincide alguna)
    if (filters.handTags && filters.handTags.length) {
      const tags = getHandTags(s.heroCards);
      if (!filters.handTags.some(t => tags.includes(t))) return false;
    }

    // Situación
    if (filters.situations && filters.situations.length) {
      const sit = s.situation || getSituationType(s);
      if (!filters.situations.includes(sit)) return false;
    }

    // Tags libres
    if (filters.userTags && filters.userTags.length) {
      const st = s.tags || [];
      if (!filters.userTags.some(t => st.includes(t))) return false;
    }

    return true;
  });
}