import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { CONDITIONS } from '../data/conditions';
import { ConditionId, Goal, Place, Profile, Sex } from '../engine/types';
import { Btn, Card, Chip, H1, H2, P, colors, s } from '../ui';

const input = { backgroundColor: colors.card, color: colors.text, borderRadius: 10, padding: 10, marginBottom: 8, fontSize: 16 } as const;

export function Onboarding({ onDone }: { onDone: (p: Profile) => void }) {
  const [name, setName] = useState('');
  const [sex, setSex] = useState<Sex>('male');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [goal, setGoal] = useState<Goal>('general');
  const [place, setPlace] = useState<Place>('gym');
  const [days, setDays] = useState(3);
  const [conds, setConds] = useState<ConditionId[]>([]);

  const toggle = (id: ConditionId) => setConds((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  const a = Number(age), h = Number(height), w = Number(weight);
  const valid = a >= 10 && a <= 90 && h >= 120 && h <= 230 && w >= 30 && w <= 250;

  return (
    <View>
      <H1>Xush kelibsiz!</H1>
      <P>Bir necha savolga javob bering, sizga mos reja tuzamiz.</P>

      <Card>
        <H2>Ma'lumotlaringiz</H2>
        <TextInput style={input} placeholder="Ismingiz" placeholderTextColor={colors.sub} value={name} onChangeText={setName} />
        <View style={s.row}>
          <Chip label="Erkak" active={sex === 'male'} onPress={() => setSex('male')} />
          <Chip label="Ayol" active={sex === 'female'} onPress={() => setSex('female')} />
        </View>
        <TextInput style={input} placeholder="Yosh" placeholderTextColor={colors.sub} keyboardType="number-pad" value={age} onChangeText={setAge} />
        <TextInput style={input} placeholder="Bo'y (sm)" placeholderTextColor={colors.sub} keyboardType="number-pad" value={height} onChangeText={setHeight} />
        <TextInput style={input} placeholder="Vazn (kg)" placeholderTextColor={colors.sub} keyboardType="number-pad" value={weight} onChangeText={setWeight} />
      </Card>

      <Card>
        <H2>Maqsadingiz</H2>
        <P>Bu ilova hamma uchun: ozish, massa olish, shakl yoki sog'ayish. Maqsadni o'zingiz tanlaysiz.</P>
        <View style={s.row}>
          <Chip label="Ozish" active={goal === 'lose_fat'} onPress={() => setGoal('lose_fat')} />
          <Chip label="Mushak o'stirish" active={goal === 'build_muscle'} onPress={() => setGoal('build_muscle')} />
          <Chip label="Umumiy shakl" active={goal === 'general'} onPress={() => setGoal('general')} />
          <Chip label="Sog'ayish / tiklanish" active={goal === 'recovery'} onPress={() => setGoal('recovery')} />
        </View>
      </Card>

      <Card>
        <H2>Qayerda mashq qilasiz?</H2>
        <View style={s.row}>
          <Chip label="Zalda" active={place === 'gym'} onPress={() => setPlace('gym')} />
          <Chip label="Uyda (jihozsiz)" active={place === 'home'} onPress={() => setPlace('home')} />
        </View>
        <H2>Haftasiga necha kun?</H2>
        <View style={s.row}>
          {[2, 3, 4, 5].map((d) => <Chip key={d} label={`${d} kun`} active={days === d} onPress={() => setDays(d)} />)}
        </View>
      </Card>

      <Card>
        <H2>Sog'liq holatingiz</H2>
        <P>Bor narsalarni belgilang. Bu mashqlarni xavfsiz tanlashga yordam beradi.</P>
        <View style={s.row}>
          {CONDITIONS.filter((c) => c.id !== 'pregnancy' || sex === 'female').map((c) => (
            <Chip key={c.id} label={c.nameUz} active={conds.includes(c.id)} onPress={() => toggle(c.id)} />
          ))}
        </View>
      </Card>

      <Btn title="Rejani ko'rsat" disabled={!valid}
        onPress={() => onDone({ name: name.trim(), sex, age: a, heightCm: h, weightKg: w, goal, place, daysPerWeek: days, conditions: conds })} />
      {!valid && <Text style={{ color: colors.sub, textAlign: 'center' }}>Yosh, bo'y va vaznni to'g'ri kiriting.</Text>}
    </View>
  );
}
