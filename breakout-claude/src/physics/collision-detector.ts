import type { BoundingBox, CircleBoundingBox } from '../types/game-object';
import type { CollisionResult } from '../types/vector';
import { Vector, VectorUtils } from './vector2d';

/**
 * 碰撞檢測器
 * 提供 AABB（軸對齐邊界框）和圓形碰撞檢測
 */
export class CollisionDetector {
  /**
   * 檢測兩個 AABB（矩形）是否碰撞
   * @param box1 第一個邊界框
   * @param box2 第二個邊界框
   * @returns 是否碰撞
   */
  static aabbCollision(box1: BoundingBox, box2: BoundingBox): boolean {
    return (
      box1.x < box2.x + box2.width &&
      box1.x + box1.width > box2.x &&
      box1.y < box2.y + box2.height &&
      box1.y + box1.height > box2.y
    );
  }

  /**
   * 檢測圓形與 AABB 的碰撞（球與矩形）
   * @param circle 圓形邊界
   * @param box 矩形邊界
   * @returns 碰撞結果
   */
  static circleAABBCollision(circle: CircleBoundingBox, box: BoundingBox): CollisionResult {
    // 計算圓心到矩形的最近點
    const closestX = Math.max(box.x, Math.min(circle.x, box.x + box.width));
    const closestY = Math.max(box.y, Math.min(circle.y, box.y + box.height));

    // 計算距離
    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    const collided = distance < circle.radius;

    let normal = new Vector(0, 1); // 預設法線向下
    let depth = circle.radius - distance;
    const contactPoint = new Vector(closestX, closestY);

    if (collided && distance > 0) {
      // 計算碰撞的法線向量
      normal = new Vector(dx / distance, dy / distance);
    }

    return { collided, normal: normal.toObject(), depth, contactPoint: contactPoint.toObject() };
  }

  /**
   * 檢測圓形與邊界的碰撞
   * @param circle 圓形邊界
   * @param canvasWidth Canvas 寬度
   * @param canvasHeight Canvas 高度
   * @returns 碰撞結果（包含碰撞邊界的信息）
   */
  static circleBoundaryCollision(
    circle: CircleBoundingBox,
    canvasWidth: number,
    canvasHeight: number
  ): { collided: boolean; side: 'left' | 'right' | 'top' | 'bottom' | null } {
    const result = { collided: false, side: null as 'left' | 'right' | 'top' | 'bottom' | null };

    // 檢測左邊界
    if (circle.x - circle.radius <= 0) {
      result.collided = true;
      result.side = 'left';
    }
    // 檢測右邊界
    else if (circle.x + circle.radius >= canvasWidth) {
      result.collided = true;
      result.side = 'right';
    }
    // 檢測頂部邊界
    if (circle.y - circle.radius <= 0) {
      result.collided = true;
      result.side = 'top';
    }
    // 檢測底部邊界（檢測掉出螢幕）
    if (circle.y + circle.radius >= canvasHeight) {
      result.collided = true;
      result.side = 'bottom';
    }

    return result;
  }

  /**
   * 計算球體與矩形碰撞面（用於確定碰撞方向）
   * @param circle 圓形
   * @param box 矩形
   * @returns 碰撞面：'top'|'bottom'|'left'|'right'
   */
  static getCollisionSide(
    circle: CircleBoundingBox,
    box: BoundingBox
  ): 'top' | 'bottom' | 'left' | 'right' | null {
    // 圓心相對於矩形的位置
    const closestX = Math.max(box.x, Math.min(circle.x, box.x + box.width));
    const closestY = Math.max(box.y, Math.min(circle.y, box.y + box.height));

    const dx = circle.x - closestX;
    const dy = circle.y - closestY;

    // 用絕對值判斷最可能的碰撞邊
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (absDx > absDy) {
      // 水平碰撞
      return dx > 0 ? 'right' : 'left';
    } else {
      // 垂直碰撞
      return dy > 0 ? 'bottom' : 'top';
    }
  }

  /**
   * 檢測兩個圓形是否碰撞
   * @param circle1 第一個圓形
   * @param circle2 第二個圓形
   * @returns 是否碰撞
   */
  static circleCircleCollision(circle1: CircleBoundingBox, circle2: CircleBoundingBox): boolean {
    const dx = circle2.x - circle1.x;
    const dy = circle2.y - circle1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < circle1.radius + circle2.radius;
  }
}
