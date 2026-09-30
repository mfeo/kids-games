import { CONTRASTS } from './data.js';
import { explore, challenge, playback, choose, nextPair, nextQuestion } from './model.js';
import { createPlayer } from './player.js';
const $ = (id) => document.getElementById(id);
const player = createPlayer();
let state = null;
let contrastId = CONTRASTS[0].id;

// Derive the picker from the curriculum so every supported contrast is reachable.
$('contrast').replaceChildren(...CONTRASTS.map((contrast) => {
  const option = document.createElement('option');
  option.value = contrast.id;
  option.textContent = `${contrast.symbols.join(' 和 ')} · ${contrast.pairs.map((pair) => pair.map((w) => w.word).join('')).join(' ')}`;
  return option;
}));

// Show a spelling with the contrasted symbol highlighted.
function spelling(word) {
  const [before, after] = word.zhuyin.split(word.symbol);
  const mark = document.createElement('mark'); mark.textContent = word.symbol;
  return [before, mark, after];
}
function pairCard(word) {
  const button = document.createElement('button'); button.type = 'button'; button.className = 'pair-card'; button.dataset.symbol = word.symbol;
  const picture = document.createElement('span'); picture.className = 'pair-picture'; picture.textContent = word.emoji; picture.setAttribute('aria-hidden', 'true');
  const text = document.createElement('strong'); text.textContent = word.word;
  const zhuyin = document.createElement('span'); zhuyin.className = 'spelling'; zhuyin.append(...spelling(word));
  const meaning = document.createElement('small'); meaning.textContent = word.meaning;
  button.append(picture, text, zhuyin, meaning);
  button.setAttribute('aria-label', `聽「${word.word}」，${word.zhuyin}`);
  button.addEventListener('click', () => { state = choose(state, word.symbol); render(); listen(); });
  return button;
}
function choiceButtons() {
  return state.contrast.symbols.map((symbol) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'choice'; button.dataset.symbol = symbol; button.textContent = symbol;
    button.addEventListener('click', () => { state = choose(state, symbol); render(); if (state.solved) $('next').focus(); });
    return button;
  });
}
function render() {
  const screen = !state ? 'welcome' : state.mode === 'complete' ? 'complete' : 'game';
  for (const id of ['welcome', 'game', 'complete']) $(id).hidden = screen !== id;
  if (screen === 'welcome') return;
  if (screen === 'complete') { $('result').textContent = `你分辨出 ${state.score} 個聲音線索！`; return; }
  const exploring = state.mode === 'explore';
  const [a, b] = state.contrast.symbols;
  $('badge').textContent = exploring ? `比一比 · 第 ${state.pairIndex + 1} / ${state.contrast.pairs.length} 組` : `第 ${state.round + 1} / ${state.deck.length} 題`;
  for (const id of ['explore-tools', 'pair', 'next-pair', 'challenge']) $(id).hidden = !exploring;
  for (const id of ['clue', 'choices', 'progress', 'back-explore']) $(id).hidden = exploring;
  $('instruction').textContent = exploring ? `比一比：${a} 和 ${b}，點卡片聽聽看！` : `聽一聽，是 ${a} 還是 ${b}？`;
  if (exploring) {
    if ($('pair').dataset.key !== `${state.contrast.id}/${state.pairIndex}`) {
      $('pair').replaceChildren(...state.pair.map(pairCard));
      $('pair').dataset.key = `${state.contrast.id}/${state.pairIndex}`;
    }
    [...$('pair').children].forEach((card) => {
      const active = card.dataset.symbol === state.word.symbol;
      card.classList.toggle('active', active);
      card.setAttribute('aria-pressed', String(active));
    });
  } else {
    delete $('pair').dataset.key;
    $('progress').replaceChildren(...state.deck.map((_, i) => { const dot = document.createElement('span'); dot.className = i < state.score ? 'found' : ''; dot.setAttribute('aria-hidden', 'true'); return dot; }));
    $('progress').setAttribute('aria-label', `完成 ${state.score} 題，共 ${state.deck.length} 題`);
    $('picture').textContent = state.solved ? state.word.emoji : '🎧';
    $('word').textContent = state.solved ? state.word.word : '？';
    if (state.solved) $('spelling').replaceChildren(...spelling(state.word)); else $('spelling').textContent = `${a} 還是 ${b}`;
    $('meaning').textContent = state.solved ? state.word.meaning : '答案藏在聲音裡';
    if ($('choices').dataset.key !== state.contrast.id) { $('choices').replaceChildren(...choiceButtons()); $('choices').dataset.key = state.contrast.id; }
    [...$('choices').children].forEach((button) => {
      const symbol = button.dataset.symbol;
      button.className = `choice${state.solved && symbol === state.word.symbol ? ' correct' : ''}${state.wrongSymbol === symbol ? ' retry' : ''}`;
      button.disabled = state.solved || state.audio !== 'ready';
    });
  }
  $('feedback').textContent = state.audio === 'error' ? '聲音沒播出來，按「重新播放」再試。'
    : state.audio === 'playing' ? '小耳朵，仔細聽……'
    : state.solved ? `⭐ 答對了，「${state.word.word}」是 ${state.word.symbol}！`
    : state.audio === 'idle' ? '按「再聽一次」，聽聽看。'
    : exploring ? `「${state.word.word}」是 ${state.word.symbol}。再點另一張，比比看！`
    : state.wrongSymbol ? '再試一次！可以重聽，也可以回去比一比。' : '選出你聽到的注音！';
  $('feedback').className = `feedback ${state.solved ? 'success' : state.audio === 'error' ? 'error' : ''}`;
  $('replay').textContent = state.audio === 'error' ? '🔊 重新播放' : '🔊 再聽一次';
  $('next').hidden = exploring || !state.solved;
  $('next').textContent = state.round + 1 === state.deck?.length ? '看看我的星星 ⭐' : '下一題 →';
}
function listen() {
  if (!state || state.mode === 'complete') return;
  state = playback(state, 'playing'); render();
  player.play(state.word.id, (success) => { state = playback(state, success ? 'ready' : 'error'); render(); });
}
function beginExplore() { player.stop(); state = explore(contrastId); $('contrast').value = contrastId; render(); $('replay').focus(); listen(); }
function beginChallenge() { player.stop(); state = challenge(contrastId); render(); $('replay').focus(); listen(); }
$('start').addEventListener('click', beginExplore);
$('contrast').addEventListener('change', () => { contrastId = $('contrast').value; beginExplore(); });
$('next-pair').addEventListener('click', () => { player.stop(); state = nextPair(state); render(); listen(); });
$('challenge').addEventListener('click', beginChallenge);
$('restart').addEventListener('click', beginChallenge);
$('choose-contrast').addEventListener('click', beginExplore);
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
