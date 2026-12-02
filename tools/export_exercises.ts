// Mashqlar ma'lumotini JSON ga chiqaradi (ovoz generatori uchun): npx tsx ../tools/export_exercises.ts > out.json
import { EXERCISES } from '../app/src/data/exercises';
console.log(JSON.stringify(EXERCISES.map((e) => ({
  id: e.id, nameUz: e.nameUz, muscle: e.muscle, stepsUz: e.stepsUz, mistakesUz: e.mistakesUz, isHold: !!e.isHold,
})), null, 1));
