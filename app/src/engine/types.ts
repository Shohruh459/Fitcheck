export type Muscle = 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'quads' | 'hamstrings' | 'glutes' | 'calves' | 'core';
export type Slot = Muscle | 'mobility';
export type Equipment = 'bodyweight' | 'machine' | 'cable' | 'dumbbell' | 'backpack';
export type Place = 'gym' | 'home';
export type Goal = 'lose_fat' | 'build_muscle' | 'general' | 'recovery';
export type Sex = 'male' | 'female';
export type Activity = 'sedentary' | 'moderate' | 'active';
export type Experience = 'new' | 'returning';
export type ConditionId =
  | 'disc' | 'knee' | 'shoulder' | 'neck' | 'hypertension' | 'heart' | 'diabetes' | 'kidney' | 'surgery' | 'pregnancy';

export interface Condition { id: ConditionId; name: string; requiresDoctor: boolean; advice: string; caution: string }

export interface Exercise {
  id: string;
  name: string;
  muscle: Slot;
  secondary: Muscle[];
  equipment: Equipment;
  compound: boolean;
  /** 1 = birinchi kundan mumkin, 2 = texnika o'rganilgandan keyin */
  level: 1 | 2;
  /** Takror o'rniga soniya */
  hold?: boolean;
  /** Takror har tomonga alohida */
  perSide?: boolean;
  /** Boshlang'ich yuk: tana vazniga nisbat (erkak, ayol), qadam va eng kam yuk, kg */
  load?: { m: number; f: number; step: number; min: number; pair?: boolean };
  steps: string[];
  mistakes: string[];
  avoid: ConditionId[];
  caution: ConditionId[];
}

export interface Profile {
  name: string; sex: Sex; age: number; heightCm: number; weightKg: number;
  goal: Goal; place: Place;
  /** Uyda gantel bormi */
  homeDumbbells: boolean;
  activity: Activity; experience: Experience;
  daysPerWeek: number;
  conditions: ConditionId[];
  doctorCleared: boolean;
  createdAt: string;
  /** Foydalanuvchi qo'lda almashtirgan mashqlar: eski id → yangi id */
  swaps: Record<string, string>;
}

export interface SetLog { reps: number; weight: number }
/** 1 = oson, 2 = me'yorida, 3 = juda qiyin */
export type Effort = 1 | 2 | 3;
export interface ExerciseLog { exId: string; sets: SetLog[]; effort: Effort; pain: boolean }
export interface WorkoutLog { /** Yarmidan kami bajarilgan: navbatdagi mashg'ulotga o'tkazmaydi */ partial?: boolean; id: string; date: string; sessionIndex: number; name: string; minutes: number; items: ExerciseLog[] }
export interface WeightLog { date: string; kg: number }

export interface Readiness { sleep: 1 | 2 | 3; energy: 1 | 2 | 3; soreness: 1 | 2 | 3; sick: boolean }

export interface PlanItem {
  exercise: Exercise;
  sets: number;
  range: { min: number; max: number };
  restSec: number;
  warnings: string[];
}
export interface Session { index: number; weekday: number; name: string; items: PlanItem[]; warmup: Exercise[]; minutes: number }
export interface Program {
  sessions: Session[]; week: number; phase: 1 | 2 | 3; deload: boolean;
  safety: { requiresDoctor: boolean; messages: string[] };
  notes: string[];
  skipped: { muscle: Muscle; reason: string }[];
}
