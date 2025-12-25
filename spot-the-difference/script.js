class Game {
    constructor() {
        this.leftScene = document.getElementById('scene-left');
        this.rightScene = document.getElementById('scene-right');
        this.foundCountSpan = document.getElementById('found-count');
        this.totalCountSpan = document.getElementById('total-count');
        this.messageOverlay = document.getElementById('message-overlay');
        this.playAgainBtn = document.getElementById('play-again-btn');

        this.assetsPath = 'assets/';
        this.background = 'background.png';
        
        // Define objects: { id, src, x (%), y (%), width (%), isDifference: boolean }
        // isDifference: true means it appears in LEFT but NOT in RIGHT (or vice versa)
        // For simplicity, let's say differences are objects present in LEFT but missing in RIGHT.
        this.objects = [
            { id: 'cat', src: 'cat.png', x: 20, y: 60, width: 15, isDifference: true },
            { id: 'flower', src: 'flower.png', x: 70, y: 70, width: 10, isDifference: false },
            { id: 'bird', src: 'bird.png', x: 50, y: 20, width: 8, isDifference: true },
            { id: 'flower2', src: 'flower.png', x: 10, y: 80, width: 12, isDifference: false },
            { id: 'bird2', src: 'bird.png', x: 80, y: 30, width: 8, isDifference: true } // 3rd difference
        ];

        this.foundDifferences = new Set();
        this.totalDifferences = this.objects.filter(obj => obj.isDifference).length;

        this.init();
    }

    init() {
        this.playAgainBtn.addEventListener('click', () => this.reset());
        this.render();
    }

    reset() {
        this.foundDifferences.clear();
        this.messageOverlay.classList.add('hidden');
        this.render();
    }

    render() {
        this.updateScore();
        
        // Clear scenes
        this.leftScene.innerHTML = '';
        this.rightScene.innerHTML = '';

        // Set backgrounds
        const bgUrl = `url('${this.assetsPath}${this.background}')`;
        this.leftScene.style.backgroundImage = bgUrl;
        this.rightScene.style.backgroundImage = bgUrl;

        // Render objects
        this.objects.forEach(obj => {
            // Left Scene: Always show all objects (or maybe show them all?)
            // Let's say Left is the "Original" and Right is the "Modified" (missing items).
            // So Left has EVERYTHING. Right has everything EXCEPT isDifference=true items.
            
            // Render in Left
            this.renderObject(this.leftScene, obj, true);

            // Render in Right
            if (!obj.isDifference) {
                this.renderObject(this.rightScene, obj, false);
            } else {
                // For differences, we still need a click area in the Right scene to detect "finding" it?
                // Or maybe we only click on the Left scene where the object IS?
                // Usually in these games, clicking the empty space in the modified image also works.
                // Let's create an invisible trigger in the right scene.
                this.renderDifferenceTrigger(this.rightScene, obj);
            }
        });

        // Add click listeners to scenes for "wrong" clicks (optional)
    }

    renderObject(container, obj, isVisible) {
        const img = document.createElement('img');
        img.src = `${this.assetsPath}${obj.src}`;
        img.classList.add('object');
        img.style.left = `${obj.x}%`;
        img.style.top = `${obj.y}%`;
        img.style.width = `${obj.width}%`;
        
        if (obj.isDifference) {
            img.dataset.diffId = obj.id;
            img.addEventListener('click', (e) => {
                e.stopPropagation();
                this.handleDifferenceFound(obj, e.clientX, e.clientY);
            });
        }

        container.appendChild(img);
    }

    renderDifferenceTrigger(container, obj) {
        const div = document.createElement('div');
        div.style.position = 'absolute';
        div.style.left = `${obj.x}%`;
        div.style.top = `${obj.y}%`;
        div.style.width = `${obj.width}%`;
        // Height needs to be approximated or calculated from aspect ratio, 
        // but for now let's just make it a square or use the image aspect ratio if known.
        // Simpler: use the image but opacity 0.
        const img = document.createElement('img');
        img.src = `${this.assetsPath}${obj.src}`;
        img.style.width = '100%';
        img.style.opacity = '0';
        div.appendChild(img);

        div.dataset.diffId = obj.id;
        div.addEventListener('click', (e) => {
            e.stopPropagation();
            this.handleDifferenceFound(obj, e.clientX, e.clientY);
        });

        container.appendChild(div);
    }

    handleDifferenceFound(obj, clientX, clientY) {
        if (this.foundDifferences.has(obj.id)) return;

        this.foundDifferences.add(obj.id);
        this.updateScore();
        this.playSuccessSound(); // Placeholder

        // Show markers on BOTH sides
        this.createMarker(this.leftScene, obj);
        this.createMarker(this.rightScene, obj);

        if (this.foundDifferences.size === this.totalDifferences) {
            setTimeout(() => this.win(), 500);
        }
    }

    createMarker(container, obj) {
        const marker = document.createElement('div');
        marker.classList.add('marker');
        marker.style.left = `${obj.x + obj.width / 2}%`;
        marker.style.top = `${obj.y + (obj.width * 0.5)}%`; // Approx center, assuming square-ish
        // Better centering would require knowing height. 
        // Let's try to center based on the element rect if possible, but we are re-rendering.
        // Actually, CSS % is relative to parent.
        
        // Let's refine marker position:
        // We can find the element in the container and get its center?
        // But the element might not exist in Right scene (it's invisible).
        // So using the obj coordinates is safer.
        
        container.appendChild(marker);
    }

    updateScore() {
        this.foundCountSpan.textContent = this.foundDifferences.size;
        this.totalCountSpan.textContent = this.totalDifferences;
    }

    win() {
        this.messageOverlay.classList.remove('hidden');
    }

    playSuccessSound() {
        // TODO: Add sound
        console.log('Ding!');
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new Game();
});
