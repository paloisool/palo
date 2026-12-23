// New drop ad for the Brootal Zombie tee (1080 x 1920): green slime dripping from the top, black + purple tees,
// "two heads. zero chill." The design is private (promo/source/private/new-tee), so the output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py && python3 promo/new-tee/colors.py
//   node promo/brand-ad/zombie.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/zombie-ad.png"] = process.argv.slice(2);
const SLIME = "#4BFF1E", PURP = "#B04DFF", RED = "#E0102A";
const NT = "promo/source/private/new-tee";
const SLIMEPNG = "promo/source/private/slime/slime-a-cut.png";   // user-supplied drip, falls back to the drawn one

// slime drip edge along the top: a band with drips of mixed lengths and a highlight on each
function slime() {
  let seed = 23; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let band = "M0 0 L1080 0 L1080 70 ", hi = "";
  for (let x = 1080; x >= 0; x -= 36) band += `L${x} ${62 + 14 * Math.sin(x / 55)} `;
  band += "Z";
  let ds = "";
  for (let x = 20; x < 1080; x += 40 + r() * 60) {
    const len = 30 + r() * (r() < 0.3 ? 170 : 70), w = 16 + r() * 18;
    ds += `<path d="M${x - w / 2} 55 L${x - w / 2 + 2} ${55 + len} A${w / 2} ${w / 2} 0 0 0 ${x + w / 2 - 2} ${55 + len} L${x + w / 2} 55 Z"/>`;
    hi += `<ellipse cx="${x - w / 5}" cy="${55 + len - 4}" rx="${w / 9}" ry="${w / 4}" fill="#eaffd0" opacity=".7"/>`;
  }
  return `<svg class="a" viewBox="0 0 1080 400" width="1080" height="400" style="left:0;top:0">
    <defs><linearGradient id="sl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2bd10a"/><stop offset="1" stop-color="${SLIME}"/></linearGradient></defs>
    <g fill="url(#sl)" stroke="#0b3a00" stroke-width="3" style="filter:drop-shadow(0 0 14px rgba(75,255,30,.7))"><path d="${band}"/>${ds}</g>${hi}</svg>`;
}

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&family=Metal+Mania&family=Press+Start+2P&family=Oswald:wght@500;700&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;
  background:radial-gradient(ellipse at 50% 55%,#1f0b33 0,#0c0516 45%,#000 85%)}
.a{position:absolute}
#spl{inset:0;opacity:.18;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")});mix-blend-mode:screen}
.new{left:0;width:1080px;text-align:center;font:34px 'Press Start 2P';color:#fff;text-shadow:0 0 10px ${PURP},0 0 24px ${PURP}}
.name{left:0;width:1080px;text-align:center;font-family:'Rubik Wet Paint';font-size:150px;line-height:.95;color:${SLIME};
  -webkit-text-stroke:3px #0b3a00;text-shadow:0 0 20px rgba(75,255,30,.8),6px 6px 0 #000}
.ttl{filter:drop-shadow(0 0 3px #0b3a00) drop-shadow(5px 6px 0 #000) drop-shadow(0 0 22px rgba(75,255,30,.75))}
.tag{left:0;width:1080px;text-align:center;font:64px 'Metal Mania';color:#fff;text-shadow:0 0 14px ${PURP},0 0 30px ${PURP}}
.tee{filter:drop-shadow(0 0 22px var(--g)) drop-shadow(0 0 50px var(--g)) drop-shadow(0 20px 30px #000)}
.cols{left:0;width:1080px;text-align:center;font:700 44px Oswald;letter-spacing:6px;color:#fff}
.cols b{color:${PURP}}
.foot{left:0;width:1080px;text-align:center;font:500 36px Oswald;letter-spacing:3px;color:#fff;text-shadow:0 0 10px #000}
</style></head><body><div id="c">
<div id="spl" class="a"></div>
${fs.existsSync(path.join(ROOT, SLIMEPNG)) ? `<img class="a" src="${d(SLIMEPNG)}" style="left:-1px;top:-10px;width:1082px;filter:drop-shadow(0 0 16px rgba(75,255,30,.6)) drop-shadow(0 6px 6px rgba(0,0,0,.6))">` : slime()}
<div class="a new" style="top:290px">✦ NEW DROP ✦</div>
${fs.existsSync(path.join(ROOT, NT + "/title-zombie.png")) ? `
<img class="a ttl" src="${d(NT + "/title-brootal-skeleton-lime.png")}" style="left:60px;top:355px;width:960px">
<img class="a ttl" src="${d(NT + "/title-zombie-lime.png")}" style="left:205px;top:490px;width:670px">` : `<div class="a name" style="top:350px">BROOTAL<br>ZOMBIE</div>`}

<img class="a tee" src="${d(NT + "/slime-zombie-purple.png")}" style="--g:rgba(176,77,255,.75);left:470px;top:690px;width:620px;transform:rotate(8deg)">
<img class="a tee" src="${d(NT + "/slime-zombie-black.png")}" style="--g:rgba(75,255,30,.6);left:-20px;top:660px;width:680px;transform:rotate(-5deg)">

<div class="a tag" style="top:1440px">two heads. zero chill.</div>
<div class="a cols" style="top:1540px">BLACK <b>✦</b> PURPLE</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:250px;top:1630px;width:580px;filter:drop-shadow(0 0 16px rgba(75,255,30,.7)) drop-shadow(0 0 36px rgba(176,77,255,.5))">
<div class="a foot" style="top:1850px">LINK IN BIO · @XX_BROOTALKIDZ_XX</div>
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
