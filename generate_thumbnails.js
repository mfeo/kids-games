const fs = require('fs');
const path = require('path');

const games = [
    { id: 'balloon-popper', name: 'Balloon Popper', color: '#FF6B6B', icon: '🎈', filename: 'balloon-popper.svg' },
    { id: 'spot-the-difference', name: 'Spot Diff', color: '#4ECDC4', icon: '🔍', filename: 'spot-the-difference.svg' },
    { id: 'kids-keyboard-fun', name: 'Keyboard Fun', color: '#45B7D1', icon: '⌨️', filename: 'kids-keyboard-fun.svg' },
    { id: 'color-shape-helper', name: 'Color Shape', color: '#FFA07A', icon: '🎨', filename: 'color-shape-helper.svg' },
    { id: 'tidy-up-game', name: 'Tidy Up', color: '#98D8C8', icon: '🧹', filename: 'tidy-up-game.svg' },
    { id: 'memory-card-game-for-kids', name: 'Memory Game', color: '#F7DC6F', icon: '🃏', filename: 'memory-card-game.svg' },
    { id: 'kids-animal-adventure', name: 'Animal Adv', color: '#BB8FCE', icon: '🦁', filename: 'kids-animal-adventure.svg' },
    { id: 'matrix-claude', name: 'Matrix', color: '#2ECC71', icon: '🔢', filename: 'matrix-claude.svg' },
    { id: 'matrix-codex', name: 'Matrix CX', color: '#27AE60', icon: '🔢', filename: 'matrix-codex.svg' },
    { id: 'breakout-claude', name: 'Breakout', color: '#E74C3C', icon: '🧱', filename: 'breakout-claude.svg' },
    { id: 'breakout-codex', name: 'Breakout CX', color: '#C0392B', icon: '🧱', filename: 'breakout-codex.svg' },
    { id: 'ball', name: 'Ball Physics', color: '#3498DB', icon: '⚽', filename: 'ball.svg' },
    { id: 'fruit-catcher', name: 'Fruit Catcher', color: '#F39C12', icon: '🍎', filename: 'fruit-catcher.svg' },
    { id: 'digital-coloring', name: 'Coloring', color: '#8E44AD', icon: '🎨', filename: 'digital-coloring.svg' }
];

const outDir = path.join(__dirname, 'launcher', 'thumbnails');

if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

games.forEach(game => {
    const svgContent = `
<svg width="400" height="300" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="${game.color}"/>
    <text x="50%" y="45%" font-family="system-ui, sans-serif" font-size="80" text-anchor="middle" dominant-baseline="middle">${game.icon}</text>
    <text x="50%" y="75%" font-family="system-ui, sans-serif" font-size="32" font-weight="bold" text-anchor="middle" dominant-baseline="middle" fill="white">${game.name}</text>
</svg>`;

    fs.writeFileSync(path.join(outDir, game.filename), svgContent.trim());
});

console.log('✅ 縮圖已生成於 launcher/thumbnails/');