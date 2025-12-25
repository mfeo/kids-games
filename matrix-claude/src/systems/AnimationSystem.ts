/**
 * 動畫系統 - 管理渲染循環和動畫狀態
 */

/// <reference lib="dom" />

import { AnimationState } from '../types';
import { MatrixRain } from '../core/MatrixRain';

export class AnimationSystem {
    private animationState: AnimationState = AnimationState.Running;
    private matrixRain: MatrixRain;
    private animationFrameId: number | null = null;
    private lastFrameTime: number = 0;
    private fps: number = 0;
    private frameCount: number = 0;
    private fpsUpdateTime: number = 0;

    // 監聽器
    private stateChangeListeners: Set<(state: AnimationState) => void> = new Set();
    private fpsChangeListeners: Set<(fps: number) => void> = new Set();

    constructor(matrixRain: MatrixRain) {
        this.matrixRain = matrixRain;
    }

    /**
     * 啟動動畫循環
     */
    start(): void {
        if (this.animationFrameId === null) {
            this.lastFrameTime = performance.now();
            this.animate();
        }
    }

    /**
     * 停止動畫循環
     */
    stop(): void {
        if (this.animationFrameId !== null) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    /**
     * 動畫循環主體
     */
    private animate = (): void => {
        const currentTime = performance.now();
        const deltaTime = (currentTime - this.lastFrameTime) / 1000; // 轉換為秒
        this.lastFrameTime = currentTime;

        // 限制 deltaTime，防止大幀跳躍
        const clampedDeltaTime = Math.min(deltaTime, 0.05);

        // 根據狀態決定是否更新
        if (this.animationState === AnimationState.Running) {
            this.matrixRain.update(clampedDeltaTime);
        }

        // 始終繪製（即使暫停）
        this.matrixRain.draw();

        // 更新 FPS 計數
        this.updateFps(currentTime);

        // 繼續下一幀
        this.animationFrameId = requestAnimationFrame(this.animate);
    };

    /**
     * 更新 FPS 計數
     */
    private updateFps(currentTime: number): void {
        this.frameCount++;

        if (currentTime - this.fpsUpdateTime >= 1000) {
            this.fps = this.frameCount;
            this.frameCount = 0;
            this.fpsUpdateTime = currentTime;
            this.notifyFpsChange();
        }
    }

    /**
     * 暫停動畫
     */
    pause(): void {
        if (this.animationState === AnimationState.Running) {
            this.setAnimationState(AnimationState.Paused);
        }
    }

    /**
     * 繼續動畫
     */
    resume(): void {
        if (this.animationState === AnimationState.Paused) {
            this.setAnimationState(AnimationState.Running);
        }
    }

    /**
     * 切換暫停/繼續
     */
    togglePause(): void {
        if (this.animationState === AnimationState.Running) {
            this.pause();
        } else if (this.animationState === AnimationState.Paused) {
            this.resume();
        }
    }

    /**
     * 重置動畫
     */
    reset(): void {
        this.matrixRain.reset();
        if (this.animationState === AnimationState.Paused) {
            this.resume();
        }
    }

    /**
     * 設置動畫狀態
     */
    private setAnimationState(state: AnimationState): void {
        if (this.animationState !== state) {
            this.animationState = state;
            this.notifyStateChange();
        }
    }

    /**
     * 獲取當前狀態
     */
    getState(): AnimationState {
        return this.animationState;
    }

    /**
     * 獲取當前 FPS
     */
    getFps(): number {
        return this.fps;
    }

    /**
     * 訂閱狀態變更
     */
    onStateChange(callback: (state: AnimationState) => void): () => void {
        this.stateChangeListeners.add(callback);
        return () => this.stateChangeListeners.delete(callback);
    }

    /**
     * 訂閱 FPS 變更
     */
    onFpsChange(callback: (fps: number) => void): () => void {
        this.fpsChangeListeners.add(callback);
        return () => this.fpsChangeListeners.delete(callback);
    }

    /**
     * 通知狀態變更
     */
    private notifyStateChange(): void {
        this.stateChangeListeners.forEach(listener => listener(this.animationState));
    }

    /**
     * 通知 FPS 變更
     */
    private notifyFpsChange(): void {
        this.fpsChangeListeners.forEach(listener => listener(this.fps));
    }

    /**
     * 清理資源
     */
    dispose(): void {
        this.stop();
        this.stateChangeListeners.clear();
        this.fpsChangeListeners.clear();
    }
}
