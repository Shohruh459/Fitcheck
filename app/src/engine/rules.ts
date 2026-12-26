import { Exercise, Experience, Goal, Muscle, Profile } from './types';

/**
 * Ilovaning barcha raqamli qoidalari. Mutaxassis tuzatish kiritsa, shu fayl o'zgaradi.
 * Asos: ACSM kuch mashqlari ko'rsatmalari, JSST jismoniy faollik tavsiyasi (haftasiga 150 daqiqa),
 * ISSN oqsil va kreatin bo'yicha xulosalari, Mifflin–St Jeor formulasi.
 */
export const MUSCLES: Muscle[] = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves', 'core'];
export const MUSCLE_NAME: Record<Muscle | 'mobility', string> = {
  chest: "Ko'krak", back: 'Orqa', shoulders: 'Yelka', biceps: 'Biceps', triceps: 'Triceps', quads: 'Son oldi',
  hamstrings: 'Son orqasi', glutes: 'Dumba', calves: 'Boldir', core: 'Qorin va bel', mobility: 'Isinish',
};
export const GOAL_NAME: Record<Goal, string> = { lose_fat: 'Ozish', build_muscle: "Massa olish", general: 'Umumiy shakl', recovery: 'Tiklanish' };
export const WEEKDAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];

/** O'rtacha mashg'ulotdan (3 set) keyingi to'liq tiklanish, soat. */
export const RECOVERY_BASE: Record<Muscle, number> = {
  chest: 56, back: 56, quads: 56, hamstrings: 56, glutes: 56, shoulders: 46, biceps: 44, triceps: 44, calves: 32, core: 32,
};
/** Rejada bitta mushakka ikki mashg'ulot orasidagi eng kam vaqt. */
export const MIN_GAP_HOURS: Record<Muscle, number> = {
  chest: 48, back: 48, quads: 48, hamstrings: 48, glutes: 48, shoulders: 48, biceps: 48, triceps: 48, calves: 48, core: 48,
};
export const READY_PCT = 85;

export const bmi = (p: Pick<Profile, 'heightCm' | 'weightKg'>) => p.weightKg / (p.heightCm / 100) ** 2;
export type BodyType = 'underweight' | 'normal' | 'overweight' | 'obese';
export const bodyType = (p: Pick<Profile, 'heightCm' | 'weightKg'>): BodyType => {
  const b = bmi(p); return b < 18.5 ? 'underweight' : b < 25 ? 'normal' : b < 30 ? 'overweight' : 'obese';
};
export const BODY_NAME: Record<BodyType, string> = { underweight: 'vazn kam', normal: "vazn me'yorda", overweight: 'vazn biroz ortiq', obese: 'vazn ancha ortiq' };
/** Yuk va oqsil hisobida ortiqcha yog' vazni hisobga olinmaydi. */
export const referenceMass = (p: Pick<Profile, 'heightCm' | 'weightKg'>) => Math.min(p.weightKg, 25 * (p.heightCm / 100) ** 2);

export const suggestGoal = (p: Pick<Profile, 'heightCm' | 'weightKg' | 'age' | 'conditions'>): Goal | undefined => {
  if (p.conditions.includes('pregnancy') || p.age < 18) return undefined;
  const t = bodyType(p); return t === 'underweight' ? 'build_muscle' : t === 'normal' ? undefined : 'lose_fat';
};

export function phaseOf(week: number): 1 | 2 | 3 { return week <= 2 ? 1 : week <= 6 ? 2 : 3; }
export const isDeload = (week: number) => week % 8 === 0;
export const PHASES = [
  { title: 'Moslashish', weeks: '1–2-hafta', text: "Kam set va yengil yuk. Harakatni to'g'ri o'rganamiz." },
  { title: 'Asos', weeks: '3–6-hafta', text: "Setlar ko'payadi, yuk asta oshadi." },
  { title: 'Rivojlanish', weeks: '7-haftadan', text: "Yangi, murakkabroq mashqlar qo'shiladi. Har 8-hafta yengil o'tadi." },
];

export const isCautious = (p: Profile, requiresDoctor: boolean) => requiresDoctor || p.goal === 'recovery' || p.age >= 60 || bmi(p) >= 35;

export function setsFor(e: Exercise, week: number, goal: Goal): number {
  if (goal === 'recovery' || week <= 2 || isDeload(week)) return 2;
  return e.compound || week >= 7 ? 3 : 2;
}
export function rangeFor(e: Exercise, p: Profile, week: number, cautious: boolean): { min: number; max: number } {
  if (e.muscle === 'mobility') return { min: 40, max: 40 };
  if (e.hold) { const base = cautious ? 10 : 15; const add = Math.min(week - 1, 8) * 5; return { min: base + Math.floor(add / 2), max: base + 10 + add }; }
  if (e.perSide && e.muscle === 'core') return { min: 6, max: 10 };
  if (cautious || p.age >= 50) return { min: 12, max: 15 };
  if (e.equipment === 'bodyweight' || e.equipment === 'backpack') return { min: 8, max: 15 };
  if (p.goal === 'build_muscle' && e.compound && week > 2) return { min: 8, max: 12 };
  return { min: 10, max: 15 };
}
export function restFor(e: Exercise, p: Profile, cautious: boolean): number {
  if (e.muscle === 'mobility') return 0;
  const base = e.compound ? (p.goal === 'build_muscle' ? 120 : 90) : 60;
  return base + (cautious ? 30 : 0);
}
export const maxLevel = (exp: Experience, week: number, cautious: boolean): 1 | 2 =>
  !cautious && (week >= 7 || (exp === 'returning' && week >= 3)) ? 2 : 1;
