/**
 * 遊戲狀態枚舉
 * 定義遊戲可能處於的所有狀態
 */
export enum GameState {
  // 遊戲準備中，等待玩家開始
  READY = 'READY',
  // 遊戲運行中
  PLAYING = 'PLAYING',
  // 遊戲暫停
  PAUSED = 'PAUSED',
  // 遊戲結束
  GAME_OVER = 'GAME_OVER',
}

/**
 * 遊戲統計數據接口
 */
export interface GameStats {
  score: number;
  lives: number;
  bricksDestroyed: number;
  totalBricks: number;
}

/**
 * 遊戲配置接口
 */
export interface GameConfig {
  // Canvas 寬度（像素）
  canvasWidth: number;
  // Canvas 高度（像素）
  canvasHeight: number;
  // 初始生命值
  initialLives: number;
  // 初始分數
  initialScore: number;
  // 目標 FPS
  targetFps: number;
}
