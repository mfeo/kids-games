# Project Context

## Purpose
打造「Matrix Codex」互動體驗，提供可重複使用的數位雨（Matrix Digital Rain）動畫與相關視覺特效，讓遊戲或網站能快速嵌入具備賽博龐克氛圍的背景與轉場效果。

## Tech Stack
- TypeScript：提供靜態型別與現代語法，確保渲染邏輯可靠
- Bun：作為套件管理、打包與測試執行環境
- HTML5 Canvas API：以 2D Canvas 為主進行字元雨渲染
- WebGL（規劃中）：針對高階特效或粒子運算的潛在升級路線

## Project Conventions

### Code Style
- 採用 ESLint + Prettier（Bun 版本）維持程式碼一致性
- 兩空白縮排、保留分號、使用單引號
- 檔案與模組命名使用 kebab-case，類別與型別使用 PascalCase，函式與變數使用 camelCase

### Architecture Patterns
- `src/` 以職責拆分：`renderer/`（渲染核心）、`streams/`（資料流與字符生成）、`ui/`（控制介面）
- 採用組合式設計，渲染器提供可插拔的效果模組（字體、顏色、速度）
- 預留設定物件（`MatrixRainConfig`）以支援主題化與外部控制

### Testing Strategy
- 使用 `bun test` 驗證資料生成（字元串）、渲染排程（tick）與效能相關工具函式
- 導入視覺回歸測試規劃（待定），以截圖比對關鍵畫面
- 對效能敏感模組（例如粒子緩存）進行基準測試並納入 CI 報告

### Git Workflow
- 採用 `main`（生產）、`develop`（整合）、`feature/*`（功能）、`hotfix/*`（緊急修復）分支策略
- 完成每個微小變更後立即提交，遵循 `<類型>: <描述>` 的繁體中文訊息格式
- Commit 類型包含 feat、fix、refactor、docs、style、test、chore

## Domain Context
- Matrix 數位雨由垂直字元流組成，需模擬隨機速度、字元替換與亮度漸層
- 支援可設定的語系字元集（英數、片假名、自訂符號）
- 需考量背景對比與可讀性，避免干擾前景 UI

## Important Constraints
- 目標在桌面瀏覽器維持 60 FPS，行動裝置至少 30 FPS
- 帶入動態設定時需避免主執行緒阻塞，必要時使用 Web Worker
- 對第三方字體需確認授權，預設採用開源字型

## External Dependencies
- 尚未整合外部服務；未來若加入音訊或遙測，須事先更新本節說明
