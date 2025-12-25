/**
 * 矩陣數字雨 - TypeScript 型別定義
 */

/**
 * 字符集類型
 */
export type CharacterSet = 'katakana' | 'hiragana' | 'latin' | 'numbers' | 'binary';

/**
 * 主題類型
 */
export type ThemeName = 'classic' | 'purple' | 'neon' | 'matrix';

/**
 * 顏色配置
 */
export interface ColorScheme {
    primary: string;      // 主要字符顏色
    secondary: string;    // 次要字符顏色（尾部）
    background: string;   // 背景顏色
}

/**
 * 動畫配置
 */
export interface Config {
    speedMultiplier: number;     // 速度倍數 (0.1 - 3.0)
    densityMultiplier: number;   // 密度倍數 (0.3 - 2.0)
    fontSize: number;            // 字型大小 (px)
    spawnRate: number;           // 字符生成機率 (0 - 1)
    characterSet: CharacterSet;  // 字符集
    colors: ColorScheme;         // 顏色配置
    volume: number;              // 音量 (0 - 1)
    isMuted: boolean;            // 是否靜音
}

/**
 * 主題配置
 */
export interface Theme {
    name: ThemeName;
    speedMultiplier: number;
    colors: ColorScheme;
    characterSet: CharacterSet;
}

/**
 * 字符物件屬性
 */
export interface CharacterData {
    x: number;           // X 座標
    y: number;           // Y 座標
    vx: number;          // X 速度
    vy: number;          // Y 速度
    char: string;        // 字符
    opacity: number;     // 透明度 (0 - 1)
    age: number;         // 年齡（生命週期）
    maxAge: number;      // 最大年齡
}

/**
 * 動畫狀態
 */
export enum AnimationState {
    Running = 'running',
    Paused = 'paused',
    Stopped = 'stopped',
}

/**
 * 互動事件
 */
export interface MouseInteractionData {
    x: number;
    y: number;
    isClicked: boolean;
    distance?: number;
}

/**
 * 音效事件
 */
export type SoundType = 'click' | 'pause' | 'resume' | 'reset' | 'theme-change';

/**
 * 字符集定義
 */
export const CHARACTER_SETS: Record<CharacterSet, string> = {
    katakana: 'ｱｳｴｵｶｷｸｹｺｻｼｽﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾔﾕﾗﾘﾙﾚﾜｦﾝ',
    hiragana: 'あいうえおかきくけこさしすたちつてなにぬねはひほまみむめやゆらりるれわをん',
    latin: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    binary: '01',
};

/**
 * 預設主題配置
 */
export const THEMES: Record<ThemeName, Theme> = {
    classic: {
        name: 'classic',
        speedMultiplier: 1,
        colors: {
            primary: '#00FF00',
            secondary: '#00BB00',
            background: '#000000',
        },
        characterSet: 'katakana',
    },
    purple: {
        name: 'purple',
        speedMultiplier: 1,
        colors: {
            primary: '#BB00FF',
            secondary: '#7700BB',
            background: '#000000',
        },
        characterSet: 'hiragana',
    },
    neon: {
        name: 'neon',
        speedMultiplier: 1.2,
        colors: {
            primary: '#00FFFF',
            secondary: '#FF00FF',
            background: '#0a0a1a',
        },
        characterSet: 'latin',
    },
    matrix: {
        name: 'matrix',
        speedMultiplier: 0.8,
        colors: {
            primary: '#00FF00',
            secondary: '#00AA00',
            background: '#000000',
        },
        characterSet: 'katakana',
    },
};

/**
 * 預設配置
 */
export const DEFAULT_CONFIG: Config = {
    speedMultiplier: 1,
    densityMultiplier: 1,
    fontSize: 16,
    spawnRate: 0.95,
    characterSet: 'katakana',
    colors: {
        primary: '#00FF00',
        secondary: '#00BB00',
        background: '#000000',
    },
    volume: 0.5,
    isMuted: false,
};
