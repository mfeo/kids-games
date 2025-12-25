## ADDED Requirements
### Requirement: Matrix Rain Rendering Loop
Matrix Codex MUST 渲染連續落下的字元雨，維持穩定更新節奏並支援視窗尺寸調整。

#### Scenario: Desktop default animation
- **GIVEN** 應用程式啟動且載入預設配置
- **WHEN** 渲染器初始化畫布並開始更新迴圈
- **THEN** 每 16ms 更新至少一次畫面
- **AND** 針對每條字元流套用亮度漸層並在畫布底部重生

### Requirement: Configurable Glyph Streams
Matrix Codex MUST 允許外部設定字元集、速度、顏色與尾巴衰減，以符合不同主題需求。

#### Scenario: Apply custom config
- **GIVEN** 開發者提供 `MatrixRainConfig`（含字元集、速度、顏色、尾巴參數）
- **WHEN** 渲染器套用該組態並重新啟動
- **THEN** 字元流使用指定字元集顯示
- **AND** 字元落下速度與尾巴漸層符合設定值
- **AND** 主色調更新為提供的顏色方案
