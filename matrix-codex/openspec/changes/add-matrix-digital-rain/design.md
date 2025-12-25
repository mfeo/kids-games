## 架構概述
- `MatrixRainRenderer`：負責掌握 Canvas 繪圖上下文、時間迴圈與字元流清單。
- `GlyphStream`：封裝單一垂直字元流的狀態（位置、速度、尾巴亮度）並負責重生邏輯。
- `MatrixRainConfig`：外部設定介面，控制字元集、顏色、速度範圍、尾巴衰減與裝置降級策略。

## 更新流程
1. `MatrixRainRenderer.start()` 會建立 `requestAnimationFrame` 迴圈。
2. 每次更新時：
   - 計算與上一幀的時間差（預期 16ms）。
   - 針對每個 `GlyphStream` 更新 y 位置與尾巴光度。
   - 若字元流超出畫布則重置到頂部並重新挑選字元。
3. 將最新字元與尾巴亮度繪製到 Canvas。

## 設定與主題
- `MatrixRainConfig` 透過 `resolveMatrixRainConfig` 套用預設值並允許覆寫。
- 預設主題：桌面使用全彩漸層、行動端降低列數與尾巴長度以確保效能。
- 支援動態更新：`renderer.updateConfig(newConfig)` 觸發重新建立流與配色。

## 效能考量
- 使用預先建立的字元緩存陣列，避免每幀重新隨機抽字。
- 透過 `deltaTime` 控制更新速度，確保不同 FPS 下維持一致落下速度。
- 提供 `stop()` 釋放動畫迴圈並清理資源，避免閒置佔用 CPU。
