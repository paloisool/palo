// "what ur hoodie color says about u" ad (1080 x 1920). Background + title live in the untracked private folder.
// run from repo root: node promo/hoodies/render-says.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const PV = path.join(__dirname, "../source/private");
const data = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(f).toString("base64");
const size = f => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const title = path.join(PV, "myspace/title-chrome-caps.png");
const [tw, th] = size(title); const TW = 1000, TH = Math.round(TW * th / tw);

const img = (n, x, y, w, extra = "") => { const f = path.join(PV, "myspace", n + ".png"); const [iw, ih] = size(f); return `<image href="${data(f)}" x="${x}" y="${y}" width="${w}" height="${Math.round(w * ih / iw)}" filter="url(#neon)" ${extra}/>`; };
const RB = process.env.RAINBOW ? "-rainbow" : "";
const rows = [
  ["pink", "#ff2fa0", "PINK", ["u have 47 bracelets on rn", "& ur top 8 is all besties"]],
  ["blue", "#2ec8ff", "BLUE", ["u cry 2 breakdowns", "& call it ur personality"]],
  ["green", "#4cd964", "GREEN", ["u drink monster 4 breakfast", "& say rawr unironically"]],
  ["red", "#ff3030", "RED", ["u kicked someone out ur", "top 8 & ur not sorry"]],
];
const row = ([f, c, label, lines], i) => {
  const y = 430 + i * 300;
  return `<g filter="url(#glow)"><image href="${data(path.join(__dirname, `hoodie-${f}.png`))}" x="70" y="${y}" width="250" height="277"/></g>
  <g filter="url(#shadow)">
    <rect x="350" y="${y + 30}" width="670" height="220" rx="14" fill="#0b0b12" stroke="${c}" stroke-width="6"/>
    ${false ? `<text x="380" y="${y + 100}" font-family="'Rubik Wet Paint'" font-size="62" fill="#ff2fd0" filter="url(#neon)">${label}</text>`
      : img(`label-${f}`, 378, y + 46, { pink: 150, blue: 150, green: 210, red: 122 }[f])}
    <text x="380" y="${y + 160}" font-family="Arimo" font-weight="700" font-size="34" fill="#fff">${lines[0]}</text>
    <text x="380" y="${y + 205}" font-family="Arimo" font-weight="700" font-size="34" fill="#fff">${lines[1]}</text>
  </g>`;
};

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    <filter id="glow" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feGaussianBlur in="d" stdDeviation="7" result="b"/><feFlood flood-color="#fff" flood-opacity=".6"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="neon" x="-10%" y="-40%" width="120%" height="180%"><feMorphology in="SourceAlpha" operator="dilate" radius="2" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feGaussianBlur in="SourceGraphic" stdDeviation="6" result="g1"/><feGaussianBlur in="SourceGraphic" stdDeviation="16" result="g2"/><feMerge><feMergeNode in="g2"/><feMergeNode in="g1"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="outline" x="-5%" y="-10%" width="110%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="3" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="shadow"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000" flood-opacity=".7"/></filter>
  </defs>
  <image href="${data(path.join(PV, "collage/bg-stars.jpg"), "jpeg")}" x="0" y="0" width="1080" height="1920"/>
  <rect width="1080" height="1920" fill="#000" opacity=".35"/>
  <image href="${data(path.join(PV, "collage/checker.png"))}" x="0" y="0" width="1080" height="70" preserveAspectRatio="xMidYMid slice"/>
  <image href="${data(title)}" x="40" y="130" width="${TW}" height="${TH}" filter="url(#glow)"/>
  ${img("line-head" + RB, 60, 175 + TH, 960)}
  ${rows.map(row).join("")}
  <g filter="url(#shadow)"><rect x="110" y="1650" width="860" height="110" rx="14" fill="#0b0b12" stroke="#fff" stroke-width="5"/>
    ${img("line-comment" + RB, 150, 1672, 780)}</g>
  <text x="540" y="1830" font-family="Arimo" font-weight="700" font-size="40" fill="#fff" text-anchor="middle" stroke="#000" stroke-width="6" paint-order="stroke">coming soon · follow @xx_brootalkidz_xx</text>
</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:wght@700&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.locator("svg").screenshot({ path: path.join(PV, `collage/brootal-hoodies-color-says${RB}.png`) });
  await b.close();
  console.log("rendered");
})();
