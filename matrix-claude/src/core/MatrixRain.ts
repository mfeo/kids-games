/**
 * 矩陣數字雨核心引擎
 */

/// <reference lib="dom" />

import { Column } from './Column';
import { type Config } from '../types';

export class MatrixRain {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private columns: Column[] = [];
    private config: Config;
    private totalCharacters: number = 0;

    constructor(canvas: HTMLCanvasElement, config: Config) {
        this.canvas = canvas;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get 2D context from canvas');
        this.ctx = ctx;
        this.config = config;

        this.initializeCanvas();
        this.createColumns();
    }

    /**
     * 初始化 Canvas
     */
    private initializeCanvas(): void {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    /**
     * 建立列
     */
    private createColumns(): void {
        this.columns = [];
        const columnWidth = this.config.fontSize;
        const numColumns = Math.ceil(this.canvas.width / columnWidth);

        for (let i = 0; i < numColumns; i++) {
            const column = new Column({
                x: i * columnWidth + columnWidth / 2,
                width: columnWidth,
                height: this.canvas.height,
                characterSet: this.config.characterSet,
                primaryColor: this.config.colors.primary,
                secondaryColor: this.config.colors.secondary,
                fontSize: this.config.fontSize,
                baseSpeed: 50 + Math.random() * 100,
                spawnRate: this.config.spawnRate * this.config.densityMultiplier,
            });
            this.columns.push(column);
        }
    }

    /**
     * 更新所有列和字符
     */
    update(deltaTime: number): void {
        for (const column of this.columns) {
            column.update(deltaTime, this.config.speedMultiplier);
        }

        // 計算總字符數（用於性能監控）
        this.totalCharacters = this.columns.reduce((sum, col) => sum + col.getCharacterCount(), 0);
    }

    /**
     * 繪製所有字符
     */
    draw(): void {
        // 清屏效果：使用半透明矩形實現漸變擦除
        this.ctx.fillStyle = `rgba(0, 0, 0, 0.15)`;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 繪製所有列
        for (const column of this.columns) {
            column.draw(this.ctx);
        }
    }

    /**
     * 應用波紋效果
     */
    applyWaveEffect(x: number, y: number, maxDistance: number = 150): void {
        for (const column of this.columns) {
            column.applyWaveEffect(x, y, maxDistance);
        }
    }

    /**
     * 更新配置
     */
    updateConfig(config: Config): void {
        const configChanged =
            this.config.characterSet !== config.characterSet ||
            this.config.colors.primary !== config.colors.primary ||
            this.config.colors.secondary !== config.colors.secondary ||
            this.config.fontSize !== config.fontSize ||
            this.config.densityMultiplier !== config.densityMultiplier;

        this.config = config;

        // 如果字符集或密度改變，需要重新創建列
        if (configChanged) {
            // 更新現有列的配置
            for (const column of this.columns) {
                column.updateCharacterSet(config.characterSet);
                column.updateColors(config.colors.primary, config.colors.secondary);
            }

            // 如果密度差異很大，重新創建列
            if (this.config.densityMultiplier !== config.densityMultiplier ||
                this.config.fontSize !== config.fontSize) {
                this.createColumns();
            }
        }
    }

    /**
     * 重置動畫
     */
    reset(): void {
        for (const column of this.columns) {
            column.clear();
        }
        this.totalCharacters = 0;
    }

    /**
     * 響應視窗大小變化
     */
    handleResize(): void {
        this.initializeCanvas();
        this.createColumns();
    }

    /**
     * 獲取性能統計
     */
    getStats(): {
        columnCount: number;
        characterCount: number;
    } {
        return {
            columnCount: this.columns.length,
            characterCount: this.totalCharacters,
        };
    }
}
