import { Condition } from '../engine/types';

// Tibbiy matnlar mutaxassis tekshiruvidan o'tishi kerak: docs/MUTAXASSIS-UCHUN.md
export const CONDITIONS: Condition[] = [
  { id: 'disc', name: "Bel churrasi (disk)", requiresDoctor: true,
    advice: "Belni egib yuk ko'tarish va qorinni bukish mashqlari rejadan olib tashlandi. O'rniga belni ushlab turadigan yengil mashqlar bor. Og'riq oyoqqa tarqalsa yoki uvishsa, mashqni to'xtatib shifokorga boring.",
    caution: "Belni to'g'ri tuting va eng yengil yukdan boshlang. Og'riq bo'lsa darhol to'xtating." },
  { id: 'knee', name: "Tizza og'rig'i", requiresDoctor: false,
    advice: "Tizzaga og'ir tushadigan mashqlar olib tashlandi. Dumba va son orqasini kuchaytirish tizzani himoya qiladi.",
    caution: "Faqat og'riqsiz chuqurlikkacha tushing. Tizza ichkariga ketmasin." },
  { id: 'shoulder', name: "Yelka og'rig'i", requiresDoctor: false,
    advice: "Boshdan yuqoriga bosish mashqlari olib tashlandi. Kurak va orqa yelka mashqlari qoldirildi.",
    caution: "Yengil yuk oling, harakatni og'riqsiz oraliqda bajaring." },
  { id: 'neck', name: "Bo'yin og'rig'i", requiresDoctor: false,
    advice: "Bo'yinni zo'riqtiradigan mashqlar olib tashlandi. Har mashqda yelkani quloqqa ko'tarmang.",
    caution: "Bo'yinni bo'sh va gavda bilan bir chiziqda tuting." },
  { id: 'hypertension', name: "Yuqori qon bosimi", requiresDoctor: true,
    advice: "Hech qachon nafasni ushlab kuchanmang: ko'tarishda nafas chiqaring. Yuk yengil, takror ko'proq. Mashqdan oldin bosim 180/110 dan yuqori bo'lsa mashq qilmang.",
    caution: "Nafasni ushlab turmang. Bosh aylansa darhol o'tirib dam oling." },
  { id: 'heart', name: "Yurak kasalligi", requiresDoctor: true,
    advice: "Faqat kardiolog ruxsati bilan. Mashq paytida bemalol gapira oladigan holatda bo'ling.",
    caution: "Ko'krak og'rig'i, nafas qisishi yoki yurak notekis urishida darhol to'xtang." },
  { id: 'diabetes', name: "Qandli diabet", requiresDoctor: true,
    advice: "Mashqdan oldin va keyin qand miqdorini o'lchang. Yoningizda tez so'riladigan shirinlik bo'lsin. Oyoq kiyimingiz qulay bo'lsin va oyog'ingizni tekshirib turing.",
    caution: "Titroq, terlash yoki holsizlik sezsangiz to'xtab, qandni o'lchang." },
  { id: 'kidney', name: "Buyrak kasalligi", requiresDoctor: true,
    advice: "Oqsil va suv miqdorini faqat shifokor belgilaydi. Shuning uchun ilova sizga bu raqamlarni bermaydi.",
    caution: "O'zingizni zo'riqtirmang." },
  { id: 'surgery', name: "Yaqinda operatsiya bo'lgan", requiresDoctor: true,
    advice: "Mashqni faqat jarroh yoki reabilitolog ruxsat bergan muddatdan keyin boshlang.",
    caution: "Operatsiya joyida tortilish yoki og'riq sezsangiz to'xtating." },
  { id: 'pregnancy', name: "Homiladorlik", requiresDoctor: true,
    advice: "Shifokor ruxsati shart. Chalqancha va qorin bilan yotib bajariladigan mashqlar olib tashlandi. Qon ketishi, qorin og'rig'i yoki bosh aylanishida darhol to'xtab, shifokorga boring.",
    caution: "Bemalol gapira oladigan sur'atda bajaring, muvozanat uchun tayanchdan foydalaning." },
];
export const conditionById = (id: string) => CONDITIONS.find((c) => c.id === id)!;

export const RED_FLAGS = [
  "Ko'krakda og'riq yoki siqilish",
  "Kuchli bosh aylanishi yoki hushdan ketish",
  "Odatdagidan kuchli nafas qisishi",
  "Oyoq yoki qo'lga tarqaladigan og'riq, uvishish",
  "Bo'g'imda to'satdan o'tkir og'riq yoki shish",
];
