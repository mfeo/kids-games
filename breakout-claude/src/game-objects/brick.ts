import type { GameObject, BoundingBox } from '../types/game-object';
import { BRICK_WIDTH, BRICK_HEIGHT, COLORS, BRICK_POINTS } from '../utils/constants';

/**
 * 磚塊類 - 代表遊戲中的單個磚塊
 * 磚塊可以被球擊中並摧毀
 */
export class Brick implements GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  isDestroyed: boolean = false;
  health: number = 1; // 磚塊的耐久度（可擴展以實現多層磚塊）
  points: number = BRICK_POINTS;
  color: string;

  constructor(x: number, y: number, color: string = '#FF0000') {
    this.x = x;
    this.y = y;
    this.width = BRICK_WIDTH;
    this.height = BRICK_HEIGHT;
    this.color = color;
  }

  /**
   * 更新磚塊狀態（通常無需更新）
   * @param deltaTime 時間差（秒）
   */
  update(deltaTime: number): void {
    // 磚塊不需要自主移動，因此此方法為空
  }

  /**
   * 繪製磚塊
   * @param context Canvas 繪製上下文
   */
  draw(context: CanvasRenderingContext2D): void {
    if (this.isDestroyed) return;

    // 根據耐久度調整顏色亮度（未來擴展功能）
    context.fillStyle = this.color;
    context.fillRect(this.x, this.y, this.width, this.height);

    // 繪製邊框
    context.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    context.lineWidth = 1;
    context.strokeRect(this.x, this.y, this.width, this.height);
  }

  /**
   * 獲取邊界框（用於碰撞檢測）
   */
  getBoundingBox(): BoundingBox {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }

  /**
   * 磚塊被擊中
   * @returns 是否摧毀（返回 true 表示磚塊已摧毀）
   */
  hit(): boolean {
    this.health--;
    if (this.health <= 0) {
      this.isDestroyed = true;
      return true;
    }
    return false;
  }

  /**
   * 重置磚塊狀態
   */
  reset(): void {
    this.health = 1;
    this.isDestroyed = false;
  }

  /**
   * 銷毀磚塊
   */
  destroy(): void {
    this.isDestroyed = true;
  }

  /**
   * 檢查磚塊是否還活著
   */
  isAlive(): boolean {
    return !this.isDestroyed && this.health > 0;
  }
}
