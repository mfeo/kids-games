import { Game } from './game/game';
import { InputHandler } from './input/input-handler';

/**
 * 遊戲入口點
 */
class GameApp {
  private game: Game;
  private inputHandler: InputHandler;
  private isRunning: boolean = false;
  private animationFrameId: number | null = null;

  constructor() {
    const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
    if (!canvas) {
      throw new Error('找不到 gameCanvas 元素');
    }

    // 初始化遊戲和輸入系統
    this.game = new Game(canvas);
    this.inputHandler = new InputHandler(this.game, canvas);

    // 設定事件監聽
    this.setupUIListeners();

    // 開始遊戲迴圈
    this.start();
  }

  /**
   * 設定 UI 事件監聽
   */
  private setupUIListeners(): void {
    const scoreElement = document.getElementById('score');
    const livesElement = document.getElementById('lives');

    // 定期更新 UI 顯示
    setInterval(() => {
      const stats = this.game.getScoreManager().getStats();
      if (scoreElement) scoreElement.textContent = stats.score.toString();
      if (livesElement) livesElement.textContent = stats.lives.toString();
    }, 100);
  }

  /**
   * 啟動遊戲迴圈
   */
  private start(): void {
    this.isRunning = true;
    this.gameLoop();
  }

  /**
   * 遊戲主迴圈
   */
  private gameLoop = (): void => {
    if (!this.isRunning) return;

    // 更新輸入
    this.inputHandler.update();

    // 更新遊戲邏輯
    this.game.update();

    // 渲染遊戲
    this.game.render();

    // 持續調用遊戲迴圈
    this.animationFrameId = requestAnimationFrame(this.gameLoop);
  };

  /**
   * 停止遊戲
   */
  stop(): void {
    this.isRunning = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }
}

// 當 DOM 加載完成時啟動遊戲
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new GameApp();
  });
} else {
  new GameApp();
}
