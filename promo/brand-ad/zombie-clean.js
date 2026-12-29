// Clean, loud Skeleton Zombie tee ad (1080 x 1920): the black + purple zombie tees huge with a neon glow on black, the green drippy
// lettering, price + handle. No jokes. Uses the user's lettering + zombie mockups (private), so the output stays in the private folder.
// run from repo root:
//   node promo/brand-ad/zombie-clean.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/zombie-clean-ad.png"] = process.argv.slice(2);
const LIME = "#9BFF2E", PURP = "#B04DFF", CYAN = "#28F5FF";

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000;color:#fff;font-family:Oswald}
.a{position:absolute}
.glow{border-radius:50%;filter:blur(90px)}
.tee{filter:drop-shadow(0 0 22px var(--g)) drop-shadow(0 0 60px var(--g)) drop-shadow(0 30px 30px #000)}
.logo{left:60px;top:90px;width:960px;filter:drop-shadow(5px 6px 0 #6a00c9) drop-shadow(0 0 24px rgba(0,255,56,.65))}
.lab{font:700 44px Oswald;letter-spacing:6px;text-align:center;width:540px}
.sk{left:0;width:1080px;text-align:center;font:700 62px Oswald;letter-spacing:10px;color:#fff;text-shadow:0 0 20px ${PURP},3px 3px 0 #000}
.new{left:0;width:1080px;top:1530px;text-align:center;font:700 52px Oswald;letter-spacing:14px;color:${PURP};text-shadow:0 0 18px ${PURP}}
.price{left:0;width:1080px;top:1640px;text-align:center;font:700 96px Oswald;letter-spacing:4px;color:${LIME};text-shadow:0 0 30px rgba(155,255,46,.6)}
.cta{left:0;width:1080px;top:1770px;text-align:center;font:500 40px Oswald;letter-spacing:8px}
.h{left:0;width:1080px;top:1835px;text-align:center;font:500 30px Oswald;letter-spacing:5px;color:#8e8e93}
</style></head><body><div id="c">
<div class="a glow" style="left:-80px;top:520px;width:640px;height:760px;background:rgba(176,77,255,.55)"></div>
<div class="a glow" style="left:520px;top:620px;width:640px;height:760px;background:rgba(0,255,90,.35)"></div>
<img class="a logo" src="${d("promo/source/private/lettering/brootal-kids-green.png")}">
<div class="a sk" style="top:300px">SKELETON ZOMBIE</div>
<img class="a tee" src="${d("promo/source/private/zombie/zombie-purple-cut.png")}" style="--g:rgba(176,77,255,.85);left:-30px;top:420px;width:600px;transform:rotate(-6deg)">
<img class="a tee" src="${d("promo/source/private/zombie/zombie-black-cut.png")}" style="--g:rgba(0,255,90,.7);left:500px;top:640px;width:600px;transform:rotate(6deg)">
<div class="a lab" style="left:0;top:1110px;color:${PURP};text-shadow:0 0 18px ${PURP}">PURPLE</div>
<div class="a lab" style="left:540px;top:1335px;color:${LIME};text-shadow:0 0 18px ${LIME}">BLACK</div>
<div class="a new" >NEW DROP</div>
<div class="a price">$22.99</div>
<div class="a cta">LINK IN BIO</div>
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
