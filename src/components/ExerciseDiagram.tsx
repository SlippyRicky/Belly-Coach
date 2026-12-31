import { useEffect, useMemo, useRef, useState } from "react";
import type { Exercise, Lang } from "../data/exercises";
import { ANIMATIONS_3D } from "../data/animations3d";
import {
  type Camera3D,
  type MuscleZone,
  type ProjectedPt,
  type Prop3D,
  type Skeleton3D,
  type Vec3,
  buildSkeleton,
  lerpPoseParams,
  midpoint3D,
  project3D,
} from "../lib/body3d";

export const DIAGRAM_IDS = Object.keys(ANIMATIONS_3D);

const W = 320;
const H = 256;

type RenderItem = {
  z: number;
  el: JSX.Element;
};

function projectQuad(
  pts: [Vec3, Vec3, Vec3, Vec3],
  cam: Camera3D,
  rot90: boolean
): { poly: string; z: number } {
  const p = pts.map((v) => project3D(v, cam, W, H, rot90));
  const z = (p[0].z + p[1].z + p[2].z + p[3].z) / 4;
  return {
    poly: p.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" "),
    z,
  };
}

function buildPropItems(prop: Prop3D, cam: Camera3D, rot90: boolean): RenderItem[] {
  const items: RenderItem[] = [];

  if (prop === "mat") {
    const mat = projectQuad(
      [
        [-0.36, 0.0, -0.92],
        [0.36, 0.0, -0.92],
        [0.36, 0.0, 0.92],
        [-0.36, 0.0, 0.92],
      ],
      cam,
      rot90
    );
    items.push({
      z: mat.z - 2,
      el: (
        <polygon
          key="prop-mat"
          points={mat.poly}
          fill="#1e293b"
          stroke="#334155"
          strokeWidth="1.5"
        />
      ),
    });
  } else if (prop === "floor") {
    const floor = projectQuad(
      [
        [-0.55, 0.0, -0.55],
        [0.55, 0.0, -0.55],
        [0.55, 0.0, 0.55],
        [-0.55, 0.0, 0.55],
      ],
      cam,
      rot90
    );
    items.push({
      z: floor.z - 2,
      el: (
        <polygon
          key="prop-floor"
          points={floor.poly}
          fill="#1e293b"
          fillOpacity={0.75}
          stroke="#334155"
          strokeWidth="1.4"
        />
      ),
    });
  } else if (prop === "chair") {
    const floor = projectQuad(
      [
        [-0.45, 0.0, -0.45],
        [0.45, 0.0, -0.45],
        [0.45, 0.0, 0.45],
        [-0.45, 0.0, 0.45],
      ],
      cam,
      rot90
    );
    const seat = projectQuad(
      [
        [-0.22, 0.46, -0.22],
        [0.22, 0.46, -0.22],
        [0.22, 0.46, 0.18],
        [-0.22, 0.46, 0.18],
      ],
      cam,
      rot90
    );
    const back = projectQuad(
      [
        [-0.21, 0.46, -0.22],
        [0.21, 0.46, -0.22],
        [0.21, 0.94, -0.24],
        [-0.21, 0.94, -0.24],
      ],
      cam,
      rot90
    );
    const legCoords: [Vec3, Vec3][] = [
      [[-0.2, 0.46, -0.2], [-0.2, 0, -0.2]],
      [[0.2, 0.46, -0.2], [0.2, 0, -0.2]],
      [[-0.2, 0.46, 0.16], [-0.2, 0, 0.16]],
      [[0.2, 0.46, 0.16], [0.2, 0, 0.16]],
    ];
    items.push({
      z: floor.z - 2.2,
      el: (
        <polygon
          key="prop-chair-floor"
          points={floor.poly}
          fill="#1e293b"
          fillOpacity={0.5}
          stroke="#334155"
          strokeWidth="1.2"
        />
      ),
    });
    legCoords.forEach(([a, b], i) => {
      const pa = project3D(a, cam, W, H, rot90);
      const pb = project3D(b, cam, W, H, rot90);
      items.push({
        z: (pa.z + pb.z) / 2 - 0.8,
        el: (
          <line
            key={`chair-leg-${i}`}
            x1={pa.x}
            y1={pa.y}
            x2={pb.x}
            y2={pb.y}
            stroke="#475569"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        ),
      });
    });
    items.push({
      z: seat.z - 0.6,
      el: (
        <polygon
          key="prop-chair-seat"
          points={seat.poly}
          fill="#334155"
          stroke="#475569"
          strokeWidth="1.5"
        />
      ),
    });
    items.push({
      z: back.z - 0.7,
      el: (
        <polygon
          key="prop-chair-back"
          points={back.poly}
          fill="#1e293b"
          fillOpacity={0.9}
          stroke="#475569"
          strokeWidth="1.5"
        />
      ),
    });
  } else if (prop === "wall") {
    const wall = projectQuad(
      [
        [-0.55, 0.0, 0.34],
        [0.55, 0.0, 0.34],
        [0.55, 1.82, 0.34],
        [-0.55, 1.82, 0.34],
      ],
      cam,
      rot90
    );
    const floor = projectQuad(
      [
        [-0.55, 0.0, -0.45],
        [0.55, 0.0, -0.45],
        [0.55, 0.0, 0.34],
        [-0.55, 0.0, 0.34],
      ],
      cam,
      rot90
    );
    items.push({
      z: floor.z - 2,
      el: (
        <polygon
          key="prop-wall-floor"
          points={floor.poly}
          fill="#1e293b"
          fillOpacity={0.7}
          stroke="#334155"
          strokeWidth="1.2"
        />
      ),
    });
    items.push({
      z: wall.z - 1.5,
      el: (
        <polygon
          key="prop-wall-panel"
          points={wall.poly}
          fill="#1e293b"
          fillOpacity={0.55}
          stroke="#475569"
          strokeWidth="1.5"
        />
      ),
    });
  }

  return items;
}

function getMuscleAnchor(zone: MuscleZone, skel: Skeleton3D): Vec3[] {
  switch (zone) {
    case "abs":
      return [midpoint3D(skel.waist, skel.chest)];
    case "lowerAbs":
      return [midpoint3D(skel.pelvis, skel.waist)];
    case "obliques":
      return [
        midpoint3D(skel.lWaist, skel.lShoulder),
        midpoint3D(skel.rWaist, skel.rShoulder),
      ];
    case "glutes":
      return [skel.lHip, skel.rHip];
    case "quads":
      return [midpoint3D(skel.lHip, skel.lKnee), midpoint3D(skel.rHip, skel.rKnee)];
    case "hamstrings":
      return [midpoint3D(skel.lHip, skel.lKnee), midpoint3D(skel.rHip, skel.rKnee)];
    case "calves":
      return [midpoint3D(skel.lKnee, skel.lAnkle), midpoint3D(skel.rKnee, skel.rAnkle)];
    case "shoulders":
      return [skel.lShoulder, skel.rShoulder];
    case "upperBack":
      return [midpoint3D(skel.chest, skel.neck)];
    case "chest":
      return [skel.chest];
    case "lowerBack":
      return [skel.waist];
    case "diaphragm":
      return [midpoint3D(skel.waist, skel.chest)];
  }
}

function renderMuscleGlow(
  muscles: MuscleZone[],
  skel: Skeleton3D,
  cam: Camera3D,
  rot90: boolean
): RenderItem[] {
  const items: RenderItem[] = [];
  const effort = Math.max(0.25, Math.min(1, skel.effort));

  muscles.forEach((zone) => {
    // Oriented glowing capsules along leg segments instead of round dots
    if (zone === "quads" || zone === "hamstrings" || zone === "calves") {
      const segs: [Vec3, Vec3][] =
        zone === "calves"
          ? [
              [skel.lKnee, skel.lAnkle],
              [skel.rKnee, skel.rAnkle],
            ]
          : [
              [skel.lHip, skel.lKnee],
              [skel.rHip, skel.rKnee],
            ];
      const pulse = 0.85 + effort * 0.35;
      segs.forEach(([a, b], i) => {
        const pa = project3D(a, cam, W, H, rot90);
        const pb = project3D(b, cam, W, H, rot90);
        // Trim 15% from ends so the highlight sits over the muscle belly, not the joint
        const x1 = pa.x + (pb.x - pa.x) * 0.16;
        const y1 = pa.y + (pb.y - pa.y) * 0.16;
        const x2 = pb.x - (pb.x - pa.x) * 0.16;
        const y2 = pb.y - (pb.y - pa.y) * 0.16;
        const z = (pa.z + pb.z) / 2 + 0.25;
        items.push({
          z,
          el: (
            <g key={`muscle-${zone}-${i}`}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#ef4444"
                strokeOpacity={0.22 + effort * 0.26}
                strokeWidth={15 * pulse}
                strokeLinecap="round"
              />
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#f97316"
                strokeOpacity={0.42 + effort * 0.42}
                strokeWidth={7.5 * pulse}
                strokeLinecap="round"
              />
            </g>
          ),
        });
      });
      return;
    }

    const anchors = getMuscleAnchor(zone, skel);
    anchors.forEach((pt3, i) => {
      const p = project3D(pt3, cam, W, H, rot90);
      const isBreath = zone === "diaphragm";
      const rBase =
        zone === "abs" || zone === "chest" || zone === "upperBack"
          ? 18
          : zone === "lowerAbs" || zone === "lowerBack"
            ? 15
            : 12.5;
      const pulse = isBreath ? 0.82 + skel.breath * 0.42 : 0.86 + effort * 0.32;
      const r = rBase * pulse;

      items.push({
        z: p.z + 0.25,
        el: (
          <g key={`muscle-${zone}-${i}`}>
            <circle
              cx={p.x}
              cy={p.y}
              r={r}
              fill={isBreath ? "url(#bc-breath-glow)" : "url(#bc-muscle-glow)"}
              fillOpacity={0.45 + effort * 0.45}
            />
            <circle
              cx={p.x}
              cy={p.y}
              r={r * 0.38}
              fill={isBreath ? "#fb923c" : "#f97316"}
              fillOpacity={0.4 + effort * 0.45}
            />
          </g>
        ),
      });
    });
  });

  return items;
}

export function ExerciseDiagram({ exercise, lang }: { exercise: Exercise; lang: Lang }) {
  const anim = ANIMATIONS_3D[exercise.id] ?? ANIMATIONS_3D["pull-in"];
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [rotated90, setRotated90] = useState(false);
  const [speed, setSpeed] = useState<1 | 0.5>(1);
  const [orbit, setOrbit] = useState({ yaw: 0, pitch: 0 });
  const [hasDragged, setHasDragged] = useState(false);
  const dragRef = useRef<{
    id: number;
    x: number;
    y: number;
    yaw: number;
    pitch: number;
  } | null>(null);

  // Reset rotation, orbit, and progress whenever exercise changes (always default upright)
  useEffect(() => {
    setRotated90(false);
    setOrbit({ yaw: 0, pitch: 0 });
    setProgress(0);
    setPlaying(true);
  }, [exercise.id]);

  // Movie-like rAF animation loop (supports 1x / 0.5x slow-motion)
  useEffect(() => {
    if (!playing || anim.keyframes.length < 2) return;
    let rafId = 0;
    const effectiveDuration = anim.durationMs / speed;
    let startTs = performance.now() - progress * effectiveDuration;

    const tick = (now: number) => {
      if (document.hidden) {
        startTs = now - progress * effectiveDuration;
      } else {
        const p = ((now - startTs) % effectiveDuration) / effectiveDuration;
        setProgress(p);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, exercise.id, anim.durationMs, speed]);

  // Interpolate current 3D pose from keyframes
  const poseParams = useMemo(() => {
    const frames = anim.keyframes;
    if (frames.length === 1) return frames[0];
    const segCount = frames.length - 1;
    const scaled = progress * segCount;
    const idx = Math.min(segCount - 1, Math.floor(scaled));
    const localT = scaled - idx;
    return lerpPoseParams(frames[idx], frames[idx + 1], localT);
  }, [anim.keyframes, progress]);

  const skel = useMemo(() => buildSkeleton(poseParams), [poseParams]);

  // Build effective camera (applies user 3D orbit + viewport zoom for upright / 90° modes)
  const cam: Camera3D = useMemo(() => {
    const yaw = anim.camera.yaw + orbit.yaw;
    const pitch = Math.max(-15, Math.min(65, anim.camera.pitch + orbit.pitch));
    if (rotated90) {
      return {
        ...anim.camera,
        yaw,
        pitch,
        zoom: anim.camera.zoom * 1.08,
      };
    }
    if (anim.vertical) {
      return {
        ...anim.camera,
        yaw,
        pitch,
        zoom: anim.camera.zoom * 0.8,
      };
    }
    return {
      ...anim.camera,
      yaw,
      pitch,
    };
  }, [anim.camera, anim.vertical, orbit.pitch, orbit.yaw, rotated90]);

  const isOrbited = Math.abs(orbit.yaw) > 2 || Math.abs(orbit.pitch) > 2;

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yaw: orbit.yaw,
      pitch: orbit.pitch,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!hasDragged && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
      setHasDragged(true);
    }
    setOrbit({
      yaw: d.yaw + dx * 0.75,
      pitch: Math.max(-15 - anim.camera.pitch, Math.min(65 - anim.camera.pitch, d.pitch + dy * 0.45)),
    });
  };

  const handlePointerEnd = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragRef.current?.id === e.pointerId) {
      dragRef.current = null;
    }
  };

  const sceneItems = useMemo(() => {
    const items: RenderItem[] = [...buildPropItems(anim.prop, cam, rotated90)];

    const proj = (v: Vec3): ProjectedPt => project3D(v, cam, W, H, rotated90);

    // Soft ground contact shadow under the body
    const shadowPts: ProjectedPt[] = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      shadowPts.push(
        proj([skel.pelvis[0] + Math.cos(a) * 0.32, 0.006, skel.pelvis[2] + Math.sin(a) * 0.24])
      );
    }
    const shadowZ = shadowPts.reduce((acc, p) => acc + p.z, 0) / shadowPts.length;
    items.push({
      z: shadowZ - 1.2,
      el: (
        <polygon
          key="body-shadow"
          points={shadowPts.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" ")}
          fill="#020617"
          fillOpacity={0.45}
        />
      ),
    });

    // Volumetric torso & pelvis quads with 3D gradient shading
    const upperTorso = projectQuad(
      [skel.lShoulder, skel.rShoulder, skel.rWaist, skel.lWaist],
      cam,
      rotated90
    );
    const lowerTorso = projectQuad(
      [skel.lWaist, skel.rWaist, skel.rHip, skel.lHip],
      cam,
      rotated90
    );

    items.push({
      z: upperTorso.z,
      el: (
        <polygon
          key="torso-upper"
          points={upperTorso.poly}
          fill="url(#bc-torso-upper)"
          stroke="#94a3b8"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      ),
    });
    items.push({
      z: lowerTorso.z - 0.02,
      el: (
        <polygon
          key="torso-lower"
          points={lowerTorso.poly}
          fill="url(#bc-torso-lower)"
          stroke="#64748b"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      ),
    });

    // Limb segments with outer dark silhouette for crisp 3D depth separation
    const addSegment = (
      key: string,
      a: Vec3,
      b: Vec3,
      width: number,
      side: "left" | "right" | "mid"
    ) => {
      const pa = proj(a);
      const pb = proj(b);
      const z = (pa.z + pb.z) / 2;
      const isFront = z > 0;
      const color =
        side === "mid"
          ? "#e2e8f0"
          : isFront
            ? "#f8fafc"
            : "#94a3b8";
      items.push({
        z,
        el: (
          <g key={key}>
            <line
              x1={pa.x}
              y1={pa.y}
              x2={pb.x}
              y2={pb.y}
              stroke="#0f172a"
              strokeOpacity={0.55}
              strokeWidth={width + 2.4}
              strokeLinecap="round"
            />
            <line
              x1={pa.x}
              y1={pa.y}
              x2={pb.x}
              y2={pb.y}
              stroke={color}
              strokeWidth={width}
              strokeLinecap="round"
            />
          </g>
        ),
      });
    };

    const addJoint = (key: string, pt: Vec3, r: number) => {
      const p = proj(pt);
      items.push({
        z: p.z + 0.03,
        el: <circle key={key} cx={p.x} cy={p.y} r={r} fill="#cbd5e1" />,
      });
    };

    // Neck
    addSegment("neck", skel.chest, skel.neck, 6, "mid");

    // Arms
    addSegment("l-uarm", skel.lShoulder, skel.lElbow, 7.2, "left");
    addSegment("l-farm", skel.lElbow, skel.lWrist, 5.8, "left");
    addSegment("r-uarm", skel.rShoulder, skel.rElbow, 7.2, "right");
    addSegment("r-farm", skel.rElbow, skel.rWrist, 5.8, "right");

    // Legs & feet
    addSegment("l-thigh", skel.lHip, skel.lKnee, 9.2, "left");
    addSegment("l-shin", skel.lKnee, skel.lAnkle, 7.4, "left");
    addSegment("l-foot", skel.lAnkle, skel.lToe, 5.2, "left");
    addSegment("r-thigh", skel.rHip, skel.rKnee, 9.2, "right");
    addSegment("r-shin", skel.rKnee, skel.rAnkle, 7.4, "right");
    addSegment("r-foot", skel.rAnkle, skel.rToe, 5.2, "right");

    // Joints
    addJoint("j-lsh", skel.lShoulder, 3.8);
    addJoint("j-rsh", skel.rShoulder, 3.8);
    addJoint("j-lel", skel.lElbow, 3);
    addJoint("j-rel", skel.rElbow, 3);
    addJoint("j-lkn", skel.lKnee, 3.8);
    addJoint("j-rkn", skel.rKnee, 3.8);

    // Head + facing dot
    const pHead = proj(skel.head);
    const pFace = proj([
      skel.head[0] + skel.faceDir[0] * 0.08,
      skel.head[1] + skel.faceDir[1] * 0.08,
      skel.head[2] + skel.faceDir[2] * 0.08,
    ]);
    items.push({
      z: pHead.z + 0.06,
      el: (
        <g key="head">
          <circle
            cx={pHead.x}
            cy={pHead.y}
            r={11.5}
            fill="url(#bc-head-grad)"
            stroke="#94a3b8"
            strokeWidth="1"
          />
          <circle cx={pFace.x} cy={pFace.y} r={2.2} fill="#0f172a" fillOpacity={0.55} />
        </g>
      ),
    });

    // Orange / red muscle activation highlights
    items.push(...renderMuscleGlow(anim.muscles, skel, cam, rotated90));

    return items.sort((a, b) => a.z - b.z);
  }, [anim.prop, anim.muscles, cam, rotated90, skel]);

  const muscles = exercise.muscles[lang];

  return (
    <div className="flex flex-col gap-2">
      <div className="relative rounded-xl bg-slate-950/80 border border-slate-700/70 overflow-hidden">
        {/* Top corner controls: 90° rotation + reset orbit on left; slow-mo + Play/Pause on right */}
        <div className="absolute top-2 left-2 right-2 z-10 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5 pointer-events-auto">
            {anim.vertical ? (
              <button
                onClick={() => setRotated90((r) => !r)}
                className="px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-600/70 text-[11px] font-semibold text-slate-200 inline-flex items-center gap-1"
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
              <span className="px-2 py-0.5 rounded-md bg-slate-900/70 text-[10px] font-semibold text-slate-400">
                3D
              </span>
            )}
            {isOrbited && (
              <button
                onClick={() => setOrbit({ yaw: 0, pitch: 0 })}
                className="px-2 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-600/70 text-[11px] font-semibold text-slate-200"
                title={lang === "fr" ? "Réinitialiser la vue" : "Reset camera view"}
              >
                ↺
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))}
              className={`h-8 px-2.5 rounded-lg border text-[11px] font-bold transition-colors ${
                speed === 0.5
                  ? "bg-amber-500/20 border-amber-400/60 text-amber-300"
                  : "bg-slate-800/90 hover:bg-slate-700 border-slate-600/70 text-slate-200"
              }`}
              title={lang === "fr" ? "Vitesse d'animation" : "Animation speed"}
            >
              {speed === 0.5 ? "0.5×" : "1×"}
            </button>
            <button
              onClick={() => setPlaying((p) => !p)}
              className="w-8 h-8 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-600/70 text-xs text-slate-200 flex items-center justify-center"
              aria-label={playing ? "Pause animation" : "Play animation"}
            >
              {playing ? "⏸" : "▶"}
            </button>
          </div>
        </div>

        {!hasDragged && (
          <div className="absolute bottom-2 right-2 z-10 pointer-events-none px-2 py-0.5 rounded-md bg-slate-900/75 border border-slate-700/60 text-[10px] font-medium text-slate-400">
            {lang === "fr" ? "↔ Glisser 3D" : "↔ Drag 3D"}
          </div>
        )}

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto max-h-72 sm:max-h-80 block touch-none select-none cursor-grab active:cursor-grabbing"
          role="img"
          aria-label={exercise.name}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        >
          <defs>
            <radialGradient id="bc-head-grad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="70%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </radialGradient>
            <linearGradient id="bc-torso-upper" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
            <linearGradient id="bc-torso-lower" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <radialGradient id="bc-muscle-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f97316" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#ef4444" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="bc-breath-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fb923c" stopOpacity="0.9" />
              <stop offset="60%" stopColor="#f97316" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
            </radialGradient>
          </defs>
          {sceneItems.map((item) => item.el)}
        </svg>
      </div>

      {/* Active muscle pills in orange/red */}
      <div className="flex items-center flex-wrap gap-1.5">
        <span className="text-xs font-semibold text-slate-400">
          {lang === "fr" ? "Muscles actifs :" : "Active:"}
        </span>
        {muscles.map((m) => (
          <span
            key={m}
            className="text-xs px-2.5 py-0.5 rounded-full bg-orange-500/15 text-orange-300 border border-orange-500/40 font-medium"
          >
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}
