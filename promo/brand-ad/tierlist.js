// "SCENE TIER LIST" ad (1080 x 1920): neon S-F tier rows on the checker background, the four tees all in S tier,
// joke sticker tiles below (eyeliner, moshing, ur ex, posers in F). Uses the private zombie-tee mockups, so the output stays private.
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
  ["A", "#FF9F1C", [["🖤", "eyeliner"], ["💇", "side bangs"], ["🤘", "moshing"], ["⛓️", "studded belts"]]],
  ["B", "#FFE53B", [["📱", "top 8 drama"], ["🦇", "bats"], ["💿", "burned CDs"]]],
  ["C", "#9BFF2E", [["⚡", "energy drinks @ 3am"], ["📞", "flip phones"]]],
  ["D", "#28F5FF", [["💔", "ur ex"], ["🚓", "mall cops"]]],
  ["F", "#B04DFF", [["🤡", "posers"], ["👖", "khakis"], ["😐", "being normal"]]],
];
const rot = (i) => [-4, 3, -2, 5, -3][i % 5];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&family=Oswald:wght@500;700&family=Permanent+Marker&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#0b0710}
#bg{inset:0;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")});opacity:.35}
#vg{inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(80,20,110,.35),rgba(0,0,0,.85) 80%)}
.a{position:absolute}
.title{left:0;width:1080px;top:50px;text-align:center;font:112px/1 'Rubik Wet Paint';color:#9BFF2E;-webkit-text-stroke:5px #000;paint-order:stroke fill;
  text-shadow:7px 7px 0 #ff2fa0,0 0 40px rgba(155,255,46,.5)}
.subt{left:0;width:1080px;top:190px;text-align:center;font:700 36px Oswald;color:#fff;letter-spacing:8px}
.board{left:36px;top:265px;width:1008px;display:flex;flex-direction:column;gap:14px}
.tr{display:flex;min-height:150px;background:rgba(15,10,22,.82);border:3px solid var(--c);border-radius:14px;box-shadow:0 0 18px var(--c);overflow:visible}
.tl{width:130px;flex:none;display:flex;align-items:center;justify-content:center;font:100px/1 'Rubik Wet Paint';color:#000;background:var(--c);border-radius:10px 0 0 10px}
.tiles{flex:1;display:flex;flex-wrap:nowrap;align-items:center;justify-content:space-evenly;padding:10px 8px}
.tee{width:205px;height:260px;position:relative}
.tee img{width:236px;position:absolute;left:-16px;top:-6px;filter:drop-shadow(0 8px 10px #000)}
.tee span{position:absolute;left:0;right:0;bottom:-6px;text-align:center;font:30px 'Permanent Marker';color:#fff;text-shadow:3px 3px 0 #000}
.t{width:190px;height:118px;background:#fff;border:5px solid #000;border-radius:14px;box-shadow:5px 6px 0 rgba(0,0,0,.7);
  display:flex;flex-direction:column;align-items:center;justify-content:center;color:#111;font:26px/1.05 'Permanent Marker';text-align:center}
.t b{font-size:48px;line-height:1.1;font-weight:400}
.crown{left:58px;top:250px;font-size:60px;transform:rotate(-18deg)}
.note{left:0;width:1080px;text-align:center;font:58px 'Permanent Marker';color:#9BFF2E;text-shadow:4px 4px 0 #000;transform:rotate(-3deg)}
.foot{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:3px;color:#fff}
</style></head><body><div id="c">
<div id="bg" class="a"></div><div id="vg" class="a"></div>
<div class="a title">SCENE TIER LIST</div>
<div class="a subt">NO DEBATE. NO POSERS.</div>
<div class="a board">
  <div class="tr" style="--c:#FF2F5A"><div class="tl" style="font-size:120px">S</div><div class="tiles">${TEES.map(([s, n], i) => `<div class="tee" style="transform:rotate(${rot(i)}deg)"><img src="${d(s)}"><span>${n}</span></div>`).join("")}</div></div>
  ${TIERS.map(([t, c, tiles], k) => `<div class="tr" style="--c:${c}"><div class="tl">${t}</div><div class="tiles">${tiles.map(([e, l], i) => `<div class="t" style="transform:rotate(${rot(i + k)}deg)"><b>${e}</b>${l}</div>`).join("")}</div></div>`).join("")}
</div>
<div class="a crown">👑</div>
<div class="a note" style="top:1500px">all 4 r S tier. don't @ me 💀</div>
<div class="a" style="left:0;width:1080px;text-align:center;top:1600px;font:700 42px Oswald;color:#fff;letter-spacing:5px">$22.99 EACH</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:260px;top:1690px;width:560px;filter:drop-shadow(0 0 16px rgba(255,47,160,.6))">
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
