/**
 * 矩陣數字雨 - 主入點
 */

/// <reference lib="dom" />

import { MatrixRain } from './core/MatrixRain';
import { ConfigSystem } from './systems/ConfigSystem';
import { AnimationSystem } from './systems/AnimationSystem';
import { InteractionSystem } from './systems/InteractionSystem';
import { AudioSystem } from './systems/AudioSystem';
import { DEFAULT_CONFIG } from './types';

class MatrixRainApp {
    private canvas: HTMLCanvasElement | null = null;
    private matrixRain: MatrixRain | null = null;
    private configSystem: ConfigSystem;
    private animationSystem: AnimationSystem | null = null;
    private interactionSystem: InteractionSystem | null = null;
    private audioSystem: AudioSystem;

    constructor() {
        this.configSystem = new ConfigSystem();
        this.audioSystem = new AudioSystem();
    }

    /**
     * 初始化應用
     */
    async initialize(): Promise<void> {
        // 等待 DOM 加載完成
        if (document.readyState === 'loading') {
            await new Promise(resolve => {
                document.addEventListener('DOMContentLoaded', resolve);
            });
        }

        // 獲取 Canvas 元素
        this.canvas = document.getElementById('matrix-canvas') as HTMLCanvasElement;
        if (!this.canvas) {
            throw new Error('Canvas element not found');
        }

        // 初始化系統
        this.initializeSystems();
        this.setupEventListeners();

        console.log('✨ 矩陣數字雨應用已初始化');
        console.log('按 H 或 ? 查看幫助');
    }

    /**
     * 初始化核心系統
     */
    private initializeSystems(): void {
        if (!this.canvas) return;

        // 1. 建立矩陣引擎
        this.matrixRain = new MatrixRain(this.canvas, this.configSystem.getConfig());

        // 2. 建立動畫系統
        this.animationSystem = new AnimationSystem(this.matrixRain);
        this.animationSystem.start();

        // 3. 訂閱配置變更
        this.configSystem.onChange(config => {
            if (this.matrixRain) {
                this.matrixRain.updateConfig(config);
            }
        });

        // 4. 建立互動系統
        this.interactionSystem = new InteractionSystem({
            animationSystem: this.animationSystem,
            matrixRain: this.matrixRain,
            audioSystem: this.audioSystem,
            configSystem: this.configSystem,
        });
        this.interactionSystem.setup();

        // 5. 設置互動回調
        this.interactionSystem.setOnShowHelp(() => this.showHelp());
        this.interactionSystem.setOnToggleFullscreen(() => this.onFullscreenChange());

        // 6. 設置 FPS 顯示
        if (this.animationSystem) {
            this.animationSystem.onFpsChange(fps => this.updateFpsDisplay(fps));
        }
    }

    /**
     * 設置全局事件監聽
     */
    private setupEventListeners(): void {
        // 監聽全屏變更
        document.addEventListener('fullscreenchange', () => this.onFullscreenChange());
    }

    /**
     * 更新 FPS 顯示
     */
    private updateFpsDisplay(fps: number): void {
        const fpsCounter = document.getElementById('fps-counter');
        if (fpsCounter) {
            fpsCounter.textContent = `FPS: ${fps}`;
        }
    }

    /**
     * 顯示幫助
     */
    private showHelp(): void {
        const helpOverlay = document.getElementById('help-overlay') as HTMLElement;
        if (helpOverlay) {
            helpOverlay.style.display = helpOverlay.style.display === 'none' ? 'flex' : 'none';
        }
    }

    /**
     * 全屏變更回調
     */
    private onFullscreenChange(): void {
        const isFullscreen = document.fullscreenElement !== null;
        const controlsPanel = document.getElementById('controls');
        if (controlsPanel) {
            controlsPanel.style.opacity = isFullscreen ? '0.5' : '1';
        }
    }

    /**
     * 清理資源
     */
    dispose(): void {
        if (this.animationSystem) {
            this.animationSystem.dispose();
        }
        if (this.interactionSystem) {
            this.interactionSystem.dispose();
        }
        if (this.audioSystem) {
            this.audioSystem.dispose();
        }
    }
}

// 應用程式進入點
async function main(): Promise<void> {
    try {
        const app = new MatrixRainApp();
        await app.initialize();

        // 處理視窗卸載
        window.addEventListener('beforeunload', () => {
            app.dispose();
        });
    } catch (error) {
        console.error('應用程式初始化失敗:', error);
    }
}

// 啟動應用
main();
