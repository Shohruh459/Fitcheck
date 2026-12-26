import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMemo, useSyncExternalStore } from 'react';
import { buildProgram, needsDoctor } from './engine/program';
import { Effort, ExerciseLog, Profile, Readiness, WeightLog, WorkoutLog } from './engine/types';

export interface Draft { sessionIndex: number; startedAt: string; readiness: Readiness; items: ExerciseLog[]; pos: number; order: string[] }
export interface State { profile: Profile | null; logs: WorkoutLog[]; weights: WeightLog[]; draft: Draft | null; settings: { voice: boolean; count: boolean } }
const KEY = 'fitcheck.v2', empty: State = { profile: null, logs: [], weights: [], draft: null, settings: { voice: true, count: true } };
let state = empty, loaded = false; const subs = new Set<() => void>(); let writing: Promise<unknown> = Promise.resolve();

export async function load() {
  try { const s = await AsyncStorage.getItem(KEY); if (s) state = { ...empty, ...JSON.parse(s) }; }
  catch { /* buzilgan yozuv ilovani to'xtatmasin */ }
  if (state.draft && Date.now() - +new Date(state.draft.startedAt) > 12 * 36e5) state = { ...state, draft: null }; // kechagi chala mashg'ulot
  loaded = true; subs.forEach((f) => f());
}
export function set(patch: Partial<State>) {
  state = { ...state, ...patch }; const s = JSON.stringify(state); writing = writing.then(() => AsyncStorage.setItem(KEY, s)).catch(() => {}); subs.forEach((f) => f());
}
export const get = () => state;
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useApp = () => useSyncExternalStore(sub, () => state, () => state);
export const useLoaded = () => useSyncExternalStore(sub, () => loaded, () => loaded);
export function useProgram() { const { profile, logs } = useApp(); return useMemo(() => (profile ? buildProgram(profile, logs) : null), [profile, logs]); }
export const blocked = (p: Profile) => needsDoctor(p) && !p.doctorCleared;

export const saveProfile = (p: Profile) => { const { weights, profile } = state; set({ profile: p, draft: null, weights: !weights.length || profile?.weightKg !== p.weightKg ? addTo(weights, p.weightKg) : weights }); };
const addTo = (w: WeightLog[], kg: number) => { const now = new Date(); return [...w.filter((x) => new Date(x.date).toDateString() !== now.toDateString()), { date: now.toISOString(), kg }]; };
export const addWeight = (kg: number) => set({ weights: addTo(state.weights, kg), profile: state.profile && { ...state.profile, weightKg: kg } });
export const swapExercise = (from: string, to: string) => {
  const p = state.profile; if (!p) return; const swaps = { ...p.swaps }; const root = Object.keys(swaps).find((k) => swaps[k] === from) ?? from;
  if (root === to) delete swaps[root]; else swaps[root] = to; set({ profile: { ...p, swaps } });
};
export const finishWorkout = (l: WorkoutLog) => set({ logs: [...state.logs, l], draft: null });
export const reset = () => { set({ ...empty }); };
export type { Effort };
