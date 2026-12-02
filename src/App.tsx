import React, { useState, useEffect, useRef, useMemo } from "react";

// ---------- Data ----------

type Exercise = {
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
};

const EXERCISES: Record<string, Exercise> = {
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
    reps: 8,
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
    sets: 1,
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
    sets: 1,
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
    sets: 1,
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
    sets: 1,
    reps: 12,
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
    sets: 1,
    reps: 15,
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
    sets: 1,
    reps: 10,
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
    sets: 5,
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
    sets: 6,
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
    sets: 1,
    reps: 10,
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
    sets: 1,
    reps: 10,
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
    sets: 1,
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
    sets: 1,
    reps: 8,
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
    sets: 1,
    reps: 10,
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
    sets: 2,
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
    sets: 1,
    reps: 10,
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
    switchSide: true,
    mode: "reps",
    sets: 1,
    reps: 12,
    restSeconds: 20,
    steps: [
      "Lie on your right side, knees bent, one on top of the other, heels together.",
      "Keeping the feet touching, lift the top knee like a clam opening, without rolling the hips backward.",
      "Lower slowly. One set, then the app reminds you nothing: half the repetitions on each side on your own.",
    ],
    tip: "Strengthens the hips, which steadies everything above them.",
  },
  "side-leg-lift": {
    id: "side-leg-lift",
    name: "Side-lying leg lift",
    switchSide: true,
    mode: "reps",
    sets: 1,
    reps: 10,
    restSeconds: 20,
    steps: [
      "Lie on your right side, body in a straight line, bottom knee slightly bent for balance.",
      "Lift the top straight leg toward the ceiling, about 30 centimeters, without rolling the hips.",
      "Lower slowly. Do half the repetitions on the right, half on the left.",
    ],
    tip: "Small height, big effect. Slow is what counts.",
  },
  "donkey-kick": {
    id: "donkey-kick",
    name: "Donkey kick",
    mode: "reps",
    sets: 1,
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
    sets: 2,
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
    sets: 1,
    reps: 20,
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
    sets: 1,
    reps: 8,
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
    sets: 1,
    reps: 10,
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

// ---------- French descriptions (toggle EN/FR in a session) ----------

const FR: Record<string, { name: string; tip: string; steps: string[] }> = {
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
      "Tenez, reposez, respirez. Alternez les côtés à chaque série : côtés impairs à droite, pairs à gauche.",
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
      "Redescendez lentement. Faites la moitié des répétitions de chaque côté.",
    ],
  },
  "side-leg-lift": {
    name: "Élévation latérale de jambe, allongé",
    tip: "Peu de hauteur, beaucoup d'effet. La lenteur fait tout.",
    steps: [
      "Allongé sur le côté, corps aligné, genou du dessous légèrement plié pour l'équilibre.",
      "Levez la jambe du dessus, tendue, d'environ 30 centimètres, sans faire rouler les hanches.",
      "Redescendez lentement. Moitié des répétitions à droite, moitié à gauche.",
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
      "Dos bien à plat contre le mur, pieds faits un pas devant, largeur de hanches.",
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
      "Dos bien à plat contre le mur, pieds faits un petit pas devant.",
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

type DayPlan = { label: string; kind: "coreA" | "coreB" | "coreC" | "coreD" | "coreE" | "walk" | "stretch" | "rest" };
type ActiveKind = DayPlan["kind"] | "mini";

const WEEK: DayPlan[] = [
  { label: "Monday", kind: "coreA" },
  { label: "Tuesday", kind: "coreC" },
  { label: "Wednesday", kind: "coreB" },
  { label: "Thursday", kind: "coreD" },
  { label: "Friday", kind: "coreA" },
  { label: "Saturday", kind: "coreE" },
  { label: "Sunday", kind: "coreB" },
];

// Variety: even weeks use the base session, odd weeks a sibling session that
// works the same muscles through different movements.
function sessionExercises(kind: ActiveKind, week: number): Exercise[] {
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

// Progression: week 1-2 baseline, then +1 rep or +5s per week, capped.
function scaled(ex: Exercise, week: number): Exercise {
  if (week <= 2) return ex;
  const step = Math.min(week - 2, 8);
  if (ex.mode === "hold") {
    const cap: Record<string, number> = { "knee-plank": 30, "side-plank": 30, "pull-in": 10 };
    const target = cap[ex.id] ?? (ex.holdSeconds ?? 5) + 5 * step;
    return { ...ex, holdSeconds: Math.min(ex.holdSeconds ?? 5, target) };
  }
  return { ...ex, reps: (ex.reps ?? 10) + step };
}

// ---------- Helpers ----------

function fmtClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// Estimated work duration for a repetition exercise (seconds per rep).
function workSeconds(ex: Exercise): number {
  if (ex.mode === "hold") return ex.holdSeconds ?? 5;
  const per = ex.id === "dead-bug" || ex.id === "bird-dog" ? 8 : 5;
  return (ex.reps ?? 10) * per;
}

const DAY_INDEX = [6, 0, 1, 2, 3, 4, 5]; // JS getDay -> our WEEK index (Mon first)

// ---------- Audio cues (no need to watch the screen) ----------

let audioCtx: AudioContext | null = null;

function ensureCtx(): AudioContext | null {
  try {
    if (!audioCtx) {
      const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (!audioCtx) return null;
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function beep(freq: number, startOffset: number, duration: number, volume = 0.25) {
  const ctx = ensureCtx();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = freq;
  const t0 = ctx.currentTime + startOffset;
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

// Rising high-pitched pair: a phase of work is starting.
function cueWorkStart() {
  beep(880, 0, 0.18);
  beep(1320, 0.18, 0.25);
}

// Low-pitched tone: work is over, rest begins.
function cueWorkEnd() {
  beep(330, 0, 0.4);
}

// Three-pulse rising tone: a NEW exercise is announced (distinct from the
// two-pulse "start moving" cue and the single low "rest" cue).
function cueExerciseChange() {
  beep(660, 0, 0.12);
  beep(880, 0.22, 0.12);
  beep(1100, 0.44, 0.2);
}

// Soft mid tick: one second left pattern.
function cueTick() {
  beep(550, 0, 0.09, 0.15);
}

// Session finished: a small rising melody.
function cueSessionDone() {
  beep(523, 0, 0.2);
  beep(659, 0.2, 0.2);
  beep(784, 0.4, 0.4);
}

// ---------- Spoken guidance (text to speech) ----------

let preferredVoiceName: string | null = null;
function setPreferredVoice(name: string | null) {
  preferredVoiceName = name;
}

function speechSupported(): boolean {
  try {
    return "speechSynthesis" in window && typeof (window as any).SpeechSynthesisUtterance === "function";
  } catch {
    return false;
  }
}

function speak(text: string, opts: { rate: number; pitch: number; volume?: number }, delayMs = 150) {
  try {
    if (!speechSupported()) return;
    const synth = window.speechSynthesis;
    // Android Chrome swallows utterances queued immediately after a cancel:
    // always give the engine a short gap before speaking.
    window.setTimeout(() => {
      try {
        const voices = synth.getVoices();
        let voice: SpeechSynthesisVoice | undefined;
        if (preferredVoiceName) {
          voice = voices.find((v) => v.name === preferredVoiceName);
        }
        if (!voice) {
          // Prefer a native English voice (ideally British or American, locally
          // installed) over a French-locale voice reading English.
          voice =
            voices.find((v) => /en-(GB|US)/i.test(v.lang) && v.localService) ||
            voices.find((v) => /en-(GB|US)/i.test(v.lang)) ||
            voices.find((v) => v.lang.startsWith("en") && v.localService) ||
            voices.find((v) => v.lang.startsWith("en")) ||
            voices[0];
        }
        const u = new SpeechSynthesisUtterance(text);
        if (voice) u.voice = voice;
        u.rate = opts.rate;
        u.pitch = opts.pitch;
        u.volume = opts.volume ?? 1;
        synth.speak(u);
      } catch {
        /* ignore */
      }
    }, delayMs);
  } catch {
    /* ignore */
  }
}

function stopSpeaking() {
  try {
    if (speechSupported()) window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}

// Fullscreen: on Android Chrome this hides the address bar and the top UI.
function isFullscreen(): boolean {
  try {
    return Boolean((document as any).fullscreenElement || (document as any).webkitFullscreenElement);
  } catch {
    return false;
  }
}

function toggleFullscreen() {
  try {
    const el: any = document.documentElement;
    if (!isFullscreen()) {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) req.call(el);
    } else {
      const exit = (document as any).exitFullscreen || (document as any).webkitExitFullscreen;
      if (exit) exit.call(document);
    }
  } catch {
    /* ignore */
  }
}

// ---------- Player: fully automatic, hands-free ----------

type Phase = "brief" | "work" | "rest" | "done";

function Player({
  exercises,
  dayLabel,
  dayIdx,
  week,
  onExit,
  onComplete,
  initial,
}: {
  exercises: Exercise[];
  dayLabel: string;
  dayIdx: number;
  week: number;
  onExit: () => void;
  onComplete: () => void;
  initial?: { idx: number; set: number; phase: Phase };
}) {
  const [idx, setIdx] = useState(initial?.idx ?? 0);
  const [set, setSet] = useState(initial?.set ?? 1);
  const [phase, setPhase] = useState<Phase>(initial?.phase ?? "brief");
  const [remaining, setRemaining] = useState(15);
  const [paused, setPaused] = useState(false);
  const [showSteps, setShowSteps] = useState(true);
  const [sound, setSound] = useState(true);
  const [lang, setLang] = useState<"en" | "fr">("en");
  const soundRef = useRef(true);
  soundRef.current = sound;
  const prevKeyRef = useRef("");

  const ex = exercises[idx];
  const isLast = idx === exercises.length - 1;
  const lastSet = set >= ex.sets;

  // Duration of the current phase.
  const phaseDuration = () => {
    if (phase === "brief") return idx === 0 ? 20 : 12;
    if (phase === "work") return workSeconds(ex);
    return ex.restSeconds; // rest
  };

  // What happens when the current phase's timer reaches zero.
  const advanceAutomatic = () => {
    if (phase === "brief") {
      setPhase("work");
    } else if (phase === "work") {
      if (!lastSet) {
        setSet(set + 1);
        if (ex.restSeconds > 0) {
          setPhase("rest");
        } else {
          setPhase("work");
        }
      } else if (isLast) {
        setPhase("done");
      } else {
        setIdx(idx + 1);
        setSet(1);
        setShowSteps(true);
        setPhase("brief");
      }
    } else if (phase === "rest") {
      setPhase("work");
    }
  };

  // Reset the countdown whenever phase or exercise changes.
  useEffect(() => {
    setRemaining(phaseDuration());
    setPaused(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, set, phase]);

  // Remember where we are, so an interrupted session can be resumed.
  useEffect(() => {
    try {
      localStorage.setItem(
        `bc-progress-${dayIdx}`,
        JSON.stringify({ week, dayIdx, idx, set, phase })
      );
    } catch {
      /* ignore */
    }
  }, [week, dayIdx, idx, set, phase]);

  // Sound cues on every automatic transition.
  useEffect(() => {
    if (phase === "done") {
      if (soundRef.current) cueSessionDone();
      return;
    }
    const key = `${idx}-${set}-${phase}`;
    if (prevKeyRef.current === key) return;
    prevKeyRef.current = key;
    if (!soundRef.current) return;
    if (phase === "brief") cueExerciseChange();
    if (phase === "work") cueWorkStart();
    if (phase === "rest") cueWorkEnd();
  }, [idx, set, phase]);

  // Soft ticks on the last 3 seconds of a work phase.
  const tickedRef = useRef<number>(-1);
  useEffect(() => {
    if (phase === "work" && remaining <= 3 && remaining > 0 && tickedRef.current !== remaining) {
      tickedRef.current = remaining;
      if (soundRef.current) cueTick();
    }
  }, [remaining, phase]);

  // Spoken warning at the halfway point of a two-sided exercise, then the
  // position change happens mid-timer, as the instructions describe.
  const sideWarnedRef = useRef("");
  useEffect(() => {
    if (phase !== "work" || !ex.switchSide || remaining <= 0) return;
    const half = Math.floor(workSeconds(ex) / 2);
    const stamp = `${idx}-${set}`;
    if (remaining === half && sideWarnedRef.current !== stamp) {
      sideWarnedRef.current = stamp;
      if (soundRef.current) {
        speak("Half way. Get ready, and change sides now.", { rate: 1.02, pitch: 1.05 });
      }
    }
  }, [remaining, phase]);

  // "Up next" announcement: 10 seconds before the last work phase of an
  // exercise, the screen shows and the voice says what comes after.
  const nextEx = isLast ? undefined : exercises[idx + 1];
  const upcoming = phase === "work" && lastSet && !isLast && remaining <= 10 && remaining > 0;
  const upcomingSpokenRef = useRef("");
  useEffect(() => {
    if (!upcoming || !nextEx || !soundRef.current) return;
    const stamp = `${idx}-upnext`;
    if (upcomingSpokenRef.current === stamp) return;
    upcomingSpokenRef.current = stamp;
    const nextFr = lang === "fr" ? FR[nextEx.id] : undefined;
    speak(`Ensuite : ${nextFr ? nextFr.name : nextEx.name}`, { rate: 1.0, pitch: 1.05 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upcoming]);

  // Spoken guidance: an active voice announces the exercise during the setup
  // countdown, then, after a 5-second pause, a calmer voice reads the full
  // description slowly. The reading continues into the work phase (the start
  // tones simply overlay it); it is only cut when a NEW exercise is announced.
  const voiceTimerRef = useRef<number | null>(null);
  const spokenForRef = useRef<number>(-1);
  useEffect(() => {
    if (phase !== "brief" || !soundRef.current || spokenForRef.current === idx) return;
    spokenForRef.current = idx;
    stopSpeaking();
    if (voiceTimerRef.current) window.clearTimeout(voiceTimerRef.current);
    speak(`${ex.name}. ${ex.tip}`, { rate: 1.05, pitch: 1.1 });
    voiceTimerRef.current = window.setTimeout(() => {
      if (!soundRef.current) return;
      speak(ex.steps.join(" "), { rate: 0.85, pitch: 0.9, volume: 0.8 });
    }, 5000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, phase]);

  // Pause and resume the voice with the session.
  useEffect(() => {
    try {
      if (!("speechSynthesis" in window)) return;
      if (paused) window.speechSynthesis.pause();
      else window.speechSynthesis.resume();
    } catch {
      /* ignore */
    }
  }, [paused]);

  // Stop the voice when leaving the session.
  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // Keep the screen awake while an active session is running.
  useEffect(() => {
    if (paused || phase === "done") return;
    let lock: { release: () => Promise<void> } | null = null;
    let active = true;

    const requestLock = async () => {
      try {
        const wakeLockApi = (navigator as unknown as {
          wakeLock?: { request: (type: "screen") => Promise<{ release: () => Promise<void> }> };
        }).wakeLock;
        if (!wakeLockApi) return;
        const sentinel = await wakeLockApi.request("screen");
        if (active) {
          lock = sentinel;
        } else {
          sentinel.release().catch(() => {});
        }
      } catch {
        /* ignore */
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        requestLock();
      }
    };

    requestLock();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      try {
        lock?.release().catch(() => {});
      } catch {
        /* ignore */
      }
    };
  }, [paused, phase]);

  // Load the description language preference (the toggle only affects the
  // written description inside a session).
  useEffect(() => {
    try {
      const l = localStorage.getItem("bc-lang");
      if (l === "fr" || l === "en") setLang(l);
    } catch {
      /* ignore */
    }
  }, []);

  const fr = lang === "fr" ? FR[ex.id] : undefined;
  const shownSteps = fr ? fr.steps : ex.steps;
  const shownTip = fr ? fr.tip : ex.tip;
  const shownName = fr ? fr.name : ex.name;
  const toggleLang = () => {
    const next = lang === "en" ? "fr" : "en";
    setLang(next);
    try {
      localStorage.setItem("bc-lang", next);
    } catch {
      /* ignore */
    }
  };

  // One global ticking clock.
  useEffect(() => {
    if (paused || phase === "done") return;
    const t = window.setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          // Defer the transition to after the render tick.
          window.setTimeout(advanceAutomatic, 0);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, phase, idx, set]);

  if (phase === "done") {
    try {
      localStorage.removeItem(`bc-progress-${dayIdx}`);
    } catch {
      /* ignore */
    }
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-8 text-center gap-6">
        <div className="text-6xl">🎉</div>
        <h2 className="text-2xl font-bold">Session complete</h2>
        <p className="text-slate-300 max-w-sm">
          {dayLabel}, week {week}. The habit is protected. See you tomorrow, same 15-minute slot.
        </p>
        <button
          onClick={onComplete}
          className="mt-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold"
        >
          Back to the plan
        </button>
      </div>
    );
  }

  const total = phaseDuration();
  const pct = total > 0 ? ((total - remaining) / total) * 100 : 0;
  const sessionPct = ((idx + (phase === "rest" ? 0.5 : phase === "work" ? 0.5 : 0)) / exercises.length) * 100;

  const phaseLabel =
    phase === "brief" ? "GET READY" : phase === "work" ? (ex.mode === "hold" ? "HOLD" : "GO") : "REST";
  const phaseColor =
    phase === "brief"
      ? "text-amber-300"
      : phase === "work"
        ? "text-emerald-400"
        : "text-sky-400";

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col">
      {/* Session progress */}
      <div className="h-1.5 bg-slate-800">
        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${sessionPct}%` }} />
      </div>
      <div className="px-5 pt-3 flex items-center justify-between text-sm text-slate-400">
        <button onClick={onExit} className="hover:text-white">
          ← Exit
        </button>
        <span>
          {dayLabel} · Week {week} · Exercise {idx + 1}/{exercises.length}
        </span>
        <button
          onClick={toggleLang}
          className="px-3 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm"
          title="Toggle the description text between English and French"
        >
          {lang === "en" ? "EN→FR" : "FR→EN"}
        </button>
        <button
          onClick={toggleFullscreen}
          className="px-3 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm"
          title="Full screen (hides the browser bars)"
        >
          ⛶
        </button>
        <button
          onClick={() => setSound(!sound)}
          className="hover:text-white text-xl px-2 py-2"
          title="Sound on/off"
        >
          {sound ? "🔊" : "🔇"}
        </button>
        <button
          onClick={() => setPaused(!paused)}
          className={`px-6 py-3 rounded-xl font-semibold text-base ${
            paused ? "bg-emerald-500 text-slate-900" : "bg-slate-700 text-white"
          }`}
        >
          {paused ? "▶ Resume" : "⏸ Pause"}
        </button>
      </div>

      <div className="flex-1 px-5 py-2 max-w-xl w-full mx-auto flex flex-col gap-3">
        <h2 className="text-lg font-bold text-center">{shownName}</h2>
        {ex.sets > 1 && (
          <p className="text-emerald-400 text-sm font-medium text-center">
            Set {set} of {ex.sets}
            {ex.id === "side-plank" && (set % 2 === 1 ? " · right side" : " · left side")}
          </p>
        )}

        {/* The big automatic timer */}
        <div className="flex flex-col items-center gap-2">
          {upcoming && nextEx && (
            <div className="w-full bg-slate-800 border border-amber-500/40 rounded-xl px-4 py-2 text-center">
              <p className="text-amber-300 text-xs font-bold tracking-widest">
                {lang === "fr" ? "ENSUITE" : "UP NEXT"}
              </p>
              <p className="text-slate-200 font-semibold text-sm mt-0.5">
                {lang === "fr" ? FR[nextEx.id]?.name ?? nextEx.name : nextEx.name}
              </p>
              <ol className="list-decimal list-inside text-slate-300 text-xs leading-snug mt-1.5 text-left space-y-0.5">
                {(lang === "fr" ? FR[nextEx.id]?.steps ?? nextEx.steps : nextEx.steps).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          )}
          <p className={`text-base font-bold tracking-widest ${phaseColor}`}>{phaseLabel}</p>
          <div className="relative w-40 h-40">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#1e293b" strokeWidth="6" />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke={phase === "work" ? "#34d399" : phase === "rest" ? "#38bdf8" : "#fbbf24"}
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 45}`}
                strokeDashoffset={`${2 * Math.PI * 45 * (1 - pct / 100)}`}
                className="transition-all duration-1000 ease-linear"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-4xl font-bold tabular-nums">
                {remaining >= 60 ? fmtClock(remaining) : remaining}
              </span>
            </div>
          </div>
          {phase === "work" && ex.mode === "reps" && (
            <p className="text-slate-400 text-xs">
              about {ex.reps} slow repetitions, at your own pace
            </p>
          )}
        </div>

        {/* Instructions: always available, collapsible */}
        <div className="bg-slate-800/60 rounded-xl p-3">
          <button
            onClick={() => setShowSteps(!showSteps)}
            className="w-full flex items-center justify-between text-sm font-medium text-slate-300"
          >
            <span>How to do it</span>
            <span>{showSteps ? "▲" : "▼"}</span>
          </button>
          {showSteps && (
            <div className="mt-3">
              <ol className="list-decimal list-inside space-y-1.5 text-slate-300 text-sm leading-relaxed">
                {shownSteps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              <p className="text-amber-300/90 text-sm mt-3">💡 {shownTip}</p>
            </div>
          )}
        </div>

        {/* Optional controls: nothing here is required, the session runs itself */}
        <div className="mt-auto pb-4 flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              onClick={() => setRemaining(1)}
              className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm"
            >
              Skip this timer
            </button>
            <button
              onClick={() => {
                if (isLast) {
                  setPhase("done");
                } else {
                  setIdx(idx + 1);
                  setSet(1);
                  setShowSteps(true);
                  setPhase("brief");
                }
              }}
              className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm"
            >
              {isLast ? "Finish now" : "Next exercise ▸"}
            </button>
          </div>
          {phase === "brief" && (
            <button
              onClick={() => setRemaining(1)}
              className="w-full py-3 rounded-xl bg-white text-slate-900 font-semibold text-sm"
            >
              I'm ready, start now
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [week, setWeek] = useState(1);
  const [view, setView] = useState<"home" | "player">("home");
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [resumePoint, setResumePoint] = useState<{ idx: number; set: number; phase: Phase; week: number; dayIdx: number } | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<string>("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceName, setVoiceName] = useState<string>("");
  const todayIdx = DAY_INDEX[new Date().getDay()];
  const [selectedDay, setSelectedDay] = useState(todayIdx);
  const [miniMode, setMiniMode] = useState(false);

  useEffect(() => {
    try {
      const w = localStorage.getItem("bc-week");
      const c = localStorage.getItem("bc-completed");
      const v = localStorage.getItem("bc-voice");
      if (w) setWeek(parseInt(w, 10));
      if (c) setCompleted(JSON.parse(c));
      if (v) {
        setVoiceName(v);
        setPreferredVoice(v);
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Load the list of phone voices (they arrive asynchronously on Android).
  useEffect(() => {
    if (!speechSupported()) return;
    const synth = window.speechSynthesis;
    const load = () => setVoices([...synth.getVoices()]);
    load();
    synth.addEventListener("voiceschanged", load);
    const t = window.setInterval(load, 1000);
    window.setTimeout(() => window.clearInterval(t), 5000);
    return () => {
      synth.removeEventListener("voiceschanged", load);
      window.clearInterval(t);
    };
  }, []);

  const chooseVoice = (name: string) => {
    setVoiceName(name);
    setPreferredVoice(name || null);
    try {
      localStorage.setItem("bc-voice", name);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    try {
      const p = localStorage.getItem(`bc-progress-${selectedDay}`);
      if (p) {
        const parsed = JSON.parse(p);
        if (parsed && typeof parsed.idx === "number" && parsed.phase !== "done" && parsed.week === week) {
          setResumePoint(parsed);
          return;
        }
      }
    } catch {
      /* ignore */
    }
    setResumePoint(null);
  }, [selectedDay, week]);

  const persist = (w: number, c: Record<string, boolean>) => {
    try {
      localStorage.setItem("bc-week", String(w));
      localStorage.setItem("bc-completed", JSON.stringify(c));
    } catch {
      /* ignore */
    }
  };

  const today = WEEK[todayIdx];
  const todayKey = `${week}-${todayIdx}`;
  const todayExercises = useMemo(
    () => sessionExercises(today.kind, week).map((e) => scaled(e, week)),
    [today.kind, week]
  );

  const markDone = () => {
    if (miniMode) {
      setMiniMode(false);
      setView("home");
      return;
    }
    const c = { ...completed, [`${week}-${selectedDay}`]: true };
    setCompleted(c);
    persist(week, c);
    setResumePoint(null);
    setView("home");
  };

  const startFresh = (asMini = false) => {
    setMiniMode(asMini);
    if (!asMini) {
      try {
        localStorage.removeItem(`bc-progress-${selectedDay}`);
      } catch {
        /* ignore */
      }
      setResumePoint(null);
    }
    setView("player");
  };

  const doneThisWeek = WEEK.filter((_, i) => completed[`${week}-${i}`]).length;
  const selected = WEEK[selectedDay];
  const selectedKey = `${week}-${selectedDay}`;
  const activeKind: ActiveKind = miniMode ? "mini" : selected.kind;
  const activeLabel = miniMode ? "Morning minimum" : selected.label;
  const selectedExercises = useMemo(
    () => sessionExercises(activeKind, week).map((e) => scaled(e, week)),
    [activeKind, week]
  );

  if (view === "player") {
    return (
      <Player
        exercises={selectedExercises}
        dayLabel={activeLabel}
        dayIdx={miniMode ? 99 : selectedDay}
        week={week}
        onExit={() => setView("home")}
        onComplete={markDone}
        initial={
          !miniMode &&
          resumePoint &&
          resumePoint.week === week &&
          resumePoint.dayIdx === selectedDay
            ? { idx: resumePoint.idx, set: resumePoint.set, phase: resumePoint.phase }
            : undefined
        }
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="max-w-xl mx-auto px-5 py-8 flex flex-col gap-6">
        <header className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Belly Coach</h1>
            <p className="text-slate-400 mt-1">15 minutes a day. The slot happens every day, whatever its content.</p>
          </div>
          <button
            onClick={toggleFullscreen}
            className="shrink-0 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm"
            title="Full screen (hides the browser bars)"
          >
            ⛶
          </button>
          <button
            onClick={() => {
              if (!speechSupported()) {
                setVoiceStatus("❌ This browser does not offer speech synthesis. Try Chrome.");
                return;
              }
              // Count the available voices, waiting briefly if the engine is
              // still loading them (common on Android).
              const synth = window.speechSynthesis;
              const report = (n: number) =>
                setVoiceStatus(
                  n === 0
                    ? "⚠️ Engine present but 0 voice found. Update Google Speech Services, or test in Chrome."
                    : `✅ Engine OK, ${n} voice(s) found. If you hear nothing, raise the MEDIA volume.`
                );
              const initial = synth.getVoices().length;
              if (initial > 0) {
                report(initial);
              } else {
                let done = false;
                synth.addEventListener(
                  "voiceschanged",
                  () => {
                    if (done) return;
                    done = true;
                    report(synth.getVoices().length);
                  },
                  { once: true }
                );
                window.setTimeout(() => {
                  if (!done) {
                    done = true;
                    report(synth.getVoices().length);
                  }
                }, 3000);
              }
              stopSpeaking();
              speak(
                "Voice test. If you can hear this, the spoken guidance will work during your session.",
                { rate: 1, pitch: 1 },
                400
              );
            }}
            className="shrink-0 px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm"
          >
            🔊 Test voice
          </button>
        </header>
        {voiceStatus && (
          <p className="text-sm bg-slate-800/70 border border-slate-700 rounded-lg px-3 py-2 text-amber-200">
            {voiceStatus}
          </p>
        )}
        {voices.length > 0 && (
          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-400 shrink-0">Coach's voice</span>
            <select
              value={voiceName}
              onChange={(e) => {
                chooseVoice(e.target.value);
                setVoiceStatus(
                  e.target.value
                    ? "✅ Voice chosen. Test it below; it will apply to the next exercise announcement."
                    : ""
                );
              }}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-2 text-slate-200"
            >
              <option value="">Automatic (English preferred)</option>
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        )}

        <section className="flex items-center gap-3 flex-wrap">
          <span className="text-slate-400 text-sm">Week</span>
          <div className="flex gap-1.5 flex-wrap">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map((w) => (
              <button
                key={w}
                onClick={() => {
                  setWeek(w);
                  persist(w, completed);
                }}
                className={`w-8 h-8 rounded-lg text-sm font-medium ${
                  w === week ? "bg-emerald-500 text-slate-900" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                {w}
              </button>
            ))}
          </div>
          <span className="ml-auto text-sm text-slate-400">{doneThisWeek}/7 done</span>
        </section>

        <section
          className={`rounded-2xl p-6 border ${
            selected.kind === "rest"
              ? "bg-slate-800/50 border-slate-700"
              : "bg-gradient-to-br from-slate-800 to-slate-800/40 border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <p className="text-slate-400 text-sm">
              {selectedDay === todayIdx ? "Today" : "Chosen day"} · {selected.label}
            </p>
            {completed[selectedKey] && (
              <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-400">✓ Done</span>
            )}
          </div>
          <h2 className="text-2xl font-bold mt-2">
            {selected.kind === "coreA"
              ? "Core session A"
              : selected.kind === "coreB"
                ? "Core session B"
                : selected.kind === "coreC"
                  ? "Core session C (breathing and posture)"
                  : selected.kind === "coreD"
                    ? "Core session D (sides and hips)"
                    : selected.kind === "coreE"
                      ? "Core session E (legs and hinge)"
                      : selected.kind === "walk"
                        ? "Walk"
                        : "Rest or gentle stretching"}
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            {selectedExercises.length === 0
              ? "Full rest day. Let the body absorb the work."
              : selectedExercises.map((e) => e.name).join(" · ")}
          </p>
          {selectedExercises.length > 0 && (
            <div className="mt-5 flex flex-col gap-2">
              {resumePoint && resumePoint.week === week && resumePoint.dayIdx === selectedDay && (
                <button
                  onClick={() => setView("player")}
                  className="w-full py-4 rounded-xl bg-white text-slate-900 font-semibold text-lg"
                >
                  ▶ Resume at exercise {resumePoint.idx + 1}/{selectedExercises.length}
                </button>
              )}
              <button
                onClick={() => startFresh(false)}
                className="w-full py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-semibold text-lg"
              >
                {resumePoint && resumePoint.week === week && resumePoint.dayIdx === selectedDay
                  ? "Start over from the beginning"
                  : "Start 15 minutes"}
              </button>
              <button
                onClick={() => startFresh(true)}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-200 font-medium"
              >
                ☀️ Morning minimum (3 min: pull-ins and belly breathing)
              </button>
            </div>
          )}
          {selectedDay !== todayIdx && (
            <button
              onClick={() => setSelectedDay(todayIdx)}
              className="mt-3 w-full py-2 text-sm text-slate-400 hover:text-white"
            >
              ← Back to today
            </button>
          )}
        </section>

        <section>
          <h3 className="text-slate-400 text-sm font-medium mb-2">This week (tap a day to do its session)</h3>
          <div className="flex flex-col gap-1.5">
            {WEEK.map((d, i) => (
              <button
                key={i}
                onClick={() => setSelectedDay(i)}
                className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm text-left ${
                  i === selectedDay
                    ? "bg-slate-800 border border-emerald-500"
                    : i === todayIdx
                      ? "bg-slate-800 border border-emerald-600/40"
                      : "bg-slate-800/50"
                }`}
              >
                <span className={i === selectedDay || i === todayIdx ? "font-semibold" : "text-slate-300"}>
                  {d.label}
                  {i === todayIdx && <span className="ml-2 text-xs text-emerald-400">today</span>}
                </span>
                <span className="flex items-center gap-2 text-slate-400">
                  {d.kind === "coreA"
                    ? "Core A"
                    : d.kind === "coreB"
                      ? "Core B"
                      : d.kind === "coreC"
                        ? "Core C"
                        : d.kind === "coreD"
                          ? "Core D"
                          : d.kind === "coreE"
                            ? "Core E"
                            : d.kind === "walk"
                              ? "Walk"
                              : "Rest"}
                  {completed[`${week}-${i}`] && <span className="text-emerald-400">✓</span>}
                  <span className="text-slate-600">▸</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="text-xs text-slate-500 leading-relaxed border-t border-slate-800 pt-4">
          <p>
            <strong className="text-slate-400">How a session runs:</strong> once you press Start, everything is
            automatic. Each exercise announces itself with a short countdown, then the work timer runs on its own,
            then a rest timer, then the next exercise. You never have to press anything; Pause and Skip are there
            only if you want them.
          </p>
          <p className="mt-2">
            <strong className="text-slate-400">Voice:</strong> at the start of each exercise, a lively voice names it
            and gives the key tip; five seconds later, a slower, calmer voice reads the full step-by-step description.
            The speaker toggle at the top of the session turns both the beeps and the voice on or off.
          </p>
          <p className="mt-2">
            <strong className="text-slate-400">If the voice is silent on Android:</strong> 1) press "Test voice"
            above; if you hear it, all is well. 2) If not, check the phone's <em>media volume</em> (press a volume
            button while no sound plays, then tap the slider options and raise "Media"). 3) Check that a speech
            engine is installed: Settings › General management (or Accessibility) › Text-to-speech output, choose
            "Google Speech Services", tap it and install/refresh voices if prompted. 4) The voice works in Chrome and
            most browsers over https; if you opened the app in a special in-app browser, try Chrome instead.
          </p>
          <p className="mt-2">
            <strong className="text-slate-400">Progression rule:</strong> each week, one thing gets slightly harder.
            Never two. If a week feels heavy, repeat the previous week instead.
          </p>
          <p className="mt-2">
            <strong className="text-slate-400">Golf:</strong> a walked course round replaces any walk day; an 18-hole
            round counts as the long Saturday session. Range swings are welcome extra core work. Keep swings smooth
            rather than maximum-effort during the first weeks.
          </p>
          <p className="mt-2">
            <strong className="text-slate-400">Safety:</strong> stop any exercise causing sharp pain, dizziness or
            chest discomfort, and mention it to your doctor. Muscle soreness the next day is normal.
          </p>
        </section>
      </div>
    </div>
  );
}