// Sticker-collage hoodie ad (1080 x 1920) in the hoodies.js REFS=1 look: the 4 zip hoodies glowing on the banner
// checker, buried in the user's second batch of scene stickers (cut from their sticker sheets by
// promo/source/private/stickers2/cut.py). Hoodie cutouts and stickers are private, so the output stays private.
// run from repo root:
//   node promo/brand-ad/hoodie-stickers.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/hoodie-stickers-ad.png"] = process.argv.slice(2);
const LIME = "#9BFF2E", PINK = "#FF2FA0", CYAN = "#28F5FF";

// [sticker, x, y, width, rotation]
const REFS = [
  ["rawr", 0, 0, 0, 0], // placeholder removed below
  ["kitty-emo", 10, 330, 190, -8], ["you-suck", 440, 300, 170, 6], ["monster-rainbow", 900, 300, 150, 10],
  ["star-face", 230, 360, 130, -10], ["gir-pixel", 720, 360, 150, 8],
  ["crown", 470, 520, 150, -6], ["checker-heart2", 0, 640, 140, -12], ["skull-bat", 920, 600, 150, 8],
  ["bleed-sparkles", 330, 780, 260, -7], ["rainbow-cat-big", 20, 860, 150, 6], ["cherry-frog", 930, 860, 130, -8],
  ["kitty-swirl", 640, 800, 170, 9], ["voodoo-bear", 0, 1080, 160, -6], ["zombie-btn", 430, 1010, 200, 5],
  ["pink-cat", 900, 1060, 160, 10], ["angel", 260, 1150, 200, -5], ["dino", 700, 1120, 150, 7],
  ["stitched-heart", 0, 1300, 150, 8], ["childish", 400, 1290, 270, -4], ["awesome2", 920, 1280, 140, -10],
  ["morgue", 760, 1380, 160, 6], ["shutter-shades", 160, 1415, 190, -8],
  ["kitty-zombie", 10, 1690, 170, -10], ["gir-c", 900, 1700, 170, 8], ["xoxo2", 50, 1860, 150, -4], ["hello", 880, 1865, 160, 5],
].slice(1);
// SPICY=1 swaps some of these for the cuss stickers from the first batch (myspace/cut).
const SPICY = {
  "you-suck": ["boo-you-whore", 440, 300, 170, 6], "bleed-sparkles": ["girly", 350, 790, 220, -7],
  "zombie-btn": ["suck-it", 440, 1015, 190, 5], "childish": ["myspace-whore", 390, 1300, 290, -4],
  "morgue": ["gay-juice", 790, 1360, 120, 6], "crown": ["women-pretty", 440, 490, 210, -6],
};
if (process.env.SPICY) REFS.forEach((r, i) => { if (SPICY[r[0]]) REFS[i] = SPICY[r[0]]; });
const CUT = path.join(ROOT, "promo/source/private/stickers2/cut"), CUT1 = path.join(ROOT, "promo/source/private/myspace/cut");
const refSticker = ([n, x, y, w, r]) => {
  const f2 = path.join(CUT, `${n}.png`), b = fs.readFileSync(fs.existsSync(f2) ? f2 : path.join(CUT1, `${n}.png`));
  const h = Math.round(w * b.readUInt32BE(20) / b.readUInt32BE(16));
  return `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})" filter="url(#wglow)"><image href="data:image/png;base64,${b.toString("base64")}" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`;
};
// [color, x, y, width, rotation, glow]
const HOODIES = [
  ["green", -40, 400, 520, -9, "#3CCB4A"], ["red", 600, 400, 520, 9, "#FF2A45"],
  ["pink", 120, 640, 520, -4, PINK], ["blue", 440, 640, 520, 4, CYAN],
];
const img = (f, x, y, w, rot, glow, big) =>
  `<img src="${d(f)}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg);${big ? `filter:drop-shadow(0 0 ${big}px ${glow}) drop-shadow(0 0 ${big * 2.5}px ${glow})` : ""}">`;
const front = (c) => `promo/source/private/hoodies-your-cut/hoodie-${c}-front-transparent.png`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Metal+Mania&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")})}
.logo{position:absolute;left:70px;top:30px;width:940px;filter:drop-shadow(0 0 22px rgba(255,47,160,.85)) drop-shadow(0 0 50px rgba(157,0,255,.5))}
.stay{position:absolute;left:290px;top:1712px;width:500px;filter:drop-shadow(0 0 18px rgba(40,245,255,.7))}
.t{position:absolute;left:0;width:1080px;text-align:center;font-family:'Metal Mania';
  background:linear-gradient(#7fe9ff,#58b8ff 45%,#b56bff);-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-stroke:3px ${LIME};filter:drop-shadow(0 0 3px #000) drop-shadow(0 0 16px ${PINK})}
.sub{position:absolute;left:0;width:1080px;text-align:center;font-family:'Metal Mania';font-size:52px;color:#fff;
  text-shadow:0 0 4px #000,0 0 14px ${CYAN},0 0 30px ${CYAN}}
</style></head><body><div id="c">
${HOODIES.map(([c, x, y, w, r, g]) => img(front(c), x, y, w, r, g, 20)).join("")}
${HOODIES.map(([c, x, y, w, r]) => img(front(c), x, y, w, r, "transparent", 0)).join("")}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920" style="position:absolute;left:0;top:0"><defs>
<filter id="wglow" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feGaussianBlur in="d" stdDeviation="7" result="b"/><feFlood flood-color="#fff" flood-opacity=".6"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
${REFS.map(refSticker).join("")}</svg>
<img class="logo" src="${d("promo/source/private/gen/brootal-kids-clean.png")}">
<div class="t" style="top:1530px;font-size:96px">SCENE ZIP HOODIES</div>
<div class="sub" style="top:1640px">4 colors ✦ $37.99 ✦ link in bio</div>
<img class="stay" src="${d("promo/source/private/gen/stay-brootal-clean.png")}">
<div class="sub" style="top:1862px;font-size:36px">@xx_brootalkidz_xx</div>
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
