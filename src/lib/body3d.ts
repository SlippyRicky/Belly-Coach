export type Vec3 = [number, number, number];

export type BasePosture =
  | "stand"
  | "sit"
  | "supine"
  | "prone"
  | "sideRight"
  | "quadruped";

export type MuscleZone =
  | "abs"
  | "lowerAbs"
  | "obliques"
  | "glutes"
  | "quads"
  | "hamstrings"
  | "calves"
  | "shoulders"
  | "biceps"
  | "upperBack"
  | "chest"
  | "lowerBack"
  | "diaphragm";

export type HandPinMode =
  | "wall"
  | "chairRail"
  | "danTianStacked"
  | "crossedChest"
  | "rightHandBelly"
  | "topThigh"
  | "quadrupedMat";

export type Prop3D = "mat" | "chair" | "wall" | "floor";

export type PropVariant = "default" | "wallFront" | "wallBack" | "chairBehind";

export type Camera3D = {
  /** Horizontal orbit in degrees (0 = front, 90 = right side, -90 = left side). */
  yaw: number;
  /** Vertical elevation in degrees (positive = looking down from above). */
  pitch: number;
  /** Projection scale factor (higher = closer framing). */
  zoom: number;
  /** World-space Y target to center in the viewport. */
  targetY?: number;
  /** Screen-space center offset in legacy SVG units. */
  offsetX?: number;
  offsetY?: number;
};

export type PoseParams = {
  base: BasePosture;
  pelvisOffset?: Vec3;
  pelvisLift?: number;
  /** Sagittal pelvic tilt in degrees (positive = posterior tuck / bridge lift). */
  pelvisTilt?: number;
  /** Whole-body pitch tilt applied after base posture (deg around world X). */
  bodyPitch?: number;
  /** Whole-body roll tilt applied after base posture (deg around world Z). */
  bodyRoll?: number;
  /** Spine forward flexion in degrees (negative = extension / cow). */
  torsoFlex?: number;
  /** Cat-cow spine arch (-1 = cow saddleback, +1 = cat rounded up). */
  spineArch?: number;
  /** Lateral torso bend in degrees (+ = bend right, - = bend left). */
  torsoSide?: number;
  /** Axial torso twist in degrees (+ = twist left, - = twist right). */
  torsoTwist?: number;
  headFlex?: number;
  headTwist?: number;
  /** [flexion (+forward), abduction (+out), externalRot] */
  lHip?: Vec3;
  rHip?: Vec3;
  /** Knee flexion in degrees (0 = straight, 90 = right angle). */
  lKnee?: number;
  rKnee?: number;
  /** Standing ankle plantarflexion in degrees (0 = flat, 36 = tiptoe). */
  anklePlantarflex?: number;
  /** [flexion (+forward/up), abduction (+out), internal/external rot] */
  lShoulder?: Vec3;
  rShoulder?: Vec3;
  /** Humeral external rotation applied before shoulder abduction (e.g. 90 for wall angel). */
  lHumeralRot?: number;
  rHumeralRot?: number;
  /** Elbow flexion in degrees (0 = straight, 90 = bent). */
  lElbow?: number;
  rElbow?: number;
  /** Keep top foot anchored against bottom foot (for clamshell). */
  clamshellAnchor?: boolean;
  /** Stack top knee & foot directly on bottom knee & foot (for side-plank on knees). */
  stackTopLeg?: boolean;
  /** Pin both feet/ankles at fixed Z on floor/mat via 2-bone leg IK. */
  pinFeetAtZ?: number;
  /** Pivot rigid straight standing body around fixed ankles at Z (no knee bend, for wall push-ups). */
  pivotAtAnklesZ?: number;
  /** Pin standing toes/balls at fixed Z (for plantarflexion calf raises). */
  pinToesAtZ?: number;
  /** Half-width between pinned feet (default 0.145). */
  pinFeetHalfWidth?: number;
  /** Pin hands/wrists to anatomical or prop targets via 2-bone arm IK. */
  pinHandsMode?: HandPinMode;
  /** Belly expansion (-0.45..1.0) for breathing & deflation exercises. */
  breath?: number;
  /** Muscle contraction intensity 0..1 for orange/red glow. */
  effort?: number;
};

/**
 * Orthonormal right-handed anatomical frame in world space:
 * - left (+X): anatomical left
 * - up (+Y): anatomical superior (proximal -> distal is -up for limbs)
 * - forward (+Z): anatomical anterior (face, chest, abs, quads, shin)
 */
export type AnatomicalFrame = {
  left: Vec3;
  up: Vec3;
  forward: Vec3;
};

export type Skeleton3D = {
  base: BasePosture;
  pelvis: Vec3;
  lHip: Vec3;
  rHip: Vec3;
  waist: Vec3;
  lWaist: Vec3;
  rWaist: Vec3;
  chest: Vec3;
  lShoulder: Vec3;
  rShoulder: Vec3;
  neck: Vec3;
  head: Vec3;
  faceDir: Vec3;
  lElbow: Vec3;
  rElbow: Vec3;
  lWrist: Vec3;
  rWrist: Vec3;
  lHand: Vec3;
  rHand: Vec3;
  lKnee: Vec3;
  rKnee: Vec3;
  lAnkle: Vec3;
  rAnkle: Vec3;
  lToe: Vec3;
  rToe: Vec3;
  lWristExtend: number;
  rWristExtend: number;
  breath: number;
  effort: number;
  frames: {
    pelvis: AnatomicalFrame;
    waist: AnatomicalFrame;
    chest: AnatomicalFrame;
    head: AnatomicalFrame;
    lUpperArm: AnatomicalFrame;
    rUpperArm: AnatomicalFrame;
    lForearm: AnatomicalFrame;
    rForearm: AnatomicalFrame;
    lThigh: AnatomicalFrame;
    rThigh: AnatomicalFrame;
    lShin: AnatomicalFrame;
    rShin: AnatomicalFrame;
    lFoot: AnatomicalFrame;
    rFoot: AnatomicalFrame;
  };
};

export type ProjectedPt = {
  x: number;
  y: number;
  z: number; // camera-space depth (larger = closer to viewer)
};

const DEG = Math.PI / 180;

export function add3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function scale3(v: Vec3, s: number): Vec3 {
  return [v[0] * s, v[1] * s, v[2] * s];
}

export function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function cross3(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function len3(v: Vec3): number {
  return Math.hypot(v[0], v[1], v[2]);
}

export function norm3(v: Vec3): Vec3 {
  const l = len3(v);
  if (l < 1e-6) return [0, 1, 0];
  return [v[0] / l, v[1] / l, v[2] / l];
}

function rotX(v: Vec3, deg: number): Vec3 {
  if (!deg) return v;
  const r = deg * DEG;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
}

function rotY(v: Vec3, deg: number): Vec3 {
  if (!deg) return v;
  const r = deg * DEG;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
}

function rotZ(v: Vec3, deg: number): Vec3 {
  if (!deg) return v;
  const r = deg * DEG;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function lerpPoseParams(a: PoseParams, b: PoseParams, rawT: number): PoseParams {
  // Smooth cosine ease-in-out for natural, studio-grade kinematic motion
  const t = 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, rawT)));
  return {
    base: t < 0.5 ? a.base : b.base,
    pelvisOffset: lerpVec3(a.pelvisOffset ?? [0, 0, 0], b.pelvisOffset ?? [0, 0, 0], t),
    pelvisLift: lerp(a.pelvisLift ?? 0, b.pelvisLift ?? 0, t),
    pelvisTilt: lerp(a.pelvisTilt ?? 0, b.pelvisTilt ?? 0, t),
    bodyPitch: lerp(a.bodyPitch ?? 0, b.bodyPitch ?? 0, t),
    bodyRoll: lerp(a.bodyRoll ?? 0, b.bodyRoll ?? 0, t),
    torsoFlex: lerp(a.torsoFlex ?? 0, b.torsoFlex ?? 0, t),
    spineArch: lerp(a.spineArch ?? 0, b.spineArch ?? 0, t),
    torsoSide: lerp(a.torsoSide ?? 0, b.torsoSide ?? 0, t),
    torsoTwist: lerp(a.torsoTwist ?? 0, b.torsoTwist ?? 0, t),
    headFlex: lerp(a.headFlex ?? 0, b.headFlex ?? 0, t),
    headTwist: lerp(a.headTwist ?? 0, b.headTwist ?? 0, t),
    lHip: lerpVec3(a.lHip ?? [0, 0, 0], b.lHip ?? [0, 0, 0], t),
    rHip: lerpVec3(a.rHip ?? [0, 0, 0], b.rHip ?? [0, 0, 0], t),
    lKnee: lerp(a.lKnee ?? 0, b.lKnee ?? 0, t),
    rKnee: lerp(a.rKnee ?? 0, b.rKnee ?? 0, t),
    anklePlantarflex: lerp(a.anklePlantarflex ?? 0, b.anklePlantarflex ?? 0, t),
    lShoulder: lerpVec3(a.lShoulder ?? [0, 0, 0], b.lShoulder ?? [0, 0, 0], t),
    rShoulder: lerpVec3(a.rShoulder ?? [0, 0, 0], b.rShoulder ?? [0, 0, 0], t),
    lHumeralRot: lerp(a.lHumeralRot ?? 0, b.lHumeralRot ?? 0, t),
    rHumeralRot: lerp(a.rHumeralRot ?? 0, b.rHumeralRot ?? 0, t),
    lElbow: lerp(a.lElbow ?? 0, b.lElbow ?? 0, t),
    rElbow: lerp(a.rElbow ?? 0, b.rElbow ?? 0, t),
    clamshellAnchor: a.clamshellAnchor || b.clamshellAnchor,
    stackTopLeg: a.stackTopLeg || b.stackTopLeg,
    pinFeetAtZ: a.pinFeetAtZ ?? b.pinFeetAtZ,
    pivotAtAnklesZ: a.pivotAtAnklesZ ?? b.pivotAtAnklesZ,
    pinToesAtZ: a.pinToesAtZ ?? b.pinToesAtZ,
    pinFeetHalfWidth: a.pinFeetHalfWidth ?? b.pinFeetHalfWidth,
    pinHandsMode: a.pinHandsMode ?? b.pinHandsMode,
    breath: lerp(a.breath ?? 0, b.breath ?? 0, t),
    effort: lerp(a.effort ?? 0.35, b.effort ?? 0.35, t),
  };
}

/** Sample a keyframe sequence at normalized progress [0..1], respecting optional non-uniform keyframeTimes. */
export function sampleKeyframes(
  keyframes: PoseParams[],
  progress: number,
  keyframeTimes?: number[]
): PoseParams {
  if (keyframes.length === 0) return { base: "stand" };
  if (keyframes.length === 1) return keyframes[0];

  const p = Math.max(0, Math.min(1, progress));
  const segCount = keyframes.length - 1;

  if (keyframeTimes && keyframeTimes.length === keyframes.length) {
    let idx = segCount - 1;
    for (let i = 0; i < segCount; i++) {
      if (p <= keyframeTimes[i + 1]) {
        idx = i;
        break;
      }
    }
    const t0 = keyframeTimes[idx];
    const t1 = keyframeTimes[idx + 1];
    const localT = t1 > t0 ? (p - t0) / (t1 - t0) : 0;
    return lerpPoseParams(keyframes[idx], keyframes[idx + 1], localT);
  }

  const scaled = p * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  return lerpPoseParams(keyframes[idx], keyframes[idx + 1], localT);
}

// Anatomical segment lengths (meters-scale) with realistic athletic proportions
const HIP_HALF_W = 0.125;
const WAIST_HALF_W = 0.135;
const SHOULDER_HALF_W = 0.21;
const PELVIS_TO_WAIST = 0.20;
const WAIST_TO_CHEST = 0.27;
const CHEST_TO_NECK = 0.085;
const NECK_TO_HEAD = 0.155;
const UPPER_ARM = 0.295;
const FOREARM = 0.255;
const HAND = 0.105;
const THIGH = 0.42;
const SHIN = 0.41;
const FOOT = 0.145;

function makeFrame(transform: (v: Vec3) => Vec3): AnatomicalFrame {
  const left = norm3(transform([1, 0, 0]));
  const up = norm3(transform([0, 1, 0]));
  const forward = norm3(cross3(left, up));
  const orthoLeft = norm3(cross3(up, forward));
  return { left: orthoLeft, up, forward };
}

function frameFromBone(start: Vec3, end: Vec3, hintForward: Vec3): AnatomicalFrame {
  // Bone runs from proximal (start) to distal (end) along -up
  const up = norm3(sub3(start, end));
  let forward = sub3(hintForward, scale3(up, dot3(hintForward, up)));
  if (len3(forward) < 1e-4) {
    forward = Math.abs(up[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
    forward = sub3(forward, scale3(up, dot3(forward, up)));
  }
  forward = norm3(forward);
  const left = norm3(cross3(up, forward));
  return { left, up, forward };
}

/** Analytical 2-bone IK using Law of Cosines (Daniel Holden / Three.js contact locking). */
function solveTwoBoneIK(
  root: Vec3,
  len1: number,
  len2: number,
  target: Vec3,
  poleHint: Vec3
): { mid: Vec3; end: Vec3 } {
  const toTarget = sub3(target, root);
  const rawDist = len3(toTarget);
  const minDist = Math.abs(len1 - len2) + 0.015;
  const maxDist = len1 + len2 - 0.004;
  const d = Math.max(minDist, Math.min(maxDist, rawDist));
  const dir: Vec3 = rawDist > 1e-6 ? scale3(toTarget, 1 / rawDist) : [0, -1, 0];
  const end = add3(root, scale3(dir, d));

  const cosAngle = Math.max(
    -1,
    Math.min(1, (len1 * len1 + d * d - len2 * len2) / (2 * len1 * d))
  );
  const along = len1 * cosAngle;
  const perpLen = Math.sqrt(Math.max(0, len1 * len1 - along * along));

  let pole = sub3(poleHint, scale3(dir, dot3(poleHint, dir)));
  if (len3(pole) < 1e-4) {
    const fallback: Vec3 = Math.abs(dir[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1];
    pole = sub3(fallback, scale3(dir, dot3(fallback, dir)));
  }
  pole = norm3(pole);

  const mid = add3(root, add3(scale3(dir, along), scale3(pole, perpLen)));
  return { mid, end };
}

export function buildSkeleton(p: PoseParams): Skeleton3D {
  const pelvisTilt = (p.pelvisTilt ?? 0) + (p.spineArch ?? 0) * 14;
  const torsoFlex = p.torsoFlex ?? 0;
  const spineArch = p.spineArch ?? 0;
  const torsoSide = p.torsoSide ?? 0;
  const torsoTwist = p.torsoTwist ?? 0;
  const headFlex = p.headFlex ?? 0;
  const headTwist = p.headTwist ?? 0;
  const bodyPitch = p.bodyPitch ?? 0;
  const bodyRoll = p.bodyRoll ?? 0;

  const orientTorso = (v: Vec3, factor = 1): Vec3 => {
    let out = rotX(v, torsoFlex * factor);
    out = rotZ(out, torsoSide * factor);
    out = rotY(out, torsoTwist * factor);
    return out;
  };

  const orientPelvis = (v: Vec3): Vec3 => rotX(v, -pelvisTilt);

  const orientHead = (v: Vec3): Vec3 => {
    let out = orientTorso(v, 1);
    out = rotX(out, headFlex);
    out = rotY(out, headTwist);
    return out;
  };

  // Pelvis & hips
  const pelvis: Vec3 = [0, 0, 0];
  const lHip = orientPelvis([HIP_HALF_W, -0.025, 0]);
  const rHip = orientPelvis([-HIP_HALF_W, -0.025, 0]);

  // Waist (mid-lumbar articulation; arches toward -Z in local frame -> +Y in quadruped)
  const archZ = -spineArch * 0.095;
  const waist = add3(pelvis, add3(orientTorso([0, PELVIS_TO_WAIST, 0], 0.52), [0, 0, archZ]));
  const lWaist = add3(waist, orientTorso([WAIST_HALF_W, 0, 0], 0.52));
  const rWaist = add3(waist, orientTorso([-WAIST_HALF_W, 0, 0], 0.52));

  // Chest & shoulders (kept anchored horizontally in quadruped by subtracting archZ)
  const chest = add3(
    waist,
    add3(orientTorso([0, WAIST_TO_CHEST, 0], 1), [0, 0, -archZ])
  );
  const lShoulder = add3(chest, orientTorso([SHOULDER_HALF_W, 0.01, 0], 1));
  const rShoulder = add3(chest, orientTorso([-SHOULDER_HALF_W, 0.01, 0], 1));

  // Neck & head
  const neck = add3(chest, orientTorso([0, CHEST_TO_NECK, 0], 1));
  const head = add3(neck, orientHead([0, NECK_TO_HEAD, 0]));
  const faceDirLocal = orientHead([0, 0, 1]);

  // Arms (left = +1, right = -1)
  const buildArm = (
    shoulderPos: Vec3,
    angles: Vec3 | undefined,
    elbowDeg: number,
    humeralRotDeg: number,
    sideSign: 1 | -1
  ) => {
    const [flex = 0, abd = 0, rot = 0] = angles ?? [0, 0, 0];
    const upperRot = (v: Vec3): Vec3 => {
      if (humeralRotDeg) {
        return orientTorso(
          rotX(rotZ(rotY(v, sideSign * humeralRotDeg), sideSign * abd), -flex),
          1
        );
      }
      return orientTorso(
        rotY(rotZ(rotX(v, -flex), sideSign * abd), sideSign * rot),
        1
      );
    };
    const foreRot = (v: Vec3): Vec3 => {
      if (humeralRotDeg) {
        return orientTorso(
          rotX(
            rotZ(rotY(rotX(v, -elbowDeg), sideSign * humeralRotDeg), sideSign * abd),
            -flex
          ),
          1
        );
      }
      return orientTorso(
        rotY(
          rotZ(rotX(v, -(flex + elbowDeg)), sideSign * abd),
          sideSign * rot
        ),
        1
      );
    };

    const elbow = add3(shoulderPos, upperRot([0, -UPPER_ARM, 0]));
    const wrist = add3(elbow, foreRot([0, -FOREARM, 0]));
    const hand = add3(wrist, foreRot([0, -HAND, 0.012]));
    return { elbow, wrist, hand, upperRot, foreRot };
  };

  const lArm = buildArm(lShoulder, p.lShoulder, p.lElbow ?? 10, p.lHumeralRot ?? 0, 1);
  const rArm = buildArm(rShoulder, p.rShoulder, p.rElbow ?? 10, p.rHumeralRot ?? 0, -1);

  // Legs (left = +1, right = -1)
  const buildLeg = (
    hipPos: Vec3,
    angles: Vec3 | undefined,
    kneeDeg: number,
    sideSign: 1 | -1
  ) => {
    const [flex = 0, abd = 0, extRot = 0] = angles ?? [0, 0, 0];
    const thighRot = (v: Vec3): Vec3 =>
      rotY(rotZ(rotX(v, -flex), sideSign * abd), sideSign * extRot);
    const shinRot = (v: Vec3): Vec3 =>
      rotY(rotZ(rotX(v, -flex + kneeDeg), sideSign * abd), sideSign * extRot);

    // Biomechanically accurate ankle angle per posture:
    // - Supine with bent knees planted on mat: foot sole rests flat on mat (+88° in local X -> flat along world +Z)
    // - Supine tabletop (legs raised) or quadruped/prone: relaxed natural ankle aligned to shin
    // - Standing / seated: sole stays level with the floor
    let footPitchDeg = (-flex + kneeDeg) * 0.15;
    if (p.base === "stand") {
      footPitchDeg = p.anklePlantarflex ?? 0;
    } else if (p.base === "supine") {
      if (flex < 68 && kneeDeg > 60) {
        footPitchDeg = 88; // Flat sole planted on the yoga mat!
      } else {
        footPitchDeg = -flex + kneeDeg + 14; // Relaxed neutral ankle in tabletop / heel-slide
      }
    } else if (p.base === "prone" || p.base === "quadruped") {
      footPitchDeg = -flex + kneeDeg + 22; // Natural relaxed ankle behind bent knees
    } else if (p.base === "sideRight") {
      footPitchDeg = -flex + kneeDeg + 10;
    }

    const footRot = (v: Vec3): Vec3 =>
      rotY(rotZ(rotX(v, footPitchDeg), sideSign * abd), sideSign * extRot);

    const knee = add3(hipPos, thighRot([0, -THIGH, 0]));
    const ankle = add3(knee, shinRot([0, -SHIN, 0]));
    const toe = add3(ankle, footRot([0, -0.025, FOOT]));
    return { knee, ankle, toe, thighRot, shinRot, footRot };
  };

  const lLeg = buildLeg(lHip, p.lHip, p.lKnee ?? 0, 1);
  const rLeg = buildLeg(rHip, p.rHip, p.rKnee ?? 0, -1);

  // Base posture + optional whole-body pitch/roll orientation into world space
  const baseTransform = (v: Vec3): Vec3 => {
    let out = v;
    if (p.base === "supine") out = rotX(out, -90);
    else if (p.base === "prone" || p.base === "quadruped") out = rotX(out, 90);
    else if (p.base === "sideRight") out = rotZ(out, 90);
    if (bodyPitch) out = rotX(out, bodyPitch);
    if (bodyRoll) out = rotZ(out, bodyRoll);
    return out;
  };

  let pts = {
    pelvis: baseTransform(pelvis),
    lHip: baseTransform(lHip),
    rHip: baseTransform(rHip),
    waist: baseTransform(waist),
    lWaist: baseTransform(lWaist),
    rWaist: baseTransform(rWaist),
    chest: baseTransform(chest),
    lShoulder: baseTransform(lShoulder),
    rShoulder: baseTransform(rShoulder),
    neck: baseTransform(neck),
    head: baseTransform(head),
    faceDir: norm3(baseTransform(faceDirLocal)),
    lElbow: baseTransform(lArm.elbow),
    rElbow: baseTransform(rArm.elbow),
    lWrist: baseTransform(lArm.wrist),
    rWrist: baseTransform(rArm.wrist),
    lHand: baseTransform(lArm.hand),
    rHand: baseTransform(rArm.hand),
    lKnee: baseTransform(lLeg.knee),
    rKnee: baseTransform(rLeg.knee),
    lAnkle: baseTransform(lLeg.ankle),
    rAnkle: baseTransform(rLeg.ankle),
    lToe: baseTransform(lLeg.toe),
    rToe: baseTransform(rLeg.toe),
  };

  let lThighFrame = makeFrame((v) => baseTransform(lLeg.thighRot(v)));
  let lShinFrame = makeFrame((v) => baseTransform(lLeg.shinRot(v)));
  let lFootFrame = makeFrame((v) => baseTransform(lLeg.footRot(v)));

  // Exact 2-bone IK for clamshell so the top foot stays gently stacked on the bottom foot while the knee hinges open
  if (p.clamshellAnchor && p.base === "sideRight") {
    const ankleTarget: Vec3 = [pts.rAnkle[0], pts.rAnkle[1] + 0.065, pts.rAnkle[2]];
    const hipToAnkle = sub3(ankleTarget, pts.lHip);
    const d = Math.max(0.05, Math.min(THIGH + SHIN - 0.005, len3(hipToAnkle)));
    const dir = scale3(hipToAnkle, 1 / d);
    const cosAngle = Math.max(
      -1,
      Math.min(1, (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d))
    );
    const along = THIGH * cosAngle;
    const perpLen = Math.sqrt(Math.max(0, THIGH * THIGH - along * along));

    // Pole vector points in the direction of the raw flexed/opened knee
    const rawKneeVec = sub3(pts.lKnee, pts.lHip);
    let pole = sub3(rawKneeVec, scale3(dir, dot3(rawKneeVec, dir)));
    if (len3(pole) < 1e-4) pole = [0, 0.3, 1];
    pole = norm3(pole);

    const solvedKnee = add3(pts.lHip, add3(scale3(dir, along), scale3(pole, perpLen)));
    const footDelta = sub3(pts.rToe, pts.rAnkle);

    pts = {
      ...pts,
      lKnee: solvedKnee,
      lAnkle: ankleTarget,
      lToe: add3(ankleTarget, footDelta),
    };

    lThighFrame = frameFromBone(pts.lHip, pts.lKnee, pole);
    lShinFrame = frameFromBone(pts.lKnee, pts.lAnkle, pole);
    lFootFrame = makeFrame((v) => baseTransform(rLeg.footRot(v)));
  }

  // Grounding & world Y placement so limbs never sink through the floor or mat
  const lift = p.pelvisLift ?? 0;
  const off = p.pelvisOffset ?? [0, 0, 0];
  let worldOffset: Vec3 = [off[0], off[1] + lift, off[2]];

  if (p.base === "stand") {
    const lowestFootY = Math.min(
      pts.lAnkle[1] - 0.04,
      pts.rAnkle[1] - 0.04,
      pts.lToe[1] - 0.025,
      pts.rToe[1] - 0.025
    );
    worldOffset = [off[0], 0.008 - lowestFootY + lift + off[1], off[2]];
  } else if (p.base === "sit") {
    // Pelvis sits cleanly on the chair cushion (seat top y = 0.46)
    worldOffset = [off[0], 0.53 + lift + off[1], 0.02 + off[2]];
  } else if (p.base === "supine") {
    // Back rests cleanly on yoga mat (mat top y = 0.02); never clip below mat
    const baseY = 0.115 + lift + off[1];
    const lowestY = Math.min(
      pts.pelvis[1] - 0.095,
      pts.chest[1] - 0.095,
      pts.head[1] - 0.095,
      pts.lAnkle[1] - 0.045,
      pts.rAnkle[1] - 0.045,
      pts.lWrist[1] - 0.035,
      pts.rWrist[1] - 0.035
    );
    const minNeeded = 0.02 - lowestY;
    worldOffset = [off[0], Math.max(baseY, minNeeded), off[2]];
  } else if (p.base === "prone") {
    // Ground lowest supporting contact (elbows/wrists/knees) cleanly on mat top (y = 0.02)
    const lowestContact = Math.min(
      pts.lElbow[1] - 0.035,
      pts.rElbow[1] - 0.035,
      pts.lWrist[1] - 0.03,
      pts.rWrist[1] - 0.03,
      pts.lKnee[1] - 0.045,
      pts.rKnee[1] - 0.045
    );
    worldOffset = [off[0], 0.022 - lowestContact + lift + off[1], off[2]];
  } else if (p.base === "quadruped") {
    // Ground lowest supporting wrists/knees cleanly on mat top (y = 0.02; palms rest flat)
    const lowestSupport = Math.min(
      pts.lWrist[1] - 0.032,
      pts.rWrist[1] - 0.032,
      pts.lKnee[1] - 0.045,
      pts.rKnee[1] - 0.045
    );
    worldOffset = [off[0], 0.022 - lowestSupport + lift + off[1], off[2]];
  } else if (p.base === "sideRight") {
    // Ground lowest resting right-side contact cleanly on mat top (y = 0.02)
    const lowestContact = Math.min(
      pts.rHip[1] - 0.075,
      pts.rShoulder[1] - 0.075,
      pts.rElbow[1] - 0.035,
      pts.rWrist[1] - 0.03,
      pts.rKnee[1] - 0.045,
      pts.rAnkle[1] - 0.04
    );
    worldOffset = [off[0], 0.022 - lowestContact + lift + off[1], off[2]];
  }

  let worldPts = {
    base: p.base,
    pelvis: add3(pts.pelvis, worldOffset),
    lHip: add3(pts.lHip, worldOffset),
    rHip: add3(pts.rHip, worldOffset),
    waist: add3(pts.waist, worldOffset),
    lWaist: add3(pts.lWaist, worldOffset),
    rWaist: add3(pts.rWaist, worldOffset),
    chest: add3(pts.chest, worldOffset),
    lShoulder: add3(pts.lShoulder, worldOffset),
    rShoulder: add3(pts.rShoulder, worldOffset),
    neck: add3(pts.neck, worldOffset),
    head: add3(pts.head, worldOffset),
    faceDir: pts.faceDir,
    lElbow: add3(pts.lElbow, worldOffset),
    rElbow: add3(pts.rElbow, worldOffset),
    lWrist: add3(pts.lWrist, worldOffset),
    rWrist: add3(pts.rWrist, worldOffset),
    lHand: add3(pts.lHand, worldOffset),
    rHand: add3(pts.rHand, worldOffset),
    lKnee: add3(pts.lKnee, worldOffset),
    rKnee: add3(pts.rKnee, worldOffset),
    lAnkle: add3(pts.lAnkle, worldOffset),
    rAnkle: add3(pts.rAnkle, worldOffset),
    lToe: add3(pts.lToe, worldOffset),
    rToe: add3(pts.rToe, worldOffset),
    lWristExtend: 0,
    rWristExtend: 0,
    breath: p.breath ?? 0,
    effort: p.effort ?? 0.35,
    frames: {
      pelvis: makeFrame((v) => baseTransform(orientPelvis(v))),
      waist: makeFrame((v) =>
        baseTransform(
          spineArch ? rotX(orientTorso(v, 0.52), -spineArch * 14) : orientTorso(v, 0.52)
        )
      ),
      chest: makeFrame((v) => baseTransform(orientTorso(v, 1))),
      head: makeFrame((v) => baseTransform(orientHead(v))),
      lUpperArm: makeFrame((v) => baseTransform(lArm.upperRot(v))),
      rUpperArm: makeFrame((v) => baseTransform(rArm.upperRot(v))),
      lForearm: makeFrame((v) => baseTransform(lArm.foreRot(v))),
      rForearm: makeFrame((v) => baseTransform(rArm.foreRot(v))),
      lThigh: lThighFrame,
      rThigh: makeFrame((v) => baseTransform(rLeg.thighRot(v))),
      lShin: lShinFrame,
      rShin: makeFrame((v) => baseTransform(rLeg.shinRot(v))),
      lFoot: lFootFrame,
      rFoot: makeFrame((v) => baseTransform(rLeg.footRot(v))),
    },
  };

  // ==================== POST-GROUNDING ANALYTICAL 2-BONE IK CONTACT LOCKING ====================

  // 1. Stack top knee & foot directly onto bottom knee & foot (Side Plank on knees)
  if (p.stackTopLeg && p.base === "sideRight") {
    const ankleTarget: Vec3 = [worldPts.rAnkle[0], worldPts.rAnkle[1] + 0.08, worldPts.rAnkle[2]];
    const kneePole = sub3([worldPts.rKnee[0], worldPts.rKnee[1] + 0.09, worldPts.rKnee[2]], worldPts.lHip);
    const solved = solveTwoBoneIK(worldPts.lHip, THIGH, SHIN, ankleTarget, kneePole);
    const footDelta = sub3(worldPts.rToe, worldPts.rAnkle);
    worldPts = {
      ...worldPts,
      lKnee: solved.mid,
      lAnkle: solved.end,
      lToe: add3(solved.end, footDelta),
      frames: {
        ...worldPts.frames,
        lThigh: frameFromBone(worldPts.lHip, solved.mid, kneePole),
        lShin: frameFromBone(solved.mid, solved.end, kneePole),
        lFoot: worldPts.frames.rFoot,
      },
    };
  }

  // 1b. Pivot rigid straight standing body around fixed ankles at Z (wall push-up)
  if (p.pivotAtAnklesZ !== undefined && p.base === "stand") {
    const avgAnkleY = (worldPts.lAnkle[1] + worldPts.rAnkle[1]) * 0.5;
    const avgAnkleZ = (worldPts.lAnkle[2] + worldPts.rAnkle[2]) * 0.5;
    const dy = 0.056 - avgAnkleY;
    const dz = p.pivotAtAnklesZ - avgAnkleZ;
    const shift: Vec3 = [0, dy, dz];
    worldPts = {
      ...worldPts,
      pelvis: add3(worldPts.pelvis, shift),
      lHip: add3(worldPts.lHip, shift),
      rHip: add3(worldPts.rHip, shift),
      waist: add3(worldPts.waist, shift),
      lWaist: add3(worldPts.lWaist, shift),
      rWaist: add3(worldPts.rWaist, shift),
      chest: add3(worldPts.chest, shift),
      lShoulder: add3(worldPts.lShoulder, shift),
      rShoulder: add3(worldPts.rShoulder, shift),
      neck: add3(worldPts.neck, shift),
      head: add3(worldPts.head, shift),
      lElbow: add3(worldPts.lElbow, shift),
      rElbow: add3(worldPts.rElbow, shift),
      lWrist: add3(worldPts.lWrist, shift),
      rWrist: add3(worldPts.rWrist, shift),
      lHand: add3(worldPts.lHand, shift),
      rHand: add3(worldPts.rHand, shift),
      lKnee: add3(worldPts.lKnee, shift),
      rKnee: add3(worldPts.rKnee, shift),
      lAnkle: add3(worldPts.lAnkle, shift),
      rAnkle: add3(worldPts.rAnkle, shift),
      lToe: add3(worldPts.lToe, shift),
      rToe: add3(worldPts.rToe, shift),
    };
  }

  // 1c. Pin standing balls/toes at fixed Z (for plantarflexion calf raises)
  if (p.pinToesAtZ !== undefined && p.base === "stand") {
    const avgToeZ = (worldPts.lToe[2] + worldPts.rToe[2]) * 0.5;
    const minToeY = Math.min(worldPts.lToe[1], worldPts.rToe[1]);
    const dy = 0.033 - minToeY;
    const dz = p.pinToesAtZ - avgToeZ;
    const shift: Vec3 = [0, dy, dz];
    worldPts = {
      ...worldPts,
      pelvis: add3(worldPts.pelvis, shift),
      lHip: add3(worldPts.lHip, shift),
      rHip: add3(worldPts.rHip, shift),
      waist: add3(worldPts.waist, shift),
      lWaist: add3(worldPts.lWaist, shift),
      rWaist: add3(worldPts.rWaist, shift),
      chest: add3(worldPts.chest, shift),
      lShoulder: add3(worldPts.lShoulder, shift),
      rShoulder: add3(worldPts.rShoulder, shift),
      neck: add3(worldPts.neck, shift),
      head: add3(worldPts.head, shift),
      lElbow: add3(worldPts.lElbow, shift),
      rElbow: add3(worldPts.rElbow, shift),
      lWrist: add3(worldPts.lWrist, shift),
      rWrist: add3(worldPts.rWrist, shift),
      lHand: add3(worldPts.lHand, shift),
      rHand: add3(worldPts.rHand, shift),
      lKnee: add3(worldPts.lKnee, shift),
      rKnee: add3(worldPts.rKnee, shift),
      lAnkle: add3(worldPts.lAnkle, shift),
      rAnkle: add3(worldPts.rAnkle, shift),
      lToe: add3(worldPts.lToe, shift),
      rToe: add3(worldPts.rToe, shift),
    };
  }

  // 2. Pin both feet immobile on the ground / mat via 2-bone leg IK
  if (p.pinFeetAtZ !== undefined) {
    const halfW = p.pinFeetHalfWidth ?? 0.145;
    const isSupine = p.base === "supine";
    const ankleY = isSupine ? 0.065 : 0.056;
    const lTarget: Vec3 = [halfW, ankleY, p.pinFeetAtZ];
    const rTarget: Vec3 = [-halfW, ankleY, p.pinFeetAtZ];
    const lPole: Vec3 = isSupine ? [0.04, 1, 0.2] : [0.04, 0.12, 1];
    const rPole: Vec3 = isSupine ? [-0.04, 1, 0.2] : [-0.04, 0.12, 1];

    const lSol = solveTwoBoneIK(worldPts.lHip, THIGH, SHIN, lTarget, lPole);
    const rSol = solveTwoBoneIK(worldPts.rHip, THIGH, SHIN, rTarget, rPole);
    const footOffset: Vec3 = [0, -0.025, FOOT];

    worldPts = {
      ...worldPts,
      lKnee: lSol.mid,
      rKnee: rSol.mid,
      lAnkle: lSol.end,
      rAnkle: rSol.end,
      lToe: add3(lSol.end, footOffset),
      rToe: add3(rSol.end, footOffset),
      frames: {
        ...worldPts.frames,
        lThigh: frameFromBone(worldPts.lHip, lSol.mid, lPole),
        rThigh: frameFromBone(worldPts.rHip, rSol.mid, rPole),
        lShin: frameFromBone(lSol.mid, lSol.end, lPole),
        rShin: frameFromBone(rSol.mid, rSol.end, rPole),
        lFoot: { left: [1, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] },
        rFoot: { left: [1, 0, 0], up: [0, 1, 0], forward: [0, 0, 1] },
      },
    };
  }

  // 3. Pin hands/wrists to anatomical or prop contact targets via 2-bone arm IK
  const solveArmToWrist = (
    shoulder: Vec3,
    wristTarget: Vec3,
    elbowPole: Vec3,
    handForwardHint: Vec3
  ) => {
    const sol = solveTwoBoneIK(shoulder, UPPER_ARM, FOREARM, wristTarget, elbowPole);
    const upperFrame = frameFromBone(shoulder, sol.mid, handForwardHint);
    const foreFrame = frameFromBone(sol.mid, sol.end, handForwardHint);
    const foreDir = norm3(sub3(sol.end, sol.mid));
    return {
      elbow: sol.mid,
      wrist: sol.end,
      hand: add3(sol.end, scale3(foreDir, HAND)),
      upperFrame,
      foreFrame,
    };
  };

  if (p.pinHandsMode === "wall") {
    const lArmSol = solveArmToWrist(worldPts.lShoulder, [0.22, 1.31, 0.56], [0.55, -0.5, -0.45], [0, 1, 0]);
    const rArmSol = solveArmToWrist(worldPts.rShoulder, [-0.22, 1.31, 0.56], [-0.55, -0.5, -0.45], [0, 1, 0]);
    worldPts = {
      ...worldPts,
      lElbow: lArmSol.elbow,
      rElbow: rArmSol.elbow,
      lWrist: lArmSol.wrist,
      rWrist: rArmSol.wrist,
      lHand: lArmSol.hand,
      rHand: rArmSol.hand,
      lWristExtend: -72,
      rWristExtend: -72,
      frames: {
        ...worldPts.frames,
        lUpperArm: lArmSol.upperFrame,
        rUpperArm: rArmSol.upperFrame,
        lForearm: lArmSol.foreFrame,
        rForearm: rArmSol.foreFrame,
      },
    };
  } else if (p.pinHandsMode === "chairRail") {
    // Chair backrest top rail is at y = 0.955, z = 0.235 when chair is at z = 0.48
    const lArmSol = solveArmToWrist(worldPts.lShoulder, [0.16, 0.975, 0.175], [0.45, -0.6, -0.4], [0, 0.6, 0.8]);
    const rArmSol = solveArmToWrist(worldPts.rShoulder, [-0.16, 0.975, 0.175], [-0.45, -0.6, -0.4], [0, 0.6, 0.8]);
    worldPts = {
      ...worldPts,
      lElbow: lArmSol.elbow,
      rElbow: rArmSol.elbow,
      lWrist: lArmSol.wrist,
      rWrist: rArmSol.wrist,
      lHand: lArmSol.hand,
      rHand: rArmSol.hand,
      lWristExtend: -28,
      rWristExtend: -28,
      frames: {
        ...worldPts.frames,
        lUpperArm: lArmSol.upperFrame,
        rUpperArm: rArmSol.upperFrame,
        lForearm: lArmSol.foreFrame,
        rForearm: rArmSol.foreFrame,
      },
    };
  } else if (p.pinHandsMode === "danTianStacked") {
    const wf = worldPts.frames.waist;
    const bellySurface = add3(
      worldPts.waist,
      add3(
        scale3(wf.forward, 0.122 + worldPts.breath * 0.024),
        scale3(wf.up, -0.045)
      )
    );
    // Offset wrists laterally ±0.085 so the 10.5cm palms meet & stack squarely at x ≈ 0
    const rWristTarget = add3(bellySurface, scale3(wf.left, -0.085));
    const lWristTarget = add3(add3(bellySurface, scale3(wf.forward, 0.022)), scale3(wf.left, 0.085));
    const lArmSol = solveArmToWrist(worldPts.lShoulder, lWristTarget, add3(wf.left, scale3(wf.forward, 0.25)), wf.forward);
    const rArmSol = solveArmToWrist(worldPts.rShoulder, rWristTarget, add3(scale3(wf.left, -1), scale3(wf.forward, 0.25)), wf.forward);
    worldPts = {
      ...worldPts,
      lElbow: lArmSol.elbow,
      rElbow: rArmSol.elbow,
      lWrist: lArmSol.wrist,
      rWrist: rArmSol.wrist,
      lHand: lArmSol.hand,
      rHand: rArmSol.hand,
      frames: {
        ...worldPts.frames,
        lUpperArm: lArmSol.upperFrame,
        rUpperArm: rArmSol.upperFrame,
        lForearm: lArmSol.foreFrame,
        rForearm: rArmSol.foreFrame,
      },
    };
  } else if (p.pinHandsMode === "crossedChest") {
    const cf = worldPts.frames.chest;
    const chestFront = add3(worldPts.chest, scale3(cf.forward, 0.146));
    // Left wrist on left-center chest, palm crossing flat toward right chest (no chest clipping)
    const lWristTarget = add3(chestFront, add3(scale3(cf.left, 0.03), scale3(cf.up, 0.015)));
    const rWristTarget = add3(chestFront, add3(scale3(cf.left, -0.03), scale3(cf.up, -0.015)));
    const lArmSol = solveArmToWrist(worldPts.lShoulder, lWristTarget, add3(cf.left, scale3(cf.up, -0.6)), cf.forward);
    const rArmSol = solveArmToWrist(worldPts.rShoulder, rWristTarget, add3(scale3(cf.left, -1), scale3(cf.up, -0.6)), cf.forward);
    worldPts = {
      ...worldPts,
      lElbow: lArmSol.elbow,
      rElbow: rArmSol.elbow,
      lWrist: lArmSol.wrist,
      rWrist: rArmSol.wrist,
      lHand: lArmSol.hand,
      rHand: rArmSol.hand,
      frames: {
        ...worldPts.frames,
        lUpperArm: lArmSol.upperFrame,
        rUpperArm: rArmSol.upperFrame,
        lForearm: lArmSol.foreFrame,
        rForearm: rArmSol.foreFrame,
      },
    };
  } else if (p.pinHandsMode === "rightHandBelly") {
    const wf = worldPts.frames.waist;
    // Offset wrist -0.095 laterally so the right palm sits squarely centered on the navel (x ≈ 0)
    const rWristTarget = add3(
      worldPts.waist,
      add3(
        scale3(wf.forward, 0.124 + worldPts.breath * 0.025),
        scale3(wf.left, -0.095)
      )
    );
    const rArmSol = solveArmToWrist(worldPts.rShoulder, rWristTarget, [-0.8, 0.15, 0.2], wf.forward);
    worldPts = {
      ...worldPts,
      rElbow: rArmSol.elbow,
      rWrist: rArmSol.wrist,
      rHand: rArmSol.hand,
      frames: {
        ...worldPts.frames,
        rUpperArm: rArmSol.upperFrame,
        rForearm: rArmSol.foreFrame,
      },
    };
  } else if (p.pinHandsMode === "topThigh") {
    const thighMid = midpoint3D(worldPts.lHip, worldPts.lKnee);
    const lWristTarget: Vec3 = [thighMid[0], thighMid[1] + 0.055, thighMid[2]];
    const lArmSol = solveArmToWrist(worldPts.lShoulder, lWristTarget, [0.1, 0.8, -0.5], [0, 1, 0.3]);
    worldPts = {
      ...worldPts,
      lElbow: lArmSol.elbow,
      lWrist: lArmSol.wrist,
      lHand: lArmSol.hand,
      frames: {
        ...worldPts.frames,
        lUpperArm: lArmSol.upperFrame,
        lForearm: lArmSol.foreFrame,
      },
    };
  } else if (p.pinHandsMode === "quadrupedMat") {
    // Anchor pelvis so lHip/rHip sit exact THIGH (0.42m) above grounded knees (0.068m)
    const hipShiftY = 0.068 + THIGH - worldPts.lHip[1];
    const hipShiftZ = -0.14 - worldPts.lHip[2];
    const hipShift: Vec3 = [0, hipShiftY, hipShiftZ];
    const adjPelvis = add3(worldPts.pelvis, hipShift);
    const adjLHip = add3(worldPts.lHip, hipShift);
    const adjRHip = add3(worldPts.rHip, hipShift);

    const lArmSol = solveArmToWrist(worldPts.lShoulder, [0.20, 0.048, 0.36], [0.25, 0.15, -0.9], [0, 0, 1]);
    const rArmSol = solveArmToWrist(worldPts.rShoulder, [-0.20, 0.048, 0.36], [-0.25, 0.15, -0.9], [0, 0, 1]);
    const lKneeTarget: Vec3 = [adjLHip[0] + 0.01, 0.068, -0.14];
    const rKneeTarget: Vec3 = [adjRHip[0] - 0.01, 0.068, -0.14];
    const lAnkleTarget: Vec3 = [adjLHip[0] + 0.01, 0.056, -0.55];
    const rAnkleTarget: Vec3 = [adjRHip[0] - 0.01, 0.056, -0.55];
    const lFootOffset: Vec3 = [0, -0.025, -FOOT * 0.9];

    worldPts = {
      ...worldPts,
      pelvis: adjPelvis,
      lHip: adjLHip,
      rHip: adjRHip,
      lElbow: lArmSol.elbow,
      rElbow: rArmSol.elbow,
      lWrist: lArmSol.wrist,
      rWrist: rArmSol.wrist,
      lHand: lArmSol.hand,
      rHand: rArmSol.hand,
      lWristExtend: -75,
      rWristExtend: -75,
      lKnee: lKneeTarget,
      rKnee: rKneeTarget,
      lAnkle: lAnkleTarget,
      rAnkle: rAnkleTarget,
      lToe: add3(lAnkleTarget, lFootOffset),
      rToe: add3(rAnkleTarget, lFootOffset),
      frames: {
        ...worldPts.frames,
        chest: spineArch
          ? makeFrame((v) => baseTransform(rotX(orientTorso(v, 1), spineArch * 10)))
          : worldPts.frames.chest,
        lUpperArm: lArmSol.upperFrame,
        rUpperArm: rArmSol.upperFrame,
        lForearm: lArmSol.foreFrame,
        rForearm: rArmSol.foreFrame,
        lThigh: frameFromBone(adjLHip, lKneeTarget, [0, 0, 1]),
        rThigh: frameFromBone(adjRHip, rKneeTarget, [0, 0, 1]),
        lShin: frameFromBone(lKneeTarget, lAnkleTarget, [0, 1, 0]),
        rShin: frameFromBone(rKneeTarget, rAnkleTarget, [0, 1, 0]),
      },
    };
  }

  return worldPts;
}

export function project3D(
  pt: Vec3,
  cam: Camera3D,
  width: number,
  height: number,
  rotated90 = false
): ProjectedPt {
  const ty = cam.targetY ?? 0.45;
  let v: Vec3 = [pt[0], pt[1] - ty, pt[2]];
  v = rotY(v, -cam.yaw);
  v = rotX(v, cam.pitch);

  const dist = 3.1;
  const persp = dist / Math.max(0.8, dist - v[2]);
  const s = cam.zoom * persp;

  const cx = width * 0.5 + (cam.offsetX ?? 0);
  const cy = height * 0.5 + (cam.offsetY ?? 0);

  if (rotated90) {
    return {
      x: cx + v[1] * s,
      y: cy + v[0] * s,
      z: v[2],
    };
  }

  return {
    x: cx + v[0] * s,
    y: cy - v[1] * s,
    z: v[2],
  };
}

export function midpoint3D(a: Vec3, b: Vec3): Vec3 {
  return scale3(add3(a, b), 0.5);
}
