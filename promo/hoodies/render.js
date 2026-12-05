// zip hoodie drop ad, all 4 colorways (1080 x 1920). run from repo root: node promo/hoodies/render.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const img = f => "data:image/png;base64," + fs.readFileSync(path.join(__dirname, f)).toString("base64");
const BLACK = "#050505", PINK = "#ff2fa0";
let seed = 17;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// checkerboard strips + splatter in each hoodie color
const checker = y => Array.from({ length: 36 }, (_, i) => `<rect x="${i * 30}" y="${y + (i % 2) * 30}" width="30" height="30" fill="#fff"/>`).join("") + `<rect x="0" y="${y}" width="1080" height="60" fill="none" stroke="#fff" stroke-width="4"/>`;
const cols = ["#ff2fa0", "#4cd964", "#4fc3f7", "#e53935"];
let splats = "";
for (let i = 0; i < 220; i++) splats += `<circle cx="${(rnd() * 1080).toFixed(0)}" cy="${(rnd() * 1920).toFixed(0)}" r="${(2 + rnd() * rnd() * 14).toFixed(1)}" fill="${cols[i % 4]}" opacity="${(0.35 + rnd() * 0.5).toFixed(2)}"/>`;
let glit = "";
for (let i = 0; i < 140; i++) glit += `<circle cx="${(rnd() * 40).toFixed(1)}" cy="${(rnd() * 40).toFixed(1)}" r="${(0.6 + rnd() * 1.6).toFixed(1)}" fill="${["#fff", "#ffd1ec", "#ff7cc4", "#ff2e93", "#ffe9f6"][i % 5]}"/>`;

const H = [["pink", "PINK", 70, 395], ["blue", "BLUE", 570, 395], ["green", "GREEN", 70, 940], ["red", "RED", 570, 940]];
const hoodies = H.map(([f, label, x, y], i) => `
  <g transform="rotate(${[-3, 3, 2, -2][i]} ${x + 220} ${y + 244})">
    <image href="${img(`hoodie-${f}.png`)}" x="${x}" y="${y}" width="440" height="488" filter="url(#glow)"/>
  </g>
  <text x="${x + 220}" y="${y + 528}" font-family="'Rubik Wet Paint'" font-size="44" fill="${cols[["pink", "green", "blue", "red"].indexOf(f)]}" text-anchor="middle" stroke="#000" stroke-width="10" paint-order="stroke">${label}</text>`).join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    <pattern id="glitter" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${PINK}"/>${glit}</pattern>
    <filter id="glow" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feGaussianBlur in="d" stdDeviation="6" result="b"/><feFlood flood-color="#fff" flood-opacity=".5"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="1080" height="1920" fill="${BLACK}"/>${splats}
  ${checker(110)}
  <text x="540" y="290" font-family="'Rubik Wet Paint'" font-size="128" fill="url(#glitter)" stroke="#000" stroke-width="12" paint-order="stroke" text-anchor="middle" textLength="960" lengthAdjust="spacingAndGlyphs">~*ZIP HOODIES*~</text>
  <text x="540" y="365" font-family="Arimo" font-weight="700" font-size="40" fill="#fff" text-anchor="middle" letter-spacing="6">4 COLORS. PICK UR FAVE.</text>
  ${hoodies}
  ${checker(1500)}
  <g transform="rotate(-3 540 1650)">
    <rect x="170" y="1590" width="740" height="120" rx="14" fill="${BLACK}" stroke="${PINK}" stroke-width="8"/>
    <text x="540" y="1685" font-family="'Rubik Wet Paint'" font-size="96" fill="${PINK}" text-anchor="middle" textLength="640" lengthAdjust="spacingAndGlyphs">COMING SOON</text>
  </g>
  <text x="540" y="1775" font-family="Arimo" font-weight="700" font-size="40" fill="#fff" text-anchor="middle">follow @xx_brootalkidz_xx</text>
</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:wght@700&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.locator("svg").screenshot({ path: path.join(__dirname, "brootal-hoodies-ad.png") });
  await b.close();
  console.log("rendered promo/hoodies/brootal-hoodies-ad.png");
})();
