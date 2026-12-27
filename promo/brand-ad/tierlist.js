// "SCENE TIER LIST" ad (1080 x 1920): classic S-F tier rows, the four tees all in S tier, joke tiles below
// (eyeliner, side bangs, ur ex, posers in F). Uses the private zombie-tee mockups, so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/tierlist.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/tierlist-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";

const TEES = [
  [NT + "/slime-zombie-black.png", "ZOMBIE"], [NT + "/slime-zombie-purple.png", "ZOMBIE"],
  ["promo/brootal-goblin-unisex.png", "GOBLIN"], ["promo/wolf/brootal-wolf-unisex-blue.png", "WOLF"],
];
// [tier, color, tiles]  tile = [emoji, label]
const TIERS = [
  ["A", "#FFB347", [["🖤", "eyeliner"], ["💇", "side bangs"], ["🎸", "breakdowns"]]],
  ["B", "#FFE066", [["📱", "top 8 drama"], ["🦇", "bats"]]],
  ["C", "#9BFF2E", [["⚡", "energy drinks at 3am"]]],
  ["D", "#5CC8FF", [["💔", "ur ex"]]],
  ["F", "#B04DFF", [["🤡", "posers"], ["👖", "khakis"]]],
];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Oswald:wght@500;700&family=Permanent+Marker&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#141018}
.a{position:absolute}
.title{left:0;width:1080px;top:70px;text-align:center;font:120px/1 Anton;color:#fff;letter-spacing:3px;text-shadow:6px 6px 0 #ff2f5a}
.subt{left:0;width:1080px;top:205px;text-align:center;font:700 38px Oswald;color:#bbb;letter-spacing:6px}
.board{left:40px;top:290px;width:1000px;border:4px solid #000;background:#1d1a22}
.tr{display:flex;border-bottom:4px solid #000}
.tl{width:150px;flex:none;display:flex;align-items:center;justify-content:center;font:90px Anton;color:#111}
.tiles{flex:1;display:flex;flex-wrap:wrap;align-content:center;gap:12px;padding:12px}
.tee{width:192px;height:300px;background:#2a2533;border-radius:8px;position:relative;overflow:hidden}
.tee img{width:260px;position:absolute;left:-34px;top:10px}
.tee span{position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,.75);color:#fff;font:700 26px Oswald;text-align:center;letter-spacing:2px;padding:3px 0}
.t{width:192px;height:130px;background:#2a2533;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#eee;font:700 28px/1.1 Oswald;text-align:center}
.t b{font-size:56px;line-height:1.1}
.note{font:44px 'Permanent Marker';color:#9BFF2E;text-shadow:3px 3px 0 #000}
.foot{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:3px;color:#fff}
</style></head><body><div id="c">
<div class="a title">SCENE TIER LIST</div>
<div class="a subt">NO DEBATE. NO POSERS.</div>
<div class="a board">
  <div class="tr"><div class="tl" style="background:#FF4D6D;font-size:110px">S</div><div class="tiles">${TEES.map(([s, n]) => `<div class="tee"><img src="${d(s)}"><span>${n}</span></div>`).join("")}</div></div>
  ${TIERS.map(([t, c, tiles]) => `<div class="tr"><div class="tl" style="background:${c}">${t}</div><div class="tiles">${tiles.map(([e, l]) => `<div class="t"><b>${e}</b>${l}</div>`).join("")}</div></div>`).join("")}
</div>
<div class="a note" style="left:0;width:1080px;text-align:center;top:1470px;font-size:64px;transform:rotate(-3deg)">all 4 r S tier. don't @ me 💀</div>
<div class="a" style="left:0;width:1080px;text-align:center;top:1580px;font:700 44px Oswald;color:#fff;letter-spacing:4px">$22.99 EACH</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:250px;top:1700px;width:580px;filter:drop-shadow(0 0 16px rgba(255,47,90,.6))">
<div class="a foot" style="top:1868px">LINK IN BIO · @XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  console.log("board bottom", await p.evaluate(() => document.querySelector(".board").getBoundingClientRect().bottom));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
