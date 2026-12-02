import type { Lang } from "../data/exercises";

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

function getAudioContextCtor(): (new () => AudioContext) | null {
  const win = window as unknown as {
    AudioContext?: new () => AudioContext;
    webkitAudioContext?: new () => AudioContext;
  };
  return win.AudioContext || win.webkitAudioContext || null;
}

function ensureCtx(): AudioContext | null {
  try {
    if (!audioCtx) {
      const Ctx = getAudioContextCtor();
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (!audioCtx) return null;
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

/**
 * Call synchronously inside user tap handlers (Start / Resume / Test voice)
 * so Android Chrome unlocks Web Audio before automatic timers fire.
 */
export function unlockAudioAndSpeech() {
  try {
    const ctx = ensureCtx();
    if (ctx) {
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    }
  } catch {
    /* ignore */
  }
}

function vibrate(pattern: number | number[]) {
  if (!soundEnabled) return;
  try {
    if ("vibrate" in navigator && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch {
    /* ignore */
  }
}

function beep(freq: number, startOffset: number, duration: number, volume = 0.38) {
  if (!soundEnabled) return;
  const ctx = ensureCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    const t0 = ctx.currentTime + startOffset;
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  } catch {
    /* ignore */
  }
}

export function cueWorkStart() {
  beep(880, 0, 0.18, 0.38);
  beep(1320, 0.18, 0.25, 0.38);
  vibrate([40, 50, 80]);
}

export function cueWorkEnd() {
  beep(440, 0, 0.38, 0.38);
  vibrate([90]);
}

export function cueExerciseChange() {
  beep(660, 0, 0.12, 0.38);
  beep(880, 0.2, 0.12, 0.38);
  beep(1100, 0.4, 0.22, 0.38);
  vibrate([40, 40, 40, 40, 80]);
}

export function cueTick() {
  beep(600, 0, 0.09, 0.22);
  vibrate([20]);
}

export function cueSessionDone() {
  beep(523, 0, 0.18, 0.38);
  beep(659, 0.18, 0.18, 0.38);
  beep(784, 0.36, 0.18, 0.38);
  beep(1046, 0.54, 0.4, 0.4);
  vibrate([60, 50, 60, 50, 140]);
}

// ---------- Spoken guidance (text to speech) ----------

let preferredVoiceName: string | null = null;
const pendingSpeakTimers = new Set<number>();

export function setPreferredVoice(name: string | null) {
  preferredVoiceName = name;
}

export function speechSupported(): boolean {
  try {
    return (
      "speechSynthesis" in window &&
      typeof (window as unknown as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance === "function"
    );
  } catch {
    return false;
  }
}

function scoreVoice(v: SpeechSynthesisVoice, lang: Lang, online: boolean): number {
  const vLang = v.lang.toLowerCase();
  if (!vLang.startsWith(lang)) return -1;

  let score = 0;
  if (lang === "en" && /^en-(gb|us)\b/i.test(v.lang)) score += 20;
  if (lang === "fr" && /^fr-(fr|ca)\b/i.test(v.lang)) score += 20;

  const name = v.name.toLowerCase();
  if (/natural|neural|online|wavenet|chirp/.test(name)) score += 30;
  if (name.includes("google")) score += 18;
  if (name.includes("samsung")) score -= 5;

  if (!online && v.localService) score += 40;
  if (online && !v.localService) score += 8;

  return score;
}

function pickVoice(voices: SpeechSynthesisVoice[], lang: Lang): SpeechSynthesisVoice | undefined {
  if (preferredVoiceName) {
    const manual = voices.find((v) => v.name === preferredVoiceName);
    if (manual && manual.lang.toLowerCase().startsWith(lang)) {
      return manual;
    }
    if (manual && lang === "en") {
      return manual;
    }
  }

  const online = typeof navigator === "undefined" ? true : navigator.onLine !== false;
  let best: SpeechSynthesisVoice | undefined;
  let bestScore = -1;

  for (const v of voices) {
    const s = scoreVoice(v, lang, online);
    if (s > bestScore) {
      bestScore = s;
      best = v;
    }
  }

  return best ?? voices[0];
}

export function speak(
  text: string | string[],
  opts: { rate?: number; pitch?: number; volume?: number; lang?: Lang },
  delayMs = 150
) {
  try {
    if (!speechSupported() || !soundEnabled) return;
    const synth = window.speechSynthesis;
    const lang: Lang = opts.lang ?? "en";
    const lines = (Array.isArray(text) ? text : [text])
      .map((s) => s.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    // Android Chrome swallows utterances queued immediately after cancel():
    // always delay briefly and track timer IDs so stopSpeaking() cancels them.
    const timerId = window.setTimeout(() => {
      pendingSpeakTimers.delete(timerId);
      if (!soundEnabled) return;
      try {
        const voices = synth.getVoices();
        const voice = pickVoice(voices, lang);
        for (const line of lines) {
          const u = new SpeechSynthesisUtterance(line);
          if (voice) {
            u.voice = voice;
            u.lang = voice.lang;
          } else {
            u.lang = lang === "fr" ? "fr-FR" : "en-GB";
          }
          u.rate = opts.rate ?? 0.98;
          u.pitch = opts.pitch ?? 1.0;
          u.volume = opts.volume ?? 1;
          synth.speak(u);
        }
      } catch {
        /* ignore */
      }
    }, delayMs);

    pendingSpeakTimers.add(timerId);
  } catch {
    /* ignore */
  }
}

export function stopSpeaking() {
  for (const id of pendingSpeakTimers) {
    window.clearTimeout(id);
  }
  pendingSpeakTimers.clear();
  try {
    if (speechSupported()) window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}

// ---------- Standalone PWA & Fullscreen helpers ----------

export function isStandalonePwa(): boolean {
  try {
    const nav = navigator as unknown as { standalone?: boolean };
    return (
      Boolean(nav.standalone) ||
      window.matchMedia("(display-mode: standalone)").matches
    );
  } catch {
    return false;
  }
}

export function isFullscreen(): boolean {
  try {
    const doc = document as unknown as {
      fullscreenElement?: Element | null;
      webkitFullscreenElement?: Element | null;
    };
    return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
  } catch {
    return false;
  }
}

export function toggleFullscreen() {
  try {
    const el = document.documentElement as unknown as {
      requestFullscreen?: () => Promise<void>;
      webkitRequestFullscreen?: () => void;
    };
    const doc = document as unknown as {
      exitFullscreen?: () => Promise<void>;
      webkitExitFullscreen?: () => void;
    };
    if (!isFullscreen()) {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) req.call(el);
    } else {
      const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
      if (exit) exit.call(doc);
    }
  } catch {
    /* ignore */
  }
}
