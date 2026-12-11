// "them vs us" split ad (1080 x 1920). Uses photos from the untracked private folder.
// run from repo root: node promo/render-vs.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const PV = path.join(__dirname, "source/private");
const d = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(f).toString("base64");
const RED = "#e00000", LIME = "#39ff14";
const t = (s, x, y, size, fill = "#fff", extra = "") => `<text x="${x}" y="${y}" font-family="'Rubik Wet Paint'" font-size="${size}" fill="${fill}" text-anchor="middle" stroke="#000" stroke-width="12" paint-order="stroke" ${extra}>${s}</text>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    <clipPath id="top"><rect width="1080" height="950"/></clipPath>
    <clipPath id="bot"><rect y="970" width="1080" height="950"/></clipPath>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></linearGradient>
    <linearGradient id="fadeTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
    <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dx="5" dy="6" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="1080" height="1920" fill="#000"/>
  <!-- THEM -->
  <g clip-path="url(#top)">
    <image href="${d(path.join(PV, "wanted-tees/ebay-1.jpg"), "jpeg")}" x="-60" y="-40" width="1200" height="1310" preserveAspectRatio="xMidYMin slice" style="filter:grayscale(.55) brightness(.8)"/>
    <rect width="1080" height="950" fill="#000" opacity=".25"/><rect y="700" width="1080" height="250" fill="url(#fade)"/>
  </g>
  ${t("THEM:", 180, 140, 96)}
  <g transform="rotate(-8 790 560)"><rect x="560" y="490" width="470" height="140" rx="14" fill="${RED}" stroke="#000" stroke-width="8"/>
    <text x="795" y="590" font-family="Arimo" font-weight="700" font-size="92" fill="#fff" text-anchor="middle">$104.99</text></g>
  <g stroke="${RED}" stroke-width="40" stroke-linecap="round" opacity=".92"><path d="M300,250 L780,800 M780,250 L300,800"/></g>
  ${t("$100+ 4 old merch?? 💀", 540, 905, 64)}
  <!-- divider -->
  <rect y="950" width="1080" height="20" fill="#fff"/>
  <!-- US -->
  <g clip-path="url(#bot)">
    <image href="${d(path.join(PV, "real/mirror.jpg"), "jpeg")}" x="0" y="970" width="1080" height="950" preserveAspectRatio="xMidYMid slice"/>
    <rect y="970" width="1080" height="320" fill="url(#fadeTop)"/><rect y="1420" width="1080" height="500" fill="url(#fade)"/>
  </g>
  ${t("US:", 150, 1100, 96, LIME)}
  <g filter="url(#ink)"><image href="${d(path.join(__dirname, "source/lettering-brootal@3x.png"))}" x="330" y="990" width="360" height="200"/><image href="${d(path.join(__dirname, "source/lettering-goblin@3x.png"))}" x="700" y="990" width="310" height="205"/></g>
  <g transform="rotate(-4 540 1560)"><rect x="90" y="1490" width="900" height="140" rx="14" fill="#000" stroke="${LIME}" stroke-width="8"/>
    <text x="540" y="1585" font-family="'Rubik Wet Paint'" font-size="70" fill="${LIME}" text-anchor="middle" textLength="820" lengthAdjust="spacingAndGlyphs">affordable ✓ original ✓ new ✓</text></g>
  <g transform="rotate(4 540 1720)"><rect x="240" y="1665" width="600" height="110" rx="14" fill="#000" stroke="${RED}" stroke-width="7"/>
    <text x="540" y="1745" font-family="'Rubik Wet Paint'" font-size="76" fill="${RED}" text-anchor="middle">COMING SOON</text></g>
  ${t("follow @xx_brootalkidz_xx", 540, 1860, 50)}
</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:wght@700&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
  await p.locator("svg").screenshot({ path: path.join(PV, "brootal-goblin-them-vs-us.png") });
  await b.close(); console.log("rendered");
})();
