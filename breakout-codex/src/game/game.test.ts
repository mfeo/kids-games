import { describe, expect, it, beforeEach, afterEach } from 'vitest';

import { createGameState, prepareNextLevel } from './state';
import { updatePhysics } from './physics';
import { createLevel } from './level';

const originalRandom = Math.random;

describe('打磚塊物理行為', () => {
  beforeEach(() => {
    Math.random = () => 0; // 避免測試期間出現隨機掉落
  });

  afterEach(() => {
    Math.random = originalRandom;
  });

  it('球體擊中磚塊後會反彈並計分', () => {
    const state = createGameState();
    state.phase = 'running';
    const brick = state.bricks[0]!;
    brick.hitsRemaining = 1;
    brick.kind = 'basic';
    brick.active = true;

    state.ball.launchPending = false;
    state.ball.position.x = brick.x + brick.width / 2;
    state.ball.position.y = brick.y - state.ball.radius - 1;
    state.ball.velocity = { x: 0, y: 220 };

    const result = updatePhysics(state, 0.016, performance.now());

    expect(result.brickHit).toBe(true);
    expect(brick.active).toBe(false);
    expect(state.stats.score).toBeGreaterThan(0);
    expect(state.ball.velocity.y).toBeLessThan(0);
  });

  it('升關後會提高球速並重設關卡', () => {
    const state = createGameState();
    const initialSpeed = state.ball.speed;
    const initialLevel = state.stats.level;

    prepareNextLevel(state);

    expect(state.stats.level).toBe(initialLevel + 1);
    expect(state.ball.speed).toBeGreaterThan(initialSpeed);
    expect(state.bricks.filter((brick) => brick.active).length).toBeGreaterThan(0);
  });
});

describe('關卡難度', () => {
  it('較高關卡會出現更硬的磚塊', () => {
    const levelOne = createLevel(1, createGameState().config);
    const levelThree = createLevel(3, createGameState().config);

    const toughCountLevelOne = levelOne.filter((brick) => brick.kind === 'tough').length;
    const toughCountLevelThree = levelThree.filter((brick) => brick.kind === 'tough').length;

    expect(toughCountLevelThree).toBeGreaterThan(toughCountLevelOne);
  });
});
