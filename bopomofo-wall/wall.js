import {
  SYMBOLS,
  TONES,
  INITIAL_ROWS,
  MEDIALS,
  FINALS,
  findSymbol,
  exampleAt,
} from './bopomofo-data.js';
import {
  watchVoices,
  loadVoice,
  getVoice,
  describeVoice,
  unlockSpeech,
  speakCell,
  stopSpeech,
} from './speech.js';

const $ = (id) => document.getElementById(id);

// Breathing room between symbols during a full pass. Without it the cells fly
// past unreadably on devices whose engine reports failure instantly.
const STEP_GAP_MS = 450;

// Remembered across sessions so a grown-up's display choice survives a reload.
const EXAMPLES_KEY = 'bopomofo-wall.showExamples';

const state = {
  mode: 'symbol', // 'symbol' | 'withWord'
  rate: 0.7,
  testing: false,
  showExamples: readShowExamples(),
};

const cellNodes = new Map();
// How many times each cell has been tapped, so taps cycle through its examples.
const exampleIndex = new Map();
let unlocked = false;

buildGrid($('initials'), INITIAL_ROWS.flat());
buildGrid($('medials'), MEDIALS);
buildGrid($('finals'), FINALS);
buildTones($('tones'));

$('modeButton').addEventListener('click', toggleMode);
$('exampleButton').addEventListener('click', toggleExamples);
$('infoButton').addEventListener('click', toggleInfo);
$('testAllButton').addEventListener('click', toggleTestAll);
$('rateSlider').addEventListener('input', (e) => {
  state.rate = Number(e.target.value);
  $('rateValue').textContent = state.rate.toFixed(1);
});

applyShowExamples();
watchVoices(refreshVoiceInfo);
refreshVoiceInfo();

function buildGrid(container, symbols) {
  symbols.forEach((symbol) => {
    if (symbol === null) {
      const filler = document.createElement('div');
      filler.className = 'cell cell--empty';
      container.appendChild(filler);
      return;
    }
    container.appendChild(makeCell(findSymbol(symbol)));
  });
}

function buildTones(container) {
  TONES.forEach((tone) => container.appendChild(makeCell(tone)));
}

function makeCell(cell) {
  const btn = document.createElement('button');
  btn.className = `cell cell--${cell.group}`;
  btn.type = 'button';
  btn.setAttribute('aria-label', cell.type === 'tone' ? cell.name : cell.symbol);

  const symbolEl = document.createElement('span');
  symbolEl.className = 'cell__symbol';
  symbolEl.textContent = cell.symbol;
  btn.appendChild(symbolEl);

  // Every cell keeps to two lines so all of them fit the same row height.
  const exampleEl = document.createElement('span');
  exampleEl.className = 'cell__example';
  btn.appendChild(exampleEl);
  cellNodes.set(cell.symbol, btn);
  renderExample(cell, 0);

  btn.addEventListener('click', () => {
    if (state.testing) stopTestAll();
    // Each tap moves on to the next example word for this cell.
    const next = (exampleIndex.get(cell.symbol) ?? -1) + 1;
    exampleIndex.set(cell.symbol, next);
    play(cell, undefined, next);
  });

  return btn;
}

function play(cell, onEnd, index = 0) {
  ensureUnlocked();
  highlight(cell.symbol);
  renderExample(cell, index);
  showStatus(cell, index);
  speakCell(cell, {
    mode: state.mode,
    rate: state.rate,
    word: exampleAt(cell, index)?.word,
    onEnd: () => {
      clearHighlight();
      onEnd?.();
    },
  });
}

/** Paint one example word into a cell's second line. */
function renderExample(cell, index) {
  const node = cellNodes.get(cell.symbol);
  const example = exampleAt(cell, index);
  const target = node?.querySelector('.cell__example');
  if (!target || !example) return;
  target.textContent =
    cell.type === 'tone'
      ? `${cell.name} ${example.emoji}${example.word}`
      : `${example.emoji} ${example.word}`;
}

function ensureUnlocked() {
  if (unlocked) return;
  unlockSpeech();
  unlocked = true;
  refreshVoiceInfo();
}

function highlight(symbol) {
  clearHighlight();
  cellNodes.get(symbol)?.classList.add('cell--speaking');
}

function clearHighlight() {
  cellNodes.forEach((node) => node.classList.remove('cell--speaking'));
}

/**
 * The status line leads with the example being spoken and lists the rest after
 * it, so the important half survives if a narrow screen truncates the line.
 */
function showStatus(cell, index = 0) {
  const label = cell.type === 'tone' ? `${cell.symbol} ${cell.name}` : cell.symbol;
  const current = exampleAt(cell, index);
  const others = cell.words.filter((word) => word !== current);
  const head = `${label} — ${current.emoji} ${current.word}（${current.zhuyin}）`;
  const tail = others.map((word) => `${word.emoji} ${word.word}（${word.zhuyin}）`).join('　');
  $('status').textContent = tail ? `${head}　｜　其他：${tail}` : head;
}

function toggleMode() {
  state.mode = state.mode === 'symbol' ? 'withWord' : 'symbol';
  const isSymbolOnly = state.mode === 'symbol';
  $('modeButton').textContent = isSymbolOnly ? '唸法：只唸符號' : '唸法：符號＋例字';
  $('modeButton').setAttribute('aria-pressed', String(isSymbolOnly));
}

/**
 * Hiding the example line frees the whole cell for the symbol, which is what
 * you want once the child is reading symbols rather than picture cues.
 */
function toggleExamples() {
  state.showExamples = !state.showExamples;
  try {
    localStorage.setItem(EXAMPLES_KEY, String(state.showExamples));
  } catch {
    // Private mode or blocked storage: the choice just will not persist.
  }
  applyShowExamples();
}

function readShowExamples() {
  try {
    return localStorage.getItem(EXAMPLES_KEY) !== 'false';
  } catch {
    return true;
  }
}

function applyShowExamples() {
  document.body.classList.toggle('hide-examples', !state.showExamples);
  $('exampleButton').textContent = state.showExamples ? '例字：顯示' : '例字：隱藏';
  $('exampleButton').setAttribute('aria-pressed', String(state.showExamples));
}

function toggleInfo() {
  const panel = $('infoPanel');
  panel.hidden = !panel.hidden;
  $('infoButton').setAttribute('aria-expanded', String(!panel.hidden));
  if (!panel.hidden) refreshVoiceInfo();
}

function refreshVoiceInfo() {
  loadVoice();
  $('voiceName').textContent = describeVoice(getVoice());

  const list = $('voiceList');
  list.innerHTML = '';
  const chinese = (window.speechSynthesis?.getVoices() ?? [])
    .filter((v) => (v.lang || '').toLowerCase().startsWith('zh'));
  if (chinese.length === 0) {
    const li = document.createElement('li');
    li.textContent = '（尚未載入，點一下畫面後再看）';
    list.appendChild(li);
    return;
  }
  chinese.forEach((v) => {
    const li = document.createElement('li');
    li.textContent = `${v.name} — ${v.lang}`;
    list.appendChild(li);
  });
}

/** Walk every cell in order so all 37 symbols and 5 tones can be checked in one pass. */
function toggleTestAll() {
  if (state.testing) {
    stopTestAll();
    return;
  }
  state.testing = true;
  $('testAllButton').textContent = '■ 停止測試';
  const queue = [...SYMBOLS, ...TONES];

  const step = (index) => {
    if (!state.testing || index >= queue.length) {
      stopTestAll();
      return;
    }
    play(queue[index], () => setTimeout(() => step(index + 1), STEP_GAP_MS), 0);
  };
  step(0);
}

function stopTestAll() {
  state.testing = false;
  stopSpeech();
  clearHighlight();
  $('testAllButton').textContent = '▶ 全部測試';
}
