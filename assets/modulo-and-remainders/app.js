'use strict';

/* ------------------------------------------------------------------
   Asset identity — must match meta.json and the repository manifest.
------------------------------------------------------------------ */
const LOGITS_ASSET = {
  id: 'modulo-and-remainders',
  version: 1
};

/* ------------------------------------------------------------------
   Logits bridge contract (logits.math.v1)
------------------------------------------------------------------ */
const LOGITS_CHANNEL = 'logits.math.v1';
const REQUIRED_ACTIVITY_IDS = ['recognize', 'apply', 'transfer'];
const STORAGE_KEY = `logits.math.${LOGITS_ASSET.id}.v${LOGITS_ASSET.version}`;

const LOGITS_PARENT_ORIGIN = resolveParentOrigin();

let logitsInitialized = false;
let progressSendTimer = null;

/* ------------------------------------------------------------------
   Lesson configuration
------------------------------------------------------------------ */
const PLAYGROUND_DEFAULTS = { n: 17, d: 5 };
const N_RANGE = { min: 0, max: 48 };
const D_RANGE = { min: 1, max: 12 };

const PRACTICE = [
  {
    id: 'recognize',
    kind: 'choice',
    answer: 'a',
    hints: [
      'The remainder is what is left after removing as many full groups of d as possible.',
      'If the leftover reached d, another full group would fit. A remainder also cannot be negative.'
    ],
    reasoning: 'After removing full groups of size d, the leftover must be at least 0 and strictly less than d, so the possible remainders are 0, 1, ..., d − 1.',
    incorrectMessage: 'Not quite. Check which values a remainder can take when the divisor is d.'
  },
  {
    id: 'apply',
    kind: 'numeric',
    answer: 5,
    hints: [
      'Find the largest multiple of 6 that is at most 47.',
      '6 × 7 = 42, so subtract 42 from 47 to get the remainder.'
    ],
    reasoning: '47 = 6 × 7 + 5, and 0 ≤ 5 < 6, so 47 mod 6 = 5.',
    incorrectMessage: 'Not quite. Subtract the largest multiple of 6 that is at most 47 from 47.'
  },
  {
    id: 'transfer',
    kind: 'numeric',
    answer: 4,
    hints: [
      '14 is a multiple of 7 (2 × 7), so adding 14 adds exactly two whole groups.',
      'Adding a multiple of the divisor never changes the remainder.'
    ],
    reasoning: 'n + 14 = n + 2 × 7 adds two full groups of 7, so the leftover is unchanged: (n + 14) mod 7 = 4.',
    incorrectMessage: 'Not quite. Think about whether 14 is a multiple of 7 and what that does to the remainder.'
  }
];

const PRACTICE_BY_ID = Object.fromEntries(PRACTICE.map(def => [def.id, def]));

const PREDICTION_CORRECT = 'same';
const PREDICTION_OPTIONS = ['same', 'plus1', 'zero'];

/* ------------------------------------------------------------------
   State
------------------------------------------------------------------ */
function freshPractice() {
  return {
    recognize: {
      selected: null,
      status: 'idle',
      attempts: 0,
      hintsShown: 0,
      attemptHistory: []
    },
    apply: {
      value: '',
      status: 'idle',
      attempts: 0,
      hintsShown: 0,
      attemptHistory: []
    },
    transfer: {
      value: '',
      status: 'idle',
      attempts: 0,
      hintsShown: 0,
      attemptHistory: []
    }
  };
}

function freshState() {
  return {
    n: PLAYGROUND_DEFAULTS.n,
    d: PLAYGROUND_DEFAULTS.d,
    touched: false,
    prediction: {
      selected: null,
      status: 'idle',
      attempts: 0,
      attemptHistory: []
    },
    practice: freshPractice()
  };
}

let state = freshState();

/* ------------------------------------------------------------------
   DOM references
------------------------------------------------------------------ */
const $ = id => document.getElementById(id);

const els = {
  resetLesson: $('reset-lesson'),
  resetPlayground: $('reset-playground'),
  groupsView: $('groups-view'),
  groupsSummary: $('groups-summary'),
  numberLine: $('number-line'),
  equation: $('equation'),
  derivedQ: $('derived-q'),
  derivedR: $('derived-r'),
  derivedCheck: $('derived-check'),
  nRange: $('n-range'),
  dRange: $('d-range'),
  nNumber: $('n-number'),
  dNumber: $('d-number'),
  nInvalid: $('n-invalid'),
  dInvalid: $('d-invalid'),
  predictionCheck: $('prediction-check'),
  predictionFeedback: $('prediction-feedback'),
  workedExample: $('worked-example'),
  practiceProgress: $('practice-progress'),
  completionBanner: $('completion-banner')
};

/* ------------------------------------------------------------------
   Helpers
------------------------------------------------------------------ */
function isEmbedded() {
  return window.parent !== window;
}

function resolveParentOrigin() {
  try {
    const params = new URLSearchParams(window.location.search);
    const supplied = params.get('parentOrigin');
    if (supplied) {
      const origin = new URL(supplied).origin;
      if (origin !== 'null') return origin;
    }
  } catch (error) {
    /* fall through to referrer */
  }

  if (document.referrer) {
    try {
      const origin = new URL(document.referrer).origin;
      if (origin !== window.location.origin) return origin;
    } catch (error) {
      /* fall through to null */
    }
  }
  return null;
}

function clampInt(value, min, max, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.round(parsed)));
}

function targetOrigin() {
  return LOGITS_PARENT_ORIGIN || '*';
}

function isNumericAnswer(text, expected) {
  const trimmed = String(text).trim();
  if (!/^[+-]?\d+$/.test(trimmed)) return false;
  if (expected === null || expected === undefined) return true;
  return Number(trimmed) === expected;
}

function getSolvedCount() {
  return REQUIRED_ACTIVITY_IDS.filter(
    id => state.practice[id] && state.practice[id].status === 'solved'
  ).length;
}

/* ------------------------------------------------------------------
   Progress snapshot + Logits bridge
------------------------------------------------------------------ */
function buildProgressSnapshot() {
  const activityIds = Object.keys(state.practice);
  const requiredActivityIds = REQUIRED_ACTIVITY_IDS.slice();
  const solvedActivityIds = requiredActivityIds.filter(
    id => state.practice[id] && state.practice[id].status === 'solved'
  );

  return {
    schemaVersion: 1,
    assetId: LOGITS_ASSET.id,
    assetVersion: LOGITS_ASSET.version,
    playground: {
      n: state.n,
      d: state.d,
      touched: state.touched
    },
    prediction: {
      submittedAnswer: state.prediction.selected,
      isCorrect: state.prediction.status === 'correct',
      required: false
    },
    activities: Object.fromEntries(activityIds.map(id => {
      const item = state.practice[id];
      const def = PRACTICE_BY_ID[id];
      const lastAttempt = item.attemptHistory[item.attemptHistory.length - 1];
      let submittedAnswer = null;
      if (lastAttempt) {
        submittedAnswer = lastAttempt.answer;
      } else if (def && def.kind === 'choice') {
        submittedAnswer = item.selected ?? null;
      } else if (item.value !== undefined && item.value !== null && String(item.value).trim() !== '') {
        submittedAnswer = isNumericAnswer(item.value, null) ? Number(String(item.value).trim()) : item.value;
      }

      return [id, {
        submittedAnswer,
        isCorrect: item.status === 'solved',
        solved: item.status === 'solved',
        required: requiredActivityIds.includes(id),
        attemptCount: item.attempts,
        hintsUsed: item.hintsShown,
        attemptHistory: item.attemptHistory ?? []
      }];
    })),
    completion: {
      requiredActivityIds,
      solvedActivityIds,
      solvedCount: solvedActivityIds.length,
      requiredCount: requiredActivityIds.length,
      isSolved: solvedActivityIds.length === requiredActivityIds.length
    }
  };
}

function sendProgressToLogits() {
  if (!logitsInitialized || !isEmbedded()) return;

  window.parent.postMessage({
    channel: LOGITS_CHANNEL,
    type: 'LOGITS_PROGRESS_UPDATE',
    assetId: LOGITS_ASSET.id,
    assetVersion: LOGITS_ASSET.version,
    payload: buildProgressSnapshot()
  }, targetOrigin());
}

function scheduleProgressSync() {
  if (!logitsInitialized || !isEmbedded()) return;
  clearTimeout(progressSendTimer);
  progressSendTimer = setTimeout(sendProgressToLogits, 250);
}

function announceReady() {
  if (!isEmbedded()) return;
  window.parent.postMessage({
    channel: LOGITS_CHANNEL,
    type: 'LOGITS_READY',
    assetId: LOGITS_ASSET.id,
    assetVersion: LOGITS_ASSET.version
  }, targetOrigin());
}

function sendImmediatelyOnEvidence() {
  if (!logitsInitialized || !isEmbedded()) return;
  clearTimeout(progressSendTimer);
  sendProgressToLogits();
}

/* ------------------------------------------------------------------
   Persistence: standalone preview uses localStorage; inside Logits the
   host-provided snapshot is authoritative.
------------------------------------------------------------------ */
function saveState() {
  if (!isEmbedded()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(buildProgressSnapshot()));
    } catch (error) {
      /* storage may be unavailable in private or sandboxed contexts */
    }
  }
  scheduleProgressSync();
}

function loadLocalState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    return restoreProgress(JSON.parse(raw));
  } catch (error) {
    return freshState();
  }
}

/* ------------------------------------------------------------------
   Restore + validation
------------------------------------------------------------------ */
function restoreActivity(id, saved, fresh) {
  const item = fresh.practice[id];
  const def = PRACTICE_BY_ID[id];
  if (!item || !def || !saved || typeof saved !== 'object') return;

  const rawAnswer = saved.submittedAnswer;

  if (def.kind === 'choice') {
    if (typeof rawAnswer === 'string' && def.answer) {
      const validOptions = getOptionValues(id);
      if (validOptions.includes(rawAnswer)) item.selected = rawAnswer;
    }
  } else if (rawAnswer !== null && rawAnswer !== undefined) {
    item.value = String(rawAnswer);
  }

  item.attempts = Number.isInteger(saved.attemptCount) && saved.attemptCount >= 0
    ? saved.attemptCount
    : 0;

  item.hintsShown = Number.isInteger(saved.hintsUsed) && saved.hintsUsed >= 0
    ? Math.min(saved.hintsUsed, def.hints.length)
    : 0;

  item.attemptHistory = Array.isArray(saved.attemptHistory)
    ? saved.attemptHistory
        .filter(entry => entry && typeof entry === 'object')
        .map((entry, index) => ({
          answer: entry.answer ?? null,
          isCorrect: Boolean(entry.isCorrect),
          attempt: Number.isInteger(entry.attempt) ? entry.attempt : index + 1,
          hintsUsed: Number.isInteger(entry.hintsUsed) ? entry.hintsUsed : 0
        }))
    : [];

  if (saved.solved === true && saved.isCorrect === true) {
    item.status = 'solved';
  } else if (item.attempts > 0 || item.attemptHistory.length > 0) {
    item.status = item.attemptHistory.length > 0 &&
      item.attemptHistory[item.attemptHistory.length - 1].isCorrect
      ? 'solved'
      : 'incorrect';
  } else {
    item.status = 'idle';
  }
}

function getOptionValues(id) {
  const fieldset = document.getElementById(`${id}-options`);
  if (!fieldset) return [];
  return Array.from(fieldset.querySelectorAll('input[type="radio"]')).map(input => input.value);
}

function restoreProgress(progress) {
  const fresh = freshState();
  if (!progress || typeof progress !== 'object') return fresh;
  if (progress.schemaVersion !== 1) return fresh;
  if (progress.assetId !== undefined && progress.assetId !== LOGITS_ASSET.id) return fresh;
  if (progress.assetVersion !== undefined && progress.assetVersion !== LOGITS_ASSET.version) return fresh;

  const playground = progress.playground;
  if (playground && typeof playground === 'object') {
    fresh.n = clampInt(playground.n, N_RANGE.min, N_RANGE.max, PLAYGROUND_DEFAULTS.n);
    fresh.d = clampInt(playground.d, D_RANGE.min, D_RANGE.max, PLAYGROUND_DEFAULTS.d);
    fresh.touched = playground.touched === true;
  }

  const prediction = progress.prediction;
  if (prediction && typeof prediction === 'object') {
    if (typeof prediction.submittedAnswer === 'string' &&
        PREDICTION_OPTIONS.includes(prediction.submittedAnswer)) {
      fresh.prediction.selected = prediction.submittedAnswer;
      fresh.prediction.status = prediction.isCorrect === true ? 'correct' : 'incorrect';
      fresh.prediction.attempts = 1;
    }
  }

  const activities = progress.activities;
  if (activities && typeof activities === 'object') {
    Object.keys(fresh.practice).forEach(id => {
      if (Object.prototype.hasOwnProperty.call(activities, id)) {
        restoreActivity(id, activities[id], fresh);
      }
    });
  }

  return fresh;
}

function initializeFromLogits(progress) {
  if (logitsInitialized) return;
  state = restoreProgress(progress);
  logitsInitialized = true;
  clearInvalid('n');
  clearInvalid('d');
  renderAll();
}

/* ------------------------------------------------------------------
   Playground rendering
------------------------------------------------------------------ */
function showInvalid(kind, message) {
  const isN = kind === 'n';
  const messageEl = isN ? els.nInvalid : els.dInvalid;
  const numberEl = isN ? els.nNumber : els.dNumber;
  messageEl.textContent = message;
  messageEl.hidden = false;
  numberEl.setAttribute('aria-invalid', 'true');
}

function clearInvalid(kind) {
  const isN = kind === 'n';
  const messageEl = isN ? els.nInvalid : els.dInvalid;
  const numberEl = isN ? els.nNumber : els.dNumber;
  messageEl.textContent = '';
  messageEl.hidden = true;
  numberEl.removeAttribute('aria-invalid');
}

function makeDot() {
  const dot = document.createElement('span');
  dot.className = 'dot';
  return dot;
}

function makeGroupBox(count, captionText, isRemainder) {
  const box = document.createElement('div');
  box.className = isRemainder ? 'group-box remainder-box' : 'group-box';

  const dots = document.createElement('div');
  dots.className = 'dots';
  for (let i = 0; i < count; i += 1) dots.appendChild(makeDot());

  const caption = document.createElement('span');
  caption.className = 'group-caption';
  caption.textContent = captionText;

  box.appendChild(dots);
  box.appendChild(caption);
  return box;
}

function renderGroups(n, d, q, r) {
  els.groupsView.replaceChildren();

  if (n === 0) {
    const empty = document.createElement('p');
    empty.className = 'groups-empty';
    empty.textContent = 'No items yet — move the n slider to add items.';
    els.groupsView.appendChild(empty);
    return;
  }

  for (let i = 0; i < q; i += 1) {
    els.groupsView.appendChild(makeGroupBox(d, `Group ${i + 1}`, false));
  }

  if (r > 0) {
    els.groupsView.appendChild(makeGroupBox(r, `Left over: ${r}`, true));
  }
}

function svgEl(name, attrs) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', name);
  Object.keys(attrs).forEach(key => el.setAttribute(key, String(attrs[key])));
  return el;
}

function renderNumberLine(n, d) {
  const W = 640;
  const H = 78;
  const padL = 28;
  const padR = 28;
  const axisY = 50;
  const axisMax = Math.max(n, d, 1);
  const toX = value => padL + (value / axisMax) * (W - padL - padR);

  const svg = svgEl('svg', {
    viewBox: `0 0 ${W} ${H}`,
    role: 'img',
    'aria-label': `Number line from 0 to ${axisMax}. Multiples of ${d} are marked, and n = ${n} is marked at ${n}.`
  });

  svg.appendChild(svgEl('line', {
    x1: padL, y1: axisY, x2: W - padR, y2: axisY, class: 'number-line-axis'
  }));

  const tickCount = Math.floor(axisMax / d) + 1;
  const labelEvery = Math.max(1, Math.ceil(tickCount / 10));
  let tickIndex = 0;

  for (let m = 0; m <= axisMax; m += d) {
    const x = toX(m);
    svg.appendChild(svgEl('line', {
      x1: x, y1: axisY - 6, x2: x, y2: axisY + 6, class: 'number-line-tick'
    }));

    if (tickIndex % labelEvery === 0 || m === 0) {
      const label = svgEl('text', {
        x, y: axisY + 21,
        'text-anchor': m === 0 ? 'start' : 'middle',
        class: 'number-line-label'
      });
      label.textContent = String(m);
      svg.appendChild(label);
    }
    tickIndex += 1;
  }

  const nx = toX(n);
  svg.appendChild(svgEl('line', {
    x1: nx, y1: axisY - 22, x2: nx, y2: axisY, class: 'number-line-marker-line'
  }));
  svg.appendChild(svgEl('circle', {
    cx: nx, cy: axisY, r: 6, class: 'number-line-marker'
  }));

  const nMargin = 44;
  const markerLabel = svgEl('text', {
    x: Math.min(W - nMargin, Math.max(nMargin, nx)),
    y: axisY - 28,
    'text-anchor': 'middle',
    class: 'number-line-marker-label'
  });
  markerLabel.textContent = `n = ${n}`;
  svg.appendChild(markerLabel);

  els.numberLine.replaceChildren(svg);
}

function renderPlayground() {
  const n = clampInt(state.n, N_RANGE.min, N_RANGE.max, PLAYGROUND_DEFAULTS.n);
  const d = clampInt(state.d, D_RANGE.min, D_RANGE.max, PLAYGROUND_DEFAULTS.d);
  state.n = n;
  state.d = d;

  const q = Math.floor(n / d);
  const r = n - q * d;

  els.nRange.value = String(n);
  els.dRange.value = String(d);
  if (document.activeElement !== els.nNumber) els.nNumber.value = String(n);
  if (document.activeElement !== els.dNumber) els.dNumber.value = String(d);

  renderGroups(n, d, q, r);
  renderNumberLine(n, d);

  if (n === 0) {
    els.groupsSummary.textContent = `0 items make 0 full groups of ${d}, with 0 left over.`;
  } else {
    const groupWord = q === 1 ? 'group' : 'groups';
    const itemWord = r === 1 ? 'item' : 'items';
    els.groupsSummary.textContent = `${n} items grouped by ${d} make ${q} full ${groupWord}, with ${r} ${itemWord} left over.`;
  }

  els.equation.textContent = `${n} = ${q} × ${d} + ${r}`;
  els.derivedQ.textContent = String(q);
  els.derivedR.textContent = String(r);
  els.derivedCheck.textContent = `${q} × ${d} + ${r} = ${n}`;
}

function handlePlaygroundInput(kind, rawValue, source) {
  const isN = kind === 'n';
  const range = isN ? N_RANGE : D_RANGE;
  const label = isN ? 'Number of items n' : 'Group size d';
  const parsed = Number(rawValue);
  const isValid = Number.isInteger(parsed) && parsed >= range.min && parsed <= range.max;

  if (!isValid) {
    if (source === 'range') {
      /* Range input is always in range. */
      return;
    }
    showInvalid(kind, `${label} must be a whole number from ${range.min} to ${range.max}.`);
    return;
  }

  clearInvalid(kind);
  state[kind] = parsed;
  state.touched = true;
  renderPlayground();
  saveState();
}

function finalizeInvalidNumberInput(kind) {
  const isN = kind === 'n';
  const input = isN ? els.nNumber : els.dNumber;
  const range = isN ? N_RANGE : D_RANGE;
  const current = isN ? state.n : state.d;
  input.value = String(current);
  if (input.getAttribute('aria-invalid') === 'true') {
    const label = isN ? 'Number of items n' : 'Group size d';
    showInvalid(
      kind,
      `${label} must be a whole number from ${range.min} to ${range.max}. Keeping ${current}.`
    );
  }
}

/* ------------------------------------------------------------------
   Prediction rendering + checking
------------------------------------------------------------------ */
function renderPrediction() {
  const prediction = state.prediction;
  const radios = document.querySelectorAll('input[name="prediction"]');
  const locked = prediction.status === 'correct';

  radios.forEach(radio => {
    radio.checked = prediction.selected === radio.value;
    radio.disabled = locked;
  });

  const feedback = els.predictionFeedback;
  feedback.className = 'practice-feedback';

  if (prediction.status === 'correct') {
    feedback.classList.add('correct');
    feedback.textContent = 'Correct. Adding d adds exactly one full group, so the remainder stays the same.';
  } else if (prediction.status === 'incorrect') {
    feedback.classList.add('incorrect');
    feedback.textContent = 'Not quite. Try changing n by the current group size with the sliders and watch the remainder.';
  } else {
    feedback.textContent = '';
  }

  els.predictionCheck.disabled = locked || !prediction.selected;
  els.predictionCheck.textContent = locked ? 'Prediction checked' : 'Check prediction';
}

function checkPrediction() {
  const prediction = state.prediction;
  if (!prediction.selected || prediction.status === 'correct') return;

  const isCorrect = prediction.selected === PREDICTION_CORRECT;
  prediction.attempts += 1;
  prediction.attemptHistory.push({
    answer: prediction.selected,
    isCorrect,
    attempt: prediction.attempts,
    hintsUsed: 0
  });
  prediction.status = isCorrect ? 'correct' : 'incorrect';

  renderPrediction();
  saveState();
  if (isCorrect) sendImmediatelyOnEvidence();
}

/* ------------------------------------------------------------------
   Practice rendering + checking
------------------------------------------------------------------ */
function statusLabel(status) {
  if (status === 'solved') return '✓ Solved';
  if (status === 'incorrect') return 'Try again';
  return 'Not started';
}

function renderPracticeCard(def) {
  const item = state.practice[def.id];
  const card = document.getElementById(`card-${def.id}`);
  const statusPill = document.getElementById(`${def.id}-status`);
  const checkButton = document.getElementById(`${def.id}-check`);
  const hintButton = document.getElementById(`${def.id}-hint`);
  const hintBox = document.getElementById(`${def.id}-hint-box`);
  const feedback = document.getElementById(`${def.id}-feedback`);

  if (!card || !item) return;

  const solved = item.status === 'solved';
  card.classList.toggle('solved', solved);
  card.classList.toggle('incorrect', item.status === 'incorrect');

  statusPill.textContent = statusLabel(item.status);
  statusPill.className = `status-pill${solved ? ' solved' : item.status === 'incorrect' ? ' incorrect' : ''}`;

  if (def.kind === 'choice') {
    const inputs = card.querySelectorAll(`input[name="${def.id}"]`);
    inputs.forEach(input => {
      input.checked = item.selected === input.value;
      input.disabled = solved;
    });
  } else {
    const input = document.getElementById(`${def.id}-input`);
    if (input) {
      input.disabled = solved;
      if (document.activeElement !== input) input.value = item.value;
    }
  }

  const hasUsableAnswer = def.kind === 'choice'
    ? item.selected !== null && item.selected !== undefined
    : String(item.value || '').trim() !== '';

  checkButton.disabled = solved || !hasUsableAnswer;
  checkButton.textContent = solved ? 'Solved' : 'Check answer';

  hintButton.disabled = solved || item.hintsShown >= def.hints.length;
  if (solved) {
    hintButton.textContent = 'Show hint';
  } else if (item.hintsShown === 0) {
    hintButton.textContent = 'Show hint';
  } else if (item.hintsShown >= def.hints.length) {
    hintButton.textContent = 'All hints shown';
  } else {
    hintButton.textContent = `Show another hint (${item.hintsShown}/${def.hints.length})`;
  }

  if (item.hintsShown > 0 && !solved) {
    hintBox.hidden = false;
    hintBox.replaceChildren();
    const list = document.createElement('ol');
    def.hints.slice(0, item.hintsShown).forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
    hintBox.appendChild(list);
  } else {
    hintBox.hidden = true;
    hintBox.replaceChildren();
  }

  feedback.className = 'practice-feedback';
  if (solved) {
    feedback.classList.add('correct');
    feedback.textContent = `Correct. ${def.reasoning}`;
  } else if (item.status === 'incorrect') {
    feedback.classList.add('incorrect');
    feedback.textContent = def.incorrectMessage;
  } else {
    feedback.textContent = '';
  }
}

function renderPractice() {
  PRACTICE.forEach(renderPracticeCard);

  const solvedCount = getSolvedCount();
  const requiredCount = REQUIRED_ACTIVITY_IDS.length;
  els.practiceProgress.textContent = `${solvedCount} of ${requiredCount} required questions solved`;
  els.completionBanner.hidden = solvedCount !== requiredCount;
}

function renderAll() {
  renderPlayground();
  renderPrediction();
  renderPractice();
}

function showHint(id) {
  const def = PRACTICE_BY_ID[id];
  const item = state.practice[id];
  if (!def || !item || item.status === 'solved') return;
  if (item.hintsShown >= def.hints.length) return;
  item.hintsShown += 1;
  renderPractice();
  saveState();
}

function checkPractice(id) {
  const def = PRACTICE_BY_ID[id];
  const item = state.practice[id];
  if (!def || !item || item.status === 'solved') return;

  let answerText;
  if (def.kind === 'choice') {
    if (item.selected === null || item.selected === undefined) return;
    answerText = item.selected;
  } else {
    answerText = String(item.value || '').trim();
    if (answerText === '') return;
  }

  const isCorrect = def.kind === 'choice'
    ? answerText === def.answer
    : isNumericAnswer(answerText, def.answer);

  let submittedAnswer = answerText;
  if (def.kind === 'numeric') {
    submittedAnswer = isNumericAnswer(answerText, null) ? Number(answerText) : answerText;
  }

  item.attempts += 1;
  item.attemptHistory.push({
    answer: submittedAnswer,
    isCorrect,
    attempt: item.attempts,
    hintsUsed: item.hintsShown
  });
  item.status = isCorrect ? 'solved' : 'incorrect';

  renderPractice();
  saveState();

  if (isCorrect && getSolvedCount() === REQUIRED_ACTIVITY_IDS.length) {
    sendImmediatelyOnEvidence();
  }
}

/* ------------------------------------------------------------------
   Reset
------------------------------------------------------------------ */
function hasLessonEvidence() {
  if (state.touched) return true;
  if (state.prediction.attempts > 0) return true;
  return Object.values(state.practice).some(item =>
    item.attempts > 0 ||
    item.hintsShown > 0 ||
    (item.selected !== null && item.selected !== undefined) ||
    String(item.value || '').trim() !== ''
  );
}

function resetLesson() {
  if (hasLessonEvidence()) {
    const confirmed = window.confirm(
      'Reset this activity? Your answers, hints, and playground prediction on this page will be cleared.'
    );
    if (!confirmed) return;
  }

  state = freshState();
  clearInvalid('n');
  clearInvalid('d');
  renderAll();
  saveState();
  sendImmediatelyOnEvidence();
}

function resetPlayground() {
  if (state.prediction.attempts > 0) {
    const confirmed = window.confirm('Reset the playground? This also clears your prediction for this playground.');
    if (!confirmed) return;
  }

  state.n = PLAYGROUND_DEFAULTS.n;
  state.d = PLAYGROUND_DEFAULTS.d;
  state.touched = false;
  state.prediction = {
    selected: null,
    status: 'idle',
    attempts: 0,
    attemptHistory: []
  };
  clearInvalid('n');
  clearInvalid('d');
  renderPlayground();
  renderPrediction();
  saveState();
}

/* ------------------------------------------------------------------
   Event wiring
------------------------------------------------------------------ */
els.nRange.addEventListener('input', event => {
  handlePlaygroundInput('n', event.target.value, 'range');
});

els.dRange.addEventListener('input', event => {
  handlePlaygroundInput('d', event.target.value, 'range');
});

els.nNumber.addEventListener('input', event => {
  handlePlaygroundInput('n', event.target.value, 'number');
});

els.dNumber.addEventListener('input', event => {
  handlePlaygroundInput('d', event.target.value, 'number');
});

els.nNumber.addEventListener('change', () => finalizeInvalidNumberInput('n'));
els.dNumber.addEventListener('change', () => finalizeInvalidNumberInput('d'));
els.nNumber.addEventListener('blur', () => finalizeInvalidNumberInput('n'));
els.dNumber.addEventListener('blur', () => finalizeInvalidNumberInput('d'));

document.querySelectorAll('input[name="prediction"]').forEach(radio => {
  radio.addEventListener('change', () => {
    if (state.prediction.status === 'correct') return;
    state.prediction.selected = radio.value;
    if (state.prediction.status === 'incorrect') state.prediction.status = 'idle';
    renderPrediction();
  });
});

els.predictionCheck.addEventListener('click', checkPrediction);

PRACTICE.forEach(def => {
  if (def.kind === 'choice') {
    const fieldset = document.getElementById(`${def.id}-options`);
    fieldset.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.addEventListener('change', () => {
        const item = state.practice[def.id];
        if (!item || item.status === 'solved') return;
        item.selected = radio.value;
        if (item.status === 'incorrect') item.status = 'idle';
        renderPractice();
      });
    });
  } else {
    const input = document.getElementById(`${def.id}-input`);
    input.addEventListener('input', () => {
      const item = state.practice[def.id];
      if (!item || item.status === 'solved') return;
      item.value = input.value;
      if (item.status === 'incorrect') item.status = 'idle';
      renderPractice();
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !document.getElementById(`${def.id}-check`).disabled) {
        event.preventDefault();
        checkPractice(def.id);
      }
    });
  }

  document.getElementById(`${def.id}-check`).addEventListener('click', () => checkPractice(def.id));
  document.getElementById(`${def.id}-hint`).addEventListener('click', () => showHint(def.id));
});

els.resetLesson.addEventListener('click', resetLesson);
els.resetPlayground.addEventListener('click', resetPlayground);

els.workedExample.addEventListener('toggle', () => {
  const toggle = els.workedExample.querySelector('.worked-toggle');
  if (toggle) toggle.textContent = els.workedExample.open ? 'Hide steps' : 'Show steps';
});

/* ------------------------------------------------------------------
   Logits message listener
------------------------------------------------------------------ */
window.addEventListener('message', event => {
  if (!isEmbedded()) return;
  if (event.source !== window.parent) return;
  if (LOGITS_PARENT_ORIGIN && event.origin !== LOGITS_PARENT_ORIGIN) return;

  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.channel !== LOGITS_CHANNEL) return;
  if (data.type !== 'LOGITS_INIT') return;
  if (data.assetId !== LOGITS_ASSET.id) return;
  if (data.assetVersion !== LOGITS_ASSET.version) return;

  const progress = data.payload && typeof data.payload === 'object'
    ? data.payload.progress
    : null;

  initializeFromLogits(progress ?? null);
});

/* ------------------------------------------------------------------
   Boot
------------------------------------------------------------------ */
if (isEmbedded()) {
  /* Render the declared default state immediately, then wait for the host's
     saved snapshot before enabling progress updates. */
  state = freshState();
  renderAll();
  announceReady();
} else {
  state = loadLocalState();
  renderAll();
}
