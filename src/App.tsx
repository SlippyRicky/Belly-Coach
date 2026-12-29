import { useState, useEffect, useMemo, useCallback } from "react";
import {
  type ActiveKind,
  type DayPlan,
  type Exercise,
  type Lang,
  DAY_INDEX,
  WEEK,
  estimateSessionSeconds,
  getLangText,
  scaled,
  sessionExercises,
  weekIntensityLabel,
} from "./data/exercises";
import {
  isStandalonePwa,
  setPreferredVoice,
  setSoundEnabled,
  speak,
  speechSupported,
  stopSpeaking,
  toggleFullscreen,
  unlockAudioAndSpeech,
} from "./lib/audio";
import { type Phase, Player } from "./components/Player";
import { AthleticLogicModal } from "./components/AthleticLogicModal";
import { ExerciseDiagram } from "./components/ExerciseDiagram";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function sessionTitle(kind: DayPlan["kind"], lang: Lang): string {
  if (lang === "fr") {
    switch (kind) {
      case "core1":
        return "Gainage profond & stabilité";
      case "core2":
        return "Tai-chi fluide & taille";
      case "core3":
        return "Force globale & fessiers";
      case "core4":
        return "Tai-chi sur chaise & obliques";
      case "core5":
        return "Endurance & bas-ventre";
      case "core6":
        return "Tai-chi puissance & hanches";
      case "core7":
        return "Récupération, équilibre & golf";
      case "walk":
        return "Marche active";
      default:
        return "Repos ou étirements doux";
    }
  }
  switch (kind) {
    case "core1":
      return "Deep core & stability";
    case "core2":
      return "Tai Chi flow & waistline";
    case "core3":
      return "Full-body strength & glutes";
    case "core4":
      return "Chair Tai Chi & obliques";
    case "core5":
      return "Core endurance & lower abs";
    case "core6":
      return "Tai Chi power & hip hinge";
    case "core7":
      return "Recovery, balance & golf";
    case "walk":
      return "Walk";
    default:
      return "Rest or gentle stretching";
  }
}

function shortKindLabel(kind: DayPlan["kind"], lang: Lang): string {
  switch (kind) {
    case "core1":
      return lang === "fr" ? "Gainage profond" : "Deep Core";
    case "core2":
      return lang === "fr" ? "Tai-chi fluide" : "Tai Chi Flow";
    case "core3":
      return lang === "fr" ? "Force & fessiers" : "Strength";
    case "core4":
      return lang === "fr" ? "Tai-chi chaise" : "Chair Tai Chi";
    case "core5":
      return lang === "fr" ? "Endurance abdo" : "Endurance";
    case "core6":
      return lang === "fr" ? "Tai-chi & hanches" : "Tai Chi Power";
    case "core7":
      return lang === "fr" ? "Équilibre & golf" : "Balance & Golf";
    case "walk":
      return lang === "fr" ? "Marche" : "Walk";
    default:
      return lang === "fr" ? "Repos" : "Rest";
  }
}

function formatExercisePrescription(ex: Exercise, lang: Lang): string {
  const base =
    ex.mode === "hold"
      ? (() => {
          const secs = ex.holdSeconds ?? 5;
          const dur = secs >= 60 ? `${Math.round(secs / 60)} min` : `${secs}s`;
          return ex.sets > 1 ? `${ex.sets} × ${dur}` : dur;
        })()
      : (() => {
          const repsLabel = lang === "fr" ? "rép." : "reps";
          return ex.sets > 1
            ? `${ex.sets} × ${ex.reps ?? 10} ${repsLabel}`
            : `${ex.reps ?? 10} ${repsLabel}`;
        })();

  if (ex.sets > 1 && ex.restSeconds > 0) {
    return lang === "fr"
      ? `${base} · ${ex.restSeconds}s repos`
      : `${base} · ${ex.restSeconds}s rest`;
  }
  return base;
}

export default function App() {
  const [week, setWeek] = useState<number>(() => {
    try {
      const w = localStorage.getItem("bc-week");
      const parsed = w ? parseInt(w, 10) : 1;
      return parsed >= 1 && parsed <= 14 ? parsed : 1;
    } catch {
      return 1;
    }
  });
  const [view, setView] = useState<"home" | "player">("home");
  const [completed, setCompleted] = useState<Record<string, boolean>>(() => {
    try {
      const c = localStorage.getItem("bc-completed");
      if (!c) return {};
      const parsed: unknown = JSON.parse(c);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, boolean>;
      }
      return {};
    } catch {
      return {};
    }
  });
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const l = localStorage.getItem("bc-lang");
      return l === "fr" ? "fr" : "en";
    } catch {
      return "en";
    }
  });
  const [voiceName, setVoiceName] = useState<string>(() => {
    try {
      const v = localStorage.getItem("bc-voice") || "";
      if (v) setPreferredVoice(v);
      return v;
    } catch {
      return "";
    }
  });

  const [todayIdx, setTodayIdx] = useState(() => DAY_INDEX[new Date().getDay()]);
  const [selectedDay, setSelectedDay] = useState(() => DAY_INDEX[new Date().getDay()]);
  const [miniMode, setMiniMode] = useState(false);
  const [resumePoint, setResumePoint] = useState<{
    idx: number;
    set: number;
    phase: Phase;
    week: number;
    dayIdx: number;
  } | null>(null);

  const [voiceStatus, setVoiceStatus] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [showVoiceSettings, setShowVoiceSettings] = useState(false);
  const [showExerciseList, setShowExerciseList] = useState(false);
  const [expandedPreviewId, setExpandedPreviewId] = useState<string | null>(null);
  const [showAthleticLogic, setShowAthleticLogic] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [standalone, setStandalone] = useState(() => isStandalonePwa());
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installDismissed, setInstallDismissed] = useState(() => {
    try {
      return localStorage.getItem("bc-install-dismissed") === "true";
    } catch {
      return false;
    }
  });

  // Refresh todayIdx when the PWA comes back to the foreground after midnight.
  useEffect(() => {
    const syncToday = () => {
      const current = DAY_INDEX[new Date().getDay()];
      setTodayIdx((prev) => {
        if (prev !== current) {
          setSelectedDay((sel) => (sel === prev ? current : sel));
        }
        return current;
      });
      setStandalone(isStandalonePwa());
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") syncToday();
    };

    window.addEventListener("focus", syncToday);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", syncToday);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Capture Android Chrome's PWA install prompt so we can offer a 1-tap install button.
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstallPrompt(null);
      setStandalone(true);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // Load the list of phone voices (they arrive asynchronously on Android).
  useEffect(() => {
    if (!speechSupported()) return;
    const synth = window.speechSynthesis;
    const load = () => setVoices([...synth.getVoices()]);
    load();
    synth.addEventListener("voiceschanged", load);
    const t = window.setInterval(load, 1000);
    const stopPoll = window.setTimeout(() => window.clearInterval(t), 5000);
    return () => {
      synth.removeEventListener("voiceschanged", load);
      window.clearInterval(t);
      window.clearTimeout(stopPoll);
    };
  }, []);

  // Check if the selected day has an interrupted session that can be resumed.
  useEffect(() => {
    try {
      const p = localStorage.getItem(`bc-progress-${selectedDay}`);
      if (p) {
        const parsed = JSON.parse(p);
        if (
          parsed &&
          typeof parsed.idx === "number" &&
          parsed.phase !== "done" &&
          parsed.week === week
        ) {
          setResumePoint(parsed);
          return;
        }
      }
    } catch {
      /* ignore */
    }
    setResumePoint(null);
  }, [selectedDay, week, view]);

  const persist = useCallback((w: number, c: Record<string, boolean>) => {
    try {
      localStorage.setItem("bc-week", String(w));
      localStorage.setItem("bc-completed", JSON.stringify(c));
    } catch {
      /* ignore */
    }
  }, []);

  const toggleLang = useCallback(() => {
    setVoiceStatus("");
    setLang((prev) => {
      const next: Lang = prev === "en" ? "fr" : "en";
      try {
        localStorage.setItem("bc-lang", next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const chooseVoice = (name: string) => {
    setVoiceName(name);
    setPreferredVoice(name || null);
    try {
      localStorage.setItem("bc-voice", name);
    } catch {
      /* ignore */
    }
  };

  const handleMarkCompleted = useCallback(() => {
    if (miniMode) return;
    setCompleted((prev) => {
      const next = { ...prev, [`${week}-${selectedDay}`]: true };
      persist(week, next);
      return next;
    });
    setResumePoint(null);
  }, [miniMode, week, selectedDay, persist]);

  const toggleDayDone = (dayIndex: number) => {
    const key = `${week}-${dayIndex}`;
    const next = { ...completed, [key]: !completed[key] };
    if (!next[key]) delete next[key];
    setCompleted(next);
    persist(week, next);
  };

  const startFresh = (asMini = false) => {
    unlockAudioAndSpeech();
    setMiniMode(asMini);
    if (!asMini) {
      try {
        localStorage.removeItem(`bc-progress-${selectedDay}`);
      } catch {
        /* ignore */
      }
      setResumePoint(null);
    }
    setView("player");
  };

  const resumeSession = () => {
    unlockAudioAndSpeech();
    setMiniMode(false);
    setView("player");
  };

  const handleTestVoice = () => {
    unlockAudioAndSpeech();
    setSoundEnabled(true);
    if (!speechSupported()) {
      setVoiceStatus(
        lang === "fr"
          ? "❌ Ce navigateur ne gère pas la synthèse vocale. Essayez Chrome."
          : "❌ This browser does not offer speech synthesis. Try Chrome."
      );
      return;
    }
    const synth = window.speechSynthesis;
    const countForLang = () =>
      synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang)).length;
    const report = (n: number) =>
      setVoiceStatus(
        n === 0
          ? lang === "fr"
            ? "⚠️ Moteur détecté mais 0 voix française trouvée. Mettez à jour « Services vocaux Google » ou ouvrez dans Chrome."
            : "⚠️ Engine present but 0 English voice found. Update Google Speech Services, or test in Chrome."
          : lang === "fr"
            ? `✅ Moteur OK, ${n} voix française(s) disponible(s). Si rien ne sort, montez le volume MÉDIA.`
            : `✅ Engine OK, ${n} English voice(s) available. If you hear nothing, raise the MEDIA volume.`
      );
    const initialCount = countForLang();
    if (initialCount > 0) {
      report(initialCount);
    } else {
      let done = false;
      synth.addEventListener(
        "voiceschanged",
        () => {
          if (done) return;
          done = true;
          report(countForLang());
        },
        { once: true }
      );
      window.setTimeout(() => {
        if (!done) {
          done = true;
          report(countForLang());
        }
      }, 3000);
    }
    stopSpeaking();
    speak(
      lang === "fr"
        ? "Test vocal. Si vous entendez ceci, le guidage vocal fonctionnera pendant votre séance."
        : "Voice test. If you can hear this, the spoken guidance will work during your session.",
      { rate: 1, pitch: 1, lang },
      350
    );
  };

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstallPrompt(null);
      }
    } catch {
      /* ignore */
    }
  };

  const dismissInstall = () => {
    setInstallDismissed(true);
    try {
      localStorage.setItem("bc-install-dismissed", "true");
    } catch {
      /* ignore */
    }
  };

  const selected = WEEK[selectedDay];
  const selectedKey = `${week}-${selectedDay}`;
  const doneThisWeek = WEEK.filter((_, i) => completed[`${week}-${i}`]).length;
  const activeKind: ActiveKind = miniMode ? "mini" : selected.kind;
  const dayLabel = lang === "fr" ? selected.labelFr : selected.label;
  const activeLabel = miniMode
    ? lang === "fr"
      ? "Minimum du matin"
      : "Morning minimum"
    : dayLabel;

  const dayPreviewExercises = useMemo(
    () => sessionExercises(selected.kind, week).map((e) => scaled(e, week)),
    [selected.kind, week]
  );

  const playerExercises = useMemo(
    () => sessionExercises(activeKind, week).map((e) => scaled(e, week)),
    [activeKind, week]
  );

  const langVoices = useMemo(
    () =>
      voices
        .filter((v) => v.lang.toLowerCase().startsWith(lang))
        .sort((a, b) => a.name.localeCompare(b.name)),
    [voices, lang]
  );

  const selectedVoiceValue = useMemo(
    () => (langVoices.some((v) => v.name === voiceName) ? voiceName : ""),
    [langVoices, voiceName]
  );

  const estimatedMinutes = Math.max(
    1,
    Math.round(estimateSessionSeconds(dayPreviewExercises) / 60)
  );

  if (view === "player") {
    return (
      <Player
        exercises={playerExercises}
        dayLabel={activeLabel}
        dayIdx={miniMode ? 99 : selectedDay}
        week={week}
        lang={lang}
        onToggleLang={toggleLang}
        miniMode={miniMode}
        onExit={() => setView("home")}
        onMarkCompleted={handleMarkCompleted}
        onBackHome={() => {
          setMiniMode(false);
          setView("home");
        }}
        initial={
          !miniMode &&
          resumePoint &&
          resumePoint.week === week &&
          resumePoint.dayIdx === selectedDay
            ? { idx: resumePoint.idx, set: resumePoint.set, phase: resumePoint.phase }
            : undefined
        }
      />
    );
  }

  const canResume =
    resumePoint &&
    resumePoint.week === week &&
    resumePoint.dayIdx === selectedDay &&
    resumePoint.idx < dayPreviewExercises.length;

  return (
    <div className="min-h-[100dvh] bg-slate-900 text-white pt-[env(safe-area-inset-top)] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <div className="max-w-xl mx-auto px-4 py-5 flex flex-col gap-5">
        {/* Clean mobile header */}
        <header className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Belly Coach</h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-0.5">
              {lang === "fr"
                ? "15 minutes par jour. Le créneau existe chaque jour."
                : "15 minutes a day. The slot happens every day."}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={toggleLang}
              className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs"
              title="Switch English / Français"
            >
              {lang === "en" ? "FR" : "EN"}
            </button>
            <button
              onClick={() => setShowVoiceSettings((v) => !v)}
              className={`min-h-[44px] px-3 rounded-xl text-sm font-medium flex items-center gap-1.5 ${
                showVoiceSettings
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200"
              }`}
              aria-expanded={showVoiceSettings}
            >
              <span className="text-base leading-none">🔊</span>
              <span className="text-xs font-semibold">
                {lang === "fr" ? "Voix" : "Voice"}
              </span>
            </button>
            {!standalone && (
              <button
                onClick={toggleFullscreen}
                className="min-h-[44px] min-w-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xl flex items-center justify-center"
                aria-label="Toggle full screen"
                title="Full screen"
              >
                ⛶
              </button>
            )}
          </div>
        </header>

        {/* 1-tap Android PWA install banner */}
        {installPrompt && !standalone && !installDismissed && (
          <section className="rounded-2xl bg-emerald-500/15 border border-emerald-500/40 p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-emerald-200">
                {lang === "fr"
                  ? "Installer Belly Coach sur l'écran d'accueil"
                  : "Install Belly Coach on your phone"}
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                {lang === "fr"
                  ? "Plein écran sans barre de navigateur, fonctionne hors ligne."
                  : "Opens full-screen like an app and works offline."}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handleInstallClick}
                className="min-h-[40px] px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
              >
                {lang === "fr" ? "Installer" : "Install"}
              </button>
              <button
                onClick={dismissInstall}
                className="min-h-[40px] w-9 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white text-sm"
                aria-label="Dismiss install banner"
              >
                ✕
              </button>
            </div>
          </section>
        )}

        {/* Collapsible Voice Settings drawer */}
        {showVoiceSettings && (
          <section className="rounded-2xl bg-slate-800/80 border border-slate-700 p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">
                  {lang === "fr" ? "Réglages de la voix" : "Spoken guidance"}
                </p>
                <p className="text-xs text-slate-400">
                  {lang === "fr"
                    ? "Testez le son avant de poser le téléphone au sol."
                    : "Check sound before putting your phone on the floor."}
                </p>
              </div>
              <button
                onClick={handleTestVoice}
                className="min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm shrink-0"
              >
                🔊 {lang === "fr" ? "Tester" : "Test voice"}
              </button>
            </div>

            {voiceStatus && (
              <p className="text-xs bg-slate-900/70 border border-slate-700 rounded-xl px-3 py-2 text-amber-200 leading-relaxed">
                {voiceStatus}
              </p>
            )}

            {langVoices.length > 0 && (
              <div className="flex flex-col gap-1.5 text-sm">
                <label htmlFor="voice-select" className="text-slate-300 text-xs font-medium">
                  {lang === "fr"
                    ? `Voix du coach (${langVoices.length} en français)`
                    : `Coach's voice (${langVoices.length} in English)`}
                </label>
                <select
                  id="voice-select"
                  value={selectedVoiceValue}
                  onChange={(e) => {
                    chooseVoice(e.target.value);
                    setVoiceStatus(
                      e.target.value
                        ? lang === "fr"
                          ? "✅ Voix sélectionnée. Cliquez sur Tester ci-dessus."
                          : "✅ Voice chosen. Tap Test voice above to hear it."
                        : ""
                    );
                  }}
                  className="w-full min-h-[44px] bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-sm"
                >
                  <option value="">
                    {lang === "fr"
                      ? "Automatique (français)"
                      : "Automatic (English)"}
                  </option>
                  {langVoices.map((v) => (
                    <option key={`${v.name}-${v.lang}`} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </section>
        )}

        {/* Week selector (7x2 grid) + weekly progress bar */}
        <section className="rounded-2xl bg-slate-800/40 border border-slate-800 p-3.5 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-slate-300 font-semibold">
                {lang === "fr" ? `Semaine ${week}` : `Week ${week}`}
              </span>
              <button
                onClick={() => setShowAthleticLogic(true)}
                className="px-2.5 py-1 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-medium inline-flex items-center gap-1.5 transition-colors"
                title={lang === "fr" ? "Lire la logique du programme" : "Read the program athletic logic"}
              >
                <span className="text-sm leading-none">📖</span>
                <span>{weekIntensityLabel(week, lang)}</span>
              </button>
            </div>
            <span className="text-emerald-400 font-semibold tabular-nums">
              {doneThisWeek}/7 {lang === "fr" ? "faits" : "done"}
            </span>
          </div>

          <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-[width] duration-300"
              style={{ width: `${(doneThisWeek / 7) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((w) => (
              <button
                key={w}
                onClick={() => {
                  setWeek(w);
                  persist(w, completed);
                }}
                className={`h-10 rounded-xl text-sm font-semibold transition-colors ${
                  w === week
                    ? "bg-emerald-500 text-slate-950"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
        </section>

        {/* Selected day hero card */}
        <section
          className={`rounded-2xl p-5 border ${
            selected.kind === "rest"
              ? "bg-slate-800/50 border-slate-700"
              : "bg-gradient-to-br from-slate-800 to-slate-800/40 border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-slate-300 text-sm font-medium">
              {selectedDay === todayIdx
                ? lang === "fr"
                  ? "Aujourd'hui"
                  : "Today"
                : lang === "fr"
                  ? "Jour choisi"
                  : "Chosen day"}{" "}
              · {dayLabel}
            </p>
            <button
              onClick={() => toggleDayDone(selectedDay)}
              className={`min-h-[34px] text-xs px-3 py-1 rounded-full font-semibold transition-colors ${
                completed[selectedKey]
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-slate-900/60 text-slate-400 hover:text-white border border-slate-700"
              }`}
              title="Toggle day completed (useful for golf or walks)"
            >
              {completed[selectedKey]
                ? lang === "fr"
                  ? "✓ Fait"
                  : "✓ Done"
                : lang === "fr"
                  ? "Marquer fait"
                  : "Mark done"}
            </button>
          </div>

          <h2 className="text-2xl font-bold mt-2">{sessionTitle(selected.kind, lang)}</h2>

          {dayPreviewExercises.length === 0 ? (
            <p className="text-slate-400 text-sm mt-1">
              {lang === "fr"
                ? "Journée de repos complet. Laissez le corps assimiler."
                : "Full rest day. Let the body absorb the work."}
            </p>
          ) : (
            <>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-sm text-slate-300">
                <span>
                  ~{estimatedMinutes} min · {dayPreviewExercises.length}{" "}
                  {lang === "fr"
                    ? dayPreviewExercises.length > 1
                      ? "exercices"
                      : "exercice"
                    : dayPreviewExercises.length > 1
                      ? "exercises"
                      : "exercise"}
                </span>
                <button
                  onClick={() => setShowExerciseList((v) => !v)}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 py-1 px-2 rounded-lg bg-slate-900/50"
                >
                  {showExerciseList
                    ? lang === "fr"
                      ? "Masquer ▲"
                      : "Hide ▲"
                    : lang === "fr"
                      ? "Voir le détail ▼"
                      : "Preview ▼"}
                </button>
              </div>

              {!showExerciseList ? (
                <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                  {dayPreviewExercises
                    .map((e) => getLangText(e, lang).name)
                    .join(" · ")}
                </p>
              ) : (
                <ul className="mt-3 space-y-1.5 border-t border-slate-700/70 pt-3">
                  {dayPreviewExercises.map((e) => {
                    const isExpanded = expandedPreviewId === e.id;
                    return (
                      <li key={e.id} className="bg-slate-900/40 rounded-xl overflow-hidden">
                        <button
                          onClick={() => setExpandedPreviewId(isExpanded ? null : e.id)}
                          className="w-full flex items-center justify-between gap-2 text-sm px-3 py-2 text-left hover:bg-slate-900/60"
                        >
                          <span className="text-slate-200 font-medium">
                            {getLangText(e, lang).name}
                          </span>
                          <span className="text-xs text-emerald-300 font-semibold shrink-0 tabular-nums">
                            {formatExercisePrescription(e, lang)} {isExpanded ? "▲" : "▾"}
                          </span>
                        </button>
                        {isExpanded && (
                          <div className="px-3 pb-3 pt-1">
                            <ExerciseDiagram exercise={e} lang={lang} />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              <div className="mt-4 flex flex-col gap-2.5">
                {canResume && resumePoint && (
                  <button
                    onClick={resumeSession}
                    className="w-full min-h-[56px] py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-950 font-bold text-lg"
                  >
                    ▶{" "}
                    {lang === "fr"
                      ? `Reprendre à l'exercice ${resumePoint.idx + 1}/${dayPreviewExercises.length}`
                      : `Resume at exercise ${resumePoint.idx + 1}/${dayPreviewExercises.length}`}
                  </button>
                )}
                <button
                  onClick={() => startFresh(false)}
                  className="w-full min-h-[56px] py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-slate-950 font-bold text-lg"
                >
                  {canResume
                    ? lang === "fr"
                      ? "Recommencer du début"
                      : "Start over from the beginning"
                    : lang === "fr"
                      ? `Démarrer (${estimatedMinutes} min)`
                      : `Start ${estimatedMinutes}-minute session`}
                </button>
                <button
                  onClick={() => startFresh(true)}
                  className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-700 text-amber-200 font-medium text-sm"
                >
                  <span className="text-base leading-none mr-1">☀️</span>
                  {lang === "fr"
                    ? "Minimum du matin (3 min : rentrés du ventre + respiration)"
                    : "Morning minimum (3 min: pull-ins and belly breathing)"}
                </button>
              </div>
            </>
          )}

          {selectedDay !== todayIdx && (
            <button
              onClick={() => setSelectedDay(todayIdx)}
              className="mt-3 w-full min-h-[40px] py-2 text-sm text-slate-300 hover:text-white"
            >
              ← {lang === "fr" ? "Revenir à aujourd'hui" : "Back to today"}
            </button>
          )}
        </section>

        {/* Weekly schedule */}
        <section>
          <h3 className="text-slate-300 text-sm font-semibold mb-2">
            {lang === "fr"
              ? "Cette semaine (touchez un jour)"
              : "This week (tap a day to open it)"}
          </h3>
          <div className="flex flex-col gap-1.5">
            {WEEK.map((d, i) => {
              const isSelected = i === selectedDay;
              const isToday = i === todayIdx;
              const isDone = Boolean(completed[`${week}-${i}`]);
              return (
                <button
                  key={i}
                  onClick={() => setSelectedDay(i)}
                  className={`min-h-[52px] flex items-center justify-between rounded-xl px-4 py-3 text-sm text-left transition-colors ${
                    isSelected
                      ? "bg-slate-800 border-2 border-emerald-500"
                      : isToday
                        ? "bg-slate-800 border border-emerald-600/50"
                        : "bg-slate-800/50 hover:bg-slate-800/80 border border-transparent"
                  }`}
                >
                  <span className={isSelected || isToday ? "font-semibold text-white" : "text-slate-300"}>
                    {lang === "fr" ? d.labelFr : d.label}
                    {isToday && (
                      <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                        {lang === "fr" ? "aujourd'hui" : "today"}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-2 text-slate-300">
                    <span className="text-xs sm:text-sm text-slate-400">
                      {shortKindLabel(d.kind, lang)}
                    </span>
                    {isDone && <span className="text-emerald-400 font-bold">✓</span>}
                    <span className="text-slate-500">▸</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Collapsible Guide & Tips accordion */}
        <section className="border-t border-slate-800 pt-3">
          <button
            onClick={() => setShowGuide((v) => !v)}
            className="w-full min-h-[48px] flex items-center justify-between rounded-xl px-4 py-3 bg-slate-800/40 hover:bg-slate-800/70 text-sm font-semibold text-slate-300"
            aria-expanded={showGuide}
          >
            <span>{lang === "fr" ? "Guide & conseils" : "Guide & tips"}</span>
            <span className="text-slate-400">{showGuide ? "▲" : "▼"}</span>
          </button>

          {showGuide && (
            <div className="mt-2 rounded-2xl bg-slate-800/40 p-4 text-sm text-slate-300 leading-relaxed space-y-3">
              <p>
                <strong className="text-white">How a session runs:</strong> once you press Start,
                everything is automatic. Each exercise announces itself with a short countdown, then
                the work timer runs on its own, then a rest timer, then the next exercise. You
                never have to press anything; Pause and Skip are there only if you want them.
              </p>
              <p>
                <strong className="text-white">Voice:</strong> at the start of each exercise, a
                lively voice names it and gives the key tip; five seconds later, a slower, calmer
                voice reads the full step-by-step description. The speaker toggle at the top of the
                session turns both the beeps and the voice on or off.
              </p>
              <p>
                <strong className="text-white">If the voice is silent on Android:</strong> 1) open
                Voice above and tap "Test voice"; if you hear it, all is well. 2) If not, check the
                phone's <em>media volume</em> (press a volume button, tap the slider options, and
                raise "Media"). 3) Check that a speech engine is installed: Settings › General
                management (or Accessibility) › Text-to-speech output, choose "Google Speech
                Services", tap it and install/refresh voices if prompted. 4) Open the app in Chrome
                over HTTPS rather than an in-app browser.
              </p>
              <p>
                <strong className="text-white">Progression rule:</strong> each week, one thing gets
                slightly harder. Never two. If a week feels heavy, repeat the previous week instead.
              </p>
              <p>
                <strong className="text-white">Golf:</strong> a walked course round replaces any
                walk day; an 18-hole round counts as the long Saturday session (you can tap "Mark
                done" on that day). Range swings are welcome extra core work. Keep swings smooth
                rather than maximum-effort during the first weeks.
              </p>
              <p>
                <strong className="text-white">Safety:</strong> stop any exercise causing sharp
                pain, dizziness, or chest discomfort, and mention it to your doctor. Muscle
                soreness the next day is normal.
              </p>
            </div>
          )}
        </section>
      </div>

      <AthleticLogicModal
        open={showAthleticLogic}
        lang={lang}
        week={week}
        onClose={() => setShowAthleticLogic(false)}
      />
    </div>
  );
}
