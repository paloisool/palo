// Graveyard ad for the Skeleton Zombie tee (1080 x 1920): full moon, fog, the purple + black zombie tees rising out
// of the dirt behind a tombstone ("R.I.P. UR BORING CLOSET"). Built from CSS/SVG shapes plus the user's lettering +
// zombie mockups (private), so the output stays in the private folder.
// run from repo root:
//   node promo/brand-ad/zombie-grave.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/zombie-grave-ad.png"] = process.argv.slice(2);
const LIME = "#9BFF2E", PURP = "#B04DFF", GREEN = "#00FF5A";

// grass blades along the top of the dirt mound
let grass = "";
for (let x = 0; x <= 1080; x += 14) {
  const y = 1300 + 40 * Math.pow((x - 540) / 540, 2) * 1.6;
  const h = 18 + ((x * 37) % 23);
  grass += `M${x - 6},${y + 12} L${x + ((x * 13) % 9) - 4},${y - h} L${x + 6},${y + 12} Z `;
}
const mound = `M0,${1300 + 64} Q540,1236 1080,${1300 + 64} L1080,1920 L0,1920 Z`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Metal+Mania&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;color:#fff;font-family:Oswald;
  background:linear-gradient(#050210 0%,#140726 45%,#0a1a0e 75%,#000 100%)}
.a{position:absolute}
.moon{left:760px;top:420px;width:250px;height:250px;border-radius:50%;
  background:radial-gradient(circle at 40% 38%,#f4ffe6,#cfe9b8 55%,#9fc48a);box-shadow:0 0 80px rgba(200,255,170,.55),0 0 200px rgba(155,255,46,.25)}
.crater{position:absolute;border-radius:50%;background:rgba(110,140,95,.35)}
.star{position:absolute;width:4px;height:4px;border-radius:50%;background:#fff;opacity:.7}
.logo{left:60px;top:70px;width:960px;filter:drop-shadow(5px 6px 0 #6a00c9) drop-shadow(0 0 24px rgba(0,255,56,.65))}
.title{left:0;width:1080px;top:290px;text-align:center;font:700 60px Oswald;letter-spacing:10px;text-shadow:0 0 20px ${PURP},3px 3px 0 #000}
.tee{filter:drop-shadow(0 0 22px var(--g)) drop-shadow(0 0 60px var(--g))}
.fog{border-radius:50%;filter:blur(50px)}
.stone{left:300px;top:830px;width:480px;height:640px;border-radius:240px 240px 14px 14px;
  background:linear-gradient(135deg,#8d8f97,#5d5f67 55%,#3c3d44);box-shadow:inset -18px -10px 0 rgba(0,0,0,.25),inset 10px 10px 0 rgba(255,255,255,.12),0 0 40px rgba(0,0,0,.8);
  text-align:center;color:#2a2b30}
.stone .rip{font:400 120px Metal Mania;margin-top:90px;text-shadow:2px 2px 0 rgba(255,255,255,.25),-1px -1px 0 rgba(0,0,0,.5)}
.stone .l{font:700 44px/1.15 Oswald;letter-spacing:3px;text-shadow:2px 2px 0 rgba(255,255,255,.22),-1px -1px 0 rgba(0,0,0,.5)}
.stone .y{font:500 34px Oswald;letter-spacing:4px;margin-top:22px;text-shadow:2px 2px 0 rgba(255,255,255,.22)}
.crack{position:absolute;left:330px;top:40px}
.moss{position:absolute;bottom:0;left:0;right:0;height:70px;border-radius:0 0 14px 14px;background:linear-gradient(transparent,rgba(60,140,40,.7))}
.price{left:0;width:1080px;top:1560px;text-align:center;font:700 92px Oswald;letter-spacing:4px;color:${LIME};text-shadow:0 0 30px rgba(155,255,46,.6)}
.cta{left:0;width:1080px;top:1690px;text-align:center;font:500 40px Oswald;letter-spacing:8px}
.h{left:0;width:1080px;top:1770px;text-align:center;font:500 30px Oswald;letter-spacing:5px;color:#9a9aa3}
.lab{font:700 38px Oswald;letter-spacing:6px}
</style></head><body><div id="c">
${Array.from({ length: 45 }, (_, i) => `<div class="star" style="left:${(i * 197) % 1060}px;top:${40 + ((i * 131) % 720)}px;opacity:${0.3 + ((i * 7) % 7) / 10}"></div>`).join("")}
<div class="a moon"><div class="crater" style="left:70px;top:80px;width:50px;height:50px"></div><div class="crater" style="left:170px;top:150px;width:70px;height:70px"></div><div class="crater" style="left:110px;top:200px;width:35px;height:35px"></div></div>
<img class="a logo" src="${d("promo/source/private/lettering/brootal-kids-green.png")}">
<div class="a title">SKELETON ZOMBIE</div>
<div class="a fog" style="left:-100px;top:1100px;width:700px;height:300px;background:rgba(0,255,90,.18)"></div>
<div class="a fog" style="left:500px;top:1150px;width:700px;height:300px;background:rgba(176,77,255,.2)"></div>
<img class="a tee" src="${d("promo/source/private/zombie/zombie-purple-cut.png")}" style="--g:rgba(176,77,255,.8);left:-50px;top:700px;width:600px;transform:rotate(-10deg)">
<img class="a tee" src="${d("promo/source/private/zombie/zombie-black-cut.png")}" style="--g:rgba(0,255,90,.65);left:530px;top:760px;width:600px;transform:rotate(10deg)">
<div class="a stone">
  <svg class="crack" width="80" height="200" viewBox="0 0 80 200"><path d="M40 0 L25 50 L50 85 L30 140 L45 200" stroke="#2a2b30" stroke-width="5" fill="none"/></svg>
  <div class="rip">R.I.P.</div>
  <div class="l">UR BORING<br>CLOSET</div>
  <div class="y">2009 – 2026</div>
  <div class="moss"></div>
</div>
<svg class="a" style="left:0;top:0" width="1080" height="1920" viewBox="0 0 1080 1920">
  <path d="${mound}" fill="#0b0806"/>
  <path d="${grass}" fill="#0f2a0c"/>
  <ellipse cx="540" cy="1420" rx="330" ry="40" fill="#1a110b"/>
</svg>
<div class="a lab" style="left:40px;top:1430px;color:${PURP};text-shadow:0 0 18px ${PURP}">PURPLE</div>
<div class="a lab" style="right:40px;top:1430px;color:${LIME};text-shadow:0 0 18px ${LIME}">BLACK</div>
<div class="a price">$22.99</div>
<div class="a cta">RISING NOW · LINK IN BIO</div>
<div class="a h">@XX_BROOTALKIDZ_XX</div>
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
