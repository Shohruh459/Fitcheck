import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { conditionById } from '../../data/conditions';
import { exerciseById } from '../../data/exercises';
import { prescribe } from '../../engine/coach';
import { alternatives, isSafe } from '../../engine/program';
import { MUSCLE_NAME } from '../../engine/rules';
import { num } from '../../lib/uz';
import { swapExercise, useApp, useProgram } from '../../store';
import { BackBtn, Btn, C, Card, H, Note, Row, T } from '../../ui';
import { Viewer } from '../../viewer/Viewer';
import { sayAlways, stopVoice } from '../../voice';

export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(), e = exerciseById(String(id)), { profile: p, logs } = useApp(), g = useProgram(), i = useSafeAreaInsets(), focused = useIsFocused(), [slow, setSlow] = useState(true);
  useEffect(() => stopVoice, []);
  if (!e || !p || !g) return null;
  const item = g.sessions.flatMap((s) => s.items).find((x) => x.exercise.id === e.id), rx = item && prescribe(item, p, logs, g.week), safe = isSafe(e, p), alts = e.muscle === 'mobility' ? [] : alternatives(e, p, logs).slice(0, 4);
  return <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: i.bottom + 28 }}>
    <View style={{ backgroundColor: C.stage, paddingTop: i.top + 10, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}><View style={{ paddingHorizontal: 16 }}><BackBtn dark onPress={() => router.back()} /></View>
      <Viewer label={`${e.name} mashqining 3D ko'rinishi`} style={{ height: 330 }} visible={focused} playing={slow} scene={{ cmd: 'show', id: e.id, primary: [e.muscle], secondary: e.secondary }} />
      <View style={{ flexDirection: 'row', gap: 10, padding: 16, paddingTop: 0 }}><Btn style={{ flex: 1 }} kind="stage" icon="sound" title="Tushuntirish" onPress={() => sayAlways(e.id)} /><Btn style={{ flex: 1 }} kind="stage" icon={slow ? 'pause' : 'play'} title={slow ? "To'xtatish" : 'Davom'} onPress={() => setSlow(!slow)} /></View></View>
    <View style={{ padding: 18, gap: 14 }}><View><T size="xl" w="x">{e.name}</T><T color={C.sub}><T w="s" color={C.red}>{MUSCLE_NAME[e.muscle]}</T>{e.secondary.length ? `. Yordamchi: ${e.secondary.map((m) => MUSCLE_NAME[m].toLowerCase()).join(', ')}` : ''}</T></View>
      {!safe && <Note kind="danger" title="Sizga tavsiya etilmaydi">{`Sabab: ${e.avoid.filter((c) => p.conditions.includes(c)).map((c) => conditionById(c).name).join(', ')}.`}</Note>}
      {e.caution.filter((c) => p.conditions.includes(c)).map((c) => <Note key={c} kind="warn" title={conditionById(c).name}>{conditionById(c).caution}</Note>)}
      {rx && <Card><T w="b">{`${rx.sets} set × ${rx.reps} ${e.hold ? 'soniya' : 'takror'}${rx.weight ? `, ${num(rx.weight)} kg${e.load?.pair ? ' dan' : ''}` : ''}${e.perSide ? ' (har tomonga)' : ''}`}</T><T size="sm" color={C.sub}>{`Setlar orasida ${rx.restSec} soniya dam. ${rx.note}`}</T></Card>}
      <H>Qanday bajariladi</H><Card>{e.steps.map((s, k) => <View key={s} style={{ flexDirection: 'row', gap: 12 }}><T w="x" color={C.green} style={{ width: 16 }}>{String(k + 1)}</T><T style={{ flex: 1 }}>{s}</T></View>)}</Card>
      <H>Ko'p uchraydigan xatolar</H><Card>{e.mistakes.map((s) => <View key={s} style={{ flexDirection: 'row', gap: 12 }}><T w="x" color={C.red} style={{ width: 16 }}>×</T><T style={{ flex: 1 }}>{s}</T></View>)}</Card>
      {alts.length > 0 && <><H>{item ? "O'rniga boshqasini tanlash" : "O'xshash mashqlar"}</H><Card>{alts.map((a) => <Row key={a.id} title={a.name} sub={a.level === 2 ? "O'rtacha" : 'Oson'} onPress={() => router.push(`/exercise/${a.id}`)} right={item ? <Btn kind="soft" title="Tanlash" onPress={() => { swapExercise(e.id, a.id); router.replace(`/exercise/${a.id}`); }} /> : undefined} />)}</Card></>}
    </View></ScrollView>;
}
