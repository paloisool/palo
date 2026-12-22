// Old-computer desktop ad (1080 x 1920): the tees open in pop-up image windows on a y2k desktop, an error box says
// "brootal.exe: TOO BROOTAL", a download bar sits at 99%. Generic retro window look (no real OS branding).
// Only uses the brand's own art, so the output is committed.
// run from repo root:
//   python3 promo/brand-ad/layers.py
//   node promo/brand-ad/desktop.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/brand-ad/desktop-ad.png"] = process.argv.slice(2);
const PINK = "#FF2FA0", LIME = "#39FF14", CYAN = "#28F5FF";

const win = (title, x, y, w, body, extra = "", bar = "linear-gradient(90deg,#c2187a,#ff5fbf)") => `
<div class="a win" style="left:${x}px;top:${y}px;width:${w}px;${extra}">
  <div class="tb" style="background:${bar}"><span>${title}</span><span class="btns"><i>_</i><i>□</i><i>✕</i></span></div>
  <div class="body">${body}</div>
</div>`;

const icon = (x, y, label, glyph) => `<div class="a ico" style="left:${x}px;top:${y}px"><div class="g">${glyph}</div><span>${label}</span></div>`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=VT323&family=Press+Start+2P&family=Metal+Mania&family=Arimo:wght@400;700&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")})}
.a{position:absolute}
.win{background:#d6d3ce;border:3px solid;border-color:#fff #555 #555 #fff;box-shadow:6px 8px 0 rgba(0,0,0,.6),0 0 30px rgba(255,47,160,.35);font-family:Arimo}
.tb{display:flex;justify-content:space-between;align-items:center;color:#fff;font:700 26px Arimo;padding:5px 8px}
.btns i{display:inline-block;width:30px;height:26px;margin-left:5px;background:#d6d3ce;color:#000;font:700 20px/24px Arimo;text-align:center;font-style:normal;
  border:2px solid;border-color:#fff #555 #555 #fff}
.body{padding:12px}
.view{background:#111;border:2px inset #888;display:flex;align-items:center;justify-content:center;overflow:hidden}
.view img{width:96%}
.btn{display:inline-block;background:#d6d3ce;border:3px solid;border-color:#fff #555 #555 #fff;padding:8px 22px;font:700 26px Arimo;color:#000;margin:0 6px}
.btn.go{outline:2px dotted #000;outline-offset:-7px}
.err{display:flex;gap:18px;align-items:center;font:26px Arimo;color:#000;line-height:1.3}
.err .x{flex:none;width:76px;height:76px;border-radius:50%;background:#e0102a;color:#fff;font:700 54px/76px Arimo;text-align:center;border:3px solid #7a0010}
.bar{height:34px;border:2px inset #888;background:#fff;padding:3px}
.bar div{height:100%;width:99%;background:repeating-linear-gradient(90deg,${PINK} 0 22px,#fff 22px 26px)}
.ico{width:130px;text-align:center;font:700 22px Arimo;color:#fff;text-shadow:1px 1px 2px #000}
.ico .g{font-size:64px;line-height:1.1;filter:drop-shadow(0 0 8px ${PINK})}
.task{left:0;bottom:0;width:1080px;height:84px;background:#d6d3ce;border-top:3px solid #fff;display:flex;align-items:center;gap:12px;padding:0 10px;box-sizing:border-box}
.start{font:700 30px Arimo;padding:6px 16px;border:3px solid;border-color:#fff #555 #555 #fff;color:#000}
.start b{color:${PINK}}
.tab{font:22px Arimo;padding:8px 12px;border:3px solid;border-color:#555 #fff #fff #555;background:#e8e6e2;color:#000;white-space:nowrap}
.clock{margin-left:auto;font:26px VT323;padding:6px 12px;border:2px inset #999;color:#000}
.logo{left:90px;top:30px;width:900px;filter:drop-shadow(0 0 22px rgba(255,47,160,.85)) drop-shadow(0 0 50px rgba(157,0,255,.5))}
</style></head><body><div id="c">
<img class="a logo" src="${d("promo/source/private/gen/brootal-kids-clean.png")}">

${icon(30, 340, "my top 8", "♡")}${icon(30, 500, "rawr.mp3", "♫")}${icon(30, 660, "posers.txt", "☠")}

${win("goblin_tee.jpg", 150, 330, 560, `<div class="view" style="height:560px"><img src="${d("promo/brootal-goblin-unisex.png")}"></div>`, "transform:rotate(-2deg)")}
${win("wolf_tee.jpg", 470, 640, 580, `<div class="view" style="height:580px"><img src="${d("promo/wolf/brootal-wolf-unisex-blue.png")}"></div>`, "transform:rotate(2deg)", "linear-gradient(90deg,#0a6a9a,#28c5ff)")}

${win("brootal.exe", 70, 1300, 640, `<div class="err"><div class="x">✕</div><div><b>ERROR:</b> this shirt is TOO BROOTAL.<br>ur closet cannot handle it.</div></div>
  <div style="text-align:center;margin-top:16px"><span class="btn go">ADD TO CART</span><span class="btn">ADD TO CART</span></div>`, "", "linear-gradient(90deg,#8a0010,#e0102a)")}

${win("downloading brootal...", 380, 1570, 640, `<div style="font:24px Arimo;color:#000;margin-bottom:8px">goblin + wolf tees — $22.99 each</div><div class="bar"><div></div></div>
  <div style="font:22px Arimo;color:#000;margin-top:8px;display:flex;justify-content:space-between"><span>99% · 1 sec left</span><span><b>link in bio</b></span></div>`, "", "linear-gradient(90deg,#1d7a10,#39d01f)")}

<div class="a task">
  <span class="start">✦ <b>brootal</b></span>
  <span class="tab">goblin_tee.jpg</span><span class="tab">wolf_tee.jpg</span><span class="tab">@xx_brootalkidz_xx</span>
  <span class="clock">3:00 AM</span>
</div>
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
