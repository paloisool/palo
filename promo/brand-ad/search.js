// Search-suggestions phone-screen ad (1080 x 1920): someone typing "zombie t" into a generic search bar at 3am and
// the autocomplete is all about the Brootal Kids zombie tee. Generic UI, no real search engine branding. Uses the
// private zombie-tee mockups, so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/search.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/search-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF", PINK = "#FF2FA0";

const TYPED = "zombie t";
const SUGG = [
  "zombie tee brootal kids",
  "zombie tee with two heads",
  "zombie tee black or purple",
  "zombie tee how fast can it ship",
  "is it normal to want 2 zombie tees",
  "zombie tee to wear in a moshpit",
];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#0b0710;font-family:Inter;color:#fff}
.a{position:absolute}
.sb{left:60px;right:60px;top:30px;display:flex;justify-content:space-between;font:600 34px Inter}
.bar{left:40px;right:40px;top:120px;height:120px;border-radius:60px;background:#1c1a22;border:3px solid ${LIME};box-shadow:0 0 30px rgba(155,255,46,.35);
  display:flex;align-items:center;padding:0 40px;gap:26px;font:400 46px Inter;box-sizing:border-box}
.bar .cur{display:inline-block;width:4px;height:56px;background:${LIME};margin-left:3px;vertical-align:middle}
.bar .x{margin-left:auto;color:#8e8e93;font-size:44px}
.list{left:40px;right:40px;top:280px}
.s{display:flex;align-items:center;gap:30px;padding:20px 20px;border-bottom:1px solid #26222e;font:400 40px Inter;color:#cfc8da}
.s b{color:#fff;font-weight:400}
.s .ic{width:40px;text-align:center;color:#8e8e93;font-size:36px;flex:none}
.s .ar{margin-left:auto;color:#5d5866;font-size:38px}
.card{left:40px;right:40px;border-radius:36px;background:#15101c;border:2px solid #2c2433;display:flex;align-items:center;gap:30px;padding:26px;box-sizing:border-box}
.card img{width:220px;height:220px;object-fit:cover;border-radius:24px;background:#141414;flex:none}
.card .t{font:700 42px/1.2 Inter}.card .p{font:700 40px Inter;color:${LIME};margin-top:10px}.card .st{font:500 28px Inter;color:#a9a0b5;margin-top:8px}
.kb{left:0;right:0;top:1380px;bottom:0;background:#1c1a22;padding:24px 10px 0;box-sizing:border-box}
.kr{display:flex;justify-content:center;gap:12px;margin-bottom:16px}
.k{width:92px;height:106px;border-radius:14px;background:#3a3741;display:flex;align-items:center;justify-content:center;font:400 48px Inter}
.k.w{width:150px;font-size:34px;background:#2a2730}.k.sp{width:520px;font-size:32px;color:#a9a0b5}.k.go{width:190px;background:${LIME};color:#000;font:700 34px Inter}
.foot{left:0;width:1080px;text-align:center;font:500 32px Oswald;letter-spacing:4px}
</style></head><body><div id="c">
<div class="a sb"><span>3:33</span><span>5G · 🔋</span></div>
<div class="a bar"><span style="color:#8e8e93">🔍</span><span>${TYPED}<span class="cur"></span></span><span class="x">✕</span></div>
<div class="a list" id="ls">${SUGG.map((s) => `<div class="s"><span class="ic">🔍</span><span>${s.startsWith(TYPED) ? `<b>${TYPED}</b>${s.slice(TYPED.length)}` : s}</span><span class="ar">↖</span></div>`).join("")}</div>
<div class="a card" id="cd">
  <img src="${d(NT + "/slime-zombie-black.png")}"><img src="${d(NT + "/slime-zombie-purple.png")}" style="width:160px;height:160px;margin-left:-110px;align-self:flex-end;border:4px solid #15101c">
  <div><div class="t">Brootal Skeleton<br>Zombie Tee</div><div class="p">$22.99</div><div class="st">black · purple · printed just for u</div></div>
</div>
<div class="a kb">${["qwertyuiop","asdfghjkl","zxcvbnm"].map((r,i)=>`<div class="kr">${i==2?'<div class="k w">⇧</div>':''}${[...r].map(ch=>`<div class="k">${ch}</div>`).join("")}${i==2?'<div class="k w">⌫</div>':''}</div>`).join("")}<div class="kr"><div class="k w">123</div><div class="k sp">space</div><div class="k go">search</div></div></div>
<img class="a" id="logo" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:340px;width:400px;filter:drop-shadow(0 0 14px rgba(255,47,160,.6))">
<div class="a foot" id="ft">LINK IN BIO · @XX_BROOTALKIDZ_XX</div>
</div>
<script>
const lb=document.getElementById("ls").getBoundingClientRect().bottom;
const cd=document.getElementById("cd");cd.style.top=(lb+50)+"px";
const cb=lb+50+cd.getBoundingClientRect().height;
document.getElementById("logo").style.top=(cb+20)+"px";
document.getElementById("ft").style.top=(cb+20+150)+"px";
window.BOTTOM=cb+20+150+45;
</script></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  console.log("content bottom", await p.evaluate(() => window.BOTTOM));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
