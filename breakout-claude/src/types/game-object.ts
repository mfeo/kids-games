/**
 * 遊戲物體基類型接口
 * 所有遊戲物體（球、檔板、磚塊等）都應實現此接口
 */
export interface GameObject {
  // 物體的 x 座標
  x: number;
  // 物體的 y 座標
  y: number;
  // 物體的寬度
  width: number;
  // 物體的高度
  height: number;

  /**
   * 更新物體狀態
   * @param deltaTime 自上一幀以來的時間差（秒）
   */
  update(deltaTime: number): void;

  /**
   * 渲染物體
   * @param context Canvas 2D 繪製上下文
   */
  draw(context: CanvasRenderingContext2D): void;
}

/**
 * 物體碰撞盒接口
 * 用於碰撞檢測
 */
export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * 圓形碰撞盒接口
 * 用於球體與其他物體的碰撞檢測
 */
export interface CircleBoundingBox {
  x: number;
  y: number;
  radius: number;
}
