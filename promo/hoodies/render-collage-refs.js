// hoodie collage using the reference stickers + neon star background (all kept in the untracked private folder)
// run from repo root: node promo/hoodies/render-collage-refs.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const P = path.join(__dirname, "../source/private/collage");
const data = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(f).toString("base64");
const c = n => data(path.join(P, `${n}.png`));
let seed = 31;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let glit = "";
for (let i = 0; i < 120; i++) glit += `<circle cx="${(rnd() * 40).toFixed(1)}" cy="${(rnd() * 40).toFixed(1)}" r="${(0.6 + rnd() * 1.6).toFixed(1)}" fill="${["#fff", "#ffe9f6", "#ff2fa0", "#ffd1ec"][i % 4]}"/>`;

// [name, x, y, width, rotation]
const stickers = [
  ["skull-heart", 20, 300, 150, -10], ["myspace-addict", 760, 250, 290, 7],
  ["kitty-glasses", 840, 430, 210, 9], ["awesome", 20, 870, 150, -8],
  ["checker-heart", 790, 830, 270, 10], ["gir-top", 455, 905, 180, -4],
  ["domo", 10, 1340, 160, 6], ["rainbow-awesome", 900, 1350, 160, -7],
  ["monster-can", 470, 1320, 95, 12], ["rawr-xd", 300, 245, 330, -6],
  ["nyan", 20, 1555, 260, -5], ["emo-kitty", 880, 1520, 175, 8],
  ["glitter-glue", 790, 1755, 260, 5], ["gir-bottom", 20, 1740, 190, -8],
];
const size = n => { const b = fs.readFileSync(path.join(P, `${n}.png`)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const st = ([n, x, y, w, r]) => { const [iw, ih] = size(n); const h = Math.round(w * ih / iw);
  return `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})" filter="url(#sticker)"><image href="${c(n)}" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`; };
const hood = (f, x, y, r) => `<g transform="rotate(${r} ${x + 210} ${y + 233})" filter="url(#sticker)"><image href="${data(path.join(__dirname, `hoodie-${f}.png`))}" x="${x}" y="${y}" width="420" height="466"/></g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    <pattern id="gpink" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#ff2fa0"/>${glit}</pattern>
    <filter id="sticker" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="6" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feDropShadow in="w" dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".7" result="ws"/><feMerge><feMergeNode in="ws"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <image href="${data(path.join(P, "bg-stars.jpg"), "jpeg")}" x="0" y="0" width="1080" height="1920"/>
  <image href="${data(path.join(P, "checker.png"))}" x="0" y="0" width="1080" height="90" preserveAspectRatio="xMidYMid slice"/>
  <text x="540" y="225" font-family="'Rubik Wet Paint'" font-size="140" fill="url(#gpink)" stroke="#000" stroke-width="14" paint-order="stroke" text-anchor="middle" textLength="960" lengthAdjust="spacingAndGlyphs">~*ZIP HOODIES*~</text>
  ${hood("pink", 110, 420, -5)}${hood("blue", 540, 440, 4)}${hood("green", 110, 990, 3)}${hood("red", 545, 980, -4)}
  ${stickers.map(st).join("")}
  <g filter="url(#sticker)"><rect x="310" y="1560" width="470" height="170" fill="#ece9d8" stroke="#0a3fa0" stroke-width="4"/>
    <rect x="310" y="1560" width="470" height="40" fill="#0a5fd8"/><text x="322" y="1588" font-family="Arimo" font-weight="700" font-size="24" fill="#fff">BROOTAL_KIDZ.exe</text>
    <rect x="744" y="1566" width="28" height="28" rx="4" fill="#e0522b" stroke="#fff" stroke-width="2"/><text x="758" y="1589" font-family="Arimo" font-weight="700" font-size="22" fill="#fff" text-anchor="middle">X</text>
    <text x="545" y="1655" font-family="Arimo" font-size="30" fill="#111" text-anchor="middle">new hoodies r coming soon!!</text>
    <rect x="485" y="1675" width="120" height="40" fill="#fff" stroke="#555" stroke-width="2"/><text x="545" y="1703" font-family="Arimo" font-size="24" fill="#111" text-anchor="middle">OK xD</text></g>
  <g transform="rotate(-3 470 1800)"><rect x="210" y="1755" width="540" height="80" rx="12" fill="#000" stroke="#ff2fa0" stroke-width="6"/>
    <text x="480" y="1810" font-family="'Rubik Wet Paint'" font-size="48" fill="#ff2fa0" text-anchor="middle" textLength="480" lengthAdjust="spacingAndGlyphs">follow @xx_brootalkidz_xx</text></g>
</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.locator("svg").screenshot({ path: path.join(P, "brootal-hoodies-collage-refs.png") });
  await b.close();
  console.log("rendered");
})();
