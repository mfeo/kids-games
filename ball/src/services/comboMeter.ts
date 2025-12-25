import { COMBO_SETTINGS, STORAGE_KEYS } from '../config/gameConfig';
import { readJSON, writeJSON } from '../utils/storage';

export type ComboSnapshot = {
  multiplier: number;
  streak: number;
  bestStreak: number;
  lastUpdatedAt: number;
};

export class ComboMeter {
  private multiplier = 1;
  private streak = 0;
  private bestStreak = 0;
  private lastUpdatedAt = performance.now();

  constructor(private nowFn: () => number = () => performance.now()) {
    const persisted = readJSON<{ bestStreak: number }>(STORAGE_KEYS.bestCombo, {
      bestStreak: 0
    });
    this.bestStreak = persisted.bestStreak;
  }

  get state(): ComboSnapshot {
    return {
      multiplier: this.multiplier,
      streak: this.streak,
      bestStreak: this.bestStreak,
      lastUpdatedAt: this.lastUpdatedAt
    };
  }

  registerSuccess(): ComboSnapshot {
    const now = this.nowFn();
    if (now - this.lastUpdatedAt > COMBO_SETTINGS.timeoutMs) {
      this.resetInternal();
    }

    this.lastUpdatedAt = now;
    this.streak += 1;

    const newMultiplier = Math.min(
      COMBO_SETTINGS.maxMultiplier,
      1 + Math.floor(this.streak / 2)
    );
    this.multiplier = newMultiplier;

    if (this.streak > this.bestStreak) {
      this.bestStreak = this.streak;
    }

    return this.state;
  }

  registerFailure(): ComboSnapshot {
    this.resetInternal();
    return this.state;
  }

  tick(): ComboSnapshot {
    const now = this.nowFn();
    if (now - this.lastUpdatedAt > COMBO_SETTINGS.timeoutMs) {
      this.resetInternal();
    }
    return this.state;
  }

  persist(): void {
    writeJSON(STORAGE_KEYS.bestCombo, { bestStreak: this.bestStreak });
  }

  private resetInternal(): void {
    this.multiplier = 1;
    this.streak = 0;
    this.lastUpdatedAt = this.nowFn();
  }
}
