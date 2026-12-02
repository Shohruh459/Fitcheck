import { conditionById } from '../data/conditions';
import { EXERCISES } from '../data/exercises';
import {
  ADAPTATION_WEEKS, BODY_NOTES_UZ, GENERAL_NOTES_UZ, LOAD_GUIDE_UZ, PHASES, RECOMMENDED_DAYS,
  RECOVERY_HOURS, bmi, bodyType, cardioFor, holdRange, repRange, restSeconds, sets, suggestGoal,
} from './rules';
import { Exercise, Muscle, Place, Plan, PlanItem, Profile, Session } from './types';

type Slot = { muscle: Muscle; count: number };
type DayTemplate = { nameUz: string; slots: Slot[] };

const FULL_BODY: Slot[] = [
  { muscle: 'quads', count: 1 }, { muscle: 'chest', count: 1 }, { muscle: 'back', count: 1 },
  { muscle: 'shoulders', count: 1 }, { muscle: 'glutes', count: 1 }, { muscle: 'core', count: 1 },
];
const UPPER: Slot[] = [
  { muscle: 'chest', count: 1 }, { muscle: 'back', count: 1 }, { muscle: 'shoulders', count: 1 },
  { muscle: 'biceps', count: 1 }, { muscle: 'triceps', count: 1 },
];
const LOWER: Slot[] = [
  { muscle: 'quads', count: 1 }, { muscle: 'hamstrings', count: 1 }, { muscle: 'glutes', count: 1 },
  { muscle: 'calves', count: 1 }, { muscle: 'core', count: 1 },
];
const PUSH: Slot[] = [
  { muscle: 'chest', count: 2 }, { muscle: 'shoulders', count: 1 }, { muscle: 'triceps', count: 1 },
];
const PULL: Slot[] = [{ muscle: 'back', count: 2 }, { muscle: 'biceps', count: 2 }];
const LEGS: Slot[] = [
  { muscle: 'quads', count: 1 }, { muscle: 'hamstrings', count: 1 }, { muscle: 'glutes', count: 1 },
  { muscle: 'calves', count: 1 }, { muscle: 'core', count: 1 },
];

/** Hafta kunlari: 0 = Dushanba. Mushaklarga dam berish uchun kunlar oralatib tanlangan. */
export const SCHEDULES: Record<number, { weekday: number; day: DayTemplate }[]> = {
  2: [
    { weekday: 0, day: { nameUz: "To'liq tana A", slots: FULL_BODY } },
    { weekday: 3, day: { nameUz: "To'liq tana B", slots: FULL_BODY } },
  ],
  3: [
    { weekday: 0, day: { nameUz: "To'liq tana A", slots: FULL_BODY } },
    { weekday: 2, day: { nameUz: "To'liq tana B", slots: FULL_BODY } },
    { weekday: 4, day: { nameUz: "To'liq tana C", slots: FULL_BODY } },
  ],
  4: [
    { weekday: 0, day: { nameUz: 'Tana yuqorisi A', slots: UPPER } },
    { weekday: 1, day: { nameUz: 'Tana pastki qismi A', slots: LOWER } },
    { weekday: 3, day: { nameUz: 'Tana yuqorisi B', slots: UPPER } },
    { weekday: 4, day: { nameUz: 'Tana pastki qismi B', slots: LOWER } },
  ],
  5: [
    { weekday: 0, day: { nameUz: "Itarish (ko'krak, yelka, triceps)", slots: PUSH } },
    { weekday: 1, day: { nameUz: 'Tortish (orqa, biceps)', slots: PULL } },
    { weekday: 2, day: { nameUz: 'Oyoq', slots: LEGS } },
    { weekday: 4, day: { nameUz: 'Tana yuqorisi', slots: UPPER } },
    { weekday: 5, day: { nameUz: 'Tana pastki qismi', slots: LOWER } },
  ],
};

const placeAllows = (e: Exercise, place: Place) => place === 'gym' || e.equipment === 'bodyweight';

export function buildPlan(profile: Profile): Plan {
  const notes: string[] = [...GENERAL_NOTES_UZ, LOAD_GUIDE_UZ];
  const messages: string[] = [];
  const skipped: Plan['skippedMuscles'] = [];

  // ---- Xavfsizlik ----
  const activeConds = profile.conditions.map(conditionById);
  const recovering = profile.goal === 'recovery';
  const requiresDoctor = recovering || activeConds.some((c) => c.requiresDoctor);
  const bt = bodyType(profile);
  notes.push(...BODY_NOTES_UZ[bt]);
  const suggested = suggestGoal(bt);
  const suggestedGoal = suggested && suggested !== profile.goal && !recovering ? suggested : undefined;
  if (requiresDoctor) {
    messages.push(
      "Sog'liq holatingiz yoki tiklanish maqsadingiz sababli mashqdan oldin shifokor ruxsati kerak. Ruxsatsiz bu rejani boshlamang."
    );
  }
  activeConds.forEach((c) => messages.push(`${c.nameUz}: ${c.adviceUz}`));
  if (profile.age < 16) messages.push("16 yoshdan kichiklar mashqni kattalar yoki trener nazoratida qilsin.");
  if (profile.age >= 60) messages.push("60 yoshdan keyin mashqni boshlashdan oldin shifokor ko'rigidan o'tish tavsiya etiladi.");
  if (bmi(profile) >= 35) messages.push("Tana vazni indeksi yuqori: sakrash va zarbali mashqlardan saqlaning, sekin boshlang. Shifokor bilan maslahatlashing.");

  // ---- Kunlar soni ----
  let days = Math.round(profile.daysPerWeek);
  if (days < RECOMMENDED_DAYS.min) days = RECOMMENDED_DAYS.min;
  if (days > RECOMMENDED_DAYS.max) {
    days = RECOMMENDED_DAYS.max;
    notes.push("Boshlovchilar uchun haftasiga 5 kundan ko'p mashq tavsiya etilmaydi, reja 5 kunga moslandi.");
  }
  if (requiresDoctor && days > 3) {
    days = 3;
    notes.push("Sog'liq holatingiz sababli reja haftasiga 3 kun bilan cheklandi.");
  }

  // ---- Mashqlarni saralash ----
  const usable = (e: Exercise) =>
    placeAllows(e, profile.place) && !e.avoid.some((c) => profile.conditions.includes(c));
  const cautionScore = (e: Exercise) => e.caution.filter((c) => profile.conditions.includes(c)).length;
  const heavy = requiresDoctor || profile.age >= 50 || bt === 'obese';

  const sessions: Session[] = SCHEDULES[days].map(({ weekday, day }, dayIndex) => {
    const items: PlanItem[] = [];
    for (const slot of day.slots) {
      let candidates = EXERCISES.filter((e) => e.muscle === slot.muscle && usable(e));
      // Sog'liq holati bor yoki 50+ bo'lsa, faqat 1-qiyinlik darajasi
      if (heavy) {
        const easy = candidates.filter((e) => e.difficulty === 1);
        if (easy.length) candidates = easy;
      }
      candidates.sort(
        (a, b) =>
          cautionScore(a) - cautionScore(b) ||
          Number(b.compound) - Number(a.compound) ||
          a.difficulty - b.difficulty ||
          a.id.localeCompare(b.id)
      );
      if (!candidates.length) {
        skipped.push({
          muscle: slot.muscle,
          reasonUz: "Sizning sog'liq holatingiz va jihozingizga mos xavfsiz mashq topilmadi.",
        });
        continue;
      }
      // Eng kam ogohlantirishli mashqlar orasidan kun bo'yicha aylantirib tanlaymiz
      const best = cautionScore(candidates[0]);
      const pool = candidates.filter((e) => cautionScore(e) === best);
      const picked: Exercise[] = [];
      for (let k = 0; k < slot.count && k < pool.length; k++) {
        picked.push(pool[(dayIndex + k) % pool.length]);
      }
      const unique = [...new Set(picked)];
      for (const e of unique) {
        const s = sets(e);
        items.push({
          exercise: e,
          setsAdaptation: s.adaptation,
          setsNormal: recovering ? 2 : s.normal,
          ...(e.isHold ? { holdSeconds: holdRange() } : { reps: repRange(e, profile.goal, profile) }),
          restSec: restSeconds(e) + (recovering ? 30 : 0),
          warnings: e.caution
            .filter((c) => profile.conditions.includes(c))
            .map((c) => conditionById(c).cautionUz),
        });
      }
    }
    return { weekday, nameUz: day.nameUz, items };
  });

  notes.push(`Birinchi ${ADAPTATION_WEEKS} hafta moslashish davri: har mashqda kamroq set qiling, texnikaga e'tibor bering.`);
  return {
    sessions, notesUz: notes, safety: { requiresDoctor, messagesUz: messages }, skippedMuscles: skipped,
    bodyType: bt, suggestedGoal, cardioUz: cardioFor(profile.goal, bt), phases: PHASES,
  };
}

/**
 * Har bir mushak uchun mashg'ulotlar oralig'i minimal dam soatidan kam emasligini tekshiradi.
 * Hafta aylanadi (juma -> keyingi dushanba). Buzilishlar ro'yxatini qaytaradi.
 */
export function checkRecovery(sessions: Session[]) {
  const violations: { muscle: Muscle; hours: number }[] = [];
  const byMuscle = new Map<Muscle, number[]>();
  for (const s of sessions) {
    const trained = new Set<Muscle>();
    s.items.forEach((i) => trained.add(i.exercise.muscle));
    trained.forEach((m) => byMuscle.set(m, [...(byMuscle.get(m) ?? []), s.weekday]));
  }
  byMuscle.forEach((wd, muscle) => {
    const sorted = [...wd].sort((a, b) => a - b);
    if (sorted.length < 2) return;
    for (let i = 0; i < sorted.length; i++) {
      const next = sorted[(i + 1) % sorted.length];
      let gap = next - sorted[i];
      if (gap <= 0) gap += 7;
      const hours = gap * 24;
      if (hours < RECOVERY_HOURS[muscle].min) violations.push({ muscle, hours });
    }
  });
  return violations;
}
