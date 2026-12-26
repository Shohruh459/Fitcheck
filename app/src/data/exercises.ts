import { Exercise } from '../engine/types';

// Tartib muhim: ro'yxatda yuqoriroq turgan mashq afzal ko'riladi.
// Texnika matnlari mutaxassis tekshiruvidan o'tishi kerak: docs/MUTAXASSIS-UCHUN.md
type E = Omit<Exercise, 'secondary' | 'avoid' | 'caution' | 'compound'> & Partial<Pick<Exercise, 'secondary' | 'avoid' | 'caution' | 'compound'>>;
const L = (m: number, f: number, step: number, min: number, pair = false) => ({ m, f, step, min, pair });

const raw: E[] = [
  // ---------- KO'KRAK ----------
  { id: 'chest_press_machine', name: "Trenajyorda ko'krak bosish", muscle: 'chest', secondary: ['triceps', 'shoulders'], equipment: 'machine', compound: true, level: 1, load: L(0.35, 0.2, 5, 5),
    steps: ["O'rindiqni dastalar ko'krak o'rtasiga to'g'ri keladigan qilib sozlang.", "Kuraklarni orqaga yig'ib, suyanchiqqa yaslaning.", "Nafas chiqarib dastalarni oldinga itaring, sekin qaytaring."],
    mistakes: ["Yelkani quloqqa ko'tarmang.", "Tirsakni oxirigacha qotirmang."], caution: ['shoulder', 'heart', 'hypertension'] },
  { id: 'pushup_knee', name: "Tizzada otjimaniya", muscle: 'chest', secondary: ['triceps', 'shoulders'], equipment: 'bodyweight', compound: true, level: 1,
    steps: ["Tizzaga tayaning, kaftlarni yelkadan biroz kengroq qo'ying.", "Boshdan tizzagacha tana bir chiziqda bo'lsin.", "Ko'krakni yerga yaqinlashtiring, nafas chiqarib ko'tariling."],
    mistakes: ["Belni osiltirmang.", "Tirsakni yon tomonga keng ochmang."], caution: ['shoulder', 'knee', 'disc'], avoid: ['pregnancy'] },
  { id: 'wall_pushup', name: "Devorda otjimaniya", muscle: 'chest', secondary: ['triceps', 'shoulders'], equipment: 'bodyweight', compound: true, level: 1,
    steps: ["Devordan bir qadam uzoqda turib, kaftlarni ko'krak balandligida qo'ying.", "Tanani tekis tutib, ko'krakni devorga yaqinlashtiring.", "Nafas chiqarib devordan itaring."],
    mistakes: ["Dumbani orqaga chiqarmang.", "Boshni oldinga cho'zmang."], caution: ['shoulder'] },
  { id: 'db_bench_press', name: "Gantelni yotib bosish", muscle: 'chest', secondary: ['triceps', 'shoulders'], equipment: 'dumbbell', compound: true, level: 2, load: L(0.12, 0.07, 1, 2, true),
    steps: ["Skameykaga yoting, oyoq kaftlari yerda tursin.", "Gantellarni ko'krak yoniga tushiring, kuraklar yig'ilgan bo'lsin.", "Nafas chiqarib gantellarni tepaga bosing."],
    mistakes: ["Belni skameykadan baland ko'tarmang.", "Gantellarni bir-biriga urmang."], caution: ['shoulder', 'hypertension', 'heart'], avoid: ['pregnancy'] },
  { id: 'incline_db_press', name: "Qiya skameykada gantel bosish", muscle: 'chest', secondary: ['shoulders', 'triceps'], equipment: 'dumbbell', compound: true, level: 2, load: L(0.1, 0.06, 1, 2, true),
    steps: ["Suyanchiqni qiya qilib qo'ying va suyaning.", "Gantellarni ko'krakning yuqori qismi yonida ushlang.", "Tepaga bosing, sekin tushiring."],
    mistakes: ["Suyanchiqni juda tik qilmang.", "Bilakni orqaga qayirmang."], caution: ['neck', 'hypertension', 'heart'], avoid: ['shoulder'] },
  { id: 'pushup', name: "Otjimaniya", muscle: 'chest', secondary: ['triceps', 'shoulders', 'core'], equipment: 'bodyweight', compound: true, level: 2,
    steps: ["Kaftlarni yelkadan biroz kengroq qo'ying, oyoq uchiga tayaning.", "Qorin va dumbani taranglab, tanani taxtadek tuting.", "Ko'krakni yerga yaqinlashtiring, nafas chiqarib ko'tariling."],
    mistakes: ["Bel osilib qolmasin.", "Boshni pastga tashlamang."], caution: ['disc', 'heart', 'hypertension'], avoid: ['pregnancy', 'shoulder'] },

  // ---------- ORQA ----------
  { id: 'lat_pulldown', name: "Yuqori blokni ko'krakka tortish", muscle: 'back', secondary: ['biceps'], equipment: 'cable', compound: true, level: 1, load: L(0.4, 0.28, 5, 10),
    steps: ["Tizzani yostiq ostiga qo'yib, dastani yelkadan kengroq ushlang.", "Ko'krakni ko'tarib, dastani ko'krak tepasiga torting.", "Kuraklarni siqib, sekin yuqoriga qaytaring."],
    mistakes: ["Dastani bosh orqasiga tortmang.", "Gavdani orqaga silkitmang."], caution: ['neck', 'shoulder'] },
  { id: 'seated_row', name: "Pastki blokni o'tirib tortish", muscle: 'back', secondary: ['biceps', 'shoulders'], equipment: 'cable', compound: true, level: 1, load: L(0.38, 0.27, 5, 10),
    steps: ["Orqani tik tutib o'tiring, tizzalar biroz bukilgan bo'lsin.", "Dastani qoringa tortib, kuraklarni birlashtiring.", "Qo'llarni sekin uzating."],
    mistakes: ["Gavdani oldinga va orqaga tebratmang.", "Orqani bukmang."], caution: ['disc', 'pregnancy'] },
  { id: 'db_row', name: "Gantelni bir qo'lda tortish", muscle: 'back', secondary: ['biceps'], equipment: 'dumbbell', compound: true, level: 1, perSide: true, load: L(0.15, 0.09, 1, 2),
    steps: ["Bir qo'l va tizzani skameykaga qo'ying, orqa tekis bo'lsin.", "Gantelni tirsak bilan beliga tomon torting.", "Yuqorida bir soniya ushlab, sekin tushiring."],
    mistakes: ["Gavdani buramang.", "Yelka bilan emas, orqa bilan torting."], caution: ['disc', 'knee'], avoid: ['pregnancy'] },
  { id: 'backpack_row', name: "Ryukzakni belga tortish", muscle: 'back', secondary: ['biceps'], equipment: 'backpack', compound: true, level: 1, load: L(0.1, 0.07, 1, 2),
    steps: ["Ryukzakka kitob yoki suv solib og'irlashtiring.", "Orqani tekis tutib oldinga engashing, tizzalar yumshoq bo'lsin.", "Ryukzakni qoringa torting, sekin tushiring."],
    mistakes: ["Belni bukmang.", "Silkitib tortmang."], caution: ['hypertension', 'heart'], avoid: ['disc', 'pregnancy'] },
  { id: 'superman', name: "Superman", muscle: 'back', secondary: ['glutes'], equipment: 'bodyweight', level: 1,
    steps: ["Qorin bilan yoting, qo'llarni oldinga uzating.", "Qo'l va oyoqlarni birga biroz ko'taring.", "Ikki soniya ushlab, sekin tushiring."],
    mistakes: ["Bo'yinni orqaga bukmang, yerga qarab turing.", "Juda baland ko'tarilishga urinmang."], caution: ['disc', 'neck'], avoid: ['pregnancy'] },

  // ---------- YELKA ----------
  { id: 'face_pull', name: "Arqonni yuzga tortish", muscle: 'shoulders', secondary: ['back'], equipment: 'cable', level: 1, load: L(0.15, 0.1, 2.5, 5),
    steps: ["Blokni yuz balandligiga qo'yib, arqonni ikki qo'lda ushlang.", "Arqonni yuzga tortib, tirsaklarni yonga oching.", "Kuraklarni siqib, sekin qaytaring."],
    mistakes: ["Og'ir yuk olmang.", "Belni orqaga egmang."], caution: ['neck'] },
  { id: 'lateral_raise', name: "Gantelni yonga ko'tarish", muscle: 'shoulders', equipment: 'dumbbell', level: 1, load: L(0.035, 0.02, 1, 1, true),
    steps: ["Yengil gantellar bilan tik turing.", "Tirsakni biroz bukib, qo'llarni yelka balandligigacha yonga ko'taring.", "Sekin tushiring."],
    mistakes: ["Gavda bilan silkitmang.", "Yelkani quloqqa ko'tarmang."], caution: ['shoulder', 'neck'] },
  { id: 'wall_slide', name: "Devorda qo'l sirpantirish", muscle: 'shoulders', secondary: ['back'], equipment: 'bodyweight', level: 1,
    steps: ["Orqani va qo'l orqasini devorga tekkizib turing.", "Qo'llarni devordan uzmasdan sekin yuqoriga sirpantiring.", "Kuraklarni pastga tortib qaytaring."],
    mistakes: ["Belni devordan uzoqlashtirmang.", "Og'riqsiz joygacha ko'taring."], caution: ['shoulder'] },
  { id: 'db_shoulder_press', name: "Gantelni o'tirib tepaga bosish", muscle: 'shoulders', secondary: ['triceps'], equipment: 'dumbbell', compound: true, level: 2, load: L(0.08, 0.05, 1, 1, true),
    steps: ["Suyanchiqqa yaslanib o'tiring, gantellar quloq yonida bo'lsin.", "Nafas chiqarib tepaga bosing.", "Sekin quloq balandligiga tushiring."],
    mistakes: ["Belni egmang.", "Nafasni ushlab turmang."], caution: ['disc', 'pregnancy'], avoid: ['shoulder', 'neck', 'hypertension', 'heart'] },
  { id: 'pike_pushup', name: "Pike otjimaniya", muscle: 'shoulders', secondary: ['triceps'], equipment: 'bodyweight', compound: true, level: 2,
    steps: ["Dumbani tepaga ko'tarib, tanani uchburchak shakliga keltiring.", "Boshni qo'llar orasiga sekin tushiring.", "Yelka bilan itarib qayting."],
    mistakes: ["Boshni yerga urmang.", "Tirsakni yonga keng ochmang."], avoid: ['shoulder', 'neck', 'hypertension', 'heart', 'pregnancy', 'diabetes'] },

  // ---------- BICEPS ----------
  { id: 'db_curl', name: "Gantel bilan biceps", muscle: 'biceps', equipment: 'dumbbell', level: 1, load: L(0.07, 0.04, 1, 1, true),
    steps: ["Tik turing, kaftlar oldinga qarasin.", "Tirsakni joyidan qo'zg'atmasdan gantellarni yelkaga ko'taring.", "Sekin tushiring."],
    mistakes: ["Gavdani tebratmang.", "Tirsakni oldinga chiqarmang."] },
  { id: 'hammer_curl', name: "Bolg'a usulida biceps", muscle: 'biceps', equipment: 'dumbbell', level: 1, load: L(0.08, 0.045, 1, 1, true),
    steps: ["Gantellarni kaftlar bir-biriga qaragan holda ushlang.", "Tirsakni tanaga yaqin tutib yuqoriga buking.", "Sekin tushiring."],
    mistakes: ["Yelkani ko'tarmang.", "Tez tashlab yubormang."] },
  { id: 'backpack_curl', name: "Ryukzak bilan biceps", muscle: 'biceps', equipment: 'backpack', level: 1, load: L(0.07, 0.045, 1, 2),
    steps: ["Ryukzakning tepa tutqichidan ikki qo'llab ushlang.", "Tirsakni tanaga yaqin tutib, ryukzakni ko'krakka ko'taring.", "Sekin tushiring."],
    mistakes: ["Belni orqaga egmang.", "Silkitib ko'tarmang."], caution: ['disc'] },

  // ---------- TRICEPS ----------
  { id: 'cable_pushdown', name: "Blokni pastga bosish", muscle: 'triceps', equipment: 'cable', level: 1, load: L(0.2, 0.12, 2.5, 5),
    steps: ["Blok oldida turing, tirsaklar tanaga yopishsin.", "Dastani pastga oxirigacha bosing.", "Sekin ko'krak balandligiga qaytaring."],
    mistakes: ["Tirsakni oldinga-orqaga yurgizmang.", "Gavda og'irligi bilan bosmang."] },
  { id: 'wall_triceps', name: "Devorda tor otjimaniya", muscle: 'triceps', secondary: ['chest'], equipment: 'bodyweight', level: 1,
    steps: ["Kaftlarni devorga yelkadan torroq qo'ying.", "Tirsaklarni tanaga yaqin tutib, devorga yaqinlashing.", "Tricepsni taranglab itaring."],
    mistakes: ["Tirsakni yonga ochmang.", "Dumbani orqaga chiqarmang."], caution: ['shoulder'] },
  { id: 'db_overhead_ext', name: "Gantelni bosh orqasidan ko'tarish", muscle: 'triceps', equipment: 'dumbbell', level: 2, load: L(0.1, 0.06, 1, 2),
    steps: ["Bitta gantelni ikki qo'llab bosh tepasida ushlang.", "Tirsakni bukib, gantelni bosh orqasiga tushiring.", "Tirsakni yozib yuqoriga ko'taring."],
    mistakes: ["Tirsaklarni yonga ochmang.", "Belni egmang."], caution: ['disc', 'pregnancy'], avoid: ['shoulder', 'neck', 'hypertension', 'heart'] },
  { id: 'bench_dip', name: "Skameykada tirsak bukish", muscle: 'triceps', secondary: ['shoulders', 'chest'], equipment: 'bodyweight', level: 2,
    steps: ["Kaftlarni orqangizdagi mustahkam skameykaga qo'ying.", "Tirsaklarni orqaga bukib, gavdani pastga tushiring.", "Tricepsni taranglab ko'tariling."],
    mistakes: ["Juda chuqur tushmang.", "Yelkani quloqqa ko'tarmang."], avoid: ['shoulder', 'pregnancy'] },

  // ---------- SON OLDI ----------
  { id: 'leg_press', name: "Oyoq press trenajyori", muscle: 'quads', secondary: ['glutes', 'hamstrings'], equipment: 'machine', compound: true, level: 1, load: L(0.8, 0.6, 10, 20),
    steps: ["Bel va dumbani suyanchiqqa to'liq yaslang.", "Platformani tovon bilan itaring.", "Tizzani qotirmasdan, sekin qaytaring."],
    mistakes: ["Dumba o'rindiqdan ko'tarilmasin.", "Tizzani oxirigacha qotirmang."], caution: ['knee', 'hypertension', 'heart'], avoid: ['disc', 'pregnancy'] },
  { id: 'chair_squat', name: "Stulga o'tirib turish", muscle: 'quads', secondary: ['glutes'], equipment: 'bodyweight', compound: true, level: 1,
    steps: ["Mustahkam stul oldida turing, oyoqlar yelka kengligida bo'lsin.", "Dumbani orqaga tortib, stulga sekin o'tiring.", "Tovon bilan yerni itarib turing."],
    mistakes: ["Stulga tashlab yubormang.", "Tizza ichkariga ketmasin."], caution: ['knee'] },
  { id: 'bodyweight_squat', name: "Cho'kkalash", muscle: 'quads', secondary: ['glutes'], equipment: 'bodyweight', compound: true, level: 1,
    steps: ["Oyoqlarni yelka kengligida qo'ying, uchlari biroz tashqariga qarasin.", "Dumbani orqaga tortib, stulga o'tirayotgandek tushing.", "Tovon bilan itarib turing."],
    mistakes: ["Tizza ichkariga ketmasin.", "Tovon yerdan uzilmasin."], caution: ['knee', 'disc', 'pregnancy'] },
  { id: 'leg_extension', name: "Oyoqni yozish trenajyori", muscle: 'quads', equipment: 'machine', level: 1, load: L(0.3, 0.2, 5, 5),
    steps: ["Suyanchiqqa yaslaning, yostiq to'piqdan yuqorida tursin.", "Oyoqlarni oldinga sekin yozing.", "Yuqorida bir soniya ushlab, sekin tushiring."],
    mistakes: ["Silkitib ko'tarmang.", "Dumbani o'rindiqdan uzmang."], avoid: ['knee'] },
  { id: 'goblet_squat', name: "Gantel bilan cho'kkalash", muscle: 'quads', secondary: ['glutes', 'core'], equipment: 'dumbbell', compound: true, level: 2, load: L(0.15, 0.11, 2, 4),
    steps: ["Gantelni ko'krak oldida ikki qo'llab ushlang.", "Orqani tik tutib, tizzalar orasiga tushing.", "Tovon bilan itarib turing."],
    mistakes: ["Orqani bukmang.", "Tovon yerdan uzilmasin."], caution: ['knee', 'hypertension', 'heart'], avoid: ['disc', 'pregnancy'] },
  { id: 'lunge', name: "Joyida qadam tashlab cho'kish", muscle: 'quads', secondary: ['glutes', 'hamstrings'], equipment: 'bodyweight', compound: true, level: 2, perSide: true,
    steps: ["Bir oyoqni katta qadam oldinga qo'ying.", "Orqadagi tizza yerga yaqinlashguncha tik tushing.", "Oldingi tovon bilan itarib ko'tariling."],
    mistakes: ["Gavdani oldinga tashlamang.", "Oldingi tizza ichkariga ketmasin."], caution: ['disc'], avoid: ['knee', 'pregnancy'] },
  { id: 'wall_sit', name: "Devorga suyanib o'tirish", muscle: 'quads', secondary: ['glutes'], equipment: 'bodyweight', level: 2, hold: true,
    steps: ["Orqani devorga yaslab, tizzalarni to'g'ri burchak qilib o'tiring.", "Tovonlar yerda, bel devorda tursin.", "Bir tekis nafas olib ushlab turing."],
    mistakes: ["Qo'l bilan tizzaga tayanmang.", "Nafasni ushlamang."], avoid: ['knee', 'hypertension', 'heart', 'pregnancy'] },

  // ---------- SON ORQASI ----------
  { id: 'lying_leg_curl', name: "Oyoqni bukish trenajyori", muscle: 'hamstrings', secondary: ['calves'], equipment: 'machine', level: 1, load: L(0.25, 0.17, 5, 5),
    steps: ["Qorin bilan yoting, yostiq to'piqdan yuqorida tursin.", "Oyoqlarni dumbaga tomon buking.", "Sekin yozing."],
    mistakes: ["Dumbani ko'tarmang.", "Silkitmang."], caution: ['disc'], avoid: ['pregnancy'] },
  { id: 'standing_leg_curl', name: "Tik turib oyoqni bukish", muscle: 'hamstrings', equipment: 'bodyweight', level: 1, perSide: true,
    steps: ["Devorga yoki stulga tayanib tik turing.", "Bir tovonni dumbaga tomon sekin buking.", "Bir soniya ushlab, sekin tushiring."],
    mistakes: ["Tizzani oldinga chiqarmang.", "Belni egmang."] },
  { id: 'heel_bridge', name: "Tovonda ko'prik", muscle: 'hamstrings', secondary: ['glutes'], equipment: 'bodyweight', compound: true, level: 1,
    steps: ["Chalqancha yoting, tovonlarni dumbadan uzoqroqqa qo'ying.", "Oyoq uchini ko'tarib, tovon bilan yerni bosing.", "Dumbani ko'tarib, bir soniya ushlab tushiring."],
    mistakes: ["Belni haddan tashqari egmang.", "Tizzalar yonga ochilmasin."], avoid: ['pregnancy'], caution: ['neck'] },
  { id: 'rdl', name: "Gantel bilan rumin tortishi", muscle: 'hamstrings', secondary: ['glutes', 'back'], equipment: 'dumbbell', compound: true, level: 2, load: L(0.14, 0.1, 1, 2, true),
    steps: ["Gantellarni son oldida ushlang, tizzalar yumshoq bo'lsin.", "Dumbani orqaga tortib, gantellarni oyoq bo'ylab tushiring.", "Orqani tekis tutib, dumbani siqib turing."],
    mistakes: ["Orqani bukmang.", "Gantellarni oyoqdan uzoqlashtirmang."], caution: ['hypertension', 'heart', 'knee'], avoid: ['disc', 'pregnancy'] },

  // ---------- DUMBA ----------
  { id: 'hip_thrust_machine', name: "Dumba trenajyori", muscle: 'glutes', secondary: ['hamstrings'], equipment: 'machine', compound: true, level: 1, load: L(0.5, 0.4, 5, 10),
    steps: ["Kurakni yostiqqa tirab, valikni son bukilgan joyga qo'ying.", "Tovon bilan itarib, dumbani ko'taring.", "Yuqorida dumbani siqib, sekin tushiring."],
    mistakes: ["Belni egib ko'tarmang.", "Iyakni ko'krakka yaqin tuting."], caution: ['hypertension', 'heart'], avoid: ['disc', 'pregnancy'] },
  { id: 'glute_bridge', name: "Dumba ko'prigi", muscle: 'glutes', secondary: ['hamstrings', 'core'], equipment: 'bodyweight', compound: true, level: 1,
    steps: ["Chalqancha yoting, tizzalar bukilgan, tovonlar yerda tursin.", "Dumbani siqib yuqoriga ko'taring.", "Bir soniya ushlab, sekin tushiring."],
    mistakes: ["Bel bilan emas, dumba bilan ko'taring.", "Tizzalar yonga ochilmasin."], caution: ['neck'], avoid: ['pregnancy'] },
  { id: 'standing_kickback', name: "Tik turib oyoqni orqaga ko'tarish", muscle: 'glutes', secondary: ['hamstrings'], equipment: 'bodyweight', level: 1, perSide: true,
    steps: ["Devorga tayanib tik turing.", "Bir oyoqni to'g'ri tutib, dumba bilan orqaga ko'taring.", "Bir soniya ushlab, sekin tushiring."],
    mistakes: ["Belni egmang.", "Oyoqni silkitmang."] },
  { id: 'single_leg_bridge', name: "Bir oyoqda dumba ko'prigi", muscle: 'glutes', secondary: ['hamstrings', 'core'], equipment: 'bodyweight', compound: true, level: 2, perSide: true,
    steps: ["Chalqancha yoting, bir oyoqni to'g'ri uzating.", "Yerdagi tovon bilan itarib, dumbani ko'taring.", "Tosni tekis tutib, sekin tushiring."],
    mistakes: ["Tos bir tomonga og'masin.", "Belni egmang."], caution: ['disc', 'neck'], avoid: ['pregnancy'] },

  // ---------- BOLDIR ----------
  { id: 'calf_raise', name: "Oyoq uchiga ko'tarilish", muscle: 'calves', equipment: 'bodyweight', level: 1,
    steps: ["Devorga yengil tayanib tik turing.", "Oyoq uchiga imkon qadar baland ko'tariling.", "Bir soniya ushlab, sekin tushing."],
    mistakes: ["Sakramang.", "To'piqni yonga qiyshaytirmang."] },

  // ---------- QORIN VA TANA MARKAZI ----------
  { id: 'bird_dog', name: "Qo'l va oyoqni cho'zish", muscle: 'core', secondary: ['back', 'glutes'], equipment: 'bodyweight', level: 1, perSide: true,
    steps: ["Tizza va kaftlarga tayanib turing, orqa tekis bo'lsin.", "Bir qo'l va qarama-qarshi oyoqni to'g'ri cho'zing.", "Ikki soniya ushlab, tomonni almashtiring."],
    mistakes: ["Belni egmang.", "Tosni burmang."], caution: ['knee'] },
  { id: 'dead_bug', name: "Yotib qo'l-oyoq almashtirish", muscle: 'core', equipment: 'bodyweight', level: 1, perSide: true,
    steps: ["Chalqancha yoting, qo'llar tepada, tizzalar to'g'ri burchakda bo'lsin.", "Bir qo'l va qarama-qarshi oyoqni sekin yozing.", "Belni yerga bosib, tomonni almashtiring."],
    mistakes: ["Bel yerdan uzilmasin.", "Shoshilmang."], avoid: ['pregnancy'], caution: ['neck'] },
  { id: 'plank', name: "Planka", muscle: 'core', secondary: ['shoulders', 'glutes'], equipment: 'bodyweight', level: 1, hold: true,
    steps: ["Tirsaklarni yelka ostiga qo'ying, oyoq uchiga tayaning.", "Boshdan tovongacha bir chiziqda turing.", "Qorin va dumbani taranglab, bir tekis nafas oling."],
    mistakes: ["Bel osilmasin.", "Nafasni ushlamang."], caution: ['shoulder', 'disc'], avoid: ['pregnancy', 'hypertension', 'heart'] },
  { id: 'crunch', name: "Qorin uchun bukilish", muscle: 'core', equipment: 'bodyweight', level: 1,
    steps: ["Chalqancha yoting, tizzalar bukilgan bo'lsin.", "Qorinni siqib, kuraklarni yerdan uzing.", "Sekin tushing."],
    mistakes: ["Boshni qo'l bilan tortmang.", "To'liq o'tirib yubormang."], avoid: ['disc', 'neck', 'pregnancy'] },
  { id: 'side_plank', name: "Yon planka", muscle: 'core', secondary: ['shoulders', 'glutes'], equipment: 'bodyweight', level: 2, hold: true, perSide: true,
    steps: ["Yoningiz bilan yotib, tirsakni yelka ostiga qo'ying.", "Tosni ko'tarib, tanani to'g'ri chiziqda tuting.", "Bir tekis nafas olib ushlab turing."],
    mistakes: ["Tos pastga tushmasin.", "Yelkaga cho'kmang."], caution: ['disc', 'neck'], avoid: ['shoulder', 'hypertension', 'heart', 'pregnancy'] },

  // ---------- ISINISH ----------
  { id: 'march', name: "Joyida yurish", muscle: 'mobility', equipment: 'bodyweight', level: 1, hold: true,
    steps: ["Tik turib, tizzalarni navbat bilan ko'taring.", "Qo'llarni yurgandagidek harakatlantiring.", "Asta-sekin tezlashtiring."], mistakes: ["Oyoqni yerga urmang."] },
  { id: 'arm_circles', name: "Qo'llarni aylantirish", muscle: 'mobility', equipment: 'bodyweight', level: 1, hold: true,
    steps: ["Qo'llarni yonga yozing.", "Kichik doiradan boshlab, asta kattalashtiring.", "Yarmida yo'nalishni almashtiring."], mistakes: ["Yelkani quloqqa ko'tarmang."], caution: ['shoulder'] },
  { id: 'cat_cow', name: "Umurtqani yumshatish", muscle: 'mobility', equipment: 'bodyweight', level: 1, hold: true,
    steps: ["Tizza va kaftlarga tayaning.", "Nafas chiqarib orqani yuqoriga yumaloqlang.", "Nafas olib belni asta pastga tushiring."], mistakes: ["Og'riqli joygacha bormang."], caution: ['disc', 'knee'] },
  { id: 'hip_hinge', name: "Tosdan engashish", muscle: 'mobility', equipment: 'bodyweight', level: 1, hold: true,
    steps: ["Qo'llarni ko'krakka qo'yib tik turing.", "Orqani tekis tutib, dumbani orqaga torting.", "Dumbani siqib qayting."], mistakes: ["Orqani bukmang."], caution: ['disc'] },
];

export const EXERCISES: Exercise[] = raw.map((e) => ({ secondary: [], avoid: [], caution: [], compound: false, ...e }));
const byId = new Map(EXERCISES.map((e) => [e.id, e]));
export const exerciseById = (id: string) => byId.get(id);
