import { COMBO_SETTINGS, STORAGE_KEYS } from '../config/gameConfig';
import { readJSON, writeJSON } from '../utils/storage';
export class ComboMeter {
    constructor(nowFn = () => performance.now()) {
        Object.defineProperty(this, "nowFn", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: nowFn
        });
        Object.defineProperty(this, "multiplier", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 1
        });
        Object.defineProperty(this, "streak", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "bestStreak", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
        Object.defineProperty(this, "lastUpdatedAt", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: performance.now()
        });
        const persisted = readJSON(STORAGE_KEYS.bestCombo, {
            bestStreak: 0
        });
        this.bestStreak = persisted.bestStreak;
    }
    get state() {
        return {
            multiplier: this.multiplier,
            streak: this.streak,
            bestStreak: this.bestStreak,
            lastUpdatedAt: this.lastUpdatedAt
        };
    }
    registerSuccess() {
        const now = this.nowFn();
        if (now - this.lastUpdatedAt > COMBO_SETTINGS.timeoutMs) {
            this.resetInternal();
        }
        this.lastUpdatedAt = now;
        this.streak += 1;
        const newMultiplier = Math.min(COMBO_SETTINGS.maxMultiplier, 1 + Math.floor(this.streak / 2));
        this.multiplier = newMultiplier;
        if (this.streak > this.bestStreak) {
            this.bestStreak = this.streak;
        }
        return this.state;
    }
    registerFailure() {
        this.resetInternal();
        return this.state;
    }
    tick() {
        const now = this.nowFn();
        if (now - this.lastUpdatedAt > COMBO_SETTINGS.timeoutMs) {
            this.resetInternal();
        }
        return this.state;
    }
    persist() {
        writeJSON(STORAGE_KEYS.bestCombo, { bestStreak: this.bestStreak });
    }
    resetInternal() {
        this.multiplier = 1;
        this.streak = 0;
        this.lastUpdatedAt = this.nowFn();
    }
}
