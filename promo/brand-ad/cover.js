// TikTok cover for the beat edit (1080 x 1920): goblin and wolf stills from the user's own clips on a diagonal split,
// the logo and "IN REAL LIFE" across the middle (kept inside the 3:4 profile-grid crop). Stills are private, so the
// output stays private.
// run from repo root:
//   for s in 0.8 1.6; do ffmpeg -ss $s -i promo/source/private/ref/ref2.mp4 -frames:v 1 promo/source/private/cover/gob-$s.png;
//     ffmpeg -ss $s -i promo/source/private/ref/ref1.mp4 -frames:v 1 promo/source/private/cover/wolf-$s.png; done
//   node promo/brand-ad/cover.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/cover.png"] = process.argv.slice(2);
const C = "promo/source/private/cover";

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&family=Oswald:wght@700&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000}
.a{position:absolute}
.ph{inset:0;background-repeat:no-repeat;filter:saturate(1.3) contrast(1.1)}
#g{background:url(${d(C + "/gob-0.8.png")}) 0 -60px/1080px auto no-repeat,#5a1fa8;clip-path:polygon(0 0,100% 0,100% 36%,0 60%)}
#w{background:url(${d(C + "/wolf-1.6.png")}) 30% 760px/1180px auto no-repeat,#9aa3b5;clip-path:polygon(0 68%,100% 44%,100% 100%,0 100%)}
.band{left:-60px;width:1200px;top:870px;height:300px;background:#000;transform:rotate(-12.5deg);box-shadow:0 0 0 8px #9BFF2E,0 0 50px rgba(155,255,46,.6)}
.irl{left:0;width:1080px;top:1010px;text-align:center;font:130px/1 'Rubik Wet Paint';color:#fff;-webkit-text-stroke:6px #000;paint-order:stroke fill;
  text-shadow:8px 8px 0 #B04DFF,0 0 30px rgba(0,0,0,.8);transform:rotate(-12.5deg)}
</style></head><body><div id="c">
<div id="g" class="a ph"></div><div id="w" class="a ph"></div>
<div class="a band"></div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:210px;top:835px;width:660px;transform:rotate(-12.5deg);filter:drop-shadow(0 0 16px rgba(155,255,46,.7))">
<div class="a irl">IN REAL LIFE</div>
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
