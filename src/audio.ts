/* Piccolo motore sonoro Web Audio: nessun file esterno, perfetto per WebView Android. */

let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(v: boolean) {
  enabled = v;
}

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC: typeof AudioContext | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType = "square",
  vol = 0.12,
  when = 0,
  slideTo?: number,
) {
  try {
    const c = ac();
    if (!c || !enabled) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    /* silenzio */
  }
}

export const sfx = {
  /** mattoncino incastrato */
  snap() {
    tone(620, 0.055, "square", 0.1);
    tone(240, 0.06, "triangle", 0.14, 0.015);
  },
  /** pressione generica UI */
  pop() {
    tone(320, 0.09, "sine", 0.16, 0, 560);
  },
  /** gomma */
  erase() {
    tone(220, 0.07, "sawtooth", 0.07, 0, 120);
  },
  /** tic della ruota */
  tick() {
    tone(1500, 0.03, "square", 0.055);
  },
  /** lancio della ruota */
  whoosh() {
    tone(180, 0.5, "sine", 0.1, 0, 60);
  },
  /** errore */
  buzz() {
    tone(120, 0.22, "sawtooth", 0.12);
  },
  /** fanfara di vittoria */
  win() {
    const notes = [523, 659, 784, 1047];
    notes.forEach((f, i) => tone(f, 0.18, "triangle", 0.16, i * 0.13));
    tone(1319, 0.5, "triangle", 0.16, 0.55);
    tone(784, 0.5, "sine", 0.08, 0.55);
  },
  /** trofeo sullo scaffale */
  chime() {
    tone(880, 0.12, "sine", 0.1, 0);
    tone(1175, 0.16, "sine", 0.1, 0.1);
  },
};
