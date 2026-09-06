import { startGame, playback, place, remove, check, nextQuestion } from './model.js';
import { createPlayer } from './player.js';
const $ = (id) => document.getElementById(id);
const player = createPlayer();
let state = null;
let level = 'two';
let renderedWord = null;
let drag = null;
let suppressClick = false;

function render() {
  const screen = state?.screen || 'welcome';
  for (const id of ['welcome', 'game', 'complete']) $(id).hidden = screen !== id;
  if (screen === 'welcome') return;
  if (screen === 'complete') { $('result').textContent = `你完成了 ${state.score} 站拼音旅行！`; return; }
  $('round').textContent = `第 ${state.round + 1} / ${state.deck.length} 站`;
  $('progress').replaceChildren(...state.deck.map((_, i) => {
    const dot = document.createElement('span'); dot.className = i < state.score ? 'found' : ''; dot.setAttribute('aria-hidden', 'true'); return dot;
  }));
  $('progress').setAttribute('aria-label', `完成 ${state.score} 站，共 ${state.deck.length} 站`);
  $('picture').textContent = state.word.emoji;
  $('word').textContent = state.word.word;
  if (renderedWord !== state.word) {
    renderedWord = state.word;
    $('slots').replaceChildren(...state.word.parts.map((_, index) => {
      const button = document.createElement('button'); button.type = 'button'; button.dataset.slot = index;
      button.addEventListener('click', () => { state = remove(state, index); render(); });
      return button;
    }));
    $('choices').replaceChildren(...state.choices.map((symbol) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'tile'; button.textContent = symbol; button.dataset.symbol = symbol;
      button.addEventListener('click', (event) => {
        if (event.detail !== 0 && suppressClick) { suppressClick = false; return; }
        state = place(state, symbol); render();
      });
      return button;
    }));
  }
  [...$('slots').children].forEach((button, i) => {
    const value = state.slots[i]; button.textContent = value || String(i + 1);
    button.className = `carriage${value ? '' : ' empty'}`;
    button.setAttribute('aria-label', `第 ${i + 1} 節車廂：${value || '空位'}${value ? '，點選移除' : ''}`);
    button.disabled = state.solved;
  });
  [...$('choices').children].forEach((button) => { button.disabled = state.solved || state.audio !== 'ready' || state.slots.includes(button.dataset.symbol); });
  $('feedback').textContent = state.audio === 'error' ? '聲音沒播出來，按「重新播放」再試。'
    : state.solved ? `⭐ 拼對了！${state.word.zhuyin}，${state.word.word}！`
    : state.audio === 'playing' ? '先聽一聽，準備接朋友上車……'
    : state.audio === 'idle' ? '按「再聽一次」，準備好再拼。'
    : state.feedback === 'retry' ? '順序還差一點，換個位置再出發！' : '從左到右，把注音裝進車廂。';
  $('feedback').className = `feedback ${state.solved ? 'success' : state.audio === 'error' ? 'error' : ''}`;
  $('train').classList.toggle('departing', state.solved);
  $('replay').textContent = state.audio === 'error' ? '🔊 重新播放' : '🔊 再聽一次';
  $('check').hidden = state.solved;
  $('check').disabled = state.audio !== 'ready' || state.slots.includes(null);
  $('next').hidden = !state.solved;
  $('next').textContent = state.round + 1 === state.deck.length ? '抵達終點，領星星 ⭐' : '前往下一站 →';
}
function listen() {
  if (state?.screen !== 'game') return;
  state = playback(state, 'playing'); render();
  player.play(state.word.id, (success) => { state = playback(state, success ? 'ready' : 'error'); render(); });
}
function clearDrag() { drag?.ghost?.remove(); drag = null; }
function begin() { clearDrag(); player.stop(); state = startGame(level); renderedWord = null; render(); $('replay').focus(); listen(); }
function home() { clearDrag(); player.stop(); state = null; render(); $('start').focus(); }
$('start').addEventListener('click', () => { level = document.querySelector('input[name="level"]:checked').value; begin(); });
$('home').addEventListener('click', home);
$('choose-level').addEventListener('click', home);
$('restart').addEventListener('click', begin);
$('replay').addEventListener('click', listen);
$('check').addEventListener('click', () => { state = check(state); render(); if (state.solved) $('next').focus(); });
$('next').addEventListener('click', () => {
  if (!state?.solved) return;
  player.stop(); clearDrag(); state = nextQuestion(state); render();
  if (state.screen === 'game') { $('replay').focus(); listen(); } else $('complete-title').focus();
});

// Pointer events support touch, pen and mouse dragging without native drag APIs.
$('choices').addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || !event.isPrimary) return;
  const tile = event.target.closest('[data-symbol]');
  if (!tile || tile.disabled) return;
  suppressClick = false;
  drag = { symbol: tile.dataset.symbol, x: event.clientX, y: event.clientY, id: event.pointerId };
  tile.setPointerCapture(event.pointerId);
});
$('choices').addEventListener('pointermove', (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 8) {
    drag.ghost = document.createElement('span'); drag.ghost.className = 'drag-ghost'; drag.ghost.textContent = drag.symbol;
    drag.ghost.setAttribute('aria-hidden', 'true'); document.body.append(drag.ghost);
  }
  if (drag.ghost) { drag.ghost.style.left = `${event.clientX}px`; drag.ghost.style.top = `${event.clientY}px`; }
});
$('choices').addEventListener('pointerup', (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  if (drag.ghost) {
    suppressClick = true;
    const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-slot]');
    if (slot) { state = place(state, drag.symbol, Number(slot.dataset.slot)); render(); }
  }
  clearDrag();
});
$('choices').addEventListener('pointercancel', clearDrag);
$('choices').addEventListener('lostpointercapture', clearDrag);
function pause() { clearDrag(); player.stop(); state = playback(state, 'idle'); render(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('pagehide', pause);
render();
