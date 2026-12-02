import { describe, expect, it } from 'vitest';
import { buildPlan, checkRecovery } from './planner';
import { EXERCISES } from '../data/exercises';
import { Profile } from './types';

const base: Profile = {
  name: 'Test', sex: 'male', age: 25, heightCm: 175, weightKg: 75,
  goal: 'build_muscle', place: 'gym', daysPerWeek: 3, conditions: [],
};

describe('mashq rejasi', () => {
  it('har kun soni uchun dam qoidasi buzilmaydi', () => {
    for (const d of [2, 3, 4, 5]) {
      const plan = buildPlan({ ...base, daysPerWeek: d });
      expect(plan.sessions).toHaveLength(d);
      expect(checkRecovery(plan.sessions)).toEqual([]);
    }
  });

  it('uyda faqat jihozsiz mashqlar beriladi', () => {
    const plan = buildPlan({ ...base, place: 'home', daysPerWeek: 4 });
    for (const s of plan.sessions) for (const i of s.items) expect(i.exercise.equipment).toBe('bodyweight');
    expect(plan.sessions.every((s) => s.items.length > 0)).toBe(true);
  });

  it("bel churrasida avoid mashqlar yo'q, caution'lar ogohlantirish bilan", () => {
    const plan = buildPlan({ ...base, conditions: ['disc'] });
    expect(plan.safety.requiresDoctor).toBe(true);
    for (const s of plan.sessions) for (const i of s.items) {
      expect(i.exercise.avoid).not.toContain('disc');
      if (i.exercise.caution.includes('disc')) expect(i.warnings.length).toBeGreaterThan(0);
    }
  });

  it("homiladorlikda avoid mashqlar yo'q va kunlar 3 dan oshmaydi", () => {
    const plan = buildPlan({ ...base, sex: 'female', conditions: ['pregnancy'], daysPerWeek: 5 });
    expect(plan.sessions.length).toBeLessThanOrEqual(3);
    for (const s of plan.sessions) for (const i of s.items) expect(i.exercise.avoid).not.toContain('pregnancy');
    expect(plan.safety.requiresDoctor).toBe(true);
  });

  it("6 kun so'ralsa 5 ga tushiriladi", () => {
    expect(buildPlan({ ...base, daysPerWeek: 6 }).sessions).toHaveLength(5);
  });

  it('plankda takror emas, soniya bor', () => {
    const plan = buildPlan({ ...base, place: 'home', daysPerWeek: 5 });
    for (const i of plan.sessions.flatMap((s) => s.items)) {
      if (i.exercise.isHold) { expect(i.holdSeconds).toBeDefined(); expect(i.reps).toBeUndefined(); }
      else { expect(i.reps).toBeDefined(); }
    }
  });

  it("ma'lumot butunligi: ID takrorlanmaydi, har mushakka uyga mos mashq bor (biceps/triceps/shoulders/back bundan mustasno)", () => {
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
    for (const m of ['chest', 'quads', 'glutes', 'core', 'calves', 'back', 'shoulders', 'triceps'] as const)
      expect(EXERCISES.some((e) => e.muscle === m && e.equipment === 'bodyweight')).toBe(true);
  });
});
