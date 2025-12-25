import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ComboMeter } from '../src/services/comboMeter';
import { COMBO_SETTINGS, STORAGE_KEYS } from '../src/config/gameConfig';
import { clearStorage, readJSON } from '../src/utils/storage';
describe('ComboMeter', () => {
    const now = vi.fn();
    let current = 0;
    beforeEach(() => {
        current = 0;
        now.mockImplementation(() => current);
        clearStorage(STORAGE_KEYS.bestCombo);
    });
    afterEach(() => {
        vi.restoreAllMocks();
    });
    it('提升倍率並更新最佳連擊', () => {
        const combo = new ComboMeter(now);
        expect(combo.state.multiplier).toBe(1);
        combo.registerSuccess();
        expect(combo.state.multiplier).toBe(1);
        current += 100;
        combo.registerSuccess();
        expect(combo.state.multiplier).toBe(2);
        expect(combo.state.streak).toBe(2);
        expect(combo.state.bestStreak).toBe(2);
    });
    it('連擊逾時會重置', () => {
        const combo = new ComboMeter(now);
        combo.registerSuccess();
        current += COMBO_SETTINGS.timeoutMs + 1;
        combo.tick();
        expect(combo.state.streak).toBe(0);
        expect(combo.state.multiplier).toBe(1);
    });
    it('失誤時立即重置倍率', () => {
        const combo = new ComboMeter(now);
        combo.registerSuccess();
        combo.registerSuccess();
        expect(combo.state.multiplier).toBeGreaterThan(1);
        combo.registerFailure();
        expect(combo.state.multiplier).toBe(1);
        expect(combo.state.streak).toBe(0);
    });
    it('持久化最佳連擊', () => {
        const combo = new ComboMeter(now);
        combo.registerSuccess();
        combo.registerSuccess();
        combo.persist();
        const stored = readJSON(STORAGE_KEYS.bestCombo, { bestStreak: 0 });
        expect(stored.bestStreak).toBe(2);
    });
});
