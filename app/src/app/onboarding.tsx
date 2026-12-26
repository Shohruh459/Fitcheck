import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { saveProfile } from '../store';
import { BackBtn, Btn, C, Meter, Screen, T } from '../ui';
import { BodyStep, Form, GoalStep, HealthStep, LifeStep, bodyError, emptyForm, toProfile } from '../ui/ProfileForm';
import { Viewer } from '../viewer/Viewer';
import { say } from '../voice';

const TITLES = ["O'zingiz haqingizda", "Sog'lig'ingiz", 'Maqsadingiz', 'Sharoitingiz'];
export default function Onboarding() {
  const [step, setStep] = useState(-1), [f, setF] = useState<Form>(emptyForm), [err, setErr] = useState(false), i = useSafeAreaInsets(), set = (p: Partial<Form>) => setF((x) => ({ ...x, ...p }));
  if (step < 0) return <View style={{ flex: 1, backgroundColor: C.stage, paddingTop: i.top }}><Viewer label="Cho'kkalash mashqini bajarayotgan 3D manken" style={{ flex: 1, minHeight: 220 }} scene={{ cmd: 'show', id: 'bodyweight_squat', primary: ['quads'], secondary: ['glutes'] }} />
    <ScrollView style={{ flexGrow: 0, maxHeight: '58%' }} contentContainerStyle={{ padding: 22, paddingBottom: i.bottom + 20, gap: 12 }}><T size="xxl" w="x" color="#fff">Cho'ntagingizdagi trener</T><T color={C.stageSub}>Tanangizga mos reja tuzadi, har mashqni 3D da ko'rsatadi, ovoz bilan yo'l-yo'riq beradi va mushaklaringiz qachon tiklanishini hisoblaydi. Internet kerak emas.</T>
      <Btn title="Boshlash" onPress={() => { say('p_welcome'); setStep(0); }} /><T size="xs" color={C.stageSub}>Davom etish bilan rozi bo'lasiz: ilova umumiy maslahat beradi va shifokor o'rnini bosmaydi. Ma'lumotlaringiz faqat shu telefonda saqlanadi.</T></ScrollView></View>;
  const e = step === 0 ? bodyError(f) : step === 2 && !f.goal ? "Maqsadni tanlang." : null;
  const next = () => { if (e) return setErr(true); setErr(false); if (step < 3) return setStep(step + 1); saveProfile(toProfile(f)); router.replace('/'); };
  return <Screen key={step} footer={<>{err && e && <T size="sm" w="s" color={C.red}>{e}</T>}<Btn title={step < 3 ? 'Davom etish' : 'Rejani tuzish'} onPress={next} /></>}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><BackBtn onPress={() => setStep(step - 1)} /><View style={{ flex: 1 }}><Meter pct={(step + 1) * 25} /></View></View><T size="xxl" w="x">{TITLES[step]}</T>
    {[<BodyStep f={f} set={set} />, <HealthStep f={f} set={set} />, <GoalStep f={f} set={set} />, <LifeStep f={f} set={set} />][step]}
  </Screen>;
}
