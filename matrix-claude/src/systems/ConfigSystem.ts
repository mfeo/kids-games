/**
 * 配置系統 - 管理所有動畫參數
 */

import { type Config, DEFAULT_CONFIG, type Theme, THEMES, type ThemeName } from '../types';

export class ConfigSystem {
    private config: Config;
    private readonly STORAGE_KEY = 'matrixRain.config';
    private listeners: Set<(config: Config) => void> = new Set();

    constructor() {
        this.config = this.loadConfig();
    }

    /**
     * 從 localStorage 加載配置
     */
    private loadConfig(): Config {
        try {
            const stored = localStorage.getItem(this.STORAGE_KEY);
            if (stored) {
                return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
            }
        } catch (error) {
            console.warn('Failed to load config from localStorage:', error);
        }
        return { ...DEFAULT_CONFIG };
    }

    /**
     * 保存配置到 localStorage
     */
    private saveConfig(): void {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.config));
        } catch (error) {
            console.warn('Failed to save config to localStorage:', error);
        }
    }

    /**
     * 獲取當前配置
     */
    getConfig(): Readonly<Config> {
        return { ...this.config };
    }

    /**
     * 更新配置（部分更新）
     */
    updateConfig(partial: Partial<Config>): void {
        this.config = { ...this.config, ...partial };
        this.saveConfig();
        this.notifyListeners();
    }

    /**
     * 設置速度倍數
     */
    setSpeedMultiplier(multiplier: number): void {
        const clamped = Math.max(0.1, Math.min(3, multiplier));
        this.updateConfig({ speedMultiplier: clamped });
    }

    /**
     * 設置密度倍數
     */
    setDensityMultiplier(multiplier: number): void {
        const clamped = Math.max(0.3, Math.min(2, multiplier));
        this.updateConfig({ densityMultiplier: clamped });
    }

    /**
     * 設置主要顏色
     */
    setPrimaryColor(color: string): void {
        this.updateConfig({
            colors: { ...this.config.colors, primary: color },
        });
    }

    /**
     * 設置字符集
     */
    setCharacterSet(charset: string): void {
        this.updateConfig({ characterSet: charset as any });
    }

    /**
     * 設置音量
     */
    setVolume(volume: number): void {
        const clamped = Math.max(0, Math.min(1, volume));
        this.updateConfig({ volume: clamped });
    }

    /**
     * 設置靜音狀態
     */
    setMuted(muted: boolean): void {
        this.updateConfig({ isMuted: muted });
    }

    /**
     * 應用主題
     */
    applyTheme(themeName: ThemeName | undefined): void {
        if (!themeName) return;
        const theme = THEMES[themeName];
        if (theme) {
            this.updateConfig({
                colors: theme.colors,
                characterSet: theme.characterSet,
                speedMultiplier: theme.speedMultiplier,
            });
        }
    }

    /**
     * 應用隨機主題
     */
    applyRandomTheme(): void {
        const themes = Object.keys(THEMES) as ThemeName[];
        const randomTheme = themes[Math.floor(Math.random() * themes.length)];
        this.applyTheme(randomTheme);
    }

    /**
     * 重置為預設配置
     */
    reset(): void {
        this.config = { ...DEFAULT_CONFIG };
        this.saveConfig();
        this.notifyListeners();
    }

    /**
     * 訂閱配置變更
     */
    onChange(callback: (config: Config) => void): () => void {
        this.listeners.add(callback);
        return () => this.listeners.delete(callback);
    }

    /**
     * 通知所有監聽器
     */
    private notifyListeners(): void {
        this.listeners.forEach(listener => listener(this.getConfig()));
    }
}
