const gameContainer = document.getElementById('game-container');
const balloonLayer = document.getElementById('balloon-layer');
const scoreDisplay = document.getElementById('score');
const startScreen = document.getElementById('start-screen');
const startBtn = document.getElementById('start-btn');

let score = 0;
let gameActive = false;
let spawnInterval;
let difficulty = 1;

// Sound effects (using Web Audio API for simple synthesized sounds to avoid external assets)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playPopSound() {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.1);
}

function startGame() {
    score = 0;
    scoreDisplay.textContent = score;
    gameActive = true;
    startScreen.style.display = 'none';

    // Clear existing balloons
    balloonLayer.innerHTML = '';

    // Start spawning
    spawnInterval = setInterval(spawnBalloon, 1000);
}

function spawnBalloon() {
    if (!gameActive) return;

    const balloon = document.createElement('div');
    balloon.classList.add('balloon');

    // Random color
    const hue = Math.floor(Math.random() * 360);
    const color = `hsl(${hue}, 70%, 60%)`;
    balloon.style.backgroundColor = color;

    // Random position
    const x = Math.random() * (window.innerWidth - 100) + 10;
    balloon.style.left = `${x}px`;

    // Random speed
    const duration = Math.random() * 3 + 4; // 4-7 seconds
    balloon.style.animationDuration = `${duration}s`;

    // Click event
    balloon.addEventListener('mousedown', (e) => popBalloon(e, balloon, color));
    balloon.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevent mouse emulation
        popBalloon(e.touches[0], balloon, color);
    });

    // Remove when animation ends
    balloon.addEventListener('animationend', () => {
        if (balloon.parentNode) {
            balloon.remove();
        }
    });

    balloonLayer.appendChild(balloon);
}

function popBalloon(e, balloon, color) {
    if (!gameActive) return;

    // Prevent double popping
    if (balloon.dataset.popped) return;
    balloon.dataset.popped = true;

    playPopSound();

    // Update score
    score += 10;
    scoreDisplay.textContent = score;

    // Create particles
    createParticles(e.clientX, e.clientY, color);

    // Remove balloon
    balloon.remove();
}

function createParticles(x, y, color) {
    for (let i = 0; i < 8; i++) {
        const particle = document.createElement('div');
        particle.classList.add('pop-particle');
        particle.style.backgroundColor = color;
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;

        // Random direction
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 50 + 20;
        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity;

        particle.style.transform = `translate(${tx}px, ${ty}px)`;

        balloonLayer.appendChild(particle);

        // Cleanup particle
        setTimeout(() => {
            if (particle.parentNode) particle.remove();
        }, 500);
    }
}

startBtn.addEventListener('click', startGame);

// Handle window resize
window.addEventListener('resize', () => {
    // Optional: Adjust logic if needed
});
