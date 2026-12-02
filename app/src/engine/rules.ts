import { Exercise, Goal, Muscle, Profile } from './types';

/**
 * Barcha ilmiy qoidalar shu yerda. Trener tasdig'idan keyin faqat shu fayl o'zgaradi.
 * Manbalar (umumiy qabul qilingan ko'rsatmalar): ACSM, ISSN, Schoenfeld va boshq. meta-tahlillari.
 */
export const RECOVERY_HOURS: Record<Muscle, { min: number; ideal: number }> = {
  chest: { min: 48, ideal: 72 },
  back: { min: 48, ideal: 72 },
  quads: { min: 48, ideal: 72 },
  hamstrings: { min: 48, ideal: 72 },
  glutes: { min: 48, ideal: 72 },
  shoulders: { min: 48, ideal: 48 },
  biceps: { min: 48, ideal: 48 },
  triceps: { min: 48, ideal: 48 },
  calves: { min: 24, ideal: 48 },
  core: { min: 24, ideal: 48 },
};

export const MUSCLE_NAME_UZ: Record<Muscle, string> = {
  chest: "Ko'krak", back: 'Orqa', shoulders: 'Yelka', biceps: 'Biceps', triceps: 'Triceps',
  quads: 'Son old (quadriceps)', hamstrings: 'Son orqa', glutes: 'Dumba', calves: 'Boldir', core: 'Qorin / core',
};

/** Setlar orasidagi dam (soniya): murakkab mashqlar uzoqroq. */
export const restSeconds = (e: Exercise) => (e.compound ? 120 : 75);

/** Takror oralig'i maqsad va yoshga qarab. */
export function repRange(e: Exercise, goal: Goal, profile: Pick<Profile, 'age'>) {
  let r: { min: number; max: number };
  if (goal === 'build_muscle') r = e.compound ? { min: 8, max: 12 } : { min: 10, max: 15 };
  else if (goal === 'lose_fat') r = { min: 12, max: 15 };
  else r = e.compound ? { min: 10, max: 12 } : { min: 12, max: 15 };
  // 50+ yoshda yengilroq yuk, ko'proq takror
  if (profile.age >= 50) r = { min: Math.max(r.min, 12), max: Math.max(r.max, 15) };
  return r;
}

export const holdRange = () => ({ min: 20, max: 45 });

/** Boshlovchilar: 2 hafta moslashish (kam set), keyin oddiy. */
export const sets = (e: Exercise) => ({
  adaptation: 2,
  normal: e.compound ? 3 : 2,
});

export const ADAPTATION_WEEKS = 2;

export const LOAD_GUIDE_UZ =
  "Boshlang'ich og'irlikni shunday tanlang: belgilangan takrorni bajarganda oxirgi 1–2 takror qiyin bo'lsin, lekin texnika buzilmasin. " +
  "Birinchi 2 hafta yengil boshlang. Agar barcha setlarda yuqori takrorga qiyinchiliksiz yetsangiz, keyingi mashg'ulotda og'irlikni 2,5–5% oshiring.";

export const GENERAL_NOTES_UZ = [
  "Har mashg'ulotdan oldin 5–8 daqiqa yengil isinish (aylanma harakatlar, yengil yurish) qiling.",
  "Bir mushak guruhi uchun mashg'ulotlar orasida kamida 48 soat dam bering. O'sish aynan dam paytida bo'ladi.",
  "Og'riq (mushak charchog'i emas, o'tkir og'riq) sezsangiz, shu mashqni to'xtating.",
  "Uyqu (7–9 soat), yetarli oqsil va suv mashqdan kam ahamiyatli emas.",
];

export const RECOMMENDED_DAYS = { min: 2, max: 5 };

export const bmi = (p: Pick<Profile, 'heightCm' | 'weightKg'>) =>
  p.weightKg / Math.pow(p.heightCm / 100, 2);
