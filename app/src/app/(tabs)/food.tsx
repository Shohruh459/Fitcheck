import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { foodById } from '../../data/foods';
import { sampleDay, totals } from '../../engine/meals';
import { nutrition } from '../../engine/nutrition';
import { GOAL_NAME } from '../../engine/rules';
import { supplements, VERDICT_NAME } from '../../engine/supplements';
import { num } from '../../lib/uz';
import { useApp } from '../../store';
import { Btn, C, Card, H, Line, Note, Row, Screen, T } from '../../ui';

export default function Food() {
  const { profile, weights } = useApp(), [day, setDay] = useState(new Date().getDate()); if (!profile) return null;
  const n = nutrition(profile, weights), sup = <><H>Vitamin va qo'shimchalar</H><Card>{supplements(profile).slice(0, 3).map((s) => <Row key={s.id} title={s.name} right={VERDICT_NAME[s.verdict]} />)}<Btn kind="soft" title="Hammasini ko'rish" onPress={() => router.push('/supplements')} /></Card></>;
  if (!n.ok) return <Screen title="Ovqat"><Note kind="warn" title="Sizga raqam bermaymiz">{n.reason}</Note><Card><T w="b">Hammaga foydali qoida</T><T color={C.sub}>Har ovqatda likopchaning yarmi sabzavot, choragi go'sht, tuxum yoki dukkakli, choragi guruch, non yoki kartoshka bo'lsin.</T></Card>{sup}</Screen>;
  const t = n.targets, meals = sampleDay(t, day), s = totals(meals), Big = ({ v, l }: { v: string; l: string }) => <View style={{ flex: 1 }}><T size="xl" w="x">{v}</T><T size="sm" color={C.sub}>{l}</T></View>;
  return <Screen title="Ovqat" sub={`Maqsad: ${GOAL_NAME[t.effectiveGoal].toLowerCase()}`}>
    <Card><View><T size="xxl" w="x" color={C.green}>{`${t.kcal} kkal`}</T><T size="sm" color={C.sub}>{`Kuniga. Vaznni saqlash uchun taxminan ${t.tdee} kkal kerak.`}</T></View><Line />
      <View style={{ flexDirection: 'row', gap: 10 }}><Big v={`${t.protein} g`} l="Oqsil" /><Big v={`${t.carbs} g`} l="Uglevod" /><Big v={`${t.fat} g`} l="Yog'" /></View>
      <T size="sm" color={C.sub}>{t.waterL ? `Suv va choy: kuniga taxminan ${num(t.waterL)} litr. Issiqda ko'proq.` : "Suv miqdorini shifokoringizdan so'rang."}</T></Card>
    {t.note ? <Note>{t.note}</Note> : null}
    {profile.conditions.includes('diabetes') && <Note kind="warn" title="Qandli diabet">Uglevod miqdori va dori vaqtini shifokor bilan kelishing.</Note>}
    <H>Bir kunlik namuna</H>
    <Card>{meals.map((m, i) => <View key={m.name} style={{ gap: 4 }}>{i > 0 && <Line />}<T w="b" style={{ marginTop: i ? 8 : 0 }}>{m.name}</T>{m.items.map((x) => { const f = foodById(x.id); return <View key={x.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}><T style={{ flex: 1 }}>{f.name}</T><T size="sm" color={C.sub}>{x.qty === 1 ? f.portion : `${num(x.qty)} × ${f.portion}`}</T></View>; })}</View>)}<Line />
      <T w="s">{`Jami: ${Math.round(s.kcal)} kkal, ${Math.round(s.protein)} g oqsil`}</T><Btn kind="line" icon="swap" title="Boshqa namuna" onPress={() => setDay(day + 1)} /></Card>
    {sup}<T size="xs" color={C.sub}>Raqamlar taxminiy. Har 2–3 haftada vazningizni kiriting, ilova kaloriyani o'zi tuzatadi.</T>
  </Screen>;
}
