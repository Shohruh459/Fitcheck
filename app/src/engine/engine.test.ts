/// <reference types="node" />
import { describe, expect, it } from 'vitest';
import { CONDITIONS } from '../data/conditions';
import { EXERCISES, exerciseById } from '../data/exercises';
import { FOODS } from '../data/foods';
import { prescribe, readinessFactor, startingWeight } from './coach';
import { sampleDay, totals } from './meals';
import { nutrition, trendAdjust } from './nutrition';
import { alternatives, buildProgram, gapViolations } from './program';
import { recoveryState, todayAdvice } from './recovery';
import { supplements } from './supplements';
import { Activity, ConditionId, Goal, Place, Profile, Sex, WorkoutLog } from './types';

const base: Profile = { name: 'Test', sex: 'male', age: 25, heightCm: 175, weightKg: 75, goal: 'general', place: 'gym', homeDumbbells: false, activity: 'moderate', experience: 'new', daysPerWeek: 3, conditions: [], doctorCleared: false, createdAt: '2026-01-05T08:00:00Z', swaps: {} };
const T0 = new Date('2026-03-02T08:00:00Z'); // dushanba
const log = (i: number, items: WorkoutLog['items'], date: Date): WorkoutLog => ({ id: String(i), date: date.toISOString(), sessionIndex: 0, name: '', minutes: 40, items });
const manyLogs = (n: number) => Array.from({ length: n }, (_, i) => log(i, [], new Date(+T0 - (n - i) * 2 * 864e5)));

const all: ConditionId[] = CONDITIONS.map((c) => c.id);
const condSets: ConditionId[][] = [[], ...all.map((c) => [c]), ...all.flatMap((a, i) => all.slice(i + 1).map((b) => [a, b]))];
function* profiles(): Generator<Profile> {
  for (const conditions of condSets) for (const place of ['gym', 'home'] as Place[]) for (const homeDumbbells of place === 'home' ? [false, true] : [false]) for (const daysPerWeek of [2, 3, 4, 5])
    for (const goal of ['lose_fat', 'build_muscle', 'general', 'recovery'] as Goal[]) for (const activity of ['sedentary', 'active'] as Activity[]) for (const age of [25, 65])
      yield { ...base, conditions, place, homeDumbbells, daysPerWeek, goal, activity, age, sex: conditions.includes('pregnancy') ? 'female' : 'male' };
}

describe('reja', () => {
  it("minglab odam turida: taqiqlangan mashq yo'q, dam buzilmaydi, mashg'ulot bo'sh emas", () => {
    let n = 0;
    for (const p of profiles()) for (const logs of [[], manyLogs(40)]) {
      const g = buildProgram(p, logs, T0); n++;
      expect(gapViolations(g.sessions)).toEqual([]);
      for (const s of g.sessions) {
        expect(s.items.length, JSON.stringify([p.conditions, p.place, p.homeDumbbells, s.name])).toBeGreaterThanOrEqual(3);
        expect(new Set(s.items.map((i) => i.exercise.id)).size).toBe(s.items.length);
        for (const { exercise: e, warnings, sets } of s.items) {
          expect(e.avoid.some((c) => p.conditions.includes(c))).toBe(false);
          expect(warnings.length).toBe(e.caution.filter((c) => p.conditions.includes(c)).length);
          expect(sets).toBeGreaterThan(0);
          if (p.place === 'home') expect(['bodyweight', 'backpack', ...(p.homeDumbbells ? ['dumbbell'] : [])]).toContain(e.equipment);
        }
      }
      if (p.goal === 'recovery' || p.age >= 60) { expect(g.sessions.length).toBeLessThanOrEqual(3); expect(g.sessions.flatMap((s) => s.items).every((i) => i.exercise.level === 1)).toBe(true); }
    }
    expect(n).toBeGreaterThan(10000);
  }, 60000);
  it("tartib: murakkab mashqlar oldin, qorin oxirida", () => {
    for (const d of [2, 3, 4, 5]) for (const s of buildProgram({ ...base, daysPerWeek: d }).sessions) {
      const c = s.items.findIndex((i) => i.exercise.muscle === 'core'); if (c >= 0) expect(c).toBe(s.items.length - 1);
      const f = s.items.findIndex((i) => !i.exercise.compound); if (f >= 0) expect(s.items.slice(f).some((i) => i.exercise.compound)).toBe(false);
    }
  });
  it("yangi odamga birinchi haftalarda faqat oson mashqlar, keyin murakkablari", () => {
    expect(buildProgram(base).sessions.flatMap((s) => s.items).every((i) => i.exercise.level === 1 && i.sets === 2)).toBe(true);
    const later = buildProgram(base, manyLogs(20), T0); expect(later.week).toBe(7); expect(later.sessions.flatMap((s) => s.items).some((i) => i.exercise.level === 2)).toBe(true);
  });
  it("og'riq bergan mashq rejadan chiqadi, almashtirish ishlaydi", () => {
    const first = buildProgram(base).sessions[0].items[0].exercise;
    const g = buildProgram(base, [log(0, [{ exId: first.id, sets: [{ reps: 8, weight: 20 }], effort: 3, pain: true }], new Date(+T0 - 3 * 864e5))], T0);
    expect(g.sessions.flatMap((s) => s.items).some((i) => i.exercise.id === first.id)).toBe(false);
    const alt = alternatives(first, base)[0]; expect(buildProgram({ ...base, swaps: { [first.id]: alt.id } }).sessions[0].items.some((i) => i.exercise.id === alt.id)).toBe(true);
  });
  it("almashtirish sog'liq cheklovini aylanib o'tolmaydi", () => {
    const p = { ...base, conditions: ['knee' as const], swaps: Object.fromEntries(EXERCISES.map((e) => [e.id, 'lunge'])) };
    expect(buildProgram(p).sessions.flatMap((s) => s.items).some((i) => i.exercise.id === 'lunge')).toBe(false);
  });
});

describe('trener: yuk', () => {
  const item = buildProgram({ ...base, goal: 'build_muscle' }, manyLogs(8), T0).sessions[0].items.find((i) => i.exercise.load)!; const id = item.exercise.id, step = item.exercise.load!.step;
  const run = (reps: number, weight: number, effort: 1 | 2 | 3, daysAgo = 3) => prescribe(item, base, [log(0, [{ exId: id, sets: Array(3).fill({ reps, weight }), effort, pain: false }], new Date(+T0 - daysAgo * 864e5))], 4, undefined, T0);
  it("boshlang'ich yuk tana vazni, jins va yoshga qarab o'zgaradi", () => {
    const e = item.exercise; const w = (o: Partial<Profile>) => startingWeight(e, { ...base, ...o });
    expect(w({ sex: 'female' })).toBeLessThan(w({})); expect(w({ age: 65 })).toBeLessThan(w({})); expect(w({ weightKg: 50 })).toBeLessThan(w({ weightKg: 75 }));
    expect(w({ weightKg: 100 })).toBe(startingWeight(e, { ...base, weightKg: 76.6 })); // ortiqcha yog' kuch emas
    for (const x of EXERCISES) if (x.load) { const s = startingWeight(x, base); expect(s).toBeGreaterThanOrEqual(x.load.min); expect(s).toBeLessThan(75); }
  });
  it("oshirish, ushlab turish, kamaytirish", () => {
    expect(run(item.range.max, 40, 2).weight).toBe(40 + step); expect(run(item.range.max, 40, 2).reps).toBe(item.range.min);
    expect(run(item.range.min + 1, 40, 2)).toMatchObject({ weight: 40, reps: item.range.min + 2 });
    expect(run(item.range.min - 3, 40, 3).weight).toBeLessThan(40); expect(run(item.range.min + 1, 40, 3).weight).toBe(40);
    expect(run(item.range.max, 40, 1, 30).weight).toBeLessThan(40);
    expect(run(item.range.min + 1, 42.5, 2).weight).toBe(42.5); // zaldagi aniq yuk saqlanadi
  });
  it("holsiz kunda yuk kamayadi, kasalda mashq yo'q", () => {
    expect(readinessFactor({ sleep: 1, energy: 1, soreness: 1, sick: false })!.setCut).toBe(1); expect(readinessFactor({ sleep: 3, energy: 3, soreness: 3, sick: true })).toBeNull();
  });
});

describe('tiklanish', () => {
  const items = [{ exId: 'leg_press', sets: Array(3).fill({ reps: 10, weight: 60 }), effort: 2 as const, pain: false }];
  const at = (h: number, p = base) => recoveryState(p, [log(0, items, new Date(+T0 - h * 36e5))], T0).quads.pct;
  it("vaqt o'tishi bilan oshadi, yoshi katta sekinroq", () => { expect(at(1)).toBeLessThan(10); expect(at(24)).toBeLessThan(85); expect(at(48)).toBeGreaterThanOrEqual(85); expect(at(80)).toBe(100); expect(at(30, { ...base, age: 65 })).toBeLessThan(at(30)); });
  it("kunlik tavsiya", () => {
    const s = buildProgram(base).sessions; expect(todayAdvice(base, s, [], T0).kind).toBe('train');
    const did = (h: number) => [log(0, s[0].items.map((i) => ({ exId: i.exercise.id, sets: Array(2).fill({ reps: 10, weight: 20 }), effort: 2 as const, pain: false })), new Date(+T0 - h * 36e5))];
    expect(todayAdvice(base, s, did(2), T0).kind).toBe('done'); expect(todayAdvice(base, s, did(20), T0).kind).toBe('rest'); expect(todayAdvice(base, s, did(48), T0).kind).toBe('train');
  });
});

describe('ovqat', () => {
  it("xavfsiz chegaralar", () => {
    for (const sex of ['male', 'female'] as Sex[]) for (const age of [18, 30, 70]) for (const heightCm of [150, 175, 200]) for (const weightKg of [42, 60, 90, 150]) for (const goal of ['lose_fat', 'build_muscle', 'general', 'recovery'] as Goal[]) {
      const p = { ...base, sex, age, heightCm, weightKg, goal }, r = nutrition(p); if (!r.ok) throw new Error('kutilmagan'); const t = r.targets;
      const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'male' ? 5 : -161);
      expect(t.kcal).toBeGreaterThanOrEqual(Math.max(bmr, sex === 'male' ? 1500 : 1200) - 5); expect(t.kcal).toBeLessThan(4800);
      expect(t.protein / weightKg).toBeLessThanOrEqual(1.85); expect(Math.abs(t.protein * 4 + t.fat * 9 + t.carbs * 4 - t.kcal)).toBeLessThan(12);
      if (weightKg / (heightCm / 100) ** 2 < 20) expect(t.effectiveGoal).not.toBe('lose_fat');
    }
  });
  it("homilador, voyaga yetmagan va buyrak kasaliga raqam berilmaydi", () => { for (const o of [{ age: 16 }, { conditions: ['pregnancy' as const] }, { conditions: ['kidney' as const] }]) expect(nutrition({ ...base, ...o }).ok).toBe(false); });
  it("namuna menyu maqsadga yaqin", () => {
    for (const weightKg of [50, 75, 100]) for (const goal of ['lose_fat', 'build_muscle', 'general'] as Goal[]) for (const d of [0, 1, 2]) {
      const r = nutrition({ ...base, weightKg, goal }); if (!r.ok) throw 0; const s = totals(sampleDay(r.targets, d));
      expect(Math.abs(s.kcal - r.targets.kcal) / r.targets.kcal, `${weightKg} ${goal} ${d}`).toBeLessThan(0.08); expect(s.protein).toBeGreaterThan(r.targets.protein * 0.88);
    }
  });
  it("vazn trendi", () => { const w = (a: number, b: number) => [{ date: '2026-02-01', kg: a }, { date: '2026-02-22', kg: b }]; expect(trendAdjust('lose_fat', w(90, 90)).kcal).toBeLessThan(0); expect(trendAdjust('lose_fat', w(90, 85)).kcal).toBeGreaterThan(0); expect(trendAdjust('lose_fat', w(90, 88.5)).kcal).toBe(0); });
  it("qo'shimchalar holatga qarab", () => {
    const v = (id: string, o: Partial<Profile>) => supplements({ ...base, ...o }).find((s) => s.id === id)!.verdict;
    expect(v('creatine', { conditions: ['kidney'] })).toBe('no'); expect(v('caffeine', { conditions: ['hypertension'] })).toBe('no'); expect(v('creatine', { age: 16 })).toBe('no'); expect(v('creatine', { goal: 'build_muscle' })).toBe('fit');
  });
});

describe("ma'lumot", () => {
  it("id lar yagona, matnlar to'liq, kirill harfi aralashmagan", () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
    for (const e of EXERCISES) { expect(e.steps).toHaveLength(3); expect(e.mistakes.length).toBeGreaterThan(0); expect(exerciseById(e.id)).toBe(e); expect(e.avoid.some((c) => e.caution.includes(c))).toBe(false); }
    expect(JSON.stringify([EXERCISES, CONDITIONS, FOODS])).not.toMatch(/[\u0400-\u04FF]/);
  });
});

describe('3D va ovoz', () => {
  it("har bir mashqning harakati bor", async () => {
    const src = (await import('node:fs')).readFileSync('viewer/src/moves.js', 'utf8');
    for (const e of EXERCISES) expect(src, e.id).toMatch(new RegExp(`(^|[\\s{,'"])${e.id}['"]?\\s*:`, 'm'));
  });
  it("har bir mashq va gapning ovozi bor, matni o'zgarmagan", async () => {
    const fs = await import('node:fs'), { PHRASES, NUMBERS } = await import('../data/phrases'), qc = JSON.parse(fs.readFileSync('assets/voice/qc.json', 'utf8'));
    const ids = [...EXERCISES.map((e) => e.id), ...Object.keys(PHRASES).map((k) => 'p_' + k), ...NUMBERS.map((_, i) => `n_${i + 1}`)];
    for (const id of ids) { expect(fs.existsSync(`assets/voice/${id}.mp3`), id).toBe(true); expect(qc[id], id).toBeTruthy(); }
    for (const e of EXERCISES) expect(qc[e.id].text, `${e.id}: matn o'zgargan, ovozni qayta yozing`).toBe(`${e.name}. ${e.steps.join(' ')} E'tibor bering. ${e.mistakes.join(' ')}`);
  });
});

it("chala mashg'ulot navbatni surmaydi", () => {
  const s = buildProgram(base).sessions, l = (partial: boolean) => [{ ...log(0, [], new Date(+T0 - 90 * 36e5)), partial }];
  expect(todayAdvice(base, s, l(true), T0).session.index).toBe(0); expect(todayAdvice(base, s, l(false), T0).session.index).toBe(1);
});
