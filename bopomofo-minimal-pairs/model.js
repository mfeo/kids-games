import { CONTRASTS } from './data.js';

const QUESTIONS_PER_SYMBOL = 4;
const MAX_RUN = 2;

function findContrast(id) {
  const contrast = CONTRASTS.find((c) => c.id === id);
  if (!contrast) throw new RangeError('Unknown contrast');
  return contrast;
}
function pick(random, length) {
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Invalid random value');
  return Math.floor(value * length);
}
function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = pick(random, i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
// Every word appears once, plus one repeat that is never adjacent to itself.
function sideQueue(words, random) {
  const queue = shuffle(words, random);
  const repeated = pick(random, queue.length);
  const slots = [...Array(queue.length + 1).keys()].filter((i) => i !== repeated && i !== repeated + 1);
  queue.splice(slots[pick(random, slots.length)], 0, queue[repeated]);
  return queue;
}
// Whether the remaining counts can still be ordered without a run longer than MAX_RUN.
function completable(counts, last, run) {
  if (counts.every((n) => n === 0)) return true;
  return counts.some((n, side) => n > 0 && !(side === last && run === MAX_RUN)
    && completable(counts.map((m, i) => (i === side ? m - 1 : m)), side, side === last ? run + 1 : 1));
}
function sideOrder(random) {
  const counts = [QUESTIONS_PER_SYMBOL, QUESTIONS_PER_SYMBOL];
  const order = [];
  let last = null;
  let run = 0;
  while (counts.some((n) => n > 0)) {
    const options = [0, 1].filter((side) => {
      if (counts[side] === 0 || (side === last && run === MAX_RUN)) return false;
      const rest = counts.map((n, i) => (i === side ? n - 1 : n));
      return completable(rest, side, side === last ? run + 1 : 1);
    });
    const side = options[pick(random, options.length)];
    run = side === last ? run + 1 : 1;
    last = side;
    counts[side]--;
    order.push(side);
  }
  return order;
}
export function explore(id = 'sh-s', pairIndex = 0, side = 0) {
  const contrast = findContrast(id);
  const pair = contrast.pairs[pairIndex];
  return Object.freeze({ mode: 'explore', contrast, pairIndex, pair, word: pair[side], audio: 'idle', score: 0 });
}
export function challenge(id = 'sh-s', random = Math.random) {
  const contrast = findContrast(id);
  const queues = contrast.symbols.map((_, side) => sideQueue(contrast.pairs.map((pair) => pair[side]), random));
  const deck = Object.freeze(sideOrder(random).map((side) => queues[side].shift()));
  return Object.freeze({ mode: 'challenge', contrast, deck, word: deck[0],
    round: 0, score: 0, solved: false, wrongSymbol: null, audio: 'idle' });
}
export function playback(state, status) {
  if (!state || state.mode === 'complete' || !['playing', 'ready', 'idle', 'error'].includes(status)) return state;
  return Object.freeze({ ...state, audio: status });
}
export function choose(state, symbol) {
  if (!state || state.mode === 'complete') return state;
  const side = state.contrast.symbols.indexOf(symbol);
  if (side === -1) return state;
  if (state.mode === 'explore') return explore(state.contrast.id, state.pairIndex, side);
  if (state.solved || state.audio !== 'ready') return state;
  if (symbol !== state.word.symbol) return Object.freeze({ ...state, wrongSymbol: symbol });
  return Object.freeze({ ...state, solved: true, wrongSymbol: null, score: state.score + 1 });
}
export function nextPair(state) {
  if (!state || state.mode !== 'explore') return state;
  return explore(state.contrast.id, (state.pairIndex + 1) % state.contrast.pairs.length);
}
export function nextQuestion(state) {
  if (!state || state.mode !== 'challenge' || !state.solved) return state;
  if (state.round + 1 === state.deck.length) return Object.freeze({ ...state, mode: 'complete' });
  const round = state.round + 1;
  return Object.freeze({ ...state, round, word: state.deck[round], solved: false, wrongSymbol: null, audio: 'idle' });
}
