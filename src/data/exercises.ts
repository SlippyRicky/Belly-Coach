export type Lang = "en" | "fr";

export type Exercise = {
  id: string;
  name: string;
  mode: "hold" | "reps";
  sets: number;
  holdSeconds?: number;
  reps?: number;
  restSeconds: number;
  steps: string[];
  tip: string;
  muscles: { en: string[]; fr: string[] };
  /** True when one set covers both sides and position must change halfway. */
  switchSide?: boolean;
  /** True when sets alternate right (odd) and left (even) sides. */
  alternateSides?: boolean;
};

export const EXERCISES: Record<string, Exercise> = {
  "pull-in": {
    id: "pull-in",
    name: "Lying-down stomach pull-in",
    mode: "hold",
    sets: 10,
    holdSeconds: 5,
    restSeconds: 10,
    muscles: {
      en: ["Deep abs (transverse)", "Diaphragm"],
      fr: ["Transverse profond", "Diaphragme"],
    },
    steps: [
      "Lie on your back, knees bent, feet flat on the floor.",
      "During each rest, take one full, slow breath: about 4 seconds in through the nose, 6 seconds out through the mouth.",
      "As you finish breathing out, gently pull your belly button toward your spine, like tightening a belt one notch, and hold.",
      "Release, and take your next full breath during the rest timer.",
    ],
    tip: "Breathe first, hold second. The rest timer gives you exactly one full breath between holds.",
  },
  "tai-chi-centering": {
    id: "tai-chi-centering",
    name: "Tai Chi Dan Tian breathing",
    mode: "hold",
    sets: 6,
    holdSeconds: 15,
    restSeconds: 10,
    muscles: {
      en: ["Diaphragm", "Deep core", "Posture"],
      fr: ["Diaphragme", "Centre profond", "Posture"],
    },
    steps: [
      "Sit tall near the front edge of a sturdy chair (or stand with knees softly unlocked), feet flat and shoulder-width apart.",
      "Rest both palms lightly below your belly button (the Dan Tian).",
      "Breathe in slowly through the nose for 4 to 5 seconds, letting the lower belly gently expand under your hands.",
      "Breathe out smoothly for 7 to 8 seconds, softly drawing the navel inward and relaxing your shoulders.",
    ],
    tip: "A calm opening ritual: lowering stress hormones helps reduce deep visceral belly fat.",
  },
  "dead-bug": {
    id: "dead-bug",
    name: "Dead bug",
    mode: "reps",
    sets: 2,
    reps: 9,
    restSeconds: 30,
    muscles: {
      en: ["Deep abs", "Lower abs", "Hip flexors"],
      fr: ["Abdos profonds", "Bas du ventre", "Fléchisseurs de hanche"],
    },
    steps: [
      "Lie on your back. Lift both legs: knees directly above hips, lower legs parallel to the floor at right angles.",
      "Point your arms straight up at the ceiling.",
      "Press your lower back gently down toward the floor, no gap under it.",
      "Slowly lower your right heel toward the floor while lowering your left arm backward over your head. Stop before your back lifts.",
      "Come back, then switch: left heel, right arm. That is one pair. Keep going slowly until the timer ends.",
    ],
    tip: "Go slowly. Slow is the whole point.",
  },
  "knee-plank": {
    id: "knee-plank",
    name: "Knee plank",
    mode: "hold",
    sets: 4,
    holdSeconds: 15,
    restSeconds: 30,
    muscles: {
      en: ["Abs", "Deep core", "Shoulders"],
      fr: ["Sangle abdominale", "Gainage profond", "Épaules"],
    },
    steps: [
      "On your hands and knees, lower onto your forearms, elbows under your shoulders.",
      "Step one foot back, then the other, so your knees rest on the floor.",
      "Body is a straight line from head to knees.",
      "Tighten your stomach as if bracing for a light push. Keep breathing.",
    ],
    tip: "When 30 seconds feels easy, you can lift the knees and hold on toes.",
  },
  "side-plank": {
    id: "side-plank",
    name: "Side plank on knees",
    mode: "hold",
    sets: 4,
    holdSeconds: 10,
    restSeconds: 20,
    alternateSides: true,
    muscles: {
      en: ["Obliques (waist)", "Glutes", "Shoulders"],
      fr: ["Obliques (taille)", "Fessiers", "Épaules"],
    },
    steps: [
      "Lie on your right side, knees bent, one on top of the other.",
      "Prop yourself up on your right forearm, elbow under the shoulder.",
      "Lift your hips so your body is a straight line from head to knees.",
      "Hold, lower down, rest. Alternate sides with each set: odd sets on the right, even sets on the left.",
    ],
    tip: "The timer runs on its own; just switch sides at each rest.",
  },
  "bird-dog": {
    id: "bird-dog",
    name: "Bird dog",
    mode: "reps",
    sets: 2,
    reps: 8,
    restSeconds: 30,
    muscles: {
      en: ["Core stabilizers", "Lower back", "Glutes"],
      fr: ["Gainage profond", "Lombaires", "Fessiers"],
    },
    steps: [
      "On your hands and knees, hands under shoulders, knees under hips.",
      "Look at the floor so your neck stays long.",
      "Slowly stretch your right arm forward and your left leg backward, both level with your body.",
      "Imagine balancing a cup of tea on your lower back: do not let it tip.",
      "Hold 3 seconds, come back, switch sides. Keep alternating slowly until the timer ends.",
    ],
    tip: "Slow and steady beats fast and wobbly.",
  },
  "pelvic-tilt": {
    id: "pelvic-tilt",
    name: "Pelvic tilt",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 15,
    muscles: {
      en: ["Lower abs", "Pelvic floor"],
      fr: ["Bas du ventre", "Plancher pelvien"],
    },
    steps: [
      "Lie on your back, knees bent, feet flat.",
      "Without using your hands, gently flatten your lower back against the floor by tilting the top of your pelvis backward.",
      "Your tailbone lifts a centimeter, your lower back presses down.",
      "Hold 5 seconds, release. Keep repeating slowly until the timer ends.",
    ],
    tip: "Small and subtle. A gentle squeeze low in the stomach, not a sit-up.",
  },
  bridge: {
    id: "bridge",
    name: "Bridge",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 30,
    muscles: {
      en: ["Glutes", "Hamstrings", "Core"],
      fr: ["Fessiers", "Ischio-jambiers", "Gainage"],
    },
    steps: [
      "Lie on your back, knees bent, feet flat, arms alongside your body.",
      "Squeeze your buttocks and lift your hips until your body is a straight line from shoulders to knees.",
      "Hold 3 seconds at the top, then lower slowly. Keep repeating until the timer ends.",
    ],
    tip: "Push the floor away with your feet, not with your hands.",
  },
  "chair-squat": {
    id: "chair-squat",
    name: "Chair squat",
    mode: "reps",
    sets: 2,
    reps: 10,
    restSeconds: 40,
    muscles: {
      en: ["Quads", "Glutes", "Core"],
      fr: ["Quadriceps", "Fessiers", "Gainage"],
    },
    steps: [
      "Stand in front of a sturdy chair, feet hip-width apart.",
      "Slowly sit down as if the chair were slightly farther away, counting 3 seconds down.",
      "Without using your hands, stand back up, counting 2 seconds up. Keep repeating until the timer ends.",
    ],
    tip: "Too hard? Scoot to the chair's front edge first, or use the armrests for a light touch only.",
  },
  "wall-pushup": {
    id: "wall-pushup",
    name: "Wall push-up",
    mode: "reps",
    sets: 2,
    reps: 10,
    restSeconds: 25,
    muscles: {
      en: ["Chest", "Arms", "Core"],
      fr: ["Pectoraux", "Bras", "Gainage"],
    },
    steps: [
      "Stand facing a wall, arm's length away, hands on the wall at shoulder height.",
      "Bend your elbows to bring your chest toward the wall, keeping the body straight.",
      "Push back. Keep repeating until the timer ends.",
    ],
    tip: "The closer your feet are to the wall, the easier.",
  },
  "calf-raise": {
    id: "calf-raise",
    name: "Standing calf raise",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 25,
    muscles: {
      en: ["Calves", "Ankle stability"],
      fr: ["Mollets", "Chevilles"],
    },
    steps: [
      "Stand behind a chair, hands on its back for balance.",
      "Rise onto the balls of your feet, hold 2 seconds, lower slowly. Keep repeating until the timer ends.",
    ],
    tip: "This one keeps your walks comfortable.",
  },
  "wall-angel": {
    id: "wall-angel",
    name: "Wall angel",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 20,
    muscles: {
      en: ["Upper back", "Shoulders", "Posture"],
      fr: ["Haut du dos", "Épaules", "Posture"],
    },
    steps: [
      "Stand with your back flat against a wall, feet a small step forward.",
      "Place the backs of your arms against the wall with elbows bent at 90 degrees (like American football goalposts).",
      "Slowly slide your arms up the wall as far as they go without leaving it, then back down.",
    ],
    tip: "Posture gold: it opens the chest and puts the shoulders back where they belong.",
  },
  "belly-breath": {
    id: "belly-breath",
    name: "Belly breathing",
    mode: "hold",
    sets: 6,
    holdSeconds: 15,
    restSeconds: 15,
    muscles: {
      en: ["Diaphragm", "Deep core"],
      fr: ["Diaphragme", "Centre profond"],
    },
    steps: [
      "Lie on your back, knees bent, one hand on your belly.",
      "Breathe slowly in through the nose so the hand on the belly rises, without lifting the chest.",
      "Breathe out slowly through the mouth, longer than the breath in, and feel the belly fall.",
      "The timer runs one full breathing cycle: simply keep going slowly.",
    ],
    tip: "This trains the diaphragm, the roof of your deep core, and calms the whole system.",
  },
  "glute-squeeze": {
    id: "glute-squeeze",
    name: "Lying buttock squeeze",
    mode: "hold",
    sets: 6,
    holdSeconds: 10,
    restSeconds: 10,
    muscles: {
      en: ["Glutes", "Pelvic stability"],
      fr: ["Fessiers", "Stabilité du bassin"],
    },
    steps: [
      "Lie on your back, knees bent, feet flat, arms alongside your body.",
      "Squeeze your buttocks firmly and hold, without lifting the hips or holding your breath.",
      "Release on the rest timer, then squeeze again.",
    ],
    tip: "Strong buttocks tilt your pelvis neutral, which by itself flattens the belly's forward spill.",
  },
  "standing-side-reach": {
    id: "standing-side-reach",
    name: "Standing side reach",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 20,
    muscles: {
      en: ["Obliques (waist)", "Ribs & spine"],
      fr: ["Obliques (taille)", "Flancs & colonne"],
    },
    steps: [
      "Stand tall, feet hip-width, one arm stretched overhead, the other hand on your hip.",
      "Gently bend sideways, reaching over your head with the raised arm, feeling a stretch along your side.",
      "Come back to center, switch arms, and bend the other way.",
    ],
    tip: "It stretches the muscles that run from hip to ribs, the waistband of your body.",
  },
  "plank-shoulder-taps": {
    id: "plank-shoulder-taps",
    name: "Plank shoulder taps",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 25,
    muscles: {
      en: ["Abs", "Obliques", "Shoulders"],
      fr: ["Abdos", "Obliques", "Épaules"],
    },
    steps: [
      "Get into the knee plank: on forearms is fine, or hands if that is easier to balance.",
      "Keeping the hips as still as possible, lift one hand and tap the opposite shoulder.",
      "Put it down, then tap with the other hand. Slowly, in alternation.",
    ],
    tip: "The game is: hips frozen. If they swing, go slower.",
  },
  "seated-knee-lift": {
    id: "seated-knee-lift",
    name: "Seated knee lift",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 20,
    muscles: {
      en: ["Lower abs", "Hip flexors"],
      fr: ["Bas du ventre", "Fléchisseurs de hanche"],
    },
    steps: [
      "Sit tall on a sturdy chair, feet flat, hands holding the seat sides lightly.",
      "Keeping the body upright, lift one knee a few centimeters off the seat, lower slowly.",
      "Then the other knee. Keep alternating gently.",
    ],
    tip: "Astoundingly hard for the lower stomach, and your back stays fully supported.",
  },
  "foot-lifts": {
    id: "foot-lifts",
    name: "Small foot lifts",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 25,
    muscles: {
      en: ["Lower abs", "Deep core"],
      fr: ["Bas du ventre", "Transverse"],
    },
    steps: [
      "Lie on your back, knees above hips, lower legs parallel to the floor.",
      "Lower BOTH feet a few centimeters toward the floor together, keeping the lower back pressed down.",
      "Bring them back up. That is one. Go slowly and stop lower at first.",
    ],
    tip: "The little brother of toe taps, working both sides at once. Small movements only.",
  },
  "good-morning": {
    id: "good-morning",
    name: "Standing hip hinge",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 25,
    muscles: {
      en: ["Glutes", "Hamstrings", "Lower back"],
      fr: ["Fessiers", "Ischio-jambiers", "Lombaires"],
    },
    steps: [
      "Stand tall, feet hip-width, hands crossed over your chest (or one hand on a chair back for balance).",
      "Keeping the back straight, push your hips backward and tip your chest forward, like closing a car door with your hips.",
      "Stop at a comfortable angle, feel the stretch in the back of your thighs, then stand back up by squeezing the buttocks.",
    ],
    tip: "The most useful movement in daily life: picking things up without hurting your back.",
  },
  walk: {
    id: "walk",
    name: "Walk",
    mode: "hold",
    sets: 1,
    holdSeconds: 900,
    restSeconds: 0,
    muscles: {
      en: ["Cardio", "Visceral fat burn", "Legs"],
      fr: ["Cardio", "Graisse abdominale", "Jambes"],
    },
    steps: [
      "Walk at a speed where you can still talk but would not want to sing.",
      "You can split it into two shorter walks in the day.",
    ],
    tip: "On a bad day, even a slow 15-minute walk protects the habit.",
  },
  "toe-taps": {
    id: "toe-taps",
    name: "Toe taps",
    mode: "reps",
    sets: 3,
    reps: 10,
    restSeconds: 25,
    muscles: {
      en: ["Lower abs", "Deep core"],
      fr: ["Bas du ventre", "Transverse"],
    },
    steps: [
      "Lie on your back, both legs up: knees above hips, lower legs parallel to the floor.",
      "Arms alongside your body on the floor, lower back pressed gently down.",
      "Lower one foot to gently tap the floor, then bring it back up.",
      "Alternate feet, slowly, like a piano pedal. Keep the lower back down the whole time.",
    ],
    tip: "A cousin of the dead bug, but only the legs move.",
  },
  "heel-slides": {
    id: "heel-slides",
    name: "Heel slides",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 25,
    muscles: {
      en: ["Deep abs", "Pelvic control"],
      fr: ["Abdos profonds", "Contrôle du bassin"],
    },
    steps: [
      "Lie on your back, knees bent, feet flat, arms alongside your body.",
      "Slide one heel away along the floor until the leg is nearly straight, keeping the lower back pressed down.",
      "Slide it back, then do the other heel.",
    ],
    tip: "The floor carries the leg the whole time: core work with zero lifting.",
  },
  clamshell: {
    id: "clamshell",
    name: "Clamshell",
    alternateSides: true,
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 20,
    muscles: {
      en: ["Side glutes", "Hip stability"],
      fr: ["Moyen fessier", "Stabilité des hanches"],
    },
    steps: [
      "Lie on your right side, knees bent, one on top of the other, heels together.",
      "Keeping the feet touching, lift the top knee like a clam opening, without rolling the hips backward.",
      "Lower slowly. Alternate sides with each set: set 1 on the right, set 2 on the left.",
    ],
    tip: "Strengthens the hips, which steadies everything above them.",
  },
  "side-leg-lift": {
    id: "side-leg-lift",
    name: "Side-lying leg lift",
    alternateSides: true,
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 20,
    muscles: {
      en: ["Side glutes", "Obliques"],
      fr: ["Moyen fessier", "Obliques"],
    },
    steps: [
      "Lie on your right side, body in a straight line, bottom knee slightly bent for balance.",
      "Lift the top straight leg toward the ceiling, about 30 centimeters, without rolling the hips.",
      "Lower slowly. Alternate sides with each set: set 1 on the right, set 2 on the left.",
    ],
    tip: "Small height, big effect. Slow is what counts.",
  },
  "donkey-kick": {
    id: "donkey-kick",
    name: "Donkey kick",
    mode: "reps",
    sets: 2,
    reps: 10,
    restSeconds: 25,
    muscles: {
      en: ["Glutes", "Core stability"],
      fr: ["Fessiers", "Gainage"],
    },
    steps: [
      "On your hands and knees, hands under shoulders, knees under hips.",
      "Keeping the knee bent at 90 degrees, lift one foot toward the ceiling until the thigh is level with the body.",
      "Lower slowly without touching the floor, then switch legs.",
    ],
    tip: "The buttocks do the work, not the lower back. Small and controlled.",
  },
  "wall-sit": {
    id: "wall-sit",
    name: "Wall sit",
    mode: "hold",
    sets: 4,
    holdSeconds: 20,
    restSeconds: 35,
    muscles: {
      en: ["Quads", "Glutes", "Core"],
      fr: ["Quadriceps", "Fessiers", "Gainage"],
    },
    steps: [
      "Stand with your back flat against a wall, feet a step forward, hip-width apart.",
      "Slide down until your knees are comfortably bent, somewhere between standing and a full sit.",
      "The wall carries your back; your legs carry your weight. Breathe and hold.",
    ],
    tip: "Go only as deep as feels easy. The wall, not your hips, does the supporting.",
  },
  "standing-march": {
    id: "standing-march",
    name: "Standing march",
    mode: "reps",
    sets: 2,
    reps: 16,
    restSeconds: 20,
    muscles: {
      en: ["Lower abs", "Balance", "Hip flexors"],
      fr: ["Bas du ventre", "Équilibre", "Hanches"],
    },
    steps: [
      "Stand tall, hands lightly on the back of a chair for balance if needed.",
      "Lift one knee to hip height, lower it, then the other, like marching on the spot.",
      "Keep the stomach gently pulled in with each lift.",
    ],
    tip: "Balance and core in one, and it warms you up for a walk.",
  },
  "cat-cow": {
    id: "cat-cow",
    name: "Cat-cow stretch",
    mode: "reps",
    sets: 2,
    reps: 10,
    restSeconds: 15,
    muscles: {
      en: ["Spine mobility", "Abs", "Back"],
      fr: ["Souplesse du dos", "Abdos", "Colonne"],
    },
    steps: [
      "On your hands and knees, hands under shoulders, knees under hips.",
      "Breathe in and let your belly sag gently toward the floor while your head and tailbone lift a little (cow).",
      "Breathe out and round your back toward the ceiling while your head drops (cat).",
      "Move slowly, one full breath per movement.",
    ],
    tip: "One breath, one movement. The spine's favorite wake-up.",
  },
  "seated-twist": {
    id: "seated-twist",
    name: "Seated torso twist",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 20,
    muscles: {
      en: ["Obliques (waist)", "Spine rotation"],
      fr: ["Obliques (taille)", "Rotation du buste"],
    },
    steps: [
      "Sit tall on a sturdy chair, feet flat, arms crossed over your chest.",
      "Keeping the hips still and facing forward, slowly turn your upper body to the right, then back to center.",
      "Then to the left, and back. That is one pair.",
    ],
    tip: "Rotation for the golf swing, without any load on the back.",
  },
  // ---------- Tai Chi & Chair Tai Chi additions ----------
  "cloud-hands": {
    id: "cloud-hands",
    name: "Tai Chi cloud hands",
    mode: "reps",
    sets: 2,
    reps: 14,
    restSeconds: 20,
    muscles: {
      en: ["Obliques (waist)", "Shoulders", "Legs"],
      fr: ["Obliques (taille)", "Épaules", "Jambes"],
    },
    steps: [
      "Stand with feet wider than shoulder-width, knees softly bent (or sit tall on a chair).",
      "Hold your right hand at chest height, left hand near your belly, as if framing a ball.",
      "Slowly turn your waist to the right while the hands switch height smoothly, then turn smoothly to the left.",
      "Move from your waist, keeping your hips steady and breathing evenly.",
    ],
    tip: "In Tai Chi, the waist turns the arms, creating continuous gentle torque around your midsection.",
  },
  "part-wild-horse": {
    id: "part-wild-horse",
    name: "Parting the wild horse's mane",
    mode: "reps",
    sets: 2,
    reps: 14,
    restSeconds: 20,
    muscles: {
      en: ["Quads", "Obliques", "Balance"],
      fr: ["Cuisses", "Obliques", "Équilibre"],
    },
    steps: [
      "Stand with knees slightly bent, holding an imaginary ball in front of your stomach.",
      "Shift weight to your left foot, step your right foot gently forward at a 45-degree angle.",
      "As you shift forward, raise your right forearm smoothly in front of your chest and sweep your left hand down by your hip.",
      "Step back to center and repeat on the other side, flowing slowly.",
    ],
    tip: "Weight transfer plus upright spine builds functional leg strength and waist control.",
  },
  "golden-rooster": {
    id: "golden-rooster",
    name: "Golden rooster stands on one leg",
    mode: "hold",
    sets: 4,
    holdSeconds: 15,
    restSeconds: 15,
    alternateSides: true,
    muscles: {
      en: ["Deep core", "Balance", "Standing leg"],
      fr: ["Gainage profond", "Équilibre", "Jambe d'appui"],
    },
    steps: [
      "Stand tall near a wall or chair back for light fingertip safety if needed.",
      "Shift weight onto your left leg, draw your navel gently inward, and lift your right knee up to hip height.",
      "Raise your right hand smoothly above shoulder level while your left hand presses gently down by your hip.",
      "Hold steady and breathe; alternate legs each set.",
    ],
    tip: "Single-leg balance forces your deep core and hip stabilizers to fire continuously.",
  },
  "tai-chi-willow": {
    id: "tai-chi-willow",
    name: "Chair Tai Chi willow reach",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 20,
    muscles: {
      en: ["Abs", "Spine mobility", "Upper back"],
      fr: ["Abdominaux", "Mobilité dorsale", "Haut du dos"],
    },
    steps: [
      "Sit tall near the front of a sturdy chair, feet flat, hands resting on your thighs.",
      "Breathe in to lengthen your spine toward the ceiling.",
      "Breathe out, draw your belly button inward, and gently round your upper back forward while gliding your hands toward your knees.",
      "Breathe in as you stack your spine back up one vertebra at a time.",
    ],
    tip: "Smooth, controlled spinal articulation. Never yank or crunch your neck.",
  },
  "dragon-twist": {
    id: "dragon-twist",
    name: "Seated dragon twist and knee lift",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 20,
    muscles: {
      en: ["Obliques (waist)", "Lower abs", "Hip flexors"],
      fr: ["Obliques (taille)", "Bas du ventre", "Hanches"],
    },
    steps: [
      "Sit tall on an armless chair without leaning against the backrest, hands lightly behind your ears or crossed on your chest.",
      "Breathe out as you lift your right knee a few inches and gently turn your left shoulder toward it.",
      "Pause for one full second with your belly pulled in, lower smoothly, then alternate sides.",
    ],
    tip: "Cross-body rotation engages both the lower abs and side waist without floor strain.",
  },
  "horse-stance-breath": {
    id: "horse-stance-breath",
    name: "Tai Chi horse stance hold",
    mode: "hold",
    sets: 4,
    holdSeconds: 20,
    restSeconds: 25,
    muscles: {
      en: ["Quads", "Glutes", "Core bracing"],
      fr: ["Cuisses", "Fessiers", "Gainage debout"],
    },
    steps: [
      "Stand with feet wide, toes pointed slightly outward, back upright.",
      "Bend your knees smoothly to sink a few inches, keeping your weight centered between both heels.",
      "Hold your hands in front of your lower belly as if hugging a large tree, pulling the waist gently inward.",
      "Breathe slowly and steadily; stand up to shake out your legs on the rest timer.",
    ],
    tip: "Large leg muscles burn high energy while your upright torso works the deep core.",
  },
  "pushing-waves": {
    id: "pushing-waves",
    name: "Pushing the waves",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 20,
    muscles: {
      en: ["Core stability", "Legs", "Shoulders"],
      fr: ["Gainage debout", "Jambes", "Épaules"],
    },
    steps: [
      "Stand with one foot a comfortable step in front of the other, knees softly bent, palms at chest level facing forward.",
      "Breathe out and shift your weight onto your front leg while pressing both palms smoothly forward.",
      "Breathe in and rock your weight gently onto your back leg while drawing your hands back toward your ribs.",
      "Switch your front foot halfway through the set.",
    ],
    tip: "Keep your torso upright like a ship gliding on calm water. Do not lean forward from the waist.",
  },
  stretch: {
    id: "stretch",
    name: "Gentle stretch day",
    mode: "hold",
    sets: 1,
    holdSeconds: 600,
    restSeconds: 0,
    muscles: {
      en: ["Full body", "Lower back", "Hips"],
      fr: ["Corps entier", "Lombaires", "Hanches"],
    },
    steps: [
      "Lie on your back, hug both knees to your chest for 30 seconds.",
      "Then let both knees fall slowly to the right, then the left, 30 seconds each.",
      "Finish with the pelvic tilt, 10 slow repetitions.",
    ],
    tip: "Easy day. The goal is simply to keep the daily slot alive.",
  },
};

// ---------- Idiomatic French descriptions (kiné & sport) ----------

export const FR: Record<string, { name: string; tip: string; steps: string[] }> = {
  "pull-in": {
    name: "Rentré du ventre allongé (transverse)",
    tip: "Respirez d'abord, engagez ensuite. Le temps de repos correspond exactement à une respiration complète.",
    steps: [
      "Allongé sur le dos, genoux fléchis, pieds à plat au sol.",
      "Pendant chaque repos, prenez une respiration lente et ample : environ 4 secondes par le nez, 6 secondes par la bouche.",
      "En fin d'expiration, rentrez doucement le nombril vers la colonne, comme pour fermer un pantalon un peu juste, et maintenez.",
      "Relâchez, puis reprenez une respiration complète pendant le repos.",
    ],
  },
  "tai-chi-centering": {
    name: "Respiration abdominale du Dan Tian (Tai-chi)",
    tip: "Un rituel calme d'ouverture : apaiser le cortisol aide à cibler la graisse abdominale profonde.",
    steps: [
      "Assis bien droit au bord d'une chaise stable (ou debout, genoux souples), pieds à plat écartés largeur d'épaules.",
      "Posez les paumes sans appuyer juste sous le nombril (le Dan Tian).",
      "Inspirez lentement par le nez pendant 4 à 5 secondes en laissant le bas-ventre se gonfler doucement sous vos mains.",
      "Expirez longuement par la bouche pendant 7 à 8 secondes en rentrant le nombril et en relâchant les épaules.",
    ],
  },
  "dead-bug": {
    name: "Gainage sur le dos en alternance (Dead bug)",
    tip: "Tout en contrôle. La lenteur fait l'efficacité de l'exercice.",
    steps: [
      "Allongé sur le dos, jambes en chaise renversée : genoux à l'aplomb des hanches, tibias parallèles au sol.",
      "Bras tendus vers le plafond, bas du dos plaqué contre le tapis sans laisser de creux.",
      "Descendez lentement le talon droit vers le sol pendant que le bras gauche s'allonge derrière la tête. Arrêtez avant que le dos ne se cambre.",
      "Revenez au centre, puis alternez : talon gauche, bras droit. Continuez lentement jusqu'à la fin du minuteur.",
    ],
  },
  "knee-plank": {
    name: "Gainage ventral sur les genoux",
    tip: "Quand 30 secondes deviennent faciles, passez sur les pointes de pieds.",
    steps: [
      "À quatre pattes, posez les avant-bras au sol, coudes alignés sous les épaules.",
      "Reculez les genoux pour former une ligne droite de la tête aux genoux, sans laisser tomber le bassin.",
      "Contractez la sangle abdominale comme pour résister à une légère poussée, tout en respirant régulièrement.",
    ],
  },
  "side-plank": {
    name: "Gainage latéral sur les genoux",
    tip: "Le minuteur enchaîne automatiquement ; changez simplement de côté à chaque repos.",
    steps: [
      "Allongé sur le côté droit, genoux fléchis l'un sur l'autre.",
      "Prenez appui sur l'avant-bras droit, coude bien sous l'épaule.",
      "Décollez les hanches pour aligner tête, buste et genoux.",
      "Tenez, reposez, puis alternez : séries impaires à droite, séries paires à gauche.",
    ],
  },
  "bird-dog": {
    name: "Gainage quadrupédique croisé (Bird dog)",
    tip: "Mieux vaut lent et stable que rapide et déséquilibré.",
    steps: [
      "À quatre pattes, mains sous les épaules, genoux sous les hanches.",
      "Regardez le sol pour garder la nuque dans le prolongement de la colonne.",
      "Tendez lentement le bras droit devant et la jambe gauche derrière, à l'horizontale.",
      "Imaginez un verre posé sur le bas du dos : ne le faites pas basculer.",
      "Tenez 3 secondes, revenez, puis changez de côté en alternant jusqu'à la fin du minuteur.",
    ],
  },
  "pelvic-tilt": {
    name: "Rétroversion du bassin au sol",
    tip: "Un mouvement discret et précis : une douce contraction du bas-ventre, sans relever les épaules.",
    steps: [
      "Allongé sur le dos, genoux fléchis, pieds à plat.",
      "Sans pousser avec les mains, plaquez doucement les lombaires contre le sol en basculant le bassin vers l'arrière.",
      "Le coccyx se soulève à peine d'un centimètre tandis que le bas du dos s'efface au sol.",
      "Tenez 5 secondes, relâchez, puis répétez lentement jusqu'à la fin du minuteur.",
    ],
  },
  bridge: {
    name: "Pont fessier au sol",
    tip: "Poussez le sol avec les talons, pas avec la nuque ni les mains.",
    steps: [
      "Allongé sur le dos, genoux fléchis, pieds à plat largeur du bassin, bras le long du corps.",
      "Contractez les fessiers et montez le bassin jusqu'à former une ligne droite des épaules aux genoux.",
      "Tenez 3 secondes en haut, puis redescendez vertèbre après vertèbre. Répétez jusqu'à la fin du minuteur.",
    ],
  },
  "chair-squat": {
    name: "Flexion assis-debout à la chaise",
    tip: "Trop difficile ? Avancez-vous au bord de la chaise, ou effleurez les accoudoirs du bout des doigts.",
    steps: [
      "Debout devant une chaise stable, pieds écartés largeur des hanches.",
      "Descendez lentement en poussant les hanches vers l'arrière, en comptant 3 secondes jusqu'à effleurer l'assise.",
      "Redressez-vous sans l'aide des mains en comptant 2 secondes. Répétez jusqu'à la fin du minuteur.",
    ],
  },
  "wall-pushup": {
    name: "Pompes inclinées contre un mur",
    tip: "Plus vos pieds sont proches du mur, plus l'exercice est doux.",
    steps: [
      "Debout face à un mur, à bout de bras, mains à plat à hauteur d'épaules.",
      "Fléchissez les coudes pour rapprocher la poitrine du mur en gardant le corps bien gainé.",
      "Repoussez le mur jusqu'à tendre les bras sans bloquer les coudes. Répétez jusqu'à la fin du minuteur.",
    ],
  },
  "calf-raise": {
    name: "Montées sur pointes de pieds",
    tip: "Un essentiel pour garder une marche dynamique et des chevilles solides.",
    steps: [
      "Debout derrière une chaise, mains posées légèrement sur le dossier pour l'équilibre.",
      "Montez sur l'avant-pied, marquez une pause de 2 secondes en haut, puis redescendez lentement.",
    ],
  },
  "wall-angel": {
    name: "Glissé de bras au mur (posture)",
    tip: "Excellent pour ouvrir la cage thoracique et replacer les épaules en arrière.",
    steps: [
      "Dos bien à plat contre un mur, pieds légèrement avancés d'un petit pas.",
      "Placez l'arrière des bras contre le mur, coudes pliés à 90 degrés en position chandelier.",
      "Faites glisser lentement les bras vers le haut sans les décoller du mur, puis redescendez en position de départ.",
    ],
  },
  "belly-breath": {
    name: "Respiration abdominale au sol",
    tip: "Elle sollicite le diaphragme, le toit de votre caisson abdominal, et apaise le système nerveux.",
    steps: [
      "Allongé sur le dos, genoux fléchis, une main posée sur le ventre.",
      "Inspirez lentement par le nez pour soulever la main sur le ventre, sans hausser la poitrine.",
      "Expirez doucement par la bouche, plus longtemps que l'inspiration, en laissant le ventre redescendre.",
      "Le minuteur couvre un cycle complet : gardez simplement un rythme lent et fluide.",
    ],
  },
  "glute-squeeze": {
    name: "Contraction des fessiers allongé",
    tip: "Des fessiers toniques rééquilibrent le bassin, ce qui réduit naturellement le relâchement du ventre vers l'avant.",
    steps: [
      "Allongé sur le dos, genoux fléchis, pieds à plat, bras le long du corps.",
      "Serrez fermement les fessiers et maintenez sans décoller les hanches ni bloquer la respiration.",
      "Relâchez pendant le repos, puis reprenez.",
    ],
  },
  "standing-side-reach": {
    name: "Inclinaison latérale debout",
    tip: "Étire les muscles de la taille entre les côtes et les hanches.",
    steps: [
      "Debout bien droit, pieds largeur du bassin, un bras tendu vers le plafond, l'autre main sur la hanche.",
      "Inclinez doucement le buste sur le côté en allongeant le bras vers le haut pour sentir l'étirement du flanc.",
      "Revenez au centre, changez de bras, puis inclinez de l'autre côté.",
    ],
  },
  "plank-shoulder-taps": {
    name: "Gainage avec touches d'épaule",
    tip: "La règle d'or : garder le bassin parfaitement fixe. S'il oscille, ralentissez.",
    steps: [
      "En position de gainage sur les genoux, sur les avant-bras ou sur les mains selon votre aisance.",
      "Hanches bien stables, décollez une main pour venir toucher l'épaule opposée.",
      "Reposez la main, puis alternez lentement avec l'autre bras.",
    ],
  },
  "seated-knee-lift": {
    name: "Relevés de genou assis",
    tip: "Très efficace pour le bas-ventre tout en gardant le dos entièrement soutenu.",
    steps: [
      "Assis bien droit sur une chaise stable, pieds à plat, mains tenant légèrement les bords de l'assise.",
      "Sans pencher le buste en arrière, montez un genou de quelques centimètres puis reposez-le doucement.",
      "Alternez ensuite avec l'autre jambe.",
    ],
  },
  "foot-lifts": {
    name: "Abaissements contrôlés des deux pieds",
    tip: "Travaille le bas-ventre des deux côtés à la fois. Privilégiez une petite amplitude au début.",
    steps: [
      "Allongé sur le dos, jambes en chaise renversée (genoux au-dessus des hanches, tibias parallèles au sol).",
      "Descendez les DEUX pieds de quelques centimètres ensemble vers le sol, en gardant les lombaires plaquées.",
      "Remontez doucement en position de départ. Gardez le mouvement lent et maîtrisé.",
    ],
  },
  "good-morning": {
    name: "Charnière de hanche debout (dos droit)",
    tip: "Le geste clé du quotidien pour se pencher ou ramasser un objet sans solliciter les lombaires.",
    steps: [
      "Debout bien droit, pieds largeur du bassin, mains croisées sur la poitrine (ou une main sur le dossier d'une chaise).",
      "Dos parfaitement plat, poussez les fesses vers l'arrière en inclinant le buste vers l'avant, comme pour fermer une portière avec les hanches.",
      "Arrêtez dès que vous sentez l'étirement derrière les cuisses, puis redressez-vous en serrant les fessiers.",
    ],
  },
  walk: {
    name: "Marche active",
    tip: "Les jours de fatigue, même 15 minutes de marche tranquille entretiennent l'habitude.",
    steps: [
      "Marchez à une allure où vous pouvez parler normalement, mais sans pouvoir chanter.",
      "Vous pouvez fractionner en deux marches plus courtes dans la journée.",
    ],
  },
  "toe-taps": {
    name: "Touchers de pointe au sol",
    tip: "Un cousin du dead bug où seules les jambes travaillent.",
    steps: [
      "Allongé sur le dos, jambes en chaise renversée : genoux à l'aplomb des hanches, tibias parallèles au sol.",
      "Bras le long du corps, bas du dos doucement plaqué au tapis.",
      "Descendez un pied pour effleurer le sol de la pointe, puis remontez-le.",
      "Alternez lentement d'un pied à l'autre sans jamais laisser le bas du dos se creuser.",
    ],
  },
  "heel-slides": {
    name: "Glissés de talon au sol",
    tip: "Le sol porte la jambe : un travail profond du ventre sans aucune charge sur le dos.",
    steps: [
      "Allongé sur le dos, genoux fléchis, pieds à plat, bras le long du corps.",
      "Faites glisser un talon loin devant jusqu'à tendre presque la jambe, lombaires toujours plaquées au sol.",
      "Ramenez le pied, puis changez de jambe.",
    ],
  },
  clamshell: {
    name: "Ouverture de hanche sur le côté (Coquillage)",
    tip: "Renforce le moyen fessier, essentiel pour stabiliser le bassin et le dos.",
    steps: [
      "Allongé sur le côté droit, genoux fléchis l'un sur l'autre, talons joints.",
      "Pieds toujours en contact, ouvrez le genou du dessus vers le plafond sans laisser rouler les hanches en arrière.",
      "Redescendez lentement. Alternez les côtés à chaque série : série 1 à droite, série 2 à gauche.",
    ],
  },
  "side-leg-lift": {
    name: "Élévation latérale de jambe allongé",
    tip: "Une petite amplitude suffit. C'est la lenteur du mouvement qui fait travailler.",
    steps: [
      "Allongé sur le côté, corps bien aligné, genou du dessous légèrement fléchi pour l'équilibre.",
      "Levez la jambe du dessus, tendue, d'environ 30 centimètres sans basculer le bassin.",
      "Redescendez avec contrôle. Alternez les côtés à chaque série : série 1 à droite, série 2 à gauche.",
    ],
  },
  "donkey-kick": {
    name: "Extension de hanche à quatre pattes",
    tip: "Ce sont les fessiers qui poussent, pas le bas du dos. Gardez le mouvement court et maîtrisé.",
    steps: [
      "À quatre pattes, mains sous les épaules, genoux sous les hanches.",
      "Genou plié à 90 degrés, poussez un talon vers le plafond jusqu'à amener la cuisse dans l'axe du dos.",
      "Redescendez sans poser le genou au sol, puis changez de jambe.",
    ],
  },
  "wall-sit": {
    name: "Chaise contre le mur",
    tip: "Ne descendez que là où vos genoux sont à l'aise. Le mur soutient votre dos.",
    steps: [
      "Dos bien à plat contre un mur, pieds avancés d'un grand pas, écartés largeur des hanches.",
      "Glissez vers le bas jusqu'à une flexion confortable des genoux, entre debout et assis.",
      "Le mur porte votre dos, vos cuisses portent votre poids. Respirez calmement et maintenez.",
    ],
  },
  "standing-march": {
    name: "Marche sur place contrôlée",
    tip: "Équilibre et gainage debout réunis : idéal pour réveiller le corps.",
    steps: [
      "Debout bien droit, mains posées légèrement sur le dossier d'une chaise si besoin.",
      "Montez un genou à hauteur de hanche, reposez doucement, puis montez l'autre.",
      "Gardez le nombril légèrement rentré à chaque élévation.",
    ],
  },
  "cat-cow": {
    name: "Dos rond et dos creux (Chat-vache)",
    tip: "Un souffle, un mouvement : le meilleur réveil pour assouplir la colonne.",
    steps: [
      "À quatre pattes, mains sous les épaules, genoux sous les hanches.",
      "À l'inspiration, laissez le ventre s'assouplir doucement vers le sol en relevant légèrement la tête.",
      "À l'expiration, rentrez le ventre et arrondissez le dos vers le plafond en relâchant la nuque.",
      "Enchaînez lentement au rythme d'une respiration complète par mouvement.",
    ],
  },
  "seated-twist": {
    name: "Rotation du buste assis",
    tip: "Entretient la rotation du buste pour le swing de golf, sans contrainte sur les lombaires.",
    steps: [
      "Assis bien droit sur une chaise stable, pieds à plat, bras croisés sur la poitrine.",
      "Hanches immobiles face devant, tournez lentement les épaules à droite puis revenez au centre.",
      "Tournez ensuite à gauche et revenez. L'aller-retour compte pour une répétition.",
    ],
  },
  "cloud-hands": {
    name: "Mains comme des nuages (Tai-chi)",
    tip: "En Tai-chi, c'est la taille qui entraîne les bras : une rotation douce et continue du buste.",
    steps: [
      "Debout, pieds plus larges que les épaules et genoux souples (ou assis bien droit sur une chaise).",
      "Placez la main droite à hauteur de poitrine et la main gauche devant le ventre, comme autour d'un ballon.",
      "Pivotez lentement le buste à droite pendant que les mains inversent leur hauteur avec fluidité, puis revenez à gauche.",
      "Gardez les hanches stables et la respiration calme et régulière.",
    ],
  },
  "part-wild-horse": {
    name: "Séparer la crinière du cheval sauvage (Tai-chi)",
    tip: "Le transfert de poids avec le dos droit renforce les cuisses tout en mobilisant la taille.",
    steps: [
      "Debout, genoux légèrement fléchis, les mains devant le ventre comme si vous teniez un ballon.",
      "Transférez le poids sur le pied gauche et avancez doucement le pied droit en diagonale.",
      "En transférant le poids vers l'avant, montez l'avant-bras droit devant la poitrine et abaissez la main gauche près de la hanche.",
      "Revenez au centre puis alternez de l'autre côté avec lenteur.",
    ],
  },
  "golden-rooster": {
    name: "Le coq d'or sur une jambe (Tai-chi)",
    tip: "Tenir sur un pied oblige le gainage profond et les stabilisateurs de hanche à travailler en continu.",
    steps: [
      "Debout près d'un mur ou du dossier d'une chaise par sécurité.",
      "Transférez le poids sur la jambe gauche, rentrez doucement le ventre et montez le genou droit vers la hanche.",
      "Levez la main droite au-dessus de l'épaule pendant que la main gauche appuie doucement vers le bas près de la hanche.",
      "Maintenez l'équilibre en respirant calmement ; changez de jambe à chaque série.",
    ],
  },
  "tai-chi-willow": {
    name: "Le saule au vent assis (Tai-chi sur chaise)",
    tip: "Une mobilisation vertébrale fluide et contrôlée, ne tirez jamais sur la nuque.",
    steps: [
      "Assis bien droit au bord d'une chaise stable, pieds à plat, mains posées sur les cuisses.",
      "Inspirez en allongeant la colonne vers le plafond.",
      "Expirez, rentrez le nombril et enroulez doucement le haut du dos vers l'avant en faisant glisser les mains vers les genoux.",
      "Inspirez en déroulant lentement le dos vertèbre après vertèbre jusqu'à la verticale.",
    ],
  },
  "dragon-twist": {
    name: "Rotation du dragon assis avec levé de genou",
    tip: "La rotation croisée sollicite à la fois le bas-ventre et les obliques, sans appui au sol.",
    steps: [
      "Assis bien droit sans vous appuyer au dossier, mains croisées sur la poitrine ou près des tempes.",
      "À l'expiration, décollez le genou droit de quelques centimètres en tournant doucement l'épaule gauche vers lui.",
      "Marquez une pause d'une seconde ventre rentré, reposez avec contrôle, puis alternez de l'autre côté.",
    ],
  },
  "horse-stance-breath": {
    name: "Posture du cavalier (Ma Bu, Tai-chi)",
    tip: "Les grands muscles des cuisses dépensent beaucoup d'énergie pendant que le buste droit gaine le ventre.",
    steps: [
      "Debout, pieds largement écartés, pointes légèrement vers l'extérieur, dos bien vertical.",
      "Fléchissez doucement les genoux de quelques centimètres en répartissant le poids entre les deux talons.",
      "Placez les mains devant le bas-ventre comme pour entourer un gros tronc d'arbre, taille légèrement rentrée.",
      "Respirez lentement et régulièrement ; redressez-vous pendant le repos pour détendre les jambes.",
    ],
  },
  "pushing-waves": {
    name: "Pousser les vagues (Tai-chi)",
    tip: "Gardez le buste vertical comme un bateau sur une mer calme, sans vous pencher en avant.",
    steps: [
      "Debout, un pied avancé d'un pas confortable, genoux souples, paumes à hauteur de poitrine tournées vers l'avant.",
      "Expirez en transférant le poids sur la jambe avant tout en poussant doucement les deux paumes devant vous.",
      "Inspirez en revenant sur la jambe arrière et en ramenant les mains près des côtes.",
      "Changez de pied avant à la moitié de la série.",
    ],
  },
  stretch: {
    name: "Journée d'étirements doux",
    tip: "Une journée légère : l'essentiel est simplement de garder votre créneau quotidien actif.",
    steps: [
      "Allongé sur le dos, ramenez les deux genoux contre la poitrine pendant 30 secondes.",
      "Laissez ensuite descendre les deux genoux ensemble à droite puis à gauche, 30 secondes de chaque côté.",
      "Terminez par 10 rétroversions lentes du bassin au sol.",
    ],
  },
};

// ---------- 7 distinct stationary daily cores (habit stability + 2 quiet openers) ----------

const CORE_1 = ["pull-in", "dead-bug", "knee-plank", "side-plank", "pelvic-tilt"];
const CORE_2 = ["tai-chi-centering", "cloud-hands", "part-wild-horse", "golden-rooster", "wall-angel"];
const CORE_3 = ["pull-in", "bird-dog", "bridge", "chair-squat", "wall-pushup", "calf-raise"];
const CORE_4 = ["tai-chi-centering", "tai-chi-willow", "dragon-twist", "side-leg-lift", "clamshell"];
const CORE_5 = ["pull-in", "toe-taps", "plank-shoulder-taps", "foot-lifts", "cat-cow"];
const CORE_6 = ["tai-chi-centering", "horse-stance-breath", "pushing-waves", "good-morning", "standing-side-reach"];
const CORE_7 = ["pull-in", "glute-squeeze", "heel-slides", "standing-march", "seated-twist", "belly-breath"];

export type DayPlan = {
  label: string;
  labelFr: string;
  kind: "core1" | "core2" | "core3" | "core4" | "core5" | "core6" | "core7" | "walk" | "stretch" | "rest";
};
export type ActiveKind = DayPlan["kind"] | "mini";

export const WEEK: DayPlan[] = [
  { label: "Monday", labelFr: "Lundi", kind: "core1" },
  { label: "Tuesday", labelFr: "Mardi", kind: "core2" },
  { label: "Wednesday", labelFr: "Mercredi", kind: "core3" },
  { label: "Thursday", labelFr: "Jeudi", kind: "core4" },
  { label: "Friday", labelFr: "Vendredi", kind: "core5" },
  { label: "Saturday", labelFr: "Samedi", kind: "core6" },
  { label: "Sunday", labelFr: "Dimanche", kind: "core7" },
];

export const DAY_INDEX = [6, 0, 1, 2, 3, 4, 5]; // JS getDay -> our WEEK index (Mon first)

export function sessionExercises(kind: ActiveKind, _week?: number): Exercise[] {
  if (kind === "core1") return CORE_1.map((id) => EXERCISES[id]);
  if (kind === "core2") return CORE_2.map((id) => EXERCISES[id]);
  if (kind === "core3") return CORE_3.map((id) => EXERCISES[id]);
  if (kind === "core4") return CORE_4.map((id) => EXERCISES[id]);
  if (kind === "core5") return CORE_5.map((id) => EXERCISES[id]);
  if (kind === "core6") return CORE_6.map((id) => EXERCISES[id]);
  if (kind === "core7") return CORE_7.map((id) => EXERCISES[id]);
  if (kind === "walk") return [EXERCISES.walk];
  if (kind === "stretch") return [EXERCISES.stretch];
  if (kind === "mini") return [EXERCISES["pull-in"], EXERCISES["belly-breath"]];
  return [];
}

const FIXED_DURATION_IDS = new Set(["walk", "stretch"]);

// Progression across weeks 1-14: higher holds/reps + tighter rests so intensity rises while staying <= 20 min.
export function scaled(ex: Exercise, week: number): Exercise {
  if (week <= 1 || FIXED_DURATION_IDS.has(ex.id)) return ex;
  const w = week - 1; // 1..13

  let restSeconds = ex.restSeconds;
  if (
    ex.id !== "pull-in" &&
    ex.id !== "tai-chi-centering" &&
    ex.id !== "belly-breath" &&
    ex.restSeconds > 12
  ) {
    const trim = week >= 11 ? 10 : week >= 7 ? 7 : week >= 4 ? 4 : 0;
    restSeconds = Math.max(12, ex.restSeconds - trim);
  }

  if (ex.mode === "hold") {
    if (ex.id === "belly-breath") {
      return { ...ex, holdSeconds: Math.min(18, 15 + Math.floor(w / 4)) };
    }
    if (ex.id === "tai-chi-centering") {
      return { ...ex, holdSeconds: Math.min(18, 15 + Math.floor(w / 4)) };
    }
    if (ex.id === "pull-in") {
      return { ...ex, holdSeconds: Math.min(10, 5 + Math.floor((w + 1) / 3)), restSeconds };
    }
    if (ex.id === "knee-plank") {
      return { ...ex, holdSeconds: Math.min(40, 15 + Math.round((w * 25) / 13)), restSeconds };
    }
    if (ex.id === "side-plank") {
      return { ...ex, holdSeconds: Math.min(35, 10 + Math.round((w * 25) / 13)), restSeconds };
    }
    if (ex.id === "wall-sit") {
      return { ...ex, holdSeconds: Math.min(45, 20 + Math.round((w * 25) / 13)), restSeconds };
    }
    if (ex.id === "glute-squeeze") {
      return { ...ex, holdSeconds: Math.min(18, 10 + Math.round((w * 8) / 13)), restSeconds };
    }
    if (ex.id === "golden-rooster") {
      return { ...ex, holdSeconds: Math.min(30, 15 + Math.round((w * 15) / 13)), restSeconds };
    }
    if (ex.id === "horse-stance-breath") {
      return { ...ex, holdSeconds: Math.min(40, 20 + Math.round((w * 20) / 13)), restSeconds };
    }
    return { ...ex, restSeconds };
  }

  const extraReps = Math.round((w * 4) / 13);
  return {
    ...ex,
    reps: (ex.reps ?? 10) + extraReps,
    restSeconds,
  };
}

export function weekIntensityLabel(week: number, lang: Lang): string {
  if (week <= 2) return lang === "fr" ? "Fondation" : "Foundation";
  if (week <= 5) return lang === "fr" ? "Progression" : "Building";
  if (week <= 10) {
    return lang === "fr"
      ? "Intermédiaire · repos courts"
      : "Intermediate · shorter rests";
  }
  return lang === "fr"
    ? "Avancé · intensité max"
    : "Advanced · peak holds & pace";
}

export function fmtClock(sec: number): string {
  const safe = Math.max(0, Math.ceil(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// Estimated work duration for a repetition exercise (seconds per rep).
export function workSeconds(ex: Exercise): number {
  if (ex.mode === "hold") return ex.holdSeconds ?? 5;
  const per = ex.id === "dead-bug" || ex.id === "bird-dog" ? 8 : 5;
  return (ex.reps ?? 10) * per;
}

export function briefSeconds(idx: number): number {
  return idx === 0 ? 20 : 12;
}

export function getExerciseDurationSeconds(ex: Exercise, idx: number): number {
  const work = workSeconds(ex);
  const rests = Math.max(0, ex.sets - 1) * ex.restSeconds;
  return briefSeconds(idx) + ex.sets * work + rests;
}

export function estimateSessionSeconds(exercises: Exercise[]): number {
  return exercises.reduce((total, ex, idx) => total + getExerciseDurationSeconds(ex, idx), 0);
}

export function getLangText(ex: Exercise, lang: Lang): { name: string; tip: string; steps: string[] } {
  if (lang === "fr" && FR[ex.id]) {
    return FR[ex.id];
  }
  return { name: ex.name, tip: ex.tip, steps: ex.steps };
}
