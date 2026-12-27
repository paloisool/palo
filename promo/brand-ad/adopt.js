// "ADOPT A MONSTER" shelter-flyer ad (1080 x 1920): a photocopied flyer taped to a dark wall, the four tees as
// adoptable "pets" with joke profiles, and tear-off tabs along the bottom. Uses the private zombie-tee mockups, so the
// output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/adopt.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/adopt-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";

// [img, name, lines, photo bg]
const PETS = [
  [NT + "/slime-zombie-black.png", "ZOMBIE (BLK)", ["2 heads, 0 chill", "good w/ emo kids", "drools slime"], "#1c1c1c"],
  [NT + "/slime-zombie-purple.png", "ZOMBIE (PRPL)", ["same guy, purple", "good w/ scene kids", "very clingy"], "#3a1e63"],
  ["promo/brootal-goblin-unisex.png", "GOBLIN", ["3 eyes, eats more", "good w/ night owls", "NOT good w/ posers"], "#e7e0f7"],
  ["promo/wolf/brootal-wolf-unisex-blue.png", "WOLF", ["all teeth", "loves brains", "bites (affectionately)"], "#d8eef9"],
];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Special+Elite&family=Permanent+Marker&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:
  repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 2px,transparent 2px 90px),
  repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0 2px,transparent 2px 180px),radial-gradient(ellipse at 50% 40%,#2c2236,#0a070d 80%)}
.a{position:absolute}
.fly{left:70px;top:90px;width:940px;height:1590px;background:#f4f1e8;transform:rotate(-1.5deg);box-shadow:0 30px 60px rgba(0,0,0,.8);
  font-family:'Special Elite';color:#151515;filter:contrast(1.05)}
.fly::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 20% 15%,rgba(0,0,0,.05),transparent 40%),radial-gradient(circle at 80% 70%,rgba(0,0,0,.06),transparent 45%)}
.tape{width:170px;height:54px;background:rgba(255,245,200,.75);box-shadow:0 2px 4px rgba(0,0,0,.2)}
.h{left:0;width:940px;top:40px;text-align:center;font:116px/0.95 'Archivo Black';letter-spacing:-2px}
.h small{display:block;font:40px 'Special Elite';letter-spacing:4px;margin-top:14px}
.grid{left:40px;top:310px;width:860px;display:grid;grid-template-columns:1fr 1fr;gap:20px 30px}
.pet{border:4px solid #151515;padding:12px;background:#fff}
.pet .ph{height:230px;display:flex;align-items:center;justify-content:center;overflow:hidden;filter:grayscale(.05)}
.pet img{width:270px}
.pet .n{font:40px/1.1 'Archivo Black';margin:10px 0 4px}
.pet .l{font:26px/1.3 'Special Elite'}
.stamp{font:54px 'Permanent Marker';color:#e0143c;border:6px solid #e0143c;padding:0 16px;border-radius:10px;transform:rotate(-16deg);background:rgba(255,255,255,.85);box-shadow:0 4px 10px rgba(0,0,0,.3)}
.fee{left:0;width:940px;top:1215px;text-align:center;font:34px/1.3 'Special Elite'}
.fee b{font:52px 'Archivo Black'}
.tabs{left:0;top:1400px;width:940px;height:190px;display:flex;border-top:3px dashed #555}
.tabs div{flex:1;border-right:3px dashed #555;writing-mode:vertical-rl;transform:rotate(180deg);font:24px 'Special Elite';display:flex;align-items:center;justify-content:center;white-space:nowrap}
.tabs div:last-child{border-right:0}
.tabs .gone{background:#0a070d00;visibility:hidden}
.foot{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:3px;color:#fff}
</style></head><body><div id="c">
<div class="a fly">
  <div class="a h">ADOPT A<br>MONSTER<small>THEY NEED A HOME. (UR CLOSET)</small></div>
  <div class="a grid">${PETS.map(([s, n, l, bg]) => `<div class="pet"><div class="ph" style="background:${bg}"><img src="${d(s)}"></div><div class="n">${n}</div><div class="l">${l.join("<br>")}</div></div>`).join("")}</div>
  <div class="a fee">all monsters r vaccinated against posers.<br>adoption fee: <b>$22.99</b></div>
  <div class="a tabs">${Array.from({ length: 10 }, (_, i) => `<div class="${[2, 6].includes(i) ? "gone" : ""}">✂ LINK IN BIO</div>`).join("")}</div>
</div>
<div class="a tape" style="left:110px;top:70px;transform:rotate(-30deg)"></div>
<div class="a tape" style="left:820px;top:60px;transform:rotate(28deg)"></div>
<div class="a stamp" style="left:700px;top:1010px">1 ADOPTED!</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:260px;top:1705px;width:560px;filter:drop-shadow(0 0 16px rgba(255,47,160,.6))">
<div class="a foot" style="top:1868px">@XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  console.log("grid bottom", await p.evaluate(() => document.querySelector(".grid").getBoundingClientRect().bottom));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
