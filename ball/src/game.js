import { CANVAS_HEIGHT, CANVAS_WIDTH, STORAGE_KEYS } from './config/gameConfig';
import { GameLoop } from './engine/gameLoop';
import { ComboMeter } from './services/comboMeter';
import { ScoreEngine } from './services/scoreEngine';
import { ComboMeterOverlay } from './ui/comboMeterOverlay';
import { readJSON } from './utils/storage';
export class Game {
    constructor(root) {
        Object.defineProperty(this, "root", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: root
        });
        Object.defineProperty(this, "canvas", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "scoreEngine", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "loop", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "comboUI", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.canvas = document.createElement('canvas');
        this.canvas.width = CANVAS_WIDTH;
        this.canvas.height = CANVAS_HEIGHT;
        this.canvas.className = 'rounded-3xl shadow-2xl border-8 border-white bg-white';
        const uiContainer = document.createElement('div');
        uiContainer.className = 'flex flex-col items-center gap-6';
        uiContainer.appendChild(this.canvas);
        const overlayMount = document.createElement('div');
        overlayMount.className = 'w-full flex justify-center';
        uiContainer.appendChild(overlayMount);
        this.comboUI = new ComboMeterOverlay({ mount: overlayMount });
        const combo = new ComboMeter();
        this.scoreEngine = new ScoreEngine(combo);
        this.loop = new GameLoop({
            canvas: this.canvas,
            scoreEngine: this.scoreEngine,
            onStateChange: (state) => {
                this.comboUI.update(state);
            }
        });
        this.comboUI.update(this.scoreEngine.currentState());
        const best = readJSON(STORAGE_KEYS.bestCombo, { bestStreak: 0 });
        if (best.bestStreak > 0) {
            this.comboUI.update({
                ...this.scoreEngine.currentState(),
                bestStreak: best.bestStreak
            });
        }
        const hint = document.createElement('p');
        hint.className = 'text-sm text-slate-600';
        hint.textContent = '使用方向鍵移動球，空白鍵跳躍，維持節奏提升連擊！';
        uiContainer.appendChild(hint);
        this.root.appendChild(uiContainer);
        this.registerControls();
    }
    start() {
        this.loop.start();
    }
    stop() {
        this.loop.stop();
    }
    registerControls() {
        const updateUI = (state) => {
            this.comboUI.update(state);
        };
        const scoreEngine = this.scoreEngine;
        document.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowLeft') {
                this.loop.applyImpulse('left');
                updateUI(scoreEngine.currentState());
            }
            else if (event.key === 'ArrowRight') {
                this.loop.applyImpulse('right');
                updateUI(scoreEngine.currentState());
            }
            else if (event.key === ' ') {
                event.preventDefault();
                this.loop.applyImpulse('up');
                updateUI(scoreEngine.currentState());
            }
        });
        const canvas = this.canvas;
        let pointerActive = false;
        canvas.addEventListener('pointerdown', (event) => {
            pointerActive = true;
            this.handlePointer(event);
        });
        canvas.addEventListener('pointermove', (event) => {
            if (pointerActive) {
                this.handlePointer(event);
            }
        });
        canvas.addEventListener('pointerup', () => {
            pointerActive = false;
        });
        canvas.addEventListener('pointerleave', () => {
            pointerActive = false;
        });
        const state = scoreEngine.currentState();
        updateUI(state);
    }
    handlePointer(event) {
        const rect = this.canvas.getBoundingClientRect();
        const centerX = rect.x + rect.width / 2;
        const direction = event.clientX < centerX ? 'left' : 'right';
        this.loop.applyImpulse(direction);
    }
}
