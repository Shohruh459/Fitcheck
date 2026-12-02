import { Condition } from '../engine/types';

// DIQQAT: bu matnlar trener/shifokor tomonidan tekshirilishi shart (reviewed: false).
export const CONDITIONS: Condition[] = [
  {
    id: 'disc',
    nameUz: "Bel churrasi / disk muammosi",
    requiresDoctor: true,
    adviceUz:
      "Avval shifokor yoki reabilitolog ruxsatini oling. Umurtqani egib og'ir yuk ko'tarmang. Core (tana markazi) va dumba mashqlari foydali, lekin faqat og'riqsiz.",
    cautionUz:
      "Bel churrasida bu mashqni juda yengil og'irlik bilan, orqani to'g'ri tutib qiling. Og'riq bo'lsa darhol to'xtating.",
  },
  {
    id: 'knee',
    nameUz: "Tizza og'rig'i",
    requiresDoctor: false,
    adviceUz:
      "Chuqur cho'kkalash va sakrashdan saqlaning. Tizza oldinga o'tib ketmasin. Dumba va son orqa mushaklarini mustahkamlash foydali.",
    cautionUz:
      "Tizza og'rig'ida harakat amplitudasini kichraytiring, og'riq chiqsa to'xtating.",
  },
  {
    id: 'shoulder',
    nameUz: "Yelka og'rig'i",
    requiresDoctor: false,
    adviceUz:
      "Qo'lni bosh ustiga ko'tarib bosadigan mashqlardan saqlaning. Orqa yelka va kurak mushaklarini mustahkamlash foydali.",
    cautionUz:
      "Yelka og'rig'ida yengil og'irlik oling va qo'lni yelka chizig'idan baland ko'tarmang.",
  },
  {
    id: 'neck',
    nameUz: "Bo'yin og'rig'i",
    requiresDoctor: false,
    adviceUz: "Boshni oldinga tortib qilinadigan mashqlardan saqlaning, bo'yinni bo'sh tuting.",
    cautionUz: "Bo'yinni zo'riqtirmang, nigoh oldinga, iyak biroz ichkariga.",
  },
  {
    id: 'hypertension',
    nameUz: "Yuqori qon bosimi",
    requiresDoctor: true,
    adviceUz:
      "Shifokor ruxsati shart. Nafasni ushlab turib kuch bermang (Valsalva). Og'ir yuk o'rniga o'rtacha yuk va ko'proq takror tanlang.",
    cautionUz: "Nafasni ushlamang. Bosh aylansa yoki yurak tez ursa darhol dam oling.",
  },
  {
    id: 'heart',
    nameUz: "Yurak kasalligi",
    requiresDoctor: true,
    adviceUz:
      "Faqat kardiolog ruxsati va nazoratida mashq qiling. Bu ilova tibbiy reabilitatsiya o'rnini bosmaydi.",
    cautionUz: "Ko'krak og'rig'i yoki nafas qisishida darhol to'xtang va shifokorga murojaat qiling.",
  },
  {
    id: 'pregnancy',
    nameUz: "Homiladorlik",
    requiresDoctor: true,
    adviceUz:
      "Akusher-ginekolog ruxsati shart. Yotib bajariladigan va qorin bosimini oshiradigan mashqlar berilmaydi. Yengil mashqlar tanlang.",
    cautionUz: "Zo'riqmang, nafas olishingiz erkin bo'lsin (suhbatlasha olish darajasida).",
  },
];

export const conditionById = (id: string) => CONDITIONS.find((c) => c.id === id)!;
