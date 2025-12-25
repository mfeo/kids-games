import type { GameObject, BoundingBox } from '../types/game-object';
import { PADDLE_WIDTH, PADDLE_HEIGHT, PADDLE_Y, CANVAS_WIDTH, COLORS, PADDLE_SPEED } from '../utils/constants';

/**
 * 檔板類 - 代表玩家控制的檔板
 * 負責檔板的位置、邊界限制和碰撞檢測
 */
export class Paddle implements GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  private _velocityX: number = 0; // 檔板的移動速度

  constructor() {
    this.x = (CANVAS_WIDTH - PADDLE_WIDTH) / 2; // 初始化為螢幕中心
    this.y = PADDLE_Y;
    this.width = PADDLE_WIDTH;
    this.height = PADDLE_HEIGHT;
  }

  /**
   * 更新檔板位置
   * @param deltaTime 時間差（秒）
   */
  update(deltaTime: number): void {
    // 根據速度更新位置
    this.x += this._velocityX * deltaTime;

    // 邊界限制
    if (this.x < 0) {
      this.x = 0;
    } else if (this.x + this.width > CANVAS_WIDTH) {
      this.x = CANVAS_WIDTH - this.width;
    }
  }

  /**
   * 繪製檔板
   * @param context Canvas 繪製上下文
   */
  draw(context: CanvasRenderingContext2D): void {
    context.fillStyle = COLORS.paddle;
    context.fillRect(this.x, this.y, this.width, this.height);

    // 繪製邊框
    context.strokeStyle = '#00AA00';
    context.lineWidth = 2;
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
   * 使用滑鼠位置更新檔板位置
   * @param mouseX 滑鼠 X 座標
   * @param canvasRect Canvas 元素的邊界信息
   */
  followMouse(mouseX: number, canvasRect: DOMRect): void {
    // 將滑鼠位置轉換為相對於 Canvas 的位置
    const relativeX = mouseX - canvasRect.left;

    // 將檔板中心對齐到滑鼠位置
    this.x = relativeX - this.width / 2;

    // 邊界限制
    if (this.x < 0) {
      this.x = 0;
    } else if (this.x + this.width > CANVAS_WIDTH) {
      this.x = CANVAS_WIDTH - this.width;
    }

    // 停止任何鍵盤驅動的移動
    this._velocityX = 0;
  }

  /**
   * 向左移動
   */
  moveLeft(): void {
    this._velocityX = -PADDLE_SPEED;
  }

  /**
   * 向右移動
   */
  moveRight(): void {
    this._velocityX = PADDLE_SPEED;
  }

  /**
   * 停止移動
   */
  stop(): void {
    this._velocityX = 0;
  }

  /**
   * 設定位置（用於重置或特定場景）
   * @param x 新的 X 位置
   */
  setPosition(x: number): void {
    this.x = x;
    if (this.x < 0) this.x = 0;
    if (this.x + this.width > CANVAS_WIDTH) this.x = CANVAS_WIDTH - this.width;
  }

  /**
   * 居中檔板
   */
  center(): void {
    this.x = (CANVAS_WIDTH - this.width) / 2;
    this._velocityX = 0;
  }

  /**
   * 獲取檔板中心 X 座標
   */
  getCenterX(): number {
    return this.x + this.width / 2;
  }

  /**
   * 判斷滑鼠位置是否在檔板上
   * @param mouseX 滑鼠 X 座標
   * @param mouseY 滑鼠 Y 座標
   */
  isMouseOver(mouseX: number, mouseY: number): boolean {
    return mouseX >= this.x && mouseX <= this.x + this.width && mouseY >= this.y && mouseY <= this.y + this.height;
  }
}
