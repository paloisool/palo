// Feed post (1080 x 1920): "DROPPING TOMORROW" teaser: purple Brootal Skeleton Zombie tee + the brass-knuckles tees (green/red/pink).
// Uses the private tee mockup + the tee's white lettering as a faded background -> private output.
// run from repo root:
//   node promo/brand-ad/drop-tmw.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/drop-tmw.png"] = process.argv.slice(2);
const PURP = "#9628E6", NEON = "#B040FF", SLIME = "#39FF14";
const TEE = d("promo/source/private/zombie/purple-zombie-tee.png");
const WALL = d("promo/source/private/zombie/white-lettering.png");
const DROP = d(`promo/source/private/lettering/dropping-user-${process.env.DROPSTYLE || "slime"}.png`);   // the brand's own drippy lettering
const K = (c) => d(`promo/source/private/zombie/knuckles-tee-${c}.png`);
const RED = "#FF1A3C", PINK = "#FF2FD0";

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bungee&family=Rubik+Wet+Paint&family=Lilita+One&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;color:#fff;font-family:Bungee;
  background:radial-gradient(ellipse at 50% 52%,#2a0b4a 0,#0d0418 55%,#000 85%)}
.a{position:absolute}
.wall{filter:brightness(.55);opacity:.16}
.t{left:0;width:1080px;text-align:center;white-space:nowrap}
.d1{left:90px;top:130px;width:900px;filter:drop-shadow(5px 6px 0 #000) drop-shadow(0 0 10px ${NEON}) drop-shadow(0 0 28px ${NEON}) drop-shadow(0 0 60px ${PURP})}
.d2{top:320px;font:400 96px/1 Bungee;color:${SLIME};-webkit-text-stroke:3px #000;text-shadow:0 0 18px ${SLIME},0 0 40px ${SLIME},6px 6px 0 #000}
.tee{left:200px;top:430px;width:680px;z-index:3;filter:drop-shadow(0 0 4px #fff) drop-shadow(0 0 22px ${NEON}) drop-shadow(0 0 60px ${PURP}) drop-shadow(0 24px 24px #000)}
.kt{filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 14px var(--g)) drop-shadow(0 0 30px var(--g)) drop-shadow(0 16px 16px #000)}
.lbl{font:400 44px 'Lilita One';color:#fff;-webkit-text-stroke:2px var(--g);text-shadow:0 0 14px var(--g),3px 3px 0 #000;text-align:center}
.name{top:1475px;font:400 50px Bungee;letter-spacing:2px;text-shadow:0 0 14px ${NEON},4px 4px 0 #000}
.price{top:1545px;font:400 70px 'Lilita One';color:#fff;-webkit-text-stroke:2px ${SLIME};text-shadow:0 0 18px ${SLIME},4px 4px 0 #000}
.set{top:1645px;font:400 46px 'Lilita One';color:#f0dcff;-webkit-text-stroke:1.5px ${NEON};text-shadow:0 0 14px ${NEON},3px 3px 0 #000}
.h{top:1730px;font:400 32px Bungee;letter-spacing:4px;text-shadow:0 0 12px ${NEON},3px 3px 0 #000}
.tag{left:790px;top:470px;width:290px;transform:rotate(10deg);text-align:center;font:400 56px/1.05 'Lilita One';color:#fff;-webkit-text-stroke:2px ${NEON};text-shadow:0 0 16px ${NEON},4px 4px 0 #000;z-index:6}
</style></head><body><div id="c">
<img class="a wall" src="${WALL}" style="left:-120px;top:-60px;width:1320px">
<img class="a wall" src="${WALL}" style="left:-120px;top:1180px;width:1320px;transform:scaleY(-1)">
<img class="a d1" src="${DROP}">
<div class="a t d2">TOMORROW</div>
<img class="a tee" src="${TEE}">
<img class="a kt" src="${K("red")}" style="--g:${RED};left:-40px;top:1000px;width:400px;transform:rotate(-8deg)">
<img class="a kt" src="${K("green")}" style="--g:${SLIME};left:340px;top:1040px;width:400px;z-index:4">
<img class="a kt" src="${K("pink")}" style="--g:${PINK};left:720px;top:1000px;width:400px;transform:rotate(8deg)">
<div class="a tag">set ur<br>alarms ⏰</div>
<div class="a t name">BROOTAL ZOMBIE + KNUCKLES TEES</div>
<div class="a t price">4 NEW TEES</div>
<div class="a t set">brootalkids.net 🖤</div>
<div class="a t h">@XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  if (process.env.LAYERS) await require("./layers")(p, path.join(ROOT, process.env.LAYERS));
  await b.close();
  console.log("rendered", OUT);
})();
