import type { GameConfig } from './types';

export const GAME_CONFIG: GameConfig = {
  canvasWidth: 800,
  canvasHeight: 600,
  startingLives: 3,
  baseBallSpeed: 260,
  paddleBaseWidth: 110,
  paddleHeight: 16,
  paddleSpeed: 420
};

export const BRICK_ROWS = 5;
export const BRICK_COLUMNS = 10;
export const BRICK_MARGIN = 4;
export const BRICK_HEIGHT = 24;
export const POWER_UP_DROP_RATE = 0.12;
export const PADDLE_WIDEN_DURATION_MS = 10000;
export const LEVEL_COMPLETE_DISPLAY_MS = 3000;
