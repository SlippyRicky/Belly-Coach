import { useEffect, useMemo, useState } from "react";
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
    const anchors = getMuscleAnchor(zone, skel);
    anchors.forEach((pt3, i) => {
      const p = project3D(pt3, cam, W, H, rot90);
      const isBreath = zone === "diaphragm";
      const rBase =
        zone === "abs" || zone === "chest" || zone === "upperBack"
          ? 14
          : zone === "lowerAbs" || zone === "lowerBack"
            ? 12
            : 10.5;
      const pulse = isBreath ? 0.8 + skel.breath * 0.45 : 0.85 + effort * 0.35;
      const r = rBase * pulse;

      items.push({
        z: p.z + 0.25,
        el: (
          <g key={`muscle-${zone}-${i}`}>
            <circle
              cx={p.x}
              cy={p.y}
              r={r * 1.25}
              fill={isBreath ? "#f97316" : "#ef4444"}
              fillOpacity={0.18 + effort * 0.24}
            />
            <circle
              cx={p.x}
              cy={p.y}
              r={r * 0.72}
              fill="#f97316"
              fillOpacity={0.38 + effort * 0.42}
              stroke="#ef4444"
              strokeWidth="1.4"
              strokeOpacity={0.7 + effort * 0.3}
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

  // Reset rotation preference whenever exercise changes (always default upright)
  useEffect(() => {
    setRotated90(false);
    setProgress(0);
    setPlaying(true);
  }, [exercise.id]);

  // Movie-like rAF animation loop
  useEffect(() => {
    if (!playing || anim.keyframes.length < 2) return;
    let rafId = 0;
    let startTs = performance.now() - progress * anim.durationMs;

    const tick = (now: number) => {
      if (document.hidden) {
        startTs = now - progress * anim.durationMs;
      } else {
        const p = ((now - startTs) % anim.durationMs) / anim.durationMs;
        setProgress(p);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, exercise.id, anim.durationMs]);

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

  // Build effective camera (adjust zoom for taller 320x256 viewport or opt-in 90° rotation)
  const cam: Camera3D = useMemo(() => {
    if (rotated90) {
      return {
        ...anim.camera,
        zoom: anim.camera.zoom * 1.08,
      };
    }
    if (anim.vertical) {
      return {
        ...anim.camera,
        zoom: anim.camera.zoom * 0.8,
      };
    }
    return anim.camera;
  }, [anim.camera, anim.vertical, rotated90]);

  const sceneItems = useMemo(() => {
    const items: RenderItem[] = [...buildPropItems(anim.prop, cam, rotated90)];

    const proj = (v: Vec3): ProjectedPt => project3D(v, cam, W, H, rotated90);

    // Volumetric torso & pelvis quads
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
          fill="#cbd5e1"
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
          fill="#94a3b8"
          stroke="#64748b"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      ),
    });

    // Limb segments with depth-aware shading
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
          <line
            key={key}
            x1={pa.x}
            y1={pa.y}
            x2={pb.x}
            y2={pb.y}
            stroke={color}
            strokeWidth={width}
            strokeLinecap="round"
          />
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
          <circle cx={pHead.x} cy={pHead.y} r={11.5} fill="#f8fafc" stroke="#94a3b8" strokeWidth="1" />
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
        {/* Top corner controls: 90° rotation pill (for vertical exercises) + Play/Pause */}
        <div className="absolute top-2 left-2 right-2 z-10 flex items-center justify-between pointer-events-none">
          {anim.vertical ? (
            <button
              onClick={() => setRotated90((r) => !r)}
              className="pointer-events-auto px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-600/70 text-[11px] font-semibold text-slate-200 inline-flex items-center gap-1"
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

          <button
            onClick={() => setPlaying((p) => !p)}
            className="pointer-events-auto w-8 h-8 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-600/70 text-xs text-slate-200 flex items-center justify-center"
            aria-label={playing ? "Pause animation" : "Play animation"}
          >
            {playing ? "⏸" : "▶"}
          </button>
        </div>

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto max-h-72 sm:max-h-80 block"
          role="img"
          aria-label={exercise.name}
        >
          {sceneItems.map((item) => item.el)}
        </svg>

        {/* Subtle live cycle progress bar */}
        <div className="h-1 bg-slate-900 w-full">
          <div
            className="h-full bg-gradient-to-r from-orange-500 to-red-500"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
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
