# 打磚塊遊戲 (Breakout Game)

一款用 TypeScript 和 Canvas API 開發的經典打磚塊遊戲。

## 功能特性

- ✅ 完整的遊戲邏輯系統
- ✅ 物理引擎和碰撞檢測
- ✅ 計分和生命值系統
- ✅ 鍵盤和滑鼠控制
- ✅ 響應式設計
- ✅ 60 FPS 遊戲迴圈
- ✅ 單元測試（33 項通過）

## 系統需求

- Node.js 18+ 或 Bun 1.0+
- 現代瀏覽器（Chrome, Firefox, Safari, Edge）

## 安裝和運行

### 使用 Bun（推薦）

```bash
# 安裝依賴
bun install

# 開發模式
bun run dev

# 構建生產版本
bun run build

# 運行測試
bun test
```

### 使用 npm

```bash
# 安裝依賴
npm install

# 構建
npm run build
```

## 遊戲規則

1. **目標**: 打擊所有磚塊以完成遊戲
2. **控制**:
   - 鼠標移動或 **← →** 箭頭鍵：移動檔板
   - **空格**：開始遊戲 / 暫停
   - **P**：暫停/繼續
   - **R**：重置遊戲
3. **計分**: 每擊中一個磚塊得 10 分
4. **生命**: 初始 3 條生命，球掉出螢幕失去一條

## 項目結構

```
src/
├── types/                 # TypeScript 類型定義
│   ├── game-state.ts     # 遊戲狀態和配置
│   ├── game-object.ts    # 遊戲物體接口
│   └── vector.ts         # 向量類型
├── physics/              # 物理引擎
│   ├── vector2d.ts       # 向量類和工具
│   ├── vector2d.test.ts  # 向量測試
│   ├── collision-detector.ts  # 碰撞檢測
│   └── collision-detector.test.ts  # 碰撞測試
├── game/                 # 遊戲邏輯層
│   ├── game.ts          # 主遊戲類
│   └── score-manager.ts # 計分管理
├── game-objects/         # 遊戲物體
│   ├── ball.ts          # 球體類
│   ├── paddle.ts        # 檔板類
│   ├── brick.ts         # 磚塊類
│   └── brick-grid.ts    # 磚塊網格管理
├── input/               # 輸入系統
│   └── input-handler.ts # 鍵盤和滑鼠輸入
├── renderer/            # 渲染系統（在 Game 類中實現）
├── utils/               # 工具
│   └── constants.ts     # 遊戲常數
└── index.ts             # 入口點
```

## 技術棧

- **語言**: TypeScript
- **構建工具**: Bun
- **渲染**: Canvas 2D API
- **測試**: Vitest/Bun 原生測試
- **代碼格式**: Prettier
- **版本控制**: Git

## 物理系統

### 碰撞檢測

- **AABB 碰撞**: 用於球與磚塊、邊界碰撞
- **圓形碰撞**: 用於球與檔板碰撞
- **邊界檢測**: 偵測球是否掉出螢幕

### 物理計算

- 基於速度的位置更新
- Delta Time 獨立的運動
- 碰撞後的速度反轉
- 檔板位置影響球的水平速度

## 遊戲狀態

- `READY`: 等待遊戲開始
- `PLAYING`: 遊戲進行中
- `PAUSED`: 遊戲暫停
- `GAME_OVER`: 遊戲結束

## 測試

項目包含 33 項單元測試，覆蓋核心物理系統：

```bash
# 運行所有測試
bun test

# 運行特定測試
bun test vector2d

# 監視模式
bun test --watch
```

### 測試覆蓋

- Vector2D 類：向量運算、長度、點積、正規化
- 碰撞檢測：AABB、圓形、邊界碰撞
- 碰撞面判斷：上、下、左、右邊

## 構建和部署

```bash
# 構建生產版本
bun run build

# 輸出
dist/
└── index.js (21.89 KB)
```

在 `index.html` 中引入構建後的 `dist/index.js` 即可在瀏覽器中運行。

## 代碼規範

- **命名**:
  - 類: PascalCase (例: `Game`, `Ball`)
  - 函數/變數: camelCase (例: `updatePosition`)
  - 常數: UPPER_SNAKE_CASE (例: `CANVAS_WIDTH`)
- **文件**: kebab-case (例: `game-state.ts`)
- **格式**: Prettier 自動格式化

## 未來改進

- [ ] 多個難度關卡
- [ ] 特殊物品（速度提升、擴大檔板等）
- [ ] 音效和音樂
- [ ] 動畫和粒子效果
- [ ] 觸摸支持（移動設備）
- [ ] 排行榜（使用 LocalStorage）
- [ ] 暫停菜單 UI

## 性能指標

- **目標 FPS**: 60
- **構建大小**: ~22 KB（未壓縮）
- **測試數量**: 33 項（100% 通過）

## 開發者指南

### 添加新功能

1. 在 `openspec/changes/` 中創建新的變更提案
2. 編寫規格和任務清單
3. 按規格實現功能
4. 編寫相關測試
5. 提交 Git commit

### 調試

瀏覽器開發者工具：

```javascript
// 在控制台中存取遊戲
// (需要 index.ts 中暴露 GameApp 實例)
```

## 貢獻

遵循 CLAUDE.md 中的開發流程：

1. 開始新任務時使用 TodoWrite 追蹤進度
2. 每完成一個功能立即進行 git commit
3. 所有 commit 使用中文提交訊息
4. 確保測試通過（`bun test`）

## 許可證

MIT

## 作者

使用 Claude Code 開發

---

**最後更新**: 2025-10-18
**版本**: 0.1.0 (MVP)
