import { INITIAL_LIVES, INITIAL_SCORE, BRICK_POINTS } from '../utils/constants';

/**
 * 計分管理器 - 管理遊戲的分數、生命值等統計數據
 */
export class ScoreManager {
  private score: number = INITIAL_SCORE;
  private lives: number = INITIAL_LIVES;
  private bricksDestroyed: number = 0;

  constructor() {
    this.reset();
  }

  /**
   * 增加分數
   * @param points 要增加的分數
   */
  addScore(points: number): void {
    this.score += points;
  }

  /**
   * 銷毀一個磚塊並增加分數
   */
  destroyBrick(): void {
    this.bricksDestroyed++;
    this.addScore(BRICK_POINTS);
  }

  /**
   * 失去一條生命
   * @returns 是否還有生命
   */
  loseLife(): boolean {
    this.lives--;
    return this.lives > 0;
  }

  /**
   * 獲取當前分數
   */
  getScore(): number {
    return this.score;
  }

  /**
   * 獲取剩餘生命
   */
  getLives(): number {
    return this.lives;
  }

  /**
   * 獲取已摧毀的磚塊數
   */
  getBricksDestroyed(): number {
    return this.bricksDestroyed;
  }

  /**
   * 設定分數（用於測試或特殊情景）
   * @param score 新的分數
   */
  setScore(score: number): void {
    this.score = score;
  }

  /**
   * 設定生命值（用於測試或特殊情景）
   * @param lives 新的生命值
   */
  setLives(lives: number): void {
    this.lives = lives;
  }

  /**
   * 重置統計數據
   */
  reset(): void {
    this.score = INITIAL_SCORE;
    this.lives = INITIAL_LIVES;
    this.bricksDestroyed = 0;
  }

  /**
   * 獲取遊戲統計數據物件
   */
  getStats() {
    return {
      score: this.score,
      lives: this.lives,
      bricksDestroyed: this.bricksDestroyed,
    };
  }
}
