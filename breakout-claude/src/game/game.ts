import { GameState, type GameConfig } from '../types/game-state';
import { Ball } from '../game-objects/ball';
import { Paddle } from '../game-objects/paddle';
import { BrickGrid } from '../game-objects/brick-grid';
import { CollisionDetector } from '../physics/collision-detector';
import { ScoreManager } from './score-manager';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  BALL_START_X,
  BALL_START_Y,
  INITIAL_LIVES,
  INITIAL_SCORE,
  TARGET_FPS,
} from '../utils/constants';

/**
 * 主遊戲類 - 管理遊戲邏輯、狀態和各個子系統
 */
export class Game {
  private canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private state: GameState = GameState.READY;
  private ball: Ball;
  private paddle: Paddle;
  private brickGrid: BrickGrid;
  private scoreManager: ScoreManager;
  private lastUpdateTime: number = 0;
  private config: GameConfig;

  constructor(canvasElement: HTMLCanvasElement) {
    this.canvas = canvasElement;
    this.canvas.width = CANVAS_WIDTH;
    this.canvas.height = CANVAS_HEIGHT;

    const ctx = this.canvas.getContext('2d');
    if (!ctx) {
      throw new Error('無法獲取 Canvas 2D 上下文');
    }
    this.context = ctx;

    // 遊戲配置
    this.config = {
      canvasWidth: CANVAS_WIDTH,
      canvasHeight: CANVAS_HEIGHT,
      initialLives: INITIAL_LIVES,
      initialScore: INITIAL_SCORE,
      targetFps: TARGET_FPS,
    };

    // 初始化遊戲物體
    this.ball = new Ball(BALL_START_X, BALL_START_Y);
    this.paddle = new Paddle();
    this.brickGrid = new BrickGrid();
    this.scoreManager = new ScoreManager();

    // 設定初始時間
    this.lastUpdateTime = Date.now();
  }

  /**
   * 獲取當前遊戲狀態
   */
  getState(): GameState {
    return this.state;
  }

  /**
   * 獲取遊戲配置
   */
  getConfig(): GameConfig {
    return this.config;
  }

  /**
   * 獲取計分管理器
   */
  getScoreManager(): ScoreManager {
    return this.scoreManager;
  }

  /**
   * 獲取球
   */
  getBall(): Ball {
    return this.ball;
  }

  /**
   * 獲取檔板
   */
  getPaddle(): Paddle {
    return this.paddle;
  }

  /**
   * 獲取磚塊網格
   */
  getBrickGrid(): BrickGrid {
    return this.brickGrid;
  }

  /**
   * 開始遊戲
   */
  start(): void {
    if (this.state === GameState.READY) {
      this.state = GameState.PLAYING;
    }
  }

  /**
   * 暫停遊戲
   */
  pause(): void {
    if (this.state === GameState.PLAYING) {
      this.state = GameState.PAUSED;
    }
  }

  /**
   * 繼續遊戲
   */
  resume(): void {
    if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
    }
  }

  /**
   * 結束遊戲
   */
  gameOver(): void {
    this.state = GameState.GAME_OVER;
  }

  /**
   * 重置遊戲
   */
  reset(): void {
    this.state = GameState.READY;
    this.ball.reset(BALL_START_X, BALL_START_Y);
    this.paddle.center();
    this.brickGrid.reset();
    this.scoreManager.reset();
  }

  /**
   * 更新遊戲邏輯
   */
  update(): void {
    if (this.state !== GameState.PLAYING) {
      return;
    }

    // 計算 delta time
    const currentTime = Date.now();
    const deltaTime = Math.min((currentTime - this.lastUpdateTime) / 1000, 0.016); // 最多 16ms
    this.lastUpdateTime = currentTime;

    // 更新遊戲物體
    this.ball.update(deltaTime);
    this.paddle.update(deltaTime);
    this.brickGrid.update(deltaTime);

    // 碰撞檢測
    this.handleCollisions();

    // 檢查勝利條件
    if (this.brickGrid.isAllBricksDestroyed()) {
      this.state = GameState.GAME_OVER;
      // TODO: 切換到下一關或顯示勝利訊息
    }
  }

  /**
   * 處理所有碰撞
   */
  private handleCollisions(): void {
    const ballBounds = this.ball.getBoundingCircle();
    const paddleBounds = this.paddle.getBoundingBox();

    // 1. 球與邊界碰撞
    this.handleBoundaryCollision();

    // 2. 球與檔板碰撞
    if (CollisionDetector.circleAABBCollision(ballBounds, paddleBounds).collided) {
      this.handleBallPaddleCollision();
    }

    // 3. 球與磚塊碰撞
    this.handleBallBrickCollisions();
  }

  /**
   * 處理球與邊界碰撞
   */
  private handleBoundaryCollision(): void {
    const ballBounds = this.ball.getBoundingCircle();
    const boundary = CollisionDetector.circleBoundaryCollision(
      ballBounds,
      CANVAS_WIDTH,
      CANVAS_HEIGHT
    );

    if (boundary.collided) {
      if (boundary.side === 'left' || boundary.side === 'right') {
        // 左右邊界反轉水平速度
        this.ball.reverseVelocityX();
      } else if (boundary.side === 'top') {
        // 頂部邊界反轉垂直速度
        this.ball.reverseVelocityY();
      } else if (boundary.side === 'bottom') {
        // 底部邊界 - 失去生命
        this.handleBallOutOfBounds();
      }
    }
  }

  /**
   * 處理球落出螢幕
   */
  private handleBallOutOfBounds(): void {
    const hasLives = this.scoreManager.loseLife();

    if (hasLives) {
      // 重置球的位置
      this.ball.reset(BALL_START_X, BALL_START_Y);
      this.state = GameState.READY;
    } else {
      // 遊戲結束
      this.gameOver();
    }
  }

  /**
   * 處理球與檔板碰撞
   */
  private handleBallPaddleCollision(): void {
    const ballBounds = this.ball.getBoundingCircle();
    const paddleBounds = this.paddle.getBoundingBox();

    // 獲取碰撞面
    const collisionSide = CollisionDetector.getCollisionSide(ballBounds, paddleBounds);

    if (collisionSide === 'top' || collisionSide === 'bottom') {
      // 垂直碰撞
      this.ball.reverseVelocityY();

      // 根據球在檔板上的位置調整水平速度（增加遊戲樂趣）
      const paddle = this.paddle;
      const ballCenterX = ballBounds.x;
      const paddleCenterX = paddle.getCenterX();
      const distanceFromCenter = (ballCenterX - paddleCenterX) / (paddle.width / 2);

      // 在檔板邊邊擊中球時增加水平速度
      const horizontalBoost = distanceFromCenter * 150;
      const currentVelocity = this.ball.getVelocity();
      this.ball.setVelocity(currentVelocity.x + horizontalBoost * 0.3, currentVelocity.y);
    } else if (collisionSide === 'left' || collisionSide === 'right') {
      // 水平碰撞
      this.ball.reverseVelocityX();
    }
  }

  /**
   * 處理球與磚塊碰撞
   */
  private handleBallBrickCollisions(): void {
    const ballBounds = this.ball.getBoundingCircle();
    const bricks = this.brickGrid.getAllBricks();

    for (const brick of bricks) {
      if (brick.isDestroyed) continue;

      const brickBounds = brick.getBoundingBox();
      const collision = CollisionDetector.circleAABBCollision(ballBounds, brickBounds);

      if (collision.collided) {
        // 磚塊被擊中
        const destroyed = this.brickGrid.hitBrick(brick);

        if (destroyed) {
          this.scoreManager.destroyBrick();
        }

        // 反轉球的速度
        const collisionSide = CollisionDetector.getCollisionSide(ballBounds, brickBounds);

        if (collisionSide === 'left' || collisionSide === 'right') {
          this.ball.reverseVelocityX();
        } else {
          this.ball.reverseVelocityY();
        }

        // 只處理一個碰撞（避免多次碰撞）
        break;
      }
    }
  }

  /**
   * 繪製遊戲
   */
  render(): void {
    // 清除畫布
    this.context.fillStyle = '#000000';
    this.context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 繪製遊戲物體
    this.paddle.draw(this.context);
    this.ball.draw(this.context);
    this.brickGrid.draw(this.context);

    // 繪製 UI
    this.renderUI();
  }

  /**
   * 繪製 UI 元素
   */
  private renderUI(): void {
    const stats = this.scoreManager.getStats();

    // 繪製分數
    this.context.fillStyle = '#FFFFFF';
    this.context.font = '18px Arial';
    this.context.fillText(`分數: ${stats.score}`, 20, 30);
    this.context.fillText(`生命: ${stats.lives}`, CANVAS_WIDTH - 150, 30);

    // 根據遊戲狀態繪製訊息
    this.context.font = 'bold 32px Arial';
    this.context.textAlign = 'center';

    if (this.state === GameState.READY) {
      this.context.fillStyle = 'rgba(0, 0, 0, 0.5)';
      this.context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      this.context.fillStyle = '#FFFFFF';
      this.context.fillText('按 SPACE 開始遊戲', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    } else if (this.state === GameState.PAUSED) {
      this.context.fillStyle = 'rgba(0, 0, 0, 0.5)';
      this.context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      this.context.fillStyle = '#FFFF00';
      this.context.fillText('已暫停', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
    } else if (this.state === GameState.GAME_OVER) {
      this.context.fillStyle = 'rgba(0, 0, 0, 0.7)';
      this.context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      this.context.fillStyle = '#FF0000';
      this.context.fillText('遊戲結束', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50);
      this.context.font = 'bold 24px Arial';
      this.context.fillStyle = '#FFFFFF';
      this.context.fillText(`最終分數: ${stats.score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);
    }

    this.context.textAlign = 'left';
  }
}
