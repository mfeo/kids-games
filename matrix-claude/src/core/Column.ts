/**
 * 列物件 - 管理一列字符
 */

import { Character } from './Character';
import { CHARACTER_SETS, type CharacterSet } from '../types';

export interface ColumnOptions {
    x: number;
    width: number;
    height: number;
    characterSet: CharacterSet;
    primaryColor: string;
    secondaryColor: string;
    fontSize: number;
    baseSpeed: number;
    spawnRate: number;
}

export class Column {
    x: number;
    width: number;
    height: number;
    characters: Character[] = [];
    characterSet: CharacterSet;
    primaryColor: string;
    secondaryColor: string;
    fontSize: number;
    baseSpeed: number;
    spawnRate: number;

    // 列的動態參數
    currentSpeed: number;
    speedVariation: number = 0;
    spawnCounter: number = 0;

    constructor(options: ColumnOptions) {
        this.x = options.x;
        this.width = options.width;
        this.height = options.height;
        this.characterSet = options.characterSet;
        this.primaryColor = options.primaryColor;
        this.secondaryColor = options.secondaryColor;
        this.fontSize = options.fontSize;
        this.baseSpeed = options.baseSpeed;
        this.spawnRate = options.spawnRate;

        this.currentSpeed = this.baseSpeed;

        // 初始化時隨機產生一些字符，模擬已運行的狀態
        this.initializeRandomCharacters();
    }

    /**
     * 初始化隨機字符（讓動畫看起來已經在運行）
     */
    private initializeRandomCharacters(): void {
        const numInitialChars = Math.floor(this.height / this.fontSize);
        for (let i = 0; i < numInitialChars; i++) {
            if (Math.random() < 0.6) {
                const char = this.getRandomCharacter();
                this.characters.push(
                    new Character({
                        x: this.x,
                        y: -i * this.fontSize - Math.random() * this.fontSize * 2,
                        char,
                        speed: this.currentSpeed,
                        primaryColor: this.primaryColor,
                        secondaryColor: this.secondaryColor,
                        fontSize: this.fontSize,
                    })
                );
            }
        }
    }

    /**
     * 獲取隨機字符
     */
    private getRandomCharacter(): string {
        const charset = CHARACTER_SETS[this.characterSet] || '';
        if (!charset) return '█';
        return charset[Math.floor(Math.random() * charset.length)] || '█';
    }

    /**
     * 更新列中的所有字符
     */
    update(deltaTime: number, speedMultiplier: number = 1): void {
        // 更新列的速度變化（創造視覺差異）
        this.speedVariation += (Math.random() - 0.5) * 0.02;
        this.speedVariation = Math.max(-0.3, Math.min(0.3, this.speedVariation));
        this.currentSpeed = this.baseSpeed * speedMultiplier * (1 + this.speedVariation);

        // 產生新字符
        this.spawnCounter += deltaTime;
        if (this.spawnCounter >= (1 / this.spawnRate) && Math.random() < this.spawnRate) {
            this.spawnCounter = 0;
            this.spawnCharacter();
        }

        // 更新現有字符
        for (let i = this.characters.length - 1; i >= 0; i--) {
            const char = this.characters[i];
            char.speed = this.currentSpeed;
            char.update(deltaTime, this.height);

            // 移除已死亡的字符
            if (!char.isAlive) {
                this.characters.splice(i, 1);
            }
        }
    }

    /**
     * 在列頂端產生新字符
     */
    private spawnCharacter(): void {
        const char = this.getRandomCharacter() || '█';
        if (char) {
            this.characters.push(
                new Character({
                    x: this.x,
                    y: -this.fontSize,
                    char,
                    speed: this.currentSpeed,
                    primaryColor: this.primaryColor,
                    secondaryColor: this.secondaryColor,
                    fontSize: this.fontSize,
                })
            );
        }
    }

    /**
     * 繪製列中的所有字符
     */
    draw(ctx: CanvasRenderingContext2D): void {
        for (const char of this.characters) {
            char.draw(ctx);
        }
    }

    /**
     * 應用波紋效果到附近的字符
     */
    applyWaveEffect(sourceX: number, sourceY: number, maxDistance: number): void {
        for (const char of this.characters) {
            const dx = sourceX - char.x;
            const dy = sourceY - char.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < maxDistance) {
                char.applyWaveEffect(distance);
            }
        }
    }

    /**
     * 清空所有字符
     */
    clear(): void {
        this.characters = [];
    }

    /**
     * 更新字符集
     */
    updateCharacterSet(charset: CharacterSet): void {
        this.characterSet = charset;
    }

    /**
     * 更新顏色
     */
    updateColors(primaryColor: string, secondaryColor: string): void {
        this.primaryColor = primaryColor;
        this.secondaryColor = secondaryColor;

        for (const char of this.characters) {
            char.primaryColor = primaryColor;
            char.secondaryColor = secondaryColor;
        }
    }

    /**
     * 獲取字符數量
     */
    getCharacterCount(): number {
        return this.characters.length;
    }
}
