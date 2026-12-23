// Instagram/TikTok story for the Brootal Skeleton Zombie tee (1080 x 1920): "NEW TEE OUT!!", black vs purple,
// with an empty dashed spot for the app's poll sticker. Top 220px and bottom 250px kept light for the app's buttons.
// The design is private, so the output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py && python3 promo/new-tee/colors.py && python3 promo/new-tee/recolor-title.py
//   node promo/brand-ad/zombie-story.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/zombie-story.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF";

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&family=Press+Start+2P&family=Oswald:wght@500;700&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000}
.a{position:absolute}
.half{top:0;height:1920px;width:540px}
#l{left:0;background:radial-gradient(ellipse at 50% 55%,#173d06 0,#050a02 60%,#000 90%)}
#r{left:540px;background:radial-gradient(ellipse at 50% 55%,#3a1466 0,#12061f 60%,#000 90%)}
#spl{inset:0;opacity:.14;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")});mix-blend-mode:screen}
.split{left:532px;top:620px;width:16px;height:740px;background:linear-gradient(${LIME},#fff,${PURP});box-shadow:0 0 20px #fff;transform:rotate(4deg)}
.out{left:0;width:1080px;text-align:center;font-family:'Rubik Wet Paint';font-size:128px;line-height:1;color:#fff;
  text-shadow:0 0 16px ${PURP},0 0 36px ${PURP},6px 6px 0 #000}
.q{left:0;width:1080px;text-align:center;font:500 54px Oswald;letter-spacing:3px;line-height:1;color:#fff;
  text-shadow:0 0 16px ${PURP},0 0 34px ${PURP},5px 5px 0 #000}
.q b{color:${LIME};font-weight:400;text-shadow:0 0 16px ${LIME},5px 5px 0 #000}
.q i{color:${PURP};font-style:normal;text-shadow:0 0 18px ${PURP},5px 5px 0 #000}
.tee{filter:drop-shadow(0 0 24px var(--g)) drop-shadow(0 0 54px var(--g)) drop-shadow(0 18px 26px #000)}
.lab{width:540px;text-align:center;font:700 62px Oswald;letter-spacing:10px}
.vs{left:470px;top:900px;width:140px;height:140px;border-radius:50%;background:#000;border:5px solid #fff;
  font:34px/140px 'Press Start 2P';color:#fff;text-align:center;box-shadow:0 0 26px #fff,0 0 50px ${PURP}}
.poll{left:190px;top:1470px;width:700px;height:290px;border:5px dashed rgba(255,255,255,.55);border-radius:28px;
  display:flex;align-items:center;justify-content:center;font:500 34px Oswald;letter-spacing:4px;color:rgba(255,255,255,.6)}
.foot{left:0;width:1080px;text-align:center;font:500 36px Oswald;letter-spacing:4px;color:#fff;text-shadow:0 0 10px #000}
</style></head><body><div id="c">
<div id="l" class="a half"></div><div id="r" class="a half"></div><div id="spl" class="a"></div>

${fs.existsSync(path.join(ROOT, NT + "/title-new-tee-out-lime.png"))
  ? `<img class="a" src="${d(NT + "/title-new-tee-out-lime.png")}" style="left:70px;top:185px;width:940px;filter:drop-shadow(0 0 3px #0b3a00) drop-shadow(6px 7px 0 #000) drop-shadow(0 0 26px rgba(176,77,255,.9))">`
  : `<div class="a out" style="top:190px">NEW TEE OUT!!</div>`}
<img class="a" src="${d(NT + "/title-brootal-skeleton-lime.png")}" style="left:190px;top:372px;width:700px;filter:drop-shadow(4px 5px 0 #000) drop-shadow(0 0 16px rgba(155,255,46,.7))">
<img class="a" src="${d(NT + "/title-zombie-lime.png")}" style="left:330px;top:460px;width:420px;filter:drop-shadow(4px 5px 0 #000) drop-shadow(0 0 16px rgba(155,255,46,.7))">
<div class="a q" style="top:1385px">which one r u getting?</div>

<div class="a split"></div>
<img class="a tee" src="${d(NT + "/slime-zombie-black.png")}" style="--g:rgba(155,255,46,.55);left:-30px;top:610px;width:560px;transform:rotate(-4deg)">
<img class="a tee" src="${d(NT + "/slime-zombie-purple.png")}" style="--g:rgba(176,77,255,.7);left:540px;top:610px;width:560px;transform:rotate(4deg)">
<div class="a vs">VS</div>

<div class="a lab" style="left:0;top:1290px;color:${LIME};text-shadow:0 0 16px ${LIME}">BLACK</div>
<div class="a lab" style="left:540px;top:1290px;color:${PURP};text-shadow:0 0 18px ${PURP}">PURPLE</div>

${process.env.BOX !== "1" ? "" : `<div class="a poll">${process.env.GUIDE === "0" ? "" : "put the poll sticker here"}</div>`}
<div class="a foot" style="top:1790px">$22.99 · link in bio</div>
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
