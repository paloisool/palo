// "Specimen 003" lab ad for the Brootal Skeleton Zombie tee (1080 x 1920): the black tee floats in a glass tank of
// glowing slime, a red CONTAINMENT BREACH banner, a lab label plate, and the purple tee as the one that got out.
// The design is private, so the output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py && python3 promo/new-tee/colors.py && python3 promo/new-tee/recolor-title.py
//   node promo/brand-ad/specimen.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/specimen-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF", RED = "#FF1E3C";

function bubbles() {
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let s = "";
  for (let i = 0; i < 46; i++) {
    const x = 30 + r() * 560, y = 60 + r() * 900, rad = 4 + r() * (r() < 0.2 ? 22 : 10);
    s += `<circle cx="${x}" cy="${y}" r="${rad}" fill="rgba(230,255,200,.18)" stroke="rgba(240,255,220,.7)" stroke-width="2"/>
          <circle cx="${x - rad / 3}" cy="${y - rad / 3}" r="${rad / 4}" fill="rgba(255,255,255,.8)"/>`;
  }
  return `<svg class="a" width="620" height="1000" style="left:0;top:0">${s}</svg>`;
}

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&family=Special+Elite&family=Press+Start+2P&family=Oswald:wght@500;700&family=VT323&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;
  background:radial-gradient(ellipse at 50% 50%,#0f2a10 0,#060d07 50%,#000 85%)}
.a{position:absolute}
#grid{inset:0;opacity:.18;background:
  repeating-linear-gradient(0deg,transparent 0 79px,#3a6a3a 79px 81px),repeating-linear-gradient(90deg,transparent 0 79px,#3a6a3a 79px 81px)}
.banner{left:-40px;width:1160px;height:96px;background:${RED};transform:rotate(-3deg);display:flex;align-items:center;justify-content:center;
  font:44px 'Press Start 2P';color:#fff;letter-spacing:4px;box-shadow:0 0 40px rgba(255,30,60,.7),0 10px 0 #000;
  background-image:repeating-linear-gradient(45deg,transparent 0 30px,rgba(0,0,0,.18) 30px 60px)}
.cap{left:230px;width:620px;height:60px;border-radius:14px;background:linear-gradient(#9aa0a6,#4a4f55 60%,#2b2f33);
  box-shadow:inset 0 3px 0 #d6dade,0 8px 20px #000}
.tank{left:230px;top:560px;width:620px;height:920px;overflow:hidden;border-radius:8px;
  background:linear-gradient(180deg,rgba(130,255,40,.55),rgba(60,200,20,.75));
  box-shadow:0 0 80px rgba(155,255,46,.6),inset 0 0 60px rgba(0,60,0,.8)}
.glass{inset:0;background:linear-gradient(90deg,rgba(255,255,255,.28) 0,rgba(255,255,255,0) 14%,rgba(255,255,255,0) 80%,rgba(255,255,255,.18) 88%,rgba(255,255,255,0) 96%)}
.plate{left:250px;top:1530px;width:580px;background:linear-gradient(#e8e4d8,#c9c3b2);border:4px solid #555;border-radius:6px;padding:14px 20px;
  box-sizing:border-box;font:28px 'Special Elite';color:#1a1a1a;line-height:1.35;box-shadow:0 8px 20px #000}
.plate b{font:700 34px Oswald;letter-spacing:3px}
.screw{width:14px;height:14px;border-radius:50%;background:radial-gradient(#999,#333)}
.side{font:30px VT323;color:${LIME};text-shadow:0 0 8px ${LIME};line-height:1.15}
.esc{left:770px;top:1000px;width:330px;transform:rotate(14deg);filter:drop-shadow(0 0 22px rgba(176,77,255,.8)) drop-shadow(0 16px 20px #000)}
.tag{white-space:nowrap;font:700 32px Oswald;color:#fff;letter-spacing:2px;background:${PURP};padding:6px 14px;transform:rotate(5deg);box-shadow:0 0 20px ${PURP}}
.foot{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:3px;color:#fff}
</style></head><body><div id="c">
<div id="grid" class="a"></div>

<div class="a banner" style="top:70px">⚠ CONTAINMENT BREACH ⚠</div>
<img class="a" src="${d(NT + "/title-brootal-skeleton-lime.png")}" style="left:150px;top:235px;width:780px;filter:drop-shadow(5px 6px 0 #000) drop-shadow(0 0 20px rgba(155,255,46,.8))">
<img class="a" src="${d(NT + "/title-zombie-lime.png")}" style="left:300px;top:335px;width:480px;filter:drop-shadow(5px 6px 0 #000) drop-shadow(0 0 20px rgba(155,255,46,.8))">

<div class="a cap" style="top:510px"></div>
<div class="a tank">
  <img class="a" src="${d(NT + "/slime-zombie-black.png")}" style="left:-10px;top:150px;width:640px;transform:rotate(-3deg);filter:drop-shadow(0 0 18px rgba(0,40,0,.8))">
  ${bubbles()}
  <div class="a glass"></div>
</div>
<div class="a cap" style="top:1470px"></div>

<div class="a side" style="left:30px;top:640px">TEMP: -66°<br>STATUS:<br>AWAKE<br><br>HEADS: 2<br>CHILL: 0<br><br>LINK:<br>IN BIO</div>
<div class="a side" style="left:880px;top:640px;text-align:right">ID:<br>#003<br><br>COLOR:<br>BLACK<br><br>$22.99</div>

<img class="a esc" src="${d(NT + "/slime-zombie-purple.png")}">
<div class="a tag" style="left:735px;top:1395px">1 ESCAPED: PURPLE</div>

<div class="a plate">
  <div class="a screw" style="left:8px;top:8px"></div><div class="a screw" style="right:8px;top:8px"></div>
  <b>SPECIMEN 003</b><br>do not tap glass.<br>do not feed it ur ex.<br>do NOT let it near posers.
</div>

<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:310px;top:1745px;width:460px;filter:drop-shadow(0 0 14px rgba(155,255,46,.7))">
<div class="a foot" style="top:1700px;left:0;display:none"></div>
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
