import { TONES, GROUPS } from './data.js';
import { explore, challenge, playback, choose, nextQuestion } from './model.js';
import { createPlayer } from './player.js';
const $ = (id) => document.getElementById(id);
const player = createPlayer();
let state = null;
let family = 'ma';

// Derive the picker from the curriculum so every supported family is reachable.
$('family').replaceChildren(...GROUPS.map((group) => {
  const option = document.createElement('option');
  option.value = group.id;
  option.textContent = `${group.base} · ${group.examples.map((word) => word.word).join('')}`;
  return option;
}));

for (const tone of TONES) {
  const button = document.createElement('button'); button.type = 'button'; button.className = 'tone'; button.dataset.tone = tone.number;
  const mark = document.createElement('span'); mark.className = 'tone-mark'; mark.textContent = tone.mark; mark.setAttribute('aria-hidden', 'true');
  const title = document.createElement('strong'); title.textContent = tone.name;
  const hint = document.createElement('small'); hint.textContent = tone.hint;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 120 90'); svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', tone.path); path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'currentColor'); path.setAttribute('stroke-width', '7'); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round'); svg.append(path);
  button.append(mark, title, svg, hint);
  button.addEventListener('click', () => {
    if (!state) return;
    const wasExploring = state.mode === 'explore';
    state = choose(state, tone.number); render();
    if (wasExploring) listen(); else if (state.solved) $('next').focus();
  });
  $('tones').append(button);
}
function render() {
  const screen = !state ? 'welcome' : state.mode === 'complete' ? 'complete' : 'game';
  for (const id of ['welcome', 'game', 'complete']) $(id).hidden = screen !== id;
  if (screen === 'welcome') return;
  if (screen === 'complete') { $('result').textContent = `你完成了 ${state.score} 個聲調魔法！`; return; }
  const exploring = state.mode === 'explore';
  const reveal = exploring || state.solved;
  $('badge').textContent = exploring ? '自由變魔法' : `第 ${state.round + 1} / ${state.deck.length} 題`;
  $('explore-tools').hidden = !exploring;
  $('challenge').hidden = !exploring;
  $('back-explore').hidden = exploring;
  $('progress').hidden = exploring;
  if (!exploring) {
    $('progress').replaceChildren(...state.deck.map((_, i) => { const dot = document.createElement('span'); dot.className = i < state.score ? 'found' : ''; dot.setAttribute('aria-hidden', 'true'); return dot; }));
    $('progress').setAttribute('aria-label', `完成 ${state.score} 題，共 ${state.deck.length} 題`);
  }
  $('instruction').textContent = exploring ? '點聲調，變出新朋友！' : '聽一聽，是哪個聲調？';
  $('picture').textContent = reveal ? state.word.emoji : '🎧';
  $('word').textContent = reveal ? state.word.word : '？';
  $('spelling').textContent = reveal ? state.word.zhuyin : state.group.base;
  $('meaning').textContent = reveal ? state.word.meaning : '答案藏在聲音裡';
  $('feedback').textContent = state.audio === 'error' ? '聲音沒播出來，按「重新播放」再試。'
    : state.audio === 'playing' ? '小耳朵，聽聽聲音的高低……'
    : state.solved ? `⭐ 答對了，是${TONES[state.word.tone - 1].name}！`
    : state.audio === 'idle' ? '按「再聽一次」，聽聽看。'
    : exploring ? `${TONES[state.word.tone - 1].name}，${TONES[state.word.tone - 1].hint}。換個聲調試試看！`
    : state.wrongTone ? '再試一次！可以重聽，也可以回去試聽。' : '選一個聲調，施展魔法！';
  $('feedback').className = `feedback ${state.solved ? 'success' : state.audio === 'error' ? 'error' : ''}`;
  $('replay').textContent = state.audio === 'error' ? '🔊 重新播放' : '🔊 再聽一次';
  [...$('tones').children].forEach((button) => {
    const tone = Number(button.dataset.tone);
    button.className = `tone${exploring && tone === state.word.tone ? ' active' : ''}${state.solved && tone === state.word.tone ? ' correct' : ''}${state.wrongTone === tone ? ' retry' : ''}`;
    if (exploring) button.setAttribute('aria-pressed', String(tone === state.word.tone)); else button.removeAttribute('aria-pressed');
    button.disabled = !exploring && (state.solved || state.audio !== 'ready');
  });
  $('next').hidden = !state.solved;
  $('next').textContent = state.round + 1 === state.deck?.length ? '看看我的星星 ⭐' : '下一個魔法 →';
}
function listen() {
  if (!state || state.mode === 'complete') return;
  state = playback(state, 'playing'); render();
  player.play(state.word.id, (success) => { state = playback(state, success ? 'ready' : 'error'); render(); });
}
function beginExplore() { player.stop(); state = explore(family); $('family').value = family; render(); $('replay').focus(); listen(); }
function beginChallenge() { player.stop(); state = challenge(family); render(); $('replay').focus(); listen(); }
$('start').addEventListener('click', beginExplore);
$('family').addEventListener('change', () => { family = $('family').value; beginExplore(); });
$('challenge').addEventListener('click', beginChallenge);
$('restart').addEventListener('click', beginChallenge);
$('choose-family').addEventListener('click', beginExplore);
$('back-explore').addEventListener('click', beginExplore);
$('home').addEventListener('click', () => { player.stop(); state = null; render(); $('start').focus(); });
$('replay').addEventListener('click', listen);
$('next').addEventListener('click', () => {
  if (!state?.solved) return;
  player.stop(); state = nextQuestion(state); render();
  if (state.mode === 'complete') $('complete-title').focus(); else { $('replay').focus(); listen(); }
});
function pause() { player.stop(); state = playback(state, 'idle'); render(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('pagehide', pause);
render();
