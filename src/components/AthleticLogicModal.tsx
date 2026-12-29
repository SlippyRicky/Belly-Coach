import type { Lang } from "../data/exercises";

type Props = {
  open: boolean;
  lang: Lang;
  week: number;
  onClose: () => void;
};

export function AthleticLogicModal({ open, lang, week, onClose }: Props) {
  if (!open) return null;

  const isFr = lang === "fr";

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="athletic-logic-title"
    >
      <div className="w-full max-w-xl max-h-[90dvh] bg-slate-900 border border-slate-700 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl">
        {/* Sticky modal header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-slate-900">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
              {isFr ? `Logique sportive · Semaine ${week}/14` : `Athletic Logic · Week ${week}/14`}
            </p>
            <h2 id="athletic-logic-title" className="text-lg font-bold text-white mt-0.5">
              {isFr
                ? "Comment ce programme transforme votre sangle abdominale"
                : "How This 14-Week Program Works"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm px-3"
            aria-label={isFr ? "Fermer" : "Close"}
          >
            ✕
          </button>
        </div>

        {/* Scrollable 2-page concise paper */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 text-sm text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">
              {isFr
                ? "1. Cibler les différents types de graisse abdominale"
                : "1. Targeting Belly Fat Scientifically"}
            </h3>
            <p>
              {isFr
                ? "La graisse abdominale regroupe deux réalités : la graisse sous-cutanée (sous la peau) et la graisse viscérale (profonde, autour des organes). On ne « brûle » pas localement par des séries interminables de relevés de buste ; on agit sur trois leviers complémentaires :"
                : "Belly fat consists of two distinct layers: subcutaneous fat (just under the skin) and deeper visceral fat (around the organs). Endless sit-ups do not spot-reduce fat; instead, this program combines three evidence-based levers:"}
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-slate-300">
              <li>
                <strong className="text-emerald-300">
                  {isFr ? "Gainage profond (transverse) :" : "Deep corset bracing:"}
                </strong>{" "}
                {isFr
                  ? "les rentrés du ventre, dead bugs et planches tonifient le transverse et les obliques, qui agissent comme une ceinture naturelle."
                  : "stomach pull-ins, dead bugs, and planks strengthen the transverse abdominis and obliques, tightening the natural internal belt."}
              </li>
              <li>
                <strong className="text-emerald-300">
                  {isFr ? "Tai-chi & régulation du cortisol :" : "Tai Chi & cortisol control:"}
                </strong>{" "}
                {isFr
                  ? "un essai clinique randomisé (Siu et al., Annals of Internal Medicine, 2021) a montré sur 543 adultes que le Tai-chi réduit le tour de taille aussi efficacement que la gymnastique classique. La respiration lente du Dan Tian abaisse le cortisol, hormone directement liée au stockage viscéral."
                  : "a landmark 543-adult randomized trial (Siu et al., Annals of Internal Medicine, 2021) showed Tai Chi reduces waist circumference comparably to conventional exercise. Slow Dan Tian breathing lowers cortisol, the stress hormone that drives central fat storage."}
              </li>
              <li>
                <strong className="text-emerald-300">
                  {isFr ? "Grands groupes musculaires :" : "Large-muscle energy demand:"}
                </strong>{" "}
                {isFr
                  ? "les postures du cavalier, squats à la chaise, ponts fessiers et charnières de hanche mobilisent cuisses et fessiers pour augmenter la dépense métabolique tout en protégeant le dos."
                  : "horse stances, chair squats, bridges, and hip hinges recruit large leg and glute muscles to raise metabolic burn without loading the spine."}
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">
              {isFr
                ? "2. Pourquoi 7 jours fixes (et 2 rituels d'ouverture)"
                : "2. The Power of a Stationary Daily Routine"}
            </h3>
            <p>
              {isFr
                ? "L'étude de référence de Lally et al. (2010) montre qu'une habitude quotidienne met en moyenne 66 jours à devenir automatique — et ce mécanisme dépend d'un déclencheur stable (Gollwitzer, « intentions d'implémentation »). C'est pourquoi la semaine ne mélange pas les séances au hasard : chaque jour de la semaine garde sa thématique fixe (Lundi gainage profond, Mardi Tai-chi fluide, Mercredi force globale, Jeudi Tai-chi sur chaise & obliques, Vendredi endurance abdominale, Samedi posture & jambes, Dimanche récupération & rotation golf)."
                : "Habit-formation research (Lally et al., 2010) shows daily behaviors take a median of 66 days to become automatic, driven by cue stability and pre-planned triggers (Gollwitzer's implementation intentions). That is why the 7 sessions stay stationary on Monday–Sunday instead of shuffling randomly: your body and brain learn exactly what each morning brings."}
            </p>
            <p>
              {isFr
                ? "Chaque séance commence par l'un de deux rituels calmes et immuables : le rentré du ventre au sol (lun/mer/ven/dim) ou la respiration du Dan Tian en Tai-chi (mar/jeu/sam). En 2 minutes, vous passez du mode « repos » au mode « séance » sans friction mentale."
                : "Every workout opens with one of two quiet, unchanging rituals: floor stomach pull-ins (Mon/Wed/Fri/Sun) or seated Tai Chi Dan Tian breathing (Tue/Thu/Sat). This 2-minute anchor removes decision fatigue and gets you moving smoothly."}
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-base font-bold text-white">
              {isFr
                ? "3. La progression sur 14 semaines (toujours ≤ 20 min)"
                : "3. The 14-Week Athletic Progression (Always ≤ 20 min)"}
            </h3>
            <p>
              {isFr
                ? "Pour devenir plus exigeant sans jamais dépasser vos 20 minutes du matin, le programme joue sur la densité de travail (plus de temps sous tension et des repos progressivement raccourcis) :"
                : "To steadily increase demand without spilling past your 15–20 minute morning window, the program raises work density—longer holds, slightly more reps, and shorter rest intervals:"}
            </p>
            <div className="rounded-2xl bg-slate-800/70 border border-slate-700/80 p-3 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="font-semibold text-emerald-300">
                  {isFr ? "Semaines 1–2 · Fondation" : "Weeks 1–2 · Foundation"}
                </span>
                <span className="text-slate-400">~13–16 min</span>
              </div>
              <p className="text-slate-300">
                {isFr
                  ? "Apprentissage des gestes, respiration calme, repos complets (20–40 s) pour privilégier la qualité."
                  : "Learn clean form and calm breathing with full rests (20–40s) to build consistency."}
              </p>

              <div className="flex justify-between gap-2 pt-1 border-t border-slate-700/60">
                <span className="font-semibold text-emerald-300">
                  {isFr ? "Semaines 3–5 · Progression" : "Weeks 3–5 · Building"}
                </span>
                <span className="text-slate-400">~13–17 min</span>
              </div>
              <p className="text-slate-300">
                {isFr
                  ? "Les maintiens augmentent (+5 à +10 s) et les repos diminuent de 4 s dès la semaine 4."
                  : "Holds lengthen (+5–10s) and rest periods trim by 4s starting Week 4."}
              </p>

              <div className="flex justify-between gap-2 pt-1 border-t border-slate-700/60">
                <span className="font-semibold text-emerald-300">
                  {isFr ? "Semaines 6–10 · Intermédiaire" : "Weeks 6–10 · Intermediate"}
                </span>
                <span className="text-slate-400">~14–19 min</span>
              </div>
              <p className="text-slate-300">
                {isFr
                  ? "Planches à 25–33 s, équilibre sur une jambe à 25 s, repos raccourcis de 7 s dès la semaine 7."
                  : "Planks reach 25–33s, single-leg Tai Chi holds reach 25s, rests trim by 7s at Week 7."}
              </p>

              <div className="flex justify-between gap-2 pt-1 border-t border-slate-700/60">
                <span className="font-semibold text-emerald-300">
                  {isFr ? "Semaines 11–14 · Avancé" : "Weeks 11–14 · Advanced"}
                </span>
                <span className="text-slate-400">~15–19.3 min</span>
              </div>
              <p className="text-slate-300">
                {isFr
                  ? "Intensité maximale : gainages 35–40 s, posture du cavalier 40 s, repos réduits de 10 s (minimum 12 s)."
                  : "Peak density: 35–40s planks, 40s horse stance, +4 reps, and 10s shorter rests (12s floor)."}
              </p>
            </div>
          </section>

          <section className="space-y-2 pb-2">
            <h3 className="text-base font-bold text-white">
              {isFr ? "4. Règle d'or, golf et récupération" : "4. Pacing, Golf & Recovery"}
            </h3>
            <p>
              {isFr
                ? "Si une semaine vous semble lourde, répétez la semaine précédente : la régularité sur 3 mois bat toujours l'excès d'intensité. Un parcours de golf marché remplace naturellement la séance du jour (cochez simplement « Marquer fait »), et les rotations Tai-chi préparent directement un swing fluide sans tension lombaire."
                : "If a week ever feels too heavy, simply repeat the previous week—long-term consistency beats pushing through fatigue. A walked round of golf counts as your daily slot (tap Mark done), and the Tai Chi waist rotations directly support a smooth, pain-free golf swing."}
            </p>
          </section>
        </div>

        <div className="px-5 py-3 border-t border-slate-800 bg-slate-900 shrink-0">
          <button
            onClick={onClose}
            className="w-full min-h-[46px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
          >
            {isFr ? "Compris, retour au programme" : "Got it, back to plan"}
          </button>
        </div>
      </div>
    </div>
  );
}
