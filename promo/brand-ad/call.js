// Incoming-call phone-screen ad (1080 x 1920): "ur zombie tee" is calling, the tee as the caller photo over a blurred
// neon background, joke decline/accept buttons. Generic call UI, no real phone or app branding. Uses the private
// zombie-tee mockups, so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/call.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/call-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF";

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#07040b;font-family:Inter;color:#fff}
.a{position:absolute}
#blur{left:-200px;top:-100px;width:1480px;filter:blur(60px) saturate(1.6);opacity:.8}
#dark{inset:0;background:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.55) 60%,rgba(0,0,0,.8))}
.sb{left:60px;right:60px;top:30px;display:flex;justify-content:space-between;font:600 34px Inter}
.sub{left:0;width:1080px;top:190px;text-align:center;font:500 40px Inter;color:rgba(255,255,255,.75)}
.name{left:0;width:1080px;top:250px;text-align:center;font:700 96px/1.05 Inter;letter-spacing:-1px}
.av{left:290px;top:470px;width:500px;height:500px;border-radius:50%;overflow:hidden;background:#141414;
  box-shadow:0 0 0 8px rgba(155,255,46,.85),0 0 0 30px rgba(155,255,46,.18),0 0 0 60px rgba(155,255,46,.08),0 0 80px rgba(155,255,46,.6)}
.av img{width:600px;margin:-20px 0 0 -50px}
.quick{left:150px;right:150px;top:1180px;display:flex;justify-content:space-between}
.q{width:300px;text-align:center;font:500 32px/1.25 Inter;color:rgba(255,255,255,.9)}
.q b{display:flex;margin:0 auto 14px;width:110px;height:110px;border-radius:50%;background:rgba(255,255,255,.18);align-items:center;justify-content:center;font-size:52px}
.q span{display:block;font-size:26px;color:rgba(255,255,255,.6);margin-top:4px}
.btns{left:150px;right:150px;top:1440px;display:flex;justify-content:space-between}
.b{width:300px;text-align:center;font:600 34px/1.2 Inter}
.b i{display:flex;margin:0 auto 18px;width:170px;height:170px;border-radius:50%;align-items:center;justify-content:center;font-size:80px;font-style:normal}
.b span{display:block;font:400 28px Inter;color:rgba(255,255,255,.7);margin-top:4px}
.foot{left:0;width:1080px;text-align:center;font:500 32px Oswald;letter-spacing:4px;color:#fff}
</style></head><body><div id="c">
<img id="blur" class="a" src="${d(NT + "/slime-zombie-purple.png")}">
<div id="dark" class="a"></div>
<div class="a sb"><span>2:22</span><span>5G · 🔋</span></div>
<div class="a sub">incoming call…</div>
<div class="a name">ur zombie tee 🧟</div>
<div class="a" style="left:0;width:1080px;top:370px;text-align:center;font:500 34px Inter;color:${LIME}">mobile · 2 heads</div>
<div class="a av"><img src="${d(NT + "/slime-zombie-black.png")}"></div>
<div class="a quick">
  <div class="q"><b>⏰</b>Remind Me<span>at 3am 🦇</span></div>
  <div class="q"><b>💬</b>Message<span>"pls come home"</span></div>
</div>
<div class="a btns">
  <div class="b"><i style="background:#ff3b30;transform:rotate(135deg)">📞</i>Decline<span>stay a poser</span></div>
  <div class="b"><i style="background:#30d158;box-shadow:0 0 40px rgba(48,209,88,.7)">📞</i>Accept<span>link in bio</span></div>
</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:330px;top:1720px;width:420px;filter:drop-shadow(0 0 14px rgba(255,47,160,.6))">
<div class="a foot" style="top:1862px">$22.99 · @XX_BROOTALKIDZ_XX</div>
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
