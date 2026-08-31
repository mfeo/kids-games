// The 37 Bopomofo (Zhuyin) symbols plus the 5 tones, grouped the way the
// standard Taiwanese classroom chart lays them out.
//
// `type` drives how a cell is spoken:
//   'symbol' - the symbol itself is speakable (e.g. "ㄅ")
//   'tone'   - the mark is not speakable, so we say its name (e.g. "二聲")

/** Initials (聲母), 21 symbols, in the traditional 4-per-row grouping. */
export const INITIAL_ROWS = [
  ['ㄅ', 'ㄆ', 'ㄇ', 'ㄈ'],
  ['ㄉ', 'ㄊ', 'ㄋ', 'ㄌ'],
  ['ㄍ', 'ㄎ', 'ㄏ', null],
  ['ㄐ', 'ㄑ', 'ㄒ', null],
  ['ㄓ', 'ㄔ', 'ㄕ', 'ㄖ'],
  ['ㄗ', 'ㄘ', 'ㄙ', null],
];

/** Medials (介音), 3 symbols. */
export const MEDIALS = ['ㄧ', 'ㄨ', 'ㄩ'];

/** Finals (韻母), 13 symbols. */
export const FINALS = ['ㄚ', 'ㄛ', 'ㄜ', 'ㄝ', 'ㄞ', 'ㄟ', 'ㄠ', 'ㄡ', 'ㄢ', 'ㄣ', 'ㄤ', 'ㄥ', 'ㄦ'];

export const SYMBOLS = [
  // 聲母
  { symbol: 'ㄅ', type: 'symbol', group: 'initial', word: '波', wordZhuyin: 'ㄅㄛ', emoji: '🌊' },
  { symbol: 'ㄆ', type: 'symbol', group: 'initial', word: '婆', wordZhuyin: 'ㄆㄛˊ', emoji: '👵' },
  { symbol: 'ㄇ', type: 'symbol', group: 'initial', word: '貓', wordZhuyin: 'ㄇㄠ', emoji: '🐱' },
  { symbol: 'ㄈ', type: 'symbol', group: 'initial', word: '飛', wordZhuyin: 'ㄈㄟ', emoji: '✈️' },
  { symbol: 'ㄉ', type: 'symbol', group: 'initial', word: '刀', wordZhuyin: 'ㄉㄠ', emoji: '🔪' },
  { symbol: 'ㄊ', type: 'symbol', group: 'initial', word: '兔', wordZhuyin: 'ㄊㄨˋ', emoji: '🐰' },
  { symbol: 'ㄋ', type: 'symbol', group: 'initial', word: '鳥', wordZhuyin: 'ㄋㄧㄠˇ', emoji: '🐦' },
  { symbol: 'ㄌ', type: 'symbol', group: 'initial', word: '龍', wordZhuyin: 'ㄌㄨㄥˊ', emoji: '🐉' },
  { symbol: 'ㄍ', type: 'symbol', group: 'initial', word: '狗', wordZhuyin: 'ㄍㄡˇ', emoji: '🐶' },
  { symbol: 'ㄎ', type: 'symbol', group: 'initial', word: '哭', wordZhuyin: 'ㄎㄨ', emoji: '😢' },
  { symbol: 'ㄏ', type: 'symbol', group: 'initial', word: '花', wordZhuyin: 'ㄏㄨㄚ', emoji: '🌸' },
  { symbol: 'ㄐ', type: 'symbol', group: 'initial', word: '雞', wordZhuyin: 'ㄐㄧ', emoji: '🐔' },
  { symbol: 'ㄑ', type: 'symbol', group: 'initial', word: '球', wordZhuyin: 'ㄑㄧㄡˊ', emoji: '⚽' },
  { symbol: 'ㄒ', type: 'symbol', group: 'initial', word: '熊', wordZhuyin: 'ㄒㄩㄥˊ', emoji: '🐻' },
  { symbol: 'ㄓ', type: 'symbol', group: 'initial', word: '豬', wordZhuyin: 'ㄓㄨ', emoji: '🐷' },
  { symbol: 'ㄔ', type: 'symbol', group: 'initial', word: '車', wordZhuyin: 'ㄔㄜ', emoji: '🚗' },
  { symbol: 'ㄕ', type: 'symbol', group: 'initial', word: '獅', wordZhuyin: 'ㄕ', emoji: '🦁' },
  { symbol: 'ㄖ', type: 'symbol', group: 'initial', word: '日', wordZhuyin: 'ㄖˋ', emoji: '☀️' },
  { symbol: 'ㄗ', type: 'symbol', group: 'initial', word: '字', wordZhuyin: 'ㄗˋ', emoji: '📝' },
  { symbol: 'ㄘ', type: 'symbol', group: 'initial', word: '草', wordZhuyin: 'ㄘㄠˇ', emoji: '🌿' },
  { symbol: 'ㄙ', type: 'symbol', group: 'initial', word: '傘', wordZhuyin: 'ㄙㄢˇ', emoji: '☂️' },
  // 介音
  { symbol: 'ㄧ', type: 'symbol', group: 'medial', word: '衣', wordZhuyin: 'ㄧ', emoji: '👕' },
  { symbol: 'ㄨ', type: 'symbol', group: 'medial', word: '屋', wordZhuyin: 'ㄨ', emoji: '🏠' },
  { symbol: 'ㄩ', type: 'symbol', group: 'medial', word: '魚', wordZhuyin: 'ㄩˊ', emoji: '🐟' },
  // 韻母
  { symbol: 'ㄚ', type: 'symbol', group: 'final', word: '爸', wordZhuyin: 'ㄅㄚˋ', emoji: '👨' },
  { symbol: 'ㄛ', type: 'symbol', group: 'final', word: '喔', wordZhuyin: 'ㄛ', emoji: '😮' },
  { symbol: 'ㄜ', type: 'symbol', group: 'final', word: '鵝', wordZhuyin: 'ㄜˊ', emoji: '🦢' },
  { symbol: 'ㄝ', type: 'symbol', group: 'final', word: '爺', wordZhuyin: 'ㄧㄝˊ', emoji: '👴' },
  { symbol: 'ㄞ', type: 'symbol', group: 'final', word: '愛', wordZhuyin: 'ㄞˋ', emoji: '❤️' },
  { symbol: 'ㄟ', type: 'symbol', group: 'final', word: '杯', wordZhuyin: 'ㄅㄟ', emoji: '🥤' },
  { symbol: 'ㄠ', type: 'symbol', group: 'final', word: '包', wordZhuyin: 'ㄅㄠ', emoji: '🎒' },
  { symbol: 'ㄡ', type: 'symbol', group: 'final', word: '豆', wordZhuyin: 'ㄉㄡˋ', emoji: '🫘' },
  { symbol: 'ㄢ', type: 'symbol', group: 'final', word: '碗', wordZhuyin: 'ㄨㄢˇ', emoji: '🥣' },
  { symbol: 'ㄣ', type: 'symbol', group: 'final', word: '門', wordZhuyin: 'ㄇㄣˊ', emoji: '🚪' },
  { symbol: 'ㄤ', type: 'symbol', group: 'final', word: '糖', wordZhuyin: 'ㄊㄤˊ', emoji: '🍬' },
  { symbol: 'ㄥ', type: 'symbol', group: 'final', word: '燈', wordZhuyin: 'ㄉㄥ', emoji: '💡' },
  { symbol: 'ㄦ', type: 'symbol', group: 'final', word: '耳', wordZhuyin: 'ㄦˇ', emoji: '👂' },
];

/**
 * The five tones. The first tone has no written mark, so `symbol` carries a
 * visible placeholder while `name` is what actually gets spoken.
 */
export const TONES = [
  { symbol: 'ˉ', type: 'tone', group: 'tone', name: '一聲', word: '媽', wordZhuyin: 'ㄇㄚ', emoji: '👩' },
  { symbol: 'ˊ', type: 'tone', group: 'tone', name: '二聲', word: '麻', wordZhuyin: 'ㄇㄚˊ', emoji: '🌾' },
  { symbol: 'ˇ', type: 'tone', group: 'tone', name: '三聲', word: '馬', wordZhuyin: 'ㄇㄚˇ', emoji: '🐴' },
  { symbol: 'ˋ', type: 'tone', group: 'tone', name: '四聲', word: '罵', wordZhuyin: 'ㄇㄚˋ', emoji: '😠' },
  { symbol: '˙', type: 'tone', group: 'tone', name: '輕聲', word: '嗎', wordZhuyin: 'ㄇㄚ˙', emoji: '❓' },
];

/** Every speakable cell on the wall, in reading order. */
export const ALL_CELLS = [...SYMBOLS, ...TONES];

export const findSymbol = (symbol) => ALL_CELLS.find((cell) => cell.symbol === symbol);
