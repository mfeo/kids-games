import { WORDS } from './data.js';

function shuffle(values, random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Invalid random value');
    const j = Math.floor(value * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function station(state, random) {
  const word = state.deck[state.round];
  const distractors = shuffle([...'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦㄧㄨㄩ']
    .filter((s) => !word.parts.includes(s)), random).slice(0, 2);
  return Object.freeze({ ...state, word, audio: 'idle', solved: false, feedback: '',
    slots: Object.freeze(word.parts.map(() => null)),
    choices: Object.freeze(shuffle([...word.parts, ...distractors], random)),
  });
}
export function startGame(level = 'two', random = Math.random) {
  if (!['two', 'three'].includes(level)) throw new RangeError('Unknown level');
  const pool = WORDS.filter((word) => word.parts.length === (level === 'two' ? 2 : 3));
  return station({ level, screen: 'game', round: 0, score: 0,
    deck: Object.freeze(shuffle(pool, random).slice(0, 6)) }, random);
}
export function playback(state, status) {
  if (!state || state.screen !== 'game' || !['idle', 'playing', 'ready', 'error'].includes(status)) return state;
  return Object.freeze({ ...state, audio: status });
}
export function place(state, symbol, index = state?.slots.indexOf(null)) {
  if (!state || state.screen !== 'game' || state.solved || state.audio !== 'ready' ||
      !state.choices.includes(symbol) || state.slots.includes(symbol) ||
      !Number.isInteger(index) || index < 0 || index >= state.slots.length) return state;
  const slots = state.slots.map((value, i) => i === index ? symbol : value);
  return Object.freeze({ ...state, slots: Object.freeze(slots), feedback: '' });
}
export function remove(state, index) {
  if (!state || state.screen !== 'game' || state.solved || !Number.isInteger(index) ||
      index < 0 || index >= state.slots.length || state.slots[index] === null) return state;
  return Object.freeze({ ...state, slots: Object.freeze(state.slots.map((value, i) => i === index ? null : value)), feedback: '' });
}
export function check(state) {
  if (!state || state.screen !== 'game' || state.solved || state.audio !== 'ready' || state.slots.includes(null)) return state;
  const solved = state.slots.every((symbol, i) => symbol === state.word.parts[i]);
  return Object.freeze({ ...state, solved, score: state.score + (solved ? 1 : 0), feedback: solved ? 'correct' : 'retry' });
}
export function nextQuestion(state, random = Math.random) {
  if (!state || state.screen !== 'game' || !state.solved) return state;
  if (state.round + 1 === state.deck.length) return Object.freeze({ ...state, screen: 'complete' });
  return station({ ...state, round: state.round + 1 }, random);
}
