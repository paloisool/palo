// Tabloid front page ad (1080 x 1920): "THE DAILY BROOTAL" with a shock headline about the goblin and wolf tees,
// photo boxes with captions and fake side stories. Only uses the brand's own art, so the output is committed.
// run from repo root:
//   python3 promo/brand-ad/layers.py
//   node promo/brand-ad/tabloid.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/brand-ad/tabloid-ad.png"] = process.argv.slice(2);
const RED = "#D0101E", INK = "#141414";

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&family=Anton&family=Oswald:wght@400;600;700&family=Special+Elite&family=Metal+Mania&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#efe8d8;color:${INK}}
.a{position:absolute}
/* newsprint: grain + faint halftone dots + darker edges */
#paper{inset:0;opacity:.35;mix-blend-mode:multiply;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .35  0 0 0 .6 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>")}
#dots{inset:0;opacity:.07;background:radial-gradient(#000 1.2px,transparent 1.6px) 0 0/9px 9px}
#edge{inset:0;box-shadow:inset 0 0 140px rgba(90,60,20,.45)}
.mast{left:40px;width:1000px;text-align:center;border-bottom:6px double ${INK};padding-bottom:6px}
.mast h1{margin:0;font:132px 'UnifrakturMaguntia';line-height:1;color:${INK}}
.mast .info{display:flex;justify-content:space-between;font:600 24px Oswald;letter-spacing:2px;border-top:3px solid ${INK};padding-top:6px;margin-top:4px}
.extra{left:60px;top:250px;background:${RED};color:#fff;font:64px Anton;padding:2px 26px;transform:rotate(-4deg);letter-spacing:3px;box-shadow:4px 4px 0 ${INK}}
.head{left:40px;width:1000px;text-align:center;font:150px Anton;line-height:.92;text-transform:uppercase;letter-spacing:-1px}
.head em{font-style:normal;color:${RED}}
.deck{left:60px;width:960px;text-align:center;font:30px 'Special Elite';line-height:1.3}
.photo{width:470px;height:540px;background:#fff;border:3px solid ${INK};box-shadow:6px 6px 0 rgba(0,0,0,.25)}
.photo .ph{width:100%;height:470px;background:radial-gradient(circle at 50% 45%,#5a5a5a 0,#222 70%);display:flex;align-items:center;justify-content:center;overflow:hidden}
.photo .ph img{width:94%;filter:contrast(1.05)}
.photo .cap{font:600 22px Oswald;padding:8px 12px;line-height:1.2;border-top:3px solid ${INK}}
.photo .cap b{color:${RED}}
.cols{left:40px;width:1000px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:26px;border-top:4px solid ${INK};padding-top:14px}
.cols h4{margin:0 0 8px;font:38px Anton;line-height:1;text-transform:uppercase}
.cols p{margin:0;font:25px 'Special Elite';line-height:1.3}
.price{right:30px;width:200px;height:200px;border-radius:50%;background:${RED};color:#fff;text-align:center;
  display:flex;flex-direction:column;justify-content:center;transform:rotate(12deg);box-shadow:5px 5px 0 ${INK};border:5px dashed #fff}
.price span{font:600 24px Oswald;letter-spacing:2px}.price b{font:58px Anton;line-height:1}
.foot{left:40px;width:1000px;border-top:6px double ${INK};padding-top:12px;display:flex;justify-content:space-between;align-items:center;font:700 34px Oswald;letter-spacing:2px}
</style></head><body><div id="c">
<div class="a mast" style="top:30px">
  <h1>The Daily Brootal</h1>
  <div class="info"><span>VOL. XD · NO. 666</span><span>EST. 2008 (SPIRITUALLY)</span><span>PRICE: UR SOUL</span></div>
</div>
<div class="a extra">EXTRA! EXTRA!</div>

<div class="a head" style="top:330px">Scene kids<br>go <em>brootal</em></div>
<div class="a deck" style="top:640px">Goblin + wolf spotted on shirts everywhere. Experts say "it's giving 2008." Posers advised to stay indoors.</div>

<div class="a photo" style="left:40px;top:760px;transform:rotate(-2deg)">
  <div class="ph"><img src="${d("promo/brootal-goblin-unisex.png")}"></div>
  <div class="cap"><b>PICTURED:</b> the Brootal Goblin, last seen eating a skull. Witnesses "obsessed."</div>
</div>
<div class="a photo" style="left:570px;top:770px;transform:rotate(2deg)">
  <div class="ph"><img src="${d("promo/wolf/brootal-wolf-unisex-blue.png")}"></div>
  <div class="cap"><b>PICTURED:</b> the Brootal Wolf. Do not make eye contact. Do add to cart.</div>
</div>
<div class="a price" style="top:235px"><span>ONLY</span><b>$22.99</b><span>EACH</span></div>

<div class="a cols" style="top:1365px">
  <div><h4>Zip hoodies drop in 4 colors</h4><p>Pink, blue, green and red. Local emo "can't pick one," buys two.</p></div>
  <div><h4>Mom finds tee, screams</h4><p>"Is that an eyeball??" Yes. Yes it is. Story continues in ur closet.</p></div>
  <div><h4>Breaking: new tee in the works</h4><p>Sources say it's darker. More teeth. More brootal. Stay tuned.</p></div>
</div>

<div class="a" style="left:40px;top:1640px;width:1000px;height:160px;background:${INK};display:flex;align-items:center;justify-content:center">
  <img src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="height:140px">
</div>
<div class="a foot" style="top:1820px"><span>READ MORE: LINK IN BIO</span><span>@XX_BROOTALKIDZ_XX</span></div>
<div id="dots" class="a"></div><div id="paper" class="a"></div><div id="edge" class="a"></div>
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
