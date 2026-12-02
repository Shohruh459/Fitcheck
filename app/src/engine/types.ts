export type Muscle =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps'
  | 'quads' | 'hamstrings' | 'glutes' | 'calves' | 'core';

export type Equipment = 'bodyweight' | 'machine' | 'cable' | 'dumbbell' | 'barbell';
export type Place = 'gym' | 'home';
export type Goal = 'lose_fat' | 'build_muscle' | 'general' | 'recovery';
export type Sex = 'male' | 'female';

export type ConditionId =
  | 'disc' | 'knee' | 'shoulder' | 'neck'
  | 'hypertension' | 'heart' | 'pregnancy';

export interface Condition {
  id: ConditionId;
  nameUz: string;
  /** Mashqni boshlashdan oldin shifokor ruxsati shart */
  requiresDoctor: boolean;
  /** Foydalanuvchiga ko'rsatiladigan umumiy tavsiya */
  adviceUz: string;
  /** Qaysi mashqlar xavfli bo'lsa, izoh matni (caution holati uchun) */
  cautionUz: string;
}

export interface Exercise {
  id: string;
  nameUz: string;
  muscle: Muscle;
  secondary: Muscle[];
  equipment: Equipment;
  compound: boolean;
  /** 1 = oson, 2 = o'rtacha. (Boshlovchilarga 3 yo'q.) */
  difficulty: 1 | 2;
  /** true bo'lsa takror emas, soniya bilan (masalan, plank) */
  isHold?: boolean;
  stepsUz: string[];
  mistakesUz: string[];
  /** Bu holatda mashqni umuman bermaymiz */
  avoid: ConditionId[];
  /** Bu holatda beramiz, lekin ogohlantirish bilan */
  caution: ConditionId[];
  /** Rasm manbai (keyin to'ldiriladi) */
  image?: string;
}

export interface Profile {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  goal: Goal;
  place: Place;
  daysPerWeek: number;
  conditions: ConditionId[];
}

export interface PlanItem {
  exercise: Exercise;
  setsAdaptation: number;
  setsNormal: number;
  reps?: { min: number; max: number };
  holdSeconds?: { min: number; max: number };
  restSec: number;
  warnings: string[];
}

export interface Session {
  /** 0 = Dushanba ... 6 = Yakshanba */
  weekday: number;
  nameUz: string;
  items: PlanItem[];
}

export interface Plan {
  sessions: Session[];
  notesUz: string[];
  safety: { requiresDoctor: boolean; messagesUz: string[] };
  skippedMuscles: { muscle: Muscle; reasonUz: string }[];
  /** Tana vazni indeksiga qarab tavsiya turi */
  bodyType: 'underweight' | 'normal' | 'overweight' | 'obese';
  /** Tavsiya etilgan maqsad (foydalanuvchi tanlaganidan farq qilsa, ko'rsatiladi) */
  suggestedGoal?: Goal;
  cardioUz: string;
  phases: { titleUz: string; textUz: string }[];
}
