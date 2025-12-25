import { createAudioController } from './audio';
import { renderGame } from './render';
import { updatePhysics } from './physics';
import { createGameState, resetForNewGame, prepareNextLevel } from './state';
import type {
  GamePhase,
  GameState
} from './types';
import type { Localization } from '../localization';
import { LEVEL_COMPLETE_DISPLAY_MS } from './constants';

export interface GameCallbacks {
  onPhaseChange?: (phase: GamePhase) => void;
  onLivesChange?: (lives: number) => void;
  onLevelComplete?: (level: number) => void;
}

export interface GameController {
  getState: () => GameState;
  start: () => void;
  pause: () => void;
  resume: () => void;
  restart: () => void;
  toggleMute: () => boolean;
  requestLaunch: () => void;
  handlePointerMove: (x: number) => void;
  dispose: () => void;
}

const LAUNCH_DELAY_MS = 2000;

export const createGame = (
  canvas: HTMLCanvasElement,
  localization: Localization,
  callbacks: GameCallbacks = {}
): GameController => {
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('無法建立繪圖環境');
  }

  let frameId = 0;
  const state = createGameState();
  const audio = createAudioController();
  const input = { left: false, right: false };
  let levelBannerTimeout: number | undefined;

  canvas.width = state.config.canvasWidth;
  canvas.height = state.config.canvasHeight;

  const setPhase = (phase: GamePhase) => {
    if (state.phase === phase) return;
    state.phase = phase;
    callbacks.onPhaseChange?.(phase);
  };

  const updatePaddle = (dt: number) => {
    if (state.phase !== 'running') return;
    const direction = input.left && !input.right ? -1 : input.right && !input.left ? 1 : 0;
    if (direction === 0) return;
    state.paddle.position.x += state.paddle.speed * direction * dt;
    state.paddle.position.x = Math.max(
      0,
      Math.min(state.paddle.position.x, state.config.canvasWidth - state.paddle.width)
    );
  };

  const requestLevelBannerClear = () => {
    if (levelBannerTimeout) {
      clearTimeout(levelBannerTimeout);
    }
    levelBannerTimeout = window.setTimeout(() => {
      if (state.phase === 'levelComplete') {
        setPhase('running');
        state.ball.lastLaunchTime = performance.now();
        state.lastTime = performance.now();
      }
    }, LEVEL_COMPLETE_DISPLAY_MS);
  };

  const loop = (time: number) => {
    const delta = Math.min((time - state.lastTime) / 1000, 0.035);
    state.lastTime = time;

    if (state.phase === 'running') {
      updatePaddle(delta);
      const { lostLife, levelComplete, brickHit, paddleBounce } = updatePhysics(
        state,
        delta,
        time
      );

      if (brickHit) audio.playBrick();
      if (paddleBounce) audio.playBounce();

      const launchReady = time - state.ball.lastLaunchTime >= LAUNCH_DELAY_MS;
      if (state.ball.launchPending && launchReady) {
        state.ball.launchPending = false;
        state.ball.velocity = {
          x: (Math.random() - 0.5) * state.ball.speed,
          y: -state.ball.speed
        };
        audio.playBounce();
      }

      if (lostLife) {
        callbacks.onLivesChange?.(state.stats.lives);
        state.ball.lastLaunchTime = time;
        if (state.stats.lives <= 0) {
          setPhase('gameOver');
          state.stats.bestScore = Math.max(state.stats.bestScore, state.stats.score);
        } else {
          setPhase('running');
        }
      }

      if (levelComplete) {
        prepareNextLevel(state);
        setPhase('levelComplete');
        state.ball.lastLaunchTime = time;
        callbacks.onLevelComplete?.(state.stats.level);
        requestLevelBannerClear();
      }
    }

    renderGame(context, state, localization);
    frameId = requestAnimationFrame(loop);
  };

  const startLoop = () => {
    if (frameId) cancelAnimationFrame(frameId);
    state.lastTime = performance.now();
    frameId = requestAnimationFrame(loop);
  };

  const requestLaunch = () => {
    if (state.phase !== 'running' || !state.ball.launchPending) return;
    const now = performance.now();
    if (now - state.ball.lastLaunchTime < LAUNCH_DELAY_MS) return;
    state.ball.launchPending = false;
    state.ball.velocity = { x: 160, y: -state.ball.speed };
    audio.playBounce();
  };

  const controller: GameController = {
    getState: () => state,
    start: () => {
      resetForNewGame(state);
      setPhase('running');
      startLoop();
    },
    pause: () => {
      if (state.phase !== 'running') return;
      setPhase('paused');
    },
    resume: () => {
      if (state.phase !== 'paused') return;
      setPhase('running');
      state.lastTime = performance.now();
    },
    restart: () => {
      resetForNewGame(state);
      setPhase('running');
      state.lastTime = performance.now();
    },
    toggleMute: () => {
      audio.toggle();
      state.muted = audio.muted;
      return state.muted;
    },
    requestLaunch,
    handlePointerMove: (x: number) => {
      const rect = canvas.getBoundingClientRect();
      const normalized = ((x - rect.left) / rect.width) * state.config.canvasWidth;
      state.paddle.position.x = Math.min(
        Math.max(normalized - state.paddle.width / 2, 0),
        state.config.canvasWidth - state.paddle.width
      );
    },
    dispose: () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft' || event.key === 'a') {
      input.left = true;
    } else if (event.key === 'ArrowRight' || event.key === 'd') {
      input.right = true;
    } else if (event.key === ' ') {
      controller.requestLaunch();
    } else if (event.key === 'Escape') {
      if (state.phase === 'paused') {
        controller.resume();
      } else if (state.phase === 'running') {
        controller.pause();
      }
    }
  };

  const handleKeyUp = (event: KeyboardEvent) => {
    if (event.key === 'ArrowLeft' || event.key === 'a') {
      input.left = false;
    } else if (event.key === 'ArrowRight' || event.key === 'd') {
      input.right = false;
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('keyup', handleKeyUp);

  startLoop();

  return controller;
};
