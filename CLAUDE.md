# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 專案概述

這是一個兒童遊戲專案集合，包含多個為 3-10 歲兒童設計的教育性互動遊戲。所有遊戲皆以繁體中文為主要語言。

## 專案結構

這是一個多專案的 monorepo，每個子目錄都是一個獨立的遊戲專案：

| 專案 | 技術棧 | 啟動指令 |
|------|--------|----------|
| `little-pony-adventure` | React Native + Expo + TypeScript | `bun run start` |
| `breakout-claude` | TypeScript + Canvas API + Bun | `bun run dev` |
| `ball` | TypeScript + Vite + Matter.js | `bun run dev` |
| `matrix-claude` | TypeScript + Bun | `bun run dev` |
| `memory-card-game-for-kids` | 純前端 HTML/JS | `bun run dev` |
| `kids-keyboard-fun` | 純前端 HTML/JS | `bun run dev` |
| `kids-animal-adventure` | 純前端 HTML/JS | `python3 -m http.server 3000` |
| `balloon-popper` | HTML/JS + Bun server | `bun run dev` |
| `spot-the-difference` | HTML/JS + Bun server | `bun run dev` |
| `tidy-up-game` | 純前端 HTML/JS | `bunx serve .` |
| `color-shape-helper` | 純前端 HTML/JS | `bun run dev` |

## 常用指令

進入各專案目錄後執行：

```bash
# 開發模式（大多數專案）
bun run dev

# TypeScript 專案建置
bun run build

# 測試（支援測試的專案）
bun test

# Expo 專案（little-pony-adventure）
bun run start      # 啟動 Expo
bun run web        # 啟動網頁版
bun test           # 執行測試
bun run lint       # ESLint 檢查
bun run typecheck  # TypeScript 型別檢查
```

## 技術架構類型

### 1. 純前端遊戲（HTML/CSS/JS）
- `tidy-up-game`、`balloon-popper`、`kids-keyboard-fun`、`kids-animal-adventure`、`color-shape-helper`
- 無需建置步驟，直接使用靜態檔案伺服器

### 2. TypeScript + Bun 遊戲
- `breakout-claude`、`matrix-claude`
- 使用 Bun 進行建置和開發伺服器
- 使用 Canvas API 進行渲染

### 3. Vite + TypeScript 遊戲
- `ball`（使用 Matter.js 物理引擎）
- 使用 Tailwind CSS

### 4. React Native + Expo 應用
- `little-pony-adventure`
- 完整的行動應用架構，包含 Redux、React Navigation
- 支援 Web、iOS、Android

## 兒童遊戲設計原則

設計新遊戲時請遵循 `docs/game-design-guide.md` 中的原則：
- 操作簡單（點擊和簡單拖放）
- 即時視覺與聲音回饋
- 正向鼓勵，避免負面懲罰
- 色彩鮮豔、元素夠大
- 每局 2-5 分鐘
- 無文字依賴，使用圖像和聲音

## OpenSpec 專案

部分專案（`breakout-claude`、`ball`、`matrix-claude`）使用 OpenSpec 管理變更提案。涉及這些專案的架構變更時，請參閱 `openspec/AGENTS.md`。
