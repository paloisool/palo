// builds the blue wolf promo post (same layout as the goblin one) (1080 x 1450)
// run from the repo root after promo/mockups.py:  node promo/render.js   (needs playwright)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const FONTS = "https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&display=swap";
const RED = "#1aa3ff", DEEP = "#00264d", BLACK = "#050505";
const TITLE = (process.env.TITLE || "BROOTAL WOLF").split(" ");
const SUFFIX = process.env.SUFFIX || "";
// DRAWN=1: illustrated shirts instead of the shirt photos, cropped post (no top skull band)
const DRAWN = !!process.env.DRAWN;
const HANDLE = process.env.HANDLE || "@xx_brootalkidz_xx";
const img = f => "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "..", "..", f)).toString("base64");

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
  for (let i = 0; i < 10; i++) hearts += heart(rnd() * 1080, y0 + rnd() * h, 30 + rnd() * 40, i % 2 ? RED : "#5cc8ff", i % 3 !== 0);
  return `<clipPath id="clip-${id}"><rect x="0" y="${y0}" width="1080" height="${h}"/></clipPath>
    <g clip-path="url(#clip-${id})" mask="url(#grunge)"><rect x="0" y="${y0}" width="1080" height="${h}" fill="${BLACK}"/>${t}${hearts}</g>`;
}
function splats(y0, y1, n) {
  let s = "";
  for (let i = 0; i < n; i++) s += `<circle cx="${(rnd() * 1080).toFixed(0)}" cy="${(y0 + rnd() * (y1 - y0)).toFixed(0)}" r="${(2 + rnd() * rnd() * 16).toFixed(1)}" fill="${RED}" opacity="${(0.5 + rnd() * 0.5).toFixed(2)}"/>`;
  return s;
}

// hand-drawn tee: kind "men" | "women", placed at x,y with width w (shape is drawn in a 1000-wide box)
function drawnTee(kind, x, y, w, id) {
  const PURPLE = "#5a2a9c", PURPLE_D = "#3e1a72", PURPLE_L = "#7444bd";
  const body = kind === "men"
    ? "M310,40 Q500,120 690,40 L880,105 L995,330 L840,395 L800,335 L800,1075 Q500,1100 200,1075 L200,335 L160,395 L5,330 L120,105 Z"
    : "M330,50 Q500,125 670,50 L835,105 L955,300 L835,355 L790,300 Q755,620 795,1060 Q500,1090 205,1060 Q245,620 210,300 L165,355 L45,300 L165,105 Z";
  const art = kind === "men" ? { x: 240, y: 170, w: 520 } : { x: 280, y: 170, w: 440 };
  const artH = Math.round(art.w * 4556 / 3364);
  const s = w / 1000;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <clipPath id="tee-${id}"><path d="${body}"/></clipPath>
    <path d="M300,46 Q500,-20 700,46 L690,60 Q500,135 310,60 Z" fill="#24103f" stroke="#1a0a30" stroke-width="10" stroke-linejoin="round"/>
    <path d="${body}" fill="${PURPLE}" stroke="#1a0a30" stroke-width="10" stroke-linejoin="round"/>
    <g clip-path="url(#tee-${id})">
      <image href="${img("logo/source/brootal-goblin-no-text.png")}" x="${art.x}" y="${art.y}" width="${art.w}" height="${artH}" opacity=".97"/>
      <path d="M200,335 Q260,700 215,1080 L150,1080 L150,335 Z M800,335 Q740,700 785,1080 L850,1080 L850,335 Z" fill="${PURPLE_D}" opacity=".55"/>
      <path d="M120,110 Q200,220 230,330 M880,110 Q800,220 770,330 M420,1000 Q500,1030 580,1000" fill="none" stroke="${PURPLE_D}" stroke-width="16" stroke-linecap="round" opacity=".45"/>
      <path d="M150,150 Q260,140 300,60" fill="none" stroke="${PURPLE_L}" stroke-width="14" stroke-linecap="round" opacity=".5"/>
    </g>
    <path d="M305,44 Q500,128 695,44" fill="none" stroke="#1a0a30" stroke-width="40" stroke-linecap="round"/>
    <path d="M305,44 Q500,128 695,44" fill="none" stroke="${PURPLE}" stroke-width="26" stroke-linecap="round"/>
    <path d="M318,50 Q500,128 682,50" fill="none" stroke="${PURPLE_L}" stroke-width="6" opacity=".7"/>
    <path d="${kind === "men" ? "M5,330 L160,395 M995,330 L840,395" : "M45,300 L165,355 M955,300 L835,355"}" stroke="${PURPLE_D}" stroke-width="26" opacity=".8"/>
  </g>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    ${grunge("grunge", 1080, 1920, 2600)}
    <linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${DEEP}"/><stop offset=".55" stop-color="#000d1a"/><stop offset="1" stop-color="${BLACK}"/></linearGradient>
    <filter id="ink-outline" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dx="6" dy="7" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="glow" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="6" result="d"/><feGaussianBlur in="d" stdDeviation="6" result="b"/><feFlood flood-color="#ffffff" flood-opacity=".55"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="1080" height="1920" fill="${BLACK}"/>
  ${band(0, 470, "top")}
  <rect x="0" y="470" width="1080" height="980" fill="url(#panel)"/>
  <g mask="url(#grunge)">${splats(470, 1450, 260)}
    <path d="M0,470 h1080 v26 h-1080 Z M0,1424 h1080 v26 h-1080 Z" fill="${RED}"/></g>
  ${DRAWN
    ? `<g filter="url(#glow)">${drawnTee("women", 40, 535, 540, "w")}</g><g filter="url(#glow)">${drawnTee("men", 470, 770, 580, "m")}</g>`
    : `<image href="${img("promo/wolf/brootal-wolf-fitted-blue.png")}" x="10" y="520" width="600" height="669" filter="url(#glow)"/>
  <image href="${img("promo/wolf/brootal-wolf-unisex-blue.png")}" x="458" y="762" width="598" height="688" filter="url(#glow)"/>`}
  ${[["WOMEN'S TEE", 270, 1260, -6], ["MEN'S TEE", 905, 1365, 5]].map(([label, x, y, rot]) => `
  <g transform="rotate(${rot} ${x} ${y})">
    <rect x="${x - 150}" y="${y - 48}" width="300" height="84" rx="42" fill="${BLACK}" stroke="${RED}" stroke-width="8"/>
    <text x="${x}" y="${y + 14}" font-family="'Rubik Wet Paint'" font-size="46" fill="${RED}" text-anchor="middle" textLength="250" lengthAdjust="spacingAndGlyphs">${label}</text>
  </g>`).join("")}
  <g font-family="'Rubik Wet Paint'" text-anchor="middle" fill="${RED}" stroke="#000" stroke-width="16" stroke-linejoin="round" paint-order="stroke" filter="url(#ink-outline)">
    <text x="835" y="610" font-size="118" textLength="380" lengthAdjust="spacingAndGlyphs">${TITLE[0]}</text>
    <text x="840" y="725" font-size="118" textLength="320" lengthAdjust="spacingAndGlyphs">${TITLE[1]}</text>
  </g>
  ${band(1450, 470, "bot")}
  <g transform="rotate(-3 540 1650)">
    <rect x="70" y="1525" width="940" height="250" rx="18" fill="${BLACK}" stroke="${RED}" stroke-width="10"/>
    <text x="540" y="1665" font-family="'Rubik Wet Paint'" font-size="128" fill="${RED}" text-anchor="middle" textLength="820" lengthAdjust="spacingAndGlyphs">COMING SOON</text>
    <text x="540" y="1738" font-family="'Rubik Wet Paint'" font-size="50" fill="#ffffff" text-anchor="middle" textLength="${process.env.TAGLINE ? 700 : 800}" lengthAdjust="spacingAndGlyphs">${process.env.TAGLINE || `follow ${HANDLE} for the drop xD`}</text>
  </g>
</svg>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="${FONTS}"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(__dirname, "brootal-wolf-promo.png"), clip: { x: 0, y: 470, width: 1080, height: 1450 } });
  await browser.close();
  console.log("rendered promo/wolf/brootal-wolf-promo.png");
})();
