export interface AudioController {
  muted: boolean;
  toggle: () => void;
  playBounce: () => void;
  playBrick: () => void;
}

const createTone = (context: AudioContext, frequency: number, durationMs: number) => {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = frequency;
  oscillator.type = 'square';
  gain.gain.value = 0.08;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + durationMs / 1000);
};

export const createAudioController = (): AudioController => {
  const context = typeof window !== 'undefined' ? new AudioContext() : undefined;
  let muted = false;

  return {
    get muted() {
      return muted;
    },
    toggle: () => {
      muted = !muted;
    },
    playBounce: () => {
      if (!context || muted) return;
      createTone(context, 320, 120);
    },
    playBrick: () => {
      if (!context || muted) return;
      createTone(context, 480, 160);
    }
  };
};
