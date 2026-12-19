// Brand-style hoodie ad (1080 x 1920): the 4 zip hoodie colors glowing on the banner checker.
// The hoodie cutouts come from the supplier model photos, so they and the output stay in the private folder.
// run from repo root:
//   python3 promo/brand-ad/layers.py
//   node promo/brand-ad/hoodies.js [out.png] [title] [sub]
// ICONS=1 adds the scene stickers (pentagram, knuckles, hearts) on top; off by default.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/hoodies-ad.png", TITLE = "SCENE ZIP HOODIES", SUB = "4 colors ✦ link in bio"] = process.argv.slice(2);
const PINK = "#FF2FA0", LIME = "#39FF14", CYAN = "#28F5FF";
// [color, x, y, width, rotation, glow] back row first. Glows are drawn first, all hoodies on top,
// so a front hoodie's glow never washes over the ones behind it.
const HOODIES = [
  ["green", -40, 400, 520, -9, "#3CCB4A"], ["red", 600, 400, 520, 9, "#FF2A45"],
  ["pink", 120, 640, 520, -4, PINK], ["blue", 440, 640, 520, 4, CYAN],
];

const img = (f, x, y, w, rot, glow, big = 14) =>
  `<img src="${d(f)}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg);${big ? `filter:drop-shadow(0 0 ${big}px ${glow}) drop-shadow(0 0 ${big * 2.5}px ${glow})` : ""}">`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Metal+Mania&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")})}
.logo{position:absolute;left:70px;top:40px;width:940px;filter:drop-shadow(0 0 22px rgba(255,47,160,.85)) drop-shadow(0 0 50px rgba(157,0,255,.5))}
.stay{position:absolute;left:280px;top:1712px;width:520px;filter:drop-shadow(0 0 18px rgba(40,245,255,.7))}
.t{position:absolute;left:0;width:1080px;text-align:center;font-family:'Metal Mania';
  background:linear-gradient(#7fe9ff,#58b8ff 45%,#b56bff);-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-stroke:3px ${LIME};filter:drop-shadow(0 0 3px #000) drop-shadow(0 0 16px ${PINK})}
.sub{position:absolute;left:0;width:1080px;text-align:center;font-family:'Metal Mania';font-size:54px;color:#fff;
  text-shadow:0 0 4px #000,0 0 14px ${CYAN},0 0 30px ${CYAN}}
</style></head><body><div id="c">

${HOODIES.map(([c, x, y, w, r, g]) => img(`promo/source/private/hoodies-your-cut/hoodie-${c}-front-transparent.png`, x, y, w, r, g, 20)).join("")}
${HOODIES.map(([c, x, y, w, r]) => img(`promo/source/private/hoodies-your-cut/hoodie-${c}-front-transparent.png`, x, y, w, r, "transparent", 0)).join("")}
${process.env.ICONS ? `${img("designs/pentagram/pentagram-lime.png", 20, 330, 170, -12, LIME, 8)}
${img("designs/knuckles/knuckles-pink-solid.png", 850, 360, 200, 14, PINK, 8)}
${img("designs/hearts/heart-pink-checker.png", 920, 1180, 140, 12, PINK, 6)}
${img("designs/barbed/barbed-hearts-cyan.png", 0, 1310, 230, -8, CYAN, 6)}
${img("designs/hearts/heart-broken.png", 880, 1360, 150, 10, PINK, 6)}` : ""}
<img class="logo" src="${d("promo/source/private/gen/brootal-kids-clean.png")}">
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
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
