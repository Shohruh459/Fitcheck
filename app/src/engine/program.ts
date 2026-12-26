import { conditionById } from '../data/conditions';
import { EXERCISES, exerciseById } from '../data/exercises';
import { MIN_GAP_HOURS, bmi, isCautious, isDeload, maxLevel, phaseOf, rangeFor, restFor, setsFor } from './rules';
import { Exercise, Muscle, PlanItem, Profile, Program, Session, WorkoutLog } from './types';

type Day = { weekday: number; name: string; slots: Muscle[] };
const FULL: Muscle[] = ['quads', 'chest', 'back', 'hamstrings', 'shoulders', 'core'];
const FULL_B: Muscle[] = ['glutes', 'back', 'chest', 'quads', 'biceps', 'triceps'];
const UPPER: Muscle[] = ['back', 'chest', 'shoulders', 'biceps', 'triceps'];
const LOWER: Muscle[] = ['quads', 'hamstrings', 'glutes', 'calves', 'core'];
export const SCHEDULES: Record<number, Day[]> = {
  2: [{ weekday: 0, name: "Butun tana A", slots: FULL }, { weekday: 3, name: "Butun tana B", slots: FULL_B }],
  3: [{ weekday: 0, name: "Butun tana A", slots: FULL }, { weekday: 2, name: "Butun tana B", slots: FULL_B }, { weekday: 4, name: "Butun tana C", slots: ['quads', 'back', 'chest', 'glutes', 'calves', 'core'] }],
  4: [{ weekday: 0, name: "Tana yuqorisi A", slots: UPPER }, { weekday: 1, name: "Oyoq va qorin A", slots: LOWER }, { weekday: 3, name: "Tana yuqorisi B", slots: UPPER }, { weekday: 4, name: "Oyoq va qorin B", slots: LOWER }],
  5: [{ weekday: 0, name: "Ko'krak, yelka, triceps", slots: ['chest', 'chest', 'shoulders', 'triceps'] }, { weekday: 1, name: "Orqa va biceps", slots: ['back', 'back', 'biceps', 'core'] },
    { weekday: 2, name: "Oyoq", slots: ['quads', 'hamstrings', 'glutes', 'calves'] }, { weekday: 4, name: "Tana yuqorisi", slots: UPPER }, { weekday: 5, name: "Oyoq va qorin", slots: LOWER }],
};

export const equipmentOk = (e: Exercise, p: Profile) =>
  e.equipment === 'bodyweight' || (p.place === 'gym' ? e.equipment !== 'backpack' : e.equipment === 'backpack' || (e.equipment === 'dumbbell' && p.homeDumbbells && !['db_bench_press', 'incline_db_press'].includes(e.id)));
export const isSafe = (e: Exercise, p: Profile) => !e.avoid.some((c) => p.conditions.includes(c));
const cautionCount = (e: Exercise, p: Profile) => e.caution.filter((c) => p.conditions.includes(c)).length;

/** So'nggi 14 kunda og'riq bergan mashqlar vaqtincha chiqarib turiladi. */
export function painful(logs: WorkoutLog[], now = new Date()): Set<string> {
  const out = new Set<string>();
  for (const l of logs) if (+now - +new Date(l.date) < 14 * 864e5) l.items.forEach((i) => i.pain && out.add(i.exId));
  return out;
}
/** Mashg'ulot haftasi taqvim bo'yicha emas, bajarilgan mashg'ulotlar bo'yicha sanaladi: kasal bo'lib qolgan odam orqada qolmaydi. */
export const completed = (logs: WorkoutLog[]) => logs.filter((l) => !l.partial).length;
export const trainingWeek = (logs: WorkoutLog[], days: number) => Math.floor(completed(logs) / days) + 1;

export function daysFor(p: Profile, requiresDoctor: boolean) {
  const d = Math.min(5, Math.max(2, Math.round(p.daysPerWeek)));
  return isCautious(p, requiresDoctor) ? Math.min(3, d) : d;
}
export const needsDoctor = (p: Profile) => p.goal === 'recovery' || p.conditions.some((c) => conditionById(c).requiresDoctor);

/** Muqobil mashqlar: o'sha mushak, jihoz va sog'liq mos. */
export function alternatives(e: Exercise, p: Profile, logs: WorkoutLog[] = []): Exercise[] {
  const bad = painful(logs);
  return EXERCISES.filter((x) => x.id !== e.id && x.muscle === e.muscle && equipmentOk(x, p) && isSafe(x, p) && !bad.has(x.id))
    .sort((a, b) => cautionCount(a, p) - cautionCount(b, p) || a.level - b.level);
}

export function buildProgram(p: Profile, logs: WorkoutLog[] = [], now = new Date()): Program {
  const requiresDoctor = needsDoctor(p), cautious = isCautious(p, requiresDoctor), days = daysFor(p, requiresDoctor);
  const week = trainingWeek(logs, days), bad = painful(logs, now), lvl = maxLevel(p.experience, week, cautious);
  const messages: string[] = [], notes: string[] = [];
  p.conditions.forEach((c) => messages.push(`${conditionById(c).name}. ${conditionById(c).advice}`));
  if (p.age < 16) messages.push("16 yoshgacha mashqni ota-ona yoki trener nazoratida, yengil yuk bilan bajaring.");
  if (p.age >= 60 && !requiresDoctor) messages.push("60 yoshdan keyin boshlashdan oldin shifokor ko'rigidan o'ting.");
  if (bmi(p) >= 35) messages.push("Bo'g'imlarni asrash uchun sakrash yo'q, yuk asta oshadi. Boshlashdan oldin shifokor bilan maslahatlashing.");
  if (days < p.daysPerWeek) notes.push(`Xavfsizlik uchun reja haftasiga ${days} kunga tushirildi.`);
  if (isDeload(week)) notes.push("Bu hafta yengil: setlar kamaytirildi, tana to'liq tiklanadi.");
  if (p.activity === 'active') notes.push("Kun bo'yi jismoniy ishlaysiz, shuning uchun oyoq mashqlariga bitta set kam berildi.");

  const skippedSet = new Set<Muscle>(), count: Partial<Record<Muscle, number>> = {};
  const sessions: Session[] = SCHEDULES[days].map((day, index) => {
    const items: PlanItem[] = [], here = new Set<string>();
    for (const m of day.slots) {
      const ok = EXERCISES.filter((e) => e.muscle === m && equipmentOk(e, p) && isSafe(e, p) && !bad.has(e.id));
      let pool = ok.filter((e) => e.level <= lvl && !here.has(e.id));
      if (!pool.length && !cautious) pool = ok.filter((e) => !here.has(e.id));
      if (!pool.length) { if (!ok.length) skippedSet.add(m); continue; }
      const best = Math.min(...pool.map((e) => cautionCount(e, p)));
      pool = pool.filter((e) => cautionCount(e, p) === best);
      if (lvl === 2) pool = [...pool.filter((e) => e.level === 2), ...pool.filter((e) => e.level === 1)];
      pool = [...pool.filter((e) => e.compound), ...pool.filter((e) => !e.compound)]; // avval murakkab, foydasi ko'proq mashqlar
      const n = count[m] ?? 0; count[m] = n + 1;
      let e = pool[n % Math.min(pool.length, 2)];
      const sw = p.swaps?.[e.id] ? exerciseById(p.swaps[e.id]) : undefined;
      if (sw && equipmentOk(sw, p) && isSafe(sw, p) && !bad.has(sw.id) && !here.has(sw.id)) e = sw;
      here.add(e.id);
      let sets = setsFor(e, week, p.goal);
      if (p.activity === 'active' && ['quads', 'hamstrings', 'glutes', 'calves'].includes(m)) sets = Math.max(1, sets - 1);
      items.push({ exercise: e, sets, range: rangeFor(e, p, week, cautious), restSec: restFor(e, p, cautious), warnings: e.caution.filter((c) => p.conditions.includes(c)).map((c) => conditionById(c).caution) });
    }
    // Tartib: katta va murakkab mashqlar tana tetikligida, qorin oxirida (charchagan qorin belni himoya qila olmaydi)
    const rank = (i: PlanItem) => (i.exercise.muscle === 'core' ? 3 : i.exercise.compound ? 0 : i.exercise.muscle === 'calves' ? 2 : 1);
    items.sort((a, b) => rank(a) - rank(b));
    const wu = p.activity === 'sedentary' ? ['march', 'arm_circles', 'cat_cow', 'hip_hinge'] : ['march', 'arm_circles', 'hip_hinge'];
    const warmup = wu.map((id) => exerciseById(id)!).filter((e) => cautionCount(e, p) === 0);
    const sec = items.reduce((s, i) => s + i.sets * ((i.exercise.hold ? i.range.max : i.range.max * 4) * (i.exercise.perSide ? 2 : 1) + i.restSec), 0) + warmup.length * 45;
    return { index, weekday: day.weekday, name: day.name, items, warmup, minutes: Math.max(10, Math.round(sec / 300) * 5) };
  });
  return { sessions, week, phase: phaseOf(week), deload: isDeload(week), safety: { requiresDoctor, messages }, notes,
    skipped: [...skippedSet].map((muscle) => ({ muscle, reason: "Sog'lig'ingiz va jihozingizga mos xavfsiz mashq yo'q." })) };
}

/** Rejada bir mushakka juda tez-tez yuk tushmayaptimi (hafta aylanma). */
export function gapViolations(sessions: Session[]) {
  const days = new Map<Muscle, number[]>();
  sessions.forEach((s) => new Set(s.items.map((i) => i.exercise.muscle)).forEach((m) => m !== 'mobility' && days.set(m, [...(days.get(m) ?? []), s.weekday])));
  const out: { muscle: Muscle; hours: number }[] = [];
  days.forEach((d, muscle) => { if (d.length > 1) d.forEach((x, i) => { const h = ((d[(i + 1) % d.length] - x + 7) % 7 || 7) * 24; if (h < MIN_GAP_HOURS[muscle]) out.push({ muscle, hours: h }); }); });
  return out;
}
