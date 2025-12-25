import { Brick } from './brick';
import {
  BRICK_WIDTH,
  BRICK_HEIGHT,
  BRICK_PADDING,
  BRICK_TOP_OFFSET,
  BRICK_ROWS,
  BRICK_COLS,
  CANVAS_WIDTH,
  COLORS,
} from '../utils/constants';

/**
 * 磚塊網格管理器 - 管理所有磚塊的建立、更新和渲染
 */
export class BrickGrid {
  private bricks: Brick[] = [];
  private totalBricks: number = 0;
  private destroyedCount: number = 0;

  constructor() {
    this.initialize();
  }

  /**
   * 初始化磚塊網格
   */
  private initialize(): void {
    this.bricks = [];
    this.destroyedCount = 0;

    // 計算磚塊的起始位置
    const totalWidth = BRICK_COLS * (BRICK_WIDTH + BRICK_PADDING) - BRICK_PADDING;
    const startX = (CANVAS_WIDTH - totalWidth) / 2;

    // 根據顏色配置創建磚塊網格
    for (let row = 0; row < BRICK_ROWS; row++) {
      for (let col = 0; col < BRICK_COLS; col++) {
        const x = startX + col * (BRICK_WIDTH + BRICK_PADDING);
        const y = BRICK_TOP_OFFSET + row * (BRICK_HEIGHT + BRICK_PADDING);
        // 選擇顏色
        const colorIndex = row % COLORS.brick.length;
        const brick = new Brick(x, y, COLORS.brick[colorIndex]);
        this.bricks.push(brick);
      }
    }

    this.totalBricks = this.bricks.length;
  }

  /**
   * 更新所有磚塊
   * @param deltaTime 時間差（秒）
   */
  update(deltaTime: number): void {
    for (const brick of this.bricks) {
      if (!brick.isDestroyed) {
        brick.update(deltaTime);
      }
    }
  }

  /**
   * 繪製所有磚塊
   * @param context Canvas 繪製上下文
   */
  draw(context: CanvasRenderingContext2D): void {
    for (const brick of this.bricks) {
      brick.draw(context);
    }
  }

  /**
   * 獲取所有活著的磚塊
   */
  getAliveBricks(): Brick[] {
    return this.bricks.filter((brick) => brick.isAlive());
  }

  /**
   * 獲取所有磚塊
   */
  getAllBricks(): Brick[] {
    return this.bricks;
  }

  /**
   * 當磚塊被擊中
   * @param brick 被擊中的磚塊
   * @returns 磚塊是否被摧毀
   */
  hitBrick(brick: Brick): boolean {
    const destroyed = brick.hit();
    if (destroyed) {
      this.destroyedCount++;
    }
    return destroyed;
  }

  /**
   * 檢查所有磚塊是否都被摧毀
   */
  isAllBricksDestroyed(): boolean {
    return this.destroyedCount === this.totalBricks;
  }

  /**
   * 獲取剩餘磚塊數量
   */
  getRemainingBricks(): number {
    return this.totalBricks - this.destroyedCount;
  }

  /**
   * 獲取已摧毀的磚塊數量
   */
  getDestroyedCount(): number {
    return this.destroyedCount;
  }

  /**
   * 重置磚塊網格（開始新遊戲或新關卡）
   */
  reset(): void {
    this.initialize();
  }
}
