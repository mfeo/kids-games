/**
 * 二維向量接口
 * 用於表示速度、位置偏移等
 */
export interface Vector2D {
  x: number;
  y: number;
}

/**
 * 碰撞結果接口
 * 描述兩個物體碰撞的詳細信息
 */
export interface CollisionResult {
  // 是否發生碰撞
  collided: boolean;
  // 碰撞的法線向量（碰撞表面的垂直方向）
  normal: Vector2D;
  // 碰撞的深度（物體重疊的距離）
  depth: number;
  // 碰撞發生的點
  contactPoint: Vector2D;
}
