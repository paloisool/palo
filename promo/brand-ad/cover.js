// TikTok cover for the beat edit (1080 x 1920): the goblin and wolf tee mockups on a checker background with the logo
// and the user's "IN REAL LIFE" lettering (private) on a slanted band across the middle (kept inside the 3:4 profile-grid crop).
// run from repo root:
//   node promo/brand-ad/cover.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
// LINE=stay puts the Stay Brootal lettering under the logo instead of "IN REAL LIFE"
const LINE = process.env.LINE || "irl";
const [OUT = LINE === "stay" ? "promo/source/private/cover-stay.png" : "promo/source/private/cover.png"] = process.argv.slice(2);

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&family=Oswald:wght@700&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000}
.a{position:absolute}
#bg{inset:0;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")});opacity:.5}
.tee{width:760px;filter:drop-shadow(0 0 30px var(--g)) drop-shadow(0 20px 24px #000)}
.band{left:-60px;width:1200px;top:845px;height:380px;background:#000;transform:rotate(-12.5deg);box-shadow:0 0 0 8px #9BFF2E,0 0 50px rgba(155,255,46,.6)}
.grp{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.grp img{display:block}
.irl{left:0;width:1080px;top:1010px;text-align:center;font:130px/1 'Rubik Wet Paint';color:#fff;-webkit-text-stroke:6px #000;paint-order:stroke fill;
  text-shadow:8px 8px 0 #B04DFF,0 0 30px rgba(0,0,0,.8);transform:rotate(-12.5deg)}
</style></head><body><div id="c">
<div id="bg" class="a"></div>
<img class="a tee" src="${d("promo/brootal-goblin-unisex.png")}" style="--g:rgba(155,255,46,.6);left:-20px;top:30px;transform:rotate(-8deg)">
<img class="a tee" src="${d("promo/wolf/brootal-wolf-unisex-blue.png")}" style="--g:rgba(40,245,255,.6);left:340px;top:1040px;transform:rotate(7deg)">
<div class="a band"><div class="grp">
<img src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="width:520px;filter:drop-shadow(0 0 16px rgba(155,255,46,.7))">
${LINE === "stay" ? `<img src="${d("promo/source/private/gen/stay-brootal-clean.png")}" style="width:660px;margin-top:-6px">` : `<img src="${d("promo/source/private/lettering/in-real-life.png")}" style="width:800px;margin-top:4px;filter:drop-shadow(3px 0 0 #000) drop-shadow(-3px 0 0 #000) drop-shadow(0 3px 0 #000) drop-shadow(0 -3px 0 #000) drop-shadow(0 0 18px rgba(255,0,255,.6))">`}
</div></div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
