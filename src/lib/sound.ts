/**
 * Tiny UI sound engine: synthesized with the Web Audio API, so there are no audio files to load and
 * nothing to license. Browsers only allow audio after a user gesture, which clicks always are.
 * The on/off choice is stored per browser (localStorage) and broadcast with a "sound:change" event.
 */

const KEY = "sound";

let ctx: AudioContext | null = null;

export function isSoundOn() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* storage unavailable: the choice lasts for this page only */
  }
  window.dispatchEvent(new Event("sound:change"));
}

export function subscribeSound(cb: () => void) {
  window.addEventListener("sound:change", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("sound:change", cb);
    window.removeEventListener("storage", cb);
  };
}

function audio() {
  if (!ctx) {
    const AC =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Call from any user gesture: starts (or resumes) audio silently so later scroll/hover sounds can play. */
export function unlockAudio() {
  if (isSoundOn()) audio();
}

/** C major pentatonic, two octaves (C5–A6): any combination of these sounds consonant. */
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

export const noteAt = (i: number) =>
  PENTATONIC[((i % PENTATONIC.length) + PENTATONIC.length) % PENTATONIC.length];

/**
 * Context for sounds that aren't triggered by a click (scroll, hover, intro). Browsers keep audio
 * suspended until the visitor's first click/tap/key on the page; while suspended we skip the sound
 * instead of queueing it (queued notes would all fire at once on resume).
 */
function running() {
  // Only reuse a context a click already started: creating one here (before any gesture) would just
  // be blocked and log an autoplay warning.
  if (!isSoundOn() || !ctx) return null;
  return ctx.state === "running" ? ctx : null;
}

/** Soft bell: sine fundamental + a quiet octave partial, fast attack, exponential decay. */
export function playNote(freq: number, { volume = 0.05, duration = 0.9 } = {}) {
  const ac = running();
  if (!ac) return;
  const t = ac.currentTime;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  gain.connect(ac.destination);
  for (const [mult, level] of [
    [1, 1],
    [2, 0.25],
  ] as const) {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * mult, t);
    g.gain.value = level;
    osc.connect(g).connect(gain);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }
}

/** Short, quiet blip (intro agents). */
export const playBlip = (i: number) => playNote(noteAt(i + 5), { volume: 0.025, duration: 0.16 });

/** Soft resolving chord (C–E–G–C), lightly arpeggiated. */
export function playChord() {
  [0, 2, 3, 5].forEach((n, k) => setTimeout(() => playNote(noteAt(n), { volume: 0.035, duration: 1.6 }), k * 70));
}

/** A soft, short tick: a triangle blip sweeping down with a fast envelope. */
export function playClick() {
  if (!isSoundOn()) return;
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(1500, t);
  osc.frequency.exponentialRampToValueAtTime(520, t + 0.05);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.1, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.08);
}
