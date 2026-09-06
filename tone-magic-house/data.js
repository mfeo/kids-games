export const TONES = Object.freeze([
  Object.freeze({ number: 1, mark: 'ˉ', name: '一聲', hint: '高高平平', path: 'M15 25 L105 25' }),
  Object.freeze({ number: 2, mark: 'ˊ', name: '二聲', hint: '往上揚', path: 'M15 65 L105 20' }),
  Object.freeze({ number: 3, mark: 'ˇ', name: '三聲', hint: '先低再上揚', path: 'M15 45 L55 75 L105 25' }),
  Object.freeze({ number: 4, mark: 'ˋ', name: '四聲', hint: '快快往下降', path: 'M15 20 L105 75' }),
]);
const group = (id, base, examples) => Object.freeze({ id, base,
  examples: Object.freeze(examples.map(([word, emoji, meaning], i) => Object.freeze({
    id: `${id}${i + 1}`, word, emoji, meaning, tone: i + 1,
    zhuyin: base + (i === 0 ? '' : TONES[i].mark),
  }))),
});
export const GROUPS = Object.freeze([
  group('ma', 'ㄇㄚ', [['媽', '👩', '媽媽'], ['麻', '🌱', '芝麻'], ['馬', '🐴', '小馬'], ['罵', '🗣️', '責罵']]),
  group('yi', 'ㄧ', [['衣', '👕', '衣服'], ['移', '📦', '移動'], ['椅', '🪑', '椅子'], ['翼', '🪽', '翅膀']]),
  group('tang', 'ㄊㄤ', [['湯', '🥣', '熱湯'], ['糖', '🍬', '糖果'], ['躺', '🛏️', '躺下'], ['燙', '♨️', '燙燙的']]),
  group('ba', 'ㄅㄚ', [['八', '8️⃣', '八個'], ['拔', '🥕', '拔蘿蔔'], ['把', '🚪', '把手'], ['爸', '👨', '爸爸']]),
  group('da', 'ㄉㄚ', [['搭', '🚌', '搭車'], ['答', '🙋', '回答'], ['打', '🥁', '打鼓'], ['大', '🐘', '大大的']]),
  group('tu', 'ㄊㄨ', [['禿', '👨‍🦲', '頭頂沒有頭髮'], ['圖', '🖼️', '圖畫'], ['土', '🪴', '泥土'], ['兔', '🐰', '兔子']]),
  group('ji', 'ㄐㄧ', [['雞', '🐔', '小雞'], ['急', '⏰', '著急'], ['擠', '🧴', '擠乳液'], ['寄', '✉️', '寄信']]),
  group('wu', 'ㄨ', [['烏', '🐦‍⬛', '烏鴉'], ['無', '🚫', '沒有'], ['五', '5️⃣', '五個'], ['霧', '🌫️', '霧氣']]),
]);
export function recordingUrl(id) {
  if (!GROUPS.some((group) => group.examples.some((word) => word.id === id))) throw new RangeError('Unknown example');
  return new URL(`./audio/${id}.mp3`, import.meta.url).href;
}
