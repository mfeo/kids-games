import type { ResolvedMatrixRainConfig } from '../config/matrixRainConfig.ts';

export interface DrawGlyph {
  glyph: string;
  x: number;
  y: number;
  alpha: number;
  isHead: boolean;
}

export interface GlyphStreamOptions {
  columnIndex: number;
  config: ResolvedMatrixRainConfig;
  fontSize: number;
  columnSpacing: number;
  random: () => number;
}

const SPAWN_OFFSET_MULTIPLIER = 1.5;

export class GlyphStream {
  private readonly config: ResolvedMatrixRainConfig;
  private readonly fontSize: number;
  private readonly columnSpacing: number;
  private readonly random: () => number;

  private speed: number;
  private headY: number;
  private distanceSinceGlyph: number;
  private glyphTrail: string[] = [];
  private readonly x: number;

  constructor(private readonly options: GlyphStreamOptions) {
    this.config = options.config;
    this.fontSize = options.fontSize;
    this.columnSpacing = options.columnSpacing;
    this.random = options.random;
    this.x = this.options.columnIndex * (this.fontSize + this.columnSpacing);
    this.speed = this.pickSpeed();
    this.headY = -this.random() * this.config.tailLength * this.fontSize * SPAWN_OFFSET_MULTIPLIER;
    this.distanceSinceGlyph = 0;
    this.seedTrail();
  }

  step(deltaMs: number, canvasHeight: number): DrawGlyph[] {
    const deltaSeconds = deltaMs / 1000;
    this.headY += this.speed * deltaSeconds;
    this.distanceSinceGlyph += this.speed * deltaSeconds;

    while (this.distanceSinceGlyph >= this.fontSize) {
      this.distanceSinceGlyph -= this.fontSize;
      this.pushGlyph();
    }

    const glyphs = this.collectDrawables();

    if (this.headY - this.config.tailLength * this.fontSize > canvasHeight) {
      this.resetStream();
    }

    return glyphs;
  }

  getX(): number {
    return this.x;
  }

  private pickSpeed(): number {
    const { min, max } = this.config.speed;
    return min + (max - min) * this.random();
  }

  private pickGlyph(): string {
    const index = Math.floor(this.random() * this.config.glyphs.length);
    return this.config.glyphs[index] ?? ' ';
  }

  private pushGlyph(): void {
    this.glyphTrail.unshift(this.pickGlyph());

    if (this.glyphTrail.length > this.config.tailLength) {
      this.glyphTrail.pop();
    }
  }

  private seedTrail(): void {
    this.glyphTrail = [];
    for (let i = 0; i < this.config.tailLength; i += 1) {
      this.glyphTrail.unshift(this.pickGlyph());
    }
  }

  private collectDrawables(): DrawGlyph[] {
    const glyphs: DrawGlyph[] = [];
    const tailLength = this.glyphTrail.length;
    for (let i = 0; i < tailLength; i += 1) {
      const glyph = this.glyphTrail[i];
      const y = this.headY - i * this.fontSize;
      const falloff = i === 0 ? 1 : Math.max(0, 1 - (i / tailLength) * this.config.brightnessDecay);
      glyphs.push({
        glyph,
        x: this.x,
        y,
        alpha: falloff,
        isHead: i === 0
      });
    }
    return glyphs;
  }

  private resetStream(): void {
    this.speed = this.pickSpeed();
    this.headY = -this.random() * this.config.tailLength * this.fontSize * SPAWN_OFFSET_MULTIPLIER;
    this.distanceSinceGlyph = 0;
    this.seedTrail();
  }
}
