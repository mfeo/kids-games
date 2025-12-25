import { resolveMatrixRainConfig, type MatrixRainConfig, type ResolvedMatrixRainConfig } from '../config/matrixRainConfig.ts';
import { GlyphStream, type DrawGlyph } from '../streams/glyphStream.ts';

type RafHandle = number | undefined;

interface AnimationDriver {
  request(callback: (timestamp: number) => void): RafHandle;
  cancel(handle: RafHandle): void;
  now(): number;
}

const FALLBACK_FRAME_MS = 16;

const defaultAnimationDriver: AnimationDriver = {
  request(callback) {
    if (typeof globalThis.requestAnimationFrame === 'function') {
      return globalThis.requestAnimationFrame(callback);
    }
    return setTimeout(() => callback(Date.now()), FALLBACK_FRAME_MS) as unknown as number;
  },
  cancel(handle) {
    if (typeof handle === 'number' && typeof globalThis.cancelAnimationFrame === 'function') {
      globalThis.cancelAnimationFrame(handle);
    } else if (typeof handle !== 'undefined') {
      clearTimeout(handle as unknown as ReturnType<typeof setTimeout>);
    }
  },
  now() {
    if (typeof globalThis.performance?.now === 'function') {
      return globalThis.performance.now();
    }
    return Date.now();
  }
};

export interface MatrixRainRendererOptions {
  config?: MatrixRainConfig;
  animationDriver?: AnimationDriver;
  random?: () => number;
}

export class MatrixRainRenderer {
  private config: ResolvedMatrixRainConfig;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly canvas: HTMLCanvasElement;
  private readonly animationDriver: AnimationDriver;
  private readonly random: () => number;
  private streams: GlyphStream[] = [];
  private frameHandle: RafHandle;
  private lastTimestamp: number | undefined;
  private running = false;

  constructor(canvas: HTMLCanvasElement, options: MatrixRainRendererOptions = {}) {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('MatrixRainRenderer 需要 2D CanvasRenderingContext');
    }

    this.canvas = canvas;
    this.ctx = context;
    this.random = options.random ?? Math.random;
    this.animationDriver = options.animationDriver ?? defaultAnimationDriver;
    this.config = resolveMatrixRainConfig(options.config);

    this.configureContext();
    this.rebuildStreams();
  }

  start(): void {
    if (this.running) {
      return;
    }
    this.running = true;
    this.lastTimestamp = undefined;
    const loop = (timestamp: number) => {
      if (!this.running) {
        return;
      }
      if (typeof this.lastTimestamp === 'undefined') {
        this.lastTimestamp = timestamp;
      }
      const delta = timestamp - this.lastTimestamp;
      this.lastTimestamp = timestamp;
      this.tick(delta);
      this.frameHandle = this.animationDriver.request(loop);
    };

    this.frameHandle = this.animationDriver.request(loop);
  }

  stop(): void {
    if (!this.running) {
      return;
    }
    this.running = false;
    if (typeof this.frameHandle !== 'undefined') {
      this.animationDriver.cancel(this.frameHandle);
    }
    this.frameHandle = undefined;
  }

  tick(deltaMs: number): void {
    const drawables: DrawGlyph[] = [];
    const height = this.canvas.height;

    for (const stream of this.streams) {
      drawables.push(...stream.step(deltaMs, height));
    }

    this.drawFrame(drawables);
  }

  resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
    this.configureContext();
    this.rebuildStreams();
  }

  updateConfig(config: MatrixRainConfig): void {
    this.config = resolveMatrixRainConfig(config);
    this.configureContext();
    this.rebuildStreams();
  }

  getConfig(): ResolvedMatrixRainConfig {
    return this.config;
  }

  private configureContext(): void {
    const { fontFamily, fontSize } = this.config;

    if (this.canvas.width === 0) {
      this.canvas.width = 640;
    }
    if (this.canvas.height === 0) {
      this.canvas.height = 360;
    }

    if (typeof (this.ctx as CanvasRenderingContext2D & { resetTransform?: () => void }).resetTransform === 'function') {
      (this.ctx as CanvasRenderingContext2D & { resetTransform?: () => void }).resetTransform?.();
    }
    this.ctx.font = `${fontSize}px ${fontFamily}`;
    this.ctx.textBaseline = 'top';
  }

  private rebuildStreams(): void {
    const columns = Math.max(
      1,
      Math.floor(this.canvas.width / (this.config.fontSize + this.config.columnSpacing))
    );

    this.streams = [];
    for (let index = 0; index < columns; index += 1) {
      this.streams.push(
        new GlyphStream({
          columnIndex: index,
          config: this.config,
          fontSize: this.config.fontSize,
          columnSpacing: this.config.columnSpacing,
          random: this.random
        })
      );
    }
  }

  private drawFrame(drawables: DrawGlyph[]): void {
    const { width, height } = this.canvas;
    const { backgroundColor, headColor, tailColor } = this.config;

    this.ctx.fillStyle = backgroundColor;
    this.ctx.fillRect(0, 0, width, height);

    for (const drawable of drawables) {
      if (drawable.isHead) {
        this.ctx.fillStyle = headColor;
        this.ctx.globalAlpha = 1;
      } else {
        this.ctx.fillStyle = tailColor;
        this.ctx.globalAlpha = drawable.alpha;
      }
      this.ctx.fillText(drawable.glyph, drawable.x, drawable.y);
    }
    this.ctx.globalAlpha = 1;
  }
}
