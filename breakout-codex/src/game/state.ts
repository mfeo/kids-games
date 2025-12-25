import { GAME_CONFIG } from './constants';
import type { GameState, GameStats } from './types';
import { createLevel } from './level';

const createBall = () => ({
  position: { x: GAME_CONFIG.canvasWidth / 2, y: GAME_CONFIG.canvasHeight - 80 },
  velocity: { x: 0, y: 0 },
  radius: 9,
  speed: GAME_CONFIG.baseBallSpeed,
  launchPending: true,
  lastLaunchTime: performance.now()
});

const createPaddle = () => ({
  width: GAME_CONFIG.paddleBaseWidth,
  height: GAME_CONFIG.paddleHeight,
  position: { x: (GAME_CONFIG.canvasWidth - GAME_CONFIG.paddleBaseWidth) / 2, y: GAME_CONFIG.canvasHeight - 60 },
  speed: GAME_CONFIG.paddleSpeed
});

const createStats = (): GameStats => ({
  score: 0,
  lives: GAME_CONFIG.startingLives,
  level: 1,
  bestScore: 0
});

export const createGameState = (): GameState => {
  const stats = createStats();
  const initialLevel = createLevel(stats.level, GAME_CONFIG);

  return {
    config: GAME_CONFIG,
    stats,
    phase: 'menu',
    ball: createBall(),
    paddle: createPaddle(),
    bricks: initialLevel,
    powerUps: [],
    muted: false,
    lastTime: performance.now()
  };
};

export const resetForNewGame = (state: GameState) => {
  state.stats.bestScore = Math.max(state.stats.bestScore, state.stats.score);
  state.stats.score = 0;
  state.stats.lives = state.config.startingLives;
  state.stats.level = 1;
  state.powerUps = [];
  state.bricks = createLevel(state.stats.level, state.config);
  state.ball = {
    position: { x: state.config.canvasWidth / 2, y: state.config.canvasHeight - 80 },
    velocity: { x: 0, y: 0 },
    radius: 9,
    speed: state.config.baseBallSpeed,
    launchPending: true,
    lastLaunchTime: performance.now()
  };
  state.paddle = {
    width: state.config.paddleBaseWidth,
    height: state.config.paddleHeight,
    position: { x: (state.config.canvasWidth - state.config.paddleBaseWidth) / 2, y: state.config.canvasHeight - 60 },
    speed: state.config.paddleSpeed
  };
  state.phase = 'running';
  state.lastTime = performance.now();
};

export const prepareNextLevel = (state: GameState) => {
  state.stats.level += 1;
  state.bricks = createLevel(state.stats.level, state.config);
  state.ball.launchPending = true;
  state.ball.velocity = { x: 0, y: 0 };
  state.ball.position = {
    x: state.config.canvasWidth / 2,
    y: state.paddle.position.y - state.ball.radius * 2
  };
  state.ball.speed = state.config.baseBallSpeed + state.stats.level * 20;
  state.powerUps = [];
  state.paddle.position.x = (state.config.canvasWidth - state.paddle.width) / 2;
};
