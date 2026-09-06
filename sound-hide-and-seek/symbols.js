// Source numbering follows the official handbook, with medials at the end.
export const SYMBOLS = Object.freeze(
  [...'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦㄧㄨㄩ'],
);
export const BEGINNER = Object.freeze(SYMBOLS.slice(0, 4));
export function recordingUrl(symbol) {
  const index = SYMBOLS.indexOf(symbol);
  if (index < 0) throw new RangeError('Unknown Bopomofo symbol');
  return new URL(`./audio/F${index + 1}.WAV`, import.meta.url).href;
}
