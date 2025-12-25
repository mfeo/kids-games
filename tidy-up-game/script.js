class SoundManager {
    constructor() {
        this.context = new (window.AudioContext || window.webkitAudioContext)();
        this.masterGain = this.context.createGain();
        this.masterGain.connect(this.context.destination);
        this.masterGain.gain.value = 0.3; // 音量控制
    }

    playTone(freq, type, duration, startTime = 0) {
        if (this.context.state === 'suspended') {
            this.context.resume();
        }
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.context.currentTime + startTime);
        
        gain.gain.setValueAtTime(1, this.context.currentTime + startTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + startTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(this.context.currentTime + startTime);
        osc.stop(this.context.currentTime + startTime + duration);
    }

    playPop() {
        this.playTone(600, 'sine', 0.1);
    }

    playDing() {
        this.playTone(523.25, 'sine', 0.1, 0); // C5
        this.playTone(659.25, 'sine', 0.1, 0.1); // E5
        this.playTone(783.99, 'sine', 0.3, 0.2); // G5
    }

    playBuzz() {
        this.playTone(150, 'sawtooth', 0.3);
    }

    playFanfare() {
        const now = this.context.currentTime;
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
             this.playTone(freq, 'square', 0.2, i * 0.15);
        });
    }
}

// 等待所有 HTML 內容載入完成
document.addEventListener('DOMContentLoaded', () => {
    // 遊戲元素
    const successMessage = document.getElementById('success-message');
    const restartButton = document.getElementById('restart-button');
    const gameContainer = document.getElementById('game-container');
    const allToyBoxes = document.querySelectorAll('.toy-box');
    const soundManager = new SoundManager();

    let draggedToy = null;
    let toysInBox = 0;
    let totalToys = 0;

    const toyCategories = ['ball', 'block', 'car'];

    // --- 遊戲初始化 ---

    function initializeGame() {
        // 1. 清除舊的玩具 (如果有的話)
        const existingToys = document.querySelectorAll('.toy');
        existingToys.forEach(toy => toy.remove());

        // 2. 重置計數器和訊息
        toysInBox = 0;
        totalToys = 0;
        successMessage.classList.add('hidden');

        // 3. 動態生成玩具
        generateToys();

        // 4. 為新玩具加上事件監聽器
        const toys = document.querySelectorAll('.toy');
        toys.forEach(toy => addDragEvents(toy));
    }

    // --- 動態生成玩具 ---

    function generateToys() {
        const gameRect = gameContainer.getBoundingClientRect();
        const boxHeight = 200; // 玩具箱區域的高度

        toyCategories.forEach(category => {
            const quantity = Math.floor(Math.random() * 4) + 2; // 每個種類生成 2-5 個玩具
            totalToys += quantity;

            for (let i = 0; i < quantity; i++) {
                const toy = document.createElement('div');
                const styleVariant = Math.floor(Math.random() * 3) + 1; // 3 種樣式變化

                toy.id = `${category}-${i}`;
                toy.classList.add('toy', category);
                toy.dataset.category = category;
                toy.dataset.style = styleVariant; // 用於 CSS 樣式變化
                toy.draggable = true;

                // 設定隨機位置，避免生成在玩具箱區域
                toy.style.position = 'absolute';
                toy.style.left = `${Math.random() * (gameRect.width - 80)}px`;
                toy.style.top = `${Math.random() * (gameRect.height - boxHeight - 80)}px`;

                gameContainer.appendChild(toy);
            }
        });
        console.log(`總共生成了 ${totalToys} 個玩具。`);
    }


    // --- 拖曳事件處理 ---

    function addDragEvents(toy) {
        toy.addEventListener('dragstart', (e) => {
            draggedToy = toy;
            soundManager.playPop();
            setTimeout(() => toy.classList.add('dragging'), 0);
        });

        toy.addEventListener('dragend', () => {
            if (draggedToy) { // 確保 draggedToy 不是 null
                draggedToy.classList.remove('dragging');
            }
            draggedToy = null;
        });
    }

    // --- 放置區域事件處理 ---

    allToyBoxes.forEach(toyBox => {
        toyBox.addEventListener('dragover', (e) => {
            e.preventDefault();
            toyBox.classList.add('drag-over');
        });

        toyBox.addEventListener('dragleave', () => {
            toyBox.classList.remove('drag-over');
        });

        toyBox.addEventListener('drop', (e) => {
            e.preventDefault();
            toyBox.classList.remove('drag-over');

            if (!draggedToy) return;

            const boxCategory = toyBox.dataset.category;
            const toyCategory = draggedToy.dataset.category;

            if (boxCategory === toyCategory) {
                draggedToy.style.display = 'none';
                toysInBox++;
                console.log(`一個 ${toyCategory} 玩具被放進 ${boxCategory} 箱子了！目前有 ${toysInBox} 個。`);
                
                // 正確回饋
                soundManager.playDing();
                toyBox.classList.add('pop');
                setTimeout(() => toyBox.classList.remove('pop'), 300);

                checkCompletion();
            } else {
                console.log(`錯誤的箱子！這個 ${toyCategory} 玩具不能放進 ${boxCategory} 箱子。`);
                // 錯誤回饋
                soundManager.playBuzz();
                draggedToy.classList.add('shake');
                setTimeout(() => draggedToy.classList.remove('shake'), 400);
            }
        });
    });

    // --- 遊戲邏輯 ---

    function checkCompletion() {
        if (toysInBox === totalToys) {
            console.log('恭喜！所有玩具都整理好了！');
            soundManager.playFanfare();
            successMessage.classList.remove('hidden');
        }
    }

    // --- 重新開始 ---

    restartButton.addEventListener('click', initializeGame);

    // --- 首次啟動遊戲 ---
    initializeGame();
});
