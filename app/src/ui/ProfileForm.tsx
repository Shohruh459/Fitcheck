import React, { useState } from 'react';
import { View } from 'react-native';
import { CONDITIONS } from '../data/conditions';
import { BODY_NAME, GOAL_NAME, bmi, bodyType, suggestGoal } from '../engine/rules';
import { Activity, ConditionId, Goal, Profile } from '../engine/types';
import { num } from '../lib/uz';
import { C, Card, Chip, Field, H, Note, T, Wrap } from './index';

export interface Form { name: string; sex: 'male' | 'female' | null; age: string; height: string; weight: string; goal: Goal | null; place: 'gym' | 'home'; homeDumbbells: boolean; activity: Activity; experience: 'new' | 'returning'; days: number; conditions: ConditionId[] }
export const emptyForm: Form = { name: '', sex: null, age: '', height: '', weight: '', goal: null, place: 'gym', homeDumbbells: false, activity: 'sedentary', experience: 'new', days: 3, conditions: [] };
export const fromProfile = (p: Profile): Form => ({ name: p.name, sex: p.sex, age: String(p.age), height: String(p.heightCm), weight: num(p.weightKg), goal: p.goal, place: p.place, homeDumbbells: p.homeDumbbells, activity: p.activity, experience: p.experience, days: p.daysPerWeek, conditions: p.conditions });
const n = (s: string) => Number(s.replace(',', '.'));
export const bodyError = (f: Form): string | null => !f.sex ? "Jinsingizni tanlang." : !(n(f.age) >= 12 && n(f.age) <= 90) ? "Yosh 12 dan 90 gacha bo'lsin." : !(n(f.height) >= 120 && n(f.height) <= 230) ? "Bo'yni santimetrda yozing, masalan 172." : !(n(f.weight) >= 30 && n(f.weight) <= 250) ? "Vaznni kilogrammda yozing, masalan 70." : null;
export function toProfile(f: Form, old?: Profile | null): Profile {
  const conditions = f.sex === 'male' ? f.conditions.filter((c) => c !== 'pregnancy') : f.conditions, same = !!old && old.goal === f.goal && conditions.every((c) => old.conditions.includes(c));
  return { name: f.name.trim(), sex: f.sex!, age: Math.floor(n(f.age)), heightCm: n(f.height), weightKg: n(f.weight), goal: f.goal!, place: f.place, homeDumbbells: f.homeDumbbells, activity: f.activity, experience: f.experience, daysPerWeek: f.days, conditions,
    doctorCleared: same ? old!.doctorCleared : false, createdAt: old?.createdAt ?? new Date().toISOString(), swaps: old?.swaps ?? {} };
}
type P = { f: Form; set: (p: Partial<Form>) => void };
export const BodyStep = ({ f, set }: P) => <View style={{ gap: 14 }}><Field label="Ism (ixtiyoriy)" value={f.name} onChange={(name) => set({ name })} />
  <View style={{ gap: 6 }}><T size="sm" w="s" color={C.sub}>Jins</T><Wrap><Chip label="Erkak" on={f.sex === 'male'} onPress={() => set({ sex: 'male' })} /><Chip label="Ayol" on={f.sex === 'female'} onPress={() => set({ sex: 'female' })} /></Wrap></View>
  <Field numeric label="Yosh" unit="yosh" value={f.age} onChange={(age) => set({ age })} /><Field numeric label="Bo'y" unit="sm" value={f.height} onChange={(height) => set({ height })} /><Field numeric label="Vazn" unit="kg" value={f.weight} onChange={(weight) => set({ weight })} /></View>;
const GOALS: [Goal, string][] = [['lose_fat', "Ortiqcha yog'ni kamaytirish, mushakni saqlash"], ['build_muscle', "Vazn va mushak qo'shish"], ['general', "Kuchli, chaqqon va sog'lom bo'lish"], ['recovery', "Kasallik yoki uzoq tanaffusdan keyin asta qaytish"]];
export function GoalStep({ f, set }: P) {
  const b = { heightCm: n(f.height), weightKg: n(f.weight), age: n(f.age), conditions: f.conditions }, sg = suggestGoal(b);
  return <View style={{ gap: 10 }}><T color={C.sub}>{`Bo'y va vazningiz bo'yicha: ${BODY_NAME[bodyType(b)]} (tana vazni indeksi ${num(bmi(b))}).`}</T>{GOALS.map(([g, d]) => <Chip key={g} label={GOAL_NAME[g] + (sg === g ? '  (tavsiya)' : '')} sub={d} on={f.goal === g} onPress={() => set({ goal: g })} />)}</View>;
}
export const LifeStep = ({ f, set }: P) => <View style={{ gap: 14 }}>
  <Q t="Qayerda mashq qilasiz?"><Chip label="Zalda" on={f.place === 'gym'} onPress={() => set({ place: 'gym' })} /><Chip label="Uyda" on={f.place === 'home'} onPress={() => set({ place: 'home' })} /></Q>
  {f.place === 'home' && <Q t="Gantelingiz bormi?"><Chip label="Yo'q" on={!f.homeDumbbells} onPress={() => set({ homeDumbbells: false })} /><Chip label="Bor" on={f.homeDumbbells} onPress={() => set({ homeDumbbells: true })} /></Q>}
  <Q t="Haftasiga necha kun?">{[2, 3, 4, 5].map((d) => <Chip key={d} label={`${d} kun`} on={f.days === d} onPress={() => set({ days: d })} />)}</Q>
  <Q t="Kuningiz qanday o'tadi?"><Chip label="Ko'proq o'tirib" on={f.activity === 'sedentary'} onPress={() => set({ activity: 'sedentary' })} /><Chip label="Yurib, harakatda" on={f.activity === 'moderate'} onPress={() => set({ activity: 'moderate' })} /><Chip label="Jismoniy mehnat" on={f.activity === 'active'} onPress={() => set({ activity: 'active' })} /></Q>
  <Q t="Zal tajribangiz"><Chip label="Endi boshlayman" on={f.experience === 'new'} onPress={() => set({ experience: 'new' })} /><Chip label="Avval shug'ullanganman" on={f.experience === 'returning'} onPress={() => set({ experience: 'returning' })} /></Q></View>;
const Q = ({ t, children }: { t: string; children: React.ReactNode }) => <View style={{ gap: 8 }}><T w="b">{t}</T><Wrap>{children}</Wrap></View>;
export const HealthStep = ({ f, set }: P) => { const list = CONDITIONS.filter((c) => c.id !== 'pregnancy' || f.sex === 'female'), tog = (id: ConditionId) => set({ conditions: f.conditions.includes(id) ? f.conditions.filter((x) => x !== id) : [...f.conditions, id] });
  return <View style={{ gap: 12 }}><T color={C.sub}>Bo'lsa belgilang, bo'lmasa shunchaki davom eting. Shunga qarab xavfli mashqlar olib tashlanadi.</T><Wrap><Chip label="Hech qaysi" on={!f.conditions.length} onPress={() => set({ conditions: [] })} />{list.map((c) => <Chip key={c.id} label={c.name} on={f.conditions.includes(c.id)} onPress={() => tog(c.id)} />)}</Wrap>
    {list.some((c) => c.requiresDoctor && f.conditions.includes(c.id)) && <Note kind="warn" title="Shifokor ruxsati kerak bo'ladi">Rejani ko'rasiz, lekin mashg'ulotni shifokor ruxsatidan keyin boshlaysiz.</Note>}</View>; };
export { Card, H };
