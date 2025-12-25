import './style.css';

import { createLocalization } from './localization';
import { createGame } from './game/createGame';
import type { GamePhase } from './game/types';
import type { GameController } from './game/createGame';

declare global {
  interface Window {
    __BREAKOUT__?: GameController;
  }
}

const localization = createLocalization();

const appRoot = document.getElementById('app');
if (!appRoot) {
  throw new Error('找不到 app 容器');
}

const container = document.createElement('div');
container.className =
  'w-full max-w-4xl flex flex-col gap-4 items-center bg-slate-800/40 rounded-xl shadow-lg p-6';

const title = document.createElement('h1');
title.className = 'text-3xl font-bold text-orange-300 tracking-wide';
title.textContent = localization.get('title');

const canvasWrapper = document.createElement('div');
canvasWrapper.className = 'relative';

const canvas = document.createElement('canvas');
canvas.className = 'rounded-lg border border-slate-600 bg-slate-950 shadow-inner';
canvasWrapper.appendChild(canvas);

const hud = document.createElement('div');
hud.className =
  'flex w-full items-center justify-between text-slate-200 font-medium text-lg';

const instructions = document.createElement('p');
instructions.className = 'text-sm text-slate-300';
instructions.textContent = localization.get('instructions');

const controls = document.createElement('div');
controls.className = 'flex gap-2';

const pauseButton = document.createElement('button');
pauseButton.className =
  'rounded bg-slate-700 hover:bg-slate-600 px-3 py-1 text-sm transition-colors';
pauseButton.textContent = localization.get('pause');

const muteButton = document.createElement('button');
muteButton.className =
  'rounded bg-slate-700 hover:bg-slate-600 px-3 py-1 text-sm transition-colors';
muteButton.textContent = localization.get('unmuted');

controls.appendChild(pauseButton);
controls.appendChild(muteButton);

hud.appendChild(instructions);
hud.appendChild(controls);

container.appendChild(title);
container.appendChild(hud);
container.appendChild(canvasWrapper);
appRoot.appendChild(container);

const overlay = document.createElement('div');
overlay.className =
  'absolute inset-0 flex flex-col items-center justify-center gap-4 bg-slate-900/80 text-slate-50 text-center px-6';
overlay.style.display = 'flex';
overlay.dataset.testid = 'overlay';
canvasWrapper.appendChild(overlay);

const overlayTitle = document.createElement('h2');
overlayTitle.className = 'text-2xl font-semibold';
overlay.appendChild(overlayTitle);

const overlayMessage = document.createElement('p');
overlayMessage.className = 'text-base text-slate-200';
overlay.appendChild(overlayMessage);

const overlayButtonRow = document.createElement('div');
overlayButtonRow.className = 'flex flex-wrap justify-center gap-3';
overlay.appendChild(overlayButtonRow);

const makeOverlayButton = (label: string) => {
  const button = document.createElement('button');
  button.className =
    'rounded bg-orange-500 hover:bg-orange-400 text-white font-semibold px-4 py-2 transition-colors';
  button.textContent = label;
  overlayButtonRow.appendChild(button);
  return button;
};

const startButton = makeOverlayButton(localization.get('start'));
const resumeButton = makeOverlayButton(localization.get('continue'));
const restartButton = makeOverlayButton(localization.get('restart'));

const statsPanel = document.createElement('div');
statsPanel.className =
  'absolute top-3 right-3 flex flex-col items-end gap-1 text-sm text-slate-200';
statsPanel.dataset.testid = 'hud';
canvasWrapper.appendChild(statsPanel);

const scoreLabel = document.createElement('span');
const livesLabel = document.createElement('span');
const bestLabel = document.createElement('span');
const levelLabel = document.createElement('span');
const countdownLabel = document.createElement('span');
countdownLabel.className = 'text-orange-300 font-semibold';

statsPanel.appendChild(scoreLabel);
statsPanel.appendChild(livesLabel);
statsPanel.appendChild(levelLabel);
statsPanel.appendChild(bestLabel);
statsPanel.appendChild(countdownLabel);

let currentPhase: GamePhase = 'menu';

const updatePauseButton = (phase: GamePhase) => {
  if (phase === 'paused') {
    pauseButton.textContent = localization.get('continue');
  } else {
    pauseButton.textContent = localization.get('pause');
  }
};

const updateOverlay = (phase: GamePhase) => {
  currentPhase = phase;
  overlayButtonRow.style.display = 'flex';
  resumeButton.style.display = 'none';
  startButton.style.display = 'none';
  restartButton.style.display = 'none';

  if (phase === 'menu') {
    overlay.style.display = 'flex';
    overlayTitle.textContent = localization.get('title');
    overlayMessage.textContent = localization.get('instructions');
    startButton.style.display = 'inline-flex';
  } else if (phase === 'paused') {
    overlay.style.display = 'flex';
    overlayTitle.textContent = localization.get('pause');
    overlayMessage.textContent = localization.get('instructions');
    resumeButton.style.display = 'inline-flex';
    restartButton.style.display = 'inline-flex';
  } else if (phase === 'levelComplete') {
    overlay.style.display = 'flex';
    overlayTitle.textContent = localization.get('nextLevel');
    overlayMessage.textContent = localization.get('instructions');
    overlayButtonRow.style.display = 'none';
  } else if (phase === 'gameOver') {
    overlay.style.display = 'flex';
    const state = controller.getState();
    overlayTitle.textContent = localization.get('gameOver');
    overlayMessage.textContent = `${localization.get('score')}: ${state.stats.score}｜${localization.get('bestScore')}: ${state.stats.bestScore}`;
    restartButton.style.display = 'inline-flex';
  } else {
    overlay.style.display = 'none';
  }
  updatePauseButton(phase);
};

const controller = createGame(canvas, localization, {
  onPhaseChange: updateOverlay
});
window.__BREAKOUT__ = controller;

const updateHud = () => {
  const state = controller.getState();
  scoreLabel.textContent = `${localization.get('score')}: ${state.stats.score}`;
  livesLabel.textContent = `${localization.get('lives')}: ${state.stats.lives}`;
  bestLabel.textContent = `${localization.get('bestScore')}: ${state.stats.bestScore}`;
  levelLabel.textContent = `${localization.get('level')}: ${state.stats.level}`;

  if (state.ball.launchPending) {
    const elapsed = performance.now() - state.ball.lastLaunchTime;
    const remaining = Math.max(0, Math.ceil((2000 - elapsed) / 1000));
    countdownLabel.textContent = remaining > 0 ? `倒數 ${remaining}` : '';
  } else {
    countdownLabel.textContent = '';
  }

  requestAnimationFrame(updateHud);
};

requestAnimationFrame(updateHud);
updateOverlay('menu');

startButton.addEventListener('click', () => {
  controller.start();
  updateOverlay('running');
});

resumeButton.addEventListener('click', () => {
  controller.resume();
  updateOverlay('running');
});

restartButton.addEventListener('click', () => {
  controller.restart();
  updateOverlay('running');
});

pauseButton.addEventListener('click', () => {
  const state = controller.getState();
  if (state.phase === 'running') {
    controller.pause();
    updateOverlay('paused');
  } else if (state.phase === 'paused') {
    controller.resume();
    updateOverlay('running');
  }
});

muteButton.addEventListener('click', () => {
  const muted = controller.toggleMute();
  muteButton.textContent = muted ? localization.get('muted') : localization.get('unmuted');
});

canvas.addEventListener('mousemove', (event) => {
  controller.handlePointerMove(event.clientX);
});

canvas.addEventListener('touchmove', (event) => {
  if (event.touches.length > 0) {
    controller.handlePointerMove(event.touches[0].clientX);
  }
});

canvas.addEventListener('click', () => {
  if (currentPhase === 'running') {
    controller.requestLaunch();
  }
});
