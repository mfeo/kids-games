import { MatrixRainRenderer, matrixRainPresets } from '../src/index.ts';

export function bootstrapMatrixRain(canvas: HTMLCanvasElement): MatrixRainRenderer {
  const renderer = new MatrixRainRenderer(canvas, {
    config: { ...matrixRainPresets.desktop }
  });
  renderer.start();
  return renderer;
}
