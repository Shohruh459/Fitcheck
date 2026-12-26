import { bmi, referenceMass } from './rules';
import { Goal, Profile, WeightLog } from './types';

export interface Targets { kcal: number; protein: number; fat: number; carbs: number; waterL: number | null; tdee: number; effectiveGoal: Goal; note: string }
export type NutritionResult = { ok: true; targets: Targets } | { ok: false; reason: string };

const ACT = { sedentary: 1.3, moderate: 1.45, active: 1.65 } as const;

/** Vazn o'zgarishiga qarab kaloriyani tuzatish (oxirgi 2–5 hafta). */
export function trendAdjust(goal: Goal, weights: WeightLog[]): { kcal: number; note: string } {
  const none = { kcal: 0, note: '' }; if (weights.length < 2) return none;
  const last = weights[weights.length - 1], from = weights.find((w) => +new Date(last.date) - +new Date(w.date) <= 35 * 864e5)!;
  const weeks = (+new Date(last.date) - +new Date(from.date)) / (7 * 864e5); if (weeks < 2) return none;
  const rate = ((last.kg - from.kg) / from.kg / weeks) * 100;
  if (goal === 'lose_fat') {
    if (rate < -1) return { kcal: 200, note: "Vazn juda tez tushyapti, mushak yo'qolmasligi uchun kaloriya biroz oshirildi." };
    if (rate > -0.15) return { kcal: -150, note: "Vazn joyida turibdi, kaloriya biroz kamaytirildi." };
  }
  if (goal === 'build_muscle') {
    if (rate < 0.1) return { kcal: 150, note: "Vazn oshmayapti, kaloriya biroz oshirildi." };
    if (rate > 0.6) return { kcal: -150, note: "Vazn tez oshyapti, ortiqcha yog' yig'ilmasligi uchun kaloriya biroz kamaytirildi." };
  }
  return none;
}

export function nutrition(p: Profile, weights: WeightLog[] = []): NutritionResult {
  if (p.age < 18) return { ok: false, reason: "18 yoshgacha kaloriya hisoblash kerak emas: tana o'smoqda. Kuniga 3 mahal to'yib, xilma-xil ovqatlaning." };
  if (p.conditions.includes('pregnancy')) return { ok: false, reason: "Homiladorlikda ovqat miqdorini shifokoringiz belgilaydi. Ozish yoki kaloriya cheklash mumkin emas." };
  if (p.conditions.includes('kidney')) return { ok: false, reason: "Buyrak kasalligida oqsil, tuz va suv miqdorini faqat shifokor belgilaydi." };
  let goal = p.goal, note = '';
  if (goal === 'lose_fat' && bmi(p) < 20) { goal = 'general'; note = "Vazningiz ozish uchun yetarlicha past. Kaloriya kamaytirilmadi, vaznni saqlash hisoblandi."; }
  const bmr = 10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'male' ? 5 : -161);
  const tdee = bmr * (ACT[p.activity] + 0.025 * p.daysPerWeek);
  let kcal = goal === 'lose_fat' ? tdee - Math.min(500, tdee * 0.18) : goal === 'build_muscle' ? tdee + Math.min(350, tdee * 0.12) : tdee;
  const adj = trendAdjust(goal, weights); kcal += adj.kcal; note = [note, adj.note].filter(Boolean).join(' ');
  kcal = Math.max(kcal, bmr, p.sex === 'male' ? 1500 : 1200);
  const ref = referenceMass(p), protein = Math.round(ref * (goal === 'lose_fat' ? 1.8 : goal === 'build_muscle' ? 1.7 : 1.4)), fat = Math.round(Math.max(ref * 0.8, (kcal * 0.27) / 9));
  const round = Math.round(kcal / 10) * 10;
  const waterL = p.conditions.includes('heart') ? null : Math.round(Math.min(3.5, p.weightKg * 0.032) * 10) / 10;
  return { ok: true, targets: { kcal: round, protein, fat, carbs: Math.max(0, Math.round((round - protein * 4 - fat * 9) / 4)), waterL, tdee: Math.round(tdee / 10) * 10, effectiveGoal: goal, note } };
}
