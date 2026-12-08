# 兒童遊戲樂園

為 3-10 歲兒童設計的教育性互動遊戲專案集合。所有遊戲皆以繁體中文為主要語言。

這是一個 monorepo（單一版本庫內存放多個彼此獨立的專案），每個子目錄都是一個可獨立執行的遊戲，各自擁有 `package.json` 與啟動指令。根目錄沒有共用的建置設定。

## 快速開始

```bash
# 啟動統一遊戲入口
cd launcher && bun run dev

# 開啟瀏覽器
open http://localhost:4000
```

## 專案結構

```
kids-games/
├── launcher/           # 統一遊戲啟動器
├── docs/               # 設計文件
│   └── game-design-guide.md
├── [遊戲專案]/
└── README.md
```

## 遊戲清單

啟動指令請在該遊戲目錄下執行。標示 `bun run start` 的專案未定義 `dev` script。

### 純靜態遊戲（HTML/CSS/JS，無需建置步驟）

| 遊戲 | 說明 | 年齡 | 啟動指令 | Port |
|------|------|------|----------|------|
| `balloon-popper` | 點擊氣球 | 4-6 | `bun run dev` | 見 `server.js` |
| `spot-the-difference` | 找不同 | 4-6 | `bun run dev` | 見 `server.js` |
| `kids-keyboard-fun` | 鍵盤學習 | 4-6 | `bun run dev` | 8000（`bun run serve`） |
| `color-shape-helper` | 顏色形狀認知 | 3-5 | `bun run dev` | Bun 內建 HTML server |
| `tidy-up-game` | 整理遊戲 | 3-5 | `bun run dev` | 3000 |
| `memory-card-game-for-kids` | 記憶配對 | 4+ | `bun run dev` | 8080 |
| `kids-animal-adventure` | 動物冒險 | 4-5 | `bun run dev` | 3000（`bun run start`） |
| `bopomofo-fun` | 注音符號學習 | 4-6 | `bun run dev` | 8080 |
| `bopomofo-wall` | 注音對照牆（點擊發音） | 4-6 | `bun run dev` | 8081 |
| `digital-coloring` | 數位著色 | 3-6 | `bun run start` | 8080 |
| `fruit-catcher` | 接水果 | 4-6 | `bun run start` | 8080 |

### TypeScript + Bun 遊戲

使用 Bun 進行建置與開發伺服器，以 Canvas API 渲染。

| 遊戲 | 說明 | 年齡 | 啟動指令 |
|------|------|------|----------|
| `breakout-claude` | 經典打磚塊 | 5+ | `bun run dev` |
| `matrix-claude` | 數字矩陣 | 6+ | `bun run dev` |
| `matrix-codex` | 進階數字矩陣 | 6+ | `bun run dev` |

### TypeScript + Vite 遊戲

| 遊戲 | 說明 | 年齡 | 啟動指令 | Port |
|------|------|------|----------|------|
| `ball` | 物理引擎球球遊戲（Matter.js + Tailwind CSS） | 6+ | `bun run dev` | 5173 |
| `breakout-codex` | 進階打磚塊 | 5+ | `bun run dev` | 5173 |

## 開發指令

```bash
# 進入任一遊戲專案
cd <遊戲目錄>

# 安裝相依套件（僅需要 node_modules 的專案，例如 ball、breakout-*、tidy-up-game）
bun install

# 開發模式
bun run dev

# 建置（TypeScript 專案）
bun run build

# 測試（支援測試的專案）
bun test
```

本專案採用 Bun 作為 JavaScript/TypeScript 的套件管理與執行工具：以 `bun install` 取代 `npm install`、`bun run <script>` 取代 `npm run <script>`、`bunx <package>` 取代 `npx <package>`。

## 兒童遊戲設計原則

設計新遊戲時請遵循 [`docs/game-design-guide.md`](docs/game-design-guide.md)：

- 操作簡單（點擊和簡單拖放）
- 即時視覺與聲音回饋
- 正向鼓勵，避免負面懲罰
- 色彩鮮豔、元素夠大
- 每局 2-5 分鐘
- 無文字依賴，使用圖像和聲音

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

## OpenSpec 專案

`ball`、`breakout-claude`、`breakout-codex`、`matrix-claude`、`matrix-codex` 使用 OpenSpec（一套以文件驅動的變更提案流程）管理架構變更。涉及這些專案的架構變更時，請參閱各專案下的 `openspec/AGENTS.md`。

## 相關文件

- [遊戲設計指南](docs/game-design-guide.md) - 兒童遊戲設計原則與點子
- [Launcher 架構](launcher/DESIGN.md) - 統一啟動器技術規格
- [區域網路開放指南](docs/wsl-lan-access.md) - 讓平板／手機連到本機遊戲伺服器（WSL2 + Windows 防火牆設定）

## License

Source code and original assets in this repository are released under the [MIT License](LICENSE).

Third-party recordings are not covered by the MIT License. They keep their original licenses, and each directory's `audio/README.md` records the source, license, and attribution:

| Directory | Source | License |
|-----------|--------|---------|
| `bopomofo-wall/audio/`, `sound-hide-and-seek/audio/` | Ministry of Education, Taiwan, Mandarin Phonetic Symbols Handbook — Open Components (2017) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `bopomofo-train/audio/`, `bopomofo-minimal-pairs/audio/`, `tone-magic-house/audio/` | Ministry of Digital Affairs, Taiwan, CNS11643 government character database | [Open Government Data License v1.0](https://data.gov.tw/license) |
