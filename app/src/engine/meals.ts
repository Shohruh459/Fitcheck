import { foodById } from '../data/foods';
import { Targets } from './nutrition';

export interface MealItem { id: string; qty: number }
export interface Meal { name: string; items: MealItem[] }
const T: Meal[][] = [
  [{ name: 'Nonushta', items: [{ id: 'egg', qty: 1 }, { id: 'oat', qty: 1 }, { id: 'apple', qty: 1 }] }, { name: 'Tushlik', items: [{ id: 'chicken', qty: 1 }, { id: 'rice', qty: 1 }, { id: 'salad', qty: 1 }, { id: 'oil', qty: 0.5 }] },
    { name: "Oraliq", items: [{ id: 'tvorog', qty: 1 }, { id: 'nuts', qty: 0.5 }] }, { name: 'Kechki ovqat', items: [{ id: 'mosh', qty: 1 }, { id: 'qatiq', qty: 1 }, { id: 'salad', qty: 1 }, { id: 'non', qty: 0.5 }] }],
  [{ name: 'Nonushta', items: [{ id: 'tvorog', qty: 1 }, { id: 'non', qty: 1 }, { id: 'banana', qty: 1 }] }, { name: 'Tushlik', items: [{ id: 'beef', qty: 1 }, { id: 'grechka', qty: 1 }, { id: 'salad', qty: 1 }, { id: 'oil', qty: 0.5 }] },
    { name: "Oraliq", items: [{ id: 'qatiq', qty: 1 }, { id: 'apple', qty: 1 }] }, { name: 'Kechki ovqat', items: [{ id: 'chicken', qty: 0.5 }, { id: 'loviya', qty: 1 }, { id: 'salad', qty: 1 }] }],
  [{ name: 'Nonushta', items: [{ id: 'egg', qty: 1 }, { id: 'non', qty: 1 }, { id: 'milk', qty: 1 }] }, { name: 'Tushlik', items: [{ id: 'fish', qty: 1 }, { id: 'potato', qty: 1 }, { id: 'salad', qty: 1 }, { id: 'oil', qty: 0.5 }] },
    { name: "Oraliq", items: [{ id: 'banana', qty: 1 }, { id: 'nuts', qty: 0.5 }, { id: 'tvorog', qty: 0.5 }] }, { name: 'Kechki ovqat', items: [{ id: 'chicken', qty: 1 }, { id: 'nohat', qty: 0.5 }, { id: 'salad', qty: 1 }] }],
];
export const totals = (m: Meal[]) => m.flatMap((x) => x.items).reduce((s, i) => { const f = foodById(i.id); return { kcal: s.kcal + f.kcal * i.qty, protein: s.protein + f.protein * i.qty }; }, { kcal: 0, protein: 0 });

/** Bir kunlik namuna: porsiyalar yarimtadan oshirib-kamaytirib, avval oqsil, keyin kaloriya moslanadi. */
export function sampleDay(t: Targets, day: number): Meal[] {
  const meals = T[((day % T.length) + T.length) % T.length].map((m) => ({ ...m, items: m.items.map((i) => ({ ...i })) }));
  const all = meals.flatMap((m) => m.items), g = (i: MealItem) => foodById(i.id).group;
  for (let n = 0; n < 60; n++) {
    const s = totals(meals), dp = t.protein - s.protein, dk = t.kcal - s.kcal;
    let c: MealItem[] = [], d = 0;
    if (dp > 8) { c = all.filter((i) => g(i) === 'oqsil' && i.qty < 2.5); d = 0.5; }
    else if (dk > 90) { c = all.filter((i) => (g(i) === 'uglevod' || g(i) === "yog'") && i.qty < (g(i) === 'uglevod' ? 3 : 2)); d = 0.5; if (!c.length) c = all.filter((i) => i.id === 'banana' || i.id === 'apple' || i.id === 'milk').filter((i) => i.qty < 3); }
    else if (dk < -90) { c = all.filter((i) => (g(i) === 'uglevod' || g(i) === "yog'") && i.qty > 0); d = -0.5; if (!c.length && dp < -6) c = all.filter((i) => g(i) === 'oqsil' && i.qty > 0.5); }
    if (!c.length) break;
    c.sort((a, b) => (d > 0 ? a.qty - b.qty : b.qty - a.qty)); c[0].qty += d;
  }
  return meals.map((m) => ({ ...m, items: m.items.filter((i) => i.qty > 0) }));
}
