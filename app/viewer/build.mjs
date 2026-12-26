// 3D ko'rsatkichni bitta HTML satrga yig'adi: node viewer/build.mjs → src/viewer/html.ts
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const r = await build({ entryPoints: [path.join(here, 'src/main.js')], bundle: true, minify: true, format: 'iife', target: 'es2019', write: false, legalComments: 'none', loader: { '.json': 'json' } });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><style>html,body{margin:0;height:100%;overflow:hidden;background:transparent;touch-action:none;-webkit-user-select:none;user-select:none}canvas{display:block;outline:none}body:after{content:'';position:fixed;left:0;right:0;bottom:0;height:56px;background:linear-gradient(rgba(18,48,42,0),#12302a);pointer-events:none}</style></head><body><script>/*INIT*/</script><script>${js}</script></body></html>`;
const out = path.join(here, '../src/viewer'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'html.ts'), '// Avtomatik yaratilgan: node viewer/build.mjs. Qo\'lda o\'zgartirmang.\n/* eslint-disable */\nexport const VIEWER_HTML: string = ' + JSON.stringify(html) + ';\n');
if (process.argv[2]) fs.writeFileSync(process.argv[2], html);
console.log('viewer', Math.round(html.length / 1024), 'KB');
