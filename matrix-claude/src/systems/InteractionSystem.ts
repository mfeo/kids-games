/**
 * 互動系統 - 處理鍵盤和滑鼠事件
 */

/// <reference lib="dom" />

import { AnimationSystem } from './AnimationSystem';
import { MatrixRain } from '../core/MatrixRain';
import { AudioSystem } from './AudioSystem';

export interface InteractionConfig {
    animationSystem: AnimationSystem;
    matrixRain: MatrixRain;
    audioSystem: AudioSystem;
    configSystem: any; // ConfigSystem
}

export class InteractionSystem {
    private animationSystem: AnimationSystem;
    private matrixRain: MatrixRain;
    private audioSystem: AudioSystem;
    private configSystem: any;

    // 滑鼠跟蹤
    private mouseX: number = 0;
    private mouseY: number = 0;
    private isMouseOverCanvas: boolean = false;

    // 事件監聽器儲存（便於清理）
    private listeners: Array<{ element: HTMLElement | Window; event: string; handler: EventListener }> = [];

    // 回調函數
    private onToggleFullscreen: (() => void) | null = null;
    private onShowHelp: (() => void) | null = null;
    private onApplyTheme: ((theme: string) => void) | null = null;

    constructor(config: InteractionConfig) {
        this.animationSystem = config.animationSystem;
        this.matrixRain = config.matrixRain;
        this.audioSystem = config.audioSystem;
        this.configSystem = config.configSystem;
    }

    /**
     * 設置互動系統
     */
    setup(): void {
        this.setupMouseListeners();
        this.setupKeyboardListeners();
        this.setupWindowListeners();
        this.setupUIListeners();
    }

    /**
     * 設置滑鼠事件監聽
     */
    private setupMouseListeners(): void {
        const canvas = document.getElementById('matrix-canvas') as HTMLCanvasElement;
        if (!canvas) return;

        const onMouseMove = (evt: Event) => {
            const e = evt as MouseEvent;
            const rect = canvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
            this.isMouseOverCanvas = true;

            // 應用波紋效果
            this.matrixRain.applyWaveEffect(this.mouseX, this.mouseY);
        };

        const onMouseLeave = () => {
            this.isMouseOverCanvas = false;
        };

        const onClick = (evt: Event) => {
            const e = evt as MouseEvent;
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // 應用點擊波紋
            this.matrixRain.applyWaveEffect(x, y, 200);

            // 播放點擊音效
            this.audioSystem.playSound('click');
        };

        this.addEventListener(canvas, 'mousemove', onMouseMove);
        this.addEventListener(canvas, 'mouseleave', onMouseLeave);
        this.addEventListener(canvas, 'click', onClick);
    }

    /**
     * 設置鍵盤事件監聽
     */
    private setupKeyboardListeners(): void {
        const onKeyDown = (evt: Event) => {
            const e = evt as KeyboardEvent;
            // 忽略輸入框中的快捷鍵
            if (document.activeElement?.tagName === 'INPUT' ||
                document.activeElement?.tagName === 'SELECT') {
                return;
            }

            switch (e.key.toLowerCase()) {
                case ' ':
                    e.preventDefault();
                    this.animationSystem.togglePause();
                    this.audioSystem.playSound(
                        this.animationSystem.getState() === 'running' ? 'resume' : 'pause'
                    );
                    break;

                case 'r':
                    e.preventDefault();
                    this.animationSystem.reset();
                    this.audioSystem.playSound('reset');
                    break;

                case 'm':
                    e.preventDefault();
                    const isMuted = this.configSystem.getConfig().isMuted;
                    this.configSystem.setMuted(!isMuted);
                    this.audioSystem.setMuted(!isMuted);
                    break;

                case 't':
                    e.preventDefault();
                    this.configSystem.applyRandomTheme();
                    this.audioSystem.playSound('theme-change');
                    if (this.onApplyTheme) {
                        this.onApplyTheme('random');
                    }
                    break;

                case 'f':
                    e.preventDefault();
                    this.toggleFullscreen();
                    break;

                case 'h':
                case '?':
                    e.preventDefault();
                    if (this.onShowHelp) {
                        this.onShowHelp();
                    }
                    break;
            }
        };

        this.addEventListener(window, 'keydown', onKeyDown);
    }

    /**
     * 設置視窗事件監聽
     */
    private setupWindowListeners(): void {
        const onResize = () => {
            this.matrixRain.handleResize();
        };

        const onFocus = () => {
            // 視窗獲得焦點時繼續動畫
            if (this.animationSystem.getState() === 'paused') {
                // 可選：自動繼續
                // this.animationSystem.resume();
            }
        };

        const onBlur = () => {
            // 視窗失去焦點時暫停動畫以節省效能
            // 這是可選的行為
            // this.animationSystem.pause();
        };

        this.addEventListener(window, 'resize', onResize);
        this.addEventListener(window, 'focus', onFocus);
        this.addEventListener(window, 'blur', onBlur);
    }

    /**
     * 設置 UI 控制面板監聽
     */
    private setupUIListeners(): void {
        // 速度滑塊
        const speedSlider = document.getElementById('speed-slider') as HTMLInputElement;
        if (speedSlider) {
            this.addEventListener(speedSlider, 'input', (e: any) => {
                const value = parseFloat(e.target.value);
                this.configSystem.setSpeedMultiplier(value);
                const speedValue = document.getElementById('speed-value');
                if (speedValue) {
                    speedValue.textContent = `${value.toFixed(1)}x`;
                }
            });
        }

        // 密度滑塊
        const densitySlider = document.getElementById('density-slider') as HTMLInputElement;
        if (densitySlider) {
            this.addEventListener(densitySlider, 'input', (e: any) => {
                const value = parseFloat(e.target.value);
                this.configSystem.setDensityMultiplier(value);
                const densityValue = document.getElementById('density-value');
                if (densityValue) {
                    densityValue.textContent = `${value.toFixed(1)}x`;
                }
            });
        }

        // 顏色選擇器
        const colorPicker = document.getElementById('color-picker') as HTMLInputElement;
        if (colorPicker) {
            this.addEventListener(colorPicker, 'input', (e: any) => {
                this.configSystem.setPrimaryColor(e.target.value);
            });
        }

        // 字符集選擇
        const charsetSelect = document.getElementById('charset-select') as HTMLSelectElement;
        if (charsetSelect) {
            this.addEventListener(charsetSelect, 'change', (e: any) => {
                this.configSystem.setCharacterSet(e.target.value);
            });
        }

        // 主題選擇
        const themeSelect = document.getElementById('theme-select') as HTMLSelectElement;
        if (themeSelect) {
            this.addEventListener(themeSelect, 'change', (e: any) => {
                this.configSystem.applyTheme(e.target.value);
            });
        }

        // 音量滑塊
        const volumeSlider = document.getElementById('volume-slider') as HTMLInputElement;
        if (volumeSlider) {
            this.addEventListener(volumeSlider, 'input', (e: any) => {
                const value = parseFloat(e.target.value) / 100;
                this.configSystem.setVolume(value);
                this.audioSystem.setVolume(value);
                const volumeValue = document.getElementById('volume-value');
                if (volumeValue) {
                    volumeValue.textContent = `${Math.round(value * 100)}%`;
                }
            });
        }

        // 靜音按鈕
        const muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
        if (muteBtn) {
            this.addEventListener(muteBtn, 'click', () => {
                const isMuted = this.configSystem.getConfig().isMuted;
                this.configSystem.setMuted(!isMuted);
                this.audioSystem.setMuted(!isMuted);
                muteBtn.textContent = isMuted ? '🔊 取消靜音' : '🔇 靜音';
                muteBtn.classList.toggle('muted', !isMuted);
            });
        }

        // 暫停按鈕
        const pauseBtn = document.getElementById('pause-btn') as HTMLButtonElement;
        if (pauseBtn) {
            this.addEventListener(pauseBtn, 'click', () => {
                this.animationSystem.togglePause();
            });

            // 監聽動畫狀態變更
            this.animationSystem.onStateChange((state) => {
                pauseBtn.textContent = state === 'running' ? '⏸ 暫停' : '▶ 繼續';
            });
        }

        // 重置按鈕
        const resetBtn = document.getElementById('reset-btn') as HTMLButtonElement;
        if (resetBtn) {
            this.addEventListener(resetBtn, 'click', () => {
                this.animationSystem.reset();
                this.audioSystem.playSound('reset');
            });
        }

        // 幫助按鈕
        const helpBtn = document.getElementById('help-btn') as HTMLButtonElement;
        if (helpBtn) {
            this.addEventListener(helpBtn, 'click', () => {
                if (this.onShowHelp) {
                    this.onShowHelp();
                }
            });
        }

        // 關閉幫助按鈕
        const closeHelpBtn = document.getElementById('close-help') as HTMLButtonElement;
        if (closeHelpBtn) {
            this.addEventListener(closeHelpBtn, 'click', () => {
                const helpOverlay = document.getElementById('help-overlay') as HTMLElement;
                if (helpOverlay) {
                    helpOverlay.style.display = 'none';
                }
            });
        }
    }

    /**
     * 設置幫助顯示回調
     */
    setOnShowHelp(callback: () => void): void {
        this.onShowHelp = callback;
    }

    /**
     * 設置全屏回調
     */
    setOnToggleFullscreen(callback: () => void): void {
        this.onToggleFullscreen = callback;
    }

    /**
     * 設置主題應用回調
     */
    setOnApplyTheme(callback: (theme: string) => void): void {
        this.onApplyTheme = callback;
    }

    /**
     * 切換全屏
     */
    private toggleFullscreen(): void {
        const elem = document.documentElement;
        const isFullscreen = document.fullscreenElement === elem;

        if (!isFullscreen) {
            elem.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }

        if (this.onToggleFullscreen) {
            this.onToggleFullscreen();
        }
    }

    /**
     * 幫助器：新增事件監聽並記錄
     */
    private addEventListener(element: HTMLElement | Window, event: string, handler: EventListener): void {
        element.addEventListener(event, handler);
        this.listeners.push({ element, event, handler });
    }

    /**
     * 清理所有事件監聽
     */
    dispose(): void {
        for (const { element, event, handler } of this.listeners) {
            element.removeEventListener(event, handler);
        }
        this.listeners = [];
    }
}
