// MySpace-profile collage for the zip hoodies (1080 x 1920). Stickers/blinkies live in the untracked private folder.
// run from repo root: node promo/hoodies/render-myspace.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const P = path.join(__dirname, "../source/private/myspace");
const uri = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(f).toString("base64");
const sz = f => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const BLUE = "#3b5998", LBLUE = "#6d84b4", ORANGE = "#ff6600";

// [file, x, y, width, rotation, white sticker border?]
const S = [
  ["myspace-logo", 40, 22, 300, 0, 0],
  ["bl-online", 790, 40, 230, 4, 0],
  ["32_0_7", 660, 420, 220, -10, 1],            // Rawr
  ["33_482_1697", 905, 330, 150, 12, 1],         // skull heart
  ["32_529_11", 900, 600, 140, 8, 1],            // gir
  ["38_165_388", 20, 470, 140, -10, 1],          // checker heart
  ["myspace-addict-big", 540, 1730, 290, 6, 0],
  ["welcome-myspace", 40, 1760, 270, -5, 0],
  ["33_493_1310", 950, 1250, 110, 10, 1],        // awesome face
  ["33_876_1311", 18, 1270, 115, -8, 1],         // rainbow awesome
  ["32_207_308", 960, 1500, 90, 14, 1],          // pink monster
  ["38_189_618", 860, 1760, 150, 8, 1],          // bat heart
  ["32_502_650", 860, 1640, 120, -6, 1],          // glitter kitty
  ["37_20_610", 960, 1060, 100, 10, 1],          // pink checker heart
];
const blinkies = [["bl-scenefreak", 60, 1440], ["bl-myspaceaddict", 60, 1478], ["bl-musicdrug", 60, 1516], ["bl-sweetheart", 60, 1554], ["bl-music1c", 60, 1592]];

const st = ([n, x, y, w, r, border]) => { const f = path.join(P, `${n}.png`); const [iw, ih] = sz(f); const h = Math.round(w * ih / iw);
  return `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})" ${border ? 'filter="url(#sticker)"' : 'filter="url(#shadow)"'}><image href="${uri(f)}" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`; };
const hood = (f, x, y, label) => `<image href="${uri(path.join(__dirname, `hoodie-${f}.png`))}" x="${x}" y="${y}" width="190" height="211"/>
  <text x="${x + 95}" y="${y + 236}" font-family="Arimo" font-weight="700" font-size="24" fill="${BLUE}" text-anchor="middle" text-decoration="underline">${label}</text>`;
const box = (x, y, w, h, title) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${LBLUE}" stroke-width="3"/>
  <rect x="${x}" y="${y}" width="${w}" height="40" fill="${ORANGE}"/><text x="${x + 12}" y="${y + 28}" font-family="Arimo" font-weight="700" font-size="24" fill="#fff">${title}</text>`;
let glit = ""; let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 120; i++) glit += `<circle cx="${(rnd() * 40).toFixed(1)}" cy="${(rnd() * 40).toFixed(1)}" r="${(0.6 + rnd() * 1.6).toFixed(1)}" fill="${["#fff", "#ffe9f6", "#ff2fa0", "#ffd1ec"][i % 4]}"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    <pattern id="gpink" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#ff2fa0"/>${glit}</pattern>
    <filter id="sticker" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feDropShadow in="w" dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".7" result="ws"/><feMerge><feMergeNode in="ws"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="shadow"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#000" flood-opacity=".7"/></filter>
  </defs>
  <image href="${uri(path.join(P, "bg-skulls.jpg"), "jpeg")}" x="0" y="0" width="1080" height="1920"/>
  <rect width="1080" height="1920" fill="#000" opacity=".25"/>

  <!-- top nav -->
  <rect x="0" y="0" width="1080" height="130" fill="${BLUE}"/>
  <rect x="0" y="130" width="1080" height="40" fill="${LBLUE}"/>
  <text x="40" y="158" font-family="Arimo" font-size="22" fill="#fff">Home | Browse | Search | Invite | Film | Mail | Blog | Favorites | Forum | Groups | Events</text>

  <!-- profile -->
  <rect x="60" y="210" width="960" height="1180" fill="#fff" opacity=".96" filter="url(#shadow)"/>
  <text x="90" y="290" font-family="'Rubik Wet Paint'" font-size="72" fill="url(#gpink)" stroke="#000" stroke-width="7" paint-order="stroke">~*BrOoTaL KiDz*~</text>
  <rect x="90" y="320" width="300" height="300" fill="#000"/>
  <image href="${uri(path.join(__dirname, "../../logo/brootal-kids-pfp.png"))}" x="95" y="325" width="290" height="290"/>
  <g font-family="Arimo" font-size="28" fill="#222">
    <text x="420" y="360" font-style="italic">"new zip hoodies r coming</text>
    <text x="420" y="396" font-style="italic">  so dont even trip xD"</text>
    <text x="420" y="460">Clothing Brand</text>
    <text x="420" y="500">Scene, Emo</text>
    <text x="420" y="540">The Internet</text>
    <text x="420" y="600" font-weight="700" fill="#1a9d1a">● ONLINE NOW!</text>
  </g>
  <text x="90" y="665" font-family="Arimo" font-size="26" fill="#222"><tspan font-weight="700">Mood:</tspan> rawr xD   <tspan font-weight="700">View My:</tspan> <tspan fill="${BLUE}" text-decoration="underline">Pics</tspan> | <tspan fill="${BLUE}" text-decoration="underline">Hoodies</tspan></text>

  ${box(90, 690, 900, 640, "Brootal Kidz's Friend Space")}
  <text x="110" y="765" font-family="Arimo" font-weight="700" font-size="26" fill="#222">Brootal Kidz has <tspan fill="#e00000">4</tspan> new hoodies. pick ur fave &lt;3</text>
  ${hood("pink", 120, 790, "Pink Hoodie")}${hood("blue", 335, 790, "Blue Hoodie")}${hood("green", 550, 790, "Green Hoodie")}${hood("red", 765, 790, "Red Hoodie")}
  <rect x="110" y="1065" width="860" height="250" fill="#fff" stroke="${LBLUE}" stroke-width="2"/>
  <rect x="110" y="1065" width="860" height="36" fill="${LBLUE}"/><text x="124" y="1091" font-family="Arimo" font-weight="700" font-size="22" fill="#fff">Comments (1)</text>
  <image href="${uri(path.join(__dirname, "../../logo/brootal-kids-pfp.png"))}" x="125" y="1115" width="110" height="110"/>
  <text x="255" y="1145" font-family="Arimo" font-weight="700" font-size="24" fill="${BLUE}">BROOTAL_KIDZ <tspan font-weight="400" fill="#888">12/5/2026</tspan></text>
  <text x="255" y="1190" font-family="Arimo" font-size="28" fill="#222">thx 4 the add!! ZIP HOODIES COMING SOON</text>
  <text x="255" y="1230" font-family="Arimo" font-size="28" fill="#222">follow <tspan font-weight="700" fill="#e00000">@xx_brootalkidz_xx</tspan> pc4pc? xD</text>

  ${blinkies.map(([n, x, y]) => `<image href="${uri(path.join(P, `${n}.png`))}" x="${x}" y="${y}" width="${Math.round(36 * sz(path.join(P, `${n}.png`))[0] / sz(path.join(P, `${n}.png`))[1])}" height="36"/>`).join("")}
  <g transform="rotate(-3 640 1560)" filter="url(#shadow)"><image href="${uri(path.join(P, "scene-kids.png"))}" x="370" y="1420" width="520" height="230"/></g>
  <g filter="url(#sticker)"><image href="${uri(path.join(P, "bl-clicktodie.png"))}" x="390" y="1668" width="270" height="61"/></g>
  ${S.map(st).join("")}
</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:ital,wght@0,400;0,700;1,400&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.locator("svg").screenshot({ path: path.join(P, "brootal-hoodies-myspace.png") });
  await b.close();
  console.log("rendered");
})();
