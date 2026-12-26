// Ilova belgisi: shtanga shaklidagi «tasdiq» belgisi. node tools/make_icons.js (playwright kerak)
const { chromium } = require('playwright'), path = require('path');
const out = path.join(__dirname, '../app/assets');
const mark = (bar, plate) => { const P = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-26" y="-112" width="52" height="224" rx="20" fill="${plate}"/><rect x="44" y="-74" width="40" height="148" rx="16" fill="${plate}"/></g>`;
  return `<path d="M285 520 L440 668 L735 352" fill="none" stroke="${bar}" stroke-width="62" stroke-linecap="round" stroke-linejoin="round"/>${P(312, 546, 223.7)}${P(700, 389, -47)}`; };
const svg = (s, bg, bar, plate, k, r = 0) => `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 1024 1024">${bg ? `<rect width="1024" height="1024" rx="${r}" fill="${bg}"/>` : ''}<g transform="translate(512 512) scale(${k}) translate(-510 -510)">${mark(bar, plate)}</g></svg>`;
(async () => { const b = await chromium.launch(), p = await b.newPage();
  for (const [f, s, ...a] of [['icon.png', 1024, '#0E2A25', '#F3F7F5', '#E23A4E', 1.05], ['android-icon-foreground.png', 1024, null, '#F3F7F5', '#E23A4E', 0.72], ['android-icon-monochrome.png', 1024, null, '#fff', '#fff', 0.72], ['splash-icon.png', 1024, null, '#F3F7F5', '#E23A4E', 1.1], ['favicon.png', 64, '#0E2A25', '#F3F7F5', '#E23A4E', 1.15, 200]]) {
    await p.setViewportSize({ width: s, height: s }); await p.setContent(`<body style="margin:0;background:transparent">${svg(s, ...a)}</body>`); await p.screenshot({ path: path.join(out, f), omitBackground: true }); }
  await b.close(); })();
