export interface Vector2 {
  x: number;
  y: number;
}

export type BrickKind = 'basic' | 'tough';

export interface Brick {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hitsRemaining: number;
  kind: BrickKind;
  active: boolean;
  flashUntil?: number;
}

export interface Paddle {
  width: number;
  height: number;
  position: Vector2;
  speed: number;
  widenUntil?: number;
}

export interface Ball {
  position: Vector2;
  velocity: Vector2;
  radius: number;
  speed: number;
  launchPending: boolean;
  lastLaunchTime: number;
}

export type PowerUpType = 'widen';

export interface PowerUp {
  id: string;
  type: PowerUpType;
  position: Vector2;
  velocity: Vector2;
  active: boolean;
}

export interface GameStats {
  score: number;
  lives: number;
  level: number;
  bestScore: number;
}

export type GamePhase = 'menu' | 'running' | 'paused' | 'levelComplete' | 'gameOver';

export interface GameConfig {
  canvasWidth: number;
  canvasHeight: number;
  startingLives: number;
  baseBallSpeed: number;
  paddleBaseWidth: number;
  paddleHeight: number;
  paddleSpeed: number;
}

export interface GameState {
  config: GameConfig;
  stats: GameStats;
  phase: GamePhase;
  ball: Ball;
  paddle: Paddle;
  bricks: Brick[];
  powerUps: PowerUp[];
  muted: boolean;
  lastTime: number;
}
