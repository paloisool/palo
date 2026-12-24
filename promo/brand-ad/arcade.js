// Retro arcade "SELECT YOUR ZOMBIE" ad for the Brootal Skeleton Zombie tee (1080 x 1920): a pixel game character-select
// screen on a CRT, black and purple tees as the two fighters with stat bars, a high score table and INSERT COIN.
// Generic arcade look, no real game. The design is private, so the output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py && python3 promo/new-tee/colors.py && python3 promo/new-tee/recolor-title.py
//   node promo/brand-ad/arcade.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/arcade-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF", PINK = "#FF2FA0", CYAN = "#28F5FF", YEL = "#FFE53B";

const bar = (label, n, col) => `<div class="st"><span>${label}</span><i>${Array.from({ length: 10 }, (_, i) =>
  `<b style="background:${i < n ? col : "#222"}"></b>`).join("")}</i></div>`;

const fighter = (img, name, col, x, sel, stats) => `
<div id="${sel ? "frL" : "frR"}" class="a fr ${sel ? "sel" : ""}" style="left:${x}px;--c:${col}">
  ${sel ? `<div class="p1">P1 ▼</div>` : `<div class="p1" style="color:${PURP}">P2 ▼</div>`}
  <div class="win"><img src="${d(img)}"></div>
  <div class="nm">${name}</div>
  ${stats.map(([l, n]) => bar(l, n, col)).join("")}
</div>`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#05020a}
.a{position:absolute}
#scr{left:30px;top:30px;width:1020px;height:1860px;border-radius:60px;overflow:hidden;
  background:radial-gradient(ellipse at 50% 40%,#1c0c33 0,#0a0414 60%,#020104 100%);box-shadow:0 0 0 14px #111,0 0 0 18px #2b2b2b,inset 0 0 120px rgba(0,0,0,.9)}
#grid{left:0;top:1330px;width:1020px;height:700px;background:
  repeating-linear-gradient(90deg,transparent 0 68px,rgba(255,47,160,.5) 68px 71px),
  repeating-linear-gradient(0deg,transparent 0 48px,rgba(255,47,160,.5) 48px 51px);
  transform:perspective(500px) rotateX(62deg);transform-origin:50% 0;opacity:.55}
#scan{inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 2px,transparent 2px 5px);pointer-events:none}
.t{left:0;width:1020px;text-align:center;font-family:'Press Start 2P';color:#fff}
.hs{font:38px 'Press Start 2P';color:${YEL};text-shadow:4px 4px 0 #b5001e}
.sel-t{font:52px/1.25 'Press Start 2P';color:#fff;text-shadow:5px 5px 0 ${PINK},0 0 24px ${PINK}}
.fr{top:560px;width:400px;text-align:center}
.p1{font:30px 'Press Start 2P';color:${LIME};height:52px}
.win{width:360px;height:430px;margin:0 auto;background:#000;border:8px solid #555;box-shadow:inset 0 0 40px rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;overflow:hidden;image-rendering:pixelated}
.sel .win{border-color:var(--c);box-shadow:0 0 30px var(--c),inset 0 0 40px rgba(0,0,0,.8)}
.win img{width:118%}
.nm{font:30px/1.3 'Press Start 2P';color:var(--c);margin:22px 0 14px;text-shadow:3px 3px 0 #000}
.st{display:flex;align-items:center;justify-content:space-between;width:380px;margin:10px auto;font:34px VT323;color:#fff}
.st i{display:flex;gap:4px}
.st b{width:18px;height:22px}
.vs{z-index:5;left:430px;top:790px;width:160px;font:54px 'Press Start 2P';color:${YEL};text-align:center;text-shadow:6px 6px 0 #b5001e,0 0 30px ${YEL}}
.tbl{left:210px;top:1270px;width:600px;font:30px/1.75 'Press Start 2P';color:${CYAN}}
.tbl div{display:flex;justify-content:space-between}
.tbl .me{color:${LIME}}
.coin{font:38px 'Press Start 2P';color:#fff;text-shadow:0 0 16px #fff}
</style></head><body><div id="c"><div id="scr" class="a">
<div id="grid" class="a"></div>

<div id="hs" class="a t hs" style="top:70px">HI-SCORE 999999</div>
<img id="t1" class="a" src="${d(NT + "/title-brootal-skeleton-lime.png")}" style="left:130px;top:170px;width:760px;filter:drop-shadow(5px 6px 0 #000) drop-shadow(0 0 18px rgba(155,255,46,.8))">
<img id="t2" class="a" src="${d(NT + "/title-zombie-lime.png")}" style="left:280px;top:268px;width:460px;filter:drop-shadow(5px 6px 0 #000) drop-shadow(0 0 18px rgba(155,255,46,.8))">
<div id="selt" class="a t sel-t" style="top:440px">SELECT UR ZOMBIE</div>

${fighter(NT + "/slime-zombie-black.png", "BLACK", LIME, 50, true, [["HEADS", 10], ["CHILL", 0], ["DRIP", 9]])}
<div id="vs" class="a vs">VS</div>
${fighter(NT + "/slime-zombie-purple.png", "PURPLE", PURP, 570, false, [["HEADS", 10], ["CHILL", 0], ["SCENE", 10]])}

<div id="tbl" class="a tbl">
  <div style="color:${YEL};justify-content:center">— HIGH SCORES —</div>
  <div class="me"><span>1ST BRK</span><span>999999</span></div>
  <div><span>2ND RWR</span><span>666666</span></div>
  <div><span>3RD XD.</span><span>420069</span></div>
  <div style="color:#777"><span>4TH POSER</span><span>000001</span></div>
</div>

<div id="coin" class="a t coin" style="top:1600px">INSERT COIN</div>
<div id="price" class="a t" style="top:1665px;font:26px 'Press Start 2P';color:${YEL}">$22.99 · LINK IN BIO</div>
<img id="logo" class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:300px;top:1715px;width:420px;filter:drop-shadow(0 0 14px rgba(255,47,160,.7))">
<div id="scan" class="a"></div>
</div></div></body></html>`;

module.exports = { html };
if (require.main === module) (async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
