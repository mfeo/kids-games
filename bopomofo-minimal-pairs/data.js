// Each contrast pairs words that differ by exactly one easily confused symbol
// and share the same tone, so only that symbol distinguishes the recordings.
const word = (id, text, zhuyin, emoji, meaning, symbol) =>
  Object.freeze({ id, word: text, zhuyin, emoji, meaning, symbol, tone: Number(id.at(-1)) });
const contrast = (id, symbols, pairs) => Object.freeze({
  id, symbols: Object.freeze(symbols),
  pairs: Object.freeze(pairs.map((pair) => Object.freeze(pair.map((entry, side) => word(...entry, symbols[side]))))),
});
export const CONTRASTS = Object.freeze([
  contrast('sh-s', ['ㄕ', 'ㄙ'], [
    [['shan1', '山', 'ㄕㄢ', '⛰️', '高山'], ['san1', '三', 'ㄙㄢ', '3️⃣', '三個']],
    [['shi1', '獅', 'ㄕ', '🦁', '獅子'], ['si1', '絲', 'ㄙ', '🧵', '絲線']],
    [['shui4', '睡', 'ㄕㄨㄟˋ', '😴', '睡覺'], ['sui4', '碎', 'ㄙㄨㄟˋ', '💥', '打碎']],
  ]),
  contrast('zh-z', ['ㄓ', 'ㄗ'], [
    [['zhi3', '紙', 'ㄓˇ', '📄', '紙張'], ['zi3', '紫', 'ㄗˇ', '🟣', '紫色']],
    [['zhao3', '找', 'ㄓㄠˇ', '🔍', '找東西'], ['zao3', '早', 'ㄗㄠˇ', '🌅', '早上']],
    [['zhong1', '鐘', 'ㄓㄨㄥ', '⏰', '時鐘'], ['zong1', '棕', 'ㄗㄨㄥ', '🟫', '棕色']],
  ]),
  contrast('ch-c', ['ㄔ', 'ㄘ'], [
    [['cha1', '叉', 'ㄔㄚ', '🍴', '叉子'], ['ca1', '擦', 'ㄘㄚ', '🧽', '擦乾淨']],
    [['chun1', '春', 'ㄔㄨㄣ', '🌷', '春天'], ['cun1', '村', 'ㄘㄨㄣ', '🏘️', '村莊']],
    [['chao3', '炒', 'ㄔㄠˇ', '🍳', '炒菜'], ['cao3', '草', 'ㄘㄠˇ', '🌿', '小草']],
  ]),
  contrast('en-eng', ['ㄣ', 'ㄥ'], [
    [['xin1', '心', 'ㄒㄧㄣ', '❤️', '愛心'], ['xing1', '星', 'ㄒㄧㄥ', '⭐', '星星']],
    [['jin1', '金', 'ㄐㄧㄣ', '🥇', '金色'], ['jing1', '睛', 'ㄐㄧㄥ', '👁️', '眼睛']],
    [['pen2', '盆', 'ㄆㄣˊ', '🪴', '花盆'], ['peng2', '朋', 'ㄆㄥˊ', '🧑‍🤝‍🧑', '朋友']],
  ]),
]);
export const WORDS = Object.freeze(CONTRASTS.flatMap((c) => c.pairs.flat()));
export function recordingUrl(id) {
  if (!WORDS.some((word) => word.id === id)) throw new RangeError('Unknown word');
  return new URL(`./audio/${id}.mp3`, import.meta.url).href;
}
