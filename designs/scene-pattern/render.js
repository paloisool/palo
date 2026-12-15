// Seamless all-over scene pattern for the zip hoodies (original icons only).
// Usage: NODE_PATH=/opt/node-tools/node_modules node designs/scene-pattern/render.js
const { chromium } = require('playwright');
const path = require('path');

const T = 1800;            // tile size in CSS px (x2 scale = 3600px = 12in @ 300dpi)
const ICON = 120;          // icon size
const MIN_D = 175;         // min distance between icons
const COLORS = {
  pink:  '#F0259C',
  blue:  '#2EB8F0',
  green: '#3CCB4A',
  red:   '#E3122B',
};

const HEART = 'M50 86 C22 64 8 47 11 31 C14 15 36 10 50 27 C64 10 86 15 89 31 C92 47 78 64 50 86 Z';
const S = 'fill="none" stroke="#000" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
const ICONS = {
  heart: `<path d="${HEART}" ${S}/>`,
  checkheart: `<clipPath id="hc"><path d="${HEART}"/></clipPath>
    <g clip-path="url(#hc)">${(() => { let r = ''; for (let y = 0; y < 100; y += 12.5) for (let x = 0; x < 100; x += 12.5) if (((x + y) / 12.5) % 2 === 0) r += `<rect x="${x}" y="${y}" width="12.5" height="12.5" fill="#000"/>`; return r; })()}</g>
    <path d="${HEART}" ${S}/>`,
  skull: `<path d="M50 10 C26 10 14 27 15 46 C16 58 22 64 28 67 L28 80 C28 84 31 87 35 87 L65 87 C69 87 72 84 72 80 L72 67 C78 64 84 58 85 46 C86 27 74 10 50 10 Z" ${S}/>
    <circle cx="36" cy="48" r="9" ${S}/><circle cx="64" cy="48" r="9" ${S}/>
    <path d="M50 58 L45 67 L55 67 Z" ${S}/>
    <path d="M40 76 V87 M50 76 V87 M60 76 V87" ${S}/>`,
  knuckles: `<circle cx="22" cy="38" r="11" ${S}/><circle cx="41" cy="36" r="11" ${S}/><circle cx="60" cy="36" r="11" ${S}/><circle cx="79" cy="38" r="11" ${S}/>
    <path d="M8 38 C8 22 92 22 92 38 L92 50 C92 58 80 62 70 64 C66 76 58 84 50 84 C42 84 34 76 30 64 C20 62 8 58 8 50 Z" ${S}/>
    <path d="M38 66 C44 72 56 72 62 66" ${S}/>`,
  razor: `<path d="M12 28 H88 V44 C84 46 84 54 88 56 V72 H12 V56 C16 54 16 46 12 44 Z" ${S}/>
    <path d="M30 50 H70" stroke="#000" stroke-width="9" stroke-linecap="round"/>
    <circle cx="30" cy="50" r="6" ${S}/><circle cx="70" cy="50" r="6" ${S}/>
    <circle cx="50" cy="50" r="5" ${S}/>`,
  bow: `<path d="M50 50 L14 28 C8 26 6 32 7 50 C6 68 8 74 14 72 Z" ${S}/>
    <path d="M50 50 L86 28 C92 26 94 32 93 50 C94 68 92 74 86 72 Z" ${S}/>
    <path d="M24 42 V58 M76 42 V58" ${S}/>
    <rect x="42" y="40" width="16" height="20" rx="5" fill="#000"/>`,
  bone: `<path d="M26 38 C24 28 12 26 10 34 C8 40 14 44 18 45 L18 55 C14 56 8 60 10 66 C12 74 24 72 26 62 L74 62 C76 72 88 74 90 66 C92 60 86 56 82 55 L82 45 C86 44 92 40 90 34 C88 26 76 28 74 38 Z" ${S}/>`,
  monster: `<path d="M22 28 L18 12 L32 22 M78 28 L82 12 L68 22" ${S}/>
    <rect x="16" y="22" width="68" height="64" rx="20" ${S}/>
    <circle cx="37" cy="46" r="8" ${S}/><circle cx="63" cy="46" r="8" ${S}/>
    <circle cx="38" cy="47" r="3" fill="#000"/><circle cx="62" cy="47" r="3" fill="#000"/>
    <path d="M28 64 L35 72 L42 64 L50 72 L58 64 L65 72 L72 64" ${S}/>`,
  star: `<path d="M50 10 L61 38 L91 39 L67 57 L76 87 L50 69 L24 87 L33 57 L9 39 L39 38 Z" ${S}/>`,
};
const NAMES = Object.keys(ICONS);

// seeded random
let seed = 1337; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// toroidal dart throwing
const pts = [];
for (let i = 0; i < 20000 && pts.length < 400; i++) {
  const x = rnd() * T, y = rnd() * T;
  if (pts.every(p => { let dx = Math.abs(p.x - x), dy = Math.abs(p.y - y); dx = Math.min(dx, T - dx); dy = Math.min(dy, T - dy); return dx * dx + dy * dy >= MIN_D * MIN_D; }))
    pts.push({ x, y });
}
// even icon distribution
pts.forEach((p, i) => { p.icon = NAMES[i % NAMES.length]; p.rot = (rnd() - 0.5) * 70; p.s = 0.85 + rnd() * 0.3; });

function tile(bg) {
  let defs = '', body = '';
  NAMES.forEach(n => { defs += `<symbol id="i-${n}" viewBox="0 0 100 100" overflow="visible">${ICONS[n]}</symbol>`; });
  for (const p of pts) for (const ox of [-T, 0, T]) for (const oy of [-T, 0, T]) {
    const x = p.x + ox, y = p.y + oy;
    if (x < -ICON || y < -ICON || x > T + ICON || y > T + ICON) continue;
    const sz = ICON * p.s;
    body += `<use href="#i-${p.icon}" x="${-sz / 2}" y="${-sz / 2}" width="${sz}" height="${sz}" transform="translate(${x} ${y}) rotate(${p.rot})"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${T}" height="${T}" viewBox="0 0 ${T} ${T}">
    <defs>${defs}</defs>${bg ? `<rect width="${T}" height="${T}" fill="${bg}"/>` : ''}${body}</svg>`;
}

(async () => {
  const browser = await chromium.launch();
  const out = __dirname;
  const jobs = [...Object.entries(COLORS), ['icons-transparent', null]];
  for (const [name, bg] of jobs) {
    const page = await browser.newPage({ viewport: { width: T, height: T }, deviceScaleFactor: 2 });
    await page.setContent(`<html><body style="margin:0;background:transparent">${tile(bg)}</body></html>`);
    await page.screenshot({ path: path.join(out, `scene-pattern-${name}.png`), omitBackground: !bg, clip: { x: 0, y: 0, width: T, height: T } });
    await page.close();
  }
  await browser.close();
  console.log('icons:', pts.length);
})();
