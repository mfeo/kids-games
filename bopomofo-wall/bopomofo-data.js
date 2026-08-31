// The 37 Bopomofo (Zhuyin) symbols plus the 5 tones, grouped the way the
// standard Taiwanese classroom chart lays them out.
//
// `type` drives how a cell is spoken:
//   'symbol' - the symbol itself is speakable (e.g. "ㄅ")
//   'tone'   - the mark is not speakable, so we say its name (e.g. "二聲")
//
// Every cell carries several example words in `words`. The first one is also
// mirrored onto `word` / `wordZhuyin` / `emoji` as the default example, so a
// caller that only needs one example never has to reach into the array.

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

const w = (word, zhuyin, emoji) => ({ word, zhuyin, emoji });

/** Flatten the first example onto the cell so single-example callers stay simple. */
const withDefaultExample = (cell) => ({
  ...cell,
  word: cell.words[0].word,
  wordZhuyin: cell.words[0].zhuyin,
  emoji: cell.words[0].emoji,
});

const symbolCell = (symbol, group, words) =>
  withDefaultExample({ symbol, type: 'symbol', group, words });

const toneCell = (symbol, name, words) =>
  withDefaultExample({ symbol, type: 'tone', group: 'tone', name, words });

export const SYMBOLS = [
  // 聲母
  symbolCell('ㄅ', 'initial', [w('波', 'ㄅㄛ', '🌊'), w('包', 'ㄅㄠ', '🎒'), w('筆', 'ㄅㄧˇ', '✏️')]),
  symbolCell('ㄆ', 'initial', [w('婆', 'ㄆㄛˊ', '👵'), w('蘋', 'ㄆㄧㄥˊ', '🍎'), w('跑', 'ㄆㄠˇ', '🏃')]),
  symbolCell('ㄇ', 'initial', [w('貓', 'ㄇㄠ', '🐱'), w('馬', 'ㄇㄚˇ', '🐴'), w('門', 'ㄇㄣˊ', '🚪')]),
  symbolCell('ㄈ', 'initial', [w('飛', 'ㄈㄟ', '✈️'), w('風', 'ㄈㄥ', '🌬️'), w('飯', 'ㄈㄢˋ', '🍚')]),
  symbolCell('ㄉ', 'initial', [w('刀', 'ㄉㄠ', '🔪'), w('燈', 'ㄉㄥ', '💡'), w('蛋', 'ㄉㄢˋ', '🥚')]),
  symbolCell('ㄊ', 'initial', [w('兔', 'ㄊㄨˋ', '🐰'), w('糖', 'ㄊㄤˊ', '🍬'), w('湯', 'ㄊㄤ', '🍲')]),
  symbolCell('ㄋ', 'initial', [w('鳥', 'ㄋㄧㄠˇ', '🐦'), w('牛', 'ㄋㄧㄡˊ', '🐮'), w('奶', 'ㄋㄞˇ', '🥛')]),
  symbolCell('ㄌ', 'initial', [w('龍', 'ㄌㄨㄥˊ', '🐉'), w('梨', 'ㄌㄧˊ', '🍐'), w('狼', 'ㄌㄤˊ', '🐺')]),
  symbolCell('ㄍ', 'initial', [w('狗', 'ㄍㄡˇ', '🐶'), w('哥', 'ㄍㄜ', '👦'), w('高', 'ㄍㄠ', '🏔️')]),
  symbolCell('ㄎ', 'initial', [w('哭', 'ㄎㄨ', '😢'), w('卡', 'ㄎㄚˇ', '💳'), w('開', 'ㄎㄞ', '🔓')]),
  symbolCell('ㄏ', 'initial', [w('花', 'ㄏㄨㄚ', '🌸'), w('紅', 'ㄏㄨㄥˊ', '🔴'), w('猴', 'ㄏㄡˊ', '🐵')]),
  symbolCell('ㄐ', 'initial', [w('雞', 'ㄐㄧ', '🐔'), w('家', 'ㄐㄧㄚ', '🏡'), w('腳', 'ㄐㄧㄠˇ', '🦶')]),
  symbolCell('ㄑ', 'initial', [w('球', 'ㄑㄧㄡˊ', '⚽'), w('錢', 'ㄑㄧㄢˊ', '💰'), w('裙', 'ㄑㄩㄣˊ', '👗')]),
  symbolCell('ㄒ', 'initial', [w('熊', 'ㄒㄩㄥˊ', '🐻'), w('蝦', 'ㄒㄧㄚ', '🦐'), w('象', 'ㄒㄧㄤˋ', '🐘')]),
  symbolCell('ㄓ', 'initial', [w('豬', 'ㄓㄨ', '🐷'), w('紙', 'ㄓˇ', '📄'), w('鐘', 'ㄓㄨㄥ', '🕰️')]),
  symbolCell('ㄔ', 'initial', [w('車', 'ㄔㄜ', '🚗'), w('吃', 'ㄔ', '🍽️'), w('蟲', 'ㄔㄨㄥˊ', '🐛')]),
  symbolCell('ㄕ', 'initial', [w('獅', 'ㄕ', '🦁'), w('蛇', 'ㄕㄜˊ', '🐍'), w('手', 'ㄕㄡˇ', '✋')]),
  symbolCell('ㄖ', 'initial', [w('日', 'ㄖˋ', '☀️'), w('熱', 'ㄖㄜˋ', '🔥'), w('肉', 'ㄖㄡˋ', '🍖')]),
  symbolCell('ㄗ', 'initial', [w('字', 'ㄗˋ', '📝'), w('走', 'ㄗㄡˇ', '🚶'), w('早', 'ㄗㄠˇ', '🌅')]),
  symbolCell('ㄘ', 'initial', [w('草', 'ㄘㄠˇ', '🌿'), w('菜', 'ㄘㄞˋ', '🥬'), w('醋', 'ㄘㄨˋ', '🍶')]),
  symbolCell('ㄙ', 'initial', [w('傘', 'ㄙㄢˇ', '☂️'), w('四', 'ㄙˋ', '4️⃣'), w('松', 'ㄙㄨㄥ', '🐿️')]),
  // 介音
  symbolCell('ㄧ', 'medial', [w('衣', 'ㄧ', '👕'), w('一', 'ㄧ', '1️⃣'), w('椅', 'ㄧˇ', '🪑')]),
  symbolCell('ㄨ', 'medial', [w('屋', 'ㄨ', '🏠'), w('五', 'ㄨˇ', '5️⃣'), w('舞', 'ㄨˇ', '💃')]),
  symbolCell('ㄩ', 'medial', [w('魚', 'ㄩˊ', '🐟'), w('雨', 'ㄩˇ', '🌧️'), w('月', 'ㄩㄝˋ', '🌙')]),
  // 韻母
  symbolCell('ㄚ', 'final', [w('爸', 'ㄅㄚˋ', '👨'), w('花', 'ㄏㄨㄚ', '🌸'), w('鴨', 'ㄧㄚ', '🦆')]),
  symbolCell('ㄛ', 'final', [w('喔', 'ㄛ', '😮'), w('波', 'ㄅㄛ', '🌊'), w('婆', 'ㄆㄛˊ', '👵')]),
  symbolCell('ㄜ', 'final', [w('鵝', 'ㄜˊ', '🦢'), w('車', 'ㄔㄜ', '🚗'), w('熱', 'ㄖㄜˋ', '🔥')]),
  symbolCell('ㄝ', 'final', [w('爺', 'ㄧㄝˊ', '👴'), w('月', 'ㄩㄝˋ', '🌙'), w('葉', 'ㄧㄝˋ', '🍃')]),
  symbolCell('ㄞ', 'final', [w('愛', 'ㄞˋ', '❤️'), w('菜', 'ㄘㄞˋ', '🥬'), w('白', 'ㄅㄞˊ', '🤍')]),
  symbolCell('ㄟ', 'final', [w('杯', 'ㄅㄟ', '🥤'), w('飛', 'ㄈㄟ', '✈️'), w('黑', 'ㄏㄟ', '⬛')]),
  symbolCell('ㄠ', 'final', [w('包', 'ㄅㄠ', '🎒'), w('貓', 'ㄇㄠ', '🐱'), w('草', 'ㄘㄠˇ', '🌿')]),
  symbolCell('ㄡ', 'final', [w('豆', 'ㄉㄡˋ', '🫘'), w('狗', 'ㄍㄡˇ', '🐶'), w('手', 'ㄕㄡˇ', '✋')]),
  symbolCell('ㄢ', 'final', [w('碗', 'ㄨㄢˇ', '🥣'), w('山', 'ㄕㄢ', '⛰️'), w('傘', 'ㄙㄢˇ', '☂️')]),
  symbolCell('ㄣ', 'final', [w('門', 'ㄇㄣˊ', '🚪'), w('人', 'ㄖㄣˊ', '🧍'), w('森', 'ㄙㄣ', '🌲')]),
  symbolCell('ㄤ', 'final', [w('糖', 'ㄊㄤˊ', '🍬'), w('湯', 'ㄊㄤ', '🍲'), w('光', 'ㄍㄨㄤ', '🔦')]),
  symbolCell('ㄥ', 'final', [w('燈', 'ㄉㄥ', '💡'), w('風', 'ㄈㄥ', '🌬️'), w('星', 'ㄒㄧㄥ', '⭐')]),
  symbolCell('ㄦ', 'final', [w('耳', 'ㄦˇ', '👂'), w('二', 'ㄦˋ', '2️⃣'), w('兒', 'ㄦˊ', '👶')]),
];

/**
 * The five tones. The mark itself is not speakable, so `name` is what actually
 * gets spoken, and the example words are all words carrying that tone.
 */
export const TONES = [
  toneCell('ˉ', '一聲', [w('媽', 'ㄇㄚ', '👩'), w('花', 'ㄏㄨㄚ', '🌸'), w('貓', 'ㄇㄠ', '🐱')]),
  toneCell('ˊ', '二聲', [w('麻', 'ㄇㄚˊ', '🌾'), w('魚', 'ㄩˊ', '🐟'), w('牛', 'ㄋㄧㄡˊ', '🐮')]),
  toneCell('ˇ', '三聲', [w('馬', 'ㄇㄚˇ', '🐴'), w('狗', 'ㄍㄡˇ', '🐶'), w('水', 'ㄕㄨㄟˇ', '💧')]),
  toneCell('ˋ', '四聲', [w('罵', 'ㄇㄚˋ', '😠'), w('樹', 'ㄕㄨˋ', '🌳'), w('兔', 'ㄊㄨˋ', '🐰')]),
  toneCell('˙', '輕聲', [w('嗎', 'ㄇㄚ˙', '❓'), w('的', 'ㄉㄜ˙', '📎'), w('了', 'ㄌㄜ˙', '✅')]),
];

/** Every speakable cell on the wall, in reading order. */
export const ALL_CELLS = [...SYMBOLS, ...TONES];

export const findSymbol = (symbol) => ALL_CELLS.find((cell) => cell.symbol === symbol);

/**
 * Pick one example word from a cell, wrapping around so repeated taps cycle
 * through every example instead of stopping at the last one.
 */
export function exampleAt(cell, index = 0) {
  if (!cell?.words?.length) return null;
  const size = cell.words.length;
  return cell.words[((index % size) + size) % size];
}
