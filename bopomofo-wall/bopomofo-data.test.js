import { describe, expect, test } from 'bun:test';
import {
  SYMBOLS,
  TONES,
  ALL_CELLS,
  INITIAL_ROWS,
  MEDIALS,
  FINALS,
  findSymbol,
} from './bopomofo-data.js';

describe('symbol inventory', () => {
  test('covers all 37 Bopomofo symbols', () => {
    expect(SYMBOLS).toHaveLength(37);
  });

  test('splits into 21 initials, 3 medials and 13 finals', () => {
    const count = (group) => SYMBOLS.filter((s) => s.group === group).length;
    expect(count('initial')).toBe(21);
    expect(count('medial')).toBe(3);
    expect(count('final')).toBe(13);
  });

  test('has five tones', () => {
    expect(TONES).toHaveLength(5);
    expect(TONES.map((t) => t.name)).toEqual(['一聲', '二聲', '三聲', '四聲', '輕聲']);
  });

  test('has no duplicate symbols across the whole wall', () => {
    const symbols = ALL_CELLS.map((c) => c.symbol);
    expect(new Set(symbols).size).toBe(symbols.length);
  });
});

describe('cell shape', () => {
  test('every cell carries an example word, its zhuyin and an emoji', () => {
    for (const cell of ALL_CELLS) {
      expect(cell.word, `${cell.symbol} word`).toBeTruthy();
      expect(cell.wordZhuyin, `${cell.symbol} wordZhuyin`).toBeTruthy();
      expect(cell.emoji, `${cell.symbol} emoji`).toBeTruthy();
    }
  });

  test('every tone cell carries a spoken name, since the mark itself is unspeakable', () => {
    for (const tone of TONES) {
      expect(tone.type).toBe('tone');
      expect(tone.name).toBeTruthy();
    }
  });

  test('the example zhuyin of a symbol actually contains that symbol', () => {
    // ㄚ/ㄟ/ㄠ etc. need a leading initial to form a real word, but the symbol
    // being taught must still appear in the spelling shown to the child.
    for (const cell of SYMBOLS) {
      expect(cell.wordZhuyin, `${cell.symbol} -> ${cell.word}`).toContain(cell.symbol);
    }
  });
});

describe('chart layout', () => {
  test('the initial rows render exactly the 21 initials plus padding', () => {
    const flat = INITIAL_ROWS.flat();
    expect(flat).toHaveLength(24);
    expect(flat.filter((s) => s !== null)).toHaveLength(21);
  });

  test('every laid-out symbol resolves to a cell', () => {
    for (const symbol of [...INITIAL_ROWS.flat(), ...MEDIALS, ...FINALS]) {
      if (symbol === null) continue;
      expect(findSymbol(symbol), symbol).toBeDefined();
    }
  });
});

describe('findSymbol', () => {
  test('finds a symbol cell', () => {
    expect(findSymbol('ㄅ')?.word).toBe('波');
  });

  test('finds a tone cell', () => {
    expect(findSymbol('ˊ')?.name).toBe('二聲');
  });

  test('returns undefined for anything that is not on the wall', () => {
    expect(findSymbol('A')).toBeUndefined();
    expect(findSymbol('')).toBeUndefined();
    expect(findSymbol(undefined)).toBeUndefined();
  });
});
