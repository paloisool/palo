// "BROOTAL FEST" show-poster ad (1080 x 1920): a scene gig flyer in neon on black, the zombie tee as the headliner,
// goblin and wolf as support acts, joke set times and a "no posers" door policy. Uses the private zombie-tee mockups,
// so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/fest.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/fest-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PINK = "#FF2FA0", CYAN = "#28F5FF", PURP = "#B04DFF", YEL = "#FFE53B";

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&family=Metal+Mania&family=Oswald:wght@500;700&family=Permanent+Marker&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#07040a}
#bg{inset:0;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")});opacity:.22}
#spot{inset:0;background:radial-gradient(ellipse 60% 35% at 50% 38%,rgba(155,255,46,.28),transparent 70%),
  radial-gradient(ellipse 40% 25% at 15% 75%,rgba(40,245,255,.22),transparent 70%),radial-gradient(ellipse 40% 25% at 85% 75%,rgba(176,77,255,.28),transparent 70%)}
.a{position:absolute}.ctr{left:0;width:1080px;text-align:center}
.pre{top:60px;font:700 40px Oswald;letter-spacing:12px;color:#fff}
.fest{top:110px;font:170px/0.9 'Rubik Wet Paint';color:${LIME};-webkit-text-stroke:6px #000;paint-order:stroke fill;text-shadow:8px 8px 0 ${PINK},0 0 50px rgba(155,255,46,.5)}
.yr{top:405px;font:54px 'Metal Mania';color:#fff;letter-spacing:6px;text-shadow:0 0 18px ${PINK}}
.head{font:96px/1 'Metal Mania';color:#fff;text-shadow:0 0 20px ${LIME},4px 4px 0 #000}
.sup{font:62px/1 'Metal Mania';text-shadow:0 0 16px currentColor,3px 3px 0 #000}
.tag{font:700 30px Oswald;letter-spacing:5px;color:#000;padding:4px 16px;display:inline-block}
.tee{filter:drop-shadow(0 0 30px var(--g)) drop-shadow(0 16px 20px #000)}
.line{top:1540px;font:46px 'Permanent Marker';color:${YEL};text-shadow:3px 3px 0 #000}
.info{top:1645px;font:700 36px Oswald;letter-spacing:4px;color:#fff}
.foot{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:3px;color:#fff}
.x{color:${PINK}}
</style></head><body><div id="c">
<div id="bg" class="a"></div><div id="spot" class="a"></div>
<div class="a ctr pre">BROOTAL KIDS PRESENTS</div>
<div class="a ctr fest">BROOTAL<br>FEST</div>
<div class="a ctr yr">✦ NOW TOURING UR CLOSET ✦</div>

<img class="a tee" src="${d(NT + "/slime-zombie-black.png")}" style="--g:rgba(155,255,46,.6);left:150px;top:470px;width:470px;transform:rotate(-5deg)">
<img class="a tee" src="${d(NT + "/slime-zombie-purple.png")}" style="--g:rgba(176,77,255,.7);left:470px;top:500px;width:460px;transform:rotate(6deg)">
<div class="a ctr" style="top:1010px"><span class="tag" style="background:${LIME}">HEADLINING · NEW</span></div>
<div class="a ctr head" style="top:1060px">THE SKELETON ZOMBIE</div>

<img class="a tee" src="${d("promo/brootal-goblin-unisex.png")}" style="--g:rgba(176,77,255,.6);left:30px;top:1190px;width:300px;transform:rotate(-8deg)">
<img class="a tee" src="${d("promo/wolf/brootal-wolf-unisex-blue.png")}" style="--g:rgba(40,245,255,.6);left:750px;top:1190px;width:300px;transform:rotate(8deg)">
<div class="a ctr" style="top:1210px"><span class="tag" style="background:#fff">WITH SPECIAL GUESTS</span></div>
<div class="a ctr sup" style="top:1270px;color:${PURP}">GOBLIN</div>
<div class="a ctr sup" style="top:1340px;color:#fff;font-size:44px">+</div>
<div class="a ctr sup" style="top:1395px;color:${CYAN}">WOLF</div>

<div class="a ctr line">door policy: <span class="x">NO POSERS</span> 🚫</div>
<div class="a ctr" style="top:1600px;font:500 30px Oswald;letter-spacing:4px;color:#bbb">ALL AGES · EYELINER REQUIRED</div>
<div class="a ctr info">TICKETS (TEES) $22.99 · LINK IN BIO</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:270px;top:1700px;width:540px;filter:drop-shadow(0 0 16px rgba(255,47,160,.6))">
<div class="a foot" style="top:1868px">@XX_BROOTALKIDZ_XX</div>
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
