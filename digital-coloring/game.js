// 數位著色本 - 遊戲邏輯

// 1. 顏色定義 (適合兒童的明亮色系)
const COLORS = [
    '#FF6B6B', // 紅色
    '#FF9F43', // 橙色
    '#FDCB6E', // 黃色
    '#55EFC4', // 薄荷綠
    '#00B894', // 綠色
    '#74B9FF', // 天藍
    '#0984E3', // 藍色
    '#A29BFE', // 淡紫
    '#6C5CE7', // 紫色
    '#FD79A8', // 粉紅
    '#FAB1A0', // 膚色
    '#636E72', // 灰色
    '#2D3436', // 黑色
    '#FFFFFF'  // 白色
];

// 2. SVG 模板 (簡單圖案)
// 注意：為了簡化，直接將 SVG 代碼放在這裡。實務上可以分開檔案 fetch。
const TEMPLATES = [
    {
        id: 'sun',
        name: '快樂太陽',
        icon: '☀️',
        svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="20" stroke="black" stroke-width="2" fill="white" class="colorable"/>
                <path d="M50 10 L50 25 M50 75 L50 90 M10 50 L25 50 M75 50 L90 50 M22 22 L32 32 M68 68 L78 78 M22 78 L32 68 M68 32 L78 22" stroke="black" stroke-width="2" stroke-linecap="round"/>
                <circle cx="42" cy="45" r="2" fill="black"/>
                <circle cx="58" cy="45" r="2" fill="black"/>
                <path d="M40 55 Q50 65 60 55" stroke="black" stroke-width="2" fill="none"/>
              </svg>`
    },
    {
        id: 'flower',
        name: '小花朵',
        icon: '🌸',
        svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <path d="M50 50 Q30 20 50 10 Q70 20 50 50" stroke="black" stroke-width="1.5" fill="white" class="colorable"/>
                <path d="M50 50 Q80 30 90 50 Q80 70 50 50" stroke="black" stroke-width="1.5" fill="white" class="colorable"/>
                <path d="M50 50 Q70 80 50 90 Q30 80 50 50" stroke="black" stroke-width="1.5" fill="white" class="colorable"/>
                <path d="M50 50 Q20 70 10 50 Q20 30 50 50" stroke="black" stroke-width="1.5" fill="white" class="colorable"/>
                <circle cx="50" cy="50" r="10" stroke="black" stroke-width="1.5" fill="white" class="colorable"/>
                <path d="M50 90 L50 100" stroke="green" stroke-width="2"/>
              </svg>`
    },
    {
        id: 'fish',
        name: '熱帶魚',
        icon: '🐠',
        svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <path d="M80 50 Q60 20 20 50 Q60 80 80 50 Z" stroke="black" stroke-width="1.5" fill="white" class="colorable"/>
                <path d="M80 50 L95 35 L95 65 Z" stroke="black" stroke-width="1.5" fill="white" class="colorable"/>
                <circle cx="30" cy="45" r="3" fill="black"/>
                <path d="M40 50 Q45 50 50 55" stroke="black" stroke-width="1" fill="none"/>
                <path d="M55 45 Q60 45 65 50" stroke="black" stroke-width="1" fill="none"/>
                <path d="M50 65 Q55 65 60 60" stroke="black" stroke-width="1" fill="none"/>
              </svg>`
    },
    {
        id: 'house',
        name: '溫馨小屋',
        icon: '🏠',
        svg: `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <rect x="20" y="40" width="60" height="50" stroke="black" stroke-width="2" fill="white" class="colorable"/>
                <polygon points="10,40 50,10 90,40" stroke="black" stroke-width="2" fill="white" class="colorable"/>
                <rect x="30" y="55" width="15" height="15" stroke="black" stroke-width="1.5" fill="white" class="colorable"/>
                <rect x="55" y="55" width="15" height="15" stroke="black" stroke-width="1.5" fill="white" class="colorable"/>
                <rect x="42" y="70" width="16" height="20" stroke="black" stroke-width="1.5" fill="white" class="colorable"/>
                <circle cx="44" cy="80" r="1" fill="black"/>
              </svg>`
    }
];

// 狀態變數
let currentColor = COLORS[0];
let currentHistory = []; // 簡單的歷史記錄 (stack of actions)

// 初始化
function init() {
    renderPalette();
    renderTemplateList();
    loadTemplate(0); // 預設載入第一個
    setupEventListeners();
}

// 渲染色盤
function renderPalette() {
    const palette = document.getElementById('palette');
    palette.innerHTML = '';
    
    COLORS.forEach((color, index) => {
        const btn = document.createElement('div');
        btn.className = 'color-btn';
        btn.style.backgroundColor = color;
        btn.onclick = () => selectColor(color, btn);
        if (index === 0) btn.classList.add('active'); // 預設選中第一個
        palette.appendChild(btn);
    });
}

// 選擇顏色
function selectColor(color, btnElement) {
    currentColor = color;
    // 更新 UI 狀態
    document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
    btnElement.classList.add('active');
}

// 渲染模板列表
function renderTemplateList() {
    const list = document.getElementById('template-list');
    list.innerHTML = '';
    
    TEMPLATES.forEach((tpl, index) => {
        const thumb = document.createElement('div');
        thumb.className = 'template-thumb';
        thumb.innerHTML = tpl.icon; // 使用 Emoji 當縮圖
        thumb.title = tpl.name;
        thumb.onclick = () => loadTemplate(index);
        list.appendChild(thumb);
    });
}

// 載入模板 SVG
function loadTemplate(index) {
    const container = document.getElementById('svg-container');
    container.innerHTML = TEMPLATES[index].svg;
    
    // 調整 SVG 大小與屬性
    const svg = container.querySelector('svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.id = 'drawing-svg';
    
    // 為所有可填色區域添加事件
    const colorables = svg.querySelectorAll('.colorable'); // 只對標記為 colorable 的區域填色，避免線條被填滿
    // 如果沒有標記 class，則嘗試對所有 path/rect/circle/polygon 綁定 (但在模板製作時標記較好)
    
    if (colorables.length > 0) {
        colorables.forEach(el => bindColorEvent(el));
    } else {
        // Fallback: 嘗試綁定所有基本圖形
        svg.querySelectorAll('path, rect, circle, polygon, ellipse').forEach(el => bindColorEvent(el));
    }
    
    // 更新 UI 選中狀態
    document.querySelectorAll('.template-thumb').forEach((t, i) => {
        t.classList.toggle('active', i === index);
    });
    
    // 清空歷史記錄 (換圖時)
    currentHistory = [];
}

function bindColorEvent(element) {
    element.style.cursor = 'pointer';
    element.onclick = (e) => {
        const oldColor = element.getAttribute('fill');
        const newColor = currentColor;
        
        if (oldColor !== newColor) {
            element.setAttribute('fill', newColor);
            
            // 記錄動作以供復原
            currentHistory.push({
                element: element,
                oldColor: oldColor
            });
            
            // 播放簡單音效
            playPopSound();
        }
    };
}

// 事件監聽
function setupEventListeners() {
    // 復原按鈕
    document.getElementById('undo-btn').onclick = () => {
        if (currentHistory.length > 0) {
            const lastAction = currentHistory.pop();
            lastAction.element.setAttribute('fill', lastAction.oldColor);
        }
    };
    
    // 重設按鈕
    document.getElementById('reset-btn').onclick = () => {
        if (confirm('確定要清除所有顏色嗎？')) {
            const svg = document.getElementById('drawing-svg');
            svg.querySelectorAll('[fill]').forEach(el => {
                // 恢復白色 (假設底色是白)
                if (el.classList.contains('colorable') || el.tagName !== 'svg') {
                    el.setAttribute('fill', 'white');
                }
            });
            currentHistory = [];
        }
    };
    
    // 下載按鈕
    document.getElementById('save-btn').onclick = downloadImage;
}

// 下載圖片邏輯
function downloadImage() {
    const svg = document.getElementById('drawing-svg');
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    
    // 建立 Canvas
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    
    // 建立 Image 物件
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(source);
    
    img.onload = () => {
        // 繪製白色背景 (避免 SVG 透明)
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 繪製 SVG
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // 下載
        const a = document.createElement('a');
        a.download = 'my-coloring-art.png';
        a.href = canvas.toDataURL('image/png');
        a.click();
    };
}

// 音效
function playPopSound() {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.frequency.setValueAtTime(600, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
}

// 啟動
window.onload = init;
