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
    steps: [
      "Lie on your back, knees bent, feet flat on the floor.",
      "During each rest, take one full, slow breath: about 4 seconds in through the nose, 6 seconds out through the mouth.",
      "As you finish breathing out, gently pull your belly button toward your spine, like tightening a belt one notch, and hold.",
      "Release, and take your next full breath during the rest timer.",
    ],
    tip: "Breathe first, hold second. The rest timer gives you exactly one full breath between holds.",
  },
  "dead-bug": {
    id: "dead-bug",
    name: "Dead bug",
    mode: "reps",
    sets: 2,
    reps: 9,
    restSeconds: 30,
    steps: [
      "Lie on your back. Lift both legs: knees directly above hips, lower legs parallel to the floor (two L shapes).",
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
    steps: [
      "Lie on your back, knees bent, feet flat.",
      "Without using your hands, gently flatten your lower back against the floor by tilting the top of your pelvis backward.",
      "Your tailbone lifts a centimeter, your lower back presses down.",
      "Hold 5 seconds, release. Keep repeating slowly until the timer ends.",
    ],
    tip: "Small and subtle. A gentle squeeze low in the stomach, not a crunch.",
  },
  bridge: {
    id: "bridge",
    name: "Bridge",
    mode: "reps",
    sets: 2,
    reps: 12,
    restSeconds: 30,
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
    restSeconds: 45,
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
    restSeconds: 30,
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
    restSeconds: 30,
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
    steps: [
      "Stand with your back flat against a wall, feet a small step forward.",
      "Put the back of your arms against the wall: elbows bent at 90 degrees, like a goalpost.",
      "Slowly slide your arms up the wall as far as they go without leaving it, then back down to the goalpost.",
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
    sets: 8,
    holdSeconds: 10,
    restSeconds: 10,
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
    restSeconds: 30,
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
    restSeconds: 30,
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
    restSeconds: 30,
    steps: [
      "Stand tall, feet hip-width, hands crossed over your chest (or one hand on a chair back for balance).",
      "Keeping the back straight, push your hips backward and tip your chest forward, like closing a car door with your bottom.",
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
    restSeconds: 30,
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
    restSeconds: 30,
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
    restSeconds: 30,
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
    restSeconds: 40,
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
    reps: 12,
    restSeconds: 15,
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
    steps: [
      "Sit tall on a sturdy chair, feet flat, arms crossed over your chest.",
      "Keeping the hips still and facing forward, slowly turn your upper body to the right, then back to center.",
      "Then to the left, and back. That is one pair.",
    ],
    tip: "Rotation for the golf swing, without any load on the back.",
  },
  stretch: {
    id: "stretch",
    name: "Gentle stretch day",
    mode: "hold",
    sets: 1,
    holdSeconds: 600,
    restSeconds: 0,
    steps: [
      "Lie on your back, hug both knees to your chest for 30 seconds.",
      "Then let both knees fall slowly to the right, then the left, 30 seconds each.",
      "Finish with the pelvic tilt, 10 slow repetitions.",
    ],
    tip: "Easy day. The goal is simply to keep the daily slot alive.",
  },
};

// ---------- French descriptions (toggle EN/FR anytime) ----------

export const FR: Record<string, { name: string; tip: string; steps: string[] }> = {
  "pull-in": {
    name: "Renforcement du ventre, allongé",
    tip: "Respirez d'abord, tenez ensuite. Le repos dure exactement une respiration complète.",
    steps: [
      "Allongé sur le dos, genoux pliés, pieds à plat au sol.",
      "Pendant chaque repos, prenez une inspiration complète et lente : environ 4 secondes par le nez, 6 secondes par la bouche.",
      "En fin d'expiration, rentrez doucement le nombril vers la colonne, comme un ceinturon serré d'un cran, et maintenez.",
      "Relâchez, puis reprenez votre souffle complet pendant le repos.",
    ],
  },
  "dead-bug": {
    name: "L'« insecte mort » (dead bug)",
    tip: "Tout en douceur. La lenteur est l'essentiel.",
    steps: [
      "Allongé sur le dos, jambes levées : genoux au-dessus des hanches, tibias parallèles au sol.",
      "Bras tendus vers le plafond, bas du dos plaqué doucement contre le sol.",
      "Descendez lentement le talon droit vers le sol pendant que le bras gauche recule au-dessus de la tête. Arrêtez avant que le dos se creuse.",
      "Revenez, puis alternez : talon gauche, bras droit. Continuez lentement jusqu'à la fin du minuteur.",
    ],
  },
  "knee-plank": {
    name: "Planche sur les genoux",
    tip: "Quand 30 secondes deviennent faciles, décollez les genoux.",
    steps: [
      "À quatre pattes, posez les avant-bras au sol, coudes sous les épaules.",
      "Reculez un pied, puis l'autre, genoux au sol.",
      "Le corps forme une ligne droite de la tête aux genoux.",
      "Contractez le ventre comme pour encaisser une petite poussée. Continuez de respirer.",
    ],
  },
  "side-plank": {
    name: "Planche latérale sur genoux",
    tip: "Le minuteur tourne tout seul ; changez simplement de côté à chaque repos.",
    steps: [
      "Allongé sur le côté droit, genoux pliés, l'un sur l'autre.",
      "Redressez-vous sur l'avant-bras droit, coude sous l'épaule.",
      "Décollez les hanches : le corps forme une ligne droite de la tête aux genoux.",
      "Tenez, reposez, respirez. Alternez les côtés à chaque série : séries impaires à droite, paires à gauche.",
    ],
  },
  "bird-dog": {
    name: "L'« oiseau-chien » (bird dog)",
    tip: "Lent et stable bat rapide et bancal.",
    steps: [
      "À quatre pattes, mains sous les épaules, genoux sous les hanches.",
      "Regardez le sol pour garder la nuque longue.",
      "Tendez lentement le bras droit devant et la jambe gauche derrière, tous deux dans l'axe du corps.",
      "Imaginez une tasse posée sur le bas du dos : ne la renversez pas.",
      "Tenez 3 secondes, revenez, changez de côté. Alternez lentement jusqu'à la fin du minuteur.",
    ],
  },
  "pelvic-tilt": {
    name: "Bascule du bassin",
    tip: "Petit et subtil. Une douce contraction bas du ventre, pas un crunch.",
    steps: [
      "Allongé sur le dos, genoux pliés, pieds à plat.",
      "Sans les mains, plaquez doucement le bas du dos contre le sol en basculant le haut du bassin vers l'arrière.",
      "Le coccyx se soulève d'un centimètre, le bas du dos s'aplatit.",
      "Tenez 5 secondes, relâchez. Répétez lentement jusqu'à la fin du minuteur.",
    ],
  },
  bridge: {
    name: "Pont",
    tip: "Poussez le sol avec les pieds, pas avec les mains.",
    steps: [
      "Allongé sur le dos, genoux pliés, pieds à plat, bras le long du corps.",
      "Serrez les fessiers et soulevez le bassin jusqu'à l'alignement épaules-genoux.",
      "Tenez 3 secondes en haut, redescendez lentement. Répétez jusqu'à la fin du minuteur.",
    ],
  },
  "chair-squat": {
    name: "Squat à la chaise",
    tip: "Trop dur ? Avancez au bord de la chaise, ou touchez les accoudoirs sans vous appuyer.",
    steps: [
      "Debout devant une chaise solide, pieds largeur de hanches.",
      "Asseyez-vous lentement comme si la chaise était plus loin, en comptant 3 secondes pour descendre.",
      "Relevez-vous sans les mains, en comptant 2 secondes. Répétez jusqu'à la fin du minuteur.",
    ],
  },
  "wall-pushup": {
    name: "Pompes au mur",
    tip: "Plus les pieds sont près du mur, plus c'est facile.",
    steps: [
      "Debout face à un mur, à longueur de bras, mains posées à hauteur d'épaules.",
      "Pliez les coudes pour rapprocher la poitrine du mur, corps gainé.",
      "Repoussez. Répétez jusqu'à la fin du minuteur.",
    ],
  },
  "calf-raise": {
    name: "Élévations de mollets debout",
    tip: "Celle-ci garde vos marches confortables.",
    steps: [
      "Debout derrière une chaise, mains sur le dossier pour l'équilibre.",
      "Montez sur la pointe des pieds, tenez 2 secondes, redescendez lentement. Répétez jusqu'à la fin du minuteur.",
    ],
  },
  walk: {
    name: "Marche",
    tip: "Un mauvais jour, même une marche lente de 15 minutes protège l'habitude.",
    steps: [
      "Marchez à une vitesse où vous pouvez parler, mais sans chanter.",
      "Vous pouvez la couper en deux sorties plus courtes dans la journée.",
    ],
  },
  stretch: {
    name: "Journée d'étirements doux",
    tip: "Journée facile. L'objectif : garder le créneau quotidien vivant.",
    steps: [
      "Allongé sur le dos, serrez les deux genoux contre la poitrine pendant 30 secondes.",
      "Laissez tomber les deux genoux lentement à droite, puis à gauche, 30 secondes chacun.",
      "Terminez par la bascule du bassin, 10 répétitions lentes.",
    ],
  },
  "toe-taps": {
    name: "Taps des orteils",
    tip: "Un cousin du dead bug, mais seules les jambes bougent.",
    steps: [
      "Allongé sur le dos, jambes levées : genoux au-dessus des hanches, tibias parallèles au sol.",
      "Bras le long du corps, bas du dos plaqué contre le sol.",
      "Posez un pied au sol, comme pour tapoter, puis remontez-le.",
      "Alternez les pieds, lentement, comme une pédale de piano. Le bas du dos reste plaqué.",
    ],
  },
  "heel-slides": {
    name: "Glissements de talon",
    tip: "Le sol porte la jambe en permanence : du travail du centre sans aucun soulèvement.",
    steps: [
      "Allongé sur le dos, genoux pliés, pieds à plat, bras le long du corps.",
      "Faites glisser un talon loin devant, jusqu'à avoir la jambe presque tendue, bas du dos restant plaqué.",
      "Ramenez-le, puis passez à l'autre talon.",
    ],
  },
  clamshell: {
    name: "Coquillage (clamshell)",
    tip: "Renforce les hanches, qui stabilisent tout ce qui est au-dessus.",
    steps: [
      "Allongé sur le côté droit, genoux pliés, l'un sur l'autre, talons jointifs.",
      "Pieds restant en contact, levez le genou du dessus comme un coquillage qui s'ouvre, sans faire rouler le bassin en arrière.",
      "Redescendez lentement. Alternez les côtés à chaque série : série 1 à droite, série 2 à gauche.",
    ],
  },
  "side-leg-lift": {
    name: "Élévation latérale de jambe, allongé",
    tip: "Peu de hauteur, beaucoup d'effet. La lenteur fait tout.",
    steps: [
      "Allongé sur le côté, corps aligné, genou du dessous légèrement plié pour l'équilibre.",
      "Levez la jambe du dessus, tendue, d'environ 30 centimètres, sans faire rouler les hanches.",
      "Redescendez lentement. Alternez les côtés à chaque série : série 1 à droite, série 2 à gauche.",
    ],
  },
  "donkey-kick": {
    name: "Coup d'âne (donkey kick)",
    tip: "Les fessiers travaillent, pas le bas du dos. Petit et contrôlé.",
    steps: [
      "À quatre pattes, mains sous les épaules, genoux sous les hanches.",
      "Genou plié à 90 degrés, montez un pied vers le plafond jusqu'à ce que la cuisse soit dans l'axe du corps.",
      "Redescendez lentement sans toucher le sol, puis changez de jambe.",
    ],
  },
  "wall-sit": {
    name: "Chaise contre le mur",
    tip: "Descendez seulement là où c'est confortable. Le mur, pas vos hanches, vous soutient.",
    steps: [
      "Dos bien à plat contre le mur, pieds un pas devant, largeur de hanches.",
      "Glissez vers le bas jusqu'à une flexion confortable des genoux, entre debout et assis.",
      "Le mur porte votre dos, vos jambes portent votre poids. Respirez et tenez.",
    ],
  },
  "standing-march": {
    name: "Marche sur place",
    tip: "Équilibre et centre en un seul mouvement, et cela vous échauffe pour la marche.",
    steps: [
      "Debout, bien droit, mains légèrement posées sur le dossier d'une chaise si besoin.",
      "Montez un genou à hauteur de hanche, reposez, puis l'autre, comme une marche sur place.",
      "Gardez le ventre légèrement rentré à chaque montée.",
    ],
  },
  "cat-cow": {
    name: "Étirement chat-vache",
    tip: "Un souffle, un mouvement. Le réveil préféré de la colonne.",
    steps: [
      "À quatre pattes, mains sous les épaules, genoux sous les hanches.",
      "Inspirez en laissant le ventre descendre doucement vers le sol, tête et coccyx qui se relèvent un peu (vache).",
      "Expirez en arrondissant le dos vers le plafond, tête qui descend (chat).",
      "Bougez lentement, un souffle complet par mouvement.",
    ],
  },
  "seated-twist": {
    name: "Rotation du buste assis",
    tip: "De la rotation pour le swing de golf, sans aucune charge sur le dos.",
    steps: [
      "Assis bien droit sur une chaise solide, pieds à plat, bras croisés sur la poitrine.",
      "Hanches immobiles et face devant, tournez lentement le buste à droite, puis revenez au centre.",
      "Puis à gauche, et revenez. Cela fait une paire.",
    ],
  },
  "wall-angel": {
    name: "Ange mural",
    tip: "De l'or pour la posture : la poitrine s'ouvre, les épaules reviennent en place.",
    steps: [
      "Dos bien à plat contre le mur, pieds un petit pas devant.",
      "Dos des bras contre le mur : coudes pliés à 90 degrés, comme un poteau de but.",
      "Faites glisser lentement les bras le long du mur vers le haut, sans les décoller, puis revenez en position de départ.",
    ],
  },
  "belly-breath": {
    name: "Respiration ventrale",
    tip: "Elle entraîne le diaphragme, le plafond de votre centre profond, et apaise tout le système.",
    steps: [
      "Allongé sur le dos, genoux pliés, une main sur le ventre.",
      "Inspirez lentement par le nez pour que la main sur le ventre se soulève, sans monter la poitrine.",
      "Expirez lentement par la bouche, plus longtemps que l'inspiration, et sentez le ventre descendre.",
      "Le minuteur couvre un cycle complet : continuez simplement, lentement.",
    ],
  },
  "glute-squeeze": {
    name: "Contractions des fessiers, allongé",
    tip: "Des fessiers forts mettent le bassin à plat, ce qui à lui seul réduit la projection du ventre vers l'avant.",
    steps: [
      "Allongé sur le dos, genoux pliés, pieds à plat, bras le long du corps.",
      "Serrez fermement les fessiers et tenez, sans soulever les hanches ni bloquer la respiration.",
      "Relâchez pendant le repos, puis serrez à nouveau.",
    ],
  },
  "standing-side-reach": {
    name: "Flexion latérale debout",
    tip: "Elle étire les muscles qui courent de la hanche aux côtes, la ceinture du corps.",
    steps: [
      "Debout, bien droit, pieds largeur de hanches, un bras tendu au-dessus de la tête, l'autre main sur la hanche.",
      "Pliez doucement sur le côté en allongeant le bras levé, sentez l'étirement le long du flanc.",
      "Revenez au centre, changez de bras, pliez de l'autre côté.",
    ],
  },
  "plank-shoulder-taps": {
    name: "Taps d'épaules en planche",
    tip: "Le jeu consiste à garder les hanches immobiles. Si elles balancent, ralentissez.",
    steps: [
      "Mettez-vous en planche sur les genoux : avant-bras au sol, ou mains si c'est plus simple à tenir en équilibre.",
      "Hanches les plus immobiles possible, levez une main et touchez l'épaule opposée.",
      "Reposez la main, puis touchez avec l'autre. Lentement, en alternance.",
    ],
  },
  "seated-knee-lift": {
    name: "Relevés de genou assis",
    tip: "Étonnamment exigeant pour le bas du ventre, et le dos reste totalement soutenu.",
    steps: [
      "Assis bien droit sur une chaise solide, pieds à plat, mains tenant légèrement les bords de l'assise.",
      "Buste droit, décollez un genou de quelques centimètres de l'assise, redescendez lentement.",
      "Puis l'autre genou. Alternez doucement.",
    ],
  },
  "foot-lifts": {
    name: "Petits abaissements de pieds",
    tip: "Le petit frère des taps des orteils, les deux côtés à la fois. Petits mouvements seulement.",
    steps: [
      "Allongé sur le dos, genoux au-dessus des hanches, tibias parallèles au sol.",
      "Descendez les DEUX pieds de quelques centimètres vers le sol ensemble, bas du dos restant plaqué.",
      "Remontez-les. Cela fait une répétition. Allez lentement et ne descendez pas loin au début.",
    ],
  },
  "good-morning": {
    name: "Charnière de hanche debout",
    tip: "Le mouvement le plus utile du quotidien : se baisser sans abîmer son dos.",
    steps: [
      "Debout, bien droit, pieds largeur de hanches, bras croisés sur la poitrine (ou une main au dossier d'une chaise).",
      "Dos droit, poussez les hanches vers l'arrière et inclinez la poitrine vers l'avant, comme pour fermer une portière de voiture avec le bas.",
      "Arrêtez-vous à un angle confortable, sentez l'étirement derrière les cuisses, puis relevez-vous en serrant les fessiers.",
    ],
  },
};

const SESSION_A = ["pull-in", "dead-bug", "knee-plank", "side-plank", "pelvic-tilt"];
const SESSION_A_ALT = ["pull-in", "toe-taps", "wall-sit", "clamshell", "cat-cow"];
const SESSION_B = ["pull-in", "bird-dog", "bridge", "chair-squat", "wall-pushup", "calf-raise"];
const SESSION_B_ALT = ["pull-in", "donkey-kick", "heel-slides", "standing-march", "seated-twist", "side-leg-lift"];
// Core C: breathing and posture day. Core D: sides and hips. Core E: legs and hips hinge.
const SESSION_C = ["pull-in", "belly-breath", "wall-angel", "glute-squeeze", "standing-side-reach"];
const SESSION_C_ALT = ["pull-in", "cat-cow", "wall-angel", "belly-breath", "seated-twist"];
const SESSION_D = ["pull-in", "plank-shoulder-taps", "seated-knee-lift", "side-leg-lift", "clamshell"];
const SESSION_D_ALT = ["pull-in", "donkey-kick", "plank-shoulder-taps", "side-leg-lift", "toe-taps"];
const SESSION_E = ["pull-in", "bridge", "good-morning", "foot-lifts", "wall-sit"];
const SESSION_E_ALT = ["pull-in", "chair-squat", "good-morning", "heel-slides", "standing-march"];

export type DayPlan = {
  label: string;
  labelFr: string;
  kind: "coreA" | "coreB" | "coreC" | "coreD" | "coreE" | "walk" | "stretch" | "rest";
};
export type ActiveKind = DayPlan["kind"] | "mini";

export const WEEK: DayPlan[] = [
  { label: "Monday", labelFr: "Lundi", kind: "coreA" },
  { label: "Tuesday", labelFr: "Mardi", kind: "coreC" },
  { label: "Wednesday", labelFr: "Mercredi", kind: "coreB" },
  { label: "Thursday", labelFr: "Jeudi", kind: "coreD" },
  { label: "Friday", labelFr: "Vendredi", kind: "coreA" },
  { label: "Saturday", labelFr: "Samedi", kind: "coreE" },
  { label: "Sunday", labelFr: "Dimanche", kind: "coreB" },
];

export const DAY_INDEX = [6, 0, 1, 2, 3, 4, 5]; // JS getDay -> our WEEK index (Mon first)

// Variety: even weeks use the base session, odd weeks a sibling session that
// works the same muscles through different movements.
export function sessionExercises(kind: ActiveKind, week: number): Exercise[] {
  const odd = week % 2 === 1;
  if (kind === "coreA") return (odd ? SESSION_A_ALT : SESSION_A).map((id) => EXERCISES[id]);
  if (kind === "coreB") return (odd ? SESSION_B_ALT : SESSION_B).map((id) => EXERCISES[id]);
  if (kind === "coreC") return (odd ? SESSION_C_ALT : SESSION_C).map((id) => EXERCISES[id]);
  if (kind === "coreD") return (odd ? SESSION_D_ALT : SESSION_D).map((id) => EXERCISES[id]);
  if (kind === "coreE") return (odd ? SESSION_E_ALT : SESSION_E).map((id) => EXERCISES[id]);
  if (kind === "walk") return [EXERCISES.walk];
  if (kind === "stretch") return [EXERCISES.stretch];
  if (kind === "mini") return [EXERCISES["pull-in"], EXERCISES["belly-breath"]];
  return [];
}

const FIXED_DURATION_IDS = new Set(["walk", "stretch"]);

// Progression across weeks 1-14: higher holds/reps + tighter rests so intensity rises while staying under 20 min.
export function scaled(ex: Exercise, week: number): Exercise {
  if (week <= 1 || FIXED_DURATION_IDS.has(ex.id)) return ex;
  const w = week - 1; // 1..13

  let restSeconds = ex.restSeconds;
  if (ex.id !== "pull-in" && ex.id !== "belly-breath" && ex.restSeconds > 12) {
    const trim = week >= 11 ? 12 : week >= 7 ? 8 : week >= 4 ? 5 : 0;
    restSeconds = Math.max(12, ex.restSeconds - trim);
  }

  if (ex.mode === "hold") {
    if (ex.id === "belly-breath") {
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
      ? "Intermédiaire · repos plus courts"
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
