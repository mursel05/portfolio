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
