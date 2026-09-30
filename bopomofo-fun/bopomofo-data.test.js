import { describe, expect, test } from 'bun:test';
import { BOPOMOFO } from './bopomofo-data.js';

// Weapons are not appropriate pictures for young children.
const WEAPON_EMOJI = ['🔪', '🗡️', '⚔️', '🔫', '💣', '🪓'];

describe('initial examples', () => {
  test('every example word starts with its own symbol', () => {
    for (const item of BOPOMOFO) {
      expect(item.exampleZhuyin.startsWith(item.symbol), `${item.symbol} -> ${item.example}`).toBe(true);
    }
  });

  test('no example is illustrated with a weapon', () => {
    for (const item of BOPOMOFO) {
      expect(WEAPON_EMOJI, `${item.symbol} ${item.example}`).not.toContain(item.emoji);
    }
  });
});
