import { nutrition } from './nutrition';
import { Profile } from './types';

export type Verdict = 'fit' | 'maybe' | 'doctor' | 'no';
export const VERDICT_NAME: Record<Verdict, string> = { fit: 'Sizga mos', maybe: 'Kerak bo\'lsa', doctor: 'Avval shifokor', no: 'Tavsiya etilmaydi' };
export interface SupplementAdvice { id: string; name: string; what: string; dose: string; verdict: Verdict; why: string }

/** Har bir qo'shimcha foydalanuvchi holatiga qarab baholanadi. Reklama va sotuv yo'q. */
export function supplements(p: Profile): SupplementAdvice[] {
  const has = (...c: string[]) => c.some((x) => p.conditions.includes(x as never)), minor = p.age < 18, n = nutrition(p);
  const doc = (why: string) => ({ verdict: 'doctor' as const, why }), no = (why: string) => ({ verdict: 'no' as const, why });
  return [
    { id: 'protein', name: 'Oqsil kukuni', what: "Oddiy ovqatdagi oqsilning qulay shakli. Sehrli emas, shunchaki qulay.", dose: n.ok ? `Kunlik maqsad ${n.targets.protein} g. Ovqatdan yetmagan qismini to'ldiradi, odatda 20–30 g.` : "Miqdorni shifokor belgilaydi.",
      ...(has('kidney') ? doc("Buyrak kasalligida oqsil cheklanadi.") : has('pregnancy') ? doc("Homiladorlikda faqat shifokor ruxsati bilan.") : minor ? no("18 yoshgacha oddiy ovqat yetarli.") : { verdict: 'maybe' as const, why: "Avval tuxum, go'sht, tvorog va dukkaklilardan oling. Yetmasa, qo'shing." }) },
    { id: 'creatine', name: 'Kreatin monogidrat', what: "Kuch va mushak uchun eng ko'p o'rganilgan qo'shimcha.", dose: "Kuniga 3–5 g, har kuni, istalgan vaqtda.",
      ...(has('kidney') ? no("Buyrak kasalligida mumkin emas.") : has('pregnancy') ? no("Homiladorlikda xavfsizligi yetarli o'rganilmagan.") : minor ? no("18 yoshgacha tavsiya etilmaydi.") : has('heart', 'hypertension', 'diabetes', 'surgery') ? doc("Doimiy dori ichsangiz, avval shifokordan so'rang.") : p.goal === 'build_muscle' || p.goal === 'general' ? { verdict: 'fit' as const, why: "Birinchi 6–8 hafta muntazam mashqdan keyin qo'shsangiz bo'ladi." } : { verdict: 'maybe' as const, why: "Kuchni saqlashga yordam beradi. Suv hisobiga vazn 1–2 kg oshishi mumkin." }) },
    { id: 'vitd', name: 'D vitamini', what: "Suyak va mushak uchun. Quyoshda kam bo'ladiganlarda ko'pincha yetishmaydi.", dose: "Kattalarga odatda kuniga 600–800 XB. Ko'proq miqdor faqat tahlil natijasi bilan.",
      ...(has('kidney') ? doc("Buyrak kasalligida dozani shifokor belgilaydi.") : has('pregnancy') || minor ? doc("Dozani shifokor belgilaydi.") : { verdict: 'maybe' as const, why: "Avval qonda D vitamini tahlilini topshiring." }) },
    { id: 'omega3', name: 'Omega-3', what: "Baliq yog'i. Yurak va qon tomirlar uchun.", dose: "Kuniga 250–500 mg EPA va DHA yoki haftasiga ikki marta yog'li baliq.",
      ...(has('heart', 'surgery', 'pregnancy') ? doc("Qon suyultiruvchi dori yoki operatsiya bo'lsa, avval shifokordan so'rang.") : { verdict: 'maybe' as const, why: "Baliqni kam yesangiz foydali." }) },
    { id: 'caffeine', name: 'Kofein (qahva, choy)', what: "Mashqdan oldin tetiklik beradi.", dose: `Mashqdan 45 daqiqa oldin 1–2 piyola qahva (${Math.min(200, Math.round((p.weightKg * 2) / 10) * 10)} mg gacha). Kuniga 400 mg dan oshmasin.`,
      ...(has('heart', 'hypertension') ? no("Bosim va yurak urishini oshiradi.") : has('pregnancy') ? doc("Homiladorlikda kuniga 200 mg dan oshmasligi kerak.") : minor ? no("18 yoshgacha energetik ichimliklar mumkin emas.") : { verdict: 'maybe' as const, why: "Uyqudan 8 soat oldin to'xtating, aks holda tiklanish yomonlashadi." }) },
    { id: 'burners', name: "Yog' yoqarlar, gormonlar", what: "Internetda ko'p reklama qilinadi.", dose: "Yo'q.", ...no("Foydasi isbotlanmagan yoki sog'liq uchun xavfli. Pulingizni ovqatga sarflang.") },
  ];
}
