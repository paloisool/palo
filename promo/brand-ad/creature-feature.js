// Old horror movie poster ad (1080 x 1920): "THEY CAME FROM THE SCENE!" with the goblin and wolf tees as the monsters,
// fake movie credits and "RATED B FOR BROOTAL". Only uses the brand's own art, so the output can be committed.
// run from repo root:
//   python3 promo/brand-ad/layers.py
//   node promo/brand-ad/creature-feature.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/brand-ad/creature-feature-ad.png"] = process.argv.slice(2);
const RED = "#E0102A", YEL = "#FFD23F", LIME = "#39FF14", CYAN = "#28F5FF";

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Creepster&family=Bebas+Neue&family=Oswald:wght@300;500;700&family=Metal+Mania&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;
  background:radial-gradient(ellipse at 50% 42%,#5a0010 0,#2a0007 38%,#0b0002 70%,#000 100%)}
.a{position:absolute}
/* old paper grain + vignette on top of everything */
#grain{inset:0;opacity:.22;mix-blend-mode:overlay;pointer-events:none;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}
#vig{inset:0;box-shadow:inset 0 0 160px 20px #000;pointer-events:none}
.rays{left:-460px;top:-200px;width:2000px;height:2000px;opacity:.16;
  background:repeating-conic-gradient(from 0deg at 50% 50%,#ff2a45 0 4deg,transparent 4deg 12deg)}
.pres{left:0;width:1080px;text-align:center;font:500 44px Oswald;letter-spacing:14px;color:#ddd;text-shadow:0 0 10px #000}
.title{left:0;width:1080px;text-align:center;font-family:Creepster;line-height:.9;color:${YEL};
  -webkit-text-stroke:4px #3a0000;text-shadow:6px 8px 0 ${RED},10px 14px 0 #000,0 0 40px rgba(255,40,60,.6);transform:rotate(-3deg)}
.mon{filter:drop-shadow(0 0 30px var(--g)) drop-shadow(0 20px 30px #000)}
.band{left:-40px;width:1160px;height:96px;background:${RED};transform:rotate(-4deg);box-shadow:0 10px 30px #000;
  font:96px 'Bebas Neue';line-height:100px;text-align:center;color:#fff;letter-spacing:6px;text-shadow:4px 4px 0 #000}
.credits{left:60px;width:960px;text-align:center;font:300 28px Oswald;color:#ccc;line-height:1.45;letter-spacing:2px;text-transform:uppercase}
.credits b{font-weight:700;color:#fff;font-size:34px;letter-spacing:3px}
.rated{left:70px;width:250px;border:5px solid #fff;color:#fff;font:700 24px Oswald;text-align:center;padding:8px 6px;line-height:1.1;background:#000}
.rated big{display:block;font:110px 'Bebas Neue';line-height:.9}
.now{left:350px;width:660px;text-align:center;font:104px 'Bebas Neue';color:${YEL};letter-spacing:4px;text-shadow:5px 5px 0 ${RED},8px 8px 0 #000}
.handle{left:350px;width:660px;text-align:center;font:500 34px Oswald;color:#fff;letter-spacing:3px}
</style></head><body><div id="c">
<div class="a rays"></div>
<div class="a pres" style="top:60px">BROOTAL KIDS PRESENTS</div>
<div class="a title" style="top:140px;font-size:170px">THEY CAME<br>FROM THE<br>SCENE!</div>

<img class="a mon" src="${d("promo/brootal-goblin-unisex.png")}" style="--g:${LIME};left:-10px;top:720px;width:560px;transform:rotate(-6deg)">
<img class="a mon" src="${d("promo/wolf/brootal-wolf-unisex-blue.png")}" style="--g:${CYAN};left:530px;top:730px;width:560px;transform:rotate(6deg)">

<div class="a band" style="top:1400px">WEAR THEM IF YOU DARE</div>

<div class="a credits" style="top:1540px">
  starring <b>THE BROOTAL GOBLIN</b><br>and <b>THE BROOTAL WOLF</b><br>
  with 4 zip hoodies in pink · blue · green · red<br>
  costumes by brootal kids · no merch is safe
</div>
<div class="a rated" style="top:1745px"><big>B</big>RATED B FOR BROOTAL</div>
<div class="a now" style="top:1738px">NOW SHOWING</div>
<div class="a handle" style="top:1848px">LINK IN BIO · @XX_BROOTALKIDZ_XX</div>
<div id="vig" class="a"></div><div id="grain" class="a"></div>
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
