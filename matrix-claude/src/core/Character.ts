/**
 * 字符物件 - 代表掉落的單個字符
 */

/// <reference lib="dom" />

export interface CharacterOptions {
    x: number;
    y: number;
    char: string;
    speed: number;
    primaryColor: string;
    secondaryColor: string;
    fontSize: number;
}

export class Character {
    x: number;
    y: number;
    char: string;
    speed: number;
    primaryColor: string;
    secondaryColor: string;
    fontSize: number;
    age: number = 0;
    maxAge: number;
    opacity: number = 1;
    isAlive: boolean = true;

    // 波紋效果參數
    waveDistance: number = 0;
    waveStrength: number = 0;

    constructor(options: CharacterOptions) {
        this.x = options.x;
        this.y = options.y;
        this.char = options.char;
        this.speed = options.speed;
        this.primaryColor = options.primaryColor;
        this.secondaryColor = options.secondaryColor;
        this.fontSize = options.fontSize;

        // 字符生命週期：從誕生到完全消失
        this.maxAge = 40 + Math.random() * 20;
    }

    /**
     * 更新字符位置與生命週期
     */
    update(deltaTime: number, canvasHeight: number): void {
        // 應用波紋效果
        if (this.waveDistance > 0) {
            this.x += Math.sin(this.age * 0.2) * this.waveStrength;
            this.waveDistance -= 0.5;
            this.waveStrength = Math.max(0, this.waveStrength - 0.1);
        }

        // 字符下降
        this.y += this.speed * deltaTime;
        this.age += deltaTime;

        // 計算透明度：逐漸褪去
        if (this.age > this.maxAge * 0.7) {
            this.opacity = Math.max(0, 1 - (this.age - this.maxAge * 0.7) / (this.maxAge * 0.3));
        }

        // 檢查是否超出邊界
        if (this.y > canvasHeight || this.opacity <= 0) {
            this.isAlive = false;
        }
    }

    /**
     * 繪製字符
     */
    draw(ctx: CanvasRenderingContext2D): void {
        if (!this.isAlive) return;

        ctx.save();
        ctx.globalAlpha = this.opacity;

        // 根據年齡計算顏色漸變
        const colorFade = Math.min(1, this.age / (this.maxAge * 0.3));
        const color = this.interpolateColor(this.primaryColor, this.secondaryColor, colorFade);

        ctx.fillStyle = color;
        ctx.font = `bold ${this.fontSize}px 'Courier New', monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // 添加字符發光效果
        if (this.age < this.maxAge * 0.3) {
            ctx.shadowColor = color;
            ctx.shadowBlur = 10;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
        }

        ctx.fillText(this.char, this.x, this.y);
        ctx.restore();
    }

    /**
     * 應用波紋效果（來自滑鼠互動）
     */
    applyWaveEffect(distance: number): void {
        this.waveDistance = distance;
        this.waveStrength = Math.max(0, 3 - distance * 0.02);
    }

    /**
     * 在兩個顏色之間插值
     */
    private interpolateColor(color1: string, color2: string, t: number): string {
        const c1 = this.hexToRgb(color1);
        const c2 = this.hexToRgb(color2);

        if (!c1 || !c2) return color1;

        const r = Math.round(c1.r + (c2.r - c1.r) * t);
        const g = Math.round(c1.g + (c2.g - c1.g) * t);
        const b = Math.round(c1.b + (c2.b - c1.b) * t);

        return `rgb(${r},${g},${b})`;
    }

    /**
     * 將十六進制顏色轉換為 RGB
     */
    private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result
            ? {
                r: parseInt(result[1] ?? '0', 16),
                g: parseInt(result[2] ?? '0', 16),
                b: parseInt(result[3] ?? '0', 16),
            }
            : null;
    }
}
