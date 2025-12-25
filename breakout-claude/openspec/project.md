# Project Context

## Purpose
Breakout 是一款經典的打磚塊遊戲，玩家控制一個檔板反彈球體，打擊上方的磚塊以獲得分數。本專案實現一個功能完整的遊戲系統，包括遊戲邏輯、碰撞檢測、計分系統和使用者介面。

## Tech Stack
- **語言**: TypeScript / JavaScript
- **框架**: 待定（可選擇 Canvas API, Phaser, Babylon.js 等遊戲框架）
- **構建工具**: Bun（優先） 或 npm
- **測試框架**: Vitest 或 Jest
- **版本控制**: Git

## Project Conventions

### Code Style
- **命名規範**:
  - 類別/物件: PascalCase (例: `GameObject`, `BallPhysics`)
  - 函數/變數: camelCase (例: `updatePosition`, `ballRadius`)
  - 常數: UPPER_SNAKE_CASE (例: `MAX_LIVES`, `BALL_SPEED`)
  - 檔案名稱: kebab-case (例: `game-loop.ts`, `paddle-controller.ts`)
- **格式化**: 使用 Prettier 統一程式碼風格
- **註解**: 為複雜邏輯添加清晰的中文註解

### Architecture Patterns
- **遊戲迴圈**: 標準的 update-render 循環
- **物件導向**: 使用類別管理遊戲實體（球體、檔板、磚塊）
- **分層架構**:
  - 核心邏輯層: 物理運算、碰撞檢測
  - 遊戲狀態層: 遊戲狀態管理、計分、關卡
  - 渲染層: UI 和視覺呈現
  - 輸入層: 鍵盤/滑鼠控制

### Testing Strategy
- **單元測試**: 測試物理運算、碰撞檢測等獨立模組
- **整合測試**: 測試遊戲迴圈和系統交互
- **目標覆蓋率**: 核心邏輯 ≥80%

### Git Workflow
- **主分支**: main（穩定版本）
- **開發分支**: develop（開發主線）
- **功能分支**: feature/* （功能開發）
- **Commit 訊息格式**: `<類型>: <中文描述>`
  - 類型: feat（功能）、fix（修復）、refactor（重構）、test（測試）、docs（文件）

## Domain Context
**遊戲規則**:
- 玩家控制檔板反彈球體
- 球體擊中磚塊時磚塊消失，得分增加
- 打出所有磚塊完成關卡
- 球體落出螢幕則失去一條生命
- 生命歸零則遊戲結束

**遊戲元素**:
- **球體**: 移動、碰撞檢測、速度管理
- **檔板**: 跟隨滑鼠/鍵盤、邊界限制
- **磚塊**: 網格排列、耐久度、不同分值
- **物理**: 重力（可選）、碰撞回彈、速度衰減

## Important Constraints
- 遊戲必須在主流瀏覽器上運行（Chrome, Firefox, Safari）
- 幀率目標: 60 FPS
- 響應式設計: 支援不同螢幕尺寸
- 無外部伺服器依賴

## External Dependencies
- 目前規劃無外部依賴
- 未來可能集成: 排行榜服務、音效庫（如 Howler.js）
