// "new fit" selfie ad (1080 x 1920). The photo lives in the untracked private folder.
// run from the repo root:  node promo/render-model.js [photo]   (needs playwright)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const RED = "#e00000", BLACK = "#050505", PINK = "#ff3fa4";
const PHOTO = process.argv[2] || "promo/source/private/selfie-theirs.jpg";
const data = (f, t) => `data:image/${t};base64,` + fs.readFileSync(path.join(__dirname, "..", f)).toString("base64");
let seed = 13;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const skull = (x, y, c) => `<g transform="translate(${x} ${y})" fill="${c}"><g transform="rotate(35)"><rect x="-50" y="-8" width="100" height="16" rx="8"/></g><g transform="rotate(-35)"><rect x="-50" y="-8" width="100" height="16" rx="8"/></g><circle cx="0" cy="-16" r="30"/><rect x="-17" y="4" width="34" height="24" rx="7"/><circle cx="-11" cy="-16" r="9" fill="${BLACK}"/><circle cx="11" cy="-16" r="9" fill="${BLACK}"/></g>`;
let bg = `<rect width="1080" height="1920" fill="${BLACK}"/>`;
for (let r = 0; r < 14; r++) for (let c = 0; c < 7; c++) bg += skull(c * 180 + (r % 2) * 90 + 40, r * 150 + 60, "#3a0000");
for (let i = 0; i < 160; i++) bg += `<circle cx="${(rnd() * 1080).toFixed(0)}" cy="${(rnd() * 1920).toFixed(0)}" r="${(2 + rnd() * rnd() * 14).toFixed(1)}" fill="${RED}" opacity="${(0.25 + rnd() * 0.4).toFixed(2)}"/>`;

// glitter fill: dense sparkly dots in a pattern tile
let glit = "";
for (let i = 0; i < 140; i++) glit += `<circle cx="${(rnd() * 40).toFixed(1)}" cy="${(rnd() * 40).toFixed(1)}" r="${(0.6 + rnd() * 1.6).toFixed(1)}" fill="${["#fff", "#ffd1ec", "#ff7cc4", "#ff2e93", "#ffe9f6"][i % 5]}"/>`;
const sparkle = (x, y, s, c = "#fff") => `<path d="M${x},${y - s} Q${x + s * 0.15},${y - s * 0.15} ${x + s},${y} Q${x + s * 0.15},${y + s * 0.15} ${x},${y + s} Q${x - s * 0.15},${y + s * 0.15} ${x - s},${y} Q${x - s * 0.15},${y - s * 0.15} ${x},${y - s} Z" fill="${c}"/>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    <pattern id="glitter" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${PINK}"/>${glit}</pattern>
    <filter id="shadow"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity=".8"/></filter>
    <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dx="5" dy="6" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="photo"><rect x="180" y="370" width="720" height="966"/></clipPath>
  </defs>
  ${bg}
  <g transform="rotate(-3 540 860)" filter="url(#shadow)">
    <rect x="155" y="345" width="770" height="1080" fill="#fff"/>
    <image href="${data(PHOTO, "jpeg")}" x="180" y="370" width="720" height="966" preserveAspectRatio="xMidYMid slice" clip-path="url(#photo)"/>
    <text x="540" y="1396" font-family="'Permanent Marker'" font-size="42" fill="#222" text-anchor="middle">new fit 4 the drop xD</text>
  </g>
  <g font-family="'Rubik Wet Paint'" text-anchor="middle">
    <text x="540" y="290" font-size="140" fill="url(#glitter)" stroke="#000" stroke-width="12" paint-order="stroke" textLength="880" lengthAdjust="spacingAndGlyphs">~*rawr*~</text>
  </g>
  ${sparkle(110, 200, 40)}${sparkle(980, 260, 32, "#ffd1ec")}${sparkle(170, 1380, 30, "#ffd1ec")}${sparkle(930, 1250, 44)}${sparkle(940, 470, 22)}
  <image href="${data("promo/source/lettering-brootal@3x.png", "png")}" x="190" y="1420" width="360" height="200" filter="url(#ink)"/>
  <image href="${data("promo/source/lettering-goblin@3x.png", "png")}" x="555" y="1422" width="310" height="205" filter="url(#ink)"/>
  <g transform="rotate(-4 540 1665)">
    <rect x="280" y="1627" width="520" height="80" rx="10" fill="${BLACK}" stroke="${RED}" stroke-width="6"/>
    <text x="540" y="1684" font-family="'Rubik Wet Paint'" font-size="56" fill="${RED}" text-anchor="middle" textLength="440" lengthAdjust="spacingAndGlyphs">COMING SOON</text>
  </g>
  <text x="540" y="1770" font-family="'Permanent Marker'" font-size="38" fill="#fff" text-anchor="middle">follow @xx_brootalkidz_xx</text>
</svg>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Permanent+Marker&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.locator("svg").screenshot({ path: path.join(__dirname, "source/private/brootal-goblin-new-fit.png") });
  await browser.close();
  console.log("rendered promo/source/private/brootal-goblin-new-fit.png");
})();
