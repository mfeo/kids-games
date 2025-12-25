// 主應用程式
class KidsKeyboardGame {
    constructor() {
        this.gameEngine = null;
        this.isInitialized = false;
    }

    // 初始化應用程式
    init() {
        if (this.isInitialized) return;
        
        // 等待 DOM 完全載入
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.startGame());
        } else {
            this.startGame();
        }
    }

    // 啟動遊戲
    startGame() {
        try {
            // 建立遊戲引擎實例
            this.gameEngine = new GameEngine();
            
            // 設置額外的事件監聽器
            this.setupAdditionalEvents();
            
            // 顯示啟動訊息
            this.showStartupMessage();
            
            this.isInitialized = true;
            console.log('🎮 兒童鍵盤遊戲已啟動！');
            
        } catch (error) {
            console.error('遊戲啟動失敗:', error);
            this.showErrorMessage();
        }
    }

    // 設置額外事件
    setupAdditionalEvents() {
        // 視窗焦點事件
        window.addEventListener('focus', () => {
            if (this.gameEngine) {
                this.gameEngine.isActive = true;
            }
        });

        window.addEventListener('blur', () => {
            if (this.gameEngine) {
                this.gameEngine.isActive = false;
            }
        });

        // 鍵盤快捷鍵
        document.addEventListener('keydown', (event) => {
            // 按 R 鍵重置遊戲
            if (event.key.toLowerCase() === 'r' && event.ctrlKey) {
                event.preventDefault();
                this.resetGame();
            }
            
            // 按空白鍵暫停/恢復
            if (event.key === ' ') {
                event.preventDefault();
                this.togglePause();
            }
            
            // 按 M 鍵切換音效
            if (event.key.toLowerCase() === 'm' && event.ctrlKey) {
                event.preventDefault();
                this.toggleSound();
            }
            
            // 按 S 鍵切換語音
            if (event.key.toLowerCase() === 's' && event.ctrlKey) {
                event.preventDefault();
                this.toggleSpeech();
            }
        });

        // 觸控支援（平板/手機）
        document.addEventListener('touchstart', this.handleTouch.bind(this));
    }

    // 處理觸控事件
    handleTouch(event) {
        event.preventDefault();
        
        // 簡單的觸控回饋
        if (this.gameEngine && this.gameEngine.isActive) {
            // 隨機選擇一個字母
            const letters = Object.keys(animalData);
            const randomLetter = letters[Math.floor(Math.random() * letters.length)];
            
            // 模擬按鍵事件
            const syntheticEvent = {
                key: randomLetter,
                preventDefault: () => {}
            };
            
            this.gameEngine.handleKeyPress(syntheticEvent);
        }
    }

    // 顯示啟動訊息
    showStartupMessage() {
        const encouragementElement = document.getElementById('encouragement');
        if (encouragementElement) {
            encouragementElement.textContent = '遊戲已準備好！快按字母鍵吧！';
            
            // 3秒後恢復預設訊息
            setTimeout(() => {
                encouragementElement.textContent = '你做得很棒！';
            }, 3000);
        }
    }

    // 顯示錯誤訊息
    showErrorMessage() {
        const encouragementElement = document.getElementById('encouragement');
        if (encouragementElement) {
            encouragementElement.textContent = '哎呀！遊戲啟動時出現了問題。';
        }
    }

    // 重置遊戲
    resetGame() {
        if (this.gameEngine) {
            this.gameEngine.reset();
            
            // 播放重置音效
            setTimeout(() => {
                soundManager.playCelebrationSound();
            }, 200);
            
            // 顯示重置訊息
            const encouragementElement = document.getElementById('encouragement');
            if (encouragementElement) {
                encouragementElement.textContent = '遊戲重新開始！';
                setTimeout(() => {
                    encouragementElement.textContent = '你做得很棒！';
                }, 2000);
            }
        }
    }

    // 暫停/恢復遊戲
    togglePause() {
        if (this.gameEngine) {
            const isActive = this.gameEngine.togglePause();
            
            const encouragementElement = document.getElementById('encouragement');
            if (encouragementElement) {
                encouragementElement.textContent = isActive ? '遊戲繼續！' : '遊戲暫停';
                
                if (isActive) {
                    setTimeout(() => {
                        encouragementElement.textContent = '你做得很棒！';
                    }, 2000);
                }
            }
        }
    }

    // 切換音效
    toggleSound() {
        const enabled = soundManager.toggle();
        
        const encouragementElement = document.getElementById('encouragement');
        if (encouragementElement) {
            encouragementElement.textContent = enabled ? '音效已開啟！' : '音效已關閉';
            
            setTimeout(() => {
                encouragementElement.textContent = '你做得很棒！';
            }, 2000);
        }
        
        if (enabled) {
            soundManager.playKeySound(440, 200);
        }
    }

    // 切換語音
    toggleSpeech() {
        const enabled = soundManager.toggleSpeech();
        
        const encouragementElement = document.getElementById('encouragement');
        if (encouragementElement) {
            encouragementElement.textContent = enabled ? '英文語音已開啟！' : '英文語音已關閉';
            
            setTimeout(() => {
                encouragementElement.textContent = '你做得很棒！';
            }, 2000);
        }
        
        if (enabled) {
            soundManager.speakEnglish('Speech is now on!');
        }
    }

    // 獲取遊戲統計
    getGameStats() {
        if (this.gameEngine) {
            return this.gameEngine.getStatus();
        }
        return null;
    }
}

// 建立並啟動遊戲實例
const game = new KidsKeyboardGame();
game.init();

// 全域遊戲控制（用於除錯）
window.gameControls = {
    reset: () => game.resetGame(),
    pause: () => game.togglePause(),
    sound: () => game.toggleSound(),
    speech: () => game.toggleSpeech(),
    stats: () => game.getGameStats()
};

// 顯示控制提示（開發模式）
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    console.log(`
🎮 兒童鍵盤遊戲控制指令：
• Ctrl+R: 重置遊戲
• 空白鍵: 暫停/恢復
• Ctrl+M: 切換音效
• Ctrl+S: 切換英文語音
• 觸控螢幕: 隨機字母

📊 除錯指令：
• gameControls.stats(): 查看遊戲狀態
• gameControls.reset(): 重置遊戲
• gameControls.pause(): 暫停切換
• gameControls.sound(): 音效切換
• gameControls.speech(): 語音切換
    `);
}