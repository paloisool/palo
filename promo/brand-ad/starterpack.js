// "Scene kid starter pack" ad (1080 x 1920): the meme format, neon sticker tiles around the 4 Stay Brootal zip
// hoodies. Uses the private hoodie cutouts, so the output stays in the private folder.
// run from repo root:
//   node promo/brand-ad/starterpack.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/starterpack-ad.png"] = process.argv.slice(2);
const H = (c) => d(`promo/source/private/hoodies-your-cut/hoodie-${c}-front-transparent.png`);
const LIME = "#9BFF2E", PURP = "#B04DFF", PINK = "#FF2FA0", CYAN = "#28F5FF", RED = "#FF3B3B";

// [emoji, caption, color, rotation]
const TILES = [
  ["✂️", "side bangs that cover 1 eye", PINK, -3],
  ["🖤", "eyeliner. so much eyeliner", PURP, 2],
  ["⛓️", "studded belt (2 of them)", CYAN, -2],
  ["📱", "flip phone w/ 47 charms", LIME, 3],
  ["⚡", "energy drink @ 3am", LIME, -2],
  ["🤘", "moshing", RED, 2],
  ["💿", "burned CD that says \"SCREAMO MIX\"", CYAN, 3],
  ["🦖", "rawr xD", PINK, -3],
  ["👥", "top 8 drama", PURP, 2],
  ["👖", "jeans so tight u can't sit", PINK, -2],
];

const tile = ([e, t, col, r]) => `<div class="tile" style="--c:${col};transform:rotate(${r}deg)"><div class="e">${e}</div><div class="t">${t}</div></div>`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Mono+One&family=Inter:wght@600;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:Inter;color:#fff;
  background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")}) center/cover}
#c::before{content:"";position:absolute;inset:0;background:rgba(5,2,10,.72)}
.a{position:absolute}
.ttl{left:0;width:1080px;top:70px;text-align:center;font:400 82px/1 'Rubik Mono One';letter-spacing:-2px;color:#fff;
  text-shadow:0 0 18px ${PINK},4px 4px 0 ${PURP}}
.sub{left:0;width:1080px;top:165px;text-align:center;font:400 88px/1 'Rubik Mono One';color:${LIME};text-shadow:0 0 22px rgba(155,255,46,.7),5px 5px 0 #000}
.grid{left:50px;right:50px;top:300px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:26px}
.tile{background:#110b18;border:4px solid var(--c);border-radius:26px;box-shadow:0 0 22px color-mix(in srgb,var(--c) 55%,transparent);
  height:300px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 18px;box-sizing:border-box}
.tile .e{font-size:108px;line-height:1.1}
.tile .t{font:800 30px/1.2 Inter;margin-top:12px}
.hood{grid-column:2;grid-row:2 / span 2;position:relative;border:5px solid #fff;border-radius:26px;background:#110b18;box-shadow:0 0 30px rgba(255,255,255,.4);overflow:hidden}
.hood img{position:absolute;filter:drop-shadow(0 8px 10px #000)}
.hood .lab{position:absolute;left:0;right:0;bottom:0;padding:14px 0 16px;background:linear-gradient(transparent,rgba(0,0,0,.85) 40%);text-align:center;font:800 30px Inter;color:${LIME};text-shadow:0 2px 6px #000}
.foot{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:4px}
</style></head><body><div id="c">
<div class="a ttl">SCENE KID</div>
<div class="a sub">STARTER PACK</div>
<div class="a grid" id="g">
  ${tile(TILES[0])}${tile(TILES[1])}${tile(TILES[2])}
  ${tile(TILES[3])}
  <div class="hood">
    <img src="${H("pink")}" style="left:-20px;top:16px;width:190px;transform:rotate(-10deg)">
    <img src="${H("blue")}" style="left:130px;top:16px;width:190px;transform:rotate(10deg)">
    <img src="${H("green")}" style="left:-10px;top:270px;width:185px;transform:rotate(-6deg)">
    <img src="${H("red")}" style="left:140px;top:270px;width:185px;transform:rotate(8deg)">
    <div class="lab">a stay brootal zip hoodie</div>
  </div>
  ${tile(TILES[4])}
  ${tile(TILES[5])}${tile(TILES[6])}
  ${tile(TILES[7])}${tile(TILES[8])}${tile(TILES[9])}
</div>
<img class="a" id="logo" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:300px;width:480px;filter:drop-shadow(0 0 16px rgba(255,47,160,.7))">
<div class="a foot" id="ft">HOODIES $37.99 · LINK IN BIO</div>
<div class="a foot" id="ft2" style="color:#a9a0b5;font-size:30px">@XX_BROOTALKIDZ_XX</div>
</div>
<script>
const gb=document.getElementById("g").getBoundingClientRect().bottom;
document.getElementById("logo").style.top=(gb+34)+"px";
document.getElementById("ft").style.top=(gb+34+160)+"px";
document.getElementById("ft2").style.top=(gb+34+212)+"px";
window.BOTTOM=gb+34+212+45;
</script></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  console.log("bottom", await p.evaluate(() => window.BOTTOM));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
