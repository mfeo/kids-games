import { COMBO_SETTINGS } from '../config/gameConfig';
export class ScoreEngine {
    constructor(combo) {
        Object.defineProperty(this, "combo", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: combo
        });
        Object.defineProperty(this, "total", {
            enumerable: true,
            configurable: true,
            writable: true,
            value: 0
        });
    }
    handle(event) {
        switch (event.type) {
            case 'score': {
                const snapshot = this.combo.registerSuccess();
                const scoreGain = event.base * snapshot.multiplier;
                this.total += scoreGain;
                return {
                    total: this.total,
                    comboMultiplier: snapshot.multiplier,
                    comboStreak: snapshot.streak,
                    bestStreak: snapshot.bestStreak,
                    bonusTriggered: this.getBonus(snapshot.streak)
                };
            }
            case 'failure': {
                const snapshot = this.combo.registerFailure();
                return {
                    total: this.total,
                    comboMultiplier: snapshot.multiplier,
                    comboStreak: snapshot.streak,
                    bestStreak: snapshot.bestStreak
                };
            }
            case 'tick': {
                const snapshot = this.combo.tick();
                return {
                    total: this.total,
                    comboMultiplier: snapshot.multiplier,
                    comboStreak: snapshot.streak,
                    bestStreak: snapshot.bestStreak
                };
            }
            default:
                return this.currentState();
        }
    }
    currentState() {
        const snapshot = this.combo.state;
        return {
            total: this.total,
            comboMultiplier: snapshot.multiplier,
            comboStreak: snapshot.streak,
            bestStreak: snapshot.bestStreak
        };
    }
    finalize() {
        this.combo.persist();
    }
    getBonus(streak) {
        return COMBO_SETTINGS.bonusThresholds.find((threshold) => streak === threshold);
    }
}
