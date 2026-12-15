// One-color (black ink) mailer bag design, 9x12in @300dpi = 2700x3600, transparent bg.
// Usage: NODE_PATH=/opt/node-tools/node_modules node packaging/render-bag.js
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const W = 1350, H = 1800; // CSS px, rendered at 2x
const img = f => 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, f)).toString('base64');

let seed = 77; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// checker block in a corner, squares thin out toward the middle
function checkers(corner) {
  const s = 62; let r = '';
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) {
    if ((i + j) % 2) continue;
    const d = i + j; if (d > 9) continue;
    if (d > 5 && rnd() < (d - 5) / 5) continue;
    let x = i * s, y = j * s;
    if (corner === 'br') { x = W - s - x; y = H - s - y; }
    r += `<rect x="${x}" y="${y}" width="${s}" height="${s}"/>`;
  }
  return r;
}

// paint splatter: blob + droplets
function splat(cx, cy, R) {
  let r = '';
  const n = 14; let d = '';
  for (let k = 0; k <= n; k++) {
    const a = k / n * Math.PI * 2, rr = R * (0.65 + rnd() * 0.5);
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    d += (k ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  r += `<path d="${d} Z" stroke="#000" stroke-width="${R * 0.25}" stroke-linejoin="round"/>`;
  for (let k = 0; k < 16; k++) {
    const a = rnd() * Math.PI * 2, dist = R * (1.2 + rnd() * 1.8);
    r += `<circle cx="${cx + Math.cos(a) * dist}" cy="${cy + Math.sin(a) * dist}" r="${R * (0.05 + rnd() * 0.16)}"/>`;
  }
  for (let k = 0; k < 4; k++) { // streaks
    const a = rnd() * Math.PI * 2, l = R * (1.3 + rnd());
    r += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * l}" y2="${cy + Math.sin(a) * l}" stroke="#000" stroke-width="${R * 0.14}" stroke-linecap="round"/>`;
  }
  return r;
}

// dripping heart in 200x260 box
const HEART = 'M100 178 C52 140 14 108 18 68 C22 32 70 20 100 56 C130 20 178 32 182 68 C186 108 148 140 100 178 Z';
function heart(x, y, sc, kind) {
  const drips = `<path d="M62 146 V196 a12 12 0 0 0 24 0 V160 Z M108 172 V232 a12 12 0 0 0 24 0 V150 Z M140 140 V176 a10 10 0 0 0 20 0 V122 Z"/>
    <circle cx="44" cy="206" r="9"/><circle cx="120" cy="262" r="11"/><circle cx="172" cy="196" r="7"/>`;
  let inner = '';
  if (kind === 'check') {
    let c = ''; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2 === 0) c += `<rect x="${i * 20}" y="${j * 20}" width="20" height="20"/>`;
    inner = `<clipPath id="hc${x}"><path d="${HEART}"/></clipPath><g clip-path="url(#hc${x})">${c}</g>
      <path d="${HEART}" fill="none" stroke="#000" stroke-width="12" stroke-linejoin="round"/>${drips}`;
  } else if (kind === 'broken') {
    inner = `<path d="${HEART}"/>${drips}
      <path d="M100 52 L86 88 L112 112 L90 150 L104 176" fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round" style="mix-blend-mode:normal" class="cut"/>`;
  } else {
    inner = `<path d="${HEART}" fill="none" stroke="#000" stroke-width="14" stroke-linejoin="round"/>
      <path d="M58 70 C60 56 72 48 84 50" fill="none" stroke="#000" stroke-width="10" stroke-linecap="round"/>${drips}`;
  }
  return `<g transform="translate(${x} ${y}) scale(${sc})">${inner}</g>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs><mask id="cutmask"><rect width="${W}" height="${H}" fill="#fff"/>
    <!-- crack through the broken heart is cut out (no ink) -->
    <g transform="translate(905 1140) scale(1.25)"><path d="M100 52 L86 88 L112 112 L90 150 L104 176" fill="none" stroke="#000" stroke-width="12" stroke-linejoin="round"/></g>
  </mask></defs>
  <g fill="#000" mask="url(#cutmask)">
    ${checkers('tl')}${checkers('br')}
    ${splat(1120, 230, 70)}${splat(240, 1560, 60)}${splat(1215, 1010, 34)}${splat(150, 760, 30)}
    <image href="${img('brootal-kids-black.png')}" x="75" y="520" width="1200" height="${1200 * 1041 / 3507}"/>
    <image href="${img('stay-brootal-black.png')}" x="300" y="${520 + 1200 * 1041 / 3507 + 30}" width="750" height="${750 * 1043 / 3737}"/>
    ${heart(170, 1140, 1.25, 'check')}
    ${heart(530, 1200, 1.1, 'outline')}
    ${heart(905, 1140, 1.25, 'broken')}
  </g>
</svg>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await p.setContent(`<html><body style="margin:0;background:transparent">${svg.replace(/<path d="M100 52[^>]*class="cut"\/>/g, '')}</body></html>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(__dirname, 'mailer-bag-black-9x12.png'), omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
  await b.close();
})();
