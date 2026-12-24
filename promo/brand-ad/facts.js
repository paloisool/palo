// "BROOTAL FACTS" nutrition-label ad for the Brootal Skeleton Zombie tee (1080 x 1920): the tee glowing at the top and a
// food-label style panel listing joke "nutrients". The design is private, so the output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py && python3 promo/new-tee/colors.py
//   node promo/brand-ad/facts.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/facts-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF";

// [name, amount, % daily value, bold?, indent?]
const ROWS = [
  ["Heads", "2", "200%", true],
  ["Chill", "0g", "0%", true],
  ["Slime", "a lot", "100%", true],
  ["Bones", "3", "", false, true],
  ["Skulls (not his)", "1", "", false, true],
  ["Scene Points", "666mg", "666%", true],
  ["Posers", "0mg", "0%", true],
  ["Drip", "∞", "999%", true],
];

const rows = ROWS.map(([n, a, p, b, ind]) => `<div class="row${ind ? " ind" : ""}"><span>${b ? `<b>${n}</b>` : n} ${a}</span><b>${p}</b></div>`).join("");

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Arimo:wght@400;700&family=Oswald:wght@500;700&family=Permanent+Marker&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(ellipse at 50% 22%,#1d4a0a 0,#0a1405 45%,#000 85%)}
.a{position:absolute}
#spl{inset:0;opacity:.14;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")});mix-blend-mode:screen}
.lab{left:150px;top:775px;width:780px;background:#fff;border:6px solid #000;padding:14px 26px 20px;box-sizing:border-box;font-family:Arimo;color:#000;
  transform:rotate(-1.5deg);box-shadow:0 0 0 10px rgba(155,255,46,.25),0 30px 60px rgba(0,0,0,.8)}
.h{font:86px/1 'Archivo Black';letter-spacing:-1px}
.th{border-bottom:2px solid #000}
.thick{border-bottom:22px solid #000}
.med{border-bottom:9px solid #000}
.ss{font:28px/1.35 Arimo;padding:6px 0}
.ss b{font-weight:700}
.cal{display:flex;justify-content:space-between;align-items:flex-end;padding:6px 0 4px}
.cal span{font:700 30px Arimo}
.cal big{font:76px/1 'Archivo Black'}
.dv{text-align:right;font:700 24px Arimo;padding:6px 0}
.row{display:flex;justify-content:space-between;font:30px/1.55 Arimo;border-top:2px solid #000}
.row.ind span{padding-left:34px}
.ing{font:22px/1.35 Arimo;padding-top:10px}
.note{font-family:'Permanent Marker'}
.foot{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:3px;color:#fff}
</style></head><body><div id="c">
<div id="spl" class="a"></div>
<img class="a" src="${d(NT + "/slime-zombie-purple.png")}" style="left:560px;top:120px;width:470px;transform:rotate(10deg);filter:drop-shadow(0 0 24px rgba(176,77,255,.75)) drop-shadow(0 16px 20px #000)">
<img class="a" src="${d(NT + "/slime-zombie-black.png")}" style="left:60px;top:80px;width:600px;transform:rotate(-6deg);filter:drop-shadow(0 0 26px rgba(155,255,46,.6)) drop-shadow(0 16px 20px #000)">

<div class="a lab">
  <div class="h">Brootal Facts</div>
  <div class="th"></div>
  <div class="ss">1 serving per closet (never enough)<br><b>Serving size</b> &nbsp;1 Brootal Skeleton Zombie tee</div>
  <div class="thick"></div>
  <div class="cal"><span>Amount per wear<br><b style="font-size:46px;font-family:'Archivo Black'">Chill</b></span><big>0</big></div>
  <div class="med"></div>
  <div class="dv">% Daily Value*</div>
  ${rows}
  <div class="med"></div>
  <div class="ing"><b>INGREDIENTS:</b> slime, bones, one (1) extra head, ur ex's tears, glitter (trace), 100% brootal.
  <b>COLORS:</b> black, purple. &nbsp;<b>PRICE:</b> $22.99<br>*not approved by ur mom.</div>
</div>

<div class="a note" style="left:680px;top:1735px;font-size:44px;color:${LIME};transform:rotate(-8deg);text-shadow:0 0 12px rgba(155,255,46,.8),3px 3px 0 #000">100% brootal</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:90px;top:1715px;width:500px;filter:drop-shadow(0 0 14px rgba(155,255,46,.6))">
<div class="a foot" style="top:1865px">LINK IN BIO · @XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  console.log("label ends at", Math.round(await p.evaluate(() => document.querySelector(".lab").getBoundingClientRect().bottom)));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
