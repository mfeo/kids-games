import { describe, expect, test } from 'bun:test';

import { MatrixRainRenderer } from '../src/renderer/matrixRainRenderer.ts';

type DrawCall =
  | { type: 'rect'; x: number; y: number; width: number; height: number; fillStyle: string }
  | { type: 'text'; text: string; x: number; y: number; fillStyle: string; alpha: number };

class StubContext {
  fillStyle = '#000';
  font = '';
  textBaseline: CanvasTextBaseline = 'top';
  globalAlpha = 1;
  calls: DrawCall[] = [];

  fillRect(x: number, y: number, width: number, height: number): void {
    this.calls.push({ type: 'rect', x, y, width, height, fillStyle: this.fillStyle });
  }

  fillText(text: string, x: number, y: number): void {
    this.calls.push({ type: 'text', text, x, y, fillStyle: this.fillStyle, alpha: this.globalAlpha });
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  resetTransform(): void {}
}

function createCanvas(width: number, height: number, context: StubContext): HTMLCanvasElement {
  return {
    width,
    height,
    getContext: () => context
  } as unknown as HTMLCanvasElement;
}

function makeRandom(value: number): () => number {
  return () => value;
}

describe('MatrixRainRenderer', () => {
  test('tick 會觸發字元繪製', () => {
    const context = new StubContext();
    const canvas = createCanvas(320, 180, context);
    const renderer = new MatrixRainRenderer(canvas, { random: makeRandom(0.4) });

    renderer.tick(16);

    const textCalls = context.calls.filter((call) => call.type === 'text');
    expect(textCalls.length).toBeGreaterThan(0);
  });

  test('更新配置後會重建尾巴長度', () => {
    const context = new StubContext();
    const canvas = createCanvas(240, 180, context);
    const renderer = new MatrixRainRenderer(canvas, { random: makeRandom(0.2) });

    renderer.updateConfig({
      tailLength: 4,
      speed: { min: 100, max: 110 },
      headColor: '#ffffff'
    });

    expect(renderer.getConfig().tailLength).toBe(4);
    context.calls = [];
    renderer.tick(16);
    const tailSegments = context.calls.filter((call) => call.type === 'text');
    expect(tailSegments.length).toBeGreaterThan(0);
  });

  test('調整畫布尺寸後字元仍落在範圍內', () => {
    const context = new StubContext();
    const canvas = createCanvas(400, 200, context);
    const renderer = new MatrixRainRenderer(canvas, { random: makeRandom(0.5) });

    renderer.resize(160, 120);
    context.calls = [];
    renderer.tick(16);

    const glyphCalls = context.calls.filter((call): call is Extract<DrawCall, { type: 'text' }> => call.type === 'text');

    expect(glyphCalls.every((call) => call.x <= 160)).toBe(true);
    expect(glyphCalls.every((call) => call.y <= 120 + renderer.getConfig().fontSize)).toBe(true);
  });
});
