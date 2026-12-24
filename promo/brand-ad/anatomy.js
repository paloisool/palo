// "Anatomy of a Brootal Skeleton Zombie" ad (1080 x 1920): an old science chart on graph paper, the black tee in the
// middle, labels with leader lines pointing at parts of the print. The design is private, so the output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py && python3 promo/new-tee/colors.py
//   node promo/brand-ad/anatomy.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/anatomy-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";

// the tee: mockup is 900 wide, the print sits at (232, 100) and is 436 wide; the design file is 1455 wide
const TEE = { x: 150, y: 400, w: 780 };
const k = TEE.w / 900, ds = 436 / 1455;
const at = (dx, dy) => [TEE.x + k * (232 + ds * dx), TEE.y + k * (100 + ds * dy)];

// [label, sub, point on the design (design px), label side, label y]
const LABELS = [
  ["HEAD #1", "tired. so tired.", [690, 700], "L", 600],
  ["BONE", "decorative", [800, 420], "R", 430],
  ["HEAD #2", "has opinions", [1140, 640], "R", 600],
  ["HAND", "reaching for ur cart", [230, 1000], "L", 790],
  ["RIBS", "visible. on purpose.", [820, 1060], "R", 900],
  ["SKULL", "not his", [900, 1660], "R", 1080],
  ["SLIME", "100% organic", [470, 1730], "L", 1020],
];

function labels() {
  let svg = "", html = "";
  for (const [name, sub, p, side, ly] of LABELS) {
    const [px, py] = at(...p);
    const lx = side === "L" ? 250 : 830;
    svg += `<path d="M${px} ${py} L${side === "L" ? lx + 4 : lx - 4} ${ly + 30}" stroke="#fff" stroke-width="7" fill="none" opacity=".9"/><path d="M${px} ${py} L${side === "L" ? lx + 4 : lx - 4} ${ly + 30}" stroke="#c4122f" stroke-width="3.5" fill="none"/>
            <circle cx="${px}" cy="${py}" r="10" fill="#c4122f" stroke="#fff" stroke-width="4"/>`;
    html += `<div class="a lab" style="${side === "L" ? `right:${1080 - lx}px;text-align:right` : `left:${lx}px`};top:${ly}px">
      <b>${name}</b><span>${sub}</span></div>`;
  }
  return `<svg class="a" width="1080" height="1920" style="left:0;top:0">${svg}</svg>${html}`;
}

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Special+Elite&family=Oswald:wght@500;700&family=Permanent+Marker&family=UnifrakturMaguntia&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;
  background:repeating-linear-gradient(0deg,transparent 0 39px,rgba(40,90,170,.16) 39px 41px),
             repeating-linear-gradient(90deg,transparent 0 39px,rgba(40,90,170,.16) 39px 41px),
             radial-gradient(ellipse at 50% 45%,#f4efdc 0,#e6dcbd 70%,#cbbd94 100%)}
#c::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 140px rgba(90,60,20,.45);pointer-events:none}
.a{position:absolute}
.fig{left:0;width:1080px;text-align:center;font:34px 'Special Elite';color:#1c2a4a;letter-spacing:4px}
.ttl{left:0;width:1080px;text-align:center;font:92px/1 UnifrakturMaguntia;color:#1b1b1b}
.ttl2{left:0;width:1080px;text-align:center;font:700 62px Oswald;letter-spacing:8px;color:#c4122f}
.rule{left:90px;width:900px;height:0;border-top:4px double #1c2a4a}
.lab{width:240px;font-family:'Special Elite';color:#1b1b1b;background:rgba(244,239,220,.88);padding:4px 8px;box-sizing:border-box;border:2px solid #1c2a4a}
.lab b{display:block;font:700 30px Oswald;letter-spacing:2px;color:#1c2a4a}
.lab span{font-size:23px;line-height:1.15}
.note{font-family:'Permanent Marker';color:#c4122f}
.avail{left:90px;top:1420px;width:900px;border:3px solid #1c2a4a;padding:18px 24px;box-sizing:border-box;font:28px/1.4 'Special Elite';color:#1b1b1b;background:rgba(244,239,220,.7)}
.avail b{font:700 32px Oswald;letter-spacing:3px;color:#1c2a4a}
.sw{display:inline-block;width:34px;height:34px;border:3px solid #1c2a4a;vertical-align:-8px;margin:0 6px 0 14px}
.foot{left:0;width:1080px;text-align:center;font:500 32px Oswald;letter-spacing:3px;color:#1c2a4a}
</style></head><body><div id="c">
<div class="a fig" style="top:70px">— FIG. 003 —</div>
<div class="a ttl" style="top:120px">Anatomy of a</div>
<div class="a ttl2" style="top:225px">BROOTAL SKELETON ZOMBIE</div>
<div class="a rule" style="top:315px"></div>

<img class="a" src="${d(NT + "/slime-zombie-black.png")}" style="left:${TEE.x}px;top:${TEE.y}px;width:${TEE.w}px;filter:drop-shadow(0 14px 18px rgba(60,40,10,.45))">
${labels()}

<div class="a note" style="left:600px;top:1320px;font-size:40px;transform:rotate(-6deg)">2 heads &gt; 1 head</div>

<div class="a avail">
  <b>SPECIMEN AVAILABLE IN:</b><span class="sw" style="background:#1c1c1e"></span>BLACK<span class="sw" style="background:#54348c"></span>PURPLE<br>
  <b>HABITAT:</b> ur closet &nbsp;·&nbsp; <b>DIET:</b> posers &nbsp;·&nbsp; <b>PRICE:</b> $22.99
</div>

<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:270px;top:1605px;width:540px;filter:drop-shadow(0 4px 4px rgba(0,0,0,.35))">
<div class="a foot" style="top:1840px">LINK IN BIO · @XX_BROOTALKIDZ_XX</div>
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
