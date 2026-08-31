// Speech helpers. The pure functions here are unit tested; the thin wrapper at
// the bottom is the only part that touches the browser's speechSynthesis API.

/**
 * Pick the best available voice for Taiwanese Mandarin.
 * Falls back to any Chinese voice, then to null (let the browser decide).
 */
export function pickVoice(voices) {
  if (!voices || voices.length === 0) return null;
  const lang = (v) => (v.lang || '').toLowerCase().replace('_', '-');
  return (
    voices.find((v) => lang(v).startsWith('zh-tw')) ||
    voices.find((v) => lang(v).startsWith('zh-hant')) ||
    voices.find((v) => lang(v).startsWith('zh')) ||
    null
  );
}

/**
 * Decide what text to hand to the speech engine for one cell.
 *
 * Tone marks are never speakable, so they always use their spoken name.
 * `word` overrides which example word is spoken, so cycling through a cell's
 * examples changes what the child hears as well as what is shown.
 * Symbols are spoken alone in 'symbol' mode, but only when a Chinese voice was
 * found - without one the engine is unlikely to read a bare Bopomofo symbol,
 * so we degrade to "symbol, example word" which any engine can handle.
 */
export function buildSpeechText(cell, { mode = 'symbol', hasChineseVoice = true, word } = {}) {
  if (!cell) return '';
  const example = word || cell.word;
  if (cell.type === 'tone') return `${cell.name}，${example}`;
  if (mode === 'symbol' && hasChineseVoice) return cell.symbol;
  return `${cell.symbol}，${example}`;
}

/**
 * Upper bound on how long one utterance should take, used as a watchdog.
 *
 * Some engines never fire `onend` - notably when the device has no usable
 * voice installed - which would otherwise stall a chained playback forever.
 * Roughly 0.6s per character at rate 1, scaled by the rate, plus a floor.
 */
export function estimateSpeechTimeout(text, rate = 1) {
  const safeRate = rate > 0 ? rate : 1;
  return Math.round(1500 + ([...String(text ?? '')].length * 600) / safeRate);
}

/** Human-readable label for the voice status panel. */
export function describeVoice(voice) {
  if (!voice) return '未找到中文語音（將改唸「符號＋例字」）';
  return `${voice.name}（${voice.lang}）`;
}

let cachedVoice = null;
let voicesLoaded = false;

function synth() {
  return typeof window !== 'undefined' ? window.speechSynthesis : null;
}

/** Refresh the cached voice. Safe to call repeatedly. */
export function loadVoice() {
  const s = synth();
  if (!s) return null;
  const voices = s.getVoices();
  if (voices.length > 0) voicesLoaded = true;
  cachedVoice = pickVoice(voices);
  return cachedVoice;
}

export function getVoice() {
  return cachedVoice;
}

export function hasChineseVoice() {
  return cachedVoice !== null;
}

export function isVoiceListReady() {
  return voicesLoaded;
}

/**
 * Watch for the browser filling in its voice list. Chrome returns an empty
 * array from getVoices() until the 'voiceschanged' event fires.
 */
export function watchVoices(onChange) {
  const s = synth();
  if (!s) return;
  loadVoice();
  s.addEventListener('voiceschanged', () => {
    loadVoice();
    onChange?.(cachedVoice);
  });
}

/**
 * iOS Safari only allows speech that originates from a user gesture. Calling
 * this from the first tap unlocks the engine for the rest of the session.
 */
export function unlockSpeech() {
  const s = synth();
  if (!s) return;
  const warmup = new SpeechSynthesisUtterance('');
  warmup.volume = 0;
  s.speak(warmup);
  loadVoice();
}

/**
 * Speak one cell. `onEnd` fires when the utterance finishes (or immediately if
 * speech is unavailable) so callers can chain utterances without guessing at
 * durations, which differ per device.
 */
export function speakCell(cell, { mode = 'symbol', rate = 0.7, word, onEnd } = {}) {
  const s = synth();
  const text = buildSpeechText(cell, { mode, hasChineseVoice: hasChineseVoice(), word });
  if (!s || !text) {
    onEnd?.();
    return;
  }
  s.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'zh-TW';
  utt.rate = rate;
  if (cachedVoice) utt.voice = cachedVoice;

  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    clearTimeout(watchdog);
    onEnd?.();
  };
  const watchdog = setTimeout(finish, estimateSpeechTimeout(text, rate));

  utt.onend = finish;
  utt.onerror = finish;
  s.speak(utt);
}

export function stopSpeech() {
  synth()?.cancel();
}
