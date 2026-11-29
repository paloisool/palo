// MySpace-profile-style ad for the Brootal Goblin (1080 x 1920, TikTok / stories)
// run from the repo root:  node promo/render-myspace.js   (needs playwright)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const RED = "#e00000", BLACK = "#050505", BLUE = "#3b5ba5", LBLUE = "#6d8fd3", PALE = "#d9e3f7";
const HANDLE = "@xx_brootalkidz_xx";
const img = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(path.join(__dirname, "..", f)).toString("base64");

let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const star = (cx, cy, R) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; d += `${i ? "L" : "M"}${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)} `; } return d + "Z"; };
const skull = (x, y, c) => `<g transform="translate(${x} ${y})" fill="${c}"><g transform="rotate(35)"><rect x="-50" y="-8" width="100" height="16" rx="8"/></g><g transform="rotate(-35)"><rect x="-50" y="-8" width="100" height="16" rx="8"/></g><circle cx="0" cy="-16" r="30"/><rect x="-17" y="4" width="34" height="24" rx="7"/><circle cx="-11" cy="-16" r="9" fill="${BLACK}"/><circle cx="11" cy="-16" r="9" fill="${BLACK}"/></g>`;
let bgSkulls = "";
for (let r = 0; r < 14; r++) for (let c = 0; c < 7; c++) bgSkulls += skull(c * 180 + (r % 2) * 90 + 40, r * 150 + 60, "#3a0000");
let splats = "";
for (let i = 0; i < 160; i++) splats += `<circle cx="${(rnd() * 1080).toFixed(0)}" cy="${(rnd() * 1920).toFixed(0)}" r="${(2 + rnd() * rnd() * 14).toFixed(1)}" fill="${RED}" opacity="${(0.25 + rnd() * 0.4).toFixed(2)}"/>`;

const box = (x, y, w, h, title) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${LBLUE}" stroke-width="4"/>
  <rect x="${x}" y="${y}" width="${w}" height="52" fill="${LBLUE}"/>
  <text x="${x + 18}" y="${y + 36}" font-family="Arimo" font-weight="700" font-size="28" fill="#fff">${title}</text>`;
const row = (x, y, label, val, color = "#222") => `<text x="${x}" y="${y}" font-family="Arimo" font-size="30" fill="#555">${label}</text><text x="${x + 190}" y="${y}" font-family="Arimo" font-weight="700" font-size="30" fill="${color}">${val}</text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dx="5" dy="6" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="shadow"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000" flood-opacity=".6"/></filter>
    <clipPath id="pfp"><rect x="70" y="420" width="380" height="380"/></clipPath>
  </defs>
  <rect width="1080" height="1920" fill="${BLACK}"/>${bgSkulls}${splats}
  <g transform="translate(0 -40)">

  <!-- top bar -->
  <rect x="0" y="120" width="1080" height="110" fill="${BLUE}"/>
  <text x="50" y="192" font-family="Arimo" font-weight="700" font-size="54" fill="#fff">brootalspace</text>
  <text x="438" y="192" font-family="Arimo" font-size="28" fill="${PALE}">| a place for goblins</text>
  <rect x="0" y="230" width="1080" height="50" fill="${LBLUE}"/>
  <text x="50" y="265" font-family="Arimo" font-size="26" fill="#fff">Home  |  Browse  |  Search  |  Merch  |  Music  |  Blog</text>

  <!-- profile -->
  <rect x="40" y="310" width="1000" height="560" fill="#fff" filter="url(#shadow)"/>
  <image href="${img("promo/source/lettering-brootal@3x.png")}" x="60" y="318" width="210" height="116"/>
  <image href="${img("promo/source/lettering-goblin@3x.png")}" x="275" y="318" width="182" height="120"/>
  <rect x="64" y="414" width="392" height="392" fill="${BLACK}"/>
  <image href="${img("logo/source/monster-face.png")}" x="70" y="420" width="380" height="380" clip-path="url(#pfp)" preserveAspectRatio="xMidYMid slice"/>
  <text x="490" y="495" font-family="Arimo" font-style="italic" font-size="32" fill="#222">"i eat eyeballs 4 breakfast"</text>
  ${row(490, 560, "Mood:", "HUNGRY &gt;:D", RED)}
  ${row(490, 608, "Age:", "666")}
  ${row(490, 656, "Location:", "under ur bed")}
  ${row(490, 704, "Here for:", "ur eyeballs")}
  <circle cx="505" cy="772" r="12" fill="#2bd12b"/>
  <text x="528" y="783" font-family="Arimo" font-weight="700" font-size="32" fill="#1a9d1a">ONLINE NOW!</text>
  <text x="70" y="850" font-family="Arimo" font-size="26" fill="#555">View My:  <tspan fill="${BLUE}" text-decoration="underline">Pics</tspan> | <tspan fill="${BLUE}" text-decoration="underline">Merch</tspan> | <tspan fill="${BLUE}" text-decoration="underline">Victims</tspan></text>

  <!-- top friends -->
  ${box(40, 900, 1000, 520, "Brootal Goblin's Top 2 Friends")}
  <text x="58" y="996" font-family="Arimo" font-size="26" fill="#555">(he ate the other 6)</text>
  <image href="${img("promo/brootal-goblin-fitted.png")}" x="100" y="1005" width="320" height="357"/>
  <image href="${img("promo/brootal-goblin-unisex.png")}" x="610" y="998" width="320" height="368"/>
  <text x="260" y="1404" font-family="Arimo" font-weight="700" font-size="30" fill="${BLUE}" text-anchor="middle" text-decoration="underline">Women's Tee</text>
  <text x="770" y="1404" font-family="Arimo" font-weight="700" font-size="30" fill="${BLUE}" text-anchor="middle" text-decoration="underline">Men's Tee</text>

  <!-- comment -->
  ${box(40, 1450, 1000, 230, "Comments (1)")}
  <rect x="58" y="1518" width="130" height="130" fill="${BLACK}"/>
  <image href="${img("logo/source/monster-face.png")}" x="62" y="1522" width="122" height="122"/>
  <text x="210" y="1555" font-family="Arimo" font-weight="700" font-size="26" fill="${BLUE}">Brootal Goblin <tspan font-weight="400" fill="#777">11/29/2026</tspan></text>
  <text x="210" y="1600" font-family="Arimo" font-size="30" fill="#222">thx 4 the add!! i drop soon.</text>
  <text x="210" y="1642" font-family="Arimo" font-size="30" fill="#222">follow <tspan font-weight="700" fill="${RED}">${HANDLE}</tspan> or i eat ur eyeballs</text>

  <g transform="rotate(-6 790 352)">
    <rect x="580" y="310" width="420" height="88" rx="10" fill="#fff" stroke="${RED}" stroke-width="7"/>
    <text x="790" y="378" font-family="'Rubik Wet Paint'" font-size="66" fill="${RED}" text-anchor="middle" textLength="370" lengthAdjust="spacingAndGlyphs">COMING SOON</text>
  </g>
  </g>
</svg>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:ital,wght@0,400;0,700;1,400&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.locator("svg").screenshot({ path: path.join(__dirname, "brootal-goblin-myspace-ad.png") });
  await browser.close();
  console.log("rendered promo/brootal-goblin-myspace-ad.png");
})();
