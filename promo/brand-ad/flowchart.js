// "WHICH BROOTAL TEE R U?" flowchart ad (1080 x 1920): three yes/no questions branching down to the four tees
// (black zombie, purple zombie, wolf, goblin), neon arrows on the checker background, "comment ur result" at the end.
// Uses the private zombie-tee mockups, so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/flowchart.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/flowchart-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PINK = "#FF2FA0", CYAN = "#28F5FF", PURP = "#B04DFF", YEL = "#FFE53B";

// question boxes: [x center, y top, text, color]
const Q = [[540, 300, "do u have more than<br>one personality?", YEL], [270, 640, "emo or scene?", PINK], [810, 640, "do u bite?", CYAN]];
// results: [x center, img, name, color]
const R = [[140, NT + "/slime-zombie-black.png", "ZOMBIE<br>(BLACK)", LIME], [400, NT + "/slime-zombie-purple.png", "ZOMBIE<br>(PURPLE)", PURP],
  [680, "promo/wolf/brootal-wolf-unisex-blue.png", "WOLF", CYAN], [940, "promo/brootal-goblin-unisex.png", "GOBLIN", LIME]];
const RY = 1010; // result row top
// arrows: [x1,y1,x2,y2,label,color]
const A = [[470, 430, 290, 630, "YES", LIME], [610, 430, 790, 630, "NO", PINK],
  [220, 740, 150, RY - 10, "emo", LIME], [320, 740, 390, RY - 10, "scene", PURP],
  [760, 740, 690, RY - 10, "YES", CYAN], [860, 740, 930, RY - 10, "no. i eat\neyeballs", LIME]];

const arrows = A.map(([x1, y1, x2, y2, l, c]) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const lines = l.split("\n").map((t, i, a) => `<tspan x="${mx + (x2 > x1 ? 30 : -30)}" dy="${i ? 34 : -((a.length - 1) * 17)}">${t}</tspan>`).join("");
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="7" stroke-linecap="round" marker-end="url(#h${c.slice(1)})" filter="url(#gl)"/>
    <text y="${my}" text-anchor="${x2 > x1 ? "start" : "end"}" fill="${c}" font-family="Permanent Marker" font-size="34" stroke="#000" stroke-width="6" paint-order="stroke">${lines}</text>`;
}).join("");
const markers = [...new Set(A.map((a) => a[5]))].map((c) => `<marker id="h${c.slice(1)}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join("");

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&family=Oswald:wght@500;700&family=Permanent+Marker&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#0b0710}
#bg{inset:0;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")});opacity:.35}
#vg{inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(80,20,110,.35),rgba(0,0,0,.85) 80%)}
.a{position:absolute}
.title{left:0;width:1080px;top:60px;text-align:center;font:100px/1.02 'Rubik Wet Paint';color:#fff;-webkit-text-stroke:5px #000;paint-order:stroke fill;text-shadow:7px 7px 0 ${PINK}}
.title b{color:${LIME};font-weight:400}
.q{transform:translateX(-50%);background:#fff;border:6px solid #000;border-radius:20px;padding:16px 30px;font:44px/1.1 'Permanent Marker';color:#111;text-align:center;white-space:nowrap}
.r{transform:translateX(-50%);width:250px;text-align:center}
.r .ph{width:240px;height:270px;margin:0 auto;border-radius:18px;border:5px solid var(--c);box-shadow:0 0 24px var(--c);background:rgba(15,10,22,.85);display:flex;align-items:center;justify-content:center;overflow:hidden}
.r img{width:270px}
.r div.n{margin-top:12px;font:38px/1.05 'Rubik Wet Paint';color:var(--c);-webkit-text-stroke:3px #000;paint-order:stroke fill}
.cta{left:0;width:1080px;top:1470px;text-align:center;font:64px 'Permanent Marker';color:${YEL};text-shadow:4px 4px 0 #000;transform:rotate(-2deg)}
.price{left:0;width:1080px;top:1580px;text-align:center;font:700 40px Oswald;color:#fff;letter-spacing:5px}
.foot{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:3px;color:#fff}
</style></head><body><div id="c">
<div id="bg" class="a"></div><div id="vg" class="a"></div>
<div class="a title">WHICH <b>BROOTAL</b><br>TEE R U?</div>
<svg class="a" style="left:0;top:0" width="1080" height="1920"><defs>${markers}<filter id="gl"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>${arrows}</svg>
${Q.map(([x, y, t, c]) => `<div class="a q" style="left:${x}px;top:${y}px;box-shadow:0 0 0 4px ${c},0 0 30px ${c}">${t}</div>`).join("")}
${R.map(([x, s, n, c]) => `<div class="a r" style="left:${x}px;top:${RY}px;--c:${c}"><div class="ph"><img src="${d(s)}"></div><div class="n">${n}</div></div>`).join("")}
<div class="a cta">comment ur result 👇</div>
<div class="a price">$22.99 EACH · LINK IN BIO</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:260px;top:1690px;width:560px;filter:drop-shadow(0 0 16px rgba(255,47,160,.6))">
<div class="a foot" style="top:1868px">@XX_BROOTALKIDZ_XX</div>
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
