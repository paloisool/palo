// scene collage version of the hoodie ad (1080 x 1920): rainbow checkerboard, neon stars, glitter stickers
// everything here is drawn in code. run from repo root: node promo/hoodies/render-collage.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const img = f => "data:image/png;base64," + fs.readFileSync(path.join(__dirname, f)).toString("base64");
let seed = 29;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hue = (x, y) => (300 - ((x / 1080) * 0.45 + (y / 1920) * 0.55) * 300 + 360) % 360;

// rainbow checkerboard
let checks = `<rect width="1080" height="1920" fill="#000"/>`;
const S = 60;
for (let y = 0; y < 1920; y += S) for (let x = 0; x < 1080; x += S)
  if (((x + y) / S) % 2 === 0) checks += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="hsl(${hue(x, y).toFixed(0)},100%,55%)"/>`;

const starPath = (cx, cy, R, rot = 0) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + rot * Math.PI / 180 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; d += `${i ? "L" : "M"}${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)} `; } return d + "Z"; };
// neon outline stars
let stars = "";
for (let i = 0; i < 26; i++) {
  const x = rnd() * 1080, y = rnd() * 1920, R = 26 + rnd() * 50, h = (rnd() * 360).toFixed(0);
  stars += `<path d="${starPath(x, y, R, rnd() * 40)}" fill="none" stroke="hsl(${h},100%,60%)" stroke-width="8" filter="url(#neon)"/>`;
}
let twinkles = "";
for (let i = 0; i < 60; i++) { const x = rnd() * 1080, y = rnd() * 1920, s = 4 + rnd() * 10; twinkles += `<path d="M${x},${y - s} L${x + s * .25},${y} L${x},${y + s} L${x - s * .25},${y} Z M${x - s},${y} L${x},${y + s * .25} L${x + s},${y} L${x},${y - s * .25} Z" fill="#fff" opacity="${(.5 + rnd() * .5).toFixed(2)}"/>`; }

// glitter pattern
const glitter = (id, base) => { let g = ""; for (let i = 0; i < 120; i++) g += `<circle cx="${(rnd() * 40).toFixed(1)}" cy="${(rnd() * 40).toFixed(1)}" r="${(0.6 + rnd() * 1.6).toFixed(1)}" fill="${["#fff", "#ffe9f6", base, "#ffd1ec"][i % 4]}"/>`; return `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${base}"/>${g}</pattern>`; };
const heart = (cx, top, w) => { const s = w / 860; return `M${cx},${top + 100 * s} C${cx - 30 * s},${top + 40 * s} ${cx - 110 * s},${top - 25 * s} ${cx - 230 * s},${top} C${cx - 450 * s},${top + 50 * s} ${cx - 400 * s},${top + 400 * s} ${cx},${top + 650 * s} C${cx + 400 * s},${top + 400 * s} ${cx + 450 * s},${top + 50 * s} ${cx + 230 * s},${top} C${cx + 110 * s},${top - 25 * s} ${cx + 30 * s},${top + 40 * s} ${cx},${top + 100 * s} Z`; };
const sticker = (inner, rot, cx, cy) => `<g transform="rotate(${rot} ${cx} ${cy})" filter="url(#sticker)">${inner}</g>`;
const PIX_HEART = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
const pix = (g, x, y, s, c) => g.map((r, j) => [...r].map((ch, i) => ch === "X" ? `<rect x="${x + i * s}" y="${y + j * s}" width="${s + .5}" height="${s + .5}" fill="${c}"/>` : "").join("")).join("");
const skullBow = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-60,-30 C-60,-90 60,-90 60,-30 C60,10 40,25 30,30 L30,55 L-30,55 L-30,30 C-40,25 -60,10 -60,-30 Z" fill="#fff" stroke="#000" stroke-width="8"/>
  <ellipse cx="-24" cy="-22" rx="17" ry="20" fill="#000"/><ellipse cx="24" cy="-22" rx="17" ry="20" fill="#000"/><path d="M0,0 l-7,14 h14 Z" fill="#000"/>
  <path d="M-14,40 V55 M0,40 V55 M14,40 V55" stroke="#000" stroke-width="5"/>
  <g transform="translate(34 -70) rotate(20)"><path d="M0,0 L-34,-20 L-34,20 Z M0,0 L34,-20 L34,20 Z" fill="#ff2fa0" stroke="#000" stroke-width="5"/><circle r="10" fill="#ff2fa0" stroke="#000" stroke-width="5"/></g></g>`;
const checkHeart = (x, y, w) => `<clipPath id="ch${x}"><path d="${heart(x, y, w)}"/></clipPath>
  <g clip-path="url(#ch${x})">${Array.from({ length: 144 }, (_, i) => `<rect x="${x - w / 2 + (i % 12) * w / 12}" y="${y - 20 + Math.floor(i / 12) * w / 12}" width="${w / 12 + .5}" height="${w / 12 + .5}" fill="${((i % 12) + Math.floor(i / 12)) % 2 ? "#e00000" : "#000"}"/>`).join("")}</g>
  <path d="${heart(x, y, w)}" fill="none" stroke="#000" stroke-width="10"/>
  <g transform="translate(${x + w * .1} ${y + w * .05}) rotate(35)"><rect x="-6" y="-70" width="12" height="150" rx="6" fill="#ddd" stroke="#555" stroke-width="3"/><circle cx="0" cy="88" r="16" fill="none" stroke="#bbb" stroke-width="7"/><rect x="-16" y="-84" width="32" height="26" rx="6" fill="#999"/></g>`;
const winBox = (x, y, w, title, body) => `<g filter="url(#sticker)"><rect x="${x}" y="${y}" width="${w}" height="170" fill="#ece9d8" stroke="#0a3fa0" stroke-width="4"/>
  <rect x="${x}" y="${y}" width="${w}" height="40" fill="#0a5fd8"/><text x="${x + 12}" y="${y + 28}" font-family="Arimo" font-weight="700" font-size="24" fill="#fff">${title}</text>
  <rect x="${x + w - 36}" y="${y + 6}" width="28" height="28" rx="4" fill="#e0522b" stroke="#fff" stroke-width="2"/><text x="${x + w - 22}" y="${y + 29}" font-family="Arimo" font-weight="700" font-size="22" fill="#fff" text-anchor="middle">X</text>
  <text x="${x + w / 2}" y="${y + 95}" font-family="Arimo" font-size="30" fill="#111" text-anchor="middle">${body}</text>
  <rect x="${x + w / 2 - 60}" y="${y + 115}" width="120" height="40" fill="#fff" stroke="#555" stroke-width="2"/><text x="${x + w / 2}" y="${y + 143}" font-family="Arimo" font-size="24" fill="#111" text-anchor="middle">OK xD</text></g>`;

const H = [["pink", 60, 470, -5], ["blue", 560, 450, 4], ["green", 70, 1000, 3], ["red", 560, 990, -4]];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    ${glitter("gpink", "#ff2fa0")}${glitter("gblue", "#2ec8ff")}${glitter("glime", "#8cff1a")}
    <filter id="neon" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="sticker" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feDropShadow in="w" dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".6" result="ws"/><feMerge><feMergeNode in="ws"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  ${checks}
  <rect width="1080" height="1920" fill="#000" opacity=".22"/>
  ${stars}${twinkles}
  <!-- title -->
  <g font-family="'Rubik Wet Paint'" text-anchor="middle">
    <text x="540" y="210" font-size="150" fill="url(#gpink)" stroke="#000" stroke-width="14" paint-order="stroke" textLength="960" lengthAdjust="spacingAndGlyphs">~*ZIP HOODIES*~</text>
  </g>
  ${sticker(`<text x="300" y="330" font-family="'Rubik Wet Paint'" font-size="84" fill="url(#gblue)" stroke="#000" stroke-width="8" paint-order="stroke" text-anchor="middle">rawr xD</text>`, -8, 300, 300)}
  ${sticker(`<text x="790" y="340" font-family="'Rubik Wet Paint'" font-size="56" fill="url(#glime)" stroke="#000" stroke-width="7" paint-order="stroke" text-anchor="middle">brootal addict</text>`, 6, 790, 320)}
  <!-- hoodies -->
  ${H.map(([f, x, y, r]) => sticker(`<image href="${img(`hoodie-${f}.png`)}" x="${x}" y="${y}" width="450" height="499"/>`, r, x + 225, y + 250)).join("")}
  <!-- stickers -->
  ${sticker(skullBow(130, 440, 1.0), -12, 130, 440)}
  ${sticker(checkHeart(950, 905, 190), 10, 950, 980)}
  ${sticker(pix(PIX_HEART, 470, 920, 20, "#ff2fa0"), 0, 540, 980)}
  ${sticker(`<path d="${starPath(115, 990, 70, 8)}" fill="url(#glime)" stroke="#000" stroke-width="6"/>`, 0, 115, 990)}
  ${sticker(`<path d="${heart(945, 1470, 140)}" fill="url(#gpink)" stroke="#000" stroke-width="6"/>`, -10, 945, 1520)}
  ${sticker(`<rect x="70" y="1500" width="360" height="70" fill="hsl(50,100%,60%)" stroke="#000" stroke-width="5"/><text x="250" y="1547" font-family="Arimo" font-weight="700" font-size="34" fill="#111" text-anchor="middle">i drink monster :)</text>`, -6, 250, 1535)}
  ${winBox(300, 1560, 480, "BROOTAL_KIDZ.exe", "new hoodies r coming soon!!")}
  <g transform="rotate(-3 540 1800)"><rect x="200" y="1755" width="680" height="100" rx="12" fill="#000" stroke="#ff2fa0" stroke-width="7"/>
    <text x="540" y="1825" font-family="'Rubik Wet Paint'" font-size="60" fill="#ff2fa0" text-anchor="middle" textLength="600" lengthAdjust="spacingAndGlyphs">follow @xx_brootalkidz_xx</text></g>
</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.locator("svg").screenshot({ path: path.join(__dirname, "brootal-hoodies-collage-ad.png") });
  await b.close();
  console.log("rendered promo/hoodies/brootal-hoodies-collage-ad.png");
})();
