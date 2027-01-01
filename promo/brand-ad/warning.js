// "WARNING: HIGHLY BROOTAL" hazard ad (1080 x 1920): caution tape, toxic green glow on the goblin and wolf tees,
// and a fake warning label ("side effects may include..."). Only uses the brand's own art, so the output is committed.
// run from repo root:
//   python3 promo/brand-ad/layers.py
//   node promo/brand-ad/warning.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/brand-ad/warning-ad.png"] = process.argv.slice(2);
const YEL = "#FFD400", TOX = "#7CFF2B", RED = "#E0102A";

const tape = (top, rot, text) => `<div class="a tape" style="top:${top}px;transform:rotate(${rot}deg)">
  <span>${Array(8).fill(text).join(" ✖ ")}</span></div>`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Oswald:wght@400;600;700&family=Metal+Mania&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;
  background:radial-gradient(ellipse at 50% 52%,#12300a 0,#071204 40%,#020401 75%,#000 100%)}
.a{position:absolute}
#grain{inset:0;opacity:.2;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}
.tape{left:-200px;width:1480px;height:78px;overflow:hidden;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.7);
  background:repeating-linear-gradient(45deg,${YEL} 0 40px,#111 40px 80px)}
.tape span{display:inline-block;margin-top:9px;padding:0 20px;background:${YEL};font:60px 'Bebas Neue';line-height:60px;color:#111;letter-spacing:3px}
.sign{left:140px;width:800px;text-align:center}
.tri{width:250px;height:220px;margin:0 auto;background:${YEL};clip-path:polygon(50% 0,100% 100%,0 100%);position:relative;
  filter:drop-shadow(0 0 20px rgba(255,212,0,.5))}
.tri b{position:absolute;left:0;right:0;top:56px;font:170px 'Bebas Neue';color:#111;line-height:1}
.warn{font:150px 'Bebas Neue';line-height:.9;color:${YEL};letter-spacing:6px;text-shadow:6px 6px 0 #000,0 0 30px rgba(255,212,0,.35)}
.high{font:118px 'Metal Mania';line-height:1;color:${TOX};-webkit-text-stroke:3px #0b2a00;text-shadow:0 0 18px ${TOX},0 0 40px ${TOX},5px 5px 0 #000}
.tee{filter:drop-shadow(0 0 22px ${TOX}) drop-shadow(0 0 55px rgba(124,255,43,.55)) drop-shadow(0 18px 30px #000)}
.label{left:90px;width:900px;background:#fff;border:8px solid #111;box-shadow:0 0 0 6px ${YEL},0 20px 40px #000;transform:rotate(-1.5deg);font-family:Oswald;color:#111}
.label h3{margin:0;background:#111;color:${YEL};font:62px 'Bebas Neue';letter-spacing:5px;text-align:center;padding:6px 0 0}
.label p{margin:12px 26px;font-size:27px;line-height:1.3}
.label p b{font-weight:700}
.label .row{display:flex;justify-content:space-between;border-top:4px solid #111;padding:10px 26px;font:600 30px Oswald}
.foot{left:0;width:1080px;text-align:center;font:600 32px Oswald;color:#fff;letter-spacing:3px;text-shadow:0 0 10px #000}
</style></head><body><div id="c">
${tape(40, -4, "CAUTION · HIGHLY BROOTAL")}

<div class="a sign" data-split="warning sign" style="top:160px">
  <div class="tri"><b>!</b></div>
  <div class="warn" style="margin-top:14px">WARNING</div>
  <div class="high">highly brootal</div>
</div>

<img class="a tee" alt="goblin tee" src="${d("promo/brootal-goblin-unisex.png")}" style="left:-10px;top:660px;width:560px;transform:rotate(-6deg)">
<img class="a tee" alt="wolf tee" src="${d("promo/wolf/brootal-wolf-unisex-blue.png")}" style="left:530px;top:670px;width:560px;transform:rotate(6deg)">

${tape(1300, 3, "DO NOT WEAR NEAR POSERS")}

<div class="a label" data-split="warning label" style="top:1415px">
  <h3>⚠ SIDE EFFECTS MAY INCLUDE</h3>
  <p>uncontrollable rawr-ing, thicker eyeliner, moshing in your bedroom, hating posers, saying <b>"stay brootal"</b> unironically, and getting asked <b>"where'd u get that shirt??"</b></p>
  <div class="row"><span>GOBLIN + WOLF TEES</span><span>$22.99</span></div>
</div>

<img class="a" alt="brootal kids logo" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:320px;top:1745px;width:440px;filter:drop-shadow(0 0 14px rgba(124,255,43,.7))">
<div class="a foot" style="top:1874px">LINK IN BIO · @XX_BROOTALKIDZ_XX</div>
<div id="grain" class="a"></div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  if (process.env.LAYERS) await require("./layers")(p, path.join(ROOT, process.env.LAYERS));
  await b.close();
  console.log("rendered", OUT);
})();
