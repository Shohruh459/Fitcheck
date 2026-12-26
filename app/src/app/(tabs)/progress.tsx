import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { exerciseById } from '../../data/exercises';
import { BODY_NAME, bmi, bodyType } from '../../engine/rules';
import { dayMonth, num } from '../../lib/uz';
import { addWeight, useApp } from '../../store';
import { Btn, C, Card, H, Line, Row, Screen, Stepper, T } from '../../ui';

export default function Progress() {
  const { profile, logs, weights } = useApp(), [kg, setKg] = useState(profile?.weightKg ?? 70), [w, setW] = useState(0); if (!profile) return null;
  const month = logs.filter((l) => Date.now() - +new Date(l.date) < 30 * 864e5), strength = new Map<string, number[]>();
  logs.forEach((l) => l.items.forEach((i) => { const m = Math.max(0, ...i.sets.map((s) => s.weight)); if (m) strength.set(i.exId, [...(strength.get(i.exId) ?? []), m]); }));
  const pts = weights.slice(-20), lo = Math.min(...pts.map((p) => p.kg)) - 1, hi = Math.max(...pts.map((p) => p.kg)) + 1, H0 = 110;
  const x = (i: number) => 8 + (i / Math.max(1, pts.length - 1)) * (w - 16), y = (v: number) => H0 - 8 - ((v - lo) / (hi - lo)) * (H0 - 16);
  const last = pts[pts.length - 1];
  return <Screen title="Natija">
    <Card><View style={{ flexDirection: 'row' }}><Big v={String(month.length)} l="mashg'ulot, 30 kunda" /><Big v={String(month.reduce((s, l) => s + l.minutes, 0))} l="daqiqa, 30 kunda" /></View></Card>
    <H>Vazn</H>
    <Card><T color={C.sub} size="sm">{`Hozir ${num(profile.weightKg)} kg, ${BODY_NAME[bodyType(profile)]} (tana vazni indeksi ${num(bmi(profile))}).`}</T>
      {pts.length > 1 && <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityLabel={`Vazn ${num(pts[0].kg)} kg dan ${num(last.kg)} kg ga o'zgardi`}>{w > 0 && <Svg width={w} height={H0}><Path d={pts.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p.kg)}`).join('')} stroke={C.green} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" /><Circle cx={x(pts.length - 1)} cy={y(last.kg)} r={6} fill={C.green} /></Svg>}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><T size="xs" color={C.sub}>{`${dayMonth(new Date(pts[0].date))}: ${num(pts[0].kg)} kg`}</T><T size="xs" color={C.sub}>{`${dayMonth(new Date(last.date))}: ${num(last.kg)} kg`}</T></View></View>}
      <Stepper value={kg} onChange={setKg} step={0.5} min={30} max={250} unit="kg" /><Btn kind="soft" title="Bugungi vaznni saqlash" onPress={() => addWeight(kg)} /></Card>
    <H>Kuch o'sishi</H>
    <Card>{strength.size ? [...strength].slice(0, 12).map(([id, v]) => <Row key={id} title={exerciseById(id)?.name ?? id} sub={`Boshida ${num(v[0])} kg`} right={`${num(v[v.length - 1])} kg`} />) : <T color={C.sub}>Birinchi mashg'ulotdan keyin bu yerda har bir mashqdagi yuk o'sishi ko'rinadi.</T>}</Card>
    {logs.length > 0 && <><H>Tarix</H><Card>{[...logs].reverse().slice(0, 15).map((l, i) => <View key={l.id}>{i > 0 && <Line />}<Row title={l.name} sub={dayMonth(new Date(l.date))} right={`${l.minutes} daqiqa`} /></View>)}</Card></>}
  </Screen>;
}
const Big = ({ v, l }: { v: string; l: string }) => <View style={{ flex: 1 }}><T size="xxl" w="x" color={C.green}>{v}</T><T size="sm" color={C.sub}>{l}</T></View>;
