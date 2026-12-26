import { router } from 'expo-router';
import React, { useState } from 'react';
import { Switch, View } from 'react-native';
import { conditionById, RED_FLAGS } from '../../data/conditions';
import { needsDoctor } from '../../engine/program';
import { GOAL_NAME } from '../../engine/rules';
import { num } from '../../lib/uz';
import { reset, set, useApp, useProgram } from '../../store';
import { Btn, C, Card, H, Line, Note, Row, Screen, T } from '../../ui';

export default function Me() {
  const { profile: p, settings } = useApp(), g = useProgram(), [ask, setAsk] = useState(false), [ok, setOk] = useState(false); if (!p || !g) return null;
  const sw = (k: 'voice' | 'count', label: string, sub: string) => <Row title={label} sub={sub} right={<Switch accessibilityLabel={label} value={settings[k]} onValueChange={(v) => set({ settings: { ...settings, [k]: v } })} trackColor={{ true: C.green, false: C.line }} thumbColor="#fff" />} />;
  return <Screen title={p.name || 'Men'} sub={`${p.age} yosh, ${num(p.heightCm)} sm, ${num(p.weightKg)} kg. Maqsad: ${GOAL_NAME[p.goal].toLowerCase()}.`}>
    {needsDoctor(p) && (p.doctorCleared ? <Note title="Shifokor ruxsati belgilangan">Holatingiz o'zgarsa, mashqni to'xtatib yana shifokorga ko'rining.</Note>
      : <Card><T w="b" size="lg">Shifokor ruxsati kerak</T><T color={C.sub}>Shifokorga quyidagi savolni bering: «Menga yengil kuch mashqlari va yurish mumkinmi, nimadan saqlanishim kerak?»</T>
        <Row title="Shifokorim mashqqa ruxsat berdi" right={<Switch accessibilityLabel="Shifokorim mashqqa ruxsat berdi" value={ok} onValueChange={setOk} trackColor={{ true: C.green, false: C.line }} thumbColor="#fff" />} /><Btn disabled={!ok} title="Tasdiqlash" onPress={() => set({ profile: { ...p, doctorCleared: true } })} /></Card>)}
    <Card><Btn kind="soft" title="Ma'lumotlarimni o'zgartirish" onPress={() => router.push('/edit')} /></Card>
    {g.safety.messages.length > 0 && <><H>Sizga moslangan ehtiyot choralari</H>{g.safety.messages.map((m) => <Note key={m} kind="warn">{m}</Note>)}</>}
    <Note kind="danger" title="Darhol to'xtab, tez yordam chaqiring (103)">{RED_FLAGS.map((r) => `${r}.`).join(' ')}</Note>
    <H>Sozlamalar</H><Card>{sw('voice', 'Trener ovozi', "Mashq paytida yo'l-yo'riq beradi")}<Line />{sw('count', 'Ovoz chiqarib sanash', 'Manken bilan bir maromda sanaydi')}</Card>
    <Card><Row title="Ilova haqida" sub="Manbalar, maxfiylik, litsenziyalar" onPress={() => router.push('/about')} /></Card>
    {ask ? <Card><T w="b">Hamma ma'lumot o'chirilsinmi?</T><T color={C.sub}>Reja, tarix va vazn yozuvlari butunlay o'chadi. Qaytarib bo'lmaydi.</T><View style={{ flexDirection: 'row', gap: 10 }}><Btn style={{ flex: 1 }} kind="line" title="Bekor qilish" onPress={() => setAsk(false)} /><Btn style={{ flex: 1 }} kind="danger" title="O'chirish" onPress={reset} /></View></Card> : <Btn kind="danger" title="Hamma ma'lumotni o'chirish" onPress={() => setAsk(true)} />}
  </Screen>;
}
