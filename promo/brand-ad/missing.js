// "MISSING: have you seen this zombie?" poster ad for the Brootal Skeleton Zombie tee (1080 x 1920): a paper flyer taped
// to a dark brick wall, the black tee as the photo, a description, a reward, and tear-off tabs with the shop link.
// The design is private, so the output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py && python3 promo/new-tee/colors.py && python3 promo/new-tee/recolor-title.py
//   node promo/brand-ad/missing.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/missing-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF";

const tabs = Array.from({ length: 7 }, (_, i) =>
  `<div class="tab" style="transform:rotate(${i === 2 ? 8 : i === 5 ? -6 : 0}deg) translateY(${i === 2 ? 14 : 0}px);${i === 4 ? "visibility:hidden" : ""}"><span>brootalkids.net</span></div>`).join("");

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Special+Elite&family=Anton&family=Oswald:wght@500;700&family=Permanent+Marker&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#141018}
.a{position:absolute}
#wall{inset:0;background:
  repeating-linear-gradient(0deg,transparent 0 88px,#07050a 88px 96px),
  repeating-linear-gradient(90deg,transparent 0 184px,#07050a 184px 192px) 0 0/192px 192px,
  linear-gradient(#241c2a,#120d16)}
#wall2{inset:0;background:repeating-linear-gradient(90deg,transparent 0 184px,#07050a 184px 192px) 96px 96px/192px 192px;
  -webkit-mask:repeating-linear-gradient(0deg,transparent 0 96px,#000 96px 192px)}
#light{inset:0;background:radial-gradient(ellipse at 50% 42%,rgba(155,255,46,.16) 0,rgba(0,0,0,0) 45%,rgba(0,0,0,.75) 100%)}
#paper{left:95px;top:150px;width:890px;height:1500px;transform:rotate(-1.6deg);
  background:linear-gradient(160deg,#f3eedb,#e2dbc0 60%,#d6cdae);box-shadow:0 30px 60px rgba(0,0,0,.8),0 0 0 1px #bfb592;
  font-family:'Special Elite';color:#1b1b1b;text-align:center}
#paper::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 20% 85%,rgba(120,90,40,.18),transparent 40%),
  radial-gradient(ellipse at 85% 15%,rgba(120,90,40,.14),transparent 35%)}
.tape{width:180px;height:56px;background:rgba(235,235,220,.55);box-shadow:0 2px 6px rgba(0,0,0,.25)}
.miss{left:0;width:890px;top:40px;font:190px/1 Anton;letter-spacing:6px;color:#111}
.sub{left:0;width:890px;top:250px;font:48px 'Special Elite';letter-spacing:2px}
.photo{left:175px;top:330px;width:540px;height:560px;background:#222;border:12px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.4);overflow:hidden}
.photo img{position:absolute;left:-30px;top:-10px;width:600px;filter:contrast(1.05) saturate(1.1)}
.desc{left:70px;width:750px;top:910px;text-align:left;font:30px/1.3 'Special Elite'}
.desc b{font:700 31px Oswald;letter-spacing:2px}
.rew{left:0;width:890px;top:1170px;font:64px/1 Anton;letter-spacing:4px;color:#b3001e}
.rew small{display:block;font:30px 'Special Elite';color:#1b1b1b;letter-spacing:1px;margin-top:10px}
.tabs{left:0;top:1295px;width:890px;height:205px;display:flex;border-top:3px dashed #8a8270}
.tab{flex:1;border-right:3px dashed #8a8270;display:flex;align-items:center;justify-content:center;background:inherit}
.tab span{writing-mode:vertical-rl;transform:rotate(180deg);font:21px 'Special Elite';white-space:nowrap;color:#222}
.scrawl{font-family:'Permanent Marker';color:${LIME};text-shadow:0 0 12px rgba(155,255,46,.8),3px 3px 0 #000}
.foot{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:3px;color:#fff}
</style></head><body><div id="c">
<div id="wall" class="a"></div><div id="wall2" class="a"></div><div id="light" class="a"></div>

<div id="paper" class="a">
  <div class="a tape" style="left:-40px;top:-14px;transform:rotate(-30deg)"></div>
  <div class="a tape" style="right:-40px;top:-14px;transform:rotate(28deg)"></div>
  <div class="a miss">MISSING</div>
  <div class="a sub">HAVE YOU SEEN THIS ZOMBIE?</div>
  <div class="a photo"><img src="${d(NT + "/slime-zombie-black.png")}"></div>
  <div class="a desc">
    <b>NAME:</b> Brootal Skeleton Zombie<br>
    <b>LAST SEEN:</b> crawling out of a slime tank<br>
    <b>DESCRIPTION:</b> 2 heads, 0 chill. green. drippy.<br>
    &nbsp;&nbsp;&nbsp;&nbsp;wearing black. sometimes purple.<br>
    <b>IF FOUND:</b> do not approach. wear it.
  </div>
  <div class="a rew">REWARD<small>one (1) brootal fit · $22.99</small></div>
  <div class="a tabs">${tabs}</div>
</div>

<div class="a scrawl" style="left:690px;top:520px;font-size:54px;transform:rotate(-12deg)">he's<br>cute tho</div>
<div class="a scrawl" style="left:112px;top:850px;font-size:42px;transform:rotate(-8deg);color:${PURP};text-shadow:0 0 12px rgba(176,77,255,.8),3px 3px 0 #000">found<br>him :)</div>

<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:290px;top:1690px;width:500px;filter:drop-shadow(0 0 14px rgba(155,255,46,.6))">
<div class="a foot" style="top:1862px">LINK IN BIO · @XX_BROOTALKIDZ_XX</div>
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
