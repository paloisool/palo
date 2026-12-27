// Phone lock-screen ad (1080 x 1920): a generic lock screen at 3:33 AM with a stack of joke notifications about the
// zombie tee over a neon tee wallpaper. Generic UI, no real phone brand or app logos. Uses the private zombie-tee
// mockups, so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/lockscreen.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/lockscreen-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PINK = "#FF2FA0", PURP = "#B04DFF";

// [icon emoji, icon bg, sender, time, text]
const NOTES = [
  ["🧟", "#1a1a1a", "BROOTAL KIDS", "now", "ur skeleton zombie tee is ready. it misses u 🖤"],
  ["💬", "#3b82f6", "mom", "2m ago", "why is there SLIME on ur shirt"],
  ["💬", "#3b82f6", "ur ex", "5m ago", "u look good in purple 👀"],
  ["💬", "#3b82f6", "bestie", "8m ago", "WHERE did u get that tee?? link pls"],
  ["📦", "#ff9f1c", "orders", "12m ago", "ur package is on the way 🧟🧟"],
];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#090510;font-family:Inter}
#bg{inset:0;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")});opacity:.3}
#glow{inset:0;background:radial-gradient(ellipse 70% 40% at 50% 80%,rgba(155,255,46,.3),transparent 70%),radial-gradient(ellipse 50% 30% at 80% 30%,rgba(176,77,255,.35),transparent 70%)}
.a{position:absolute}
.sb{left:60px;right:60px;top:30px;display:flex;justify-content:space-between;font:600 34px Inter;color:#fff}
.lock{left:0;width:1080px;top:120px;text-align:center;font-size:44px}
.date{left:0;width:1080px;top:190px;text-align:center;font:600 44px Inter;color:rgba(255,255,255,.85)}
.time{left:0;width:1080px;top:240px;text-align:center;font:800 250px/1 Inter;color:#fff;letter-spacing:-6px;text-shadow:0 0 40px rgba(176,77,255,.6)}
.stack{left:50px;width:980px;top:560px;display:flex;flex-direction:column;gap:18px}
.n{display:flex;gap:24px;align-items:flex-start;padding:26px 30px;border-radius:40px;background:rgba(30,22,40,.72);backdrop-filter:blur(20px);
  border:1px solid rgba(255,255,255,.12);box-shadow:0 10px 30px rgba(0,0,0,.4)}
.ic{width:84px;height:84px;flex:none;border-radius:22px;display:flex;align-items:center;justify-content:center;font-size:48px}
.bd{flex:1;color:#fff}
.hd{display:flex;justify-content:space-between;font:700 32px Inter}
.hd span{font:400 28px Inter;color:rgba(255,255,255,.6)}
.tx{font:400 34px/1.3 Inter;margin-top:6px;color:rgba(255,255,255,.92)}
.n.top{border:2px solid ${LIME};box-shadow:0 0 30px rgba(155,255,46,.45)}
.tee{filter:drop-shadow(0 0 30px var(--g)) drop-shadow(0 16px 20px #000)}
.bar{left:390px;width:300px;top:1880px;height:12px;border-radius:6px;background:rgba(255,255,255,.85)}
.cta{left:0;width:1080px;top:1790px;text-align:center;font:500 34px Oswald;letter-spacing:4px;color:#fff}
</style></head><body><div id="c">
<div id="bg" class="a"></div><div id="glow" class="a"></div>
<img class="a tee" src="${d(NT + "/slime-zombie-black.png")}" style="--g:rgba(155,255,46,.6);left:40px;top:1290px;width:520px;transform:rotate(-8deg)">
<img class="a tee" src="${d(NT + "/slime-zombie-purple.png")}" style="--g:rgba(176,77,255,.7);left:520px;top:1300px;width:510px;transform:rotate(7deg)">
<div class="a sb"><span>3:33</span><span>5G · 🔋</span></div>
<div class="a lock">🔒</div>
<div class="a date">Sunday, December 27</div>
<div class="a time">3:33</div>
<div class="a stack">${NOTES.map(([e, bg, s, t, x], i) => `<div class="n${i ? "" : " top"}"><div class="ic" style="background:${bg}">${e}</div><div class="bd"><div class="hd">${s}<span>${t}</span></div><div class="tx">${x}</div></div></div>`).join("")}</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:300px;top:1660px;width:480px;filter:drop-shadow(0 0 16px rgba(255,47,160,.7))">
<div class="a cta">LINK IN BIO · $22.99</div>
<div class="a bar"></div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  console.log("stack bottom", await p.evaluate(() => document.querySelector(".stack").getBoundingClientRect().bottom));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
