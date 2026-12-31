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
  | "upperBack"
  | "chest"
  | "lowerBack"
  | "diaphragm";

export type Prop3D = "mat" | "chair" | "wall" | "floor";

export type Camera3D = {
  /** Horizontal orbit in degrees (0 = front, 90 = right side, -90 = left side). */
  yaw: number;
  /** Vertical elevation in degrees (positive = looking down from above). */
  pitch: number;
  /** Projection scale factor. */
  zoom: number;
  /** World-space Y target to center in the viewport. */
  targetY?: number;
  /** Screen-space center offset in SVG units. */
  offsetX?: number;
  offsetY?: number;
};

export type PoseParams = {
  base: BasePosture;
  pelvisOffset?: Vec3;
  pelvisLift?: number;
  /** Sagittal pelvic tilt in degrees (positive = posterior tuck / bridge lift). */
  pelvisTilt?: number;
  /** Spine forward flexion in degrees (negative = extension / cow). */
  torsoFlex?: number;
  /** Lateral torso bend in degrees (+ = bend left, - = bend right). */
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
  /** [flexion (+forward/up), abduction (+out), internal/external rot] */
  lShoulder?: Vec3;
  rShoulder?: Vec3;
  /** Elbow flexion in degrees (0 = straight, 90 = bent). */
  lElbow?: number;
  rElbow?: number;
  /** Belly expansion 0..1 for breathing exercises. */
  breath?: number;
  /** Muscle contraction intensity 0..1 for orange/red glow. */
  effort?: number;
};

export type Skeleton3D = {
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
  lKnee: Vec3;
  rKnee: Vec3;
  lAnkle: Vec3;
  rAnkle: Vec3;
  lToe: Vec3;
  rToe: Vec3;
  breath: number;
  effort: number;
};

export type ProjectedPt = {
  x: number;
  y: number;
  z: number; // camera-space depth (larger = closer to viewer)
};

const DEG = Math.PI / 180;

function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function scale(v: Vec3, s: number): Vec3 {
  return [v[0] * s, v[1] * s, v[2] * s];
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
  // Cosine ease-in-out for natural, movie-like motion
  const t = 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, rawT)));
  return {
    base: t < 0.5 ? a.base : b.base,
    pelvisOffset: lerpVec3(a.pelvisOffset ?? [0, 0, 0], b.pelvisOffset ?? [0, 0, 0], t),
    pelvisLift: lerp(a.pelvisLift ?? 0, b.pelvisLift ?? 0, t),
    pelvisTilt: lerp(a.pelvisTilt ?? 0, b.pelvisTilt ?? 0, t),
    torsoFlex: lerp(a.torsoFlex ?? 0, b.torsoFlex ?? 0, t),
    torsoSide: lerp(a.torsoSide ?? 0, b.torsoSide ?? 0, t),
    torsoTwist: lerp(a.torsoTwist ?? 0, b.torsoTwist ?? 0, t),
    headFlex: lerp(a.headFlex ?? 0, b.headFlex ?? 0, t),
    headTwist: lerp(a.headTwist ?? 0, b.headTwist ?? 0, t),
    lHip: lerpVec3(a.lHip ?? [0, 0, 0], b.lHip ?? [0, 0, 0], t),
    rHip: lerpVec3(a.rHip ?? [0, 0, 0], b.rHip ?? [0, 0, 0], t),
    lKnee: lerp(a.lKnee ?? 0, b.lKnee ?? 0, t),
    rKnee: lerp(a.rKnee ?? 0, b.rKnee ?? 0, t),
    lShoulder: lerpVec3(a.lShoulder ?? [0, 0, 0], b.lShoulder ?? [0, 0, 0], t),
    rShoulder: lerpVec3(a.rShoulder ?? [0, 0, 0], b.rShoulder ?? [0, 0, 0], t),
    lElbow: lerp(a.lElbow ?? 0, b.lElbow ?? 0, t),
    rElbow: lerp(a.rElbow ?? 0, b.rElbow ?? 0, t),
    breath: lerp(a.breath ?? 0, b.breath ?? 0, t),
    effort: lerp(a.effort ?? 0.35, b.effort ?? 0.35, t),
  };
}

// Anatomical segment lengths (meters-scale) with realistic hip & shoulder widths
const HIP_HALF_W = 0.135;
const WAIST_HALF_W = 0.125;
const SHOULDER_HALF_W = 0.21;
const PELVIS_TO_WAIST = 0.21;
const WAIST_TO_CHEST = 0.26;
const CHEST_TO_NECK = 0.08;
const NECK_TO_HEAD = 0.15;
const UPPER_ARM = 0.29;
const FOREARM = 0.26;
const THIGH = 0.42;
const SHIN = 0.41;
const FOOT = 0.12;

export function buildSkeleton(p: PoseParams): Skeleton3D {
  const pelvisTilt = p.pelvisTilt ?? 0;
  const torsoFlex = p.torsoFlex ?? 0;
  const torsoSide = p.torsoSide ?? 0;
  const torsoTwist = p.torsoTwist ?? 0;
  const headFlex = p.headFlex ?? 0;
  const headTwist = p.headTwist ?? 0;

  const orientTorso = (v: Vec3, factor = 1): Vec3 => {
    let out = rotX(v, torsoFlex * factor);
    out = rotZ(out, torsoSide * factor);
    out = rotY(out, torsoTwist * factor);
    return out;
  };

  // Pelvis & hips (tilted by pelvisTilt)
  const pelvis: Vec3 = [0, 0, 0];
  const lHip = rotX([HIP_HALF_W, -0.02, 0], -pelvisTilt);
  const rHip = rotX([-HIP_HALF_W, -0.02, 0], -pelvisTilt);

  // Waist (halfway spinal articulation)
  const waist = add(pelvis, orientTorso([0, PELVIS_TO_WAIST, 0], 0.55));
  const lWaist = add(waist, orientTorso([WAIST_HALF_W, 0, 0], 0.55));
  const rWaist = add(waist, orientTorso([-WAIST_HALF_W, 0, 0], 0.55));

  // Chest & shoulders (full spinal articulation)
  const chest = add(waist, orientTorso([0, WAIST_TO_CHEST, 0], 1));
  const lShoulder = add(chest, orientTorso([SHOULDER_HALF_W, 0, 0], 1));
  const rShoulder = add(chest, orientTorso([-SHOULDER_HALF_W, 0, 0], 1));

  // Neck & head
  const neck = add(chest, orientTorso([0, CHEST_TO_NECK, 0], 1));
  let headRel = orientTorso([0, NECK_TO_HEAD, 0], 1);
  headRel = rotX(headRel, headFlex);
  headRel = rotY(headRel, headTwist);
  const head = add(neck, headRel);

  let faceDir = orientTorso([0, 0, 1], 1);
  faceDir = rotX(faceDir, headFlex);
  faceDir = rotY(faceDir, headTwist);

  // Arms (left = +1, right = -1)
  const buildArm = (
    shoulderPos: Vec3,
    angles: Vec3 | undefined,
    elbowDeg: number,
    sideSign: 1 | -1
  ): [Vec3, Vec3] => {
    const [flex = 0, abd = 0, rot = 0] = angles ?? [0, 0, 0];
    const upperDir = orientTorso(
      rotY(rotZ(rotX([0, -UPPER_ARM, 0], -flex), sideSign * abd), sideSign * rot),
      1
    );
    const elbow = add(shoulderPos, upperDir);

    // Forearm bends forward (-flex) relative to upper arm
    const foreDir = orientTorso(
      rotY(
        rotZ(rotX([0, -FOREARM, 0], -(flex + elbowDeg)), sideSign * abd),
        sideSign * rot
      ),
      1
    );
    const wrist = add(elbow, foreDir);
    return [elbow, wrist];
  };

  const [lElbow, lWrist] = buildArm(lShoulder, p.lShoulder, p.lElbow ?? 10, 1);
  const [rElbow, rWrist] = buildArm(rShoulder, p.rShoulder, p.rElbow ?? 10, -1);

  // Legs (left = +1, right = -1)
  const buildLeg = (
    hipPos: Vec3,
    angles: Vec3 | undefined,
    kneeDeg: number,
    sideSign: 1 | -1
  ): [Vec3, Vec3, Vec3] => {
    const [flex = 0, abd = 0, extRot = 0] = angles ?? [0, 0, 0];
    // Hip external rotation rotates knee outward (around thigh axis)
    let thighVec: Vec3 = [0, -THIGH, 0];
    thighVec = rotX(thighVec, -flex);
    thighVec = rotZ(thighVec, sideSign * abd);
    thighVec = rotY(thighVec, sideSign * extRot);
    const knee = add(hipPos, thighVec);

    // Knee flexion bends shin backward (+kneeDeg around X before hip abd/extRot)
    let shinVec: Vec3 = [0, -SHIN, 0];
    shinVec = rotX(shinVec, -flex + kneeDeg);
    shinVec = rotZ(shinVec, sideSign * abd);
    shinVec = rotY(shinVec, sideSign * extRot);
    const ankle = add(knee, shinVec);

    let footVec: Vec3 = [0, -0.02, FOOT];
    footVec = rotX(footVec, (-flex + kneeDeg) * 0.25);
    footVec = rotZ(footVec, sideSign * abd);
    footVec = rotY(footVec, sideSign * extRot);
    const toe = add(ankle, footVec);

    return [knee, ankle, toe];
  };

  const [lKnee, lAnkle, lToe] = buildLeg(lHip, p.lHip, p.lKnee ?? 0, 1);
  const [rKnee, rAnkle, rToe] = buildLeg(rHip, p.rHip, p.rKnee ?? 0, -1);

  // Apply base posture orientation to world space
  const baseTransform = (v: Vec3): Vec3 => {
    if (p.base === "supine") return rotX(v, -90);
    if (p.base === "prone" || p.base === "quadruped") return rotX(v, 90);
    if (p.base === "sideRight") return rotZ(v, 90);
    return v;
  };

  const pts = {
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
    faceDir: baseTransform(faceDir),
    lElbow: baseTransform(lElbow),
    rElbow: baseTransform(rElbow),
    lWrist: baseTransform(lWrist),
    rWrist: baseTransform(rWrist),
    lKnee: baseTransform(lKnee),
    rKnee: baseTransform(rKnee),
    lAnkle: baseTransform(lAnkle),
    rAnkle: baseTransform(rAnkle),
    lToe: baseTransform(lToe),
    rToe: baseTransform(rToe),
  };

  // Grounding & world Y placement
  const lift = p.pelvisLift ?? 0;
  const off = p.pelvisOffset ?? [0, 0, 0];
  let worldOffset: Vec3 = [off[0], off[1] + lift, off[2]];

  if (p.base === "stand") {
    const lowestFootY = Math.min(pts.lAnkle[1], pts.rAnkle[1], pts.lToe[1], pts.rToe[1]);
    worldOffset = [off[0], 0.03 - lowestFootY + lift + off[1], off[2]];
  } else if (p.base === "sit") {
    worldOffset = [off[0], 0.48 + lift + off[1], 0.02 + off[2]];
  } else if (p.base === "supine") {
    worldOffset = [off[0], 0.11 + lift + off[1], off[2]];
  } else if (p.base === "prone") {
    worldOffset = [off[0], 0.14 + lift + off[1], off[2]];
  } else if (p.base === "quadruped") {
    worldOffset = [off[0], 0.56 + lift + off[1], off[2]];
  } else if (p.base === "sideRight") {
    worldOffset = [off[0], 0.16 + lift + off[1], off[2]];
  }

  return {
    pelvis: add(pts.pelvis, worldOffset),
    lHip: add(pts.lHip, worldOffset),
    rHip: add(pts.rHip, worldOffset),
    waist: add(pts.waist, worldOffset),
    lWaist: add(pts.lWaist, worldOffset),
    rWaist: add(pts.rWaist, worldOffset),
    chest: add(pts.chest, worldOffset),
    lShoulder: add(pts.lShoulder, worldOffset),
    rShoulder: add(pts.rShoulder, worldOffset),
    neck: add(pts.neck, worldOffset),
    head: add(pts.head, worldOffset),
    faceDir: pts.faceDir,
    lElbow: add(pts.lElbow, worldOffset),
    rElbow: add(pts.rElbow, worldOffset),
    lWrist: add(pts.lWrist, worldOffset),
    rWrist: add(pts.rWrist, worldOffset),
    lKnee: add(pts.lKnee, worldOffset),
    rKnee: add(pts.rKnee, worldOffset),
    lAnkle: add(pts.lAnkle, worldOffset),
    rAnkle: add(pts.rAnkle, worldOffset),
    lToe: add(pts.lToe, worldOffset),
    rToe: add(pts.rToe, worldOffset),
    breath: p.breath ?? 0,
    effort: p.effort ?? 0.35,
  };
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
    // Rotate 2D screen coordinates +90 deg clockwise (head points right, feet point left)
    // so tilting the phone naturally to landscape (top to the left) shows the figure upright.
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
  return scale(add(a, b), 0.5);
}
