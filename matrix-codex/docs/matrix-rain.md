# Matrix Digital Rain 使用指南

MatrixRainRenderer 以 HTML Canvas 產生矩陣數位雨動畫，可依需求配置顏色、字元集與速度。

## 基本使用

```ts
import { MatrixRainRenderer, matrixRainPresets } from '../src/index.ts';

const canvas = document.querySelector('canvas')!;
const renderer = new MatrixRainRenderer(canvas, {
  config: matrixRainPresets.desktop
});

renderer.start();

// 在不需要時停止動畫
// renderer.stop();
```

## 自訂設定

```ts
import { MatrixRainRenderer } from '../src/index.ts';

const renderer = new MatrixRainRenderer(canvas, {
  config: {
    glyphs: '01XYZ',
    headColor: '#bdfcc9',
    tailColor: '#2bd67b',
    speed: { min: 80, max: 140 },
    tailLength: 18
  }
});
```

呼叫 `renderer.updateConfig(newConfig)` 可在執行中調整主題，或透過 `renderer.resize(width, height)` 配合視窗大小變動。

## 效能建議
- 桌面環境使用預設設定即可達成 60 FPS；行動裝置可使用 `profile: 'mobile'` 以降低 tail 長度與字體大小。
- 若畫布尺寸大於 1080p，建議降低字元列密度（提高 `columnSpacing`）。
- 長時間閒置時記得呼叫 `stop()`，避免 requestAnimationFrame 持續運作。

## 本地開發預覽
- 安裝 Bun 後，在專案根目錄執行 `bun run dev`，開發伺服器將於 `http://localhost:3000` 執行並自動編譯 `examples/basic.ts`。
- 修改 `examples/` 或 `src/` 內容會觸發增量編譯；重新整理頁面即可看到最新動畫。
