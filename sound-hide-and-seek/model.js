import { BEGINNER, SYMBOLS } from './symbols.js';

function shuffled(values, random) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError('Random values must be in [0, 1)');
    }
    const j = Math.floor(value * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function question(state, random) {
  const candidates = state.pool.filter((symbol) => symbol !== state.target);
  const target = shuffled(candidates, random)[0];
  const others = shuffled(state.pool.filter((symbol) => symbol !== target), random).slice(0, 2);
  return Object.freeze({ ...state, target,
    choices: Object.freeze(shuffled([target, ...others], random)),
    audio: 'idle', solved: false, wrongChoice: null,
  });
}

export function startGame({ pool = BEGINNER, rounds = 10, random = Math.random } = {}) {
  if (!Array.isArray(pool) || pool.length < 3 || new Set(pool).size !== pool.length ||
      pool.some((symbol) => !SYMBOLS.includes(symbol))) {
    throw new RangeError('Choose at least three distinct supported symbols');
  }
  if (!Number.isSafeInteger(rounds) || rounds < 1 || rounds > 100) {
    throw new RangeError('Rounds must be an integer from 1 to 100');
  }
  return question({ pool: Object.freeze([...pool]), rounds, round: 1, score: 0, screen: 'game' }, random);
}

export function playback(state, status) {
  if (!state || state.screen !== 'game' || !['playing', 'ready', 'error', 'idle'].includes(status)) return state;
  return Object.freeze({ ...state, audio: status });
}

export function answer(state, symbol) {
  if (!state || state.screen !== 'game' || state.solved || state.audio !== 'ready' ||
      !state.choices.includes(symbol)) return state;
  if (symbol !== state.target) return Object.freeze({ ...state, wrongChoice: symbol });
  return Object.freeze({ ...state, score: state.score + 1, solved: true, wrongChoice: null });
}

export function nextQuestion(state, random = Math.random) {
  if (!state || state.screen !== 'game' || !state.solved) return state;
  if (state.round === state.rounds) return Object.freeze({ ...state, screen: 'complete' });
  return question({ ...state, round: state.round + 1 }, random);
}
