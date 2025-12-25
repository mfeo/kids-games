# Project Context

## Purpose
打造一款面向 6-10 歲兒童的輕鬆物理小遊戲，透過可愛彈跳球的互動與挑戰關卡，培養反應力、預測能力與基礎物理概念。專案目標是提供流暢、易上手且可離線使用的網頁體驗，能在桌機與平板上順暢運行。

## Tech Stack
- TypeScript 5.x（嚴格型別，利於掌握遊戲狀態）
- Vite 5 作為開發與建置工具（快速編譯、HMR）
- HTML5 Canvas API（渲染遊戲場景）
- Tailwind CSS（快速建立一致的 UI 元件）
- Matter.js（處理球體與障礙物的 2D 物理模擬）

## Project Conventions

### Code Style
- ESLint（@typescript-eslint 推薦規則）＋ Prettier（2 空白縮排、單引號、必須加分號）
- 嚴格模式（`"use strict"`）與 TypeScript `strict: true`
- 檔案命名採 kebab-case，類別/構件使用 PascalCase，函式／變數使用 camelCase
- Public API 需撰寫 JSDoc／TSDoc，重要遊戲流程前加上簡短註解

### Architecture Patterns
- 以「場景（Scene）」為核心模組，每一場景管理自己的 Canvas、事件與 UI
- 將遊戲邏輯（GameLoop、Physics、Scoring）拆成可重複使用的 service/engine 類別
- 資料常數（如關卡設定、球的屬性）放在 `src/config/` 中集中管理
- UI 控制面板與畫面渲染分離，減少 Canvas 重新繪製負擔

### Testing Strategy
- Vitest 運行單元測試，涵蓋遊戲狀態機、計分與碰撞邏輯
- Playwright 進行關鍵互動 E2E 測試（例如拖曳、彈跳、通關條件）
- 提供手動測試清單（位於 `docs/testing.md`）涵蓋裝置尺寸、音效開關、無障礙檢查
- PR 必須通過 CI 中的 `npm run test` 與 `npm run lint`

### Git Workflow
- 採用 GitHub Flow：從 `main` 切出 `feature/<change-id>`，完成後送 PR
- Commit 採 Conventional Commits 格式（如 `feat: add combo scoring`）
- PR 需連結對應的 OpenSpec change-id，描述完成的任務與測試結果

## Domain Context
- 遊戲核心是控制一顆彈跳球躲避障礙並收集星星得分
- 關卡需在 90 秒內完成，失敗不會結束遊戲，而是給予補救提示
- 介面必須支援觸控（拖曳、滑動）與鍵盤（方向鍵、空白鍵）
- 遊戲語言預設繁體中文，並預留國際化字串檔（`i18n/zh-TW.json`）

## Important Constraints
- 所有資產需可離線載入，避免依賴外部 CDN
- 檔案打包後需維持在 5 MB 以下，適合學校平板環境
- 遵循 WCAG 2.1 AA：提供高對比模式與音效提示
- 高於 60 FPS 的渲染效能（在 iPad 第 6 代與 Chromebook 測試）

## External Dependencies
- Matter.js：2D 物理模擬
- Howler.js：簡化音效播放與管理
- LocalStorage：儲存玩家關卡進度與設定
