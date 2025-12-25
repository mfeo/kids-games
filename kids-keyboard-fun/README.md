# 🎯 兒童鍵盤樂園 - 動物字母園

一個專為4歲小朋友設計的互動式鍵盤學習遊戲，讓孩子們在玩樂中學習字母和認識動物。

## 🌟 遊戲特色

- **簡單直觀**：按任意字母鍵即可開始遊戲
- **即時回饋**：每次按鍵都有視覺動畫和音效
- **教育性質**：學習26個英文字母對應的可愛動物
- **鮮豔色彩**：吸引小朋友注意力的彩虹漸變背景
- **正向鼓勵**：沒有失敗概念，只有學習和成長
- **響應式設計**：支援桌面、平板和手機

## 🎮 遊戲玩法

1. 開啟 `index.html` 檔案
2. 按鍵盤上的任意字母鍵（A-Z）
3. 看看會出現什麼可愛的動物
4. 聽聽對應的音效
5. 繼續按其他字母探索更多動物

## 🎨 技術特點

- **純前端**：使用 HTML5、CSS3 和原生 JavaScript
- **Web Audio API**：動態生成音效，無需外部音檔
- **CSS 動畫**：豐富的視覺動畫效果
- **響應式設計**：適配各種螢幕尺寸
- **觸控支援**：平板和手機也能玩

## 📁 專案結構

```
kids-keyboard-fun/
├── index.html                 # 主頁面
├── src/
│   ├── app.js                 # 主應用程式
│   ├── assets/
│   │   └── styles.css         # 樣式表
│   ├── components/
│   │   └── animalData.js      # 動物資料
│   ├── services/
│   │   └── gameEngine.js      # 遊戲引擎
│   └── utils/
│       └── soundManager.js    # 聲音管理
├── docs/                      # 文件目錄
└── README.md                  # 專案說明
```

## 🚀 快速開始

### 方法一：直接開啟（推薦）
1. 下載或複製專案到本地
2. 直接用瀏覽器開啟 `index.html` 檔案
3. 開始按字母鍵玩遊戲！

### 方法二：本地伺服器（推薦用於開發）

#### 使用 Python（大多數系統預裝）
```bash
# 使用 Python 3
npm run serve
# 或
python3 -m http.server 8000

# 使用 Python 2（較舊系統）
python -m SimpleHTTPServer 8000
```

#### 使用 Bun（需要安裝 Bun）
```bash
# 安裝 Bun（如果還沒有）
curl -fsSL https://bun.sh/install | bash

# 啟動開發模式（有檔案監控）
npm run dev
# 或
bun --watch src/app.js
```

#### 使用 Node.js http-server
```bash
# 全域安裝 http-server
npm install -g http-server

# 啟動伺服器
http-server
```

#### 使用 Live Server（VSCode 擴充套件）
1. 安裝 VSCode 的 "Live Server" 擴充套件
2. 右鍵點擊 `index.html`
3. 選擇 "Open with Live Server"

### 啟動後訪問
- 預設網址：`http://localhost:8000`
- 直接開啟檔案：`file:///path/to/index.html`

### 系統需求
- 現代瀏覽器（Chrome 60+、Firefox 55+、Safari 12+、Edge 79+）
- 支援 Web Audio API（用於音效）
- 支援 ES6+ JavaScript 特性

## 🎯 目標年齡

**4-6歲** 學齡前兒童

## 🎵 音效說明

- 每個字母都有對應的音調
- 每種動物都有模擬的叫聲音效
- 達到里程碑時會播放慶祝音效
- 可使用 Ctrl+M 切換音效開關

## ⌨️ 鍵盤快速鍵

- `Ctrl + R`：重置遊戲
- `空白鍵`：暫停/恢復遊戲
- `Ctrl + M`：切換音效開關

## 🐾 動物清單

包含26種可愛動物，每個字母對應一種：

A-大象 | B-熊熊 | C-小貓 | D-小狗 | E-大象 | F-青蛙 | G-長頸鹿 | H-倉鼠 | I-刺蝟 | J-無尾熊 | K-無尾熊 | L-獅子 | M-小老鼠 | N-犀牛 | O-章魚 | P-企鵝 | Q-鴨子 | R-兔子 | S-蛇蛇 | T-老虎 | U-獨角獸 | V-狐狸 | W-狼 | X-恐龍 | Y-斑馬 | Z-斑馬

## 🛠️ 開發說明

本專案使用現代 JavaScript ES6+ 特性：
- Class-based 物件導向設計
- Module pattern 模組化架構
- Event-driven 事件驅動
- Responsive design 響應式設計

## 🎨 設計理念

專為幼兒設計，遵循以下原則：
- **安全第一**：無暴力內容，純正向教育
- **簡單操作**：一鍵即玩，無複雜規則
- **視覺吸引**：色彩豐富，動畫流暢
- **即時回饋**：每個動作都有回應
- **學習導向**：寓教於樂，潛移默化學習

## 📱 相容性

- **桌面瀏覽器**：Chrome、Firefox、Safari、Edge
- **行動裝置**：iOS Safari、Android Chrome
- **平板電腦**：iPad、Android 平板

## 🚧 未來改進計畫

- [ ] 添加更多動物和字母組合
- [ ] 增加數字模式
- [ ] 支援多語言切換
- [ ] 添加父母統計面板
- [ ] 實作成就系統
- [ ] 增加自定義動物功能

## 👨‍💻 關於作者

這個專案是為了讓小朋友在數位時代也能快樂學習而設計。希望每個使用這個遊戲的小朋友都能在玩樂中學到知識，愛上學習！

---

**專案建立日期**：2025-09-04  
**適用年齡**：4-6歲  
**技術棧**：HTML5 + CSS3 + Vanilla JavaScript