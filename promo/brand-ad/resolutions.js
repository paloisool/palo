// "2027 resolutions" phone notes-app ad (1080 x 1920): a generic dark-mode notes screen with a checklist of joke
// new year's resolutions and the zombie tees pasted in as photos. Generic UI, no real app branding. Uses the private
// zombie-tee mockups, so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/resolutions.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/resolutions-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", YEL = "#FFD60A";

// [text, done, strike]
const LIST = [
  ["stay brootal", true],
  ["get the zombie tee in BOTH colors", true],
  ["more eyeliner. MORE.", false],
  ["block my ex (again)", true],
  ["start a mosh pit at prom", false],
  ["be normal", false, true],
];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#0d0d0f;font-family:Inter;color:#fff}
.a{position:absolute}
.sb{left:60px;right:60px;top:30px;display:flex;justify-content:space-between;font:600 34px Inter}
.nav{left:40px;right:40px;top:110px;display:flex;justify-content:space-between;align-items:center;color:${YEL};font:500 40px Inter}
.meta{left:0;width:1080px;top:200px;text-align:center;font:400 28px Inter;color:#8e8e93}
.h{left:60px;top:260px;font:800 82px/1.05 Inter;letter-spacing:-1px}
.list{left:60px;width:960px;top:400px;display:flex;flex-direction:column;gap:6px}
.it{display:flex;align-items:center;gap:30px;font:400 46px/1.25 Inter;padding:12px 0}
.ck{width:54px;height:54px;flex:none;border-radius:50%;border:4px solid #636366;display:flex;align-items:center;justify-content:center}
.ck.on{background:${YEL};border-color:${YEL}}
.ck.on::after{content:"";width:14px;height:26px;border:solid #000;border-width:0 6px 6px 0;transform:rotate(45deg) translate(-2px,-3px)}
.it.done span{color:#8e8e93}
.st{text-decoration:line-through;text-decoration-thickness:4px;color:#8e8e93}
.lol{color:#8e8e93;font-size:38px;margin-left:16px}
.pics{left:60px;width:960px;top:1050px;display:flex;gap:24px}
.pic{flex:1;height:470px;border-radius:28px;overflow:hidden;display:flex;align-items:center;justify-content:center;position:relative}
.pic img{width:500px}
.cap{left:60px;top:1550px;font:400 44px/1.3 Inter;color:#fff}
.cap b{color:${LIME};font-weight:700}
.tb{left:0;right:0;top:1810px;height:110px;display:flex;justify-content:space-around;align-items:center;color:${YEL};font-size:46px;border-top:1px solid #2c2c2e;background:#141416}
</style></head><body><div id="c">
<div class="a sb"><span>11:59</span><span>5G · 🔋</span></div>
<div class="a nav"><span>‹ Notes</span><span>⋯ &nbsp; Done</span></div>
<div class="a meta">December 31, 2026 at 11:59 PM</div>
<div class="a h">2027 resolutions 🖤</div>
<div class="a list">${LIST.map(([t, on, st]) => `<div class="it${on ? " done" : ""}"><div class="ck${on ? " on" : ""}"></div><span class="${st ? "st" : ""}">${t}</span>${st ? `<span class="lol">lol no</span>` : ""}</div>`).join("")}</div>
<div class="a pics">
  <div class="pic" style="background:#1c1c1e"><img src="${d(NT + "/slime-zombie-black.png")}"></div>
  <div class="pic" style="background:#2a1745"><img src="${d(NT + "/slime-zombie-purple.png")}"></div>
</div>
<div class="a cap">brootal skeleton zombie tee 🧟 <b>$22.99</b><br>link in bio · @xx_brootalkidz_xx</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:320px;top:1660px;width:440px;filter:drop-shadow(0 0 14px rgba(255,47,160,.6))">
<div class="a tb"><span>☑</span><span>📷</span><span>✎</span><span>⊕</span></div>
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
