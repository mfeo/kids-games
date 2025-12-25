const SOUND_PROFILES = {
    comboUp: { frequency: 880, duration: 0.18, gain: 0.2, type: 'triangle' },
    comboReset: { frequency: 220, duration: 0.25, gain: 0.25, type: 'sawtooth' },
    bonus: { frequency: 1320, duration: 0.35, gain: 0.3, type: 'square' }
};
const resolveAudioContext = () => {
    if (typeof window === 'undefined')
        return null;
    const Ctor = window.AudioContext ??
        window.webkitAudioContext;
    if (!Ctor)
        return null;
    try {
        return new Ctor();
    }
    catch {
        return null;
    }
};
let audioContext = null;
const ensureContext = () => {
    if (audioContext)
        return audioContext;
    audioContext = resolveAudioContext();
    return audioContext;
};
const playTone = (profile) => {
    const ctx = ensureContext();
    if (!ctx)
        return;
    if (ctx.state === 'suspended') {
        ctx.resume().catch(() => { });
    }
    if (!audioContext)
        return;
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.type = profile.type;
    oscillator.frequency.value = profile.frequency;
    gainNode.gain.setValueAtTime(profile.gain, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + profile.duration);
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + profile.duration + 0.05);
};
export const soundManager = {
    play(key) {
        const profile = SOUND_PROFILES[key];
        if (!profile)
            return;
        playTone(profile);
    }
};
