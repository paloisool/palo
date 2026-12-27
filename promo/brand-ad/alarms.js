// Phone alarm-list ad (1080 x 1920): a generic dark-mode alarms screen where every alarm is a joke about the zombie
// tee, with the tees glowing at the bottom. Generic UI, no real phone or app branding. Uses the private zombie-tee
// mockups, so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/alarms.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/alarms-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E";

// [time, am/pm, label, on]
const ALARMS = [
  ["3:33", "AM", "check if my zombie tee shipped 🧟", true],
  ["6:00", "AM", "wake up. choose black or purple", true],
  ["6:05", "AM", "eyeliner. thick.", true],
  ["7:00", "AM", "go to school and ignore posers", true],
  ["3:00", "PM", "mosh in the parking lot", true],
  ["9:00", "PM", "be normal", false],
];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000;font-family:Inter;color:#fff}
.a{position:absolute}
.sb{left:60px;right:60px;top:30px;display:flex;justify-content:space-between;font:600 34px Inter}
.nav{left:50px;right:50px;top:110px;display:flex;justify-content:space-between;font:500 40px Inter;color:#ff9f0a}
.h{left:50px;top:180px;font:800 84px Inter;letter-spacing:-1px}
.list{left:50px;right:50px;top:300px}
.al{display:flex;align-items:center;justify-content:space-between;padding:14px 0;border-bottom:1px solid #2c2c2e}
.t{font:300 96px/1 Inter;letter-spacing:-3px}.t small{font:400 44px Inter;letter-spacing:0;margin-left:8px}
.l{font:400 32px Inter;color:#d1d1d6;margin-top:8px}
.off .t,.off .l{color:#636366}
.sw{width:126px;height:76px;border-radius:38px;background:${LIME};position:relative;flex:none;box-shadow:0 0 20px rgba(155,255,46,.45)}
.sw::after{content:"";position:absolute;top:6px;right:6px;width:64px;height:64px;border-radius:50%;background:#fff}
.off .sw{background:#39393d;box-shadow:none}.off .sw::after{right:auto;left:6px}
.note{font:500 30px Inter;color:#636366;margin-left:14px}
.tee{filter:drop-shadow(0 0 26px var(--g)) drop-shadow(0 12px 16px #000)}
.foot{left:0;width:1080px;text-align:center;font:500 32px Oswald;letter-spacing:4px;color:#fff}
</style></head><body><div id="c">
<div class="a sb"><span>3:33</span><span>5G · 🔋</span></div>
<div class="a nav"><span>Edit</span><span style="font-size:56px;line-height:40px">+</span></div>
<div class="a h">Alarms</div>
<div class="a list">${ALARMS.map(([t, ap, l, on]) => `<div class="al${on ? "" : " off"}"><div><div class="t">${t}<small>${ap}</small></div><div class="l">${l}${on ? "" : `<span class="note">(never)</span>`}</div></div><div class="sw"></div></div>`).join("")}</div>
<img class="a tee" src="${d(NT + "/slime-zombie-black.png")}" style="--g:rgba(155,255,46,.55);left:30px;top:1470px;width:340px;transform:rotate(-9deg)">
<img class="a tee" src="${d(NT + "/slime-zombie-purple.png")}" style="--g:rgba(176,77,255,.65);left:690px;top:1470px;width:340px;transform:rotate(9deg)">
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:330px;top:1590px;width:420px;filter:drop-shadow(0 0 14px rgba(255,47,160,.6))">
<div class="a foot" style="top:1760px">$22.99 · LINK IN BIO</div>
<div class="a foot" style="top:1815px;color:#8e8e93;font-size:28px">@XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  console.log("list bottom", await p.evaluate(() => document.querySelector(".list").getBoundingClientRect().bottom));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
