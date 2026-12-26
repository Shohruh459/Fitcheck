// Ovoz matnlari: cd app && npx tsx ../tools/export_voice_texts.ts > /tmp/voice.json
import { EXERCISES } from '../app/src/data/exercises';
import { NUMBERS, PHRASES } from '../app/src/data/phrases';
const out: Record<string, string> = {};
for (const e of EXERCISES) out[e.id] = `${e.name}. ${e.steps.join(' ')} E'tibor bering. ${e.mistakes.join(' ')}`;
for (const k in PHRASES) out['p_' + k] = PHRASES[k];
NUMBERS.forEach((n, i) => (out['n_' + (i + 1)] = n[0].toUpperCase() + n.slice(1) + '!'));
console.log(JSON.stringify(out, null, 1));
