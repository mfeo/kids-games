import { describe, expect, test } from 'bun:test';
import { BOPOMOFO } from './bopomofo-data.js';

describe('initial examples', () => {
  test('every example word starts with its own symbol', () => {
    for (const item of BOPOMOFO) {
      expect(item.exampleZhuyin.startsWith(item.symbol), `${item.symbol} -> ${item.example}`).toBe(true);
    }
  });

});
