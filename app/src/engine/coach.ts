import { isCautious, isDeload, referenceMass } from './rules';
import { needsDoctor } from './program';
import { Exercise, ExerciseLog, PlanItem, Profile, Readiness, WorkoutLog } from './types';

export interface Prescription { sets: number; reps: number; weight: number; restSec: number; firstTime: boolean; note: string; trend: 'up' | 'same' | 'down' }

const roundTo = (x: number, step: number, min: number) => Math.max(min, Math.round(x / step) * step);

export function startingWeight(e: Exercise, p: Profile): number {
  if (!e.load) return 0;
  let w = referenceMass(p) * (p.sex === 'male' ? e.load.m : e.load.f);
  if (p.age >= 65) w *= 0.65; else if (p.age >= 50) w *= 0.8; else if (p.age < 18) w *= 0.75;
  if (p.experience === 'returning') w *= 1.15;
  if (isCautious(p, needsDoctor(p))) w *= 0.7;
  return roundTo(w, e.load.step, e.load.min);
}

/** Holatga qarab bugungi yukni kamaytirish. null = bugun mashq qilinmasin. */
export function readinessFactor(r?: Readiness): { load: number; setCut: number; text: string } | null {
  if (!r) return { load: 1, setCut: 0, text: '' };
  if (r.sick) return null;
  const s = r.sleep + r.energy + r.soreness;
  if (s <= 4) return { load: 0.85, setCut: 1, text: "Bugun holsizroqsiz: yuk 15 foizga va har mashqda bitta set kamaytirildi." };
  if (s <= 5) return { load: 0.95, setCut: 0, text: "Yuk biroz yengillashtirildi." };
  return { load: 1, setCut: 0, text: s === 9 ? "Holatingiz a'lo." : '' };
}

export function lastLog(id: string, logs: WorkoutLog[]): { log: ExerciseLog; date: Date } | null {
  for (let i = logs.length - 1; i >= 0; i--) { const x = logs[i].items.find((q) => q.exId === id && q.sets.length); if (x) return { log: x, date: new Date(logs[i].date) }; }
  return null;
}

/** Trener qarori: bugun necha kg, necha takror. Avval takror oshadi, yuqori chegaraga yetgach og'irlik oshadi. */
export function prescribe(item: PlanItem, p: Profile, logs: WorkoutLog[], week: number, r?: Readiness, now = new Date()): Prescription {
  const e = item.exercise, { min, max } = item.range, rf = readinessFactor(r) ?? { load: 1, setCut: 0, text: '' };
  const sets = Math.max(1, item.sets - rf.setCut), base = { sets, restSec: item.restSec };
  // Foydalanuvchi ishlatgan aniq yuk saqlanadi; kamaytirish esa kamida bir qadam bo'ladi
  const fit = (w: number, from = w) => {
    if (!e.load) return 0; const x = w * rf.load; if (x === from) return from;
    return x < from ? Math.max(e.load.min, Math.min(Math.round(x / e.load.step) * e.load.step, from - e.load.step)) : roundTo(x, e.load.step, e.load.min);
  };
  const prev = lastLog(e.id, logs), repStep = e.hold ? 5 : 1;
  if (!prev) return { ...base, reps: min, weight: fit(startingWeight(e, p)), firstTime: true, trend: 'same',
    note: e.load ? "Birinchi marta: bu taxminiy yuk. Birinchi setdan keyin o'zingizga moslang, oxirida yana 3 ta qila oladigan holat qolsin." : "Birinchi marta: shoshilmang, harakatni o'rganing." };

  const { log, date } = prev, w = Math.max(...log.sets.map((s) => s.weight)), reps = log.sets.map((s) => s.reps), low = Math.min(...reps), gap = (+now - +date) / 864e5;
  const mk = (weight: number, target: number, note: string, trend: Prescription['trend']): Prescription => ({ ...base, reps: Math.min(max, Math.max(min, target)), weight: weight > w && rf.load === 1 ? weight : fit(weight, w), firstTime: false, note, trend });
  if (gap >= 14) return mk(w * (gap >= 28 ? 0.75 : 0.85), min, "Uzoq tanaffusdan keyin yuk kamaytirildi.", 'down');
  if (isDeload(week)) return mk(w * 0.85, min, "Yengil hafta: tana to'liq tiklansin.", 'down');
  if (log.effort === 3 && low < min) return mk(w * 0.9, min, "O'tgan safar og'ir keldi, yukni kamaytirdik.", 'down');
  if (low >= max && log.effort <= 2) {
    if (!e.load) return mk(0, max, e.hold ? "Vaqt chegarasiga yetdingiz. Endi shakl toza bo'lsin." : "Yuqori chegaradasiz: tushishni 3 soniyaga sekinlashtiring yoki murakkabroq turiga o'ting.", 'same');
    // Bir qadamdan ortiq oshirmaymiz: yangi odamda bo'g'im va paylar mushakdan sekinroq kuchayadi
    const next = Math.max(w + e.load.step, roundTo(w * (log.effort === 1 ? 1.05 : 1.025), e.load.step, e.load.min));
    return mk(next, min, "Hamma setni to'liq bajardingiz, yuk bir qadam oshdi.", 'up');
  }
  if (log.effort === 3) return mk(w, low, "Shu yukda qolamiz, harakat tozalansin.", 'same');
  return mk(w, low + (log.effort === 1 ? 2 : 1) * repStep, "Yuk o'sha, takror oshadi.", 'up');
}
