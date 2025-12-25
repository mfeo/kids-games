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
        this.startBackgroundMusic();
        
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
        
        switch (direction) {
            case 'up':
                newY = Math.max(5, newY - this.moveStep);
                break;
            case 'down':
                newY = Math.min(95 - (this.playerSize / this.gameArea.offsetHeight * 100), newY + this.moveStep);
                break;
            case 'left':
                newX = Math.max(5, newX - this.moveStep);
                break;
            case 'right':
                newX = Math.min(95 - (this.playerSize / this.gameArea.offsetWidth * 100), newX + this.moveStep);
                break;
        }
        
        this.playerPosition.x = newX;
        this.playerPosition.y = newY;
        
        this.player.style.left = `${newX}%`;
        this.player.style.top = `${newY}%`;
        
        this.addPlayerAnimation();
        this.checkStarCollision();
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
    
    createStar() {
        const star = document.createElement('div');
        star.className = 'star';
        star.textContent = '⭐';
        
        const maxX = 90;
        const maxY = 90;
        const x = Math.random() * maxX + 5;
        const y = Math.random() * maxY + 5;
        
        star.style.left = `${x}%`;
        star.style.top = `${y}%`;
        
        star.addEventListener('click', () => {
            this.collectStar(star);
        });
        
        this.gameArea.appendChild(star);
        this.stars.push({ element: star, x, y });
        
        setTimeout(() => {
            if (star.parentNode) {
                this.removeStar(star);
            }
        }, 15000);
    }
    
    createInitialStars() {
        for (let i = 0; i < this.maxStars; i++) {
            setTimeout(() => {
                this.createStar();
            }, i * 2000);
        }
    }
    
    removeStar(starElement) {
        const starIndex = this.stars.findIndex(star => star.element === starElement);
        if (starIndex !== -1) {
            this.stars.splice(starIndex, 1);
            starElement.remove();
        }
    }
    
    collectStar(starElement) {
        this.score++;
        this.scoreElement.textContent = this.score;
        this.removeStar(starElement);
        this.showCelebration();
        this.playCollectSound();
        
        setTimeout(() => {
            this.createStar();
        }, 1000);
        
        if (this.score % 5 === 0) {
            this.changeAnimal();
        }
    }
    
    checkStarCollision() {
        this.stars.forEach(star => {
            const starRect = star.element.getBoundingClientRect();
            const playerRect = this.player.getBoundingClientRect();
            
            if (this.isColliding(playerRect, starRect)) {
                this.collectStar(star.element);
            }
        });
    }
    
    isColliding(rect1, rect2) {
        const buffer = 20;
        return !(rect1.right < rect2.left + buffer || 
                rect1.left > rect2.right - buffer || 
                rect1.bottom < rect2.top + buffer || 
                rect1.top > rect2.bottom - buffer);
    }
    
    showCelebration() {
        this.celebration.classList.add('show');
        setTimeout(() => {
            this.hideCelebration();
        }, 2000);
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
});