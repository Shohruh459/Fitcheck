# FitCheck

Zalga yangi boradigan, boshlang'ich tushunchasi yo'q odamlar uchun Android ilova (o'zbek tilida).
Foydalanuvchi ro'yxatdan o'tishda yosh, jins, maqsad, joy (zal/uy) va sog'liq holatini kiritadi;
ilova unga haftalik reja, har mashq uchun set/takror/dam vaqti, mushaklar tiklanish vaqti,
ovozli tushuntirish va vitaminlar sahifasini beradi.

## Tuzilma (`app/`)
- `src/engine/rules.ts`: **barcha ilmiy qoidalar** (dam soatlari, takror, set). Trener tasdig'idan keyin faqat shu fayl o'zgaradi.
- `src/engine/planner.ts`: reja tuzuvchi + mushaklar dam qoidasini tekshiruvchi `checkRecovery`.
- `src/data/`: mashqlar, kasalliklar (xavfsizlik), vitaminlar. Hammasi o'zbekcha.
- `src/screens/`: Onboarding, reja, mashq, vitaminlar.

## Ishga tushirish
```
cd app && npm install
npx vitest run        # reja mantig'i testlari
npx expo start        # telefonda Expo Go bilan
```

## Hali bajarilmagan / tekshirilmagan
- Rasmlar 24 ta mashqda bor; tizzada otjimaniya, pike, RDL, oldinga qadam, boldir, bird dog va hip thrust uchun hali yo'q (aniq mos rasm topilmadi).
- Barcha tibbiy/ilmiy matnlar (kasalliklar, vitaminlar, dozalar) **trener va shifokor tekshiruvidan o'tmagan**.
- Ovoz: hozir `expo-speech` (telefon TTS). Reja: Video_montaj dagi `edge-tts` (uz-UZ-Madina/SardorNeural) bilan oldindan mp3 yozish. Buning uchun `speech.platform.bing.com` ga tarmoq ruxsati kerak (hozir berilmagan).
- APK yig'ish (EAS Build) hali sozlanmagan.
