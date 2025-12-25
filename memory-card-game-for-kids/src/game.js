class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.score = 0;
        this.gameBoard = document.getElementById('game-grid');
        this.scoreElement = document.getElementById('score');
        this.movesElement = document.getElementById('moves');
        this.completeModal = document.getElementById('game-complete');
        
        // 適合4歲小朋友的可愛圖案
        this.cardSymbols = ['🐱', '🐶', '🐰', '🐻', '🦊', '🐸', '🐧', '🦁'];
        
        this.initializeGame();
        this.setupEventListeners();
    }
    
    initializeGame() {
        this.createCards();
        this.shuffleCards();
        this.renderCards();
        this.resetGameState();
    }
    
    createCards() {
        this.cards = [];
        // 創建成對的卡片
        this.cardSymbols.forEach((symbol, index) => {
            // 每個符號創建兩張卡片
            this.cards.push({
                id: index * 2,
                symbol: symbol,
                isFlipped: false,
                isMatched: false
            });
            this.cards.push({
                id: index * 2 + 1,
                symbol: symbol,
                isFlipped: false,
                isMatched: false
            });
        });
    }
    
    shuffleCards() {
        // 使用 Fisher-Yates 洗牌算法
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }
    
    renderCards() {
        this.gameBoard.innerHTML = '';
        this.cards.forEach((card, index) => {
            const cardElement = this.createCardElement(card, index);
            this.gameBoard.appendChild(cardElement);
        });
    }
    
    createCardElement(card, index) {
        const cardDiv = document.createElement('div');
        cardDiv.className = 'card';
        cardDiv.dataset.index = index;
        
        const cardInner = document.createElement('div');
        cardInner.className = 'card-inner';
        
        const cardFront = document.createElement('div');
        cardFront.className = 'card-front';
        cardFront.textContent = '❓';
        
        const cardBack = document.createElement('div');
        cardBack.className = 'card-back';
        cardBack.textContent = card.symbol;
        
        cardInner.appendChild(cardFront);
        cardInner.appendChild(cardBack);
        cardDiv.appendChild(cardInner);
        
        cardDiv.addEventListener('click', () => this.handleCardClick(index));
        
        return cardDiv;
    }
    
    handleCardClick(index) {
        const card = this.cards[index];
        const cardElement = this.gameBoard.children[index];
        
        // 檢查是否可以翻牌
        if (card.isFlipped || card.isMatched || this.flippedCards.length >= 2) {
            return;
        }
        
        // 翻牌
        this.flipCard(card, cardElement);
        this.flippedCards.push({card, element: cardElement, index});
        
        // 檢查是否有兩張牌被翻開
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateMoves();
            
            setTimeout(() => {
                this.checkForMatch();
            }, 1000); // 讓小朋友有時間看清楚圖案
        }
    }
    
    flipCard(card, cardElement) {
        card.isFlipped = true;
        cardElement.classList.add('flipped');
    }
    
    checkForMatch() {
        const [first, second] = this.flippedCards;
        
        if (first.card.symbol === second.card.symbol) {
            // 配對成功
            this.handleMatch(first, second);
        } else {
            // 配對失敗
            this.handleMismatch(first, second);
        }
        
        this.flippedCards = [];
    }
    
    handleMatch(first, second) {
        first.card.isMatched = true;
        second.card.isMatched = true;
        first.element.classList.add('matched');
        second.element.classList.add('matched');
        
        this.matchedPairs++;
        this.score += 10;
        this.updateScore();
        
        // 播放成功音效（可選）
        this.playSuccessSound();
        
        // 檢查遊戲是否完成
        if (this.matchedPairs === this.cardSymbols.length) {
            setTimeout(() => {
                this.gameComplete();
            }, 500);
        }
    }
    
    handleMismatch(first, second) {
        first.card.isFlipped = false;
        second.card.isFlipped = false;
        first.element.classList.remove('flipped');
        second.element.classList.remove('flipped');
    }
    
    playSuccessSound() {
        // 簡單的音效提示
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.log('Audio not supported');
        }
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
    }
    
    updateMoves() {
        this.movesElement.textContent = this.moves;
    }
    
    gameComplete() {
        document.getElementById('final-moves').textContent = this.moves;
        this.completeModal.classList.remove('hidden');
    }
    
    resetGameState() {
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.score = 0;
        this.updateScore();
        this.updateMoves();
        this.completeModal.classList.add('hidden');
    }
    
    setupEventListeners() {
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.initializeGame();
        });
        
        document.getElementById('play-again-btn').addEventListener('click', () => {
            this.initializeGame();
        });
    }
}

// 當頁面載入完成時啟動遊戲
document.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});