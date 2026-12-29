// Clean, loud tee ad (1080 x 1920): the Goblin and Wolf tees huge with a neon glow on black, the green drippy
// lettering, price + handle. No jokes. Uses the user's lettering (private), so the output stays in the private folder.
// run from repo root:
//   node promo/brand-ad/tees-clean.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/tees-clean-ad.png"] = process.argv.slice(2);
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
.price{left:0;width:1080px;top:1640px;text-align:center;font:700 96px Oswald;letter-spacing:4px;color:${LIME};text-shadow:0 0 30px rgba(155,255,46,.6)}
.cta{left:0;width:1080px;top:1770px;text-align:center;font:500 40px Oswald;letter-spacing:8px}
.h{left:0;width:1080px;top:1835px;text-align:center;font:500 30px Oswald;letter-spacing:5px;color:#8e8e93}
</style></head><body><div id="c">
<div class="a glow" style="left:-80px;top:520px;width:640px;height:760px;background:rgba(176,77,255,.55)"></div>
<div class="a glow" style="left:520px;top:620px;width:640px;height:760px;background:rgba(40,245,255,.45)"></div>
<img class="a logo" src="${d("promo/source/private/lettering/brootal-kids-green.png")}">
<img class="a tee" src="${d("promo/brootal-goblin-unisex.png")}" style="--g:rgba(176,77,255,.85);left:-60px;top:380px;width:700px;transform:rotate(-6deg)">
<img class="a tee" src="${d("promo/wolf/brootal-wolf-unisex-blue.png")}" style="--g:rgba(40,245,255,.75);left:440px;top:560px;width:700px;transform:rotate(6deg)">
<div class="a lab" style="left:0;top:1230px;color:${PURP};text-shadow:0 0 18px ${PURP}">GOBLIN</div>
<div class="a lab" style="left:540px;top:1420px;color:${CYAN};text-shadow:0 0 18px ${CYAN}">WOLF</div>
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
