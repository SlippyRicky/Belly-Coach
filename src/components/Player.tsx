import { useState, useEffect, useRef, useMemo } from "react";
import {
  type Exercise,
  type Lang,
  briefSeconds,
  estimateSessionSeconds,
  fmtClock,
  getExerciseDurationSeconds,
  getLangText,
  workSeconds,
} from "../data/exercises";
import {
  cueExerciseChange,
  cueSessionDone,
  cueTick,
  cueWorkEnd,
  cueWorkStart,
  isStandalonePwa,
  setSoundEnabled,
  speak,
  stopSpeaking,
  toggleFullscreen,
  unlockAudioAndSpeech,
} from "../lib/audio";
import { ExerciseDiagram } from "./ExerciseDiagram";

export type Phase = "brief" | "work" | "rest" | "done";

/** Strip trailing parenthetical tags from exercise names for faster, cleaner speech. */
function toSpokenName(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*$/, "").trim();
}

function cleanSpokenStep(step: string): string {
  return step.replace(/\s*\(([^)]*)\)/g, ", $1").replace(/\s+,/g, ",").trim();
}

/**
 * Fit the exercise name + as many actionable setup steps as cleanly finish inside `budgetSec`
 * so speech never collides with the GO beep or the next phase, without changing timer durations.
 */
function fitBriefSpeech(
  name: string,
  steps: string[],
  budgetSec: number
): { lines: string[]; rate: number } {
  const spokenName = `${toSpokenName(name)}.`;
  const cleanSteps = steps.map(cleanSpokenStep).filter(Boolean);
  if (cleanSteps.length === 0) return { lines: [spokenName], rate: 1.0 };

  const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;
  // Reserve ~1.2s margin before the phase ends; base TTS speed ~2.55 words/sec at rate 1.0
  const usableSec = Math.max(6, budgetSec - 1.2);
  const maxWordsAt100 = Math.floor(usableSec * 2.55);
  const maxWordsAt112 = Math.floor(usableSec * 2.55 * 1.12);

  const lines: string[] = [spokenName, cleanSteps[0]];
  let words = wordCount(spokenName) + wordCount(cleanSteps[0]);

  for (let i = 1; i < cleanSteps.length; i++) {
    const w = wordCount(cleanSteps[i]);
    if (words + w <= maxWordsAt112) {
      lines.push(cleanSteps[i]);
      words += w;
    } else {
      break;
    }
  }

  const rate =
    words <= maxWordsAt100
      ? 1.0
      : Math.min(1.12, Math.max(1.0, +(words / (usableSec * 2.55)).toFixed(2)));

  return { lines, rate };
}

type PlayerProps = {
  exercises: Exercise[];
  dayLabel: string;
  dayIdx: number;
  week: number;
  lang: Lang;
  onToggleLang: () => void;
  miniMode: boolean;
  onExit: () => void;
  onMarkCompleted: () => void;
  onBackHome: () => void;
  initial?: { idx: number; set: number; phase: Phase };
};

export function Player({
  exercises,
  dayLabel,
  dayIdx,
  week,
  lang,
  onToggleLang,
  miniMode,
  onExit,
  onMarkCompleted,
  onBackHome,
  initial,
}: PlayerProps) {
  const [idx, setIdx] = useState(initial?.idx ?? 0);
  const [set, setSet] = useState(initial?.set ?? 1);
  const [phase, setPhase] = useState<Phase>(initial?.phase ?? "brief");
  const [paused, setPaused] = useState(false);
  const [infoTab, setInfoTab] = useState<"visual" | "steps">("visual");
  const [sound, setSound] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("bc-sound");
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });
  const [standalone] = useState(() => isStandalonePwa());

  const ex = exercises[idx] ?? exercises[0];
  const isLast = idx === exercises.length - 1;
  const lastSet = set >= ex.sets;

  const getPhaseSeconds = (targetIdx: number, targetPhase: Phase, targetEx: Exercise) => {
    if (targetPhase === "brief") return briefSeconds(targetIdx);
    if (targetPhase === "work") return workSeconds(targetEx);
    if (targetPhase === "rest") return targetEx.restSeconds;
    return 0;
  };

  const initialDurationMs = getPhaseSeconds(idx, phase, ex) * 1000;
  const [remainingMs, setRemainingMs] = useState(initialDurationMs);
  const remainingMsRef = useRef(initialDurationMs);
  const endTimeRef = useRef(Date.now() + initialDurationMs);

  const soundRef = useRef(sound);
  soundRef.current = sound;

  useEffect(() => {
    setSoundEnabled(sound);
  }, [sound]);

  const prevKeyRef = useRef("");
  const tickedRef = useRef(-1);
  const sideWarnedRef = useRef("");
  const upcomingSpokenRef = useRef("");
  const spokenKeyRef = useRef("");
  const completedCalledRef = useRef(false);

  const remaining = Math.max(0, Math.ceil(remainingMs / 1000));
  const totalSec = getPhaseSeconds(idx, phase, ex);
  const totalMs = totalSec * 1000;

  const advanceAutomatic = () => {
    if (phase === "brief") {
      setPhase("work");
    } else if (phase === "work") {
      if (!lastSet) {
        setSet(set + 1);
        if (ex.restSeconds > 0) {
          setPhase("rest");
        } else {
          setPhase("work");
        }
      } else if (isLast) {
        stopSpeaking();
        setPhase("done");
      } else {
        stopSpeaking();
        setIdx(idx + 1);
        setSet(1);
        setInfoTab("visual");
        setPhase("brief");
      }
    } else if (phase === "rest") {
      setPhase("work");
    }
  };

  const advanceRef = useRef(advanceAutomatic);
  advanceRef.current = advanceAutomatic;

  // Reset the wall-clock deadline whenever phase, set, or exercise changes.
  useEffect(() => {
    if (phase === "done") return;
    const ms = getPhaseSeconds(idx, phase, ex) * 1000;
    remainingMsRef.current = ms;
    endTimeRef.current = Date.now() + ms;
    setRemainingMs(ms);
    setPaused(false);
    tickedRef.current = -1;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, set, phase]);

  // Persist resume state for full sessions (never write miniMode or done state).
  useEffect(() => {
    if (miniMode || phase === "done") return;
    try {
      localStorage.setItem(
        `bc-progress-${dayIdx}`,
        JSON.stringify({ week, dayIdx, idx, set, phase })
      );
    } catch {
      /* ignore */
    }
  }, [miniMode, week, dayIdx, idx, set, phase]);

  // Mark completion immediately on entering "done" so closing the celebration screen still saves progress.
  useEffect(() => {
    if (phase !== "done") return;
    if (!miniMode) {
      try {
        localStorage.removeItem(`bc-progress-${dayIdx}`);
      } catch {
        /* ignore */
      }
    }
    if (!completedCalledRef.current) {
      completedCalledRef.current = true;
      onMarkCompleted();
    }
  }, [phase, miniMode, dayIdx, onMarkCompleted]);

  // Sound + haptic cues on every automatic transition.
  useEffect(() => {
    if (phase === "done") {
      if (soundRef.current) cueSessionDone();
      return;
    }
    const key = `${idx}-${set}-${phase}`;
    if (prevKeyRef.current === key) return;
    prevKeyRef.current = key;
    if (!soundRef.current) return;
    if (phase === "brief") cueExerciseChange();
    if (phase === "work") cueWorkStart();
    if (phase === "rest") cueWorkEnd();
  }, [idx, set, phase]);

  // Soft ticks on the last 3 seconds of a work phase.
  useEffect(() => {
    if (phase === "work" && remaining <= 3 && remaining > 0 && tickedRef.current !== remaining) {
      tickedRef.current = remaining;
      if (soundRef.current) cueTick();
    }
  }, [remaining, phase]);

  // Spoken warning at the halfway point of a two-sided exercise.
  useEffect(() => {
    if (phase !== "work" || !ex.switchSide || remaining <= 0) return;
    const half = Math.floor(workSeconds(ex) / 2);
    const stamp = `${idx}-${set}`;
    if (remaining === half && sideWarnedRef.current !== stamp) {
      sideWarnedRef.current = stamp;
      if (soundRef.current) {
        const msg =
          lang === "fr"
            ? "Mi-parcours. Changez de côté maintenant."
            : "Half way. Switch sides now.";
        stopSpeaking();
        speak(msg, { rate: 1.0, pitch: 1.0, lang });
      }
    }
  }, [remaining, phase, ex, idx, set, lang]);

  // "Up next" announcement: 10 seconds before the last work phase of an exercise ends.
  const nextEx = isLast ? undefined : exercises[idx + 1];
  const upcoming = phase === "work" && lastSet && !isLast && remaining <= 10 && remaining > 0;
  useEffect(() => {
    if (!upcoming || !nextEx || !soundRef.current) return;
    const stamp = `${idx}-upnext`;
    if (upcomingSpokenRef.current === stamp) return;
    upcomingSpokenRef.current = stamp;
    const nextText = getLangText(nextEx, lang);
    const prefix = lang === "fr" ? "Ensuite" : "Up next";
    stopSpeaking();
    speak(`${prefix}, ${toSpokenName(nextText.name)}.`, { rate: 1.0, pitch: 1.0, lang });
  }, [upcoming, nextEx, idx, lang]);

  // Spoken guidance during the "brief" setup countdown (budget-fitted so it finishes before GO).
  const activeText = getLangText(ex, lang);
  useEffect(() => {
    const key = `${idx}-${lang}`;
    if (phase !== "brief" || !soundRef.current || spokenKeyRef.current === key) return;
    spokenKeyRef.current = key;
    stopSpeaking();
    const { lines, rate } = fitBriefSpeech(activeText.name, activeText.steps, briefSeconds(idx));
    speak(lines, { rate, pitch: 1.0, lang });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, phase, lang]);

  // Stop speaking on unmount.
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Keep the screen awake while an active session is running.
  useEffect(() => {
    if (paused || phase === "done") return;
    let lock: { release: () => Promise<void> } | null = null;
    let active = true;

    const requestLock = async () => {
      try {
        const wakeLockApi = (navigator as unknown as {
          wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };
        }).wakeLock;
        if (!wakeLockApi) return;
        const sentinel = await wakeLockApi.request("screen");
        if (active) {
          lock = sentinel;
        } else {
          sentinel.release().catch(() => {});
        }
      } catch {
        /* ignore */
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        requestLock();
      }
    };

    requestLock();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      try {
        lock?.release().catch(() => {});
      } catch {
        /* ignore */
      }
    };
  }, [paused, phase]);

  // Wall-clock 200ms ticker (survives background throttling / screen dimming without drift).
  useEffect(() => {
    if (paused || phase === "done") return;
    const intervalId = window.setInterval(() => {
      const left = Math.max(0, endTimeRef.current - Date.now());
      remainingMsRef.current = left;
      setRemainingMs(left);
      if (left <= 0) {
        window.clearInterval(intervalId);
        advanceRef.current();
      }
    }, 200);
    return () => window.clearInterval(intervalId);
  }, [paused, phase, idx, set]);

  const totalSessionSec = useMemo(() => estimateSessionSeconds(exercises), [exercises]);

  const elapsedSec = useMemo(() => {
    const before = exercises
      .slice(0, idx)
      .reduce((acc, item, i) => acc + getExerciseDurationSeconds(item, i), 0);
    if (phase === "done") return totalSessionSec;

    const brief = briefSeconds(idx);
    const work = workSeconds(ex);
    const currentElapsed = Math.max(0, (totalMs - remainingMs) / 1000);

    if (phase === "brief") {
      return before + currentElapsed;
    }
    if (phase === "work") {
      const prevSets = Math.max(0, set - 1);
      return before + brief + prevSets * (work + ex.restSeconds) + currentElapsed;
    }
    // In "rest", `set` was already incremented to the upcoming set.
    const finishedWorkSets = Math.max(1, set - 1);
    const finishedRests = Math.max(0, set - 2);
    return before + brief + finishedWorkSets * work + finishedRests * ex.restSeconds + currentElapsed;
  }, [exercises, idx, phase, set, ex, totalMs, remainingMs, totalSessionSec]);

  const sessionPct = totalSessionSec > 0 ? Math.min(100, (elapsedSec / totalSessionSec) * 100) : 0;
  const sessionLeftSec = Math.max(0, Math.round(totalSessionSec - elapsedSec));
  const sessionLeftLabel =
    sessionLeftSec >= 60
      ? lang === "fr"
        ? `~${Math.ceil(sessionLeftSec / 60)} min`
        : `~${Math.ceil(sessionLeftSec / 60)}m left`
      : fmtClock(sessionLeftSec);

  const togglePause = () => {
    unlockAudioAndSpeech();
    if (!paused) {
      const left = Math.max(0, endTimeRef.current - Date.now());
      remainingMsRef.current = left;
      setRemainingMs(left);
      stopSpeaking();
      setPaused(true);
    } else {
      endTimeRef.current = Date.now() + remainingMsRef.current;
      setPaused(false);
    }
  };

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    setSoundEnabled(next);
    if (!next) {
      stopSpeaking();
    } else {
      unlockAudioAndSpeech();
    }
    try {
      localStorage.setItem("bc-sound", String(next));
    } catch {
      /* ignore */
    }
  };

  const replayInstructions = () => {
    unlockAudioAndSpeech();
    if (!sound) {
      setSound(true);
      setSoundEnabled(true);
      try {
        localStorage.setItem("bc-sound", "true");
      } catch {
        /* ignore */
      }
    }
    stopSpeaking();
    speak(
      [toSpokenName(activeText.name) + ".", activeText.tip, ...activeText.steps],
      { rate: 0.95, pitch: 1.0, lang },
      180
    );
  };

  const handleExit = () => {
    stopSpeaking();
    onExit();
  };

  const handleSkipExercise = () => {
    unlockAudioAndSpeech();
    stopSpeaking();
    setPaused(false);
    if (isLast) {
      setPhase("done");
    } else {
      setIdx(idx + 1);
      setSet(1);
      setInfoTab("visual");
      setPhase("brief");
    }
  };

  const handleSkipTimer = () => {
    unlockAudioAndSpeech();
    setPaused(false);
    advanceAutomatic();
  };

  if (phase === "done") {
    return (
      <div className="min-h-[100dvh] bg-slate-900 text-white flex flex-col items-center justify-center p-8 text-center gap-6 pt-[env(safe-area-inset-top)] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="w-24 h-24 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-5xl">
          ✓
        </div>
        <h2 className="text-3xl font-bold">
          {lang === "fr" ? "Séance terminée" : "Session complete"}
        </h2>
        <p className="text-slate-300 max-w-sm text-base leading-relaxed">
          {lang === "fr"
            ? `${dayLabel}, semaine ${week}. L'habitude est protégée. À demain, même créneau de 15 minutes.`
            : `${dayLabel}, week ${week}. The habit is protected. See you tomorrow, same 15-minute slot.`}
        </p>
        <button
          onClick={onBackHome}
          className="mt-2 w-full max-w-xs py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-bold text-lg"
        >
          {lang === "fr" ? "Retour au programme" : "Back to the plan"}
        </button>
      </div>
    );
  }

  const pct = totalMs > 0 ? Math.min(100, Math.max(0, ((totalMs - remainingMs) / totalMs) * 100)) : 0;
  const ringCircumference = 2 * Math.PI * 44;

  const phaseLabel =
    phase === "brief"
      ? lang === "fr"
        ? "PRÉPAREZ-VOUS"
        : "GET READY"
      : phase === "work"
        ? ex.mode === "hold"
          ? lang === "fr"
            ? "MAINTENEZ"
            : "HOLD"
          : lang === "fr"
            ? "C'EST PARTI"
            : "GO"
        : lang === "fr"
          ? "REPOS"
          : "REST";

  const phaseColor =
    phase === "brief"
      ? "text-amber-300"
      : phase === "work"
        ? "text-emerald-400"
        : "text-sky-400";

  const phaseBadgeClass = paused
    ? "bg-slate-800/90 border-slate-700 text-slate-300"
    : phase === "brief"
      ? "bg-amber-500/15 border-amber-400/35 text-amber-300"
      : phase === "work"
        ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-300"
        : "bg-sky-500/15 border-sky-400/35 text-sky-300";

  const phaseDotClass = paused
    ? "bg-slate-400"
    : phase === "brief"
      ? "bg-amber-400"
      : phase === "work"
        ? "bg-emerald-400 animate-pulse"
        : "bg-sky-400";

  const ringStroke =
    phase === "work" ? "#34d399" : phase === "rest" ? "#38bdf8" : "#fbbf24";

  const ringGlowClass =
    phase === "work"
      ? "shadow-[0_0_24px_rgba(52,211,153,0.18)]"
      : phase === "rest"
        ? "shadow-[0_0_24px_rgba(56,189,248,0.18)]"
        : "shadow-[0_0_24px_rgba(251,191,36,0.16)]";

  const nextText = nextEx ? getLangText(nextEx, lang) : undefined;

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 text-white flex flex-col pt-[env(safe-area-inset-top)] pb-[max(0.85rem,env(safe-area-inset-bottom))]">
      {/* Top overall session progress bar */}
      <div className="h-1.5 bg-slate-900 w-full">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-[width] duration-300 ease-linear"
          style={{ width: `${sessionPct}%` }}
        />
      </div>

      {/* Compact single-row mobile header */}
      <header className="px-3 pt-2 pb-1 flex items-center justify-between gap-2 max-w-xl w-full mx-auto">
        <button
          onClick={handleExit}
          className="min-h-[42px] px-3 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-200 text-sm font-medium shrink-0 transition-colors"
        >
          ← {lang === "fr" ? "Quitter" : "Exit"}
        </button>

        <div className="text-center min-w-0">
          <p className="text-xs font-semibold text-slate-200 truncate">
            {lang === "fr" ? "Ex" : "Ex"} {idx + 1}/{exercises.length} ·{" "}
            <span className="tabular-nums text-slate-400">{sessionLeftLabel}</span>
          </p>
          <p className="text-[11px] text-slate-500 truncate">
            {dayLabel} · {lang === "fr" ? `Sem. ${week}` : `Wk ${week}`}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onToggleLang}
            className="min-h-[42px] min-w-[42px] px-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-xs transition-colors"
            title="Switch English / Français"
          >
            {lang === "en" ? "FR" : "EN"}
          </button>
          <button
            onClick={toggleSound}
            className="min-h-[42px] min-w-[42px] rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-xl flex items-center justify-center transition-colors"
            aria-label={sound ? "Mute sound" : "Enable sound"}
            title={sound ? "Sound on" : "Sound off"}
          >
            {sound ? "🔊" : "🔇"}
          </button>
          {!standalone && (
            <button
              onClick={toggleFullscreen}
              className="min-h-[42px] min-w-[42px] rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xl flex items-center justify-center transition-colors"
              aria-label="Toggle full screen"
              title="Full screen"
            >
              ⛶
            </button>
          )}
        </div>
      </header>

      {/* Main floor-readable content */}
      <main className="flex-1 px-3.5 py-1.5 max-w-xl w-full mx-auto flex flex-col gap-2.5">
        {upcoming && nextText && (
          <div className="w-full bg-slate-900/95 border border-amber-500/50 rounded-2xl px-3.5 py-2 text-center shadow-lg">
            <p className="text-amber-300 text-[11px] font-bold tracking-widest">
              {lang === "fr" ? "ENSUITE" : "UP NEXT"}
            </p>
            <p className="text-white font-semibold text-sm mt-0.5">{nextText.name}</p>
            <ol className="list-decimal list-inside text-slate-300 text-xs leading-snug mt-1 text-left space-y-0.5">
              {nextText.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>
        )}

        {/* Compact horizontal Title + Timer row */}
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <div className="flex-1 min-w-0 text-left">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-extrabold tracking-widest ${phaseBadgeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${phaseDotClass}`} />
              <span className={phaseColor}>
                {paused ? (lang === "fr" ? "EN PAUSE" : "PAUSED") : phaseLabel}
              </span>
            </span>
            <h2 className="text-xl font-bold leading-tight mt-1.5 tracking-tight text-white">
              {activeText.name}
            </h2>

            {ex.sets > 1 && (
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-400">
                <span>
                  {lang === "fr" ? `Série ${set} sur ${ex.sets}` : `Set ${set} of ${ex.sets}`}
                </span>
                {ex.alternateSides && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px]">
                    {set % 2 === 1
                      ? lang === "fr"
                        ? "côté droit"
                        : "right side"
                      : lang === "fr"
                        ? "côté gauche"
                        : "left side"}
                  </span>
                )}
                <div className="flex items-center gap-1" aria-hidden="true">
                  {Array.from({ length: ex.sets }).map((_, dotIdx) => {
                    const sNum = dotIdx + 1;
                    const doneDot = sNum < set;
                    const activeDot = sNum === set;
                    return (
                      <span
                        key={dotIdx}
                        className={`h-1.5 rounded-full transition-all ${
                          activeDot
                            ? "w-4 bg-emerald-400"
                            : doneDot
                              ? "w-1.5 bg-emerald-600"
                              : "w-1.5 bg-slate-800"
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {phase === "work" && ex.mode === "reps" && (
              <p className="text-slate-300 text-xs font-medium mt-1">
                {lang === "fr"
                  ? `Environ ${ex.reps} répétitions lentes`
                  : `About ${ex.reps} slow reps`}
              </p>
            )}
            {phase === "rest" && ex.alternateSides && (
              <p className="text-sky-300 text-xs font-medium mt-1">
                {set % 2 === 1
                  ? lang === "fr"
                    ? "Passez sur le côté droit"
                    : "Switch to right side"
                  : lang === "fr"
                    ? "Passez sur le côté gauche"
                    : "Switch to left side"}
              </p>
            )}
          </div>

          <div
            className={`relative w-[92px] h-[92px] sm:w-28 sm:h-28 shrink-0 rounded-full ${ringGlowClass}`}
          >
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="rgba(15, 23, 42, 0.85)"
                stroke="#1e293b"
                strokeWidth="6"
              />
              <circle
                key={`${idx}-${set}-${phase}`}
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke={ringStroke}
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeDasharray={`${ringCircumference}`}
                strokeDashoffset={`${ringCircumference * (1 - pct / 100)}`}
                className="transition-[stroke-dashoffset] duration-200 ease-linear"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl sm:text-4xl font-extrabold tabular-nums tracking-tight text-white">
                {remaining >= 60 ? fmtClock(remaining) : remaining}
              </span>
              {ex.mode === "hold" && phase === "work" && (
                <span className="text-[10px] font-medium text-slate-400">
                  {lang === "fr" ? "sec" : "sec"}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Visual diagram & written steps (2-tab studio panel) + Replay Voice */}
        <div className="bg-slate-900/75 border border-slate-800/90 rounded-2xl p-2.5 shadow-lg shadow-black/25">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex rounded-xl bg-slate-950/90 border border-slate-800/80 p-1 gap-1">
              <button
                onClick={() => setInfoTab("visual")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  infoTab === "visual"
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <span className="text-sm leading-none">🧍</span>
                <span>{lang === "fr" ? "Schéma" : "Visual"}</span>
              </button>
              <button
                onClick={() => setInfoTab("steps")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  infoTab === "steps"
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <span className="text-sm leading-none">📝</span>
                <span>{lang === "fr" ? "Étapes" : "Steps"}</span>
              </button>
            </div>
            <button
              onClick={replayInstructions}
              className="px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700/70 text-xs font-medium text-slate-200 shrink-0 inline-flex items-center gap-1.5 transition-colors"
              title="Replay spoken instructions"
            >
              <span className="text-base leading-none">🔊</span>
              <span>{lang === "fr" ? "Réécouter" : "Replay"}</span>
            </button>
          </div>

          <div className="mt-2.5">
            {infoTab === "visual" ? (
              <div className="space-y-2">
                <ExerciseDiagram exercise={ex} lang={lang} />
                <p className="text-amber-200/95 bg-amber-500/[0.07] border border-amber-500/20 rounded-xl px-3 py-2 text-[13px] leading-snug">
                  💡 {activeText.tip}
                </p>
              </div>
            ) : (
              <div>
                <ol className="list-decimal list-inside space-y-1.5 text-slate-200 text-sm leading-relaxed">
                  {activeText.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
                <p className="text-amber-200/95 bg-amber-500/[0.07] border border-amber-500/20 rounded-xl px-3 py-2 text-[13px] mt-2.5 leading-snug">
                  💡 {activeText.tip}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Thumb-zone bottom dock */}
        <div className="mt-auto pt-1.5 flex flex-col gap-2">
          {phase === "brief" && !paused ? (
            <div className="flex gap-2">
              <button
                onClick={handleSkipTimer}
                className="flex-1 min-h-[52px] py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-bold text-base shadow-lg shadow-emerald-500/15 transition-all"
              >
                {lang === "fr" ? "C'est prêt, commencer" : "I'm ready, start now"}
              </button>
              <button
                onClick={togglePause}
                className="min-h-[52px] px-5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-white font-semibold text-base transition-colors"
              >
                ⏸
              </button>
            </div>
          ) : (
            <button
              onClick={togglePause}
              className={`w-full min-h-[52px] py-3 px-4 rounded-2xl font-bold text-lg transition-all ${
                paused
                  ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/15"
                  : "bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-white"
              }`}
            >
              {paused
                ? lang === "fr"
                  ? "▶ Reprendre"
                  : "▶ Resume"
                : lang === "fr"
                  ? "⏸ Pause"
                  : "⏸ Pause"}
            </button>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleSkipTimer}
              className="flex-1 min-h-[46px] py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-sm font-medium transition-colors"
            >
              {lang === "fr" ? "Passer ce minuteur" : "Skip this timer"}
            </button>
            <button
              onClick={handleSkipExercise}
              className="flex-1 min-h-[46px] py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-sm font-medium transition-colors"
            >
              {isLast
                ? lang === "fr"
                  ? "Terminer"
                  : "Finish now"
                : lang === "fr"
                  ? "Exercice suivant ▸"
                  : "Next exercise ▸"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
