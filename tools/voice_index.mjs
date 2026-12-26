// app/assets/voice papkasidan src/data/voice.ts ro'yxatini yasaydi: node tools/voice_index.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const app = path.join(path.dirname(fileURLToPath(import.meta.url)), '../app'), ids = fs.readdirSync(app + '/assets/voice').filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)).sort();
fs.writeFileSync(app + '/src/data/voice.ts', `// Avtomatik yaratilgan: tools/voice_index.mjs\nexport const VOICE: Record<string, number> = {\n${ids.map((i) => `  ${i}: require('../../assets/voice/${i}.mp3'),`).join('\n')}\n};\n`); console.log(ids.length);
