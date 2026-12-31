import { useEffect, useMemo, useRef, useState } from "react";
import type { Exercise, Lang } from "../data/exercises";
import { ANIMATIONS_3D } from "../data/animations3d";
import { type MuscleZone, buildSkeleton, lerpPoseParams } from "../lib/body3d";
import { MannequinStage } from "../lib/mannequinScene";
import { mapLabelToMuscleZones } from "../lib/muscleMapping";

export const DIAGRAM_IDS = Object.keys(ANIMATIONS_3D);

export function ExerciseDiagram({ exercise, lang }: { exercise: Exercise; lang: Lang }) {
  const anim = ANIMATIONS_3D[exercise.id] ?? ANIMATIONS_3D["pull-in"];
  const muscles = exercise.muscles[lang];

  const [playing, setPlaying] = useState(true);
  const [rotated90, setRotated90] = useState(false);
  const [speed, setSpeed] = useState<1 | 0.5>(1);
  const [isOrbited, setIsOrbited] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);
  const [spotlightIdx, setSpotlightIdx] = useState<number | null>(null);
  const [webglError, setWebglError] = useState(false);

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<MannequinStage | null>(null);

  // Live mutable refs so the 60 FPS WebGL loop runs with zero React re-renders per frame
  const stateRef = useRef({
    exerciseId: exercise.id,
    anim,
    playing: true,
    speed: 1 as 1 | 0.5,
    rotated90: false,
    progress: 0,
    orbitYaw: 0,
    orbitPitch: 0,
    spotlightZones: null as MuscleZone[] | null,
  });

  const dragRef = useRef<{
    id: number;
    x: number;
    y: number;
    yaw: number;
    pitch: number;
  } | null>(null);

  // Map each muscle pill to its corresponding 3D anatomical muscle zone(s)
  const pillZones = useMemo(
    () => muscles.map((label, i) => mapLabelToMuscleZones(label, anim.muscles, i)),
    [muscles, anim.muscles]
  );

  const spotlightZones = useMemo(
    () => (spotlightIdx !== null ? pillZones[spotlightIdx] ?? null : null),
    [spotlightIdx, pillZones]
  );

  // Sync reactive UI controls into the rAF loop ref
  useEffect(() => {
    stateRef.current.playing = playing;
    stateRef.current.speed = speed;
    stateRef.current.rotated90 = rotated90;
    stateRef.current.spotlightZones = spotlightZones;
  }, [playing, speed, rotated90, spotlightZones]);

  // Reset camera, tilt, spotlight, and animation phase whenever exercise changes (always default 0° upright!)
  useEffect(() => {
    setRotated90(false);
    setIsOrbited(false);
    setSpotlightIdx(null);
    setPlaying(true);

    stateRef.current.exerciseId = exercise.id;
    stateRef.current.anim = anim;
    stateRef.current.rotated90 = false;
    stateRef.current.orbitYaw = 0;
    stateRef.current.orbitPitch = 0;
    stateRef.current.progress = 0;
    stateRef.current.playing = true;
    stateRef.current.spotlightZones = null;
  }, [exercise.id, anim]);

  // Initialize Three.js WebGL studio stage once per mount + ResizeObserver + 60 FPS rAF loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = stageWrapRef.current;
    if (!canvas || !wrap) return;

    let stage: MannequinStage;
    try {
      stage = new MannequinStage(canvas);
      stageRef.current = stage;
      setWebglError(false);
    } catch {
      setWebglError(true);
      return;
    }

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        stage.resize(Math.round(rect.width), Math.round(rect.height));
      }
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(wrap);

    let rafId = 0;
    let lastTs = performance.now();

    const renderLoop = (now: number) => {
      const dt = Math.min(80, Math.max(0, now - lastTs));
      lastTs = now;

      const s = stateRef.current;
      if (s.playing && !document.hidden && s.anim.keyframes.length >= 2) {
        const effectiveDuration = s.anim.durationMs / s.speed;
        s.progress = (s.progress + dt / effectiveDuration) % 1;
      }

      const frames = s.anim.keyframes;
      const pose =
        frames.length === 1
          ? frames[0]
          : (() => {
              const segCount = frames.length - 1;
              const scaled = s.progress * segCount;
              const idx = Math.min(segCount - 1, Math.floor(scaled));
              const localT = scaled - idx;
              return lerpPoseParams(frames[idx], frames[idx + 1], localT);
            })();

      const skel = buildSkeleton(pose);

      stage.renderFrame({
        exerciseId: s.exerciseId,
        anim: s.anim,
        skel,
        orbitYaw: s.orbitYaw,
        orbitPitch: s.orbitPitch,
        rotated90: s.rotated90,
        spotlightZones: s.spotlightZones,
      });

      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      stage.dispose();
      stageRef.current = null;
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yaw: stateRef.current.orbitYaw,
      pitch: stateRef.current.orbitPitch,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!hasDragged && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
      setHasDragged(true);
    }

    const basePitch = stateRef.current.anim.camera.pitch;
    // Intuitive studio orbit: dragging right rotates camera left (turns mannequin right toward viewer)
    const nextYaw = d.yaw - dx * 0.68;
    const nextPitch = Math.max(-12 - basePitch, Math.min(68 - basePitch, d.pitch + dy * 0.42));

    stateRef.current.orbitYaw = nextYaw;
    stateRef.current.orbitPitch = nextPitch;

    const orbitedNow = Math.abs(nextYaw) > 2 || Math.abs(nextPitch) > 2;
    if (orbitedNow !== isOrbited) {
      setIsOrbited(orbitedNow);
    }
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.id === e.pointerId) {
      dragRef.current = null;
    }
  };

  const resetOrbit = () => {
    stateRef.current.orbitYaw = 0;
    stateRef.current.orbitPitch = 0;
    setIsOrbited(false);
  };

  const spotlightLabel = spotlightIdx !== null ? muscles[spotlightIdx] : null;

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={stageWrapRef}
        className="relative w-full h-[clamp(245px,36dvh,342px)] rounded-xl border border-slate-700/70 overflow-hidden bg-[radial-gradient(ellipse_at_50%_42%,rgba(28,41,62,0.82),rgba(4,9,20,0.99))] shadow-inner"
      >
        {/* Top corner frosted studio controls: 90° tilt + reset orbit on left; slow-mo + Play/Pause on right */}
        <div className="absolute top-2 left-2 right-2 z-10 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5 pointer-events-auto">
            {anim.vertical ? (
              <button
                type="button"
                onClick={() => setRotated90((r) => !r)}
                className={`h-7 px-2.5 rounded-lg backdrop-blur-md border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                  rotated90
                    ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-200"
                    : "bg-slate-900/75 hover:bg-slate-800/90 border-slate-700/80 text-slate-200"
                }`}
                title="Toggle 90° wide view"
              >
                <span>↻</span>
                <span>
                  {rotated90
                    ? lang === "fr"
                      ? "0° · Droit"
                      : "0° · Upright"
                    : lang === "fr"
                      ? "90° · Tourner"
                      : "90° · Tilt"}
                </span>
              </button>
            ) : (
              <span className="h-7 px-2 rounded-lg backdrop-blur-md bg-slate-900/70 border border-slate-700/60 text-[10px] font-bold tracking-wider text-slate-300 inline-flex items-center">
                3D
              </span>
            )}
            {isOrbited && (
              <button
                type="button"
                onClick={resetOrbit}
                className="h-7 px-2 rounded-lg backdrop-blur-md bg-slate-900/75 hover:bg-slate-800/90 border border-slate-700/80 text-[11px] font-semibold text-slate-200"
                title={lang === "fr" ? "Réinitialiser la vue" : "Reset camera view"}
                aria-label={lang === "fr" ? "Réinitialiser la vue" : "Reset camera view"}
              >
                ↺
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
              className={`h-7 px-2.5 rounded-lg backdrop-blur-md border text-[11px] font-bold transition-colors ${
                speed === 0.5
                  ? "bg-amber-500/20 border-amber-400/60 text-amber-300"
                  : "bg-slate-900/75 hover:bg-slate-800/90 border-slate-700/80 text-slate-200"
              }`}
              title={lang === "fr" ? "Vitesse d'animation" : "Animation speed"}
            >
              {speed === 0.5 ? "0.5×" : "1×"}
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="w-7 h-7 rounded-lg backdrop-blur-md bg-slate-900/75 hover:bg-slate-800/90 border border-slate-700/80 text-[11px] text-slate-200 flex items-center justify-center"
              aria-label={playing ? "Pause animation" : "Play animation"}
            >
              {playing ? "⏸" : "▶"}
            </button>
          </div>
        </div>

        {/* Bottom-left active muscle spotlight indicator when user taps a muscle badge */}
        {spotlightLabel && (
          <button
            type="button"
            onClick={() => setSpotlightIdx(null)}
            className="absolute bottom-2 left-2 z-10 px-2.5 py-1 rounded-lg backdrop-blur-md bg-orange-500/20 border border-orange-400/60 text-[11px] font-semibold text-orange-200 inline-flex items-center gap-1.5 hover:bg-orange-500/30 transition-colors"
            title={lang === "fr" ? "Afficher tous les muscles" : "Show all active muscles"}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
            <span>{spotlightLabel}</span>
            <span className="text-orange-300/80 text-[10px]">✕</span>
          </button>
        )}

        {/* Bottom-right subtle 3D drag cue */}
        {!hasDragged && (
          <div className="absolute bottom-2 right-2 z-10 pointer-events-none px-2 py-0.5 rounded-md backdrop-blur-md bg-slate-900/70 border border-slate-700/60 text-[10px] font-medium text-slate-400">
            {lang === "fr" ? "↔ Glisser 3D" : "↔ Drag 3D"}
          </div>
        )}

        {webglError ? (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-400 px-4 text-center">
            {lang === "fr"
              ? "Aperçu 3D indisponible sur ce navigateur."
              : "3D preview unavailable on this browser."}
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="w-full h-full block touch-none select-none cursor-grab active:cursor-grabbing"
            role="img"
            aria-label={exercise.name}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
          />
        )}
      </div>

      {/* Interactive active muscle badges: tap any pill to spotlight that muscle on the 3D figure */}
      <div className="flex items-center flex-wrap gap-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mr-0.5">
          {lang === "fr" ? "Muscles actifs :" : "Active:"}
        </span>
        {muscles.map((m, i) => {
          const isSelected = spotlightIdx === i;
          const isDimmed = spotlightIdx !== null && !isSelected;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setSpotlightIdx((prev) => (prev === i ? null : i))}
              aria-pressed={isSelected}
              className={`text-xs px-2.5 py-0.5 rounded-full border font-medium inline-flex items-center gap-1.5 transition-all ${
                isSelected
                  ? "bg-orange-500/25 text-orange-100 border-orange-400 shadow-[0_0_12px_rgba(249,115,22,0.3)]"
                  : isDimmed
                    ? "bg-slate-900/60 text-slate-400 border-slate-700/70 opacity-65 hover:opacity-100"
                    : "bg-orange-500/15 text-orange-200 border-orange-500/40 hover:bg-orange-500/25"
              }`}
              title={
                lang === "fr"
                  ? "Appuyer pour cibler ce muscle en 3D"
                  : "Tap to spotlight this muscle in 3D"
              }
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isSelected
                    ? "bg-orange-300 shadow-[0_0_6px_#fb923c]"
                    : isDimmed
                      ? "bg-slate-500"
                      : "bg-orange-400"
                }`}
              />
              <span>{m}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
