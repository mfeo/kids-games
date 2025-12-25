import { describe, expect, test } from 'bun:test';

import { resolveMatrixRainConfig } from '../src/config/matrixRainConfig.ts';
import { GlyphStream } from '../src/streams/glyphStream.ts';

function makeDeterministicRandom(sequence: number[]): () => number {
  let index = 0;
  return () => {
    const value = sequence[index % sequence.length];
    index += 1;
    return value;
  };
}

describe('GlyphStream', () => {
  test('產生尾巴並維持亮度衰減', () => {
    const config = resolveMatrixRainConfig({
      tailLength: 6,
      speed: { min: 120, max: 120 }
    });
    const stream = new GlyphStream({
      columnIndex: 0,
      config,
      fontSize: config.fontSize,
      columnSpacing: config.columnSpacing,
      random: makeDeterministicRandom([0.2, 0.8, 0.5])
    });

    const glyphs = stream.step(16, 600);

    expect(glyphs.length).toBe(6);
    expect(glyphs[0].isHead).toBe(true);
    expect(glyphs[1].alpha).toBeLessThan(1);
    expect(glyphs[5].alpha).toBeLessThan(glyphs[1].alpha);
  });

  test('落到畫布底部後重新生成', () => {
    const config = resolveMatrixRainConfig({
      tailLength: 4,
      speed: { min: 200, max: 200 }
    });
    const stream = new GlyphStream({
      columnIndex: 1,
      config,
      fontSize: config.fontSize,
      columnSpacing: config.columnSpacing,
      random: makeDeterministicRandom([0.1, 0.3, 0.7])
    });

    stream.step(16, 400);
    stream.step(10_000, 400);
    const glyphsAfterReset = stream.step(16, 400);

    expect(glyphsAfterReset[0].y).toBeLessThan(400 + config.fontSize);
  });
});
