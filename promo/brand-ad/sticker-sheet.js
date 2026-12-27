// "Scene sticker sheet" hoodie ad (1080 x 1920): the whole ad is a hot pink / black checker sticker sheet, the 4 zip
// hoodies are big white-bordered die-cut stickers, surrounded by the user's scene stickers and pixel text strips.
// Hoodie cutouts and stickers are private, so the output stays in the private folder.
// run from repo root:
//   node promo/brand-ad/sticker-sheet.js [out.png]      (CLEAN=1 leaves out the cuss stickers)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/sticker-sheet-ad.png"] = process.argv.slice(2);
const CUT2 = "promo/source/private/stickers2/cut", CUT1 = "promo/source/private/myspace/cut";
const st = (n) => d(fs.existsSync(path.join(ROOT, CUT2, n + ".png")) ? `${CUT2}/${n}.png` : `${CUT1}/${n}.png`);
const HOOD = (c) => d(`promo/source/private/hoodies-your-cut/hoodie-${c}-front-transparent.png`);

// [sticker, x, y, width, rotation]  (clean fallback in the 6th slot for the cuss ones)
const STICKERS = [
  ["kitty-emo", 470, 250, 150, 8], ["boo-you-whore", 470, 450, 150, -8, "i-love-you"],
  ["gir-pixel", 485, 640, 120, 6], ["suck-it", 430, 800, 210, -6, "kiss-me"],
  ["monster-rainbow", 500, 900, 95, 8], ["skull-bat", 470, 1080, 140, -6],
  ["girly", 440, 1260, 190, 7, "bleed-sparkles"],
  ["star-face", 70, 240, 110, -12], ["rainbow-star2", 930, 230, 90, 14],
  ["checker-heart2", 940, 760, 100, 10], ["cherry-frog", 70, 760, 100, -8],
  ["kitty-swirl", 905, 1395, 120, 10], ["voodoo-bear", 70, 1390, 115, -8],
  ["awesome2", 950, 1040, 90, -10], ["angel", 60, 1050, 120, 8],
  ["myspace-whore", 80, 1725, 230, -5, "childish"], ["gay-juice", 335, 1705, 80, 8, "dino"],
  ["kitty-zombie", 440, 1712, 110, -8], ["gir-c", 570, 1705, 110, 6], ["you-suck", 700, 1695, 115, 10, "hello"],
  ["shutter-shades", 835, 1745, 140, -6], ["pink-cat", 70, 1555, 100, 8], ["stitched-heart", 910, 1555, 100, -10],
];
// [color, x, y, width, rotation]
const HOODIES = [["pink", 110, 250, 360, -6], ["blue", 610, 240, 360, 5], ["green", 110, 830, 360, 4], ["red", 610, 840, 360, -5]];
// pixel text strips: [text, x, y, rotation, font size]
const STRIPS = [["✦ SCENE ZIP HOODIES ✦", 1575, 1, 40], ["$37.99 ✦ 4 colors ✦ link in bio", 1640, -1, 30]];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#0b0710;font-family:VT323}
.a{position:absolute}
.sheet{left:50px;top:60px;width:980px;height:1790px;border-radius:30px;border:6px solid #fff;box-sizing:border-box;
  background:repeating-conic-gradient(#ff2fa0 0 25%,#120812 0 50%) 0 0/120px 120px;box-shadow:0 0 50px rgba(255,47,160,.55)}
.hdr{left:0;width:1080px;top:110px;text-align:center;font:400 40px/1.2 'Press Start 2P';color:#fff;
  text-shadow:4px 4px 0 #000,-2px -2px 0 #000,2px -2px 0 #000,-2px 2px 0 #000,0 0 18px #9BFF2E}
.hdr small{display:block;font-size:26px;color:#9BFF2E;margin-top:10px}
.dc{position:absolute;filter:url(#diecut)}
.strip{position:absolute;left:540px;background:#000;border:3px solid #fff;padding:2px 22px;white-space:nowrap;box-shadow:0 6px 10px rgba(0,0,0,.6)}
.strip span{background:linear-gradient(90deg,#ff2fa0,#ffb02e,#fff22e,#9BFF2E,#28F5FF,#b04dff);-webkit-background-clip:text;background-clip:text;color:transparent}
.handle{left:0;width:1080px;top:1862px;text-align:center;font:400 26px 'Press Start 2P';color:#fff;text-shadow:0 0 12px #ff2fa0}
</style></head><body><div id="c">
<svg width="0" height="0" style="position:absolute"><filter id="diecut" x="-15%" y="-15%" width="130%" height="130%">
<feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/>
<feDropShadow in="w" dx="0" dy="8" stdDeviation="7" flood-color="#000" flood-opacity=".65" result="ws"/>
<feMerge><feMergeNode in="ws"/><feMergeNode in="SourceGraphic"/></feMerge></filter></svg>
<div class="a sheet"></div>
<div class="a hdr">BROOTAL STICKER SHEET<small>&gt;.&lt; peel + stick + stay brootal</small></div>
${HOODIES.map(([c, x, y, w, r]) => `<img class="dc" src="${HOOD(c)}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg)">`).join("")}
${STICKERS.map(([n, x, y, w, r, alt]) => `<img class="dc" src="${st(process.env.CLEAN && alt ? alt : n)}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg)">`).join("")}
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:300px;top:1420px;width:480px;filter:drop-shadow(0 0 4px #000) drop-shadow(0 0 16px rgba(155,255,46,.7))">
${STRIPS.map(([t, y, r, fs]) => `<div class="strip" style="top:${y}px;transform:translateX(-50%) rotate(${r}deg);font-size:${fs * 1.5}px"><span>${t}</span></div>`).join("")}
<div class="a handle">@xx_brootalkidz_xx</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(700);
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
