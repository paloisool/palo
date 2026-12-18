// TikTok / reels ad (1080 x 1920) from a real photo of the tees.
// Photos stay in the untracked private folder, and so do the outputs.
// run from repo root: node promo/render-wolf-ad.js [photo.jpg] [out.png] [caption] [title] [tag1] [tag2]
// e.g. node promo/render-wolf-ad.js both-tees-myspace.jpg both-tees-ad.png "the whole fit xD" "GOBLIN + WOLF TEES" "2 NEW TEES" "OUT NOW"
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..");
const P = path.join(__dirname, "source/private/real");
const d = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(path.join(ROOT, f)).toString("base64");

const [PHOTO = "wolf-tee-hats.jpg", OUT = "wolf-tee-ad.png", CAPTION = "my new fave fit xD", TITLE = "BROOTAL WOLF TEE", TAG1 = "WOLF TEE", TAG2 = "OUT NOW"] = process.argv.slice(2);
const PINK = "#FF2FA0", LIME = "#39FF14", CYAN = "#28F5FF", PURPLE = "#9D00FF";
const checker = (y, h = 36) => {
  let s = "";
  for (let r = 0; r < h / 18; r++) for (let c = 0; c < 60; c++) if ((r + c) % 2 === 0) s += `<rect x="${c * 18}" y="${y + r * 18}" width="18" height="18" fill="#fff"/>`;
  return `<rect x="0" y="${y}" width="1080" height="${h}" fill="#000"/>${s}`;
};
const sparkle = (x, y, s, c = "#fff") => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -20 L4 -4 L20 0 L4 4 L0 20 L-4 4 L-20 0 L-4 -4 Z" fill="${c}" filter="url(#glow)"/>`;

const svg = `
<rect width="1080" height="1920" fill="#050505"/>
${checker(0)}
<text x="540" y="108" font-family="'Press Start 2P'" font-size="38" fill="${LIME}" text-anchor="middle" filter="url(#glow)">NEW DROP</text>
<image href="${d("tags/brootal-kids-neon-text.png")}" x="150" y="118" width="780" height="274"/>

<!-- photo, myspace style frame -->
<g transform="rotate(-1.5 540 980)">
  <rect x="78" y="390" width="924" height="1170" fill="#fff"/>
  <image href="${d("promo/source/private/real/" + PHOTO, "jpeg")}" x="96" y="408" width="888" height="1080" preserveAspectRatio="xMidYMax slice" style="filter:saturate(1.12) contrast(1.05)"/>
  <text x="540" y="1535" font-family="'VT323'" font-size="44" fill="#111" text-anchor="middle">${CAPTION} ♥</text>
</g>

<!-- badge sticker -->
<g transform="rotate(10 930 470)"><image href="${d("logo/v2/brootal-kids-logo-badge.png")}" x="790" y="330" width="280" height="280"/></g>

<!-- price tag -->
<g transform="rotate(-8 170 1300)">
  <rect x="40" y="1240" width="270" height="110" rx="10" fill="${PINK}" stroke="#000" stroke-width="6"/>
  <text x="175" y="1290" font-family="'Press Start 2P'" font-size="22" fill="#fff" text-anchor="middle">${TAG1}</text>
  <text x="175" y="1330" font-family="'Press Start 2P'" font-size="22" fill="#000" text-anchor="middle">${TAG2}</text>
</g>

<text x="540" y="1645" font-family="'Press Start 2P'" font-size="${TITLE.length > 16 ? 34 : 40}" fill="${CYAN}" text-anchor="middle" filter="url(#glow)">${TITLE}</text>
<text x="540" y="1712" font-family="'VT323'" font-size="58" fill="#fff" text-anchor="middle">link in bio ★ @xx_brootalkidz_xx</text>
<image href="${d("tags/stay-brootal-neon-text.png")}" x="330" y="1722" width="420" height="139"/>
${checker(1884)}
${sparkle(70, 200, 1.4, PINK)}${sparkle(1010, 210, 1.1, CYAN)}${sparkle(980, 1630, 1.3, LIME)}${sparkle(90, 1700, 1.2, PURPLE)}${sparkle(60, 520, 0.8)}${sparkle(1030, 1380, 0.9)}
`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><defs>
    <filter id="glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>${svg}</svg></body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.locator("svg").screenshot({ path: path.join(P, OUT) });
  await b.close();
  console.log("rendered", path.join(P, OUT));
})();
