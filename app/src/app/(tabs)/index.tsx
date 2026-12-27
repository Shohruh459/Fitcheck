import { router, useIsFocused } from 'expo-router';
import React, { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MUSCLES, MUSCLE_NAME, READY_PCT } from '../../engine/rules';
import { recoveryState, todayAdvice } from '../../engine/recovery';
import { when } from '../../lib/uz';
import { blocked, useApp, useProgram } from '../../store';
import { Btn, C, Card, H, Line, Note, Row, T } from '../../ui';
import { Viewer } from '../../viewer/Viewer';
import { MuscleColors } from '../../viewer/types';

const heat = (pct: number) => (pct < 50 ? C.red : pct < READY_PCT ? '#E0912F' : '#3FA98C');
export default function Today() {
  const { profile, logs, draft } = useApp(), g = useProgram(), i = useSafeAreaInsets(), focused = useIsFocused();
  const st = useMemo(() => (profile ? recoveryState(profile, logs) : null), [profile, logs, focused]);
  if (!profile || !g || !st) return null;
  const t = todayAdvice(profile, g.sessions, logs), lock = blocked(profile), worked = MUSCLES.filter((m) => st[m].pct < 100).sort((a, b) => st[a].pct - st[b].pct);
  const muscles: MuscleColors = {}; worked.forEach((m) => (muscles[m] = [heat(st[m].pct), 1]));
  if (!worked.length) t.session.items.forEach((x) => (muscles[x.exercise.muscle] = ['#3FA98C', 0.85]));
  const title = lock ? 'Avval shifokor' : { train: "Bugun mashq kuni", early: "Bugun dam kuni", rest: "Bugun tiklanish", done: "Bugungi ish tayyor" }[t.kind];
  return <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 28 }}>
    <View style={{ backgroundColor: C.stage, paddingTop: i.top + 14, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden' }}>
      <View style={{ paddingHorizontal: 20 }}><T color={C.stageSub} w="m">{profile.name ? `Assalomu alaykum, ${profile.name}` : 'Assalomu alaykum'}</T><T size="xxl" w="x" color="#fff">{title}</T><T color={C.stageSub} style={{ maxWidth: 340 }}>{lock ? "Rejangiz tayyor. Uni «Reja» bo'limida ko'rib, shifokorga ko'rsating." : t.reason}</T></View>
      <Viewer label="Mushaklaringiz holati ko'rsatilgan odam modeli" scene={{ cmd: 'body', muscles }} visible={focused} style={{ height: 330 }} />
      <View style={{ flexDirection: 'row', gap: 16, paddingHorizontal: 20, paddingBottom: 18, flexWrap: 'wrap' }}>
        {worked.length ? [[C.red, 'Charchagan'], ['#E0912F', 'Tiklanmoqda'], ['#3FA98C', 'Tayyor']].map(([c, l]) => <Dot key={l} c={c} l={l} />) : <Dot c="#3FA98C" l="Bugun ishlaydigan mushaklar" />}
      </View>
    </View>
    <View style={{ padding: 18, gap: 14 }}>
      {lock ? <Card><T w="b" size="lg">Shifokor ruxsati kerak</T><T color={C.sub}>Belgilagan holatingiz sababli mashg'ulotni shifokor ruxsatisiz boshlab bo'lmaydi.</T><Btn title="Shifokor ruxsat berdi" onPress={() => router.push('/profile')} /></Card>
        : <Card>
          <View><T size="lg" w="b">{t.session.name}</T><T color={C.sub}>{`${t.session.items.length} ta mashq, taxminan ${t.session.minutes} daqiqa`}</T></View>
          {draft ? <Btn title="Mashg'ulotni davom ettirish" icon="play" onPress={() => router.push('/workout')} />
            : t.kind === 'rest' || t.kind === 'done' ? <>{t.readyAt && <T size="sm" color={C.sub}>{`Keyingi mashg'ulotga tayyor bo'lasiz: ${when(t.readyAt)}.`}</T>}{t.kind === 'rest' && <Btn kind="line" title="Baribir mashq qilaman" onPress={() => router.push('/workout')} />}</>
              : <Btn title="Mashg'ulotni boshlash" icon="play" onPress={() => router.push('/workout')} />}
          <Line />{t.session.items.map((x) => <Row key={x.exercise.id} title={x.exercise.name} sub={MUSCLE_NAME[x.exercise.muscle]} right={`${x.sets} set`} onPress={() => router.push(`/exercise/${x.exercise.id}`)} />)}
        </Card>}
      {worked.length > 0 && <><H>Mushaklar tiklanishi</H><Card>{worked.map((m) => <View key={m} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Dot c={heat(st[m].pct)} l={MUSCLE_NAME[m]} dark /><T size="sm" color={C.sub}>{st[m].pct >= READY_PCT ? 'tayyor' : st[m].readyAt ? when(st[m].readyAt!) : ''}</T></View>)}</Card></>}
      {g.notes.map((n) => <Note key={n}>{n}</Note>)}
    </View>
  </ScrollView>;
}
const Dot = ({ c, l, dark }: { c: string; l: string; dark?: boolean }) => <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}><View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c }} /><T size="sm" w="m" color={dark ? C.ink : '#fff'}>{l}</T></View>;
