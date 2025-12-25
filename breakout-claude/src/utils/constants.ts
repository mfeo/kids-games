/**
 * 遊戲常數定義
 */

// Canvas 配置
export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;

// 遊戲初始配置
export const INITIAL_LIVES = 3;
export const INITIAL_SCORE = 0;
export const TARGET_FPS = 60;
export const FRAME_TIME = 1 / TARGET_FPS; // 約 16.67ms

// 檔板配置
export const PADDLE_WIDTH = 100;
export const PADDLE_HEIGHT = 15;
export const PADDLE_SPEED = 400; // 像素/秒
export const PADDLE_Y = CANVAS_HEIGHT - 30;

// 球體配置
export const BALL_RADIUS = 6;
export const BALL_SPEED = 300; // 初始速度（像素/秒）
export const MAX_BALL_SPEED = 500;
export const BALL_START_X = CANVAS_WIDTH / 2;
export const BALL_START_Y = PADDLE_Y - PADDLE_HEIGHT - BALL_RADIUS - 10;

// 磚塊配置
export const BRICK_WIDTH = 75;
export const BRICK_HEIGHT = 15;
export const BRICK_ROWS = 5;
export const BRICK_COLS = 10;
export const BRICK_PADDING = 5;
export const BRICK_TOP_OFFSET = 30;

// 分數配置
export const BRICK_POINTS = 10;

// 顏色配置
export const COLORS = {
  background: '#000000',
  ball: '#FFFFFF',
  paddle: '#00FF00',
  brick: [
    '#FF0000', // 紅色
    '#FF7F00', // 橙色
    '#FFFF00', // 黃色
    '#00FF00', // 綠色
    '#0000FF', // 藍色
  ],
  text: '#FFFFFF',
};

// UI 配置
export const FONT_SIZE_SCORE = 24;
export const FONT_SIZE_MESSAGE = 32;
export const FONT_FAMILY = 'Arial, sans-serif';
