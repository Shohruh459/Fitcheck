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
  if (goal === 'recovery') r = { min: 12, max: 15 };
  else if (goal === 'build_muscle') r = e.compound ? { min: 8, max: 12 } : { min: 10, max: 15 };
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

export type BodyType = 'underweight' | 'normal' | 'overweight' | 'obese';
export function bodyType(p: Pick<Profile, 'heightCm' | 'weightKg'>): BodyType {
  const b = bmi(p);
  return b < 18.5 ? 'underweight' : b < 25 ? 'normal' : b < 30 ? 'overweight' : 'obese';
}

/** Tana turiga qarab maqsad tavsiyasi (foydalanuvchi baribir o'zi tanlaydi). */
export const suggestGoal = (t: BodyType): Goal | undefined =>
  t === 'underweight' ? 'build_muscle' : t === 'overweight' || t === 'obese' ? 'lose_fat' : undefined;

export const BODY_NOTES_UZ: Record<BodyType, string[]> = {
  underweight: [
    "Vazningiz me'yoridan past. Massa uchun mashqdan tashqari kunlik ovqat kaloriyasi sarfdan biroz (taxminan 300–500 kkal) ko'p bo'lishi kerak. Mashq o'zi yetmaydi.",
    "Kuch mashqlariga e'tibor bering, kardioni kam qiling (haftasiga 1–2 yengil yurish). Sababsiz ozg'inlik bo'lsa shifokorga ko'rining.",
  ],
  normal: [],
  overweight: [
    "Vazn me'yoridan biroz yuqori. Ozish uchun mashqdan tashqari ovqat kaloriyasi sarfdan biroz (taxminan 300–500 kkal) kam bo'lishi kerak. Haftasiga 0,5 kg atrofida ozish xavfsiz.",
  ],
  obese: [
    "Vazn yuqori: sakrash va zarbali mashqlar berilmaydi, sekin boshlanadi. Shifokor bilan maslahatlashing. Hatto 5% vazn yo'qotish salomatlikka katta foyda beradi.",
    "Haftasiga 0,5–1 kg dan tezroq ozishga urinmang.",
  ],
};

export const cardioFor = (goal: Goal, t: BodyType): string => {
  if (goal === 'recovery') return "Kardio: har kuni 10–20 daqiqa yengil yurish, shifokor ruxsati bilan. Asta-sekin oshiring.";
  if (goal === 'lose_fat' || t === 'overweight' || t === 'obese')
    return "Kardio: haftasiga 150 daqiqa tez yurish (masalan, 5 kun × 30 daqiqa). Sakramasdan, bo'g'imlarga yumshoq.";
  if (goal === 'build_muscle' || t === 'underweight')
    return "Kardio: haftasiga 1–2 marta 20 daqiqa yengil yurish, yurak uchun. Ko'p kardio massaga xalaqit beradi.";
  return "Kardio: haftasiga 2–3 marta 20–30 daqiqa yurish yoki yengil yugurish.";
};

/** Bosqichma-bosqich o'sish: sizga moslab asta-sekin murakkablashadi. */
export const PHASES = [
  { titleUz: '1-bosqich: Moslashish (1–2 hafta)', textUz: "Kam set, yengil yuk. Maqsad: texnikani o'rganish va tananing ko'nikishi. Mushak og'rig'i normal, o'tkir og'riq normal emas." },
  { titleUz: '2-bosqich: Asosiy (3–6 hafta)', textUz: "Setlar ko'payadi. Barcha setlarda yuqori takrorga yetsangiz, og'irlikni 2,5–5% oshiring." },
  { titleUz: "3-bosqich: Rivojlanish (7–12 hafta)", textUz: "Yuk va qiyinlik sekin oshadi. 12-haftadan keyin ilova yangi, murakkabroq reja tavsiya qiladi. Har 8 haftada bir hafta yengil mashq qiling (deload)." },
];
