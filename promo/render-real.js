// slideshow from real sample photos (1080 x 1920 each). Photos stay in the untracked private folder.
// run from repo root: node promo/render-real.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const P = path.join(__dirname, "source/private/real");
const d = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(f).toString("base64");
const RED = "#e00000";
const lettering = (y, s = 1) => `<g filter="url(#ink)"><image href="${d(path.join(__dirname, "source/lettering-brootal@3x.png"))}" x="${540 - 410 * s}" y="${y}" width="${400 * s}" height="${222 * s}"/>
  <image href="${d(path.join(__dirname, "source/lettering-goblin@3x.png"))}" x="${550}" y="${y}" width="${345 * s}" height="${228 * s}"/></g>`;
const cap = (t, y, size = 64) => `<text x="540" y="${y}" font-family="'Rubik Wet Paint'" font-size="${size}" fill="#fff" text-anchor="middle" stroke="#000" stroke-width="12" paint-order="stroke">${t}</text>`;
const photo = (f, crop = "xMidYMid slice") => `<image href="${d(path.join(P, f), "jpeg")}" x="0" y="0" width="1080" height="1920" preserveAspectRatio="${crop}"/>
  <rect width="1080" height="420" fill="url(#top)"/><rect y="1500" width="1080" height="420" fill="url(#bot)"/>`;
const stamp = (y, t = "DROPPING SOON") => `<g transform="rotate(-4 540 ${y})"><rect x="190" y="${y - 60}" width="700" height="120" rx="14" fill="#000" stroke="${RED}" stroke-width="8"/>
  <text x="540" y="${y + 35}" font-family="'Rubik Wet Paint'" font-size="92" fill="${RED}" text-anchor="middle" textLength="620" lengthAdjust="spacingAndGlyphs">${t}</text></g>`;
const slides = {
  "1-cover": `${photo("mirror.jpg")}${lettering(70)}${cap("its finally real 👹", 1500, 70)}${stamp(1640)}`,
  "2-print": `${photo("print.jpg")}${cap("the print is so clean", 200, 72)}${cap("look at the detail 😭", 1700, 64)}`,
  "3-closeup": `${photo("closeup.jpg")}${cap("eyeball? check.", 200, 72)}${cap("skull? check.", 1700, 72)}`,
  "4-fit": `${photo("raiders.jpg")}${cap("fits w/ everything", 200, 72)}${cap("even a snapback xD", 1700, 64)}`,
  "5-end": `${photo("la.jpg")}${lettering(100)}${stamp(1560, "COMING SOON")}${cap("follow @xx_brootalkidz_xx", 1740, 58)}`,
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, body] of Object.entries(slides)) {
    await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><defs>
      <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
      <linearGradient id="bot" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".8"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
      <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dx="5" dy="6" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>${body}</svg></body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    await p.locator("svg").screenshot({ path: path.join(P, `slide-${n}.png`) });
  }
  await b.close();
  console.log("rendered");
})();
