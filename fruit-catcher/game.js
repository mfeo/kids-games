// 遊戲常數
const FRUIT_TYPES = [
    { emoji: '🍎', score: 10, speedMultiplier: 1.0 },
    { emoji: '🍌', score: 15, speedMultiplier: 1.2 },
    { emoji: '🍇', score: 20, speedMultiplier: 1.4 },
    { emoji: '🍊', score: 12, speedMultiplier: 1.1 },
    { emoji: '🍓', score: 25, speedMultiplier: 1.5 }
];

const INITIAL_LIVES = 5;
const GRAVITY = 0.05;
const SPAWN_INTERVAL = 1200; // 毫秒
const SPEED_INCREASE_RATE = 0.005;

// 遊戲狀態
let score = 0;
let lives = INITIAL_LIVES;
let gameActive = false;
let canvas, ctx;
let basket = { x: 0, y: 0, width: 100, height: 60 };
let fruits = [];
let spawnTimer;
let currentSpeed = 3;
let animationId;

// 初始化畫布
function init() {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
    
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    
    // 事件監聽
    document.getElementById('start-btn').addEventListener('click', startGame);
    document.getElementById('restart-btn').addEventListener('click', startGame);
    
    // 滑鼠與觸控
    canvas.addEventListener('mousemove', handleInput);
    canvas.addEventListener('touchmove', handleInput, { passive: false });
}

function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
    basket.y = canvas.height - 80;
    basket.x = canvas.width / 2 - basket.width / 2;
}

function handleInput(e) {
    if (!gameActive) return;
    
    let clientX;
    if (e.type === 'touchmove') {
        e.preventDefault();
        clientX = e.touches[0].clientX;
    } else {
        clientX = e.clientX;
    }
    
    const rect = canvas.getBoundingClientRect();
    const mouseX = clientX - rect.left;
    basket.x = mouseX - basket.width / 2;
    
    // 限制在範圍內
    if (basket.x < 0) basket.x = 0;
    if (basket.x + basket.width > canvas.width) basket.x = canvas.width - basket.width;
}

function startGame() {
    score = 0;
    lives = INITIAL_LIVES;
    fruits = [];
    currentSpeed = 3;
    gameActive = true;
    
    updateUI();
    document.getElementById('start-menu').classList.add('hidden');
    document.getElementById('game-over-menu').classList.add('hidden');
    
    if (animationId) cancelAnimationFrame(animationId);
    gameLoop();
    
    // 開始生成水果
    if (spawnTimer) clearInterval(spawnTimer);
    spawnTimer = setInterval(spawnFruit, SPAWN_INTERVAL);
    
    playSound('start');
}

function spawnFruit() {
    if (!gameActive) return;
    
    const type = FRUIT_TYPES[Math.floor(Math.random() * FRUIT_TYPES.length)];
    const x = Math.random() * (canvas.width - 40) + 20;
    
    fruits.push({
        x: x,
        y: -50,
        type: type,
        speed: currentSpeed * type.speedMultiplier
    });
    
    // 難度隨時間慢慢增加
    currentSpeed += SPEED_INCREASE_RATE;
}

function gameLoop() {
    if (!gameActive) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawBasket();
    updateFruits();
    
    animationId = requestAnimationFrame(gameLoop);
}

function drawBasket() {
    // 繪製簡單的籃子 🧺
    ctx.font = '70px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🧺', basket.x + basket.width / 2, basket.y + basket.height / 2);
}

function updateFruits() {
    for (let i = fruits.length - 1; i >= 0; i--) {
        const fruit = fruits[i];
        fruit.y += fruit.speed;
        
        // 繪製水果
        ctx.font = '40px Arial';
        ctx.fillText(fruit.type.emoji, fruit.x, fruit.y);
        
        // 碰撞檢測 (接住)
        if (
            fruit.y + 20 > basket.y &&
            fruit.y < basket.y + basket.height &&
            fruit.x > basket.x &&
            fruit.x < basket.x + basket.width
        ) {
            score += fruit.type.score;
            fruits.splice(i, 1);
            updateUI();
            playSound('catch');
            continue;
        }
        
        // 漏接檢測
        if (fruit.y > canvas.height) {
            fruits.splice(i, 1);
            lives--;
            updateUI();
            playSound('miss');
            
            if (lives <= 0) {
                endGame();
            }
        }
    }
}

function updateUI() {
    document.getElementById('score').textContent = score;
    document.getElementById('lives').textContent = '❤️'.repeat(lives);
}

function endGame() {
    gameActive = false;
    clearInterval(spawnTimer);
    document.getElementById('final-score').textContent = score;
    document.getElementById('game-over-menu').classList.remove('hidden');
    playSound('end');
}

// 簡易 Web Audio 合成音效
function playSound(type) {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    const now = audioCtx.currentTime;
    
    switch(type) {
        case 'catch':
            osc.type = 'sine';
            osc.frequency.setValueAtTime(500, now);
            osc.frequency.exponentialRampToValueAtTime(1000, now + 0.1);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
            osc.start();
            osc.stop(now + 0.1);
            break;
        case 'miss':
            osc.type = 'square';
            osc.frequency.setValueAtTime(200, now);
            osc.frequency.linearRampToValueAtTime(100, now + 0.2);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
            osc.start();
            osc.stop(now + 0.2);
            break;
        case 'start':
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            osc.start();
            osc.stop(now + 0.3);
            break;
        case 'end':
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.linearRampToValueAtTime(50, now + 0.5);
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.linearRampToValueAtTime(0.01, now + 0.5);
            osc.start();
            osc.stop(now + 0.5);
            break;
    }
}

// 啟動
window.onload = init;
