import type { Exercise, Lang } from "../data/exercises";

type Pt = [number, number];
type Highlight = "core" | "obliques" | "glutes" | "legs" | "shoulders" | "breath";
type PropType = "floor" | "chair" | "wall" | "none";

type Pose = {
  head: Pt;
  neck: Pt;
  hip: Pt;
  arms: [Pt, Pt, Pt][]; // [shoulder, elbow, hand]
  legs: [Pt, Pt, Pt][]; // [hip, knee, foot]
  highlight?: Highlight;
  arrow?: [Pt, Pt];
};

type ExerciseVisual = {
  prop: PropType;
  start: Pose;
  end: Pose;
};

// Coordinates are in a local 136x96 frame per pose (left frame x+4, right frame x+180)
const POSES: Record<string, ExerciseVisual> = {
  "pull-in": {
    prop: "floor",
    start: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [58, 78], [72, 78]]],
      legs: [[[74, 76], [96, 52], [110, 78]]],
      highlight: "breath",
    },
    end: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [58, 78], [72, 78]]],
      legs: [[[74, 76], [96, 52], [110, 78]]],
      highlight: "core",
      arrow: [[58, 60], [58, 72]],
    },
  },
  "tai-chi-centering": {
    prop: "chair",
    start: {
      head: [66, 20],
      neck: [66, 32],
      hip: [66, 60],
      arms: [[[66, 35], [52, 48], [62, 54]], [[66, 35], [80, 48], [70, 54]]],
      legs: [[[66, 60], [88, 62], [88, 84]]],
      highlight: "breath",
    },
    end: {
      head: [66, 20],
      neck: [66, 32],
      hip: [66, 60],
      arms: [[[66, 35], [54, 48], [64, 52]], [[66, 35], [78, 48], [68, 52]]],
      legs: [[[66, 60], [88, 62], [88, 84]]],
      highlight: "core",
      arrow: [[58, 44], [64, 50]],
    },
  },
  "belly-breath": {
    prop: "floor",
    start: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [52, 62], [60, 68]]],
      legs: [[[74, 76], [96, 52], [110, 78]]],
      highlight: "breath",
      arrow: [[58, 64], [58, 52]],
    },
    end: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [52, 64], [60, 72]]],
      legs: [[[74, 76], [96, 52], [110, 78]]],
      highlight: "core",
      arrow: [[58, 54], [58, 68]],
    },
  },
  "dead-bug": {
    prop: "floor",
    start: {
      head: [28, 70],
      neck: [40, 75],
      hip: [76, 76],
      arms: [[[44, 75], [44, 56], [44, 40]]],
      legs: [[[76, 76], [76, 50], [102, 50]]],
      highlight: "core",
    },
    end: {
      head: [28, 70],
      neck: [40, 75],
      hip: [76, 76],
      arms: [[[44, 75], [30, 66], [18, 60]], [[44, 75], [44, 56], [44, 40]]],
      legs: [[[76, 76], [98, 66], [116, 74]], [[76, 76], [76, 50], [102, 50]]],
      highlight: "core",
      arrow: [[104, 56], [114, 70]],
    },
  },
  "knee-plank": {
    prop: "floor",
    start: {
      head: [34, 42],
      neck: [44, 48],
      hip: [82, 48],
      arms: [[[44, 48], [44, 64], [44, 78]]],
      legs: [[[82, 48], [82, 64], [98, 78]]],
    },
    end: {
      head: [24, 54],
      neck: [36, 58],
      hip: [78, 60],
      arms: [[[36, 58], [36, 76], [48, 76]]],
      legs: [[[78, 60], [100, 76], [116, 74]]],
      highlight: "core",
    },
  },
  "side-plank": {
    prop: "floor",
    start: {
      head: [32, 66],
      neck: [42, 70],
      hip: [80, 74],
      arms: [[[42, 70], [42, 78], [54, 78]]],
      legs: [[[80, 74], [98, 72], [86, 78]]],
    },
    end: {
      head: [32, 46],
      neck: [42, 52],
      hip: [78, 60],
      arms: [[[42, 52], [40, 76], [52, 76]]],
      legs: [[[78, 60], [98, 74], [84, 78]]],
      highlight: "obliques",
      arrow: [[78, 70], [78, 56]],
    },
  },
  "bird-dog": {
    prop: "floor",
    start: {
      head: [34, 42],
      neck: [44, 48],
      hip: [84, 48],
      arms: [[[44, 48], [44, 64], [44, 78]]],
      legs: [[[84, 48], [84, 64], [100, 78]]],
      highlight: "core",
    },
    end: {
      head: [34, 42],
      neck: [44, 48],
      hip: [84, 48],
      arms: [[[44, 48], [28, 46], [14, 44]], [[44, 48], [44, 64], [44, 78]]],
      legs: [[[84, 48], [102, 46], [120, 44]], [[84, 48], [84, 64], [100, 78]]],
      highlight: "glutes",
      arrow: [[104, 40], [120, 40]],
    },
  },
  "pelvic-tilt": {
    prop: "floor",
    start: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 74],
      arms: [[[44, 74], [58, 78], [72, 78]]],
      legs: [[[74, 74], [96, 52], [110, 78]]],
    },
    end: {
      head: [28, 70],
      neck: [40, 76],
      hip: [74, 72],
      arms: [[[44, 76], [58, 78], [72, 78]]],
      legs: [[[74, 72], [96, 52], [110, 78]]],
      highlight: "core",
      arrow: [[70, 66], [64, 74]],
    },
  },
  bridge: {
    prop: "floor",
    start: {
      head: [28, 70],
      neck: [40, 75],
      hip: [74, 76],
      arms: [[[44, 75], [60, 78], [74, 78]]],
      legs: [[[74, 76], [96, 52], [110, 78]]],
    },
    end: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 54],
      arms: [[[44, 74], [62, 78], [78, 78]]],
      legs: [[[74, 54], [96, 52], [110, 78]]],
      highlight: "glutes",
      arrow: [[74, 72], [74, 58]],
    },
  },
  "chair-squat": {
    prop: "chair",
    start: {
      head: [80, 16],
      neck: [80, 28],
      hip: [80, 52],
      arms: [[[80, 32], [94, 42], [106, 40]]],
      legs: [[[80, 52], [82, 68], [82, 86]]],
    },
    end: {
      head: [72, 26],
      neck: [70, 38],
      hip: [58, 58],
      arms: [[[70, 40], [86, 42], [100, 38]]],
      legs: [[[58, 58], [82, 60], [82, 86]]],
      highlight: "legs",
      arrow: [[78, 36], [66, 52]],
    },
  },
  "wall-pushup": {
    prop: "wall",
    start: {
      head: [58, 20],
      neck: [62, 32],
      hip: [52, 56],
      arms: [[[62, 34], [84, 34], [104, 34]]],
      legs: [[[52, 56], [46, 70], [40, 86]]],
      highlight: "shoulders",
    },
    end: {
      head: [80, 26],
      neck: [82, 36],
      hip: [62, 58],
      arms: [[[82, 38], [92, 46], [104, 34]]],
      legs: [[[62, 58], [50, 72], [40, 86]]],
      highlight: "shoulders",
      arrow: [[66, 30], [78, 32]],
    },
  },
  "calf-raise": {
    prop: "chair",
    start: {
      head: [86, 18],
      neck: [86, 28],
      hip: [86, 54],
      arms: [[[86, 32], [72, 42], [60, 46]]],
      legs: [[[86, 54], [86, 70], [86, 86]]],
    },
    end: {
      head: [86, 12],
      neck: [86, 22],
      hip: [86, 48],
      arms: [[[86, 26], [72, 38], [60, 46]]],
      legs: [[[86, 48], [86, 65], [88, 82]]],
      highlight: "legs",
      arrow: [[98, 80], [98, 66]],
    },
  },
  "wall-angel": {
    prop: "wall",
    start: {
      head: [92, 16],
      neck: [92, 28],
      hip: [92, 54],
      arms: [[[92, 32], [74, 36], [74, 22]]],
      legs: [[[92, 54], [86, 70], [80, 86]]],
      highlight: "shoulders",
    },
    end: {
      head: [92, 16],
      neck: [92, 28],
      hip: [92, 54],
      arms: [[[92, 32], [80, 20], [78, 8]]],
      legs: [[[92, 54], [86, 70], [80, 86]]],
      highlight: "shoulders",
      arrow: [[68, 28], [68, 12]],
    },
  },
  "glute-squeeze": {
    prop: "floor",
    start: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [58, 78], [72, 78]]],
      legs: [[[74, 76], [96, 52], [110, 78]]],
    },
    end: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 74],
      arms: [[[44, 74], [58, 78], [72, 78]]],
      legs: [[[74, 74], [96, 52], [110, 78]]],
      highlight: "glutes",
      arrow: [[74, 62], [74, 72]],
    },
  },
  "standing-side-reach": {
    prop: "none",
    start: {
      head: [68, 18],
      neck: [68, 28],
      hip: [68, 54],
      arms: [[[68, 30], [66, 18], [66, 6]], [[68, 30], [56, 42], [62, 52]]],
      legs: [[[68, 54], [60, 70], [56, 86]], [[68, 54], [76, 70], [80, 86]]],
      highlight: "obliques",
    },
    end: {
      head: [54, 22],
      neck: [58, 32],
      hip: [68, 54],
      arms: [[[58, 32], [48, 18], [40, 12]], [[58, 32], [52, 46], [62, 52]]],
      legs: [[[68, 54], [60, 70], [56, 86]], [[68, 54], [76, 70], [80, 86]]],
      highlight: "obliques",
      arrow: [[62, 12], [46, 14]],
    },
  },
  "plank-shoulder-taps": {
    prop: "floor",
    start: {
      head: [28, 44],
      neck: [40, 50],
      hip: [82, 52],
      arms: [[[40, 50], [40, 64], [40, 78]]],
      legs: [[[82, 52], [100, 74], [116, 74]]],
      highlight: "core",
    },
    end: {
      head: [28, 44],
      neck: [40, 50],
      hip: [82, 52],
      arms: [[[40, 50], [40, 64], [40, 78]], [[40, 50], [48, 56], [42, 48]]],
      legs: [[[82, 52], [100, 74], [116, 74]]],
      highlight: "obliques",
      arrow: [[48, 66], [46, 50]],
    },
  },
  "seated-knee-lift": {
    prop: "chair",
    start: {
      head: [66, 20],
      neck: [66, 32],
      hip: [66, 60],
      arms: [[[66, 36], [62, 50], [60, 60]]],
      legs: [[[66, 60], [88, 62], [88, 84]]],
    },
    end: {
      head: [66, 20],
      neck: [66, 32],
      hip: [66, 60],
      arms: [[[66, 36], [62, 50], [60, 60]]],
      legs: [[[66, 60], [88, 46], [92, 68]], [[66, 60], [88, 62], [88, 84]]],
      highlight: "core",
      arrow: [[98, 62], [98, 48]],
    },
  },
  "foot-lifts": {
    prop: "floor",
    start: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [60, 78], [74, 78]]],
      legs: [[[74, 76], [76, 50], [102, 50]]],
      highlight: "core",
    },
    end: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [60, 78], [74, 78]]],
      legs: [[[74, 76], [88, 64], [112, 70]]],
      highlight: "core",
      arrow: [[104, 52], [112, 66]],
    },
  },
  "good-morning": {
    prop: "none",
    start: {
      head: [68, 16],
      neck: [68, 28],
      hip: [68, 54],
      arms: [[[68, 32], [76, 40], [66, 40]]],
      legs: [[[68, 54], [68, 70], [68, 86]]],
    },
    end: {
      head: [96, 34],
      neck: [86, 40],
      hip: [58, 54],
      arms: [[[86, 40], [92, 50], [82, 48]]],
      legs: [[[58, 54], [62, 70], [64, 86]]],
      highlight: "glutes",
      arrow: [[76, 28], [92, 34]],
    },
  },
  walk: {
    prop: "floor",
    start: {
      head: [64, 16],
      neck: [64, 28],
      hip: [62, 54],
      arms: [[[64, 30], [74, 42], [84, 44]], [[64, 30], [54, 42], [46, 48]]],
      legs: [[[62, 54], [74, 68], [82, 82]], [[62, 54], [52, 68], [44, 82]]],
      highlight: "legs",
    },
    end: {
      head: [72, 16],
      neck: [72, 28],
      hip: [70, 54],
      arms: [[[72, 30], [84, 40], [92, 38]], [[72, 30], [60, 42], [52, 46]]],
      legs: [[[70, 54], [84, 66], [92, 82]], [[70, 54], [58, 68], [50, 82]]],
      highlight: "breath",
      arrow: [[44, 22], [60, 22]],
    },
  },
  "toe-taps": {
    prop: "floor",
    start: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [60, 78], [74, 78]]],
      legs: [[[74, 76], [76, 50], [102, 50]]],
      highlight: "core",
    },
    end: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [60, 78], [74, 78]]],
      legs: [[[74, 76], [76, 50], [102, 50]], [[74, 76], [92, 60], [108, 78]]],
      highlight: "core",
      arrow: [[104, 54], [108, 72]],
    },
  },
  "heel-slides": {
    prop: "floor",
    start: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [58, 78], [72, 78]]],
      legs: [[[74, 76], [96, 52], [108, 78]]],
    },
    end: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [58, 78], [72, 78]]],
      legs: [[[74, 76], [96, 52], [108, 78]], [[74, 76], [98, 76], [122, 78]]],
      highlight: "core",
      arrow: [[106, 72], [122, 72]],
    },
  },
  clamshell: {
    prop: "floor",
    start: {
      head: [32, 68],
      neck: [44, 72],
      hip: [78, 74],
      arms: [[[44, 72], [32, 66], [28, 72]]],
      legs: [[[78, 74], [98, 62], [86, 78]]],
      highlight: "glutes",
    },
    end: {
      head: [32, 68],
      neck: [44, 72],
      hip: [78, 74],
      arms: [[[44, 72], [32, 66], [28, 72]]],
      legs: [[[78, 74], [96, 46], [86, 78]], [[78, 74], [98, 64], [86, 78]]],
      highlight: "glutes",
      arrow: [[104, 62], [102, 46]],
    },
  },
  "side-leg-lift": {
    prop: "floor",
    start: {
      head: [28, 68],
      neck: [40, 72],
      hip: [74, 74],
      arms: [[[40, 72], [30, 66], [26, 72]]],
      legs: [[[74, 74], [96, 74], [116, 76]]],
    },
    end: {
      head: [28, 68],
      neck: [40, 72],
      hip: [74, 74],
      arms: [[[40, 72], [30, 66], [26, 72]]],
      legs: [[[74, 74], [96, 56], [118, 48]], [[74, 74], [96, 74], [116, 76]]],
      highlight: "obliques",
      arrow: [[116, 70], [118, 52]],
    },
  },
  "donkey-kick": {
    prop: "floor",
    start: {
      head: [34, 42],
      neck: [44, 48],
      hip: [84, 48],
      arms: [[[44, 48], [44, 64], [44, 78]]],
      legs: [[[84, 48], [84, 64], [100, 78]]],
    },
    end: {
      head: [34, 42],
      neck: [44, 48],
      hip: [84, 48],
      arms: [[[44, 48], [44, 64], [44, 78]]],
      legs: [[[84, 48], [104, 46], [104, 30]], [[84, 48], [84, 64], [100, 78]]],
      highlight: "glutes",
      arrow: [[98, 62], [110, 42]],
    },
  },
  "wall-sit": {
    prop: "wall",
    start: {
      head: [92, 16],
      neck: [92, 28],
      hip: [92, 54],
      arms: [[[92, 32], [88, 46], [86, 56]]],
      legs: [[[92, 54], [84, 70], [76, 86]]],
    },
    end: {
      head: [92, 34],
      neck: [92, 44],
      hip: [92, 66],
      arms: [[[92, 48], [84, 58], [76, 62]]],
      legs: [[[92, 66], [68, 66], [68, 86]]],
      highlight: "legs",
      arrow: [[82, 28], [82, 44]],
    },
  },
  "standing-march": {
    prop: "chair",
    start: {
      head: [84, 16],
      neck: [84, 28],
      hip: [84, 54],
      arms: [[[84, 32], [70, 42], [60, 46]]],
      legs: [[[84, 54], [84, 70], [84, 86]]],
    },
    end: {
      head: [84, 16],
      neck: [84, 28],
      hip: [84, 54],
      arms: [[[84, 32], [70, 42], [60, 46]]],
      legs: [[[84, 54], [102, 50], [102, 70]], [[84, 54], [84, 70], [84, 86]]],
      highlight: "core",
      arrow: [[98, 70], [98, 54]],
    },
  },
  "cat-cow": {
    prop: "floor",
    start: {
      head: [32, 38],
      neck: [44, 50],
      hip: [84, 50],
      arms: [[[44, 50], [44, 64], [44, 78]]],
      legs: [[[84, 50], [84, 64], [100, 78]]],
      highlight: "core",
      arrow: [[64, 46], [64, 56]],
    },
    end: {
      head: [34, 54],
      neck: [44, 44],
      hip: [84, 46],
      arms: [[[44, 44], [44, 62], [44, 78]]],
      legs: [[[84, 46], [84, 64], [100, 78]]],
      highlight: "core",
      arrow: [[64, 52], [64, 36]],
    },
  },
  "seated-twist": {
    prop: "chair",
    start: {
      head: [66, 20],
      neck: [66, 32],
      hip: [66, 60],
      arms: [[[66, 36], [76, 44], [64, 44]]],
      legs: [[[66, 60], [88, 62], [88, 84]]],
    },
    end: {
      head: [68, 20],
      neck: [68, 32],
      hip: [66, 60],
      arms: [[[68, 36], [84, 40], [74, 42]], [[68, 36], [56, 42], [64, 42]]],
      legs: [[[66, 60], [88, 62], [88, 84]]],
      highlight: "obliques",
      arrow: [[56, 28], [80, 28]],
    },
  },
  "cloud-hands": {
    prop: "none",
    start: {
      head: [68, 16],
      neck: [68, 28],
      hip: [68, 54],
      arms: [[[68, 32], [52, 34], [58, 26]], [[68, 32], [82, 46], [72, 48]]],
      legs: [[[68, 54], [54, 70], [50, 86]], [[68, 54], [82, 70], [86, 86]]],
      highlight: "obliques",
    },
    end: {
      head: [68, 16],
      neck: [68, 28],
      hip: [68, 54],
      arms: [[[68, 32], [84, 34], [78, 26]], [[68, 32], [54, 46], [64, 48]]],
      legs: [[[68, 54], [54, 70], [50, 86]], [[68, 54], [82, 70], [86, 86]]],
      highlight: "obliques",
      arrow: [[54, 24], [82, 24]],
    },
  },
  "part-wild-horse": {
    prop: "none",
    start: {
      head: [62, 16],
      neck: [62, 28],
      hip: [62, 54],
      arms: [[[62, 32], [74, 42], [68, 48]]],
      legs: [[[62, 54], [56, 70], [52, 86]], [[62, 54], [70, 70], [74, 86]]],
    },
    end: {
      head: [76, 18],
      neck: [74, 30],
      hip: [70, 56],
      arms: [[[74, 32], [90, 34], [102, 28]], [[74, 32], [60, 44], [54, 54]]],
      legs: [[[70, 56], [90, 68], [94, 86]], [[70, 56], [52, 70], [42, 86]]],
      highlight: "legs",
      arrow: [[82, 24], [98, 24]],
    },
  },
  "golden-rooster": {
    prop: "none",
    start: {
      head: [68, 16],
      neck: [68, 28],
      hip: [68, 54],
      arms: [[[68, 32], [58, 44], [56, 54]], [[68, 32], [78, 44], [80, 54]]],
      legs: [[[68, 54], [62, 70], [62, 86]], [[68, 54], [74, 70], [74, 86]]],
    },
    end: {
      head: [68, 16],
      neck: [68, 28],
      hip: [68, 54],
      arms: [[[68, 32], [82, 22], [80, 10]], [[68, 32], [56, 44], [52, 54]]],
      legs: [[[68, 54], [86, 50], [86, 70]], [[68, 54], [64, 70], [64, 86]]],
      highlight: "core",
      arrow: [[92, 68], [92, 50]],
    },
  },
  "tai-chi-willow": {
    prop: "chair",
    start: {
      head: [66, 18],
      neck: [66, 30],
      hip: [66, 60],
      arms: [[[66, 34], [76, 48], [84, 58]]],
      legs: [[[66, 60], [88, 62], [88, 84]]],
      highlight: "breath",
    },
    end: {
      head: [84, 34],
      neck: [76, 40],
      hip: [66, 60],
      arms: [[[76, 40], [86, 54], [92, 64]]],
      legs: [[[66, 60], [88, 62], [88, 84]]],
      highlight: "core",
      arrow: [[74, 24], [88, 32]],
    },
  },
  "dragon-twist": {
    prop: "chair",
    start: {
      head: [66, 18],
      neck: [66, 30],
      hip: [66, 60],
      arms: [[[66, 34], [76, 42], [66, 42]]],
      legs: [[[66, 60], [88, 62], [88, 84]]],
    },
    end: {
      head: [70, 20],
      neck: [70, 32],
      hip: [66, 60],
      arms: [[[70, 34], [84, 38], [76, 42]], [[70, 34], [58, 40], [66, 42]]],
      legs: [[[66, 60], [86, 46], [90, 68]], [[66, 60], [88, 62], [88, 84]]],
      highlight: "obliques",
      arrow: [[94, 62], [94, 48]],
    },
  },
  "horse-stance-breath": {
    prop: "none",
    start: {
      head: [68, 16],
      neck: [68, 28],
      hip: [68, 54],
      arms: [[[68, 32], [54, 44], [62, 50]], [[68, 32], [82, 44], [74, 50]]],
      legs: [[[68, 54], [54, 70], [50, 86]], [[68, 54], [82, 70], [86, 86]]],
    },
    end: {
      head: [68, 26],
      neck: [68, 38],
      hip: [68, 62],
      arms: [[[68, 40], [52, 46], [62, 48]], [[68, 40], [84, 46], [74, 48]]],
      legs: [[[68, 62], [48, 68], [44, 86]], [[68, 62], [88, 68], [92, 86]]],
      highlight: "legs",
      arrow: [[68, 18], [68, 28]],
    },
  },
  "pushing-waves": {
    prop: "none",
    start: {
      head: [60, 18],
      neck: [60, 30],
      hip: [60, 56],
      arms: [[[60, 34], [64, 44], [72, 38]]],
      legs: [[[60, 56], [48, 70], [44, 86]], [[60, 56], [78, 70], [84, 86]]],
    },
    end: {
      head: [74, 18],
      neck: [74, 30],
      hip: [74, 56],
      arms: [[[74, 34], [90, 34], [104, 34]]],
      legs: [[[74, 56], [88, 68], [90, 86]], [[74, 56], [56, 70], [44, 86]]],
      highlight: "core",
      arrow: [[76, 26], [96, 26]],
    },
  },
  stretch: {
    prop: "floor",
    start: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [60, 78], [74, 78]]],
      legs: [[[74, 76], [96, 52], [110, 78]]],
    },
    end: {
      head: [28, 70],
      neck: [40, 74],
      hip: [74, 76],
      arms: [[[44, 74], [62, 62], [74, 52]]],
      legs: [[[74, 76], [74, 52], [90, 62]]],
      highlight: "glutes",
      arrow: [[98, 56], [80, 52]],
    },
  },
};

const SCALE_X = 1.04;
const SCALE_Y = 1.08;
const PAD_X = 2;
const PAD_Y = 18;

function px(ox: number, x: number): number {
  return ox + PAD_X + x * SCALE_X;
}

function py(y: number): number {
  return PAD_Y + y * SCALE_Y;
}

function renderProp(prop: PropType, ox: number) {
  if (prop === "floor") {
    return (
      <rect
        x={ox + 8}
        y={py(80)}
        width={128}
        height={7}
        rx={3.5}
        fill="#1e293b"
        stroke="#334155"
        strokeWidth="1.2"
      />
    );
  }
  if (prop === "chair") {
    return (
      <g>
        {/* Chair backrest & legs */}
        <line
          x1={px(ox, 52)}
          y1={py(32)}
          x2={px(ox, 52)}
          y2={py(86)}
          stroke="#475569"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <line
          x1={px(ox, 82)}
          y1={py(64)}
          x2={px(ox, 82)}
          y2={py(86)}
          stroke="#475569"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        {/* Seat cushion */}
        <rect
          x={px(ox, 50)}
          y={py(61)}
          width={36}
          height={6}
          rx={3}
          fill="#334155"
          stroke="#475569"
          strokeWidth="1.2"
        />
        {/* Floor line */}
        <line
          x1={ox + 10}
          y1={py(87)}
          x2={ox + 134}
          y2={py(87)}
          stroke="#334155"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (prop === "wall") {
    return (
      <g>
        <rect
          x={px(ox, 105)}
          y={py(4)}
          width={10}
          height={86}
          rx={2}
          fill="#1e293b"
          stroke="#475569"
          strokeWidth="1.5"
        />
        <line
          x1={ox + 12}
          y1={py(88)}
          x2={px(ox, 115)}
          y2={py(88)}
          stroke="#334155"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    );
  }
  return (
    <line
      x1={ox + 18}
      y1={py(88)}
      x2={ox + 126}
      y2={py(88)}
      stroke="#334155"
      strokeWidth="2"
      strokeLinecap="round"
    />
  );
}

function renderHighlight(pose: Pose, ox: number) {
  const h = pose.highlight;
  if (!h) return null;

  const nx = px(ox, pose.neck[0]);
  const ny = py(pose.neck[1]);
  const hx = px(ox, pose.hip[0]);
  const hy = py(pose.hip[1]);
  const midX = (nx + hx) / 2;
  const midY = (ny + hy) / 2;
  const angleDeg = (Math.atan2(hy - ny, hx - nx) * 180) / Math.PI;

  if (h === "core") {
    return (
      <ellipse
        cx={midX}
        cy={midY}
        rx={14}
        ry={8.5}
        transform={`rotate(${angleDeg} ${midX} ${midY})`}
        fill="#10b981"
        fillOpacity={0.35}
        stroke="#34d399"
        strokeWidth="1.8"
      />
    );
  }
  if (h === "obliques") {
    return (
      <ellipse
        cx={midX}
        cy={midY}
        rx={15}
        ry={9.5}
        transform={`rotate(${angleDeg} ${midX} ${midY})`}
        fill="#f59e0b"
        fillOpacity={0.3}
        stroke="#fbbf24"
        strokeWidth="1.8"
      />
    );
  }
  if (h === "breath") {
    return (
      <g fill="none" stroke="#38bdf8" strokeWidth="1.8" strokeOpacity={0.8}>
        <circle cx={midX} cy={midY} r={8.5} fill="#38bdf8" fillOpacity={0.14} />
        <circle cx={midX} cy={midY} r={14} strokeDasharray="3.5 3" />
      </g>
    );
  }
  if (h === "glutes") {
    return (
      <circle
        cx={hx}
        cy={hy}
        r={11}
        fill="#10b981"
        fillOpacity={0.35}
        stroke="#34d399"
        strokeWidth="1.8"
      />
    );
  }
  if (h === "shoulders") {
    return (
      <circle
        cx={nx}
        cy={ny + 2}
        r={11}
        fill="#f59e0b"
        fillOpacity={0.3}
        stroke="#fbbf24"
        strokeWidth="1.8"
      />
    );
  }

  const firstLeg = pose.legs[0];
  const lx1 = px(ox, firstLeg[0][0]);
  const ly1 = py(firstLeg[0][1]);
  const lx2 = px(ox, firstLeg[1][0]);
  const ly2 = py(firstLeg[1][1]);
  const legMidX = (lx1 + lx2) / 2;
  const legMidY = (ly1 + ly2) / 2;
  const legAngle = (Math.atan2(ly2 - ly1, lx2 - lx1) * 180) / Math.PI;
  return (
    <ellipse
      cx={legMidX}
      cy={legMidY}
      rx={12}
      ry={7.5}
      transform={`rotate(${legAngle} ${legMidX} ${legMidY})`}
      fill="#10b981"
      fillOpacity={0.35}
      stroke="#34d399"
      strokeWidth="1.8"
    />
  );
}

function renderPose(pose: Pose, ox: number) {
  const headX = px(ox, pose.head[0]);
  const headY = py(pose.head[1]);
  const neckX = px(ox, pose.neck[0]);
  const neckY = py(pose.neck[1]);
  const hipX = px(ox, pose.hip[0]);
  const hipY = py(pose.hip[1]);

  // Subtle facing dot so orientation (supine vs prone vs upright) is unmistakable
  const dx = headX - neckX;
  const dy = headY - neckY;
  const faceX = Math.abs(dy) < 4 ? headX + (dx < 0 ? 1 : -1) * 2.5 : headX;
  const faceY = Math.abs(dy) < 4 ? headY - 3.2 : headY - 1.5;

  return (
    <g>
      {renderHighlight(pose, ox)}

      {/* Background arm & leg first so foreground limbs read clearly */}
      {pose.legs.slice(1).map((leg, i) => (
        <polyline
          key={`leg-bg-${i}`}
          points={leg.map(([x, y]) => `${px(ox, x)},${py(y)}`).join(" ")}
          fill="none"
          stroke="#64748b"
          strokeWidth="5.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {pose.arms.slice(1).map((arm, i) => (
        <polyline
          key={`arm-bg-${i}`}
          points={arm.map(([x, y]) => `${px(ox, x)},${py(y)}`).join(" ")}
          fill="none"
          stroke="#64748b"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {/* Torso capsule */}
      <line
        x1={neckX}
        y1={neckY}
        x2={hipX}
        y2={hipY}
        stroke="#e2e8f0"
        strokeWidth="10.5"
        strokeLinecap="round"
      />

      {/* Foreground leg */}
      {pose.legs.slice(0, 1).map((leg, i) => (
        <polyline
          key={`leg-fg-${i}`}
          points={leg.map(([x, y]) => `${px(ox, x)},${py(y)}`).join(" ")}
          fill="none"
          stroke="#f8fafc"
          strokeWidth="6.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {/* Foreground arm */}
      {pose.arms.slice(0, 1).map((arm, i) => (
        <polyline
          key={`arm-fg-${i}`}
          points={arm.map(([x, y]) => `${px(ox, x)},${py(y)}`).join(" ")}
          fill="none"
          stroke="#f1f5f9"
          strokeWidth="5.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {/* Subtle joint accents */}
      <circle cx={neckX} cy={neckY} r="2.8" fill="#94a3b8" />
      <circle cx={hipX} cy={hipY} r="3.2" fill="#94a3b8" />

      {/* Head */}
      <circle cx={headX} cy={headY} r="8.2" fill="#f8fafc" />
      <circle cx={faceX} cy={faceY} r="1.5" fill="#0f172a" fillOpacity="0.45" />

      {/* Bold motion arrow */}
      {pose.arrow && (
        <line
          x1={px(ox, pose.arrow[0][0])}
          y1={py(pose.arrow[0][1])}
          x2={px(ox, pose.arrow[1][0])}
          y2={py(pose.arrow[1][1])}
          stroke="#fbbf24"
          strokeWidth="2.6"
          strokeDasharray="4 2.5"
          markerEnd="url(#bc-arrow)"
        />
      )}
    </g>
  );
}

export const DIAGRAM_IDS = Object.keys(POSES);

export function ExerciseDiagram({ exercise, lang }: { exercise: Exercise; lang: Lang }) {
  const visual = POSES[exercise.id] ?? POSES["pull-in"];
  const muscles = exercise.muscles[lang];

  return (
    <div className="flex flex-col gap-2">
      <div className="rounded-xl bg-slate-900/75 border border-slate-700/60 p-1.5">
        <svg
          viewBox="0 0 320 138"
          className="w-full h-auto max-h-44 sm:max-h-48"
          role="img"
          aria-label={exercise.name}
        >
          <defs>
            <marker
              id="bc-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="5"
              refY="4"
              orient="auto"
            >
              <path d="M0,0.5 L7,4 L0,7.5 Z" fill="#fbbf24" />
            </marker>
          </defs>

          {/* Left frame: Start */}
          <rect x="2" y="4" width="144" height="128" rx="12" fill="#0f172a" fillOpacity="0.7" />
          <text x="12" y="18" fontSize="9.5" fontWeight="700" letterSpacing="0.6" fill="#94a3b8">
            {lang === "fr" ? "1 · DÉPART" : "1 · START"}
          </text>
          {renderProp(visual.prop, 2)}
          {renderPose(visual.start, 2)}

          {/* Center transition chevron */}
          <text x="160" y="72" textAnchor="middle" fontSize="16" fontWeight="800" fill="#34d399">
            →
          </text>

          {/* Right frame: Action */}
          <rect x="174" y="4" width="144" height="128" rx="12" fill="#0f172a" fillOpacity="0.7" />
          <text x="184" y="18" fontSize="9.5" fontWeight="700" letterSpacing="0.6" fill="#34d399">
            2 · ACTION
          </text>
          {renderProp(visual.prop, 174)}
          {renderPose(visual.end, 174)}
        </svg>
      </div>

      <div className="flex items-center flex-wrap gap-1.5">
        <span className="text-xs font-semibold text-slate-400">
          {lang === "fr" ? "Muscles :" : "Active:"}
        </span>
        {muscles.map((m) => (
          <span
            key={m}
            className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium"
          >
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}
