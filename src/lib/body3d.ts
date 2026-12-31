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
  /** [flexion (+forward/up), abduction (+out), internal/external rot] */
  lShoulder?: Vec3;
  rShoulder?: Vec3;
  /** Elbow flexion in degrees (0 = straight, 90 = bent). */
  lElbow?: number;
  rElbow?: number;
  /** Keep top foot anchored against bottom foot (for clamshell). */
  clamshellAnchor?: boolean;
  /** Belly expansion 0..1 for breathing exercises. */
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
    clamshellAnchor: a.clamshellAnchor || b.clamshellAnchor,
    breath: lerp(a.breath ?? 0, b.breath ?? 0, t),
    effort: lerp(a.effort ?? 0.35, b.effort ?? 0.35, t),
  };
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

export function buildSkeleton(p: PoseParams): Skeleton3D {
  const pelvisTilt = p.pelvisTilt ?? 0;
  const torsoFlex = p.torsoFlex ?? 0;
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

  // Waist (mid-lumbar articulation)
  const waist = add3(pelvis, orientTorso([0, PELVIS_TO_WAIST, 0], 0.52));
  const lWaist = add3(waist, orientTorso([WAIST_HALF_W, 0, 0], 0.52));
  const rWaist = add3(waist, orientTorso([-WAIST_HALF_W, 0, 0], 0.52));

  // Chest & shoulders
  const chest = add3(waist, orientTorso([0, WAIST_TO_CHEST, 0], 1));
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
    sideSign: 1 | -1
  ) => {
    const [flex = 0, abd = 0, rot = 0] = angles ?? [0, 0, 0];
    const upperRot = (v: Vec3): Vec3 =>
      orientTorso(
        rotY(rotZ(rotX(v, -flex), sideSign * abd), sideSign * rot),
        1
      );
    const foreRot = (v: Vec3): Vec3 =>
      orientTorso(
        rotY(
          rotZ(rotX(v, -(flex + elbowDeg)), sideSign * abd),
          sideSign * rot
        ),
        1
      );

    const elbow = add3(shoulderPos, upperRot([0, -UPPER_ARM, 0]));
    const wrist = add3(elbow, foreRot([0, -FOREARM, 0]));
    const hand = add3(wrist, foreRot([0, -HAND, 0.012]));
    return { elbow, wrist, hand, upperRot, foreRot };
  };

  const lArm = buildArm(lShoulder, p.lShoulder, p.lElbow ?? 10, 1);
  const rArm = buildArm(rShoulder, p.rShoulder, p.rElbow ?? 10, -1);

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
    if (p.base === "supine") {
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

  return {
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
    breath: p.breath ?? 0,
    effort: p.effort ?? 0.35,
    frames: {
      pelvis: makeFrame((v) => baseTransform(orientPelvis(v))),
      waist: makeFrame((v) => baseTransform(orientTorso(v, 0.52))),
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
