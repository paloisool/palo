// "weekly screen time" phone-report ad (1080 x 1920): a generic dark-mode usage report where most of the week went to
// staring at the zombie tee, with joke category bars and the tees as the "most used". Generic UI, no real app
// branding. Uses the private zombie-tee mockups, so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/screentime.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/screentime-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF", PINK = "#FF2FA0", CYAN = "#28F5FF";

// daily bars (hours) split [zombie tee, everything else]
const DAYS = [["M", 5, 1], ["T", 6, 1], ["W", 7, 0.5], ["T", 6.5, 1], ["F", 8, 0.5], ["S", 9, 0.3], ["S", 8.5, 0.4]];
const MAXH = 10;
// [emoji, icon bg, name, time, bar fraction]
const APPS = [
  ["🧟", "#111", "staring at the zombie tee", "47h 12m", 1, LIME],
  ["💜", "#2a1745", "deciding black or purple", "9h 3m", 0.32, PURP],
  ["🤘", "#3a0f1f", "mosh pit videos", "6h 40m", 0.24, PINK],
  ["💔", "#222", "texting ur ex", "0m", 0.004, "#636366"],
];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000;font-family:Inter;color:#fff}
.a{position:absolute}
.sb{left:60px;right:60px;top:30px;display:flex;justify-content:space-between;font:600 34px Inter}
.nav{left:40px;top:110px;color:#0a84ff;font:500 40px Inter}
.h{left:60px;top:180px;font:800 80px Inter;letter-spacing:-1px}
.wrap{left:40px;width:1000px;top:290px;display:flex;flex-direction:column;gap:28px}
.card{width:1000px;background:#1c1c1e;border-radius:34px;box-sizing:border-box;padding:36px 40px}
.lbl{font:600 30px Inter;color:#8e8e93;letter-spacing:1px}
.big{font:800 96px/1.05 Inter;margin:6px 0 4px}
.up{font:500 32px Inter;color:#8e8e93}.up b{color:${PINK}}
.chart{display:flex;align-items:flex-end;gap:34px;height:250px;margin-top:24px;border-bottom:2px solid #3a3a3c;padding:0 10px}
.col{flex:1;display:flex;flex-direction:column;justify-content:flex-end;height:100%}
.col i{display:block;border-radius:10px 10px 0 0}
.days{display:flex;gap:34px;padding:10px 10px 0}.days span{flex:1;text-align:center;font:500 30px Inter;color:#8e8e93}
.leg{display:flex;gap:40px;margin-top:22px;font:500 30px Inter;color:#ccc}.leg i{display:inline-block;width:24px;height:24px;border-radius:6px;margin-right:12px;vertical-align:-3px}
.app{display:flex;align-items:center;gap:26px;padding:16px 0;border-bottom:1px solid #2c2c2e}
.app:last-child{border-bottom:0}
.ic{width:76px;height:76px;flex:none;border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:44px}
.ab{flex:1}.an{display:flex;justify-content:space-between;font:600 36px Inter}.an span{color:#8e8e93;font-weight:500}
.track{height:12px;border-radius:6px;background:#2c2c2e;margin-top:14px;overflow:hidden}.track i{display:block;height:100%;border-radius:6px}
.tee{filter:drop-shadow(0 0 26px var(--g)) drop-shadow(0 12px 16px #000)}
.cap{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:4px}
</style></head><body><div id="c">
<div class="a sb"><span>9:41</span><span>5G · 🔋</span></div>
<div class="a nav">‹ Settings</div>
<div class="a h">Screen Time</div>
<div class="a wrap"><div class="card">
  <div class="lbl">THIS WEEK · DAILY AVERAGE</div>
  <div class="big">7h 21m</div>
  <div class="up"><b>▲ 666%</b> from last week</div>
  <div class="chart">${DAYS.map(([, z, o]) => `<div class="col"><i style="height:${(o / MAXH) * 100}%;background:#636366;border-radius:10px 10px 0 0"></i><i style="height:${(z / MAXH) * 100}%;background:${LIME};border-radius:0;box-shadow:0 0 16px rgba(155,255,46,.5)"></i></div>`).join("")}</div>
  <div class="days">${DAYS.map(([l]) => `<span>${l}</span>`).join("")}</div>
  <div class="leg"><span><i style="background:${LIME}"></i>zombie tee</span><span><i style="background:#636366"></i>literally everything else</span></div>
</div>
<div class="card" style="padding-top:20px;padding-bottom:20px">
  <div class="lbl" style="padding:14px 0 6px">MOST USED</div>
  ${APPS.map(([e, bg, n, t, f, c]) => `<div class="app"><div class="ic" style="background:${bg}">${e}</div><div class="ab"><div class="an">${n}<span>${t}</span></div><div class="track"><i style="width:${f * 100}%;background:${c}"></i></div></div></div>`).join("")}
</div></div>
<img class="a tee" src="${d(NT + "/slime-zombie-black.png")}" style="--g:rgba(155,255,46,.55);left:20px;top:1520px;width:320px;transform:rotate(-10deg)">
<img class="a tee" src="${d(NT + "/slime-zombie-purple.png")}" style="--g:rgba(176,77,255,.65);left:730px;top:1520px;width:320px;transform:rotate(10deg)">
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:320px;top:1610px;width:440px;filter:drop-shadow(0 0 14px rgba(255,47,160,.6))">
<div class="a cap" style="top:1775px;color:#fff">$22.99 · LINK IN BIO</div>
<div class="a cap" style="top:1830px;color:#8e8e93;font-size:30px">@XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  console.log("cards", await p.evaluate(() => [...document.querySelectorAll(".card")].map((e) => Math.round(e.getBoundingClientRect().bottom))));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
