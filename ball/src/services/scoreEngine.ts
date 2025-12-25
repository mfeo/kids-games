import { COMBO_SETTINGS } from '../config/gameConfig';
import { ComboMeter } from './comboMeter';

export type ScoreEvent =
  | { type: 'score'; base: number }
  | { type: 'failure' }
  | { type: 'tick' };

export type ScoreState = {
  total: number;
  comboMultiplier: number;
  comboStreak: number;
  bestStreak: number;
  bonusTriggered?: number;
};

export class ScoreEngine {
  private total = 0;

  constructor(private combo: ComboMeter) {}

  handle(event: ScoreEvent): ScoreState {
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

  currentState(): ScoreState {
    const snapshot = this.combo.state;
    return {
      total: this.total,
      comboMultiplier: snapshot.multiplier,
      comboStreak: snapshot.streak,
      bestStreak: snapshot.bestStreak
    };
  }

  finalize(): void {
    this.combo.persist();
  }

  private getBonus(streak: number): number | undefined {
    return COMBO_SETTINGS.bonusThresholds.find((threshold) => streak === threshold);
  }
}
