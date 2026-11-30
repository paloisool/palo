// "tour flyer" ad for the Brootal Goblin (1080 x 1920)
// run from the repo root:  node promo/render-tour.js   (needs playwright)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const RED = "#d10000", INK = "#151515", PAPER = "#efe6d2";
const img = f => "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "..", f)).toString("base64");
let seed = 21;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// dark wall with scraps of old flyers
let wall = `<rect width="1080" height="1920" fill="#1b1714"/>`;
for (let i = 0; i < 26; i++) {
  const x = rnd() * 1080 - 100, y = rnd() * 1920 - 100, w = 160 + rnd() * 260, h = 120 + rnd() * 300, r = rnd() * 40 - 20;
  const c = ["#3a2f27", "#2c2a33", "#402020", "#34302a"][i % 4];
  wall += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" transform="rotate(${r} ${x + w / 2} ${y + h / 2})" opacity=".9"/>`;
}
// paper grain + xerox specks
let specks = "";
for (let i = 0; i < 900; i++) specks += `<circle cx="${(rnd() * 900).toFixed(0)}" cy="${(rnd() * 1500).toFixed(0)}" r="${(0.6 + rnd() * rnd() * 3).toFixed(1)}" fill="${INK}" opacity="${(0.15 + rnd() * 0.5).toFixed(2)}"/>`;
const star = (cx, cy, R) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; d += `${i ? "L" : "M"}${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)} `; } return d + "Z"; };

const lineup = [
  ["THE WOMEN'S TEE", 58], ["THE MEN'S TEE", 58],
  ["EYEBALL (ACOUSTIC SET)", 38], ["THE SKULL", 38], ["TENTACLES", 38],
];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    <filter id="shadow"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000" flood-opacity=".75"/></filter>
    <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
    <clipPath id="paper"><path d="M0,10 L60,0 L180,8 L330,0 L470,9 L620,1 L780,8 L900,0 L900,1490 L760,1500 L600,1492 L430,1500 L260,1491 L120,1500 L0,1494 Z"/></clipPath>
  </defs>
  ${wall}
  <g transform="translate(90 200) rotate(-2.5 450 750)" filter="url(#shadow)">
    <g clip-path="url(#paper)">
      <rect width="900" height="1500" fill="${PAPER}"/>
      <rect x="0" y="0" width="900" height="150" fill="${INK}"/>
      <text x="450" y="70" font-family="Anton" font-size="44" fill="${PAPER}" text-anchor="middle" letter-spacing="6">BROOTAL KIDZ PRESENTS</text>
      <text x="450" y="125" font-family="Anton" font-size="36" fill="${RED}" text-anchor="middle" letter-spacing="10">THE 2026 DROP TOUR</text>
      <image href="${img("promo/source/lettering-brootal@3x.png")}" x="60" y="160" width="420" height="233"/>
      <image href="${img("promo/source/lettering-goblin@3x.png")}" x="470" y="160" width="361" height="239"/>
      <image href="${img("logo/source/brootal-goblin-no-text.png")}" x="235" y="395" width="430" height="582"/>
      <text x="450" y="1025" font-family="Anton" font-size="34" fill="${RED}" text-anchor="middle" letter-spacing="8">WITH SPECIAL GUESTS</text>
      ${lineup.map(([t, s], i) => `<text x="450" y="${1095 + (i < 2 ? i * 64 : 126 + (i - 2) * 48)}" font-family="Anton" font-size="${s}" fill="${INK}" text-anchor="middle" letter-spacing="2">${t}</text>`).join("")}
      <rect x="0" y="1360" width="900" height="140" fill="${RED}"/>
      <text x="450" y="1428" font-family="Anton" font-size="62" fill="${PAPER}" text-anchor="middle" letter-spacing="4">DROPPING SOON</text>
      <text x="450" y="1475" font-family="Anton" font-size="30" fill="${INK}" text-anchor="middle" letter-spacing="2">ALL AGES  //  TIX: FOLLOW @XX_BROOTALKIDZ_XX</text>
      <path d="${star(110, 1045, 30)}" fill="${RED}"/><path d="${star(790, 1045, 30)}" fill="${RED}"/>
      <g>${specks}</g>
      <rect width="900" height="1500" fill="#000" opacity=".06" filter="url(#rough)"/>
    </g>
    <g fill="#bbb" stroke="#666" stroke-width="2"><rect x="70" y="18" width="34" height="8"/><rect x="796" y="18" width="34" height="8"/><rect x="70" y="1468" width="34" height="8"/><rect x="796" y="1468" width="34" height="8"/></g>
  </g>
</svg>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.locator("svg").screenshot({ path: path.join(__dirname, "brootal-goblin-tour-flyer.png") });
  await browser.close();
  console.log("rendered promo/brootal-goblin-tour-flyer.png");
})();
