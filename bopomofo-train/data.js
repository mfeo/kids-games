// All entries use first tone so children can focus on symbol order.
const word = (id, text, zhuyin, emoji) => Object.freeze({ id, word: text, zhuyin, emoji, parts: Object.freeze([...zhuyin]) });
export const WORDS = Object.freeze([
  word('mao1', '貓', 'ㄇㄠ', '🐱'), word('bao1', '包', 'ㄅㄠ', '🎒'),
  word('dao1', '刀', 'ㄉㄠ', '🍴'), word('fei1', '飛', 'ㄈㄟ', '🕊️'),
  word('zhu1', '豬', 'ㄓㄨ', '🐷'), word('che1', '車', 'ㄔㄜ', '🚗'),
  word('shan1', '山', 'ㄕㄢ', '⛰️'), word('bei1', '杯', 'ㄅㄟ', '🥤'),
  word('hua1', '花', 'ㄏㄨㄚ', '🌸'), word('gua1', '瓜', 'ㄍㄨㄚ', '🍉'),
  word('xia1', '蝦', 'ㄒㄧㄚ', '🦐'), word('jia1', '家', 'ㄐㄧㄚ', '🏠'),
  word('guang1', '光', 'ㄍㄨㄤ', '☀️'), word('chuang1', '窗', 'ㄔㄨㄤ', '🪟'),
]);
export function recordingUrl(id) {
  if (!WORDS.some((word) => word.id === id)) throw new RangeError('Unknown word');
  return new URL(`./audio/${id}.mp3`, import.meta.url).href;
}
