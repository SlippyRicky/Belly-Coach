import {
  ACESFilmicToneMapping,
  AmbientLight,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  DoubleSide,
  Group,
  HemisphereLight,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Quaternion,
  RepeatWrapping,
  RingGeometry,
  SRGBColorSpace,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import type { ExerciseAnim3D } from "../data/animations3d";
import {
  type AnatomicalFrame,
  type MuscleZone,
  type Prop3D,
  type PropVariant,
  type Skeleton3D,
  type Vec3,
  buildSkeleton,
  midpoint3D,
  sampleKeyframes,
} from "./body3d";

const DEG = Math.PI / 180;

type RingSpec = {
  /** Height along local segment Y axis */
  y: number;
  /** Half-width along local X (left/right) */
  rx: number;
  /** Anterior (+Z) radius */
  rzF: number;
  /** Posterior (-Z) radius */
  rzB: number;
  /** Optional anterior/posterior center offset */
  zOff?: number;
  /** Optional medial groove depth (0..0.35) on front (+Z) for sternum / linea alba */
  grooveF?: number;
  /** Optional medial groove depth (0..0.35) on back (-Z) for spine / gluteal cleft */
  grooveB?: number;
};

/**
 * Generates a smooth, organically sculpted anatomical BufferGeometry from elliptical cross-section rings
 * with independent anterior/posterior profiles and optional midline anatomical grooves.
 */
function createSculptedLoft(rings: RingSpec[], radialSegs = 28): BufferGeometry {
  // Automatically add smooth micro-bevel end caps so no loft ever shows hollow open rims
  const padded: RingSpec[] = [];
  const first = rings[0];
  const last = rings[rings.length - 1];
  if (first.rx > 0.02 || first.rzF > 0.02) {
    padded.push({
      y: first.y - 0.008,
      rx: 0.002,
      rzF: 0.002,
      rzB: 0.002,
      zOff: first.zOff,
    });
  }
  padded.push(...rings);
  if (last.rx > 0.02 || last.rzF > 0.02) {
    padded.push({
      y: last.y + 0.008,
      rx: 0.002,
      rzF: 0.002,
      rzB: 0.002,
      zOff: last.zOff,
    });
  }

  const numRings = padded.length;
  const stride = radialSegs + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < numRings; r++) {
    const spec = padded[r];
    const vCoord = r / Math.max(1, numRings - 1);
    const zOff = spec.zOff ?? 0;
    const gF = spec.grooveF ?? 0;
    const gB = spec.grooveB ?? 0;

    for (let s = 0; s <= radialSegs; s++) {
      const uCoord = s / radialSegs;
      const theta = uCoord * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const x = spec.rx * cosT;
      const rz = sinT >= 0 ? spec.rzF : spec.rzB;
      let z = rz * sinT;

      // Subtle anatomical midline furrow (sternum, linea alba, spinal groove, gluteal cleft)
      if (sinT > 0 && gF > 0) {
        const centerFocus = Math.pow(sinT, 6);
        z -= rz * gF * centerFocus;
      } else if (sinT < 0 && gB > 0) {
        const centerFocus = Math.pow(-sinT, 6);
        z += rz * gB * centerFocus;
      }

      positions.push(x, spec.y, z + zOff);
      uvs.push(uCoord, vCoord);
    }
  }

  for (let r = 0; r < numRings - 1; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * stride + s;
      const b = a + 1;
      const c = (r + 1) * stride + s;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geo.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a curved anatomical muscle patch wrapping part of an ellipsoid/cylinder surface
 * so muscle fibers conform smoothly to the underlying limb or torso contour.
 */
function createMusclePatch(opts: {
  height: number;
  rx: number;
  rz: number;
  angleStart: number;
  angleEnd: number;
  bulge?: number;
  taperTop?: number;
  taperBottom?: number;
  segU?: number;
  segV?: number;
  yOffset?: number;
  xOffset?: number;
  zOffset?: number;
  curveY?: number;
}): BufferGeometry {
  const {
    height,
    rx,
    rz,
    angleStart,
    angleEnd,
    bulge = 0.012,
    taperTop = 0.55,
    taperBottom = 0.55,
    segU = 18,
    segV = 14,
    yOffset = 0,
    xOffset = 0,
    zOffset = 0,
    curveY = 0,
  } = opts;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const stride = segU + 1;

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = bottom, 1 = top
    const y = (v - 0.5) * height + yOffset;
    // Muscle belly profile (full in middle, smoothly tapering toward tendons at top/bottom)
    const bellyV = Math.sin(v * Math.PI);
    const widthFactor =
      taperBottom * (1 - v) + taperTop * v + (1 - (taperBottom + taperTop) * 0.5) * bellyV;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const bellyU = Math.sin(u * Math.PI);
      const midAngle = (angleStart + angleEnd) * 0.5;
      const halfSpan = (angleEnd - angleStart) * 0.5 * (0.45 + 0.55 * widthFactor);
      const theta = midAngle + (u * 2 - 1) * halfSpan;

      const lift = bulge * Math.pow(bellyV * bellyU, 0.7);
      const radX = rx + lift;
      const radZ = rz + lift;

      const x = Math.cos(theta) * radX + xOffset;
      const z = Math.sin(theta) * radZ + zOffset + curveY * (1 - Math.pow(v * 2 - 1, 2));

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = (iv + 1) * stride + iu;
      const d = c + 1;
      // Outward-facing normals so directional key & rim lights sculpt muscle fibers accurately
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  geo.setAttribute("uv", new BufferAttribute(new Float32Array(uvs), 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Procedural MuscleLit / Muscle & Motion striated muscle fiber texture + soft feathered alpha mask. */
function createMuscleFiberTextures(): { map: CanvasTexture; alphaMap: CanvasTexture } {
  const size = 256;

  // Color + striation map
  const cColor = document.createElement("canvas");
  cColor.width = size;
  cColor.height = size;
  const ctx = cColor.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.0, "#7c1d13");
  grad.addColorStop(0.18, "#dc2626");
  grad.addColorStop(0.5, "#ff5c1a");
  grad.addColorStop(0.82, "#dc2626");
  grad.addColorStop(1.0, "#7c1d13");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Organic longitudinal muscle fascicle striations
  for (let i = 0; i < 64; i++) {
    const x = (i / 64) * size;
    const bright = i % 2 === 0;
    ctx.strokeStyle = bright ? "rgba(255, 198, 128, 0.36)" : "rgba(88, 12, 8, 0.42)";
    ctx.lineWidth = bright ? 1.5 : 2.1;
    ctx.beginPath();
    for (let y = 0; y <= size; y += 16) {
      const wave = Math.sin((y / size) * Math.PI) * Math.sin(i * 0.7) * 5;
      const px = x + wave;
      if (y === 0) ctx.moveTo(px, y);
      else ctx.lineTo(px, y);
    }
    ctx.stroke();
  }

  // Warm glowing tendon-belly core highlight
  const core = ctx.createRadialGradient(size * 0.5, size * 0.5, 10, size * 0.5, size * 0.5, size * 0.48);
  core.addColorStop(0, "rgba(255, 224, 160, 0.42)");
  core.addColorStop(0.55, "rgba(255, 115, 36, 0.14)");
  core.addColorStop(1, "rgba(120, 15, 10, 0.25)");
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);

  // Feathered elliptical alpha map so patches blend smoothly into the sculpted body
  const cAlpha = document.createElement("canvas");
  cAlpha.width = size;
  cAlpha.height = size;
  const actx = cAlpha.getContext("2d")!;
  actx.fillStyle = "#000000";
  actx.fillRect(0, 0, size, size);

  const aGrad = actx.createRadialGradient(size * 0.5, size * 0.5, size * 0.12, size * 0.5, size * 0.5, size * 0.5);
  aGrad.addColorStop(0.0, "#ffffff");
  aGrad.addColorStop(0.62, "#f0f0f0");
  aGrad.addColorStop(0.84, "#888888");
  aGrad.addColorStop(1.0, "#000000");
  actx.fillStyle = aGrad;
  actx.fillRect(0, 0, size, size);

  const map = new CanvasTexture(cColor);
  map.colorSpace = SRGBColorSpace;
  map.needsUpdate = true;

  const alphaMap = new CanvasTexture(cAlpha);
  alphaMap.needsUpdate = true;

  return { map, alphaMap };
}

/** Procedural yoga mat woven surface + center alignment stripe texture. */
function createMatTexture(): CanvasTexture {
  const w = 256;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#162638";
  ctx.fillRect(0, 0, w, h);

  // Subtle tactile grip dots
  ctx.fillStyle = "rgba(148, 163, 184, 0.06)";
  for (let y = 8; y < h; y += 12) {
    for (let x = 8; x < w; x += 12) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Calm architectural border frame
  ctx.strokeStyle = "rgba(56, 189, 248, 0.18)";
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 18, w - 28, h - 36);

  // Centerline + end alignment markers (like a real Liforme / studio yoga mat)
  ctx.strokeStyle = "rgba(52, 211, 153, 0.22)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, 36);
  ctx.lineTo(w * 0.5, h - 36);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(32, h * 0.5);
  ctx.lineTo(w - 32, h * 0.5);
  ctx.stroke();

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Procedural studio cyclorama floor with subtle concentric posture rings + radial fade alpha. */
function createStudioFloorTextures(): { map: CanvasTexture; alphaMap: CanvasTexture } {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
  bg.addColorStop(0, "#19283e");
  bg.addColorStop(0.45, "#111c2f");
  bg.addColorStop(0.82, "#0b1322");
  bg.addColorStop(1, "#070c17");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric zen alignment rings
  ctx.strokeStyle = "rgba(148, 163, 184, 0.10)";
  ctx.lineWidth = 1.5;
  for (const r of [56, 108, 162, 214]) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Subtle cross axis lines
  ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
  ctx.beginPath();
  ctx.moveTo(size / 2, 40);
  ctx.lineTo(size / 2, size - 40);
  ctx.moveTo(40, size / 2);
  ctx.lineTo(size - 40, size / 2);
  ctx.stroke();

  // Radial alpha falloff so the studio floor dissolves invisibly into the dark backdrop
  const aCanvas = document.createElement("canvas");
  aCanvas.width = size;
  aCanvas.height = size;
  const actx = aCanvas.getContext("2d")!;
  const aGrad = actx.createRadialGradient(size / 2, size / 2, size * 0.18, size / 2, size / 2, size * 0.49);
  aGrad.addColorStop(0, "#ffffff");
  aGrad.addColorStop(0.58, "#e0e0e0");
  aGrad.addColorStop(0.82, "#555555");
  aGrad.addColorStop(1, "#000000");
  actx.fillStyle = aGrad;
  actx.fillRect(0, 0, size, size);

  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.needsUpdate = true;

  const alphaMap = new CanvasTexture(aCanvas);
  alphaMap.needsUpdate = true;
  return { map, alphaMap };
}

/** Procedural architectural slatted studio wall texture. */
function createWallTexture(): CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#162133";
  ctx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 24) {
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    ctx.fillRect(x, 0, 2, size);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(x + 22, 0, 2, size);
  }

  const tex = new CanvasTexture(canvas);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Build a lightweight procedural studio softbox environment map for realistic PBR highlights. */
function createStudioEnvTexture(renderer: WebGLRenderer) {
  const pmrem = new PMREMGenerator(renderer);
  const envScene = new Scene();
  envScene.background = new Color("#0c1526");

  const addPanel = (
    color: string,
    pos: [number, number, number],
    rot: [number, number, number],
    w: number,
    h: number
  ) => {
    const m = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color, side: DoubleSide })
    );
    m.position.set(pos[0], pos[1], pos[2]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(m);
  };

  // Overhead warm studio softbox
  addPanel("#fff5e6", [0, 5.5, 0.8], [Math.PI / 2, 0, 0], 6, 4);
  // Key warm-white panel front-right
  addPanel("#ffedd5", [4.5, 2.5, 4.0], [0, -Math.PI / 4, 0], 4, 4);
  // Cool sky-blue rim panel back-left
  addPanel("#7dd3fc", [-4.8, 2.2, -3.5], [0, (Math.PI * 3) / 4, 0], 5, 4);
  // Soft cool fill front-left
  addPanel("#334155", [-4.2, 1.2, 3.2], [0, Math.PI / 4, 0], 4, 3);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  envScene.traverse((obj) => {
    if (obj instanceof Mesh) {
      obj.geometry.dispose();
      if (Array.isArray(obj.material)) obj.material.forEach((mm) => mm.dispose());
      else obj.material.dispose();
    }
  });
  return rt;
}

const _m4 = new Matrix4();
const _vX = new Vector3();
const _vY = new Vector3();
const _vZ = new Vector3();
const _q = new Quaternion();

function setGroupTransform(
  obj: Group | Mesh,
  pos: Vec3,
  frame: AnatomicalFrame
): void {
  obj.position.set(pos[0], pos[1], pos[2]);
  _vX.set(frame.left[0], frame.left[1], frame.left[2]);
  _vY.set(frame.up[0], frame.up[1], frame.up[2]);
  _vZ.set(frame.forward[0], frame.forward[1], frame.forward[2]);
  _m4.makeBasis(_vX, _vY, _vZ);
  _q.setFromRotationMatrix(_m4);
  obj.quaternion.copy(_q);
}

type MuscleMeshRegistry = Record<
  MuscleZone,
  {
    meshes: Mesh[];
    materials: MeshStandardMaterial[];
  }
>;

type CameraBounds = {
  center: Vector3;
  radius: number;
  spanX: number;
  spanY: number;
  spanZ: number;
};

export class MannequinStage {
  private renderer: WebGLRenderer;
  private scene: Scene;
  private camera: PerspectiveCamera;
  private envRT: ReturnType<PMREMGenerator["fromScene"]>;

  // Core sculpted mannequin segment groups
  private pelvisGroup = new Group();
  private waistGroup = new Group();
  private chestGroup = new Group();
  private headGroup = new Group();
  private lUpperArmGroup = new Group();
  private rUpperArmGroup = new Group();
  private lForearmGroup = new Group();
  private rForearmGroup = new Group();
  private lHandGroup = new Group();
  private rHandGroup = new Group();
  private lThighGroup = new Group();
  private rThighGroup = new Group();
  private lShinGroup = new Group();
  private rShinGroup = new Group();
  private lFootGroup = new Group();
  private rFootGroup = new Group();
  private neckMesh!: Mesh;
  private bellyMesh!: Mesh;

  // Breath halo rings for diaphragm / Tai Chi centering
  private breathRings: Mesh[] = [];

  // Studio props
  private matGroup = new Group();
  private chairGroup = new Group();
  private wallGroup = new Group();
  private floorPadGroup = new Group();
  private muscleLight!: PointLight;

  // Muscle fiber meshes per zone
  private muscleRegistry!: MuscleMeshRegistry;
  private muscleTextures: { map: CanvasTexture; alphaMap: CanvasTexture };

  // Cached per-exercise framing bounds
  private boundsCache = new Map<string, CameraBounds>();
  private disposed = false;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;

    this.scene = new Scene();
    this.envRT = createStudioEnvTexture(this.renderer);
    this.scene.environment = this.envRT.texture;

    this.camera = new PerspectiveCamera(33, 320 / 260, 0.1, 30);

    this.muscleTextures = createMuscleFiberTextures();

    this.buildLights();
    this.buildStudioFloorAndProps();
    this.buildMannequin();
  }

  private buildLights(): void {
    const hemi = new HemisphereLight("#cbd5e1", "#0f172a", 0.72);
    this.scene.add(hemi);

    const amb = new AmbientLight("#94a3b8", 0.22);
    this.scene.add(amb);

    // Sculpting warm studio key light (front-right-above) casting soft contact shadows without clipping whites
    const key = new DirectionalLight("#fff6eb", 1.52);
    key.position.set(2.3, 4.1, 2.8);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 11;
    key.shadow.camera.left = -1.6;
    key.shadow.camera.right = 1.6;
    key.shadow.camera.top = 1.9;
    key.shadow.camera.bottom = -1.4;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.024;
    this.scene.add(key);

    // Crisp cool rim light (back-left) for studio silhouette edge separation
    const rim = new DirectionalLight("#7dd3fc", 1.48);
    rim.position.set(-2.9, 2.6, -2.7);
    this.scene.add(rim);

    // Gentle side fill so dark side stays cleanly sculpted
    const fill = new DirectionalLight("#93c5fd", 0.45);
    fill.position.set(-2.6, 1.3, 2.4);
    this.scene.add(fill);

    // Subtle localized warm orange bounce light from active muscles
    this.muscleLight = new PointLight("#ff6a1a", 0, 0.9, 2);
    this.scene.add(this.muscleLight);
  }

  private buildStudioFloorAndProps(): void {
    // Seamless circular radial-faded dark studio floor (zero hard rectangular horizon corners!)
    const floorTex = createStudioFloorTextures();
    const floorGeo = new CircleGeometry(3.8, 64);
    const floorMat = new MeshStandardMaterial({
      map: floorTex.map,
      alphaMap: floorTex.alphaMap,
      transparent: true,
      roughness: 0.9,
      metalness: 0.04,
      depthWrite: false,
    });
    const floorMesh = new Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    this.scene.add(floorMesh);

    // --- PROP 1: Beveled 3D Studio Yoga Mat ---
    const matTex = createMatTexture();
    const matTopMat = new MeshStandardMaterial({
      map: matTex,
      roughness: 0.82,
      metalness: 0.04,
    });
    const matSideMat = new MeshStandardMaterial({
      color: "#0f1e2e",
      roughness: 0.85,
      metalness: 0.05,
    });
    const matBox = new Mesh(
      new BoxGeometry(0.76, 0.018, 1.88),
      [matSideMat, matSideMat, matTopMat, matSideMat, matSideMat, matSideMat]
    );
    matBox.position.y = 0.009;
    matBox.receiveShadow = true;
    matBox.castShadow = false;
    this.matGroup.add(matBox);
    this.scene.add(this.matGroup);

    // --- PROP 2: Sleek Studio Ergonomic Chair ---
    const frameMat = new MeshStandardMaterial({
      color: "#475569",
      roughness: 0.36,
      metalness: 0.65,
    });
    const cushionMat = new MeshStandardMaterial({
      color: "#1e293b",
      roughness: 0.72,
      metalness: 0.08,
    });

    // Seat pad (top at y = 0.46)
    const seatPad = new Mesh(new BoxGeometry(0.46, 0.042, 0.42), cushionMat);
    seatPad.position.set(0, 0.44, -0.01);
    seatPad.castShadow = true;
    seatPad.receiveShadow = true;
    this.chairGroup.add(seatPad);

    // Backrest support uprights
    for (const sx of [-0.19, 0.19]) {
      const post = new Mesh(new CylinderGeometry(0.015, 0.015, 0.52, 12), frameMat);
      post.position.set(sx, 0.69, -0.22);
      post.rotation.x = -0.07;
      post.castShadow = true;
      this.chairGroup.add(post);
    }

    // Backrest ergonomic cushion panel
    const backPad = new Mesh(new BoxGeometry(0.44, 0.28, 0.032), cushionMat);
    backPad.position.set(0, 0.80, -0.235);
    backPad.rotation.x = -0.07;
    backPad.castShadow = true;
    backPad.receiveShadow = true;
    this.chairGroup.add(backPad);

    // Top grip rail (helpful visual target for standing calf-raise & march)
    const topRail = new Mesh(new CylinderGeometry(0.015, 0.015, 0.44, 12), frameMat);
    topRail.rotation.z = Math.PI / 2;
    topRail.position.set(0, 0.955, -0.245);
    topRail.castShadow = true;
    this.chairGroup.add(topRail);

    // Four slightly splayed tubular legs
    const legPos: [number, number, number, number][] = [
      [-0.195, -0.19, -0.05, 0.05],
      [0.195, -0.19, 0.05, 0.05],
      [-0.195, 0.17, -0.05, -0.05],
      [0.195, 0.17, 0.05, -0.05],
    ];
    for (const [lx, lz, rz, rx] of legPos) {
      const leg = new Mesh(new CylinderGeometry(0.015, 0.013, 0.44, 12), frameMat);
      leg.position.set(lx, 0.22, lz);
      leg.rotation.set(rx, 0, rz);
      leg.castShadow = true;
      this.chairGroup.add(leg);
    }
    this.scene.add(this.chairGroup);

    // --- PROP 3: Sleek Translucent Frosted Architectural Studio Wall ---
    const wallTex = createWallTexture();
    const wallMat = new MeshPhysicalMaterial({
      map: wallTex,
      color: new Color("#334155"),
      roughness: 0.42,
      metalness: 0.08,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const wallTrimMat = new MeshStandardMaterial({
      color: "#475569",
      roughness: 0.45,
      metalness: 0.45,
    });
    const wallPanel = new Mesh(new BoxGeometry(1.36, 1.98, 0.036), wallMat);
    wallPanel.position.set(0, 1.0, 0);
    wallPanel.renderOrder = 2;
    this.wallGroup.add(wallPanel);

    const baseboard = new Mesh(new BoxGeometry(1.38, 0.065, 0.06), wallTrimMat);
    baseboard.position.set(0, 0.032, 0);
    baseboard.receiveShadow = true;
    this.wallGroup.add(baseboard);

    const topTrim = new Mesh(new BoxGeometry(1.38, 0.028, 0.052), wallTrimMat);
    topTrim.position.set(0, 1.99, 0);
    this.wallGroup.add(topTrim);

    for (const sx of [-0.68, 0.68]) {
      const sideTrim = new Mesh(new BoxGeometry(0.028, 1.98, 0.052), wallTrimMat);
      sideTrim.position.set(sx, 1.0, 0);
      this.wallGroup.add(sideTrim);
    }
    this.scene.add(this.wallGroup);

    // --- PROP 4: Calm Zen Standing Platform Ring ---
    const padDisc = new Mesh(
      new CylinderGeometry(0.68, 0.71, 0.012, 48),
      new MeshStandardMaterial({
        color: "#111c2d",
        roughness: 0.78,
        metalness: 0.08,
      })
    );
    padDisc.position.y = 0.006;
    padDisc.receiveShadow = true;
    this.floorPadGroup.add(padDisc);

    const padRim = new Mesh(
      new RingGeometry(0.66, 0.685, 64),
      new MeshBasicMaterial({
        color: "#34d399",
        transparent: true,
        opacity: 0.25,
        side: DoubleSide,
      })
    );
    padRim.rotation.x = -Math.PI / 2;
    padRim.position.y = 0.013;
    this.floorPadGroup.add(padRim);
    this.scene.add(this.floorPadGroup);
  }

  private createMuscleMaterial(zone: MuscleZone): MeshStandardMaterial {
    const isBreath = zone === "diaphragm";
    const mat = new MeshStandardMaterial({
      map: this.muscleTextures.map,
      alphaMap: this.muscleTextures.alphaMap,
      color: new Color(isBreath ? "#ff8c42" : "#f94c18"),
      emissive: new Color(isBreath ? "#fb923c" : "#ea3c12"),
      emissiveIntensity: 0.85,
      roughness: 0.42,
      metalness: 0.06,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      side: DoubleSide,
    });
    return mat;
  }

  private registerMuscle(zone: MuscleZone, mesh: Mesh, mat: MeshStandardMaterial): void {
    mesh.renderOrder = 4;
    mesh.visible = false;
    this.muscleRegistry[zone].meshes.push(mesh);
    if (!this.muscleRegistry[zone].materials.includes(mat)) {
      this.muscleRegistry[zone].materials.push(mat);
    }
  }

  private buildMannequin(): void {
    // Velvety matte studio alabaster-titanium finish so sculpted muscles & shadows model cleanly
    const bodyMat = new MeshPhysicalMaterial({
      color: new Color("#b8c6d9"),
      roughness: 0.56,
      metalness: 0.05,
      clearcoat: 0.08,
      clearcoatRoughness: 0.62,
    });

    const headMat = new MeshPhysicalMaterial({
      color: new Color("#c2cfe0"),
      roughness: 0.52,
      metalness: 0.05,
      clearcoat: 0.1,
      clearcoatRoughness: 0.58,
    });

    // Subtle matte charcoal-slate athletic compression shorts for instant hip/pelvis clarity
    const shortsMat = new MeshStandardMaterial({
      color: new Color("#263347"),
      roughness: 0.8,
      metalness: 0.05,
    });

    // Subtle studio seam/trim accent (waistband)
    const accentMat = new MeshStandardMaterial({
      color: new Color("#475569"),
      roughness: 0.55,
      metalness: 0.25,
    });

    // Match bodyMat on joint blends so limbs look like one continuous sculpted figure
    const jointMat = bodyMat;

    const zones: MuscleZone[] = [
      "abs",
      "lowerAbs",
      "obliques",
      "glutes",
      "quads",
      "hamstrings",
      "calves",
      "shoulders",
      "biceps",
      "upperBack",
      "chest",
      "lowerBack",
      "diaphragm",
    ];
    this.muscleRegistry = {} as MuscleMeshRegistry;
    for (const z of zones) {
      this.muscleRegistry[z] = { meshes: [], materials: [] };
    }

    const addShadowMesh = (parent: Group, geo: BufferGeometry, mat: MeshStandardMaterial | MeshPhysicalMaterial) => {
      const m = new Mesh(geo, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    };

    // ==================== 1. PELVIS & GLUTES ====================
    const pelvisGeo = createSculptedLoft([
      { y: -0.095, rx: 0.105, rzF: 0.072, rzB: 0.088, zOff: -0.008, grooveB: 0.28 },
      { y: -0.045, rx: 0.154, rzF: 0.105, rzB: 0.136, zOff: -0.008, grooveB: 0.24 },
      { y: 0.025, rx: 0.152, rzF: 0.106, rzB: 0.132, zOff: -0.006, grooveB: 0.16 },
      { y: 0.095, rx: 0.140, rzF: 0.100, rzB: 0.112, zOff: -0.003, grooveB: 0.08 },
    ]);
    addShadowMesh(this.pelvisGroup, pelvisGeo, shortsMat);

    // Subtle waistband trim ring so pelvis tilt is super readable
    const waistBand = new Mesh(
      new TorusGeometry(0.125, 0.011, 10, 28),
      accentMat
    );
    waistBand.rotation.x = Math.PI / 2;
    waistBand.scale.set(1.13, 0.85, 1);
    waistBand.position.set(0, 0.09, -0.004);
    this.pelvisGroup.add(waistBand);

    // Muscle: Glutes (Gluteus Maximus posterior + Gluteus Medius lateral hip)
    const gluteMat = this.createMuscleMaterial("glutes");
    for (const side of [-1, 1] as const) {
      const gMax = new Mesh(
        createMusclePatch({
          height: 0.165,
          rx: 0.151,
          rz: 0.132,
          angleStart: side > 0 ? -Math.PI * 0.46 : -Math.PI * 0.96,
          angleEnd: side > 0 ? -Math.PI * 0.04 : -Math.PI * 0.54,
          bulge: 0.011,
          taperTop: 0.65,
          taperBottom: 0.6,
          yOffset: -0.015,
          zOffset: -0.008,
        }),
        gluteMat
      );
      this.pelvisGroup.add(gMax);
      this.registerMuscle("glutes", gMax, gluteMat);

      // Gluteus medius upper-lateral fan (vital for Clamshell & Side Leg Lift!)
      const gMed = new Mesh(
        createMusclePatch({
          height: 0.12,
          rx: 0.152,
          rz: 0.120,
          angleStart: side > 0 ? -Math.PI * 0.18 : Math.PI * 0.82,
          angleEnd: side > 0 ? Math.PI * 0.16 : Math.PI * 1.18,
          bulge: 0.009,
          taperTop: 0.72,
          taperBottom: 0.55,
          yOffset: 0.032,
          zOffset: -0.005,
        }),
        gluteMat
      );
      this.pelvisGroup.add(gMed);
      this.registerMuscle("glutes", gMed, gluteMat);
    }

    // ==================== 2. WAIST / ABDOMEN ====================
    const waistGeo = createSculptedLoft([
      { y: -0.13, rx: 0.136, rzF: 0.102, rzB: 0.106, grooveF: 0.06, grooveB: 0.10 },
      { y: -0.04, rx: 0.132, rzF: 0.108, rzB: 0.098, grooveF: 0.08, grooveB: 0.12 },
      { y: 0.05, rx: 0.138, rzF: 0.112, rzB: 0.100, grooveF: 0.08, grooveB: 0.12 },
      { y: 0.14, rx: 0.154, rzF: 0.116, rzB: 0.108, grooveF: 0.06, grooveB: 0.10 },
    ]);
    this.bellyMesh = addShadowMesh(this.waistGroup, waistGeo, bodyMat);

    // Muscle: Abs (6-pack sculpted Rectus Abdominis plates wrapping anterior abdomen)
    const absMat = this.createMuscleMaterial("abs");
    const abRows: [number, number][] = [
      [0.085, 0.065],
      [0.012, 0.066],
      [-0.062, 0.064],
    ];
    for (const [ay, ah] of abRows) {
      for (const side of [-1, 1] as const) {
        const pad = new Mesh(
          createMusclePatch({
            height: ah,
            rx: 0.136,
            rz: 0.114,
            angleStart: side > 0 ? Math.PI * 0.24 : Math.PI * 0.52,
            angleEnd: side > 0 ? Math.PI * 0.48 : Math.PI * 0.76,
            bulge: 0.013,
            taperTop: 0.78,
            taperBottom: 0.78,
            yOffset: ay,
          }),
          absMat
        );
        this.waistGroup.add(pad);
        this.registerMuscle("abs", pad, absMat);
      }
    }
    // Deep transverse abdominis glowing corset wrap
    const absWrap = new Mesh(
      createMusclePatch({
        height: 0.21,
        rx: 0.140,
        rz: 0.114,
        angleStart: Math.PI * 0.14,
        angleEnd: Math.PI * 0.86,
        bulge: 0.008,
        taperTop: 0.82,
        taperBottom: 0.76,
        yOffset: 0.015,
      }),
      absMat
    );
    this.waistGroup.add(absWrap);
    this.registerMuscle("abs", absWrap, absMat);

    // Muscle: Lower Abs (suprapubic V-plate & lower transverse wrap)
    const lowerAbsMat = this.createMuscleMaterial("lowerAbs");
    const lowerAbsPatch = new Mesh(
      createMusclePatch({
        height: 0.145,
        rx: 0.142,
        rz: 0.112,
        angleStart: Math.PI * 0.18,
        angleEnd: Math.PI * 0.82,
        bulge: 0.014,
        taperTop: 0.85,
        taperBottom: 0.48,
        yOffset: -0.075,
      }),
      lowerAbsMat
    );
    this.waistGroup.add(lowerAbsPatch);
    this.registerMuscle("lowerAbs", lowerAbsPatch, lowerAbsMat);

    // Muscle: Obliques (Left & Right external oblique diagonal flank wraps)
    const obliquesMat = this.createMuscleMaterial("obliques");
    for (const side of [-1, 1] as const) {
      const obPatch = new Mesh(
        createMusclePatch({
          height: 0.23,
          rx: 0.144,
          rz: 0.115,
          angleStart: side > 0 ? -Math.PI * 0.16 : Math.PI * 0.74,
          angleEnd: side > 0 ? Math.PI * 0.26 : Math.PI * 1.16,
          bulge: 0.013,
          taperTop: 0.82,
          taperBottom: 0.65,
          yOffset: 0.015,
        }),
        obliquesMat
      );
      this.waistGroup.add(obPatch);
      this.registerMuscle("obliques", obPatch, obliquesMat);
    }

    // Muscle: Lower Back (paired Lumbar Erector Spinae columns on posterior waist)
    const lowerBackMat = this.createMuscleMaterial("lowerBack");
    for (const side of [-1, 1] as const) {
      const erector = new Mesh(
        createMusclePatch({
          height: 0.22,
          rx: 0.136,
          rz: 0.106,
          angleStart: side > 0 ? -Math.PI * 0.46 : -Math.PI * 0.74,
          angleEnd: side > 0 ? -Math.PI * 0.26 : -Math.PI * 0.54,
          bulge: 0.014,
          taperTop: 0.72,
          taperBottom: 0.68,
          yOffset: 0.01,
        }),
        lowerBackMat
      );
      this.waistGroup.add(erector);
      this.registerMuscle("lowerBack", erector, lowerBackMat);
    }

    // ==================== 3. UPPER TORSO / RIBCAGE ====================
    const chestGeo = createSculptedLoft([
      { y: -0.17, rx: 0.146, rzF: 0.112, rzB: 0.104, grooveF: 0.06, grooveB: 0.10 },
      { y: -0.09, rx: 0.168, rzF: 0.122, rzB: 0.114, grooveF: 0.08, grooveB: 0.12 },
      { y: -0.01, rx: 0.194, rzF: 0.130, rzB: 0.118, grooveF: 0.10, grooveB: 0.12 },
      { y: 0.05, rx: 0.202, rzF: 0.118, rzB: 0.110, grooveF: 0.06, grooveB: 0.08 },
      { y: 0.095, rx: 0.142, rzF: 0.082, rzB: 0.082 },
      { y: 0.125, rx: 0.068, rzF: 0.062, rzB: 0.062 },
    ]);
    addShadowMesh(this.chestGroup, chestGeo, bodyMat);

    // Muscle: Chest (Paired Pectoralis Major sculpted fan plates)
    const chestMat = this.createMuscleMaterial("chest");
    for (const side of [-1, 1] as const) {
      const pec = new Mesh(
        createMusclePatch({
          height: 0.145,
          rx: 0.195,
          rz: 0.132,
          angleStart: side > 0 ? Math.PI * 0.12 : Math.PI * 0.52,
          angleEnd: side > 0 ? Math.PI * 0.48 : Math.PI * 0.88,
          bulge: 0.016,
          taperTop: 0.72,
          taperBottom: 0.82,
          yOffset: -0.005,
        }),
        chestMat
      );
      this.chestGroup.add(pec);
      this.registerMuscle("chest", pec, chestMat);
    }

    // Muscle: Upper Back (Trapezius kite + Rhomboids wrapping posterior shoulders/spine)
    const upperBackMat = this.createMuscleMaterial("upperBack");
    const trapPatch = new Mesh(
      createMusclePatch({
        height: 0.23,
        rx: 0.196,
        rz: 0.120,
        angleStart: -Math.PI * 0.86,
        angleEnd: -Math.PI * 0.14,
        bulge: 0.015,
        taperTop: 0.42,
        taperBottom: 0.48,
        yOffset: 0.005,
      }),
      upperBackMat
    );
    this.chestGroup.add(trapPatch);
    this.registerMuscle("upperBack", trapPatch, upperBackMat);

    // Muscle: Diaphragm (luminous curved anterior rib-arch dome + animated breath wave rings)
    const diaphragmMat = this.createMuscleMaterial("diaphragm");
    const diaphDome = new Mesh(
      createMusclePatch({
        height: 0.145,
        rx: 0.172,
        rz: 0.126,
        angleStart: Math.PI * 0.10,
        angleEnd: Math.PI * 0.90,
        bulge: 0.018,
        taperTop: 0.65,
        taperBottom: 0.92,
        yOffset: -0.115,
      }),
      diaphragmMat
    );
    this.chestGroup.add(diaphDome);
    this.registerMuscle("diaphragm", diaphDome, diaphragmMat);

    for (let i = 0; i < 2; i++) {
      const ringMat = new MeshBasicMaterial({
        color: new Color("#fb923c"),
        transparent: true,
        opacity: 0,
        side: DoubleSide,
        depthWrite: false,
      });
      const ring = new Mesh(new RingGeometry(0.065, 0.082, 32), ringMat);
      ring.position.set(0, -0.115, 0.145 + i * 0.018);
      ring.visible = false;
      this.chestGroup.add(ring);
      this.breathRings.push(ring);
    }

    // ==================== 4. NECK & SCULPTED HEAD ====================
    this.neckMesh = new Mesh(
      new CylinderGeometry(0.049, 0.058, 0.13, 20),
      bodyMat
    );
    this.neckMesh.castShadow = true;
    this.neckMesh.receiveShadow = true;
    this.scene.add(this.neckMesh);

    // Smooth, museum-grade sculpted anatomical cranium + refined jaw/chin profile
    const craniumGeo = createSculptedLoft([
      { y: -0.104, rx: 0.030, rzF: 0.048, rzB: 0.022, zOff: 0.014 }, // Chin apex
      { y: -0.082, rx: 0.050, rzF: 0.074, rzB: 0.052, zOff: 0.010 }, // Lower jaw
      { y: -0.052, rx: 0.065, rzF: 0.086, rzB: 0.074, zOff: 0.006 }, // Jawline / mouth
      { y: -0.016, rx: 0.073, rzF: 0.091, rzB: 0.090, zOff: 0.002 }, // Cheekbones
      { y: 0.018, rx: 0.077, rzF: 0.094, rzB: 0.098, zOff: 0.000 },  // Brow / orbit
      { y: 0.052, rx: 0.079, rzF: 0.092, rzB: 0.102, zOff: -0.003 }, // Forehead
      { y: 0.080, rx: 0.072, rzF: 0.082, rzB: 0.092, zOff: -0.005 }, // Upper cranium
      { y: 0.102, rx: 0.054, rzF: 0.062, rzB: 0.070, zOff: -0.006 }, // Crown dome
      { y: 0.114, rx: 0.028, rzF: 0.032, rzB: 0.036, zOff: -0.006 }, // Smooth apex
    ], 30);
    addShadowMesh(this.headGroup, craniumGeo, headMat);

    // Sculpted nose bridge (unmistakable facing indicator from every angle, seamless alabaster!)
    const nose = new Mesh(
      createSculptedLoft([
        { y: -0.025, rx: 0.013, rzF: 0.022, rzB: 0.006 },
        { y: -0.008, rx: 0.011, rzF: 0.020, rzB: 0.008 },
        { y: 0.016, rx: 0.009, rzF: 0.011, rzB: 0.008 },
      ], 14),
      headMat
    );
    nose.position.set(0, -0.004, 0.087);
    nose.castShadow = true;
    this.headGroup.add(nose);

    // Subtle sculpted brow arch in matching stone-pearl (calm architectural ecorché look)
    const browRidge = new Mesh(
      createMusclePatch({
        height: 0.015,
        rx: 0.075,
        rz: 0.094,
        angleStart: Math.PI * 0.28,
        angleEnd: Math.PI * 0.72,
        bulge: 0.005,
        taperTop: 0.85,
        taperBottom: 0.85,
        yOffset: 0.022,
        zOffset: 0.001,
      }),
      headMat
    );
    this.headGroup.add(browRidge);

    // Sculpted ears
    for (const side of [-1, 1] as const) {
      const ear = new Mesh(new SphereGeometry(0.018, 12, 10), headMat);
      ear.scale.set(0.42, 1.22, 0.72);
      ear.position.set(side * 0.076, -0.002, -0.006);
      this.headGroup.add(ear);
    }

    // ==================== 5. ARMS (DELTOIDS, UPPER ARMS, FOREARMS, HANDS) ====================
    const shoulderMat = this.createMuscleMaterial("shoulders");
    const bicepsMat = this.createMuscleMaterial("biceps");
    const upperArmGeo = createSculptedLoft([
      { y: -0.295, rx: 0.039, rzF: 0.041, rzB: 0.040 }, // Elbow
      { y: -0.220, rx: 0.045, rzF: 0.050, rzB: 0.048 }, // Lower biceps/triceps
      { y: -0.130, rx: 0.051, rzF: 0.056, rzB: 0.054 }, // Mid biceps/triceps peak
      { y: -0.045, rx: 0.056, rzF: 0.058, rzB: 0.056 }, // Deltoid insertion
      { y: 0.018, rx: 0.054, rzF: 0.054, rzB: 0.054 },  // Shoulder head
      { y: 0.048, rx: 0.018, rzF: 0.018, rzB: 0.018 },  // Shoulder cap apex
    ], 22);

    const buildUpperArm = (group: Group, side: 1 | -1) => {
      addShadowMesh(group, upperArmGeo, bodyMat);
      const elbowCap = new Mesh(new SphereGeometry(0.041, 16, 14), jointMat);
      elbowCap.position.set(0, -0.295, 0);
      elbowCap.castShadow = true;
      group.add(elbowCap);

      // Muscle: Sculpted 3-Head Deltoid Cap wrapping the outer/anterior/posterior shoulder
      const deltoid = new Mesh(
        createMusclePatch({
          height: 0.145,
          rx: 0.060,
          rz: 0.060,
          angleStart: side > 0 ? -Math.PI * 0.48 : Math.PI * 0.52,
          angleEnd: side > 0 ? Math.PI * 0.52 : Math.PI * 1.52,
          bulge: 0.015,
          taperTop: 0.65,
          taperBottom: 0.42,
          yOffset: -0.032,
        }),
        shoulderMat
      );
      group.add(deltoid);
      this.registerMuscle("shoulders", deltoid, shoulderMat);

      // Muscle: Sculpted Anterior Biceps Brachii belly
      const biceps = new Mesh(
        createMusclePatch({
          height: 0.165,
          rx: 0.052,
          rz: 0.058,
          angleStart: Math.PI * 0.18,
          angleEnd: Math.PI * 0.82,
          bulge: 0.011,
          taperTop: 0.62,
          taperBottom: 0.52,
          yOffset: -0.145,
        }),
        bicepsMat
      );
      group.add(biceps);
      this.registerMuscle("biceps", biceps, bicepsMat);
    };
    buildUpperArm(this.lUpperArmGroup, 1);
    buildUpperArm(this.rUpperArmGroup, -1);

    const forearmGeo = createSculptedLoft([
      { y: -0.255, rx: 0.029, rzF: 0.026, rzB: 0.026 }, // Wrist
      { y: -0.175, rx: 0.034, rzF: 0.035, rzB: 0.034 }, // Mid forearm
      { y: -0.075, rx: 0.043, rzF: 0.046, rzB: 0.044 }, // Brachioradialis fullness
      { y: 0.005, rx: 0.040, rzF: 0.042, rzB: 0.040 },  // Elbow union
    ], 20);

    const buildForearmAndHand = (group: Group, handGroup: Group, side: 1 | -1) => {
      addShadowMesh(group, forearmGeo, bodyMat);
      const wristCap = new Mesh(new SphereGeometry(0.028, 12, 10), jointMat);
      wristCap.position.set(0, -0.255, 0);
      group.add(wristCap);

      // Pivoted hand group at wrist (0, -0.255, 0) for flat-palm wall/mat wrist extension
      handGroup.position.set(0, -0.255, 0);
      group.add(handGroup);

      // Sculpted palm + finger paddle + thumb (relative to wrist pivot)
      const palm = new Mesh(new BoxGeometry(0.034, 0.088, 0.064), bodyMat);
      palm.position.set(0, -0.050, 0.008);
      palm.scale.set(0.85, 1, 0.92);
      palm.castShadow = true;
      handGroup.add(palm);

      const fingers = new Mesh(new SphereGeometry(0.032, 12, 10), bodyMat);
      fingers.scale.set(0.52, 1.45, 0.82);
      fingers.position.set(0, -0.097, 0.014);
      fingers.castShadow = true;
      handGroup.add(fingers);

      const thumb = new Mesh(new SphereGeometry(0.015, 10, 8), bodyMat);
      thumb.scale.set(0.75, 1.65, 0.8);
      thumb.position.set(-side * 0.008, -0.043, 0.042);
      thumb.rotation.x = 0.45;
      handGroup.add(thumb);
    };
    buildForearmAndHand(this.lForearmGroup, this.lHandGroup, 1);
    buildForearmAndHand(this.rForearmGroup, this.rHandGroup, -1);

    // ==================== 6. LEGS (THIGHS, KNEES, CALVES, FEET) ====================
    const thighGeo = createSculptedLoft([
      { y: -0.420, rx: 0.056, rzF: 0.060, rzB: 0.054 }, // Knee
      { y: -0.315, rx: 0.068, rzF: 0.075, rzB: 0.066 }, // Lower quad teardrop
      { y: -0.180, rx: 0.080, rzF: 0.088, rzB: 0.082 }, // Mid thigh peak
      { y: -0.050, rx: 0.086, rzF: 0.090, rzB: 0.092 }, // Upper thigh / glute fold
      { y: 0.035, rx: 0.076, rzF: 0.078, rzB: 0.082 },  // Hip socket blend
    ], 24);

    // Athletic compression shorts upper-thigh sleeve
    const shortLegGeo = createSculptedLoft([
      { y: -0.185, rx: 0.082, rzF: 0.090, rzB: 0.084 },
      { y: -0.055, rx: 0.089, rzF: 0.093, rzB: 0.095 },
      { y: 0.032, rx: 0.080, rzF: 0.082, rzB: 0.086 },
    ], 24);

    const quadsMat = this.createMuscleMaterial("quads");
    const hamsMat = this.createMuscleMaterial("hamstrings");

    const buildThigh = (group: Group) => {
      addShadowMesh(group, thighGeo, bodyMat);
      addShadowMesh(group, shortLegGeo, shortsMat);

      // Sculpted knee + patella cap
      const kneeCap = new Mesh(new SphereGeometry(0.057, 16, 14), jointMat);
      kneeCap.scale.set(0.96, 1.02, 1.05);
      kneeCap.position.set(0, -0.42, 0.004);
      kneeCap.castShadow = true;
      group.add(kneeCap);

      // Muscle: Quadriceps (skin-tight anterior +Z wrap of thigh)
      const quad = new Mesh(
        createMusclePatch({
          height: 0.295,
          rx: 0.079,
          rz: 0.087,
          angleStart: Math.PI * 0.14,
          angleEnd: Math.PI * 0.86,
          bulge: 0.009,
          taperTop: 0.82,
          taperBottom: 0.62,
          yOffset: -0.215,
        }),
        quadsMat
      );
      group.add(quad);
      this.registerMuscle("quads", quad, quadsMat);

      // Muscle: Hamstrings (skin-tight posterior -Z wrap of thigh — zero floating gap edge-on!)
      const ham = new Mesh(
        createMusclePatch({
          height: 0.275,
          rx: 0.077,
          rz: 0.080,
          angleStart: -Math.PI * 0.84,
          angleEnd: -Math.PI * 0.16,
          bulge: 0.008,
          taperTop: 0.76,
          taperBottom: 0.56,
          yOffset: -0.205,
        }),
        hamsMat
      );
      group.add(ham);
      this.registerMuscle("hamstrings", ham, hamsMat);
    };
    buildThigh(this.lThighGroup);
    buildThigh(this.rThighGroup);

    // Sculpted Lower Leg: prominent posterior gastrocnemius calf tapering to slender Achilles!
    const shinGeo = createSculptedLoft([
      { y: -0.410, rx: 0.036, rzF: 0.040, rzB: 0.036 },               // Ankle
      { y: -0.305, rx: 0.042, rzF: 0.044, rzB: 0.048, zOff: -0.004 }, // Lower soleus / Achilles
      { y: -0.175, rx: 0.056, rzF: 0.052, rzB: 0.072, zOff: -0.008 }, // Gastrocnemius peak!
      { y: -0.080, rx: 0.058, rzF: 0.056, rzB: 0.068, zOff: -0.005 }, // Upper calf
      { y: 0.005, rx: 0.054, rzF: 0.056, rzB: 0.052 },                // Knee union
    ], 22);

    const calvesMat = this.createMuscleMaterial("calves");
    const buildShin = (group: Group) => {
      addShadowMesh(group, shinGeo, bodyMat);
      const ankleCap = new Mesh(new SphereGeometry(0.036, 14, 12), jointMat);
      ankleCap.position.set(0, -0.41, 0);
      group.add(ankleCap);

      // Muscle: Gastrocnemius & Soleus (skin-tight posterior -Z wrap of lower leg)
      const calf = new Mesh(
        createMusclePatch({
          height: 0.23,
          rx: 0.055,
          rz: 0.068,
          angleStart: -Math.PI * 0.86,
          angleEnd: -Math.PI * 0.14,
          bulge: 0.008,
          taperTop: 0.76,
          taperBottom: 0.42,
          yOffset: -0.165,
          zOffset: -0.008,
        }),
        calvesMat
      );
      group.add(calf);
      this.registerMuscle("calves", calf, calvesMat);
    };
    buildShin(this.lShinGroup);
    buildShin(this.rShinGroup);

    // Sculpted Anatomical Feet (heel + arched instep + forefoot/toes)
    const buildFoot = (group: Group) => {
      const shoeMat = new MeshStandardMaterial({
        color: new Color("#334155"),
        roughness: 0.68,
        metalness: 0.08,
      });
      // Heel cup
      const heel = new Mesh(new SphereGeometry(0.038, 14, 12), shoeMat);
      heel.scale.set(0.92, 0.88, 1.05);
      heel.position.set(0, -0.022, -0.012);
      heel.castShadow = true;
      group.add(heel);

      // Arched midfoot + forefoot
      const mid = new Mesh(new BoxGeometry(0.074, 0.042, 0.155), shoeMat);
      mid.position.set(0, -0.032, 0.068);
      mid.castShadow = true;
      mid.receiveShadow = true;
      group.add(mid);

      // Rounded toe box
      const toes = new Mesh(new SphereGeometry(0.038, 14, 10), shoeMat);
      toes.scale.set(0.98, 0.56, 1.15);
      toes.position.set(0, -0.038, 0.148);
      toes.castShadow = true;
      group.add(toes);
    };
    buildFoot(this.lFootGroup);
    buildFoot(this.rFootGroup);

    // Add all articulated anatomical groups to the scene
    this.scene.add(
      this.pelvisGroup,
      this.waistGroup,
      this.chestGroup,
      this.headGroup,
      this.lUpperArmGroup,
      this.rUpperArmGroup,
      this.lForearmGroup,
      this.rForearmGroup,
      this.lThighGroup,
      this.rThighGroup,
      this.lShinGroup,
      this.rShinGroup,
      this.lFootGroup,
      this.rFootGroup
    );
  }

  /** Compute exact bounding sphere/box across all keyframes of an exercise for guaranteed unclipped framing. */
  private getExerciseBounds(exerciseId: string, anim: ExerciseAnim3D): CameraBounds {
    const cached = this.boundsCache.get(exerciseId);
    if (cached) return cached;

    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;

    const expand = (pt: Vec3, pad = 0.11) => {
      if (pt[0] - pad < minX) minX = pt[0] - pad;
      if (pt[1] - pad < minY) minY = pt[1] - pad;
      if (pt[2] - pad < minZ) minZ = pt[2] - pad;
      if (pt[0] + pad > maxX) maxX = pt[0] + pad;
      if (pt[1] + pad > maxY) maxY = pt[1] + pad;
      if (pt[2] + pad > maxZ) maxZ = pt[2] + pad;
    };

    const frames = anim.keyframes;
    const samples = Math.max(frames.length, 9);
    for (let i = 0; i < samples; i++) {
      const p = frames.length === 1 ? 0 : i / (samples - 1);
      const pose = sampleKeyframes(frames, p, anim.keyframeTimes);
      const sk = buildSkeleton(pose);

      expand(sk.pelvis, 0.15);
      expand(sk.chest, 0.18);
      expand(sk.head, 0.15);
      expand(sk.lShoulder, 0.10);
      expand(sk.rShoulder, 0.10);
      expand(sk.lElbow, 0.08);
      expand(sk.rElbow, 0.08);
      expand(sk.lWrist, 0.09);
      expand(sk.rWrist, 0.09);
      expand(sk.lHand, 0.08);
      expand(sk.rHand, 0.08);
      expand(sk.lKnee, 0.09);
      expand(sk.rKnee, 0.09);
      expand(sk.lAnkle, 0.08);
      expand(sk.rAnkle, 0.08);
      expand(sk.lToe, 0.08);
      expand(sk.rToe, 0.08);
    }

    // Clamp bottom cleanly to floor
    minY = Math.max(0, minY);

    const center = new Vector3(
      (minX + maxX) * 0.5,
      (minY + maxY) * 0.5,
      (minZ + maxZ) * 0.5
    );
    const spanX = Math.max(0.55, maxX - minX);
    const spanY = Math.max(0.55, maxY - minY);
    const spanZ = Math.max(0.55, maxZ - minZ);
    const radius = Math.hypot(spanX * 0.5, spanY * 0.5, spanZ * 0.5);

    const bounds: CameraBounds = { center, radius, spanX, spanY, spanZ };
    this.boundsCache.set(exerciseId, bounds);
    return bounds;
  }

  private updateProps(prop: Prop3D, propVariant: PropVariant | undefined, skel: Skeleton3D): void {
    this.matGroup.visible = prop === "mat";
    this.chairGroup.visible = prop === "chair";
    this.wallGroup.visible = prop === "wall";
    this.floorPadGroup.visible = prop === "floor";

    if (prop === "mat") {
      // Orient yoga mat lengthwise under side-lying exercises!
      this.matGroup.rotation.y = skel.base === "sideRight" ? Math.PI / 2 : 0;
      this.matGroup.position.set(0, 0, 0);
    } else if (prop === "chair") {
      if (propVariant === "chairBehind") {
        // Person stands behind chair holding top backrest rail (calf-raise, standing-march)
        this.chairGroup.position.set(0, 0, 0.48);
        this.chairGroup.rotation.y = 0;
      } else {
        this.chairGroup.position.set(0, 0, 0);
        this.chairGroup.rotation.y = 0;
      }
    } else if (prop === "wall") {
      if (propVariant === "wallBack") {
        // Back flat against studio wall behind person (wall-angel, wall-sit)
        this.wallGroup.position.set(0, 0, -0.02);
      } else {
        // Hands pressing cleanly against wall in front of person (wall-pushup)
        this.wallGroup.position.set(0, 0, 0.62);
      }
    }
  }

  private updateSkeletonPose(skel: Skeleton3D): void {
    setGroupTransform(this.pelvisGroup, skel.pelvis, skel.frames.pelvis);
    setGroupTransform(this.waistGroup, skel.waist, skel.frames.waist);
    setGroupTransform(this.chestGroup, skel.chest, skel.frames.chest);
    setGroupTransform(this.headGroup, skel.head, skel.frames.head);

    setGroupTransform(this.lUpperArmGroup, skel.lShoulder, skel.frames.lUpperArm);
    setGroupTransform(this.rUpperArmGroup, skel.rShoulder, skel.frames.rUpperArm);
    setGroupTransform(this.lForearmGroup, skel.lElbow, skel.frames.lForearm);
    setGroupTransform(this.rForearmGroup, skel.rElbow, skel.frames.rForearm);
    this.lHandGroup.rotation.x = skel.lWristExtend * DEG;
    this.rHandGroup.rotation.x = skel.rWristExtend * DEG;

    setGroupTransform(this.lThighGroup, skel.lHip, skel.frames.lThigh);
    setGroupTransform(this.rThighGroup, skel.rHip, skel.frames.rThigh);
    setGroupTransform(this.lShinGroup, skel.lKnee, skel.frames.lShin);
    setGroupTransform(this.rShinGroup, skel.rKnee, skel.frames.rShin);
    setGroupTransform(this.lFootGroup, skel.lAnkle, skel.frames.lFoot);
    setGroupTransform(this.rFootGroup, skel.rAnkle, skel.frames.rFoot);

    // Organic belly expansion & deep deflation (-0.45..1.0) for diaphragmatic & pull-in breathing
    const breathExpand = 1 + skel.breath * 0.22;
    this.bellyMesh.scale.set(1 + skel.breath * 0.05, 1, breathExpand);
    this.bellyMesh.position.z = skel.breath < 0 ? skel.breath * 0.028 : skel.breath * 0.012;

    // Neck cylinder connecting chest top to head base
    const neckMid = midpoint3D(skel.chest, skel.head);
    const neckVec = new Vector3(
      skel.head[0] - skel.chest[0],
      skel.head[1] - skel.chest[1],
      skel.head[2] - skel.chest[2]
    );
    const neckLen = Math.max(0.08, neckVec.length());
    this.neckMesh.position.set(neckMid[0], neckMid[1], neckMid[2]);
    this.neckMesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), neckVec.normalize());
    this.neckMesh.scale.set(1, (neckLen * 0.62) / 0.13, 1);
  }

  private updateMuscles(
    activeZones: MuscleZone[],
    spotlightZones: MuscleZone[] | null,
    skel: Skeleton3D,
    muscleColors?: Partial<Record<MuscleZone, "red" | "yellow" | "orange">>
  ): void {
    const effort = Math.max(0.22, Math.min(1, skel.effort));
    const hasSpotlight = Boolean(spotlightZones && spotlightZones.length > 0);

    for (const zone of Object.keys(this.muscleRegistry) as MuscleZone[]) {
      const entry = this.muscleRegistry[zone];
      const isActive = activeZones.includes(zone);
      const isSpotlighted = hasSpotlight && spotlightZones!.includes(zone);

      for (const mesh of entry.meshes) {
        mesh.visible = isActive;
      }

      if (!isActive) continue;

      const isBreath = zone === "diaphragm";
      const energy = isBreath ? 0.35 + Math.max(0, skel.breath) * 0.65 : effort;

      let intensityScale = 1.0;
      let opacityScale = 1.0;
      if (hasSpotlight) {
        intensityScale = isSpotlighted ? 1.55 : 0.25;
        opacityScale = isSpotlighted ? 1.0 : 0.32;
      }

      const customColor = muscleColors?.[zone];

      for (const mat of entry.materials) {
        mat.emissiveIntensity = (0.45 + energy * 1.15) * intensityScale;
        mat.opacity = Math.min(0.96, (0.58 + energy * 0.36) * opacityScale);
        if (customColor === "yellow") {
          mat.color.set("#facc15");
          mat.emissive.set("#eab308");
        } else if (customColor === "red") {
          mat.color.set("#ef4444");
          mat.emissive.set("#dc2626");
        } else if (isSpotlighted) {
          mat.color.set(isBreath ? "#ffb26b" : "#ff6b2b");
          mat.emissive.set(isBreath ? "#fb923c" : "#ff4d12");
        } else {
          mat.color.set(isBreath ? "#ff8c42" : "#f94c18");
          mat.emissive.set(isBreath ? "#f97316" : "#dc2626");
        }
      }
    }

    // Animated diaphragmatic breath rings when diaphragm is active
    const showBreath =
      activeZones.includes("diaphragm") &&
      (!hasSpotlight || spotlightZones!.includes("diaphragm"));
    this.breathRings.forEach((ring, i) => {
      ring.visible = showBreath;
      if (!showBreath) return;
      const phase = Math.max(0.05, Math.min(1, skel.breath));
      const scale = 0.72 + phase * (0.55 + i * 0.28);
      ring.scale.set(scale * 1.25, scale * 0.85, 1);
      const rMat = ring.material as MeshBasicMaterial;
      rMat.opacity = (0.14 + phase * 0.36) * (i === 0 ? 1 : 0.55);
    });

    // Subtle localized warm bounce light from active torso muscles (gentle so mat stays clean)
    const mid = midpoint3D(skel.waist, skel.chest);
    this.muscleLight.position.set(
      mid[0] + skel.frames.chest.forward[0] * 0.22,
      Math.max(0.32, mid[1] + skel.frames.chest.forward[1] * 0.22 + 0.12),
      mid[2] + skel.frames.chest.forward[2] * 0.22
    );
    this.muscleLight.intensity = 0.06 + effort * 0.16;
  }

  private updateCamera(
    exerciseId: string,
    anim: ExerciseAnim3D,
    orbitYaw: number,
    orbitPitch: number,
    rotated90: boolean
  ): void {
    const bounds = this.getExerciseBounds(exerciseId, anim);

    const yawDeg = anim.camera.yaw + orbitYaw;
    const pitchDeg = Math.max(-12, Math.min(68, anim.camera.pitch + orbitPitch));
    const yaw = yawDeg * DEG;
    const pitch = pitchDeg * DEG;

    const aspect = this.camera.aspect || 1.25;
    const vFovRad = this.camera.fov * DEG;
    const hFovRad = 2 * Math.atan(Math.tan(vFovRad / 2) * aspect);

    // Project bounding box extents onto camera screen axes for guaranteed zero-clipping!
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const horizSpan = Math.abs(cosY) * bounds.spanX + Math.abs(sinY) * bounds.spanZ;
    const depthSpan = Math.abs(sinY) * bounds.spanX + Math.abs(cosY) * bounds.spanZ;
    const vertSpan = cosP * bounds.spanY + sinP * depthSpan;

    // In +90° rotated view, vertical world axis maps to horizontal viewport axis (wider!)
    const screenWNeed = rotated90 ? vertSpan : horizSpan;
    const screenHNeed = rotated90 ? horizSpan : vertSpan;

    const margin = rotated90 ? 1.06 : 1.08;
    const distH = (screenHNeed * margin * 0.5) / Math.tan(vFovRad * 0.5);
    const distW = (screenWNeed * margin * 0.5) / Math.tan(hFovRad * 0.5);
    const dist = Math.max(1.65, Math.max(distH, distW) + depthSpan * 0.34);

    const cx = bounds.center.x;
    const cy = bounds.center.y;
    const cz = bounds.center.z;

    const dirX = Math.sin(yaw) * Math.cos(pitch);
    const dirY = Math.sin(pitch);
    const dirZ = Math.cos(yaw) * Math.cos(pitch);

    this.camera.position.set(cx + dirX * dist, cy + dirY * dist, cz + dirZ * dist);

    if (rotated90) {
      // Rotate camera roll so screen rotates +90° clockwise (head points right, feet point left)
      // Right vector of standard upright camera becomes the new camera "down" -> -right becomes camera "up"!
      const rightVec = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();
      this.camera.up.copy(rightVec).negate();
    } else {
      this.camera.up.set(0, 1, 0);
    }

    this.camera.lookAt(cx, cy, cz);
  }

  public resize(width: number, height: number): void {
    if (this.disposed || width < 10 || height < 10) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  public renderFrame(params: {
    exerciseId: string;
    anim: ExerciseAnim3D;
    skel: Skeleton3D;
    orbitYaw: number;
    orbitPitch: number;
    rotated90: boolean;
    spotlightZones: MuscleZone[] | null;
  }): void {
    if (this.disposed) return;
    const { exerciseId, anim, skel, orbitYaw, orbitPitch, rotated90, spotlightZones } = params;

    this.updateProps(anim.prop, anim.propVariant, skel);
    this.updateSkeletonPose(skel);
    this.updateMuscles(anim.muscles, spotlightZones, skel, anim.muscleColors);
    this.updateCamera(exerciseId, anim, orbitYaw, orbitPitch, rotated90);

    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.scene.traverse((obj) => {
      if (obj instanceof Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    this.muscleTextures.map.dispose();
    this.muscleTextures.alphaMap.dispose();
    this.envRT.dispose();
    this.renderer.dispose();
  }
}
