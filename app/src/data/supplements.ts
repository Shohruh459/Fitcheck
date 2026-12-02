export interface Supplement {
  id: string;
  nameUz: string;
  /** Dalil darajasi */
  evidence: 'kuchli' | "o'rtacha";
  whatUz: string;
  whoUz: string;
  doseUz: string;
  cautionUz: string;
}

// DIQQAT: shifokor/trener tekshiruvidan o'tmagan (reviewed: false). Reklama yoki sotuv yo'q.
export const SUPPLEMENTS_INTRO_UZ =
  "Avval uyqu, to'g'ri ovqatlanish va mashq. Qo'shimchalar ikkinchi darajali va majburiy emas. " +
  "Bu tibbiy maslahat emas: surunkali kasalligingiz bo'lsa yoki dori ichsangiz, qabul qilishdan oldin shifokorga murojaat qiling.";

export const SUPPLEMENTS: Supplement[] = [
  {
    id: 'protein', nameUz: 'Oqsil (protein)', evidence: 'kuchli',
    whatUz: "Mushak tiklanishi va o'sishi uchun asosiy qurilish materiali. Kunlik oqsilni oddiy ovqatdan (go'sht, tuxum, tvorog, dukkaklilar) olish mumkin.",
    whoUz: "Ovqatdan yetarli oqsil ololmayotganlar.",
    doseUz: "Kuniga taxminan 1,4–2,0 g/kg tana vazni (jami, ovqat bilan birga).",
    cautionUz: "Buyrak kasalligida shifokor maslahati shart.",
  },
  {
    id: 'creatine', nameUz: 'Kreatin monogidrat', evidence: 'kuchli',
    whatUz: "Kuch va mushak hajmini oshirishda eng ko'p o'rganilgan qo'shimcha.",
    whoUz: "Kuch mashqi qiladigan sog'lom kattalar.",
    doseUz: "Kuniga 3–5 g, har kuni, vaqti ahamiyatsiz. Ko'p suv iching.",
    cautionUz: "Buyrak kasalligi, homiladorlik va emizish davrida shifokorsiz ichmang.",
  },
  {
    id: 'vitd', nameUz: 'D vitamini', evidence: "o'rtacha",
    whatUz: "Suyak va mushak salomatligi uchun. Qish oylarida va quyoshda kam bo'lganlarda yetishmovchilik ko'p uchraydi.",
    whoUz: "Qon tahlilida yetishmovchilik aniqlanganlar yoki quyoshda kam bo'ladiganlar.",
    doseUz: "Aniq doza uchun avval qon tahlilini (25-OH D) topshiring. Odatda kunlik 600–2000 XB.",
    cautionUz: "Yuqori dozani shifokorsiz uzoq ichmang (xavfsiz yuqori chegara kuniga 4000 XB).",
  },
  {
    id: 'omega3', nameUz: 'Omega-3 (baliq yog\'i)', evidence: "o'rtacha",
    whatUz: "Yurak va bo'g'imlar salomatligi uchun. Haftada 2 marta yog'li baliq (skumbriya, losos) yeyilsa, kapsula shart emas.",
    whoUz: "Baliq yemaydiganlar.",
    doseUz: "Kuniga taxminan 250–500 mg EPA+DHA.",
    cautionUz: "Qon suyultiruvchi dori ichsangiz shifokor bilan maslahatlashing.",
  },
  {
    id: 'caffeine', nameUz: 'Kofein', evidence: 'kuchli',
    whatUz: "Mashqdan oldin energiya va diqqatni oshirishi mumkin (kofe, choy).",
    whoUz: "Sog'lom kattalar, mashqdan 30–60 daqiqa oldin.",
    doseUz: "3–6 mg/kg, lekin kuniga 400 mg dan oshmasin. Uyquga 6–8 soat qolganda ichmang.",
    cautionUz: "Yuqori qon bosimi, yurak ritmi buzilishi, homiladorlikda cheklang yoki shifokorga murojaat qiling.",
  },
];
