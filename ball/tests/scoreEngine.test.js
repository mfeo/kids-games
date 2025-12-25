import { describe, expect, it } from 'vitest';
import { ScoreEngine } from '../src/services/scoreEngine';
import { ComboMeter } from '../src/services/comboMeter';
const createCombo = () => new ComboMeter(() => performance.now());
describe('ScoreEngine', () => {
    it('根據連擊倍率計算分數並觸發加成', () => {
        const combo = createCombo();
        const engine = new ScoreEngine(combo);
        const state1 = engine.handle({ type: 'score', base: 10 });
        expect(state1.total).toBe(10);
        expect(state1.comboMultiplier).toBeGreaterThanOrEqual(1);
        const state2 = engine.handle({ type: 'score', base: 10 });
        expect(state2.total).toBeGreaterThan(10);
        expect(state2.comboStreak).toBeGreaterThan(1);
    });
    it('失誤時重置倍率', () => {
        const combo = createCombo();
        const engine = new ScoreEngine(combo);
        engine.handle({ type: 'score', base: 10 });
        const beforeReset = engine.handle({ type: 'score', base: 10 });
        expect(beforeReset.comboMultiplier).toBeGreaterThan(1);
        const afterReset = engine.handle({ type: 'failure' });
        expect(afterReset.comboMultiplier).toBe(1);
        expect(afterReset.comboStreak).toBe(0);
    });
});
