import { BRICK_COLUMNS, BRICK_HEIGHT, BRICK_MARGIN, BRICK_ROWS } from './constants';
import type { Brick, GameConfig } from './types';

const brickId = (() => {
  let count = 0;
  return () => `brick-${count++}`;
})();

export const createLevel = (level: number, config: GameConfig): Brick[] => {
  const bricks: Brick[] = [];
  const totalMargin = (BRICK_COLUMNS + 1) * BRICK_MARGIN;
  const availableWidth = config.canvasWidth - totalMargin;
  const brickWidth = availableWidth / BRICK_COLUMNS;

  for (let row = 0; row < BRICK_ROWS; row += 1) {
    for (let col = 0; col < BRICK_COLUMNS; col += 1) {
      const toughnessThreshold = Math.max(0, level - 1);
      const tough = row < toughnessThreshold;
      bricks.push({
        id: brickId(),
        x: BRICK_MARGIN + col * (brickWidth + BRICK_MARGIN),
        y: 80 + row * (BRICK_HEIGHT + BRICK_MARGIN),
        width: brickWidth,
        height: BRICK_HEIGHT,
        hitsRemaining: tough ? 2 : 1,
        kind: tough ? 'tough' : 'basic',
        active: true
      });
    }
  }

  return bricks;
};

export const brickScore = (brick: Brick): number => {
  return brick.kind === 'tough' ? 200 : 100;
};
