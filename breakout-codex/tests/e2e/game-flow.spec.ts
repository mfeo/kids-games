import { test, expect } from '@playwright/test';

const selectors = {
  overlay: '[data-testid="overlay"]',
  startButton: 'text=開始遊戲',
  pauseButton: 'button:has-text("暫停"), button:has-text("繼續")'
};

test.describe('打磚塊流程', () => {
  test('可以從選單開始遊戲並暫停', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator(selectors.overlay)).toBeVisible();
    await page.click(selectors.startButton);
    await expect(page.locator(selectors.overlay)).toBeHidden();

    await page.click(selectors.pauseButton);
    await expect(page.locator(selectors.overlay)).toBeVisible();
    await expect(page.locator(selectors.overlay)).toContainText('暫停');
  });

  test('破關時顯示下一關提示', async ({ page }) => {
    await page.goto('/');
    await page.click(selectors.startButton);

    await page.evaluate(() => {
      const controller = window.__BREAKOUT__;
      if (!controller) {
        throw new Error('controller not available');
      }
      const state = controller.getState();
      state.bricks.forEach((brick, index) => {
        brick.active = index === 0;
        brick.hitsRemaining = 1;
      });
      const target = state.bricks[0]!;
      state.ball.launchPending = false;
      state.ball.position.x = target.x + target.width / 2;
      state.ball.position.y = target.y - state.ball.radius - 2;
      state.ball.velocity.x = 0;
      state.ball.velocity.y = 280;
    });

    await expect(page.locator(selectors.overlay)).toContainText('下一關', {
      timeout: 4000
    });
  });

  test('失去所有生命後顯示遊戲結束', async ({ page }) => {
    await page.goto('/');
    await page.click(selectors.startButton);

    await page.evaluate(() => {
      const controller = window.__BREAKOUT__;
      if (!controller) {
        throw new Error('controller not available');
      }
      const state = controller.getState();
      state.stats.lives = 1;
      state.ball.launchPending = false;
      state.ball.position.x = state.config.canvasWidth / 2;
      state.ball.position.y = state.config.canvasHeight - state.ball.radius - 1;
      state.ball.velocity.x = 0;
      state.ball.velocity.y = 320;
    });

    await expect(page.locator(selectors.overlay)).toContainText('遊戲結束', {
      timeout: 4000
    });
  });
});
