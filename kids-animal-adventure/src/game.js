class KidsGame {
    constructor() {
        this.gameArea = document.getElementById('gameArea');
        this.player = document.getElementById('player');
        this.scoreElement = document.getElementById('score');
        this.celebration = document.getElementById('celebration');
        
        this.score = 0;
        this.level = 1;
        this.playerPosition = { x: 50, y: 50 };
        this.moveStep = 15;
        this.stars = [];
        this.obstacles = [];
        this.collectibles = [];
        this.maxStars = 3;
        this.maxObstacles = 2;
        this.starLifetime = 8000;
        
        this.gameAreaRect = null;
        this.playerSize = 60;
        
        this.animals = ['🐻', '🐰', '🐱', '🐶', '🦊', '🐼'];
        this.currentAnimalIndex = 0;
        
        this.collectibleTypes = ['💎', '🍯', '🥕', '🐾'];
        this.obstacleEmojis = ['🌳', '🪨', '🌵'];
        
        this.init();
    }
    
    init() {
        this.updateGameAreaRect();
        this.setupEventListeners();
        this.createInitialStars();
        this.createInitialObstacles();
        this.updateLevelDisplay();
        this.startBackgroundMusic();
        
        // 定期檢查星星數量並補充
        setInterval(() => {
            this.maintainStarCount();
        }, 5000); // 每5秒檢查一次
        
        window.addEventListener('resize', () => {
            this.updateGameAreaRect();
        });
    }
    
    updateGameAreaRect() {
        this.gameAreaRect = this.gameArea.getBoundingClientRect();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        const controlButtons = document.querySelectorAll('.control-btn');
        controlButtons.forEach(button => {
            button.addEventListener('click', () => {
                const direction = button.getAttribute('data-direction');
                this.movePlayer(direction);
                this.playMoveSound();
            });
            
            button.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const direction = button.getAttribute('data-direction');
                this.movePlayer(direction);
                this.playMoveSound();
            });
        });
        
        this.celebration.addEventListener('click', () => {
            this.hideCelebration();
        });
    }
    
    handleKeyPress(event) {
        const keyMap = {
            'ArrowUp': 'up',
            'ArrowDown': 'down',
            'ArrowLeft': 'left',
            'ArrowRight': 'right',
            'w': 'up',
            'W': 'up',
            's': 'down',
            'S': 'down',
            'a': 'left',
            'A': 'left',
            'd': 'right',
            'D': 'right'
        };
        
        const direction = keyMap[event.key];
        if (direction) {
            event.preventDefault();
            this.movePlayer(direction);
            this.playMoveSound();
        }
        
        if (event.key === ' ' || event.key === 'Space') {
            event.preventDefault();
            this.changeAnimal();
        }
    }
    
    movePlayer(direction) {
        let newX = this.playerPosition.x;
        let newY = this.playerPosition.y;
        
        // 計算邊界時考慮玩家實際大小的一半
        const playerHalfSizeX = (this.playerSize / 2 / this.gameArea.offsetWidth) * 100;
        const playerHalfSizeY = (this.playerSize / 2 / this.gameArea.offsetHeight) * 100;
        
        switch (direction) {
            case 'up':
                newY = Math.max(playerHalfSizeY, newY - this.moveStep);
                break;
            case 'down':
                newY = Math.min(100 - playerHalfSizeY, newY + this.moveStep);
                break;
            case 'left':
                newX = Math.max(playerHalfSizeX, newX - this.moveStep);
                break;
            case 'right':
                newX = Math.min(100 - playerHalfSizeX, newX + this.moveStep);
                break;
        }
        
        // 檢查是否碰到障礙物
        if (this.checkObstacleCollision(newX, newY)) {
            this.playBumpSound();
            return; // 不允許移動
        }
        
        this.playerPosition.x = newX;
        this.playerPosition.y = newY;
        
        this.player.style.left = `${newX}%`;
        this.player.style.top = `${newY}%`;
        
        this.addPlayerAnimation();
        this.checkStarCollision();
        this.checkCollectibleCollision();
    }
    
    addPlayerAnimation() {
        this.player.style.transform = 'translate(-50%, -50%) scale(1.2)';
        setTimeout(() => {
            this.player.style.transform = 'translate(-50%, -50%) scale(1)';
        }, 150);
    }
    
    changeAnimal() {
        this.currentAnimalIndex = (this.currentAnimalIndex + 1) % this.animals.length;
        this.player.textContent = this.animals[this.currentAnimalIndex];
        this.addPlayerAnimation();
        this.playChangeSound();
    }
    
    findValidPosition() {
        let attempts = 0;
        let position;
        
        do {
            position = {
                x: Math.random() * 80 + 10,
                y: Math.random() * 80 + 10
            };
            attempts++;
        } while (this.isPositionOccupied(position) && attempts < 50);
        
        // 如果經過多次嘗試仍找不到有效位置，使用更大的搜尋範圍
        if (this.isPositionOccupied(position)) {
            for (let i = 0; i < 30; i++) {
                position = {
                    x: Math.random() * 90 + 5,
                    y: Math.random() * 90 + 5
                };
                if (!this.isPositionOccupied(position)) {
                    break;
                }
            }
        }
        
        return position;
    }
    
    isPositionOccupied(position) {
        // 創建一個假想的物件邊界框來檢測重疊
        const testRect = this.getObjectRectAtPosition(position.x, position.y, 50); // 假設 50px 大小
        
        // 檢查是否與障礙物重疊
        for (let obstacle of this.obstacles) {
            const obstacleRect = obstacle.element.getBoundingClientRect();
            if (this.isCollidingWithBuffer(testRect, obstacleRect, 30)) { // 30px 安全距離
                return true;
            }
        }
        
        // 檢查是否與玩家太近
        const playerRect = this.player.getBoundingClientRect();
        if (this.isCollidingWithBuffer(testRect, playerRect, 40)) { // 40px 安全距離
            return true;
        }
        
        // 檢查是否與現有星星和收集品重疊
        for (let star of this.stars) {
            const starRect = star.element.getBoundingClientRect();
            if (this.isCollidingWithBuffer(testRect, starRect, 25)) {
                return true;
            }
        }
        
        for (let collectible of this.collectibles) {
            const collectibleRect = collectible.element.getBoundingClientRect();
            if (this.isCollidingWithBuffer(testRect, collectibleRect, 25)) {
                return true;
            }
        }
        
        return false;
    }
    
    getObjectRectAtPosition(x, y, size) {
        // 計算物件在指定位置的邊界框
        const gameAreaRect = this.gameArea.getBoundingClientRect();
        const pixelX = (x / 100) * this.gameArea.offsetWidth;
        const pixelY = (y / 100) * this.gameArea.offsetHeight;
        
        return {
            left: gameAreaRect.left + pixelX - size / 2,
            right: gameAreaRect.left + pixelX + size / 2,
            top: gameAreaRect.top + pixelY - size / 2,
            bottom: gameAreaRect.top + pixelY + size / 2,
            width: size,
            height: size
        };
    }
    
    isCollidingWithBuffer(rect1, rect2, buffer) {
        return !(rect1.right < rect2.left - buffer || 
                rect1.left > rect2.right + buffer || 
                rect1.bottom < rect2.top - buffer || 
                rect1.top > rect2.bottom + buffer);
    }
    
    createStar() {
        const star = document.createElement('div');
        star.className = 'star';
        star.textContent = '⭐';
        
        let position = this.findValidPosition();
        
        // 確保位置有效，否則使用預設位置
        if (!position || position.x < 5 || position.x > 95 || position.y < 5 || position.y > 95) {
            position = {
                x: Math.random() * 60 + 20, // 20% - 80% 範圍
                y: Math.random() * 60 + 20
            };
        }
        
        star.style.left = `${position.x}%`;
        star.style.top = `${position.y}%`;
        
        // 添加倒數計時顯示
        const timer = document.createElement('div');
        timer.className = 'star-timer';
        star.appendChild(timer);
        
        star.addEventListener('click', () => {
            this.collectStar(star);
        });
        
        this.gameArea.appendChild(star);
        this.stars.push({ element: star, x: position.x, y: position.y, timer });
        
        // 開始倒數計時
        this.startStarCountdown(star, timer);
        
        setTimeout(() => {
            if (star.parentNode) {
                this.removeStar(star);
                // 星星消失後補充新的星星
                setTimeout(() => {
                    this.maintainStarCount();
                }, 2000);
            }
        }, this.starLifetime);
    }
    
    createInitialStars() {
        for (let i = 0; i < this.maxStars; i++) {
            setTimeout(() => {
                this.createStar();
            }, i * 2000);
        }
    }
    
    maintainStarCount() {
        // 確保遊戲中總是有足夠的星星
        const currentStarCount = this.stars.length;
        const starsToAdd = this.maxStars - currentStarCount;
        
        for (let i = 0; i < starsToAdd; i++) {
            setTimeout(() => {
                this.createStar();
            }, i * 1000); // 間隔1秒生成新星星
        }
    }
    
    createInitialObstacles() {
        for (let i = 0; i < this.maxObstacles; i++) {
            setTimeout(() => {
                this.createObstacle();
            }, i * 1000);
        }
    }
    
    createObstacle() {
        const obstacle = document.createElement('div');
        obstacle.className = 'obstacle';
        obstacle.textContent = this.obstacleEmojis[Math.floor(Math.random() * this.obstacleEmojis.length)];
        
        let position = this.findValidPosition();
        let direction = Math.random() < 0.5 ? 1 : -1;
        let moveAxis = Math.random() < 0.5 ? 'x' : 'y';
        
        obstacle.style.left = `${position.x}%`;
        obstacle.style.top = `${position.y}%`;
        
        this.gameArea.appendChild(obstacle);
        this.obstacles.push({ 
            element: obstacle, 
            x: position.x, 
            y: position.y,
            direction,
            moveAxis,
            speed: 0.5 + (this.level * 0.2)
        });
    }
    
    createCollectible() {
        const collectible = document.createElement('div');
        collectible.className = 'collectible';
        collectible.textContent = this.collectibleTypes[Math.floor(Math.random() * this.collectibleTypes.length)];
        
        let position = this.findValidPosition();
        
        collectible.style.left = `${position.x}%`;
        collectible.style.top = `${position.y}%`;
        
        collectible.addEventListener('click', () => {
            this.collectSpecialItem(collectible);
        });
        
        this.gameArea.appendChild(collectible);
        this.collectibles.push({ element: collectible, x: position.x, y: position.y });
        
        setTimeout(() => {
            if (collectible.parentNode) {
                this.removeCollectible(collectible);
            }
        }, 10000);
    }
    
    removeStar(starElement) {
        const starIndex = this.stars.findIndex(star => star.element === starElement);
        if (starIndex !== -1) {
            this.stars.splice(starIndex, 1);
            starElement.remove();
        }
    }
    
    removeCollectible(collectibleElement) {
        const collectibleIndex = this.collectibles.findIndex(item => item.element === collectibleElement);
        if (collectibleIndex !== -1) {
            this.collectibles.splice(collectibleIndex, 1);
            collectibleElement.remove();
        }
    }
    
    collectStar(starElement) {
        this.score++;
        this.scoreElement.textContent = this.score;
        this.removeStar(starElement);
        this.showCelebration();
        this.playCollectSound();
        
        // 立即檢查並補充星星數量
        setTimeout(() => {
            this.maintainStarCount();
        }, 1000);
        
        // 每收集10顆星星升級
        if (this.score % 10 === 0) {
            this.levelUp();
        }
        
        if (this.score % 5 === 0) {
            this.changeAnimal();
        }
        
        // 偶爾創建特殊收集品
        if (Math.random() < 0.3) {
            setTimeout(() => {
                this.createCollectible();
            }, 500);
        }
    }
    
    collectSpecialItem(collectibleElement) {
        this.score += 3; // 特殊物品值更多分數
        this.scoreElement.textContent = this.score;
        this.removeCollectible(collectibleElement);
        this.playSpecialCollectSound();
        this.showSpecialCelebration();
    }
    
    checkStarCollision() {
        this.stars.forEach(star => {
            const starRect = star.element.getBoundingClientRect();
            const playerRect = this.player.getBoundingClientRect();
            
            if (this.isColliding(playerRect, starRect)) {
                this.collectStar(star.element);
            }
        });
        
        // 更新移動中的障礙物
        this.updateMovingObstacles();
    }
    
    checkCollectibleCollision() {
        this.collectibles.forEach(collectible => {
            const collectibleRect = collectible.element.getBoundingClientRect();
            const playerRect = this.player.getBoundingClientRect();
            
            if (this.isColliding(playerRect, collectibleRect)) {
                this.collectSpecialItem(collectible.element);
            }
        });
    }
    
    checkObstacleCollision(newX, newY) {
        // 創建一個臨時的玩家矩形來檢測碰撞
        const playerRect = this.getPlayerRectAtPosition(newX, newY);
        
        for (let obstacle of this.obstacles) {
            const obstacleRect = obstacle.element.getBoundingClientRect();
            
            if (this.isColliding(playerRect, obstacleRect)) {
                return true;
            }
        }
        return false;
    }
    
    getPlayerRectAtPosition(x, y) {
        // 計算玩家在指定位置的邊界框
        const gameAreaRect = this.gameArea.getBoundingClientRect();
        const playerPixelX = (x / 100) * this.gameArea.offsetWidth;
        const playerPixelY = (y / 100) * this.gameArea.offsetHeight;
        
        return {
            left: gameAreaRect.left + playerPixelX - this.playerSize / 2,
            right: gameAreaRect.left + playerPixelX + this.playerSize / 2,
            top: gameAreaRect.top + playerPixelY - this.playerSize / 2,
            bottom: gameAreaRect.top + playerPixelY + this.playerSize / 2,
            width: this.playerSize,
            height: this.playerSize
        };
    }
    
    updateMovingObstacles() {
        this.obstacles.forEach(obstacle => {
            // 計算障礙物邊界時考慮障礙物實際大小
            const obstacleHalfSizeX = (20 / this.gameArea.offsetWidth) * 100; // 40px障礙物的一半
            const obstacleHalfSizeY = (20 / this.gameArea.offsetHeight) * 100;
            
            if (obstacle.moveAxis === 'x') {
                obstacle.x += obstacle.direction * obstacle.speed;
                if (obstacle.x <= obstacleHalfSizeX || obstacle.x >= 100 - obstacleHalfSizeX) {
                    obstacle.direction *= -1;
                    // 確保障礙物不會超出邊界
                    obstacle.x = Math.max(obstacleHalfSizeX, Math.min(100 - obstacleHalfSizeX, obstacle.x));
                }
            } else {
                obstacle.y += obstacle.direction * obstacle.speed;
                if (obstacle.y <= obstacleHalfSizeY || obstacle.y >= 100 - obstacleHalfSizeY) {
                    obstacle.direction *= -1;
                    // 確保障礙物不會超出邊界
                    obstacle.y = Math.max(obstacleHalfSizeY, Math.min(100 - obstacleHalfSizeY, obstacle.y));
                }
            }
            
            obstacle.element.style.left = `${obstacle.x}%`;
            obstacle.element.style.top = `${obstacle.y}%`;
        });
    }
    
    startStarCountdown(star, timer) {
        let timeLeft = this.starLifetime / 1000;
        
        const countdown = setInterval(() => {
            timeLeft--;
            if (timer.parentNode) {
                timer.textContent = timeLeft;
                timer.style.color = timeLeft <= 3 ? '#ff4444' : '#666';
            }
            
            if (timeLeft <= 0) {
                clearInterval(countdown);
            }
        }, 1000);
    }
    
    levelUp() {
        this.level++;
        this.starLifetime = Math.max(4000, this.starLifetime - 500); // 星星存在時間縮短
        this.maxObstacles = Math.min(4, this.maxObstacles + 1); // 增加障礙物
        
        this.updateLevelDisplay();
        this.showLevelUpCelebration();
        this.playLevelUpSound();
        
        // 創建新障礙物
        if (this.obstacles.length < this.maxObstacles) {
            this.createObstacle();
        }
    }
    
    updateLevelDisplay() {
        let levelDisplay = document.getElementById('level');
        if (!levelDisplay) {
            levelDisplay = document.createElement('div');
            levelDisplay.id = 'level';
            levelDisplay.className = 'level-display';
            document.querySelector('.score').appendChild(levelDisplay);
        }
        levelDisplay.textContent = ` | 關卡: ${this.level}`;
    }
    
    isColliding(rect1, rect2) {
        // 使用更精確的碰撞檢測，根據物件類型調整緩衝區
        const buffer = 5; // 減少緩衝區到 5 像素，提高精確度
        
        return !(rect1.right < rect2.left + buffer || 
                rect1.left > rect2.right - buffer || 
                rect1.bottom < rect2.top + buffer || 
                rect1.top > rect2.bottom - buffer);
    }
    
    showCelebration() {
        this.celebration.classList.add('show');
        setTimeout(() => {
            this.hideCelebration();
        }, 1000);
    }
    
    showSpecialCelebration() {
        const celebration = document.querySelector('.celebration-content h2');
        const originalText = celebration.textContent;
        celebration.textContent = '🎁 特殊獎勵！ 🎁';
        
        setTimeout(() => {
            celebration.textContent = originalText;
        }, 800);
        
        this.showCelebration();
    }
    
    showLevelUpCelebration() {
        const celebration = document.querySelector('.celebration-content h2');
        const originalText = celebration.textContent;
        celebration.textContent = `🎊 升級到關卡 ${this.level}！ 🎊`;
        
        setTimeout(() => {
            celebration.textContent = originalText;
        }, 1200);
        
        this.showCelebration();
    }
    
    hideCelebration() {
        this.celebration.classList.remove('show');
    }
    
    playMoveSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 400;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (e) {
            // 靜默處理音效錯誤
        }
    }
    
    playCollectSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'triangle';
            
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (e) {
            // 靜默處理音效錯誤
        }
    }
    
    playSpecialCollectSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 1200;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (e) {
            // 靜默處理音效錯誤
        }
    }
    
    playBumpSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 200;
            oscillator.type = 'sawtooth';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (e) {
            // 靜默處理音效錯誤
        }
    }
    
    playLevelUpSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // 創建一系列音符表示升級
            const notes = [523.25, 659.25, 783.99, 1046.50];
            
            notes.forEach((frequency, index) => {
                setTimeout(() => {
                    const oscillator = audioContext.createOscillator();
                    const gainNode = audioContext.createGain();
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);
                    
                    oscillator.frequency.value = frequency;
                    oscillator.type = 'triangle';
                    
                    gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                    
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.3);
                }, index * 100);
            });
        } catch (e) {
            // 靜默處理音效錯誤
        }
    }
    
    playChangeSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 600;
            oscillator.type = 'square';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (e) {
            // 靜默處理音效錯誤
        }
    }
    
    startBackgroundMusic() {
        // 簡單的背景音樂（非常輕柔，適合小朋友）
        try {
            setInterval(() => {
                if (Math.random() < 0.3) {
                    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                    const oscillator = audioContext.createOscillator();
                    const gainNode = audioContext.createGain();
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);
                    
                    const notes = [523.25, 587.33, 659.25, 698.46, 783.99];
                    oscillator.frequency.value = notes[Math.floor(Math.random() * notes.length)];
                    oscillator.type = 'sine';
                    
                    gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 1);
                    
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 1);
                }
            }, 5000);
        } catch (e) {
            // 靜默處理音效錯誤
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new KidsGame();
    
    console.log('🐾 小動物冒險樂園已啟動！');
    console.log('使用方向鍵或點擊按鈕移動小動物');
    console.log('按空白鍵可以切換不同的小動物');
    console.log('收集星星來獲得分數！');
    console.log('小心避開移動的障礙物！');
    console.log('尋找特殊收集品獲得額外分數！');
});