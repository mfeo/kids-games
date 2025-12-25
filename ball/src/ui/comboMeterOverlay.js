export class ComboMeterOverlay {
    constructor({ mount }) {
        Object.defineProperty(this, "container", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "multiplierLabel", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "streakLabel", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "progressBar", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "bestLabel", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        Object.defineProperty(this, "message", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: void 0
        });
        this.container = document.createElement('div');
        this.container.className =
            'rounded-xl bg-white/80 backdrop-blur px-6 py-4 shadow-xl flex flex-col gap-2 max-w-sm w-full';
        const header = document.createElement('div');
        header.className = 'flex items-baseline justify-between text-slate-700';
        const title = document.createElement('h2');
        title.className = 'text-lg font-semibold';
        title.textContent = 'Combo Meter';
        this.multiplierLabel = document.createElement('span');
        this.multiplierLabel.className = 'text-2xl font-black text-primary';
        this.multiplierLabel.textContent = 'x1';
        header.append(title, this.multiplierLabel);
        const progress = document.createElement('div');
        progress.className = 'h-3 w-full rounded-full bg-slate-200 overflow-hidden';
        this.progressBar = document.createElement('div');
        this.progressBar.className = 'h-full bg-gradient-to-r from-primary to-accent transition-all duration-300';
        this.progressBar.style.width = '0%';
        progress.appendChild(this.progressBar);
        this.streakLabel = document.createElement('p');
        this.streakLabel.className = 'text-sm text-slate-600';
        this.streakLabel.textContent = '連擊：0';
        this.bestLabel = document.createElement('p');
        this.bestLabel.className = 'text-xs text-slate-500';
        this.bestLabel.textContent = '最佳連擊：0';
        this.message = document.createElement('div');
        this.message.className = 'text-sm font-medium text-slate-700';
        this.message.textContent = '保持節奏！';
        this.container.append(header, progress, this.streakLabel, this.bestLabel, this.message);
        mount.appendChild(this.container);
    }
    update(state) {
        this.multiplierLabel.textContent = `x${state.comboMultiplier}`;
        this.streakLabel.textContent = `連擊：${state.comboStreak}`;
        this.bestLabel.textContent = `最佳連擊：${state.bestStreak}`;
        const progressPct = Math.min(100, (state.comboStreak / 8) * 100);
        this.progressBar.style.width = `${progressPct}%`;
        if (state.bonusTriggered) {
            this.message.textContent = `太棒了！達成 ${state.bonusTriggered} 連擊獎勵！`;
            this.message.className = 'text-sm font-semibold text-success animate-pulse';
        }
        else if (state.comboMultiplier > 1) {
            this.message.textContent = '維持節奏，倍數提升中！';
            this.message.className = 'text-sm font-medium text-primary';
        }
        else if (state.comboStreak === 0) {
            this.message.textContent = '重新來過！';
            this.message.className = 'text-sm font-medium text-danger';
        }
        else {
            this.message.textContent = '保持節奏！';
            this.message.className = 'text-sm font-medium text-slate-700';
        }
    }
}
