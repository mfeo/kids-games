import type { GameObject, CircleBoundingBox } from '../types/game-object';
import type { Vector2D } from '../types/vector';
import { Vector } from '../physics/vector2d';
import { BALL_RADIUS, BALL_SPEED, CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from '../utils/constants';

/**
 * 球體類 - 代表遊戲中的球
 * 負責球的位置、速度、碰撞檢測邊界等
 */
export class Ball implements GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  velocity: Vector;
  isActive: boolean = true;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.radius = BALL_RADIUS;
    this.width = BALL_RADIUS * 2;
    this.height = BALL_RADIUS * 2;

    // 初始速度 - 45 度角向上和向右
    const angle = (Math.PI / 4) * -1; // -45 度（向上）
    this.velocity = new Vector(Math.cos(angle) * BALL_SPEED, Math.sin(angle) * BALL_SPEED);
  }

  /**
   * 更新球的位置
   * @param deltaTime 時間差（秒）
   */
  update(deltaTime: number): void {
    // 更新位置 = 當前位置 + 速度 * 時間
    this.x += this.velocity.x * deltaTime;
    this.y += this.velocity.y * deltaTime;
  }

  /**
   * 繪製球
   * @param context Canvas 繪製上下文
   */
  draw(context: CanvasRenderingContext2D): void {
    context.fillStyle = COLORS.ball;
    context.beginPath();
    context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    context.fill();
  }

  /**
   * 獲取圓形邊界框（用於碰撞檢測）
   */
  getBoundingCircle(): CircleBoundingBox {
    return {
      x: this.x,
      y: this.y,
      radius: this.radius,
    };
  }

  /**
   * 反轉水平速度
   */
  reverseVelocityX(): void {
    this.velocity.x = -this.velocity.x;
  }

  /**
   * 反轉垂直速度
   */
  reverseVelocityY(): void {
    this.velocity.y = -this.velocity.y;
  }

  /**
   * 設定速度
   * @param vx X 方向速度
   * @param vy Y 方向速度
   */
  setVelocity(vx: number, vy: number): void {
    this.velocity.set(vx, vy);
  }

  /**
   * 設定速度（以向量形式）
   * @param velocity 速度向量
   */
  setVelocityVector(velocity: Vector2D): void {
    this.velocity.set(velocity.x, velocity.y);
  }

  /**
   * 獲取速度向量
   */
  getVelocity(): Vector2D {
    return this.velocity.toObject();
  }

  /**
   * 重置球到初始位置
   * @param x 新的 X 位置
   * @param y 新的 Y 位置
   */
  reset(x: number, y: number): void {
    this.x = x;
    this.y = y;
    // 重置速度為 45 度角向上
    const angle = (Math.PI / 4) * -1;
    this.velocity.set(Math.cos(angle) * BALL_SPEED, Math.sin(angle) * BALL_SPEED);
    this.isActive = true;
  }

  /**
   * 檢查球是否落出螢幕底部
   */
  isOutOfBounds(): boolean {
    return this.y > CANVAS_HEIGHT;
  }

  /**
   * 獲取球的速率（速度的大小）
   */
  getSpeed(): number {
    return this.velocity.length();
  }

  /**
   * 增加速度（乘以倍數）
   * @param factor 倍數（例如 1.05 增加 5%）
   */
  increaseSpeed(factor: number): void {
    this.velocity.scale(factor);
  }
}
