// builds the Brootal Kids wolf print file: hand-drawn wolf + "BROOTAL KIDS" drippy lettering (no AI)
// run from the repo root after promo/wolf/cutout.py:  node promo/wolf/render.js   (needs playwright)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const art = "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "brootal-wolf-art.png")).toString("base64");
const W = 4000, H = 5700, AW = 3562, AH = 4673;
const YEL = "#fff200";
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <image href="${art}" x="${(W - AW) / 2}" y="0" width="${AW}" height="${AH}"/>
  <g font-family="'Rubik Wet Paint'" text-anchor="middle">
    <text x="${W / 2}" y="5280" font-size="860" textLength="3500" lengthAdjust="spacingAndGlyphs" fill="#000" stroke="#000" stroke-width="120" stroke-linejoin="round">BROOTAL KIDS</text>
    <text x="${W / 2}" y="5280" font-size="860" textLength="3500" lengthAdjust="spacingAndGlyphs" fill="${YEL}">BROOTAL KIDS</text>
  </g>
</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:transparent}</style></head><body>${svg}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  await p.locator("svg").screenshot({ path: path.join(__dirname, "brootal-wolf-print.png"), omitBackground: true });
  await b.close();
  console.log("rendered promo/wolf/brootal-wolf-print.png");
})();
