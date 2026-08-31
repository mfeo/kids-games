import { SYMBOLS, TONES, INITIAL_ROWS, MEDIALS, FINALS, findSymbol } from './bopomofo-data.js';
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

const state = {
  mode: 'symbol', // 'symbol' | 'withWord'
  rate: 0.7,
  testing: false,
};

const cellNodes = new Map();
let unlocked = false;

buildGrid($('initials'), INITIAL_ROWS.flat());
buildGrid($('medials'), MEDIALS);
buildGrid($('finals'), FINALS);
buildTones($('tones'));

$('modeButton').addEventListener('click', toggleMode);
$('infoButton').addEventListener('click', toggleInfo);
$('testAllButton').addEventListener('click', toggleTestAll);
$('rateSlider').addEventListener('input', (e) => {
  state.rate = Number(e.target.value);
  $('rateValue').textContent = state.rate.toFixed(1);
});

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

  if (cell.type === 'tone') {
    const nameEl = document.createElement('span');
    nameEl.className = 'cell__name';
    nameEl.textContent = cell.name;
    btn.appendChild(nameEl);
  }

  const exampleEl = document.createElement('span');
  exampleEl.className = 'cell__example';
  exampleEl.textContent = `${cell.emoji} ${cell.word}`;
  btn.appendChild(exampleEl);

  btn.addEventListener('click', () => {
    if (state.testing) stopTestAll();
    play(cell);
  });

  cellNodes.set(cell.symbol, btn);
  return btn;
}

function play(cell, onEnd) {
  ensureUnlocked();
  highlight(cell.symbol);
  showStatus(cell);
  speakCell(cell, {
    mode: state.mode,
    rate: state.rate,
    onEnd: () => {
      clearHighlight();
      onEnd?.();
    },
  });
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

function showStatus(cell) {
  const label = cell.type === 'tone' ? `${cell.symbol} ${cell.name}` : cell.symbol;
  $('status').textContent = `${label} — ${cell.emoji} ${cell.word}（${cell.wordZhuyin}）`;
}

function toggleMode() {
  state.mode = state.mode === 'symbol' ? 'withWord' : 'symbol';
  const isSymbolOnly = state.mode === 'symbol';
  $('modeButton').textContent = isSymbolOnly ? '唸法：只唸符號' : '唸法：符號＋例字';
  $('modeButton').setAttribute('aria-pressed', String(isSymbolOnly));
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
    play(queue[index], () => setTimeout(() => step(index + 1), STEP_GAP_MS));
  };
  step(0);
}

function stopTestAll() {
  state.testing = false;
  stopSpeech();
  clearHighlight();
  $('testAllButton').textContent = '▶ 全部測試';
}
