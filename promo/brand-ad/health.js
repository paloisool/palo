// Health-summary phone-screen ad (1080 x 1920): a generic dark-mode health/fitness "Today" summary where every stat
// is a scene joke about the zombie tee. Generic UI, no real app branding. Uses the private zombie-tee mockups, so the
// output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/health.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/health-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF", PINK = "#FF2FA0", CYAN = "#28F5FF";

// simple bar sparkline: heights 0..1
const bars = (hs, col) => `<div class="bars">${hs.map((h) => `<i style="height:${Math.round(h * 100)}%;background:${col}"></i>`).join("")}</div>`;
// heart-rate line with a spike
const line = `<svg viewBox="0 0 300 90" width="300" height="90"><polyline fill="none" stroke="${PINK}" stroke-width="5" stroke-linejoin="round"
  points="0,70 40,68 80,72 120,66 150,70 165,10 180,80 195,62 230,66 270,64 300,66"/></svg>`;

const CARDS = [
  ["🤘", "Moshpit Steps", PINK, "14,203", "steps", "+900% vs a normal person", bars([.2, .3, .25, .4, .35, .9, 1], PINK)],
  ["💓", "Heart Rate", PURP, "181", "bpm", "spiked when the zombie tee dropped", line],
  ["🌙", "Sleep", CYAN, "2h 11m", "", "woke up at 3:33 to check tracking", bars([.6, .1, .05, .1, .7, .2, .1], CYAN)],
  ["🦇", "Headbangs", LIME, "666", "today", "personal best 🏆", bars([.3, .5, .4, .6, .8, .7, 1], LIME)],
];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000;font-family:Inter;color:#fff}
.a{position:absolute}
.sb{left:60px;right:60px;top:30px;display:flex;justify-content:space-between;font:600 34px Inter}
.dt{left:50px;top:110px;font:600 30px Inter;color:#8e8e93;letter-spacing:1px}
.h{left:50px;top:150px;font:800 84px Inter;letter-spacing:-1px}
.list{left:40px;right:40px;top:290px;display:flex;flex-direction:column;gap:24px}
.card{background:#1c1c1e;border-radius:34px;padding:28px 34px;display:flex;justify-content:space-between;align-items:flex-end}
.lab{font:700 32px Inter;margin-bottom:12px}
.v{font:700 84px/1 Inter;letter-spacing:-2px}.v small{font:600 34px Inter;color:#8e8e93;letter-spacing:0;margin-left:10px}
.n{font:500 28px Inter;color:#a9a0b5;margin-top:12px}
.bars{display:flex;align-items:flex-end;gap:10px;height:110px;width:300px}
.bars i{flex:1;border-radius:6px;min-height:8px}
.tee{filter:drop-shadow(0 0 26px var(--g)) drop-shadow(0 12px 16px #000)}
.foot{left:0;width:1080px;text-align:center;font:500 32px Oswald;letter-spacing:4px}
</style></head><body><div id="c">
<div class="a sb"><span>11:59</span><span>5G · 🔋</span></div>
<div class="a dt">SUNDAY, DEC 27</div>
<div class="a h">Summary</div>
<div class="a list" id="ls">${CARDS.map(([ic, l, col, v, u, n, viz]) => `<div class="card"><div><div class="lab" style="color:${col}">${ic} ${l}</div><div class="v">${v}${u ? `<small>${u}</small>` : ""}</div><div class="n">${n}</div></div>${viz}</div>`).join("")}</div>
<img class="a tee" src="${d(NT + "/slime-zombie-black.png")}" style="--g:rgba(155,255,46,.55);left:40px;top:1380px;width:330px;transform:rotate(-9deg)">
<img class="a tee" src="${d(NT + "/slime-zombie-purple.png")}" style="--g:rgba(176,77,255,.65);left:720px;top:1380px;width:330px;transform:rotate(9deg)">
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:340px;top:1530px;width:400px;filter:drop-shadow(0 0 14px rgba(255,47,160,.6))">
<div class="a foot" style="top:1690px">ZOMBIE TEE · $22.99</div>
<div class="a foot" style="top:1835px;color:#8e8e93;font-size:28px">LINK IN BIO · @XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  console.log("list bottom", await p.evaluate(() => document.getElementById("ls").getBoundingClientRect().bottom));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
