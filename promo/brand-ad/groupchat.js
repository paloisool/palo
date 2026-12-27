// Group-chat phone-screen ad (1080 x 1920): a generic dark-mode messaging thread "scene kids 🦇" where friends
// react to the zombie tee photo. Generic chat UI, no real app branding; made-up first names only. Uses the private
// zombie-tee mockups, so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/groupchat.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/groupchat-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF", PINK = "#FF2FA0", CYAN = "#28F5FF";

// [who | "me", text, color]  (who = null: same sender as previous, no name)
const MSGS = [
  ["raven", "who just posted the zombie tee", PINK],
  ["me", "IT HAS TWO HEADS"],
  ["me", "IMG"],
  ["jinx", "the purple one is so evil omg 💜", PURP],
  ["raven", "i need it for the show friday", PINK],
  ["dex", "my mom said no", CYAN],
  ["dex", "ordering anyway 🧟", CYAN],
  ["me", "link in bio fr"],
];

const bubble = ([who, text, col], i) => {
  const me = who === "me";
  const prev = MSGS[i - 1];
  const showName = !me && (!prev || prev[0] !== who);
  if (text === "IMG")
    return `<div class="row me"><div class="img"><img src="${d(NT + "/slime-zombie-black.png")}"><img src="${d(NT + "/slime-zombie-purple.png")}"></div></div>`;
  return `<div class="row${me ? " me" : ""}">${!me ? `<div class="av" style="background:${showName ? col : "transparent"}">${showName ? who[0].toUpperCase() : ""}</div>` : ""}
    <div>${showName ? `<div class="nm" style="color:${col}">${who}</div>` : ""}<div class="bub">${text}</div></div></div>`;
};

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000;font-family:Inter;color:#fff}
.a{position:absolute}
.sb{left:60px;right:60px;top:30px;display:flex;justify-content:space-between;font:600 34px Inter}
.hd{left:0;right:0;top:100px;height:230px;background:#111;border-bottom:1px solid #2c2c2e;text-align:center}
.hd .back{position:absolute;left:40px;top:60px;font:500 44px Inter;color:${LIME}}
.hd .gav{width:110px;height:110px;border-radius:50%;margin:24px auto 10px;background:linear-gradient(135deg,${PURP},${PINK});display:flex;align-items:center;justify-content:center;font-size:58px}
.hd .t{font:600 34px Inter}.hd .t small{color:#8e8e93;font-weight:400}
.thread{left:36px;right:36px;top:360px;display:flex;flex-direction:column;gap:14px}
.row{display:flex;align-items:flex-end;gap:16px}
.row.me{justify-content:flex-end}
.av{width:68px;height:68px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font:700 32px Inter;color:#000}
.nm{font:600 26px Inter;margin:0 0 6px 18px}
.bub{max-width:700px;padding:20px 30px;border-radius:40px;background:#262629;font:400 40px/1.3 Inter}
.me .bub{background:${LIME};color:#000;font-weight:500}
.img{display:flex;gap:10px;padding:10px;background:#1c1c1e;border-radius:36px;border:3px solid ${LIME}}
.img img{width:270px;height:270px;object-fit:cover;border-radius:26px;background:#141414}
.react{font-size:30px}
.typing{left:120px;top:0}
.foot{left:0;width:1080px;text-align:center;font:500 32px Oswald;letter-spacing:4px;color:#fff}
.input{left:36px;right:36px;height:96px;border-radius:48px;border:2px solid #2c2c2e;display:flex;align-items:center;padding:0 36px;font:400 36px Inter;color:#636366;box-sizing:border-box}
</style></head><body><div id="c">
<div class="a sb"><span>11:11</span><span>5G · 🔋</span></div>
<div class="a hd"><span class="back">‹</span><div class="gav">🦇</div><div class="t">scene kids 🦇 <small>· 4 people</small></div></div>
<div class="a thread" id="th">${MSGS.map(bubble).join("")}</div>
<div class="a input" id="in" style="top:0">message…</div>
<img class="a" id="logo" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:330px;width:420px;filter:drop-shadow(0 0 14px rgba(255,47,160,.6))">
<div class="a foot" id="ft">$22.99 · @XX_BROOTALKIDZ_XX</div>
</div>
<script>
const th=document.getElementById("th").getBoundingClientRect();
const inp=document.getElementById("in");inp.style.top=(th.bottom+30)+"px";
const lb=th.bottom+30+96+40;document.getElementById("logo").style.top=lb+"px";
document.getElementById("ft").style.top=(lb+150)+"px";
window.BOTTOM=lb+150+50;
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
