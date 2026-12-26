import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { completed } from '../../engine/program';
import { MUSCLE_NAME, PHASES, WEEKDAYS } from '../../engine/rules';
import { useApp, useProgram } from '../../store';
import { Btn, C, Card, H, Line, Note, Row, Screen, T } from '../../ui';

export default function Plan() {
  const g = useProgram(), { logs } = useApp(); if (!g) return null;
  const next = completed(logs) % g.sessions.length;
  return <Screen title="Reja" sub={`${g.week}-hafta. Bajarilgan mashg'ulotlar: ${logs.length}.`}>
    <View style={{ gap: 0 }}>{PHASES.map((p, i) => { const on = g.phase === i + 1; return <View key={p.title} style={{ flexDirection: 'row', gap: 12 }}>
      <View style={{ alignItems: 'center', width: 16 }}><View style={{ width: 16, height: 16, borderRadius: 8, marginTop: 4, backgroundColor: g.phase > i ? C.green : C.line, borderWidth: on ? 4 : 0, borderColor: '#9CCFBF' }} />{i < 2 && <View style={{ flex: 1, width: 3, backgroundColor: g.phase > i + 1 ? C.green : C.line }} />}</View>
      <View style={{ flex: 1, paddingBottom: 12 }}><T w={on ? 'b' : 's'} color={on ? C.ink : C.sub}>{`${p.title}, ${p.weeks}`}</T>{on && <T size="sm" color={C.sub}>{p.text}</T>}</View></View>; })}</View>
    {g.sessions.map((s) => <Card key={s.index}><View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}><View style={{ flex: 1 }}><T size="lg" w="b">{s.name}</T><T size="sm" color={C.sub}>{`${WEEKDAYS[s.weekday]}, ${s.minutes} daqiqa`}</T></View>{s.index === next && <T size="sm" w="b" color={C.green}>Navbatdagi</T>}</View><Line />
      {s.items.map((x) => <Row key={x.exercise.id} title={x.exercise.name} sub={MUSCLE_NAME[x.exercise.muscle]} onPress={() => router.push(`/exercise/${x.exercise.id}`)}
        right={`${x.sets} × ${x.range.min}–${x.range.max}${x.exercise.hold ? ' s' : ''}`} />)}</Card>)}
    {g.skipped.length > 0 && <Note kind="warn" title="Rejaga kirmadi">{`${g.skipped.map((s) => MUSCLE_NAME[s.muscle]).join(', ')}: ${g.skipped[0].reason}`}</Note>}
    <H>Nega aynan shunday</H>
    <Card><T color={C.sub}>Kunni o'tkazib yuborsangiz, reja surilib boradi va hech narsa yo'qolmaydi. Bir mushakka kamida 48 soat dam beriladi. Katta mushaklar mashg'ulot boshida, qorin oxirida ishlaydi, chunki charchagan qorin belni himoya qila olmaydi.</T></Card>
    <Btn kind="soft" title="Hamma mashqlar" onPress={() => router.push('/library')} />
  </Screen>;
}
