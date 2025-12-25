export type MatrixRainProfile = 'desktop' | 'mobile';

export interface MatrixRainConfig {
  glyphs?: string[] | string;
  fontFamily?: string;
  fontSize?: number;
  columnSpacing?: number;
  speed?: {
    min: number;
    max: number;
  };
  tailLength?: number;
  headColor?: string;
  tailColor?: string;
  backgroundColor?: string;
  brightnessDecay?: number;
  profile?: MatrixRainProfile;
}

export interface ResolvedMatrixRainConfig {
  glyphs: string[];
  fontFamily: string;
  fontSize: number;
  columnSpacing: number;
  speed: {
    min: number;
    max: number;
  };
  tailLength: number;
  headColor: string;
  tailColor: string;
  backgroundColor: string;
  brightnessDecay: number;
  profile: MatrixRainProfile;
}

const DEFAULT_GLYPHS = Array.from('アイウエオカキクケコサシスセソ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ');

const DESKTOP_DEFAULT: ResolvedMatrixRainConfig = {
  glyphs: DEFAULT_GLYPHS,
  fontFamily: 'monospace',
  fontSize: 18,
  columnSpacing: 2,
  speed: { min: 90, max: 160 },
  tailLength: 24,
  headColor: '#9fffe0',
  tailColor: '#00ff95',
  backgroundColor: 'rgba(0, 0, 0, 0.35)',
  brightnessDecay: 0.85,
  profile: 'desktop'
};

const MOBILE_DEFAULT: ResolvedMatrixRainConfig = {
  ...DESKTOP_DEFAULT,
  fontSize: 14,
  columnSpacing: 4,
  speed: { min: 70, max: 120 },
  tailLength: 16,
  backgroundColor: 'rgba(0, 0, 0, 0.4)',
  profile: 'mobile'
};

function toGlyphArray(value: string[] | string | undefined): string[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  return Array.from(value);
}

export function defaultConfigForProfile(profile: MatrixRainProfile): ResolvedMatrixRainConfig {
  return profile === 'mobile' ? MOBILE_DEFAULT : DESKTOP_DEFAULT;
}

export function resolveMatrixRainConfig(config?: MatrixRainConfig): ResolvedMatrixRainConfig {
  const profile: MatrixRainProfile = config?.profile ?? 'desktop';
  const base = defaultConfigForProfile(profile);
  const glyphs = toGlyphArray(config?.glyphs);

  const resolved: ResolvedMatrixRainConfig = {
    ...base,
    ...config,
    glyphs: glyphs.length > 0 ? glyphs : base.glyphs,
    speed: {
      min: config?.speed?.min ?? base.speed.min,
      max: config?.speed?.max ?? base.speed.max
    },
    profile
  };

  if (resolved.speed.min <= 0 || resolved.speed.max <= 0) {
    throw new Error('MatrixRainConfig.speed 必須為正數速度');
  }

  if (resolved.speed.max < resolved.speed.min) {
    throw new Error('MatrixRainConfig.speed.max 必須大於或等於 speed.min');
  }

  if (resolved.tailLength < 1) {
    throw new Error('MatrixRainConfig.tailLength 必須大於 0');
  }

  if (resolved.fontSize < 8) {
    throw new Error('MatrixRainConfig.fontSize 建議大於或等於 8');
  }

  if (resolved.brightnessDecay <= 0 || resolved.brightnessDecay > 1) {
    throw new Error('MatrixRainConfig.brightnessDecay 必須介於 (0, 1]');
  }

  return resolved;
}

export const matrixRainPresets = {
  desktop: {
    ...DESKTOP_DEFAULT,
    glyphs: [...DESKTOP_DEFAULT.glyphs]
  },
  mobile: {
    ...MOBILE_DEFAULT,
    glyphs: [...MOBILE_DEFAULT.glyphs]
  }
} as const;
