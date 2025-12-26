# 兒童遊戲樂園

為 3-10 歲兒童設計的教育性互動遊戲專案集合。

## 快速開始

```bash
# 啟動統一遊戲入口
cd launcher && bun run dev

# 開啟瀏覽器
open http://localhost:4000
```

## 專案結構

```
games/
├── launcher/           # 統一遊戲啟動器
├── docs/               # 設計文件
│   └── game-design-guide.md
├── [遊戲專案]/
└── README.md
```

## 遊戲清單

### 純靜態遊戲（無需建置）

| 遊戲 | 說明 | 年齡 |
|------|------|------|
| `balloon-popper` | 點擊氣球 | 4-6 |
| `spot-the-difference` | 找不同 | 4-6 |
| `kids-keyboard-fun` | 鍵盤學習 | 4-6 |
| `color-shape-helper` | 顏色形狀認知 | 3-5 |
| `tidy-up-game` | 整理遊戲 | 3-5 |
| `memory-card-game-for-kids` | 記憶配對 | 4+ |
| `kids-animal-adventure` | 動物冒險 | 4-5 |

### TypeScript + Bun 遊戲

| 遊戲 | 說明 | 年齡 |
|------|------|------|
| `breakout-claude` | 經典打磚塊 | 5+ |
| `matrix-claude` | 數字矩陣 | 6+ |
| `matrix-codex` | 進階數字矩陣 | 6+ |

### TypeScript + Vite 遊戲

| 遊戲 | 說明 | 年齡 |
|------|------|------|
| `ball` | 物理引擎球球遊戲 | 6+ |
| `breakout-codex` | 進階打磚塊 | 5+ |

## 開發指令

```bash
# 進入任一遊戲專案
cd <遊戲目錄>

# 開發模式
bun run dev

# 建置（TypeScript 專案）
bun run build

# 測試
bun test
```

## 新增遊戲

### 方法一：自動探索

1. 在 `games/` 下建立新目錄
2. 確保有 `package.json` 和 `index.html`
3. 重新啟動 launcher，遊戲自動出現

### 方法二：手動設定

編輯 `launcher/games.json`：

```json
{
  "id": "new-game",
  "name": "新遊戲",
  "description": "遊戲描述",
  "path": "new-game",
  "type": "static",
  "category": "puzzle",
  "ageGroup": "4-6"
}
```

## 相關文件

- [遊戲設計指南](docs/game-design-guide.md) - 兒童遊戲設計原則與點子
- [Launcher 架構](launcher/DESIGN.md) - 統一啟動器技術規格
