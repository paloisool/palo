// Brootal Kids neck labels + hang tags, print-ready at 300 dpi.
// run from repo root: node tags/render.js   (needs playwright)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const OUT = __dirname;
const d = f => "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "..", f)).toString("base64");
const RED = "#e00000", LIME = "#39ff14", PINK = "#ff2fa0", BLACK = "#0a0a0a";
const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
const PFP = d("logo/brootal-kids-pfp.png");

// ---- neck label: 3" x 2.5" (900 x 750 px). transparent, one ink color, printed inside the back collar
const neck = (size, ink) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 750" width="900" height="750">
  <g fill="${ink}" font-family="'Rubik Wet Paint'" text-anchor="middle">
    <text x="450" y="200" font-size="170" textLength="820" lengthAdjust="spacingAndGlyphs">BROOTAL</text>
    <text x="450" y="370" font-size="170" textLength="560" lengthAdjust="spacingAndGlyphs">KIDS</text>
  </g>
  <rect x="330" y="420" width="240" height="140" rx="20" fill="none" stroke="${ink}" stroke-width="10"/>
  <text x="450" y="525" font-family="Arimo" font-weight="700" font-size="${size.length > 2 ? 90 : 104}" fill="${ink}" text-anchor="middle">${size}</text>
  <g font-family="Arimo" font-weight="700" font-size="40" fill="${ink}" text-anchor="middle">
    <text x="450" y="630">100% COTTON · WASH COLD INSIDE OUT</text>
    <text x="450" y="690">rawr means thx 4 the support xD</text>
  </g>
</svg>`;

// ---- hang tags: 2" x 3.5" (600 x 1050 px), hole at top
const hole = `<circle cx="300" cy="95" r="28" fill="#fff" stroke="#888" stroke-width="3"/>`;
const checker = y => Array.from({ length: 20 }, (_, i) => `<rect x="${i * 30}" y="${y + (i % 2) * 30}" width="30" height="30" fill="#fff"/>`).join("") + `<rect x="0" y="${y}" width="600" height="60" fill="none" stroke="#fff" stroke-width="3"/>`;
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let splat = ""; for (let i = 0; i < 90; i++) splat += `<circle cx="${(rnd() * 600).toFixed(0)}" cy="${(rnd() * 1050).toFixed(0)}" r="${(2 + rnd() * rnd() * 12).toFixed(1)}" fill="${[RED, PINK, LIME][i % 3]}" opacity=".55"/>`;
const tags = {
  "hangtag-goblin-front": `<rect width="600" height="1050" rx="30" fill="${BLACK}"/>${splat}${checker(160)}
    <image href="${PFP}" x="80" y="260" width="440" height="440"/>
    <g font-family="'Rubik Wet Paint'" text-anchor="middle" stroke="#000" stroke-width="10" paint-order="stroke">
      <text x="300" y="800" font-size="104" fill="${RED}" textLength="520" lengthAdjust="spacingAndGlyphs">BROOTAL</text>
      <text x="300" y="905" font-size="104" fill="${RED}" textLength="330" lengthAdjust="spacingAndGlyphs">KIDS</text></g>
    <text x="300" y="985" font-family="Arimo" font-weight="700" font-size="30" fill="#fff" text-anchor="middle" letter-spacing="3">EST. 2026</text>${hole}`,
  "hangtag-goblin-back": `<rect width="600" height="1050" rx="30" fill="${BLACK}"/>${checker(160)}
    <g font-family="'Rubik Wet Paint'" text-anchor="middle"><text x="300" y="330" font-size="64" fill="${LIME}">thx 4 the add!!</text></g>
    <g font-family="Arimo" font-size="34" fill="#fff" text-anchor="middle">
      <text x="300" y="420">ur now part of the</text><text x="300" y="465">brootal kidz top 8 &lt;3</text>
      <text x="300" y="560">original art. no reprints.</text><text x="300" y="605">made 4 emo + scene kids.</text>
    </g>
    <rect x="70" y="660" width="460" height="2" fill="#555"/>
    <g font-family="Arimo" font-weight="700" font-size="26" fill="#bbb" text-anchor="middle">
      <text x="300" y="720">CARE: wash cold, inside out</text><text x="300" y="760">hang dry · no bleach · don't iron print</text></g>
    <text x="300" y="880" font-family="'Rubik Wet Paint'" font-size="44" fill="${PINK}" text-anchor="middle">@xx_brootalkidz_xx</text>
    <text x="300" y="960" font-family="Arimo" font-weight="700" font-size="30" fill="#fff" text-anchor="middle">rawr xD</text>${hole}`,
  "hangtag-scene-front": `<rect width="600" height="1050" rx="30" fill="${PINK}"/>
    ${Array.from({ length: 35 }, (_, i) => `<rect x="${(i % 5) * 120 + (Math.floor(i / 5) % 2) * 60}" y="${Math.floor(i / 5) * 150 + 40}" width="60" height="60" fill="#000" opacity=".12"/>`).join("")}
    <rect x="40" y="170" width="520" height="840" rx="20" fill="${BLACK}"/>
    <g font-family="'Rubik Wet Paint'" text-anchor="middle" stroke="#000" stroke-width="10" paint-order="stroke">
      <text x="300" y="330" font-size="112" fill="${LIME}" textLength="460" lengthAdjust="spacingAndGlyphs">BROOTAL</text>
      <text x="300" y="450" font-size="112" fill="${PINK}" textLength="300" lengthAdjust="spacingAndGlyphs">KIDS</text></g>
    <image href="${PFP}" x="140" y="500" width="320" height="320"/>
    <text x="300" y="900" font-family="Arimo" font-weight="700" font-size="34" fill="#fff" text-anchor="middle">~*scene never died*~</text>
    <text x="300" y="960" font-family="Arimo" font-size="26" fill="#bbb" text-anchor="middle" letter-spacing="3">EST. 2026</text>${hole}`,
  "hangtag-scene-back": `<rect width="600" height="1050" rx="30" fill="#fff"/>${checker(160).replace(/#fff/g, "#000")}
    <g font-family="'Rubik Wet Paint'" text-anchor="middle"><text x="300" y="330" font-size="60" fill="${PINK}">ur shirt is brootal</text></g>
    <g font-family="Arimo" font-size="34" fill="#111" text-anchor="middle">
      <text x="300" y="420">supporting a small brand</text><text x="300" y="465">means everything 2 us &lt;3</text>
      <text x="300" y="560">tag us in ur fit pics!!</text></g>
    <rect x="70" y="620" width="460" height="2" fill="#ccc"/>
    <g font-family="Arimo" font-weight="700" font-size="26" fill="#555" text-anchor="middle">
      <text x="300" y="680">100% COTTON</text><text x="300" y="720">wash cold, inside out · hang dry</text><text x="300" y="760">no bleach · don't iron the print</text></g>
    <text x="300" y="870" font-family="'Rubik Wet Paint'" font-size="44" fill="${BLACK}" text-anchor="middle">@xx_brootalkidz_xx</text>
    <text x="300" y="950" font-family="Arimo" font-weight="700" font-size="30" fill="${PINK}" text-anchor="middle">rawr means i love u xD</text>${hole}`,
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 1050 } });
  const shot = async (svg, file, transparent) => {
    await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:transparent}</style></head><body>${svg}</body></html>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    await p.locator("svg").screenshot({ path: path.join(OUT, file), omitBackground: transparent });
  };
  fs.mkdirSync(path.join(OUT, "neck-labels"), { recursive: true });
  for (const s of SIZES) {
    await shot(neck(s, "#ffffff"), `neck-labels/neck-${s}-white.png`, true);
    await shot(neck(s, BLACK), `neck-labels/neck-${s}-black.png`, true);
  }
  for (const [n, body] of Object.entries(tags)) await shot(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 1050" width="600" height="1050">${body}</svg>`, `${n}.png`, true);
  await b.close();
  console.log("rendered");
})();
