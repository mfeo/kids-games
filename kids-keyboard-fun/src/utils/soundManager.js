// 聲音管理器
class SoundManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.speechEnabled = true;
        this.speechSynthesis = null;
        this.initAudioContext();
        this.initSpeechSynthesis();
    }

    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Audio context not supported');
            this.enabled = false;
        }
    }

    initSpeechSynthesis() {
        try {
            if ('speechSynthesis' in window) {
                this.speechSynthesis = window.speechSynthesis;
            } else {
                console.log('Speech synthesis not supported');
                this.speechEnabled = false;
            }
        } catch (e) {
            console.log('Speech synthesis initialization failed');
            this.speechEnabled = false;
        }
    }

    // 播放按鍵音效
    playKeySound(frequency = 440, duration = 200) {
        if (!this.enabled || !this.audioContext) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration / 1000);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration / 1000);
        } catch (e) {
            console.log('Sound play failed:', e);
        }
    }

    // 播放動物音效（使用不同頻率模擬）
    playAnimalSound(animal) {
        if (!this.enabled || !this.audioContext) return;

        const soundMap = {
            'meow': [660, 440, 330], // 貓叫聲
            'bark': [220, 150], // 狗叫聲
            'roar': [110, 80], // 獅子/老虎咆哮
            'trumpet': [200, 150, 250], // 大象叫聲
            'ribbit': [800, 400], // 青蛙叫聲
            'squeak': [2000, 1500], // 老鼠/倉鼠叫聲
            'quack': [400, 300], // 鴨子叫聲
            'chirp': [1000, 800, 1200], // 鳥叫聲
            'hiss': [8000, 6000], // 蛇嘶聲
            'howl': [150, 200, 180], // 狼嚎聲
            'neigh': [300, 200, 400], // 馬叫聲
            'hop': [600, 800], // 兔子跳躍聲
            'snort': [120, 100], // 豬/犀牛聲
            'splash': [400, 200, 600], // 水聲
            'yip': [800, 600], // 狐狸叫聲
            'gentle': [250, 300], // 溫和聲音
            'soft': [300, 250], // 柔和聲音
            'sniff': [1200, 1000], // 嗅聲
            'magic': [440, 554, 659, 880], // 魔法聲音
            'screech': [1500, 1200, 1800], // 老鷹叫聲
            'thump': [80, 120, 100] // 袋鼠跳躍聲
        };

        const frequencies = soundMap[animal] || [440];
        
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                this.playKeySound(freq, 300);
            }, index * 200);
        });
    }

    // 播放慶祝音效
    playCelebrationSound() {
        if (!this.enabled || !this.audioContext) return;

        const notes = [523, 659, 784, 1047]; // C-E-G-C 和弦
        notes.forEach((note, index) => {
            setTimeout(() => {
                this.playKeySound(note, 400);
            }, index * 100);
        });
    }

    // 播放英文發音
    speakEnglish(text, options = {}) {
        if (!this.speechEnabled || !this.speechSynthesis || !text) return;

        try {
            // 停止之前的語音
            this.speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            
            // 設置語音參數
            utterance.lang = 'en-US';  // 使用美式英語
            utterance.rate = 0.8;      // 稍慢的語速，適合小朋友
            utterance.pitch = 1.2;     // 稍高的音調，更有親和力
            utterance.volume = 0.8;    // 音量
            
            // 應用自定義選項
            Object.assign(utterance, options);
            
            // 錯誤處理
            utterance.onerror = (event) => {
                console.log('Speech error:', event.error);
            };

            // 播放語音
            this.speechSynthesis.speak(utterance);
            
        } catch (e) {
            console.log('Speech synthesis failed:', e);
        }
    }

    // 播放字母和動物名稱發音
    speakAnimalName(letter, englishName) {
        if (!this.speechEnabled) return;

        // 延遲播放語音，避免與音效衝突
        setTimeout(() => {
            const text = `${letter} for ${englishName}`;
            this.speakEnglish(text, { rate: 0.7, pitch: 1.3 });
        }, 800);
    }

    // 切換音效開關
    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    // 切換語音開關
    toggleSpeech() {
        this.speechEnabled = !this.speechEnabled;
        if (!this.speechEnabled && this.speechSynthesis) {
            this.speechSynthesis.cancel(); // 停止當前語音
        }
        return this.speechEnabled;
    }

    // 獲取可用語音列表（調試用）
    getAvailableVoices() {
        if (!this.speechSynthesis) return [];
        return this.speechSynthesis.getVoices();
    }

    // 設置偏好的語音（可選）
    setPreferredVoice(voiceName) {
        if (!this.speechSynthesis) return false;
        
        const voices = this.speechSynthesis.getVoices();
        const voice = voices.find(v => v.name.includes(voiceName) && v.lang.startsWith('en'));
        
        if (voice) {
            this.preferredVoice = voice;
            return true;
        }
        return false;
    }
}

// 建立全域聲音管理器實例
const soundManager = new SoundManager();