import { recordingUrl } from './symbols.js';

// Reuse one media element so every replay stays on the element first tapped.
// Inject browser boundaries to test failures and late events without real time.
export function createPlayer({ createAudio = () => new Audio(),
  schedule = setTimeout, unschedule = clearTimeout } = {}) {
  let audio;
  let cancel;
  function stop() { cancel?.(); }
  function play(symbol, done) {
    stop();
    let settled = false;
    let timer;
    const cleanup = () => {
      unschedule(timer);
      if (audio) {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
      }
      cancel = null;
    };
    const finish = (success) => {
      if (settled) return;
      settled = true;
      cleanup();
      done(success);
    };
    cancel = () => { settled = true; cleanup(); };
    try {
      const url = recordingUrl(symbol);
      audio ??= createAudio();
      audio.src = url;
      audio.playbackRate = 0.85;
      audio.preservesPitch = true;
      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);
      timer = schedule(() => finish(false), 8000);
      // This call must remain synchronous with the child's tap on iPad.
      audio.play()?.catch(() => finish(false));
    } catch {
      finish(false);
    }
  }
  return { play, stop };
}
