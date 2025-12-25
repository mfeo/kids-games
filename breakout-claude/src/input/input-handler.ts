import type { Game } from '../game/game';
import { Paddle } from '../game-objects/paddle';

/**
 * 輸入處理器 - 管理鍵盤和滑鼠事件
 */
export class InputHandler {
  private game: Game;
  private paddle: Paddle;
  private canvas: HTMLCanvasElement;
  private keysPressed: Map<string, boolean> = new Map();
  private mouseX: number = 0;
  private mouseY: number = 0;
  private canvasRect: DOMRect;

  constructor(game: Game, canvas: HTMLCanvasElement) {
    this.game = game;
    this.paddle = game.getPaddle();
    this.canvas = canvas;
    this.canvasRect = canvas.getBoundingClientRect();

    this.setupEventListeners();
  }

  /**
   * 設定事件監聽器
   */
  private setupEventListeners(): void {
    // 鍵盤事件
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    document.addEventListener('keyup', (e) => this.handleKeyUp(e));

    // 滑鼠事件
    this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.addEventListener('mouseleave', () => this.handleMouseLeave());

    // 觸摸事件（未來功能）
    // 視窗尺寸變更時更新 Canvas 位置
    window.addEventListener('resize', () => {
      this.updateCanvasRect();
    });
  }

  /**
   * 處理鍵盤按下
   */
  private handleKeyDown(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    this.keysPressed.set(key, true);

    // 特殊按鍵處理
    if (key === ' ') {
      // 空格 - 開始遊戲或暫停
      event.preventDefault();
      if (this.game.getState().toString() === 'READY') {
        this.game.start();
      } else if (this.game.getState().toString() === 'PLAYING') {
        this.game.pause();
      }
    } else if (key === 'p') {
      // P 鍵 - 暫停/繼續
      event.preventDefault();
      if (this.game.getState().toString() === 'PLAYING') {
        this.game.pause();
      } else if (this.game.getState().toString() === 'PAUSED') {
        this.game.resume();
      }
    } else if (key === 'r') {
      // R 鍵 - 重置遊戲
      event.preventDefault();
      this.game.reset();
    }
  }

  /**
   * 處理鍵盤釋放
   */
  private handleKeyUp(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    this.keysPressed.delete(key);
  }

  /**
   * 處理滑鼠移動
   */
  private handleMouseMove(event: MouseEvent): void {
    this.mouseX = event.clientX;
    this.mouseY = event.clientY;

    // 只有當沒有鍵盤輸入時，才使用滑鼠控制
    const leftPressed = this.keysPressed.get('arrowleft') || this.keysPressed.get('a');
    const rightPressed = this.keysPressed.get('arrowright') || this.keysPressed.get('d');

    if (!leftPressed && !rightPressed && this.isMouseOverCanvas()) {
      // 跟隨滑鼠移動檔板（只在沒有鍵盤輸入時）
      this.paddle.followMouse(this.mouseX, this.canvasRect);
    }
  }

  /**
   * 處理滑鼠離開 Canvas
   */
  private handleMouseLeave(): void {
    // 滑鼠離開 Canvas 時停止檔板
    this.paddle.stop();
  }

  /**
   * 更新 Canvas 邊界信息
   */
  private updateCanvasRect(): void {
    this.canvasRect = this.canvas.getBoundingClientRect();
  }

  /**
   * 更新輸入狀態
   * 根據當前按鍵狀態更新檔板位置
   */
  update(): void {
    // 檢查方向鍵
    const leftPressed = this.keysPressed.get('arrowleft') || this.keysPressed.get('a');
    const rightPressed = this.keysPressed.get('arrowright') || this.keysPressed.get('d');

    // 如果有鍵盤輸入，優先使用鍵盤控制
    if (leftPressed || rightPressed) {
      if (leftPressed && !rightPressed) {
        this.paddle.moveLeft();
      } else if (rightPressed && !leftPressed) {
        this.paddle.moveRight();
      } else {
        // 兩個鍵同時按 - 停止檔板
        this.paddle.stop();
      }
    } else {
      // 沒有鍵盤輸入 - 停止檔板
      // 滑鼠控制會在 handleMouseMove 中單獨處理
      this.paddle.stop();
    }
  }

  /**
   * 檢查滑鼠是否在 Canvas 上
   */
  private isMouseOverCanvas(): boolean {
    return (
      this.mouseX >= this.canvasRect.left &&
      this.mouseX <= this.canvasRect.right &&
      this.mouseY >= this.canvasRect.top &&
      this.mouseY <= this.canvasRect.bottom
    );
  }

  /**
   * 獲取按鍵狀態
   */
  isKeyPressed(key: string): boolean {
    return this.keysPressed.get(key.toLowerCase()) ?? false;
  }

  /**
   * 清除所有按鍵狀態
   */
  clearKeys(): void {
    this.keysPressed.clear();
  }

  /**
   * 移除事件監聽器（清理）
   */
  destroy(): void {
    document.removeEventListener('keydown', (e) => this.handleKeyDown(e));
    document.removeEventListener('keyup', (e) => this.handleKeyUp(e));
    this.canvas.removeEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.removeEventListener('mouseleave', () => this.handleMouseLeave());
  }
}
