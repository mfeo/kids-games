import { BEGINNER, SYMBOLS } from './symbols.js';
import { startGame, answer, playback, nextQuestion } from './model.js';
import { createPlayer } from './player.js';

const $ = (id) => document.getElementById(id);
const player = createPlayer();
let state = null;
let pool = BEGINNER;
let renderedChoices = null;

function render() {
  const screen = state?.screen || 'welcome';
  for (const id of ['welcome', 'game', 'complete']) $(id).hidden = id !== screen;
  if (screen === 'welcome') return;
  if (screen === 'complete') {
    $('result').textContent = `你找到了 ${state.score} 個聲音，真棒！`;
    return;
  }
  $('round').textContent = `第 ${state.round} / ${state.rounds} 題`;
  $('progress').replaceChildren(...Array.from({ length: state.rounds }, (_, i) => {
    const dot = document.createElement('span');
    dot.className = i < state.score ? 'found' : '';
    dot.setAttribute('aria-hidden', 'true');
    return dot;
  }));
  $('progress').setAttribute('aria-label', `已找到 ${state.score} 個聲音，共 ${state.rounds} 個`);
  $('game').classList.toggle('is-playing', state.audio === 'playing');
  $('replay').textContent = state.audio === 'error' ? '🔊 重新播放' : '🔊 再聽一次';
  const feedback = state.audio === 'error' ? '聲音沒播出來，按「重新播放」再試一次。'
    : state.solved ? '⭐ 找到了！小耳朵真厲害！'
    : state.audio === 'playing' ? '小耳朵，仔細聽……'
    : state.audio === 'idle' ? '按「再聽一次」，準備好再找。'
    : state.wrongChoice ? '再找找看！也可以再聽一次。' : '聲音躲在哪裡？點一個注音吧！';
  $('feedback').textContent = feedback;
  $('feedback').className = `feedback ${state.audio === 'error' ? 'error' : state.solved ? 'success' : ''}`;
  if (renderedChoices !== state.choices) {
    renderedChoices = state.choices;
    $('choices').replaceChildren(...state.choices.map((symbol) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = symbol;
      button.addEventListener('click', () => {
        const before = state;
        state = answer(state, symbol);
        if (state !== before) {
          render();
          if (state.solved) $('next').focus();
        }
      });
      return button;
    }));
  }
  [...$('choices').children].forEach((button, i) => {
    const symbol = state.choices[i];
    button.className = `choice${state.solved && symbol === state.target ? ' correct' : ''}${symbol === state.wrongChoice ? ' retry' : ''}`;
    button.disabled = state.solved || state.audio !== 'ready';
  });
  $('next').hidden = !state.solved;
  $('next').textContent = state.round === state.rounds ? '看看我的星星 ⭐' : '找到下一個 →';
}

function listen() {
  if (state?.screen !== 'game') return;
  state = playback(state, 'playing');
  render();
  player.play(state.target, (success) => {
    state = playback(state, success ? 'ready' : 'error');
    render();
  });
}
function begin() {
  player.stop();
  state = startGame({ pool });
  render();
  $('replay').focus();
  listen();
}
function home() {
  player.stop();
  state = null;
  render();
  $('start').focus();
}
$('start').addEventListener('click', () => {
  pool = document.querySelector('input[name="scope"]:checked').value === 'all' ? SYMBOLS : BEGINNER;
  begin();
});
$('restart').addEventListener('click', begin);
$('home').addEventListener('click', home);
$('choose-scope').addEventListener('click', home);
$('replay').addEventListener('click', listen);
$('next').addEventListener('click', () => {
  if (!state?.solved) return;
  player.stop();
  state = nextQuestion(state);
  render();
  if (state.screen === 'game') { $('replay').focus(); listen(); }
  else $('complete-title').focus();
});
function pause() {
  player.stop();
  state = playback(state, 'idle');
  render();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('pagehide', pause);
render();
