import type { MuscleZone } from "./body3d";

/**
 * Maps a human-readable bilingual muscle pill label (from exercises.ts)
 * to one or more 3D MuscleZone identifiers in animations3d.ts without
 * modifying src/data/exercises.ts.
 */
export function mapLabelToMuscleZones(
  label: string,
  availableZones: MuscleZone[],
  pillIndex: number
): MuscleZone[] {
  const s = label
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const matched: MuscleZone[] = [];
  const addIfAvailable = (...zones: MuscleZone[]) => {
    for (const z of zones) {
      if (availableZones.includes(z) && !matched.includes(z)) {
        matched.push(z);
      }
    }
  };

  if (s.includes("diaphragm")) addIfAvailable("diaphragm");
  if (s.includes("lower abs") || s.includes("bas du ventre") || s.includes("pelvic") || s.includes("bassin")) {
    addIfAvailable("lowerAbs", "abs");
  }
  if (s.includes("oblique") || s.includes("waist") || s.includes("taille") || s.includes("flanc") || s.includes("ribs") || s.includes("rotation")) {
    addIfAvailable("obliques");
  }
  if (s.includes("glute") || s.includes("fessier") || s.includes("hip") || s.includes("hanche")) {
    addIfAvailable("glutes", "lowerAbs", "quads");
  }
  if (s.includes("hamstring") || s.includes("ischio")) {
    addIfAvailable("hamstrings");
  }
  if (s.includes("quad") || s.includes("cuisse") || s.includes("standing leg") || s.includes("jambe d'appui")) {
    addIfAvailable("quads", "glutes");
  }
  if (s.includes("calf") || s.includes("calves") || s.includes("mollet") || s.includes("ankle") || s.includes("cheville")) {
    addIfAvailable("calves");
  }
  if (s.includes("legs") || s.includes("jambes")) {
    addIfAvailable("quads", "calves", "glutes");
  }
  if (s.includes("chest") || s.includes("pector")) {
    addIfAvailable("chest");
  }
  if (s.includes("shoulder") || s.includes("epaule") || s.includes("arms") || s.includes("bras")) {
    addIfAvailable("shoulders", "biceps");
  }
  if (s.includes("bicep")) {
    addIfAvailable("biceps");
  }
  if (s.includes("upper back") || s.includes("haut du dos")) {
    addIfAvailable("upperBack");
  }
  if (s.includes("lower back") || s.includes("lombaire") || s.includes("spine") || s.includes("colonne") || s.includes("dos") || s.includes("back")) {
    addIfAvailable("lowerBack", "upperBack");
  }
  if (
    s.includes("abs") ||
    s.includes("abdo") ||
    s.includes("transverse") ||
    s.includes("core") ||
    s.includes("gainage") ||
    s.includes("centre") ||
    s.includes("visceral") ||
    s.includes("graisse") ||
    s.includes("posture") ||
    s.includes("balance") ||
    s.includes("equilibre")
  ) {
    addIfAvailable("abs", "lowerAbs", "diaphragm");
  }

  if (matched.length > 0) return matched;

  // Deterministic fallback to matching index in availableZones or all active zones
  if (availableZones.length > 0) {
    return [availableZones[pillIndex % availableZones.length]];
  }
  return [];
}
