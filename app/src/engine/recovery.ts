import { exerciseById } from '../data/exercises';
import { MUSCLES, READY_PCT, RECOVERY_BASE } from './rules';
import { completed } from './program';
import { Muscle, Profile, Session, WorkoutLog } from './types';

export interface MuscleState { pct: number; readyAt: Date | null }
const H = 36e5;

/** Har bir mushak necha foiz tiklangan: set soni, qiyinlik darajasi va yoshga qarab. */
export function recoveryState(p: Profile, logs: WorkoutLog[], now = new Date()): Record<Muscle, MuscleState> {
  const out = Object.fromEntries(MUSCLES.map((m) => [m, { pct: 100, readyAt: null }])) as Record<Muscle, MuscleState>;
  const age = p.age >= 60 ? 1.3 : p.age >= 45 ? 1.15 : 1, deficit = p.goal === 'lose_fat' ? 1.05 : 1;
  for (const l of logs) {
    const at = +new Date(l.date); if (+now - at > 7 * 24 * H) continue;
    const load: Partial<Record<Muscle, number>> = {}; let hard = 0, n = 0;
    for (const i of l.items) {
      const e = exerciseById(i.exId); if (!e || e.muscle === 'mobility' || !i.sets.length) continue;
      load[e.muscle] = (load[e.muscle] ?? 0) + i.sets.length; e.secondary.forEach((s) => (load[s] = (load[s] ?? 0) + i.sets.length * 0.4)); hard += i.effort; n++;
    }
    const eff = n ? 0.8 + 0.1 * (hard / n) : 1; // oson 0.9 … qiyin 1.1
    for (const m of MUSCLES) {
      const s = load[m]; if (!s) continue;
      const need = RECOVERY_BASE[m] * Math.min(1.35, 0.55 + 0.15 * s) * eff * age * deficit * H, pct = Math.min(100, Math.max(0, ((+now - at) / need) * 100));
      if (pct < out[m].pct) out[m] = { pct: Math.round(pct), readyAt: new Date(at + (need * READY_PCT) / 100) };
    }
  }
  return out;
}

export type TodayKind = 'train' | 'early' | 'rest' | 'done';
export interface Today { kind: TodayKind; session: Session; reason: string; readyAt: Date | null; tired: Muscle[] }

/** Bugun nima qilish kerak: navbatdagi mashg'ulot, mushaklar holati va hafta kunidan kelib chiqib. */
export function todayAdvice(p: Profile, sessions: Session[], logs: WorkoutLog[], now = new Date()): Today {
  const session = sessions[completed(logs) % sessions.length], st = recoveryState(p, logs, now);
  const main = [...new Set(session.items.map((i) => i.exercise.muscle))].filter((m): m is Muscle => m !== 'mobility');
  const tired = main.filter((m) => st[m].pct < READY_PCT);
  const readyAt = tired.length ? new Date(Math.max(...tired.map((m) => +(st[m].readyAt ?? now)))) : null;
  const same = (d: string) => new Date(d).toDateString() === now.toDateString();
  if (logs.some((l) => same(l.date))) return { kind: 'done', session, reason: "Bugungi ish bajarildi. Endi ovqat va uyqu navbati.", readyAt, tired };
  if (tired.length > main.length / 3) return { kind: 'rest', session, reason: "Mushaklaringiz hali tiklanmoqda. Bugun 20–30 daqiqa yengil yuring.", readyAt, tired };
  const wd = (now.getDay() + 6) % 7, last = logs[logs.length - 1], gap = last ? (+now - +new Date(last.date)) / 864e5 : 99;
  if (sessions.some((s) => s.weekday === wd) || gap >= 3) return { kind: 'train', session, reason: gap >= 10 && last ? "Tanaffusdan keyin yuk kamaytirildi. Yengil boshlang." : "Mushaklaringiz tayyor.", readyAt, tired };
  return { kind: 'early', session, reason: "Rejada bugun dam. Tanangiz tayyor, xohlasangiz bugun ham qilsangiz bo'ladi.", readyAt, tired };
}
