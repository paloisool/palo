// "sketch -> final" post for the Brootal Goblin (1080 x 1350)
// run from the repo root:  node promo/render-process.js   (needs playwright)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const RED = "#e00000", BLACK = "#050505";
const img = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(path.join(__dirname, "..", f)).toString("base64");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350" width="1080" height="1350">
  <defs>
    <filter id="ink-outline" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dx="5" dy="6" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0000"/><stop offset="1" stop-color="${BLACK}"/></linearGradient>
  </defs>
  <rect width="1080" height="1350" fill="url(#bg)"/>
  <image href="${img("promo/source/lettering-brootal@3x.png")}" x="150" y="40" width="390" height="216" filter="url(#ink-outline)"/>
  <image href="${img("promo/source/lettering-goblin@3x.png")}" x="560" y="40" width="335" height="222" filter="url(#ink-outline)"/>
  <g>
    <rect x="40" y="320" width="480" height="600" rx="10" fill="#fff" stroke="${RED}" stroke-width="10"/>
    <image href="${img("promo/source/brootal-goblin-sketch.jpg", "jpeg")}" x="50" y="330" width="460" height="580" preserveAspectRatio="xMidYMid meet"/>
    <rect x="560" y="320" width="480" height="600" rx="10" fill="${BLACK}" stroke="${RED}" stroke-width="10"/>
    <image href="${img("logo/source/brootal-goblin-no-text.png")}" x="580" y="340" width="440" height="560" preserveAspectRatio="xMidYMid meet"/>
  </g>
  <path d="M500,620 l60,0 l-14,-20 m14,20 l-14,20" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
  <g font-family="'Rubik Wet Paint'" text-anchor="middle">
    <text x="280" y="1000" font-size="64" fill="#fff">SKETCH</text>
    <text x="800" y="1000" font-size="64" fill="#fff">FINAL</text>
    <text x="540" y="1130" font-size="66" fill="${RED}" textLength="900" lengthAdjust="spacingAndGlyphs">HAND DRAWN, NOT AI</text>
    <text x="540" y="1230" font-size="46" fill="#fff" textLength="760" lengthAdjust="spacingAndGlyphs">follow @xx_brootalkidz_xx for the drop xD</text>
  </g>
</svg>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  await page.locator("svg").screenshot({ path: path.join(__dirname, "brootal-goblin-sketch-to-final.png") });
  await browser.close();
  console.log("rendered promo/brootal-goblin-sketch-to-final.png");
})();
