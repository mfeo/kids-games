import { describe, expect, test } from 'bun:test';
import {
  SYMBOLS,
  TONES,
  ALL_CELLS,
  INITIAL_ROWS,
  MEDIALS,
  FINALS,
  findSymbol,
  exampleAt,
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

describe('example words', () => {
  test('every cell offers at least three examples', () => {
    for (const cell of ALL_CELLS) {
      expect(cell.words.length, `${cell.symbol} words`).toBeGreaterThanOrEqual(3);
    }
  });

  test('every example carries a word, its zhuyin and an emoji', () => {
    for (const cell of ALL_CELLS) {
      for (const word of cell.words) {
        expect(word.word, `${cell.symbol} word`).toBeTruthy();
        expect(word.zhuyin, `${cell.symbol} ${word.word} zhuyin`).toBeTruthy();
        expect(word.emoji, `${cell.symbol} ${word.word} emoji`).toBeTruthy();
      }
    }
  });

  test('a cell never repeats the same example word', () => {
    for (const cell of ALL_CELLS) {
      const words = cell.words.map((word) => word.word);
      expect(new Set(words).size, `${cell.symbol}`).toBe(words.length);
    }
  });

  test('every example of a symbol is spelled with that symbol', () => {
    for (const cell of SYMBOLS) {
      for (const word of cell.words) {
        expect(word.zhuyin, `${cell.symbol} -> ${word.word}`).toContain(cell.symbol);
      }
    }
  });

  test('no example is illustrated with a weapon', () => {
    const weapons = ['🔪', '🗡️', '⚔️', '🔫', '💣', '🪓'];
    for (const cell of ALL_CELLS) {
      for (const word of cell.words) {
        expect(weapons, `${cell.symbol} ${word.word}`).not.toContain(word.emoji);
      }
    }
  });

  test('the flattened default example mirrors the first entry', () => {
    for (const cell of ALL_CELLS) {
      expect(cell.word).toBe(cell.words[0].word);
      expect(cell.wordZhuyin).toBe(cell.words[0].zhuyin);
      expect(cell.emoji).toBe(cell.words[0].emoji);
    }
  });
});

describe('exampleAt', () => {
  const cell = findSymbol('ㄅ');

  test('returns the examples in order', () => {
    expect(exampleAt(cell, 0)).toBe(cell.words[0]);
    expect(exampleAt(cell, 2)).toBe(cell.words[2]);
  });

  test('wraps around so repeated taps keep cycling', () => {
    expect(exampleAt(cell, cell.words.length)).toBe(cell.words[0]);
    expect(exampleAt(cell, cell.words.length + 1)).toBe(cell.words[1]);
  });

  test('handles a negative index without falling off the array', () => {
    expect(exampleAt(cell, -1)).toBe(cell.words[cell.words.length - 1]);
  });

  test('defaults to the first example', () => {
    expect(exampleAt(cell)).toBe(cell.words[0]);
  });

  test('returns null when there is nothing to show', () => {
    expect(exampleAt(undefined, 0)).toBeNull();
    expect(exampleAt({ symbol: 'x', words: [] }, 0)).toBeNull();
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
