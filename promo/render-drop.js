// 4-slide drop promo from real flat-lay photos (1080 x 1920). Photos stay in the untracked private folder.
// run from repo root: node promo/render-drop.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const P = path.join(__dirname, "source/private/real");
const PV = path.join(__dirname, "source/private");
const d = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(f).toString("base64");
const RED = "#e00000", BLUE = "#2ec8ff";
const t = (s, y, size = 72, fill = "#fff") => `<text x="540" y="${y}" font-family="'Rubik Wet Paint'" font-size="${size}" fill="${fill}" text-anchor="middle" stroke="#000" stroke-width="12" paint-order="stroke">${s}</text>`;
const bg = `<image href="${d(path.join(PV, "collage/bg-stars.jpg"), "jpeg")}" x="0" y="0" width="1080" height="1920"/><rect width="1080" height="1920" fill="#000" opacity=".5"/>
  <image href="${d(path.join(PV, "collage/checker.png"))}" x="0" y="0" width="1080" height="60" preserveAspectRatio="xMidYMid slice"/>
  <image href="${d(path.join(PV, "collage/checker.png"))}" x="0" y="1860" width="1080" height="60" preserveAspectRatio="xMidYMid slice"/>`;
const card = (f, x, y, w, h, rot = 0) => `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})" filter="url(#glow)"><rect x="${x - 14}" y="${y - 14}" width="${w + 28}" height="${h + 28}" fill="#fff"/>
  <image href="${d(path.join(P, f), "jpeg")}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/></g>`;
const stamp = (y, s, c = RED) => `<g transform="rotate(-4 540 ${y})"><rect x="150" y="${y - 65}" width="780" height="130" rx="14" fill="#000" stroke="${c}" stroke-width="8"/>
  <text x="540" y="${y + 35}" font-family="'Rubik Wet Paint'" font-size="96" fill="${c}" text-anchor="middle" textLength="690" lengthAdjust="spacingAndGlyphs">${s}</text></g>`;
const goblinTitle = `<g filter="url(#ink)"><image href="${d(path.join(__dirname, "source/lettering-brootal@3x.png"))}" x="130" y="120" width="400" height="222"/><image href="${d(path.join(__dirname, "source/lettering-goblin@3x.png"))}" x="550" y="120" width="345" height="228"/></g>`;
const wolfTitle = `<g filter="url(#ink)"><image href="${d(path.join(__dirname, "wolf/lettering-brootal@3x.png"))}" x="140" y="120" width="420" height="226"/><image href="${d(path.join(__dirname, "wolf/lettering-wolf@3x.png"))}" x="590" y="120" width="300" height="221"/></g>`;
const slides = {
  "1-cover": `${bg}${t("BROOTAL KIDZ", 210, 120)}${t("2 tees. 1 drop.", 320, 70, BLUE)}${card("duo.jpg", 70, 420, 940, 1010, -2)}${stamp(1620, "DROPPING SOON")}${t("swipe →", 1790, 56)}`,
  "2-goblin": `${bg}${goblinTitle}${card("goblin-flat.jpg", 110, 420, 860, 1120, 2)}${t("purple tee · green goblin", 1700, 56)}`,
  "3-wolf": `${bg}${wolfTitle}${card("wolf-flat.jpg", 110, 420, 860, 1120, -2)}${t("light blue tee · neon wolf", 1700, 56)}`,
  "4-pick": `${bg}${t("which one r u copping?", 230, 80)}
    ${card("goblin-flat.jpg", 60, 360, 450, 600, -4)}${card("wolf-flat.jpg", 570, 380, 450, 600, 4)}
    ${t("👹 GOBLIN", 1050, 66, "#39ff14")}${t("🐺 WOLF", 1050, 66, BLUE).replace('x="540"', 'x="795"').replace('x="540"', 'x="795"')}
    ${t("comment ur pick", 1260, 80)}${stamp(1480, "COMING SOON")}${t("follow @xx_brootalkidz_xx", 1680, 56)}`,
};
slides["4-pick"] = slides["4-pick"].replace(t("👹 GOBLIN", 1050, 66, "#39ff14"), t("👹 GOBLIN", 1050, 66, "#39ff14").replace('x="540"', 'x="285"'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [n, body] of Object.entries(slides)) {
    await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><defs>
      <filter id="glow" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000" flood-opacity=".8"/></filter>
      <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dx="5" dy="6" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>${body}</svg></body></html>`);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.locator("svg").screenshot({ path: path.join(P, `drop-${n}.png`) });
  }
  await b.close(); console.log("rendered");
})();
