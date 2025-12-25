# 快速開始指南

## 🎮 啟動遊戲

### 方法 1：使用開發服務器（推薦）

```bash
# 啟動開發服務器（會自動構建和監視代碼變更）
bun run dev
```

然後在瀏覽器打開: **http://localhost:3000**

### 方法 2：單獨構建後使用服務器

```bash
# 1. 構建遊戲
bun run build

# 2. 啟動服務器
bun run server
```

然後在瀏覽器打開: **http://localhost:3000**

### 方法 3：使用其他 HTTP 服務器

如果您有其他 HTTP 服務器，可以在項目根目錄運行：

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (http-server)
npx http-server

# Node.js (serve)
npx serve
```

## 🎮 遊戲控制

- **鼠標移動** 或 **← →** 箭頭鍵：移動檔板
- **空格 (Space)**：開始遊戲 / 暫停
- **P 鍵**：暫停/繼續遊戲
- **R 鍵**：重置遊戲

## 🎯 遊戲目標

1. 打擊上方的磚塊
2. 每擊中一個磚塊得 10 分
3. 摧毀所有磚塊完成遊戲
4. 球落出螢幕時失去一條生命
5. 3 條生命後遊戲結束

## 🔧 開發命令

```bash
# 開發模式（監視代碼變更 + 自動構建 + 服務器）
bun run dev

# 構建生產版本
bun run build

# 運行單元測試
bun test

# 監視模式運行測試
bun test --watch

# 代碼格式化
bun run format

# 檢查代碼格式
bun run format:check

# 運行 ESLint
bun run lint
```

## 📊 測試

運行單元測試（33 項）：

```bash
bun test
```

預期結果：
```
 33 pass
 0 fail
```

## 🚀 構建優化

生產構建大小：**21.89 KB**（未壓縮）

## ⚠️ 常見問題

### 問題：CORS 錯誤
**解決方案**：確保使用 HTTP 服務器而不是直接打開 file://。使用 `bun run dev` 或 `bun run server`。

### 問題：遊戲加載不出來
**解決方案**：
1. 確保已運行 `bun run build`
2. 檢查瀏覽器控制台是否有錯誤信息
3. 嘗試刷新頁面 (Ctrl+F5 或 Cmd+Shift+R)

### 問題：無法移動檔板
**解決方案**：
- 確保鼠標在遊戲 Canvas 上方
- 或使用箭頭鍵: ← → 鍵
- 或使用 A / D 鍵

### 問題：遊戲運行很慢
**解決方案**：
- 關閉瀏覽器的其他標籤
- 禁用瀏覽器擴展
- 嘗試使用不同的瀏覽器

## 📱 瀏覽器支持

- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Opera

## 📁 項目結構

```
breakout-claude/
├── src/               # 源代碼
├── dist/              # 構建輸出
├── index.html         # 遊戲入口頁面
├── server.ts          # 開發服務器
├── package.json       # 依賴配置
└── tsconfig.json      # TypeScript 配置
```

## 📚 詳細文檔

- 查看 [README.md](./README.md) 了解詳細信息
- 查看 [openspec/project.md](./openspec/project.md) 了解項目配置
- 查看 [openspec/changes/add-breakout-game/](./openspec/changes/add-breakout-game/) 了解開發規格

## 🐛 報告問題

如遇到問題，請檢查：

1. 瀏覽器開發者工具的控制台 (F12)
2. 服務器終端的輸出信息
3. 網絡標籤看是否有加載失敗

## 🎓 學習資源

- 遊戲邏輯在 `src/game/game.ts`
- 物理系統在 `src/physics/`
- 遊戲物體在 `src/game-objects/`
- 單元測試在 `src/**/*.test.ts`

---

享受遊戲！🎮
