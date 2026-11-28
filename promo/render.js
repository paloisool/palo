// builds the Brootal Goblin promo post (1080 x 1920, for stories / TikTok / reels)
// run from the repo root after promo/mockups.py:  node promo/render.js   (needs playwright)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const FONTS = "https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&display=swap";
const RED = "#e00000", DEEP = "#4a0000", BLACK = "#050505";
// BIG=1 builds the oversized-print version
const SUFFIX = process.env.BIG ? "-big" : "";
const img = f => "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "..", f)).toString("base64");

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const star = (cx, cy, R, rot = 0) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + rot * Math.PI / 180 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R;
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)} `;
  }
  return d + "Z";
};
// skull & crossbones w/ a star on each side
const skullTile = (x, y, c) => `<g transform="translate(${x} ${y})" fill="${c}">
  <g transform="rotate(35)"><rect x="-58" y="-9" width="116" height="18" rx="9"/><circle cx="-58" cy="-9" r="11"/><circle cx="-58" cy="9" r="11"/><circle cx="58" cy="-9" r="11"/><circle cx="58" cy="9" r="11"/></g>
  <g transform="rotate(-35)"><rect x="-58" y="-9" width="116" height="18" rx="9"/><circle cx="-58" cy="-9" r="11"/><circle cx="-58" cy="9" r="11"/><circle cx="58" cy="-9" r="11"/><circle cx="58" cy="9" r="11"/></g>
  <circle cx="0" cy="-20" r="36"/><rect x="-20" y="4" width="40" height="30" rx="8"/>
  <circle cx="-13" cy="-20" r="11" fill="${BLACK}"/><circle cx="13" cy="-20" r="11" fill="${BLACK}"/><path d="M0,-6 l-5,9 h10 Z" fill="${BLACK}"/>
  <rect x="-10" y="20" width="4" height="14" fill="${BLACK}"/><rect x="6" y="20" width="4" height="14" fill="${BLACK}"/>
  <path d="${star(-74, -12, 20, 10)}"/><path d="${star(74, -12, 20, -10)}"/></g>`;
const heart = (x, y, s, c, filled = true) => {
  const d = `M${x},${y + s * 0.3} C${x - s * 0.1},${y} ${x - s * 0.6},${y - s * 0.05} ${x - s * 0.55},${y + s * 0.35} C${x - s * 0.5},${y + s * 0.65} ${x - s * 0.2},${y + s * 0.8} ${x},${y + s} C${x + s * 0.2},${y + s * 0.8} ${x + s * 0.5},${y + s * 0.65} ${x + s * 0.55},${y + s * 0.35} C${x + s * 0.6},${y - s * 0.05} ${x + s * 0.1},${y} ${x},${y + s * 0.3} Z`;
  return filled ? `<path d="${d}" fill="${c}"/>` : `<path d="${d}" fill="none" stroke="${c}" stroke-width="5"/>`;
};
function grunge(id, w, h, n) {
  let holes = "";
  for (let i = 0; i < n; i++) holes += `<circle cx="${(rnd() * w).toFixed(0)}" cy="${(rnd() * h).toFixed(0)}" r="${(1 + rnd() * rnd() * 7).toFixed(1)}"/>`;
  for (let i = 0; i < n / 12; i++) { const x = rnd() * w, y = rnd() * h; holes += `<path d="M${x.toFixed(0)},${y.toFixed(0)} l${(rnd() * 60 - 30).toFixed(0)},${(rnd() * 60 - 30).toFixed(0)} l${(rnd() * 40 - 20).toFixed(0)},${(rnd() * 40 - 20).toFixed(0)}" stroke="#000" stroke-width="${(1 + rnd() * 2).toFixed(1)}" fill="none"/>`; }
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#fff"/><g fill="#000">${holes}</g></mask>`;
}
function band(y0, h, id) {
  let t = "";
  for (let r = 0; r * 170 < h + 170; r++) for (let c = -1; c * 220 < 1300; c++) t += skullTile(c * 220 + (r % 2) * 110 + 60, y0 + r * 170 + 50, RED);
  let hearts = "";
  for (let i = 0; i < 10; i++) hearts += heart(rnd() * 1080, y0 + rnd() * h, 30 + rnd() * 40, i % 2 ? RED : "#ff3b3b", i % 3 !== 0);
  return `<clipPath id="clip-${id}"><rect x="0" y="${y0}" width="1080" height="${h}"/></clipPath>
    <g clip-path="url(#clip-${id})" mask="url(#grunge)"><rect x="0" y="${y0}" width="1080" height="${h}" fill="${BLACK}"/>${t}${hearts}</g>`;
}
function splats(y0, y1, n) {
  let s = "";
  for (let i = 0; i < n; i++) s += `<circle cx="${(rnd() * 1080).toFixed(0)}" cy="${(y0 + rnd() * (y1 - y0)).toFixed(0)}" r="${(2 + rnd() * rnd() * 16).toFixed(1)}" fill="${RED}" opacity="${(0.5 + rnd() * 0.5).toFixed(2)}"/>`;
  return s;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    ${grunge("grunge", 1080, 1920, 2600)}
    <linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${DEEP}"/><stop offset=".55" stop-color="#1a0000"/><stop offset="1" stop-color="${BLACK}"/></linearGradient>
    <filter id="ink-outline" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dx="6" dy="7" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="glow" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="6" result="d"/><feGaussianBlur in="d" stdDeviation="6" result="b"/><feFlood flood-color="#ffffff" flood-opacity=".55"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="1080" height="1920" fill="${BLACK}"/>
  ${band(0, 470, "top")}
  <rect x="0" y="470" width="1080" height="980" fill="url(#panel)"/>
  <g mask="url(#grunge)">${splats(470, 1450, 260)}
    <path d="M0,470 h1080 v26 h-1080 Z M0,1424 h1080 v26 h-1080 Z" fill="${RED}"/></g>
  <image href="${img(`promo/brootal-goblin-fitted${SUFFIX}.png`)}" x="10" y="520" width="600" height="669" filter="url(#glow)"/>
  <image href="${img(`promo/brootal-goblin-unisex${SUFFIX}.png`)}" x="458" y="762" width="598" height="688" filter="url(#glow)"/>
  ${[["WOMEN'S TEE", 270, 1260, -6], ["MEN'S TEE", 905, 1365, 5]].map(([label, x, y, rot]) => `
  <g transform="rotate(${rot} ${x} ${y})">
    <rect x="${x - 150}" y="${y - 48}" width="300" height="84" rx="42" fill="${BLACK}" stroke="${RED}" stroke-width="8"/>
    <text x="${x}" y="${y + 14}" font-family="'Rubik Wet Paint'" font-size="46" fill="${RED}" text-anchor="middle" textLength="250" lengthAdjust="spacingAndGlyphs">${label}</text>
  </g>`).join("")}
  <image href="${img("promo/source/lettering-brootal@3x.png")}" x="640" y="492" width="390" height="216" filter="url(#ink-outline)"/>
  <image href="${img("promo/source/lettering-goblin@3x.png")}" x="672" y="604" width="335" height="222" filter="url(#ink-outline)"/>
  ${band(1450, 470, "bot")}
  <g transform="rotate(-3 540 1650)">
    <rect x="70" y="1525" width="940" height="250" rx="18" fill="${BLACK}" stroke="${RED}" stroke-width="10"/>
    <text x="540" y="1665" font-family="'Rubik Wet Paint'" font-size="128" fill="${RED}" text-anchor="middle" textLength="820" lengthAdjust="spacingAndGlyphs">COMING SOON</text>
    <text x="540" y="1738" font-family="'Rubik Wet Paint'" font-size="50" fill="#ffffff" text-anchor="middle" textLength="700" lengthAdjust="spacingAndGlyphs">follow so u catch the drop</text>
  </g>
</svg>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="${FONTS}"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.locator("svg").screenshot({ path: path.join(__dirname, `brootal-goblin-promo${SUFFIX}.png`) });
  await browser.close();
  console.log(`rendered promo/brootal-goblin-promo${SUFFIX}.png`);
})();
