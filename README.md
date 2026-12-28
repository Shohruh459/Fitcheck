# FitCheck

Zalga endi boradigan yoki uyda mashq qiladigan odam uchun cho'ntakdagi trener. Android, o'zbek tilida, internetsiz ishlaydi.

- **Reja**: jins, yosh, bo'y, vazn, maqsad, joy, jihoz, faollik va sog'liq holatiga qarab haftalik reja.
- **Trener qarori**: boshlang'ich yuk, keyin har mashg'ulot natijasiga qarab yuk va takror oshadi yoki kamayadi.
- **Tiklanish**: har mushak qachon tayyor bo'lishi hisoblanadi, 3D tanada ko'rinadi, bugun mashqmi yoki dammi, ilova aytadi.
- **Mashq rejimi**: 3D manken (erkak yoki sport kiyimidagi ayol), erkak ovozida tushuntirish, sanash, dam taymeri, almashtirish, og'riq belgisi.
- **Ovqat**: kaloriya va oqsil hisobi, bir kunlik namuna, qo'shimchalar bo'yicha holatga mos maslahat.

> Tibbiy matnlar, taqiqlar va dozalar **hali mutaxassis tekshiruvidan o'tmagan**: [docs/MUTAXASSIS-UCHUN.md](docs/MUTAXASSIS-UCHUN.md).

## Tuzilma (`app/`)
| Papka | Nima bor |
|---|---|
| `src/engine/` | Hisob-kitob: `rules` (barcha raqamlar), `program`, `coach`, `recovery`, `nutrition`, `meals`, `supplements` va testlar |
| `src/data/` | 48 mashq, 10 sog'liq holati, mahsulotlar, trener gaplari |
| `src/app/` | Ekranlar (Expo Router) |
| `src/viewer/`, `viewer/` | 3D ko'rsatkich: three.js, yuzsiz manken (MakeHuman asosida), 48 ta harakat |
| `assets/voice/` | Tayyor ovoz fayllari, `qc.json` da avtomatik tekshiruv natijasi |

## Ishga tushirish
```
cd app && npm install
npm test && npm run typecheck
npx expo start
```

## O'zgartirish kiritilganda
- Mashq yoki trener gapi matni: `tools/gen_voice.py` bilan ovoz qayta yoziladi (faqat o'zgargani), keyin `node tools/voice_index.mjs`. Test eskirgan ovozni topadi.
- 3D model: `npm pack ara3d-data@1.4.0` ni oching, keyin `python3 tools/model/build_human.py <ara3d-data/assets> <default.mhskel va default_weights.mhw papkasi> app/viewer/body.json male` va `app/viewer/body_female.json female`, so'ng `npm run viewer`. Mankenlar ataylab yuzsiz.
- 3D harakat: `viewer/src/moves.js`, keyin `npm run viewer`.
- Qoida yoki sog'liq ma'lumoti: `npx tsx ../tools/export_review.ts > ../docs/MUTAXASSIS-UCHUN.md`.

## Brauzer versiyasi

`./tools/build_pages.sh` ilovani `docs/` papkasiga yig'adi. GitHub Pages (Settings, Pages, shu shox, `/docs`) yoqilsa, https://shohruh459.github.io/Fitcheck/ manzilida ochiladi.
