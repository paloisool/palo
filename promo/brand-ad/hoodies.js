// Brand-style hoodie ad (1080 x 1920): the 4 zip hoodie colors glowing on the banner checker.
// The hoodie cutouts come from the supplier model photos, so they and the output stay in the private folder.
// run from repo root:
//   python3 promo/brand-ad/layers.py
//   node promo/brand-ad/hoodies.js [out.png] [title] [sub]
// ICONS=1 adds the neon icons (pentagram, knuckles, hearts) on top; off by default.
// REFS=1 adds the cut-out MySpace collage stickers (private folder, kept out of the repo); off by default.
// STICKERS=1 adds the collage stickers (rawr xD, brootal addict, skull, hearts, star) on top; off by default.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ST = require("./scene-stickers");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/hoodies-ad.png", TITLE = "SCENE ZIP HOODIES", SUB = "4 colors ✦ link in bio"] = process.argv.slice(2);
const PINK = "#FF2FA0", LIME = "#39FF14", CYAN = "#28F5FF";
// [color, x, y, width, rotation, glow] back row first. Glows are drawn first, all hoodies on top,
// so a front hoodie's glow never washes over the ones behind it.

// MySpace collage stickers: [name, x, y, width, rotation] (files in promo/source/private/myspace/cut)
const REFS = [
  ["rawr", 210, 285, 270, -6], ["myspace-addict", 680, 290, 320, 7],
  ["skull-heart", 0, 410, 150, -10], ["kitty-glitter", 900, 520, 165, 9],
  ["awesome", 470, 545, 130, -8], ["rainbow-star", 10, 760, 115, 10], ["pink-zebra-star", 965, 790, 105, -10],
  ["gir-big", 20, 960, 140, -4], ["checker-heart", 870, 990, 190, 10],
  ["leopard-heart", 0, 1250, 155, 6], ["awesome-rainbow", 915, 1240, 150, -7],
  ["welcome-myspace", 170, 1375, 210, -8], ["love-emo", 450, 1395, 125, -6], ["hottie", 640, 1385, 180, 7],
  ["gir-happy", 20, 1690, 130, -8], ["myspace-whore", 10, 1125, 270, -6], ["boo-you-whore", 515, 340, 165, 8], ["suck-it", 850, 1465, 160, 6], ["skull-bow", 905, 1690, 150, 8],
];
const CUT = path.join(ROOT, "promo/source/private/myspace/cut");
const refSticker = ([n, x, y, w, r]) => {
  const f = path.join(CUT, `${n}.png`), b = fs.readFileSync(f);
  const h = Math.round(w * b.readUInt32BE(20) / b.readUInt32BE(16));
  return `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})" filter="url(#wglow)"><image href="data:image/png;base64,${b.toString("base64")}" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`;
};
const HOODIES = [
  ["green", -40, 400, 520, -9, "#3CCB4A"], ["red", 600, 400, 520, 9, "#FF2A45"],
  ["pink", 120, 640, 520, -4, PINK], ["blue", 440, 640, 520, 4, CYAN],
];

const img = (f, x, y, w, rot, glow, big = 14) =>
  `<img src="${d(f)}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg);${big ? `filter:drop-shadow(0 0 ${big}px ${glow}) drop-shadow(0 0 ${big * 2.5}px ${glow})` : ""}">`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Metal+Mania&family=Rubik+Wet+Paint&display=swap">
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
${process.env.STICKERS ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920" style="position:absolute;left:0;top:0"><defs>${ST.defs()}</defs>
${ST.rawr(250, 430, -8, 80)}${ST.addict(800, 440, 6, 54)}
${ST.skullBow(95, 1250, 0.9, -12)}${ST.checkHeart(975, 1170, 170, 10)}
${ST.glitterStar(130, 1440, 66)}${ST.pixHeart(470, 1370, 20)}${ST.glitterHeart(950, 1390, 130)}
</svg>` : ""}
${process.env.REFS ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920" style="position:absolute;left:0;top:0"><defs>
<filter id="wglow" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feGaussianBlur in="d" stdDeviation="7" result="b"/><feFlood flood-color="#fff" flood-opacity=".6"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
${REFS.map(refSticker).join("")}</svg>` : ""}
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
