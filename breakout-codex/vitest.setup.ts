import { beforeAll } from 'vitest';

beforeAll(() => {
  // jsdom does not implement CanvasRenderingContext2D; provide a light stub.
  if (!HTMLCanvasElement.prototype.getContext) {
    HTMLCanvasElement.prototype.getContext = function getContext() {
      return {
        fillRect: () => undefined,
        clearRect: () => undefined,
        beginPath: () => undefined,
        moveTo: () => undefined,
        lineTo: () => undefined,
        arc: () => undefined,
        closePath: () => undefined,
        fill: () => undefined,
        stroke: () => undefined,
        drawImage: () => undefined,
        fillText: () => undefined,
        set fillStyle(_value: string) {},
        set strokeStyle(_value: string) {},
        set lineWidth(_value: number) {}
      } as unknown as CanvasRenderingContext2D;
    };
  }
});
