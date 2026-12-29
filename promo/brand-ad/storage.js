// "Closet storage" phone-screen ad (1080 x 1920): a generic dark-mode storage settings screen for ur closet, with a
// colored usage bar, the Goblin + Wolf tees as "recommended", and a "Closet Almost Full" alert. Generic UI, no real
// phone branding. Uses the committed tee mockups plus the user's green drippy lettering (private), so the output stays private.
// run from repo root:
//   node promo/brand-ad/storage.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/storage-ad.png"] = process.argv.slice(2);
const LIME = "#9BFF2E", PURP = "#B04DFF", PINK = "#FF2FA0", CYAN = "#28F5FF", RED = "#FF3B30";

// [label, share, color, size note, action]
const APPS = [
  ["khakis", 38, "#c8b48a", "14.2 GB", "DELETE"],
  ["clothes ur mom picked", 27, "#8e8e93", "9.8 GB", "DELETE"],
  ["polo shirts", 18, "#5b8cff", "6.1 GB", "DELETE"],
  ["being normal", 12, "#636366", "4.0 GB", "DELETE"],
];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000;font-family:Inter;color:#fff}
.a{position:absolute}
.sb{left:60px;right:60px;top:30px;display:flex;justify-content:space-between;font:600 34px Inter}
.nav{left:44px;top:110px;font:500 40px Inter;color:${LIME}}
.h{left:50px;top:170px;font:800 80px Inter;letter-spacing:-1px}
.card{left:40px;right:40px;background:#1c1c1e;border-radius:34px;padding:30px 34px;box-sizing:border-box}
.big{font:700 40px Inter}.big span{color:#8e8e93;font-weight:500}
.bar{display:flex;height:40px;border-radius:12px;overflow:hidden;margin:22px 0 18px;background:#3a3a3c}
.leg{display:flex;flex-wrap:wrap;gap:10px 26px;font:500 26px Inter;color:#c7c7cc}
.leg i{display:inline-block;width:20px;height:20px;border-radius:50%;margin-right:8px;vertical-align:-2px}
.sec{left:56px;font:600 28px Inter;color:#8e8e93;letter-spacing:2px}
.row{display:flex;align-items:center;gap:26px;padding:18px 0;border-bottom:1px solid #2c2c2e}
.row:last-child{border-bottom:0}
.ic{width:84px;height:84px;border-radius:20px;flex:none;display:flex;align-items:center;justify-content:center;font-size:44px}
.nm{font:600 36px Inter}.sz{font:500 28px Inter;color:#8e8e93;margin-top:4px}
.act{margin-left:auto;font:700 28px Inter;color:${RED};letter-spacing:1px}
.rec{display:flex;align-items:center;gap:26px}
.rec img{width:200px;height:200px;object-fit:contain;background:#2c2c2e;border-radius:28px;flex:none}
.rec .nm{font:700 40px Inter}.rec .sz{font-size:28px}
.get{margin-top:16px;display:inline-block;background:${LIME};color:#000;font:800 30px Inter;padding:12px 34px;border-radius:30px;letter-spacing:1px}
.alert{left:150px;right:150px;background:#2c2c2e;border-radius:40px;text-align:center;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.8),0 0 0 3px ${PINK}}
.alert .t{font:700 40px Inter;padding:36px 36px 10px}.alert .m{font:400 30px/1.35 Inter;color:#d1d1d6;padding:0 40px 30px}
.alert .b{display:flex;border-top:1px solid #48484a}.alert .b div{flex:1;padding:26px 0;font:600 34px Inter;color:${CYAN}}
.alert .b div+div{border-left:1px solid #48484a;color:${LIME};font-weight:800}
.dim{inset:0;background:rgba(0,0,0,.45)}
.foot{left:0;width:1080px;text-align:center;font:500 32px Oswald;letter-spacing:4px}
</style></head><body><div id="c">
<div class="a sb"><span>3:33</span><span>5G · 🔋</span></div>
<div class="a nav">‹ General</div>
<div class="a h">Closet Storage</div>
<div class="a card" style="top:290px">
  <div class="big">Closet <span>· 34.1 GB of 35 GB used</span></div>
  <div class="bar">${APPS.map(([, s, c]) => `<i style="width:${s}%;background:${c}"></i>`).join("")}<i style="width:2.5%;background:${PINK}"></i></div>
  <div class="leg">${APPS.map(([n, , c]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}<span><i style="background:${PINK}"></i>brootal tees</span></div>
</div>
<div class="a sec" style="top:610px">RECOMMENDATIONS</div>
<div class="a card" style="top:660px">
  <div class="rec"><img src="${d("promo/brootal-goblin-unisex.png")}"><img src="${d("promo/wolf/brootal-wolf-unisex-blue.png")}">
  <div><div class="nm">Install Brootal Tees</div><div class="sz">goblin + wolf · $22.99</div><div class="get">GET</div></div></div>
</div>
<div class="a card" style="top:1000px;padding-top:10px;padding-bottom:10px">
  ${APPS.map(([n, , c, sz, act]) => `<div class="row"><div class="ic" style="background:${c}">🗑️</div><div><div class="nm">${n}</div><div class="sz">${sz}</div></div><div class="act">${act}</div></div>`).join("")}
</div>
<div class="a dim" style="top:990px;bottom:auto;height:530px;left:40px;right:40px;border-radius:34px"></div>
<div class="a alert" style="top:1080px">
  <div class="t">Closet Almost Full</div>
  <div class="m">u can't fit 2 brootal tees until u delete ur khakis 🦇</div>
  <div class="b"><div>Not Now</div><div>Delete Khakis</div></div>
</div>
<img class="a" src="${d("promo/source/private/lettering/brootal-kids-green.png")}" style="left:120px;top:1580px;width:840px;filter:drop-shadow(4px 5px 0 #6a00c9) drop-shadow(0 0 18px rgba(0,255,56,.6))">
<div class="a foot" style="top:1790px">$22.99 · LINK IN BIO</div>
<div class="a foot" style="top:1845px;color:#8e8e93;font-size:28px">@XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  fs.mkdirSync(path.join(ROOT, path.dirname(OUT)), { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
