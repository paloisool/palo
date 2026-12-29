// "Software update" phone-screen ad (1080 x 1920): a generic dark-mode update screen for "BrootalOS 6.6.6" whose
// release notes are the Goblin + Wolf tees. Generic UI, no real phone branding. Uses only committed brand art
// (tee mockups) plus the user's green drippy lettering (private), so the output stays in the private folder.
// run from repo root:
//   node promo/brand-ad/update.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/update-ad.png"] = process.argv.slice(2);
const LIME = "#9BFF2E", PURP = "#B04DFF", PINK = "#FF2FA0", CYAN = "#28F5FF";

const NOTES = [
  ["👹", "new: Goblin tee (purple)"],
  ["🐺", "new: Wolf tee (light blue)"],
  ["🗑️", "removed: khakis"],
  ["🔧", "fixed a bug where u looked normal"],
  ["🔋", "improved moshpit performance"],
];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000;font-family:Inter;color:#fff}
.a{position:absolute}
.sb{left:60px;right:60px;top:30px;display:flex;justify-content:space-between;font:600 34px Inter}
.nav{left:44px;right:44px;top:110px;display:flex;justify-content:space-between;font:500 40px Inter;color:${LIME}}
.nav b{color:#fff;font-weight:600}
.card{left:40px;right:40px;background:#1c1c1e;border-radius:34px;padding:34px;box-sizing:border-box}
.top{display:flex;gap:30px;align-items:center}
.icon{width:150px;height:150px;border-radius:36px;flex:none;background:linear-gradient(135deg,${PURP},${PINK} 55%,${LIME});display:flex;align-items:center;justify-content:center;
  font:800 70px Inter;color:#000;box-shadow:0 0 30px rgba(255,47,160,.5)}
.v{font:800 52px Inter}.s{font:500 30px Inter;color:#8e8e93;margin-top:6px}
.tees{display:flex;gap:24px;margin:30px 0 24px}
.tees img{flex:1;width:0;height:400px;object-fit:contain;background:#2c2c2e;border-radius:28px}
.intro{font:400 32px/1.4 Inter;color:#d1d1d6;margin-bottom:12px}
.n{display:flex;gap:22px;align-items:center;font:500 34px Inter;padding:14px 0;border-top:1px solid #2c2c2e}
.n span{font-size:40px;width:52px;text-align:center}
.more{font:500 30px Inter;color:${LIME};margin-top:10px}
.btn{left:40px;right:40px;height:120px;border-radius:30px;background:${LIME};color:#000;display:flex;align-items:center;justify-content:center;
  font:800 40px Inter;box-shadow:0 0 30px rgba(155,255,46,.5)}
.small{left:0;width:1080px;text-align:center;font:500 28px Inter;color:#8e8e93}
.foot{left:0;width:1080px;text-align:center;font:500 32px Oswald;letter-spacing:4px}
</style></head><body><div id="c">
<div class="a sb"><span>3:33</span><span>5G · 🔋</span></div>
<div class="a nav"><span>‹ General</span><b>Software Update</b><span style="width:150px"></span></div>
<div class="a card" style="top:200px">
  <div class="top"><div class="icon">666</div><div><div class="v">BrootalOS 6.6.6</div><div class="s">Brootal Kids · 2 tees · $22.99 each</div></div></div>
  <div class="tees"><img src="${d("promo/brootal-goblin-unisex.png")}"><img src="${d("promo/wolf/brootal-wolf-unisex-blue.png")}"></div>
  <div class="intro">This update makes ur closet way more brootal. We recommend all scene kids install it asap.</div>
  ${NOTES.map(([e, t]) => `<div class="n"><span>${e}</span>${t}</div>`).join("")}
  <div class="more">Learn more… (link in bio)</div>
</div>
<div class="a btn" style="top:1440px">Download and Install</div>
<div class="a small" style="top:1585px">Automatic Updates: ON · Delete Khakis: ON</div>
<img class="a" src="${d("promo/source/private/lettering/brootal-kids-green.png")}" style="left:120px;top:1650px;width:840px;filter:drop-shadow(0 0 0 #000) drop-shadow(4px 5px 0 #6a00c9) drop-shadow(0 0 18px rgba(0,255,56,.6))">
<div class="a foot" style="top:1850px">@XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  fs.mkdirSync(path.join(ROOT, path.dirname(OUT)), { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  console.log("card bottom", await p.evaluate(() => document.querySelector(".card").getBoundingClientRect().bottom));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
