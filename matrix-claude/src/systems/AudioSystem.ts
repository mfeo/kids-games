/**
 * 音效系統 - 管理背景音樂和音效
 */

/// <reference lib="dom" />

import { type SoundType } from '../types';

export class AudioSystem {
    private audioContext: AudioContext | null = null;
    private isMuted: boolean = false;
    private masterVolume: number = 0.5;
    private backgroundOscillator: OscillatorNode | null = null;
    private backgroundGain: GainNode | null = null;

    // 音效緩衝區快取
    private soundBuffers: Map<SoundType, AudioBuffer> = new Map();
    private isInitialized: boolean = false;

    constructor() {
        this.initializeAudioContext();
    }

    /**
     * 初始化音訊上下文
     */
    private initializeAudioContext(): void {
        // 等待使用者交互再建立 AudioContext（瀏覽器要求）
        const handleUserInteraction = () => {
            if (!this.audioContext) {
                try {
                    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
                    this.audioContext = audioCtx;
                    this.createBackgroundMusic();
                    this.isInitialized = true;
                } catch (error) {
                    console.warn('Audio Context not supported:', error);
                }
                // 移除監聽器
                document.removeEventListener('click', handleUserInteraction);
                window.removeEventListener('keydown', handleUserInteraction);
            }
        };

        document.addEventListener('click', handleUserInteraction, { once: true });
        window.addEventListener('keydown', handleUserInteraction, { once: true });
    }

    /**
     * 建立背景音樂（使用簡單的正弦波）
     */
    private createBackgroundMusic(): void {
        if (!this.audioContext) return;

        try {
            // 建立背景音樂的振盪器
            this.backgroundOscillator = this.audioContext.createOscillator();
            this.backgroundGain = this.audioContext.createGain();

            // 設置背景音樂參數
            this.backgroundOscillator.type = 'sine';
            this.backgroundOscillator.frequency.value = 110; // A2 音符

            // 設置音量
            this.backgroundGain.gain.value = 0;
            this.backgroundOscillator.connect(this.backgroundGain);
            this.backgroundGain.connect(this.audioContext.destination);

            // 添加一些調製讓背景更有趣
            const modulator = this.audioContext.createOscillator();
            const modulatorGain = this.audioContext.createGain();
            modulator.type = 'sine';
            modulator.frequency.value = 0.5; // 緩慢調變
            modulatorGain.gain.value = 50;

            modulator.connect(modulatorGain);
            modulatorGain.connect(this.backgroundOscillator.frequency);

            // 啟動振盪器
            this.backgroundOscillator.start();
            modulator.start();

            // 立即播放背景音樂
            this.playBackgroundMusic();
        } catch (error) {
            console.warn('Failed to create background music:', error);
        }
    }

    /**
     * 播放背景音樂
     */
    private playBackgroundMusic(): void {
        if (!this.backgroundGain || !this.audioContext) return;

        // 淡入背景音樂
        const targetVolume = this.isMuted ? 0 : this.masterVolume * 0.3;
        this.backgroundGain.gain.linearRampToValueAtTime(
            targetVolume,
            this.audioContext.currentTime + 2
        );
    }

    /**
     * 播放音效
     */
    playSound(soundType: SoundType): void {
        if (!this.audioContext || this.isMuted) return;

        try {
            // 建立簡單的點擊音效
            const now = this.audioContext.currentTime;
            const osc = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            osc.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            // 根據音效類型設置不同的頻率
            const frequency = this.getSoundFrequency(soundType);
            const duration = this.getSoundDuration(soundType);

            osc.frequency.setValueAtTime(frequency, now);
            osc.frequency.exponentialRampToValueAtTime(0.01, now + duration);

            gainNode.gain.setValueAtTime(this.masterVolume * 0.5, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

            osc.start(now);
            osc.stop(now + duration);
        } catch (error) {
            console.warn('Failed to play sound:', error);
        }
    }

    /**
     * 根據音效類型獲取頻率
     */
    private getSoundFrequency(soundType: SoundType): number {
        switch (soundType) {
            case 'click':
                return 800;
            case 'pause':
                return 600;
            case 'resume':
                return 900;
            case 'reset':
                return 1000;
            case 'theme-change':
                return 700;
            default:
                return 800;
        }
    }

    /**
     * 根據音效類型獲取持續時間
     */
    private getSoundDuration(soundType: SoundType): number {
        switch (soundType) {
            case 'click':
            case 'pause':
            case 'resume':
                return 0.1;
            case 'reset':
            case 'theme-change':
                return 0.15;
            default:
                return 0.1;
        }
    }

    /**
     * 設置主音量
     */
    setVolume(volume: number): void {
        this.masterVolume = Math.max(0, Math.min(1, volume));

        if (this.backgroundGain && this.audioContext) {
            const targetVolume = this.isMuted ? 0 : this.masterVolume * 0.3;
            this.backgroundGain.gain.linearRampToValueAtTime(
                targetVolume,
                this.audioContext.currentTime + 0.5
            );
        }
    }

    /**
     * 設置靜音狀態
     */
    setMuted(muted: boolean): void {
        this.isMuted = muted;

        if (this.backgroundGain && this.audioContext) {
            const targetVolume = muted ? 0 : this.masterVolume * 0.3;
            this.backgroundGain.gain.linearRampToValueAtTime(
                targetVolume,
                this.audioContext.currentTime + 0.5
            );
        }
    }

    /**
     * 獲取靜音狀態
     */
    isSoundMuted(): boolean {
        return this.isMuted;
    }

    /**
     * 獲取主音量
     */
    getVolume(): number {
        return this.masterVolume;
    }

    /**
     * 清理資源
     */
    dispose(): void {
        if (this.backgroundOscillator) {
            this.backgroundOscillator.stop();
            this.backgroundOscillator.disconnect();
        }
        if (this.backgroundGain) {
            this.backgroundGain.disconnect();
        }
        this.soundBuffers.clear();
    }
}
