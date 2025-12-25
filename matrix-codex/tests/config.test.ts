import { describe, expect, test } from 'bun:test';

import { resolveMatrixRainConfig } from '../src/config/matrixRainConfig.ts';

describe('resolveMatrixRainConfig', () => {
  test('套用客製參數並保留預設', () => {
    const config = resolveMatrixRainConfig({
      glyphs: 'ABC',
      fontSize: 20,
      speed: { min: 100, max: 150 },
      profile: 'mobile'
    });

    expect(config.profile).toBe('mobile');
    expect(config.glyphs).toEqual(['A', 'B', 'C']);
    expect(config.fontSize).toBe(20);
    expect(config.speed.min).toBe(100);
    expect(config.speed.max).toBe(150);
    expect(config.tailLength).toBeGreaterThan(0);
  });

  test('驗證亮度衰減範圍', () => {
    expect(() =>
      resolveMatrixRainConfig({
        brightnessDecay: 0
      })
    ).toThrow('brightnessDecay');
  });
});
