// "Now playing" music-player phone-screen ad (1080 x 1920): the zombie tee as the album art of a made-up song,
// with a made-up up-next queue. Generic player UI, no real app, artist or song names. Uses the private zombie-tee
// mockups, so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/nowplaying.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/nowplaying-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF", PINK = "#FF2FA0";

// all made up
const QUEUE = [
  ["my mom thinks this is a phase", "3:33"],
  ["mosh pit in the cafeteria", "2:22"],
  ["eyeliner 4 life (demo)", "1:11"],
];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#07040b;font-family:Inter;color:#fff}
.a{position:absolute}
#blur{left:-300px;top:-200px;width:1680px;filter:blur(80px) saturate(1.7);opacity:.75}
#dark{inset:0;background:linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.6) 55%,rgba(0,0,0,.9))}
.sb{left:60px;right:60px;top:30px;display:flex;justify-content:space-between;font:600 34px Inter}
.top{left:60px;right:60px;top:110px;display:flex;justify-content:space-between;align-items:center;font:600 30px Inter;letter-spacing:2px;color:rgba(255,255,255,.75)}
.art{left:170px;top:190px;width:740px;height:740px;border-radius:36px;overflow:hidden;background:#141414;box-shadow:0 40px 90px rgba(0,0,0,.7),0 0 60px rgba(176,77,255,.35)}
.art img{width:890px;margin:-36px 0 0 -75px}
.ttl{left:80px;top:985px;font:800 62px/1.1 Inter;letter-spacing:-1px}
.art2{left:80px;top:1060px;font:500 40px Inter;color:${LIME}}
.heart{right:80px;top:997px;font-size:64px}
.bar{left:80px;right:80px;top:1150px;height:12px;border-radius:6px;background:rgba(255,255,255,.25)}
.bar i{display:block;width:62%;height:100%;border-radius:6px;background:#fff;position:relative}
.bar i::after{content:"";position:absolute;right:-14px;top:-9px;width:30px;height:30px;border-radius:50%;background:#fff}
.times{left:80px;right:80px;top:1180px;display:flex;justify-content:space-between;font:500 28px Inter;color:rgba(255,255,255,.6)}
.ctl{left:0;right:0;top:1240px;display:flex;justify-content:center;align-items:center;gap:110px}
.ctl svg{fill:#fff}
.q{left:80px;right:80px;top:1440px}
.qh{font:700 30px Inter;letter-spacing:3px;color:rgba(255,255,255,.6);margin-bottom:12px}
.qi{display:flex;justify-content:space-between;font:500 34px Inter;padding:10px 0;border-top:1px solid rgba(255,255,255,.12)}
.qi span{color:rgba(255,255,255,.5)}
.foot{left:0;width:1080px;text-align:center;font:500 32px Oswald;letter-spacing:4px}
</style></head><body><div id="c">
<img id="blur" class="a" src="${d(NT + "/slime-zombie-purple.png")}">
<div id="dark" class="a"></div>
<div class="a sb"><span>3:33</span><span>5G · 🔋</span></div>
<div class="a top"><span style="font-size:44px">⌄</span><span>NOW PLAYING</span><span style="font-size:44px">⋯</span></div>
<div class="a art"><img src="${d(NT + "/slime-zombie-black.png")}"></div>
<div class="a ttl">two heads r better than one</div>
<div class="a art2">Brootal Kids · zombie tee (deluxe)</div>
<div class="a heart">💚</div>
<div class="a bar"><i></i></div>
<div class="a times"><span>1:42</span><span>-0:59</span></div>
<div class="a ctl">
  <svg width="90" height="90" viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>
  <svg width="170" height="170" viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>
  <svg width="90" height="90" viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>
</div>
<div class="a q"><div class="qh">UP NEXT</div>${QUEUE.map(([t, l]) => `<div class="qi">${t}<span>${l}</span></div>`).join("")}</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:360px;top:1760px;width:360px;filter:drop-shadow(0 0 14px rgba(255,47,160,.6))">
<div class="a foot" style="top:1868px">$22.99 · LINK IN BIO · @XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  console.log("queue bottom", await p.evaluate(() => document.querySelector(".q").getBoundingClientRect().bottom));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
