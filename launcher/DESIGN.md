# 遊戲啟動器設計文件

## 概述

建立一個統一的首頁系統，用於瀏覽和啟動 `games/` 目錄下的所有遊戲專案。系統採用設定檔 + 自動探索的混合模式，兼顧靈活性與便利性。

**核心特色**：單一伺服器統一啟動所有遊戲，透過 URL 路徑路由存取不同遊戲。

---

## 遊戲專案分類

根據技術架構，現有遊戲分為以下類型：

### 純靜態遊戲（7 個）

無需建置，直接提供 HTML/CSS/JS 檔案。

| 遊戲 | 入口檔案 | 說明 |
|------|----------|------|
| balloon-popper | index.html | 點擊氣球 |
| spot-the-difference | index.html | 找不同 |
| kids-keyboard-fun | index.html | 鍵盤學習 |
| color-shape-helper | color-shape-game.html | 顏色形狀 |
| tidy-up-game | index.html | 整理遊戲 |
| memory-card-game-for-kids | src/index.html | 記憶配對 |
| kids-animal-adventure | index.html | 動物冒險 |

### 需編譯遊戲 - Bun（3 個）

使用 TypeScript，需要 `bun build` 編譯。

| 遊戲 | 原始碼 | 輸出目錄 |
|------|--------|----------|
| matrix-claude | src/ | dist/ 或 public/ |
| matrix-codex | src/ | dist/ |
| breakout-claude | src/ | dist/ |

### 需編譯遊戲 - Vite（2 個）

使用 TypeScript + Vite，需要 `vite build` 編譯。

| 遊戲 | 說明 |
|------|------|
| breakout-codex | TypeScript + Tailwind |
| ball | TypeScript + Matter.js |

---

## 統一啟動架構

### 設計理念

採用**單一伺服器 + 路徑路由**模式：

```
http://localhost:4000/                      → 首頁（遊戲列表）
http://localhost:4000/balloon-popper/       → 氣球遊戲
http://localhost:4000/tidy-up-game/         → 整理遊戲
http://localhost:4000/breakout-claude/      → 打磚塊（從 dist/ 提供）
http://localhost:4000/api/games             → 遊戲清單 API
```

### 優點

- **單一端口**：所有遊戲共用 port 4000，無端口衝突
- **一鍵啟動**：`bun run dev` 啟動全部遊戲
- **易於部署**：可直接部署到靜態主機或容器
- **自動建置**：啟動時自動編譯 TypeScript 遊戲

---

## 目錄結構

```
kids-games/
├── launcher/
│   ├── index.html          # 首頁 UI
│   ├── style.css           # 樣式
│   ├── app.js              # 前端邏輯
│   ├── server.ts           # Bun 伺服器
│   ├── games.json          # 遊戲設定檔（可選覆蓋）
│   ├── thumbnails/         # 遊戲預覽圖
│   │   ├── balloon-popper.png
│   │   ├── tidy-up-game.png
│   │   └── ...
│   └── package.json
├── balloon-popper/
├── tidy-up-game/
├── breakout-claude/
└── ...（其他遊戲專案）
```

---

## 設定檔格式

### games.json

```json
{
  "port": 4000,
  "autoDiscover": true,
  "autoBuild": true,
  "games": [
    {
      "id": "balloon-popper",
      "name": "氣球波波",
      "nameEn": "Balloon Popper",
      "description": "點擊氣球把它們戳破的遊戲",
      "path": "balloon-popper",
      "type": "static",
      "entry": "index.html",
      "category": "casual",
      "ageGroup": "4-6",
      "thumbnail": "balloon-popper.png",
      "enabled": true
    },
    {
      "id": "breakout-claude",
      "name": "打磚塊",
      "description": "經典打磚塊遊戲",
      "path": "breakout-claude",
      "type": "bun",
      "entry": "index.html",
      "buildCmd": "bun run build",
      "distDir": "dist",
      "category": "action",
      "ageGroup": "5+"
    },
    {
      "id": "ball",
      "name": "球組合樂園",
      "description": "物理引擎遊戲",
      "path": "ball",
      "type": "vite",
      "buildCmd": "bun run build",
      "distDir": "dist",
      "category": "casual",
      "ageGroup": "6+"
    },
  ]
}
```

### 欄位說明

| 欄位 | 類型 | 必填 | 說明 |
|------|------|------|------|
| `id` | string | 是 | 遊戲唯一識別碼（通常與目錄名相同） |
| `name` | string | 是 | 遊戲名稱（繁體中文） |
| `nameEn` | string | 否 | 英文名稱 |
| `description` | string | 是 | 簡短描述 |
| `path` | string | 是 | 相對於 games/ 的目錄路徑 |
| `type` | string | 否 | 遊戲類型：`static`、`bun`、`vite`、`external`，預設 `static` |
| `entry` | string | 否 | 入口檔案，預設 `index.html` |
| `buildCmd` | string | 否 | 建置指令（type 為 bun/vite 時使用） |
| `distDir` | string | 否 | 建置輸出目錄，預設 `dist` |
| `externalUrl` | string | 否 | 外部連結（type 為 external 時使用） |
| `category` | string | 否 | 分類：`casual`、`puzzle`、`education`、`action`、`adventure` |
| `ageGroup` | string | 否 | 適合年齡，如 `3-5`、`4+` |
| `thumbnail` | string | 否 | 預覽圖檔名 |
| `enabled` | boolean | 否 | 是否啟用，預設 `true` |

### 遊戲類型說明

| type | 說明 | 檔案來源 |
|------|------|----------|
| `static` | 純靜態檔案 | 直接從 `path/` 提供 |
| `bun` | 需 Bun 編譯 | 從 `path/distDir/` 提供，啟動時自動建置 |
| `vite` | 需 Vite 編譯 | 從 `path/distDir/` 提供，啟動時自動建置 |
| `external` | 外部應用 | 顯示連結，不由本伺服器提供 |

---

## 自動探索機制

當遊戲未在 `games.json` 中定義時，伺服器會自動掃描目錄：

### 探索流程

```
1. 掃描 games/ 下所有子目錄
2. 檢查是否存在 package.json
3. 讀取 package.json 的 name、description
4. 檢測入口檔案（優先順序）：
   - index.html
   - src/index.html
   - public/index.html
   - *.html（單一 HTML 檔案）
5. 自動分配端口（從 portRange 中選取未使用的）
6. 產生遊戲項目，補充預設值
```

### 合併規則

- `games.json` 中的設定優先
- 自動探索的遊戲會補充到清單中
- 可在 `games.json` 設定 `"autoDiscover": false` 關閉自動探索

---

## 伺服器 API 設計

### 端點

| 方法 | 路徑 | 說明 |
|------|------|------|
| GET | `/` | 首頁 HTML |
| GET | `/api/games` | 取得遊戲清單（JSON） |
| GET | `/api/games/:id` | 取得單一遊戲資訊 |
| GET | `/:gameId/*` | 遊戲靜態檔案（路徑路由） |
| GET | `/thumbnails/:file` | 遊戲預覽圖 |

### 路徑路由邏輯

```typescript
// server.ts 核心路由邏輯
async function handleGameRequest(gameId: string, subPath: string) {
  const game = games.find(g => g.id === gameId);
  if (!game) return new Response("Game not found", { status: 404 });

  // 決定檔案來源目錄
  let baseDir: string;
  switch (game.type) {
    case "static":
      baseDir = `../${game.path}`;
      break;
    case "bun":
    case "vite":
      baseDir = `../${game.path}/${game.distDir || "dist"}`;
      break;
    case "external":
      return Response.redirect(game.externalUrl);
  }

  // 處理入口檔案
  const filePath = subPath === "/" || subPath === ""
    ? `${baseDir}/${game.entry || "index.html"}`
    : `${baseDir}${subPath}`;

  return new Response(Bun.file(filePath));
}
```

### 回應格式

```json
// GET /api/games
{
  "success": true,
  "games": [
    {
      "id": "balloon-popper",
      "name": "氣球波波",
      "description": "點擊氣球把它們戳破的遊戲",
      "url": "/balloon-popper/",
      "thumbnail": "/thumbnails/balloon-popper.png",
      "type": "static",
      "category": "casual",
      "ageGroup": "4-6"
    },
  ]
}
```

---

## 自動建置流程

### 啟動時建置

當 `autoBuild: true` 時，伺服器啟動前會自動建置需要編譯的遊戲：

```typescript
// build.ts
async function buildAllGames() {
  const gamesToBuild = games.filter(g =>
    g.type === "bun" || g.type === "vite"
  );

  console.log(`🔨 建置 ${gamesToBuild.length} 個遊戲...`);

  for (const game of gamesToBuild) {
    console.log(`  📦 ${game.name}...`);
    const proc = Bun.spawn(game.buildCmd.split(" "), {
      cwd: `../${game.path}`,
      stdout: "inherit",
      stderr: "inherit"
    });
    await proc.exited;
  }

  console.log("✅ 建置完成");
}
```

### 建置腳本

```bash
# scripts/build-all.sh
#!/bin/bash
set -e

echo "🔨 建置所有遊戲..."

# Bun 專案
for dir in breakout-claude matrix-claude matrix-codex; do
  echo "📦 Building $dir..."
  (cd ../$dir && bun run build)
done

# Vite 專案
for dir in ball breakout-codex; do
  echo "📦 Building $dir..."
  (cd ../$dir && bun run build)
done

echo "✅ 全部建置完成"
```

---

## 前端 UI 設計

### 首頁佈局

```
┌─────────────────────────────────────────────────────────┐
│  🎮 兒童遊戲樂園                        [分類篩選 ▼]    │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐   │
│  │  🎈    │  │  🧹    │  │  🧱    │  │  🐻    │   │
│  │         │  │         │  │         │  │         │   │
│  │ 氣球波波│  │ 整理遊戲│  │打磚塊遊戲│  │動物冒險 │   │
│  │  4-6歲  │  │  3-5歲  │  │  5+歲   │  │  4-5歲  │   │
│  │ [開始]  │  │ [開始]  │  │ [開始]  │  │ [開始]  │   │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘   │
│                                                         │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐   │
│  │  🎹    │  │  🃏    │  │  🔍    │  │  🐴    │   │
│  │         │  │         │  │         │  │         │   │
│  │鍵盤樂園 │  │記憶配對 │  │哪裡不同 │  │小馬冒險 │   │
│  │  4-6歲  │  │  4+歲   │  │  4-6歲  │  │ 3-10歲  │   │
│  │ [開始]  │  │ [開始]  │  │ [開始]  │  │ [開始]  │   │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### UI 特性

- **響應式設計**：支援桌面、平板、手機
- **大型卡片**：適合兒童點擊
- **分類篩選**：依類型或年齡篩選
- **視覺回饋**：hover 時卡片放大
- **無障礙**：支援鍵盤導航

### 技術選擇

- 純 HTML/CSS/JavaScript（無框架）
- CSS Grid 佈局
- CSS 動畫效果
- 本地儲存記錄最近遊玩

---

## 端口配置

採用統一伺服器架構，只需要一個端口：

| 服務 | 端口 | 說明 |
|------|------|------|
| 統一伺服器 | 4000 | 首頁 + 所有遊戲 |

### 端口可配置

可透過環境變數或設定檔調整：

```bash
# 使用環境變數
PORT=3000 bun run dev

# 或在 games.json 中設定
{
  "port": 4000
}
```

---

## 擴充新遊戲

### 方法一：自動探索（最簡單）

1. 在 `games/` 下建立新遊戲目錄
2. 確保有 `package.json` 和 `index.html`
3. 重新整理首頁，遊戲自動出現

### 方法二：手動設定（完整控制）

1. 在 `games.json` 的 `games` 陣列中新增項目：

```json
{
  "id": "new-game",
  "name": "新遊戲",
  "description": "遊戲描述",
  "path": "new-game",
  "category": "puzzle",
  "ageGroup": "4-6"
}
```

2. （可選）在 `thumbnails/` 放入預覽圖 `new-game.png`

---

## 未來擴充

### Phase 2 功能

- [ ] 遊戲伺服器管理（啟動/停止）
- [ ] 遊戲使用統計
- [ ] 家長控制面板
- [ ] 遊玩時間限制

### Phase 3 功能

- [ ] 使用者帳戶系統
- [ ] 遊戲進度同步
- [ ] 成就系統
- [ ] 多語言支援

---

## 技術規格

| 項目 | 選擇 |
|------|------|
| 執行環境 | Bun |
| 伺服器 | Bun.serve() |
| 前端 | 純 HTML/CSS/JS |
| 設定格式 | JSON |
| 樣式 | CSS Grid + Flexbox |

---

## 啟動指令

### 開發模式

```bash
cd launcher
bun run dev
```

啟動後：
- 首頁：http://localhost:4000
- 遊戲：http://localhost:4000/balloon-popper/
- API：http://localhost:4000/api/games

### 生產建置

```bash
cd launcher

# 建置所有遊戲
bun run build:games

# 啟動生產伺服器
bun run start
```

### package.json 腳本

```json
{
  "scripts": {
    "dev": "bun run build:games && bun run server.ts",
    "start": "bun run server.ts",
    "build:games": "bun run scripts/build-all.ts",
    "build:games:parallel": "bun run scripts/build-all.ts --parallel"
  }
}
```

---

## 完整啟動流程

```
┌─────────────────────────────────────────────────────────────┐
│                    bun run dev                               │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. 讀取 games.json 設定                                     │
│         ↓                                                    │
│  2. 自動探索未設定的遊戲                                      │
│         ↓                                                    │
│  3. 建置需編譯的遊戲 (type: bun/vite)                         │
│     ├── breakout-claude  → bun run build                     │
│     ├── matrix-claude    → bun run build                     │
│     ├── ball            → bun run build                      │
│     └── breakout-codex  → bun run build                      │
│         ↓                                                    │
│  4. 啟動統一伺服器 (port 4000)                                │
│         ↓                                                    │
│  5. 就緒！所有遊戲可透過 URL 路徑存取                          │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```
