import { BRICK_HEIGHT, POWER_UP_DROP_RATE, PADDLE_WIDEN_DURATION_MS } from './constants';
import type { GameState, PowerUp, Brick } from './types';
import { brickScore } from './level';

const powerUpId = (() => {
  let count = 0;
  return () => `power-${count++}`;
})();

const rectsOverlap = (
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean => {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
};

const maybeSpawnPowerUp = (brick: Brick, yVelocity: number): PowerUp | undefined => {
  if (Math.random() > POWER_UP_DROP_RATE) {
    return undefined;
  }

  return {
    id: powerUpId(),
    type: 'widen',
    position: { x: brick.x + brick.width / 2, y: brick.y + BRICK_HEIGHT / 2 },
    velocity: { x: 0, y: Math.abs(yVelocity) * 0.6 },
    active: true
  };
};

export interface PhysicsStepResult {
  scoreDelta: number;
  lostLife: boolean;
  levelComplete: boolean;
  brickHit: boolean;
  paddleBounce: boolean;
}

const applyPaddlePowerUp = (state: GameState, now: number, powerUp: PowerUp) => {
  if (powerUp.type === 'widen') {
    state.paddle.width = Math.min(state.paddle.width * 1.3, state.config.canvasWidth * 0.45);
    state.paddle.widenUntil = now + PADDLE_WIDEN_DURATION_MS;
  }
};

const resetPaddleWidthIfNeeded = (state: GameState, now: number) => {
  if (state.paddle.widenUntil && now > state.paddle.widenUntil) {
    state.paddle.width = state.config.paddleBaseWidth;
    state.paddle.widenUntil = undefined;
  }
};

export const updatePhysics = (state: GameState, dt: number, now: number): PhysicsStepResult => {
  const { ball, paddle, config } = state;
  let scoreDelta = 0;
  let lostLife = false;
  let brickHit = false;
  let paddleBounce = false;

  resetPaddleWidthIfNeeded(state, now);

  if (ball.launchPending) {
    ball.position.x = paddle.position.x + paddle.width / 2;
    ball.position.y = paddle.position.y - ball.radius * 2;
    return { scoreDelta, lostLife, levelComplete: false, brickHit, paddleBounce };
  }

  ball.position.x += ball.velocity.x * dt;
  ball.position.y += ball.velocity.y * dt;

  if (ball.position.x - ball.radius < 0) {
    ball.position.x = ball.radius;
    ball.velocity.x *= -1;
  } else if (ball.position.x + ball.radius > config.canvasWidth) {
    ball.position.x = config.canvasWidth - ball.radius;
    ball.velocity.x *= -1;
  }

  if (ball.position.y - ball.radius < 0) {
    ball.position.y = ball.radius;
    ball.velocity.y *= -1;
  }

  if (ball.position.y - ball.radius > config.canvasHeight) {
    lostLife = true;
    state.stats.lives -= 1;
    const paddleCenter = paddle.position.x + paddle.width / 2;
    ball.position = { x: paddleCenter, y: paddle.position.y - ball.radius * 2 };
    ball.velocity = { x: 0, y: 0 };
    ball.launchPending = true;
    ball.lastLaunchTime = now;
    state.powerUps = [];
  }

  if (ball.velocity.y > 0) {
    const paddleRectTop = paddle.position.y;
    if (
      rectsOverlap(
        ball.position.x - ball.radius,
        ball.position.y - ball.radius,
        ball.radius * 2,
        ball.radius * 2,
        paddle.position.x,
        paddleRectTop,
        paddle.width,
        paddle.height
      )
    ) {
      ball.position.y = paddleRectTop - ball.radius;
      ball.velocity.y *= -1;
      const hitPos = (ball.position.x - paddle.position.x) / paddle.width - 0.5;
      ball.velocity.x += hitPos * 200;
      const currentSpeed = Math.hypot(ball.velocity.x, ball.velocity.y);
      const desiredSpeed = Math.max(ball.speed, currentSpeed);
      const normalizer = desiredSpeed / currentSpeed;
      ball.velocity.x *= normalizer;
      ball.velocity.y *= normalizer;
      paddleBounce = true;
    }
  }

  const activeBricks = state.bricks.filter((brick) => brick.active);
  for (const brick of activeBricks) {
    if (
      rectsOverlap(
        ball.position.x - ball.radius,
        ball.position.y - ball.radius,
        ball.radius * 2,
        ball.radius * 2,
        brick.x,
        brick.y,
        brick.width,
        brick.height
      )
    ) {
      brick.hitsRemaining -= 1;
      brick.flashUntil = now + 150;
      if (brick.hitsRemaining <= 0) {
        brick.active = false;
        scoreDelta += brickScore(brick);
        brickHit = true;
        const spawned = maybeSpawnPowerUp(brick, ball.velocity.y);
        if (spawned) {
          state.powerUps.push(spawned);
        }
      }

      const ballCenterX = ball.position.x;
      const ballCenterY = ball.position.y;
      const brickCenterX = brick.x + brick.width / 2;
      const brickCenterY = brick.y + brick.height / 2;
      const dx = ballCenterX - brickCenterX;
      const dy = ballCenterY - brickCenterY;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      if (absDx > absDy) {
        ball.velocity.x *= -1;
      } else if (absDy > absDx) {
        ball.velocity.y *= -1;
      } else {
        ball.velocity.x *= -1;
        ball.velocity.y *= -1;
      }

      if (!brickHit) {
        brickHit = true;
      }
      break;
    }
  }

  state.powerUps.forEach((powerUp) => {
    if (!powerUp.active) return;
    powerUp.position.x += powerUp.velocity.x * dt;
    powerUp.position.y += powerUp.velocity.y * dt;

    if (powerUp.position.y > config.canvasHeight) {
      powerUp.active = false;
      return;
    }

    if (
      rectsOverlap(
        powerUp.position.x - 12,
        powerUp.position.y - 12,
        24,
        24,
        paddle.position.x,
        paddle.position.y,
        paddle.width,
        paddle.height
      )
    ) {
      powerUp.active = false;
      applyPaddlePowerUp(state, now, powerUp);
    }
  });

  state.stats.score += scoreDelta;
  state.stats.bestScore = Math.max(state.stats.bestScore, state.stats.score);
  state.powerUps = state.powerUps.filter((powerUp) => powerUp.active);

  const levelComplete = state.bricks.every((brick) => !brick.active);

  return { scoreDelta, lostLife, levelComplete, brickHit, paddleBounce };
};
