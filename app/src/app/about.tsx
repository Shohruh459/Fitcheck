import { router } from 'expo-router';
import React from 'react';
import { C, Card, Note, Screen, T } from '../ui';

const S = ({ t, children }: { t: string; children: string }) => <Card><T w="b">{t}</T><T color={C.sub}>{children}</T></Card>;
export default function About() {
  return <Screen title="Ilova haqida" back={() => router.back()}><Note kind="warn" title="Tibbiy maslahat emas">FitCheck umumiy mashq va ovqatlanish bo'yicha yordam beradi. U shifokor ko'rigi yoki davolanish o'rnini bosmaydi.</Note>
    <S t="Maxfiylik">Ism, vazn, sog'liq holati va mashq tarixi faqat shu telefonda saqlanadi. Ilova internetga hech narsa yubormaydi. «Men» bo'limida hammasini o'chirishingiz mumkin. Ilova o'chirilsa, ma'lumotlar ham o'chadi.</S>
    <S t="Hisoblar asosi">Kuch mashqlari: ACSM ko'rsatmalari. Faollik: Jahon sog'liqni saqlash tashkiloti. Oqsil va kreatin: ISSN xulosalari. Kaloriya: Mifflin va San-Jeor formulasi. Raqamlar o'rtacha, har bir odamda farq qiladi.</S>
    <S t="Ochiq manbalar">Trener ovozi: Gapiring Large v2, Gapi (CC BY 4.0). Manken modeli: MakeHuman (CC0). 3D: three.js (MIT). Shrift: Onest (OFL).</S></Screen>;
}
