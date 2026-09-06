import { GROUPS } from './data.js';

function findGroup(id) {
  const group = GROUPS.find((g) => g.id === id);
  if (!group) throw new RangeError('Unknown syllable group');
  return group;
}
export function explore(id = 'ma', ...selection) {
  const tone = selection.length === 0 ? 1 : selection[0];
  const group = findGroup(id);
  if (!Number.isInteger(tone) || tone < 1 || tone > 4) throw new RangeError('Unknown tone');
  return Object.freeze({ mode: 'explore', group, word: group.examples[tone - 1], audio: 'idle', score: 0 });
}
export function challenge(id = 'ma', random = Math.random) {
  const group = findGroup(id);
  const deck = [...group.examples, ...group.examples];
  for (let i = deck.length - 1; i > 0; i--) {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Invalid random value');
    const j = Math.floor(value * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return Object.freeze({ mode: 'challenge', group, deck: Object.freeze(deck), word: deck[0],
    round: 0, score: 0, solved: false, wrongTone: null, audio: 'idle' });
}
export function playback(state, status) {
  if (!state || state.mode === 'complete' || !['playing', 'ready', 'idle', 'error'].includes(status)) return state;
  return Object.freeze({ ...state, audio: status });
}
export function choose(state, tone) {
  if (!state || !Number.isInteger(tone) || tone < 1 || tone > 4 || state.mode === 'complete') return state;
  if (state.mode === 'explore') return explore(state.group.id, tone);
  if (state.solved || state.audio !== 'ready') return state;
  if (tone !== state.word.tone) return Object.freeze({ ...state, wrongTone: tone });
  return Object.freeze({ ...state, solved: true, wrongTone: null, score: state.score + 1 });
}
export function nextQuestion(state) {
  if (!state || state.mode !== 'challenge' || !state.solved) return state;
  if (state.round + 1 === state.deck.length) return Object.freeze({ ...state, mode: 'complete' });
  const round = state.round + 1;
  return Object.freeze({ ...state, round, word: state.deck[round], solved: false, wrongTone: null, audio: 'idle' });
}
