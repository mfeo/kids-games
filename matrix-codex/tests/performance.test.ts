import { expect, test } from 'bun:test';

import { resolveMatrixRainConfig } from '../src/config/matrixRainConfig.ts';
import { GlyphStream } from '../src/streams/glyphStream.ts';

const config = resolveMatrixRainConfig({
  tailLength: 20,
  speed: { min: 120, max: 180 }
});

const stream = new GlyphStream({
  columnIndex: 0,
  config,
  fontSize: config.fontSize,
  columnSpacing: config.columnSpacing,
  random: Math.random
});

test('GlyphStream 500 次更新應低於 40ms', () => {
  const iterations = 500;
  const start = performance.now();
  for (let i = 0; i < iterations; i += 1) {
    stream.step(16, 720);
  }
  const elapsed = performance.now() - start;
  console.info(`[perf] GlyphStream.step x${iterations} 花費 ${elapsed.toFixed(2)}ms`);
  expect(elapsed).toBeLessThan(40);
});
