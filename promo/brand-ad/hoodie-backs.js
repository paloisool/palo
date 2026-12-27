// Sticker-collage hoodie ad (1080 x 1920), same look as hoodies.js with REFS=1: the 4 Stay Brootal zip hoodies
// shown from the BACK in a 2x2, glowing on the banner checker, covered in the user's cut-out scene stickers.
// The hoodie cutouts and stickers are private, so the output stays in the private folder.
// run from repo root:
//   node promo/brand-ad/hoodie-backs.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/hoodie-backs-ad.png"] = process.argv.slice(2);
const LIME = "#9BFF2E", PINK = "#FF2FA0", CYAN = "#28F5FF";

// [sticker, x, y, width, rotation]
const REFS = [
  ["bat-heart", 20, 300, 170, -10], ["xoxo", 880, 330, 170, 8],
  ["kiss-skull", 455, 470, 170, -6], ["zebra-star", 930, 560, 140, 12],
  ["checker-heart-pink", 10, 640, 140, -8], ["girly", 20, 900, 220, -7],
  ["awesome", 475, 830, 130, 8], ["must-have-love", 860, 870, 200, 7],
  ["rawr", 410, 1150, 260, -5], ["leopard-heart", 0, 1230, 150, 9],
  ["glitter-glue", 840, 1250, 220, 6], ["online", 30, 1440, 200, -4],
  ["hottie", 800, 1440, 210, -6], ["skull-heart", 20, 1720, 150, -10],
  ["awesome-rainbow", 920, 1720, 140, 10], ["love-emo", 470, 1395, 130, 4],
];
const CUT = path.join(ROOT, "promo/source/private/myspace/cut");
const refSticker = ([n, x, y, w, r]) => {
  const b = fs.readFileSync(path.join(CUT, `${n}.png`));
  const h = Math.round(w * b.readUInt32BE(20) / b.readUInt32BE(16));
  return `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})" filter="url(#wglow)"><image href="data:image/png;base64,${b.toString("base64")}" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`;
};
// [color, x, y, width, rotation, glow]
const HOODIES = [
  ["green", 60, 330, 440, -5, "#3CCB4A"], ["red", 580, 330, 440, 5, "#FF2A45"],
  ["pink", 60, 860, 440, 4, PINK], ["blue", 580, 860, 440, -4, CYAN],
];
const img = (f, x, y, w, rot, glow, big) =>
  `<img src="${d(f)}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg);${big ? `filter:drop-shadow(0 0 ${big}px ${glow}) drop-shadow(0 0 ${big * 2.5}px ${glow})` : ""}">`;
const back = (c) => `promo/source/private/hoodies-your-cut/hoodie-${c}-back-transparent.png`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Metal+Mania&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")})}
.logo{position:absolute;left:110px;top:30px;width:860px;filter:drop-shadow(0 0 22px rgba(255,47,160,.85)) drop-shadow(0 0 50px rgba(157,0,255,.5))}
.stay{position:absolute;left:300px;top:1725px;width:480px;filter:drop-shadow(0 0 18px rgba(40,245,255,.7))}
.t{position:absolute;left:0;width:1080px;text-align:center;font-family:'Metal Mania';
  background:linear-gradient(#7fe9ff,#58b8ff 45%,#b56bff);-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-stroke:3px ${LIME};filter:drop-shadow(0 0 3px #000) drop-shadow(0 0 16px ${PINK})}
.sub{position:absolute;left:0;width:1080px;text-align:center;font-family:'Metal Mania';font-size:50px;color:#fff;
  text-shadow:0 0 4px #000,0 0 14px ${CYAN},0 0 30px ${CYAN}}
</style></head><body><div id="c">
${HOODIES.map(([c, x, y, w, r, g]) => img(back(c), x, y, w, r, g, 18)).join("")}
${HOODIES.map(([c, x, y, w, r]) => img(back(c), x, y, w, r, "transparent", 0)).join("")}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920" style="position:absolute;left:0;top:0"><defs>
<filter id="wglow" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feGaussianBlur in="d" stdDeviation="7" result="b"/><feFlood flood-color="#fff" flood-opacity=".6"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
${REFS.map(refSticker).join("")}</svg>
<img class="logo" src="${d("promo/source/private/gen/brootal-kids-clean.png")}">
<div class="t" style="top:1520px;font-size:92px">BROOTAL FROM THE BACK</div>
<div class="sub" style="top:1630px">4 colors ✦ $37.99 ✦ link in bio</div>
<img class="stay" src="${d("promo/source/private/gen/stay-brootal-clean.png")}">
<div class="sub" style="top:1866px;font-size:36px">@xx_brootalkidz_xx</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
