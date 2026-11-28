// builds the social logos from the monster art in logo/source/
// run from the repo root:  node logo/render.js   (needs playwright)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const FONTS = "https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&display=swap";
const RED = "#ff1a1a", LIME = "#39ff14", YELLOW = "#fff200", PURPLE = "#a020f0", BLACK = "#0a0a0a";
const face = "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "source/monster-face.png")).toString("base64");

// seeded splatter blob
function splat(cx, cy, r, color, seed) {
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const n = 22, pts = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, rr = r * (0.95 + rnd() * 0.05);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  const mid = (p, q) => [((p[0] + q[0]) / 2).toFixed(1), ((p[1] + q[1]) / 2).toFixed(1)];
  let d = `M${mid(pts[n - 1], pts[0])}`;
  pts.forEach((p, i) => { d += ` Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${mid(p, pts[(i + 1) % n])}`; });
  let drops = "";
  for (let i = 0; i < 14; i++) {
    const a = rnd() * 6.28, dist = r * (1.02 + rnd() * 0.08);
    drops += `<circle cx="${(cx + Math.cos(a) * dist).toFixed(1)}" cy="${(cy + Math.sin(a) * dist).toFixed(1)}" r="${(4 + rnd() * 9).toFixed(1)}" fill="${color}"/>`;
  }
  return `<path d="${d} Z" fill="${color}"/>${drops}`;
}

function pfpSVG() {
  // everything important sits inside r=520 so a circle crop never cuts it
  const C = 540;
  let drips = "";
  [[400, 60], [470, 95], [560, 70], [640, 100], [700, 55]].forEach(([x, h]) => {
    const yTop = C + Math.sqrt(520 * 520 - (x - C) ** 2) - 20;
    drips += `<path d="M${x - 12},${yTop} L${x - 8},${yTop + h} A8 8 0 0 0 ${x + 8},${yTop + h} L${x + 12},${yTop} Z" fill="${RED}"/><circle cx="${x}" cy="${yTop + h + 2}" r="11" fill="${RED}"/>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1080 1080" width="1080" height="1080">
    <rect width="1080" height="1080" fill="${BLACK}"/>
    ${splat(C, C, 528, RED, 9)}${drips}
    <circle cx="${C}" cy="${C}" r="372" fill="${BLACK}"/>
    <clipPath id="face"><circle cx="${C}" cy="${C}" r="362"/></clipPath>
    <image href="${face}" x="${C - 372}" y="${C - 372}" width="744" height="744" clip-path="url(#face)" preserveAspectRatio="xMidYMid slice"/>
    <circle cx="${C}" cy="${C}" r="366" fill="none" stroke="${LIME}" stroke-width="14"/>
    <circle cx="${C}" cy="${C}" r="382" fill="none" stroke="${BLACK}" stroke-width="14"/>
    <path id="arc-top" d="M ${C - 432} ${C} A 432 432 0 0 1 ${C + 432} ${C}" fill="none"/>
    <path id="arc-bot" d="M ${C - 470} ${C} A 470 470 0 0 0 ${C + 470} ${C}" fill="none"/>
    <g font-family="'Rubik Wet Paint'" text-anchor="middle" stroke="${BLACK}" stroke-width="16" stroke-linejoin="round" paint-order="stroke">
      <text font-size="118" fill="${LIME}" letter-spacing="6"><textPath href="#arc-top" startOffset="50%">BROOTAL</textPath></text>
      <text font-size="118" fill="${LIME}" letter-spacing="14"><textPath href="#arc-bot" startOffset="50%">KIDS</textPath></text>
    </g>
    <g fill="${YELLOW}" stroke="${BLACK}" stroke-width="6">
      <path d="M${C - 465},${C + 10} l14,-30 l14,30 l-14,30 Z"/><path d="M${C + 437},${C + 10} l14,-30 l14,30 l-14,30 Z"/>
    </g>
  </svg>`;
}

function wordmarkSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3000 1000" width="3000" height="1000">
    <g font-family="'Rubik Wet Paint'" text-anchor="middle">
      <text x="1530" y="640" font-size="460" textLength="2700" lengthAdjust="spacingAndGlyphs" fill="${PURPLE}" stroke="${PURPLE}" stroke-width="40" stroke-linejoin="round">BROOTAL KIDS</text>
      <text x="1500" y="610" font-size="460" textLength="2700" lengthAdjust="spacingAndGlyphs" fill="${RED}" stroke="${BLACK}" stroke-width="36" stroke-linejoin="round" paint-order="stroke">BROOTAL KIDS</text>
    </g>
  </svg>`;
}

(async () => {
  const browser = await chromium.launch();
  const jobs = [
    { name: "brootal-kids-pfp.png", svg: pfpSVG(), w: 1080, h: 1080, scale: 1, transparent: false },
    { name: "brootal-kids-wordmark.png", svg: wordmarkSVG(), w: 3000, h: 1000, scale: 1, transparent: true },
  ];
  for (const j of jobs) {
    const page = await browser.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: j.scale });
    await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="${FONTS}"><style>html,body{margin:0;background:transparent}</style></head><body>${j.svg}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.locator("svg").screenshot({ path: path.join(__dirname, j.name), omitBackground: j.transparent });
    fs.writeFileSync(path.join(__dirname, j.name.replace(".png", ".svg")), j.svg);
    await page.close();
    console.log("rendered", j.name);
  }
  await browser.close();
})();
