// 遊戲引擎核心類別
class GameEngine {
    constructor() {
        this.score = 0;
        this.isActive = false;
        this.lastKeyPressed = null;
        this.pressedKeys = new Set();
        
        // DOM 元素參考
        this.elements = {
            animalEmoji: document.getElementById('animal-emoji'),
            animalName: document.getElementById('animal-name'),
            englishName: document.getElementById('english-name'),
            letterDisplay: document.getElementById('letter-display'),
            encouragement: document.getElementById('encouragement'),
            score: document.getElementById('score'),
            displayArea: document.getElementById('display-area')
        };
        
        this.initGame();
    }

    // 初始化遊戲
    initGame() {
        this.bindEvents();
        this.showWelcomeMessage();
        this.isActive = true;
    }

    // 綁定事件監聽器
    bindEvents() {
        document.addEventListener('keydown', (event) => this.handleKeyPress(event));
        document.addEventListener('keyup', (event) => this.handleKeyUp(event));
        
        // 防止預設的鍵盤行為
        document.addEventListener('keydown', (event) => {
            if (event.code.startsWith('Key')) {
                event.preventDefault();
            }
        });
        
        // 點擊任何地方重新激活音頻上下文
        document.addEventListener('click', () => {
            if (soundManager.audioContext && soundManager.audioContext.state === 'suspended') {
                soundManager.audioContext.resume();
            }
        });
    }

    // 顯示歡迎訊息
    showWelcomeMessage() {
        this.elements.animalEmoji.textContent = '🌟';
        this.elements.animalName.textContent = '準備好了嗎？';
        this.elements.englishName.textContent = 'Ready to Start?';
        this.elements.letterDisplay.textContent = '按任意字母鍵開始！';
        this.elements.encouragement.textContent = '你做得很棒！';
    }

    // 處理按鍵按下事件
    handleKeyPress(event) {
        if (!this.isActive) return;
        
        const key = event.key.toUpperCase();
        
        // 只處理字母鍵
        if (!/^[A-Z]$/.test(key)) return;
        
        // 防止重複觸發
        if (this.pressedKeys.has(key)) return;
        this.pressedKeys.add(key);
        
        this.processKeyPress(key);
    }

    // 處理按鍵釋放事件
    handleKeyUp(event) {
        const key = event.key.toUpperCase();
        this.pressedKeys.delete(key);
    }

    // 處理按鍵邏輯
    processKeyPress(key) {
        // 播放按鍵音效
        soundManager.playKeySound(this.getKeyFrequency(key), 150);
        
        // 獲取對應動物資料（隨機選擇）
        const animal = getAnimalForLetter(key) || animalData[key];
        
        if (animal) {
            this.displayAnimal(animal, key);
            this.updateScore();
            
            // 延遲播放動物音效
            setTimeout(() => {
                soundManager.playAnimalSound(animal.sound);
            }, 200);
            
            // 播放英文發音
            if (animal.englishName) {
                soundManager.speakAnimalName(key, animal.englishName);
            }
            
            // 慶祝動畫
            this.showCelebration();
        }
    }

    // 獲取按鍵對應的頻率
    getKeyFrequency(key) {
        const baseFreq = 220; // A3
        const keyIndex = key.charCodeAt(0) - 65; // A=0, B=1, ...
        return baseFreq * Math.pow(1.06, keyIndex); // 半音階
    }

    // 顯示動物
    displayAnimal(animal, key) {
        // 添加按鍵動畫
        this.elements.displayArea.classList.add('key-pressed');
        setTimeout(() => {
            this.elements.displayArea.classList.remove('key-pressed');
        }, 300);
        
        // 更新顯示內容
        this.elements.animalEmoji.textContent = animal.emoji;
        this.elements.animalName.textContent = animal.name;
        this.elements.englishName.textContent = animal.englishName || '';
        this.elements.letterDisplay.textContent = `字母 ${key} = ${animal.name}`;
        this.elements.encouragement.textContent = animal.encouragement;
        
        // 儲存最後按下的鍵
        this.lastKeyPressed = key;
    }

    // 更新分數
    updateScore() {
        this.score++;
        this.elements.score.textContent = this.score;
        
        // 每10分播放慶祝音效
        if (this.score % 10 === 0) {
            setTimeout(() => {
                soundManager.playCelebrationSound();
                this.elements.encouragement.textContent = `哇！你已經認識了 ${this.score} 個字母了！`;
            }, 500);
        }
        
        // 隨機顯示額外鼓勵
        if (Math.random() < 0.3) {
            setTimeout(() => {
                this.elements.encouragement.textContent = getRandomEncouragement();
            }, 1000);
        }
    }

    // 顯示慶祝動畫
    showCelebration() {
        this.elements.animalEmoji.classList.add('celebration');
        setTimeout(() => {
            this.elements.animalEmoji.classList.remove('celebration');
        }, 1000);
    }

    // 重置遊戲
    reset() {
        this.score = 0;
        this.elements.score.textContent = '0';
        this.pressedKeys.clear();
        this.showWelcomeMessage();
    }

    // 暫停/恢復遊戲
    togglePause() {
        this.isActive = !this.isActive;
        return this.isActive;
    }

    // 獲取遊戲狀態
    getStatus() {
        const totalVariants = Object.values(animalVariants)
            .reduce((sum, variants) => sum + variants.length, 0);
        
        return {
            score: this.score,
            isActive: this.isActive,
            lastKey: this.lastKeyPressed,
            totalAnimals: Object.keys(animalData).length,
            totalVariants: totalVariants
        };
    }
}