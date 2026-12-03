// builds the Brootal Kids wolf print file: hand-drawn wolf + glossy drippy "BROOTAL KIDS" lettering (built in code, no AI)
// run from the repo root after promo/wolf/cutout.py:  node promo/wolf/render.js   (needs playwright)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const art = "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "brootal-wolf-art.png")).toString("base64");
const W = 4000, H = 5900, AW = 3562, AH = 4673;
const YEL = "#fff35c", YEL_D = "#e8c800";

let seed = 3;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// drips hanging under the word (drawn as rounded slime drops)
let drips = "";
for (let x = 360; x < 3660; x += 60 + rnd() * 80) {
  const len = 90 + rnd() * rnd() * 700, w = 50 + rnd() * 60, y0 = 4990;
  drips += `<path d="M${x - w / 2},${y0} C${x - w / 2},${y0 + len * 0.55} ${x - w * 0.5},${y0 + len} ${x},${y0 + len + w * 0.35} C${x + w * 0.5},${y0 + len} ${x + w / 2},${y0 + len * 0.55} ${x + w / 2},${y0} Z"/>`;
}
const word = (extra) => `<text x="${W / 2}" y="5060" font-family="'Luckiest Guy'" font-size="900" text-anchor="middle" textLength="3560" lengthAdjust="spacingAndGlyphs" ${extra}>BROOTAL KIDS</text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <linearGradient id="goo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${YEL}"/><stop offset=".7" stop-color="${YEL}"/><stop offset="1" stop-color="${YEL_D}"/></linearGradient>
    <mask id="shine"><rect width="${W}" height="${H}" fill="#000"/>${word('fill="#fff" transform="translate(-30 -40)"')}</mask>
  </defs>
  <image href="${art}" x="${(W - AW) / 2}" y="0" width="${AW}" height="${AH}"/>
  <clipPath id="wordclip">${word("")}</clipPath>
  <!-- black outline layer: word + drips -->
  <g fill="#000" stroke="#000" stroke-width="110" stroke-linejoin="round">${word("")}${drips}</g>
  <g fill="url(#goo)">${drips}</g>
  <!-- letters: yellow body, darker lower-right edge, white glossy top-left edge -->
  <g clip-path="url(#wordclip)">
    <rect x="0" y="0" width="${W}" height="${H}" fill="${YEL_D}"/>
    ${word('fill="url(#goo)" transform="translate(-14 -20)"')}
  </g>
  <g clip-path="url(#wordclip)" opacity=".9">
    <rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>
    ${word('fill="url(#goo)" transform="translate(16 22)"')}
    ${word(`fill="${YEL_D}" opacity="0" `)}
  </g>
  <g fill="#fff" opacity=".75">${drips.replace(/<path d="M([\d.]+),([\d.]+)[^"]*"\/>/g, (m, x, y) => `<rect x="${(+x + 12).toFixed(0)}" y="${(+y + 130).toFixed(0)}" width="12" height="60" rx="6"/>`)}</g>
</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H } });
  await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Luckiest+Guy&display=swap"><style>html,body{margin:0;background:transparent}</style></head><body>${svg}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  await p.locator("svg").screenshot({ path: path.join(__dirname, "brootal-wolf-print.png"), omitBackground: true });
  await b.close();
  console.log("rendered promo/wolf/brootal-wolf-print.png");
})();
