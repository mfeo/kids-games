import type { Localization } from '../localization';
import type { GameState } from './types';

export const renderGame = (
  context: CanvasRenderingContext2D,
  state: GameState,
  localization: Localization
) => {
  const { canvas } = context;
  context.fillStyle = '#0f172a';
  context.fillRect(0, 0, canvas.width, canvas.height);

  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, '#1e293b');
  gradient.addColorStop(1, '#020617');
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.fillStyle = '#e2e8f0';
  context.font = '18px "Noto Sans TC", sans-serif';
  context.fillText(`${localization.get('score')}: ${state.stats.score}`, 24, 32);
  context.fillText(`${localization.get('lives')}: ${state.stats.lives}`, 24, 56);
  context.fillText(`${localization.get('level')}: ${state.stats.level}`, canvas.width - 140, 32);

  state.bricks.forEach((brick) => {
    if (!brick.active) return;
    const now = state.lastTime;
    const flashActive = typeof brick.flashUntil === 'number' && brick.flashUntil > now;
    const baseColor = brick.kind === 'tough' ? '#f97316' : '#38bdf8';
    context.fillStyle = flashActive ? '#fbbf24' : baseColor;
    context.fillRect(brick.x, brick.y, brick.width, brick.height);
    context.fillStyle = 'rgba(15, 23, 42, 0.2)';
    context.fillRect(brick.x, brick.y, brick.width, 6);
  });

  context.fillStyle = '#facc15';
  context.fillRect(
    state.paddle.position.x,
    state.paddle.position.y,
    state.paddle.width,
    state.paddle.height
  );

  context.beginPath();
  context.arc(state.ball.position.x, state.ball.position.y, state.ball.radius, 0, Math.PI * 2);
  context.closePath();
  context.fillStyle = '#f8fafc';
  context.fill();

  state.powerUps.forEach((powerUp) => {
    if (!powerUp.active) return;
    context.beginPath();
    context.arc(powerUp.position.x, powerUp.position.y, 12, 0, Math.PI * 2);
    context.closePath();
    context.fillStyle = '#14b8a6';
    context.fill();
    context.fillStyle = '#0f172a';
    context.font = '12px "Noto Sans TC", sans-serif';
    context.fillText('W', powerUp.position.x - 5, powerUp.position.y + 4);
  });
};
