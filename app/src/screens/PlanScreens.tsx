import React, { useEffect, useRef, useState } from 'react';
import { Image, View } from 'react-native';
import { EXERCISE_IMAGES } from '../data/images';
import * as Speech from 'expo-speech';
import { MUSCLE_NAME_UZ, ADAPTATION_WEEKS, RECOVERY_HOURS } from '../engine/rules';
import { Plan, PlanItem, Session } from '../engine/types';
import { Btn, Card, H1, H2, P, Warn, colors } from '../ui';

const GOAL_UZ = { lose_fat: 'Ozish', build_muscle: "Mushak o'stirish", general: 'Umumiy shakl', recovery: "Sog'ayish" } as const;
export const WEEKDAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba'];

export function PlanScreen({ plan, onOpen, onSupps, onReset }: {
  plan: Plan; onOpen: (s: Session) => void; onSupps: () => void; onReset: () => void;
}) {
  return (
    <View>
      <H1>Sizning haftalik rejangiz</H1>
      {plan.safety.requiresDoctor && <Warn danger>⚠ {plan.safety.messagesUz[0]}</Warn>}
      {plan.safety.messagesUz.slice(plan.safety.requiresDoctor ? 1 : 0).map((m, i) => <Warn key={i}>{m}</Warn>)}
      {plan.skippedMuscles.map((m, i) => <Warn key={'sk' + i}>{MUSCLE_NAME_UZ[m.muscle]}: {m.reasonUz}</Warn>)}
      {plan.suggestedGoal && (
        <Warn>
          Tana vazni indeksingizga ko'ra sizga «{GOAL_UZ[plan.suggestedGoal]}» maqsadi mos kelishi mumkin. Xohlasangiz ma'lumotlarni o'zgartirib ko'ring.
        </Warn>
      )}
      {plan.sessions.map((sn, i) => (
        <Card key={i}>
          <H2>{WEEKDAYS[sn.weekday]}: {sn.nameUz}</H2>
          <P>{sn.items.map((it) => it.exercise.nameUz).join(' • ')}</P>
          <Btn title="Mashg'ulotni ochish" onPress={() => onOpen(sn)} />
        </Card>
      ))}
      <Card>
        <H2>Bosqichma-bosqich o'sish</H2>
        {plan.phases.map((ph, i) => <P key={i} style={{ marginBottom: 6 }}>{ph.titleUz}: {ph.textUz}</P>)}
      </Card>
      <Card>
        <H2>Kardio</H2>
        <P>{plan.cardioUz}</P>
      </Card>
      <Card>
        <H2>Maslahatlar</H2>
        {plan.notesUz.map((n, i) => <P key={i} style={{ marginBottom: 6 }}>• {n}</P>)}
      </Card>
      <Btn title="Vitaminlar va qo'shimchalar" kind="ghost" onPress={onSupps} />
      <Btn title="Ma'lumotlarni o'zgartirish" kind="ghost" onPress={onReset} />
    </View>
  );
}

export function SessionScreen({ session, onOpen, onBack }: {
  session: Session; onOpen: (i: PlanItem) => void; onBack: () => void;
}) {
  return (
    <View>
      <H1>{WEEKDAYS[session.weekday]}: {session.nameUz}</H1>
      {session.items.map((it, i) => (
        <Card key={i}>
          <H2>{i + 1}. {it.exercise.nameUz}</H2>
          <P>Mushak: {MUSCLE_NAME_UZ[it.exercise.muscle]}</P>
          <P>
            {it.setsAdaptation} set ({ADAPTATION_WEEKS} hafta), keyin {it.setsNormal} set ×{' '}
            {it.reps ? `${it.reps.min}–${it.reps.max} takror` : `${it.holdSeconds!.min}–${it.holdSeconds!.max} soniya`}
          </P>
          <P>Setlar orasida dam: {Math.round(it.restSec / 60 * 10) / 10} daqiqa</P>
          {it.warnings.map((w, k) => <Warn key={k}>{w}</Warn>)}
          <Btn title="Batafsil" onPress={() => onOpen(it)} />
        </Card>
      ))}
      <Btn title="Orqaga" kind="ghost" onPress={onBack} />
    </View>
  );
}

export function ExerciseScreen({ item, onBack }: { item: PlanItem; onBack: () => void }) {
  const e = item.exercise;
  const [left, setLeft] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { Speech.stop(); if (timer.current) clearInterval(timer.current); }, []);

  const speak = () => {
    const text =
      `${e.nameUz}. ` + e.stepsUz.join(' ') + ' Xatolar: ' + e.mistakesUz.join(' ') +
      ` Setlar orasida ${Math.round(item.restSec / 60 * 10) / 10} daqiqa dam oling.`;
    Speech.stop();
    Speech.speak(text, { language: 'uz-UZ', rate: 0.9 });
  };
  const startRest = () => {
    if (timer.current) clearInterval(timer.current);
    setLeft(item.restSec);
    timer.current = setInterval(() => setLeft((l) => {
      if (l <= 1) { if (timer.current) clearInterval(timer.current); Speech.speak('Dam tugadi, keyingi setni boshlang.', { language: 'uz-UZ' }); return 0; }
      return l - 1;
    }), 1000);
  };

  return (
    <View>
      <H1>{e.nameUz}</H1>
      {EXERCISE_IMAGES[e.id] && (
        <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {EXERCISE_IMAGES[e.id].map((src, i) => (
            <Image key={i} source={src} resizeMode="cover" style={{ width: '49%', aspectRatio: 1.4, borderRadius: 8 }} />
          ))}
        </Card>
      )}
      <Card>
        <P>Asosiy mushak: {MUSCLE_NAME_UZ[e.muscle]}</P>
        {e.secondary.length > 0 && <P>Yordamchi: {e.secondary.map((m) => MUSCLE_NAME_UZ[m]).join(', ')}</P>}
        <P>Bu mushakka dam: kamida {RECOVERY_HOURS[e.muscle].min} soat, ideal {RECOVERY_HOURS[e.muscle].ideal} soat.</P>
      </Card>
      {item.warnings.map((w, k) => <Warn key={k}>{w}</Warn>)}
      <Card>
        <H2>Qanday bajariladi</H2>
        {e.stepsUz.map((t, i) => <P key={i}>{i + 1}. {t}</P>)}
        {e.mistakesUz.length > 0 && <>
          <H2>Keng uchraydigan xatolar</H2>
          {e.mistakesUz.map((t, i) => <P key={i}>• {t}</P>)}
        </>}
      </Card>
      <Btn title="🔊 Ovozli tushuntirish" onPress={speak} />
      <Btn title={left > 0 ? `Dam: ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Dam taymerini boshlash'} kind="ghost" onPress={startRest} />
      <Btn title="Orqaga" kind="ghost" onPress={onBack} />
    </View>
  );
}
