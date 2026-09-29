// All entries use first tone so children can focus on symbol order.
const word = (id, text, zhuyin, emoji) => Object.freeze({ id, word: text, zhuyin, emoji, parts: Object.freeze([...zhuyin]) });
export const WORDS = Object.freeze([
  word('mao1', '貓', 'ㄇㄠ', '🐱'), word('bao1', '包', 'ㄅㄠ', '🎒'),
  word('dao1', '刀', 'ㄉㄠ', '🍴'), word('fei1', '飛', 'ㄈㄟ', '🕊️'),
  word('zhu1', '豬', 'ㄓㄨ', '🐷'), word('che1', '車', 'ㄔㄜ', '🚗'),
  word('shan1', '山', 'ㄕㄢ', '⛰️'), word('bei1', '杯', 'ㄅㄟ', '🥤'),
  word('tang1', '湯', 'ㄊㄤ', '🍲'), word('ti1', '梯', 'ㄊㄧ', '🪜'),
  word('pai1', '拍', 'ㄆㄞ', '👏'), word('ku1', '哭', 'ㄎㄨ', '😭'),
  word('ca1', '擦', 'ㄘㄚ', '🧽'), word('san1', '三', 'ㄙㄢ', '3️⃣'),
  word('zhen1', '針', 'ㄓㄣ', '🪡'), word('deng1', '燈', 'ㄉㄥ', '💡'),
  word('feng1', '風', 'ㄈㄥ', '🌬️'), word('ji1', '雞', 'ㄐㄧ', '🐔'),
  word('shu1', '書', 'ㄕㄨ', '📖'), word('ge1', '歌', 'ㄍㄜ', '🎵'),
  word('wa1', '蛙', 'ㄨㄚ', '🐸'), word('ya1', '鴨', 'ㄧㄚ', '🦆'),
  word('hua1', '花', 'ㄏㄨㄚ', '🌸'), word('gua1', '瓜', 'ㄍㄨㄚ', '🍉'),
  word('xia1', '蝦', 'ㄒㄧㄚ', '🦐'), word('jia1', '家', 'ㄐㄧㄚ', '🏠'),
  word('guang1', '光', 'ㄍㄨㄤ', '☀️'), word('chuang1', '窗', 'ㄔㄨㄤ', '🪟'),
  word('guo1', '鍋', 'ㄍㄨㄛ', '🍳'), word('qiu1', '秋', 'ㄑㄧㄡ', '🍂'),
  word('xing1', '星', 'ㄒㄧㄥ', '⭐'), word('bing1', '冰', 'ㄅㄧㄥ', '🧊'),
  word('xin1', '心', 'ㄒㄧㄣ', '❤️'), word('zhong1', '鐘', 'ㄓㄨㄥ', '⏰'),
  word('xiang1', '箱', 'ㄒㄧㄤ', '📦'), word('tian1', '天', 'ㄊㄧㄢ', '🌤️'),
]);
export function recordingUrl(id) {
  if (!WORDS.some((word) => word.id === id)) throw new RangeError('Unknown word');
  return new URL(`./audio/${id}.mp3`, import.meta.url).href;
}
