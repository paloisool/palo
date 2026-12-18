// Brand-style ad (1080 x 1920), matching the shop banner + logo: grungy checker,
// neon glows, checker/pink photo frame like the badge, scene icons scattered around.
// run from repo root:
//   python3 promo/brand-ad/layers.py
//   node promo/brand-ad/render.js [photo in promo/source/private/real] [out.png] [title] [sub]
// Photos and outputs stay in the untracked private folder.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const PRIV = path.join(ROOT, "promo/source/private");
const d = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [PHOTO = "both-tees-myspace.jpg", OUT = "both-tees-brand-ad.png", TITLE = "GOBLIN + WOLF TEES", SUB = "out now ✦ link in bio"] = process.argv.slice(2);
const PINK = "#FF2FA0", LIME = "#39FF14", CYAN = "#28F5FF";

// photo frame: 860 x 1147 photo (3:4) with a checker border and pink line, like the badge logo
const FX = 110, FY = 420, FW = 860, FH = 1050, B = 26;
const icon = (f, x, y, w, rot, glow) =>
  `<img src="${d(f)}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg);filter:drop-shadow(0 0 14px ${glow}) drop-shadow(0 0 4px ${glow})">`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Metal+Mania&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")})}
.frame{position:absolute;left:${FX - B}px;top:${FY - B}px;width:${FW + 2 * B}px;height:${FH + 2 * B}px;transform:rotate(-2deg);
  background:repeating-conic-gradient(#fff 0 25%,#000 0 50%) 0 0/${B}px ${B}px;
  box-shadow:0 0 0 6px #000,0 0 40px 8px ${PINK},0 0 90px 10px rgba(255,47,160,.45)}
.frame .ph{position:absolute;left:${B}px;top:${B}px;width:${FW}px;height:${FH}px;object-fit:cover;object-position:50% 85%;outline:7px solid ${PINK};outline-offset:-3px}
.logo{position:absolute;left:70px;top:40px;width:940px;filter:drop-shadow(0 0 22px rgba(255,47,160,.85)) drop-shadow(0 0 50px rgba(157,0,255,.5))}
.stay{position:absolute;left:280px;top:1712px;width:520px;filter:drop-shadow(0 0 18px rgba(40,245,255,.7))}
.t{position:absolute;left:0;width:1080px;text-align:center;font-family:'Metal Mania';
  background:linear-gradient(#7fe9ff,#58b8ff 45%,#b56bff);-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-stroke:3px ${LIME};filter:drop-shadow(0 0 3px #000) drop-shadow(0 0 16px ${PINK})}
.sub{position:absolute;left:0;width:1080px;text-align:center;font-family:'Metal Mania';font-size:54px;color:#fff;
  text-shadow:0 0 4px #000,0 0 14px ${CYAN},0 0 30px ${CYAN}}
</style></head><body><div id="c">
<div class="frame"><img class="ph" src="${d("promo/source/private/real/" + PHOTO, "jpeg")}"></div>
${icon("designs/pentagram/pentagram-lime.png", 14, 330, 150, -12, LIME)}
${icon("designs/knuckles/knuckles-pink-solid.png", 870, 1430, 170, 14, PINK)}
${icon("designs/barbed/barbed-hearts-cyan.png", 6, 1390, 190, -10, CYAN)}
<img class="logo" src="${d("promo/source/private/gen/brootal-kids-clean.png")}">
${icon("logo/v2/brootal-kids-logo-badge.png", 800, 300, 260, 12, PINK)}
${icon("designs/hearts/heart-pink-checker.png", 30, 1180, 130, -14, PINK)}
${icon("designs/hearts/heart-broken.png", 935, 1060, 120, 12, PINK)}
<div class="t" style="top:1530px;font-size:96px">${TITLE}</div>
<div class="sub" style="top:1640px">${SUB}</div>
<img class="stay" src="${d("promo/source/private/gen/stay-brootal-clean.png")}">
<div class="sub" style="top:1862px;font-size:38px">@xx_brootalkidz_xx</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.locator("#c").screenshot({ path: path.join(PRIV, "real", OUT) });
  await b.close();
  console.log("rendered", path.join(PRIV, "real", OUT));
})();
