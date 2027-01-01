// Notice post (1080 x 1920): apology for orders printed DTF instead of DTG, issue solved, quality promise.
// Uses private lettering -> private output.
// run from repo root:
//   node promo/brand-ad/apology.js [out.png] [post|story]
// story: everything kept inside the story safe zone (top 250 / bottom 270 px clear of app UI).
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/apology-post.png", MODE = "post"] = process.argv.slice(2);
const Y = MODE === "story" ? { ttl: 305, card: 625, sig: 1515, h: 1595 } : { ttl: 170, card: 560, sig: 1520, h: 1615 };
const PINK = "#FF2FD0", SLIME = "#39FF14", CYAN = "#2BF0FF";
const LET = d("promo/source/private/lettering/brootal-kids-green.png");
const BGL = [[-260, 520, 1500, -9, .2], [-120, 980, 1400, 7, .16], [-300, 1400, 1600, -5, .18], [60, -10, 1100, 4, .1]];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bungee&family=Rubik+Mono+One&family=Lilita+One&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#141118;color:#fff;font-family:'Lilita One'}
.a{position:absolute}
.bgl{filter:grayscale(1) brightness(.4)}
.t{white-space:nowrap}
.ttl{left:60px;top:${Y.ttl}px;width:1000px;transform:rotate(-5deg);transform-origin:left top;z-index:5}
.rh{font:400 96px 'Rubik Mono One';letter-spacing:-4px;word-spacing:-34px}
.rh.back{color:#000;-webkit-text-stroke:18px #000;text-shadow:8px 10px 0 #000,0 0 40px ${CYAN},0 0 80px ${CYAN}}
.rh.front{-webkit-text-stroke:5px #000;color:transparent;
  background:radial-gradient(circle at 35% 35%,#fff 0 2px,#e4e4ec 3px,#8a8a96 6px,#2a2a30 7.5px,transparent 8px) 0 0/16px 16px,
             radial-gradient(circle at 35% 35%,#fff 0 2px,#d6d6e0 3px,#6e6e7a 6px,#222 7.5px,transparent 8px) 8px 8px/16px 16px,#4a4a54;
  -webkit-background-clip:text;background-clip:text}
.st{font:400 120px Bungee}
.st.back{color:#000;-webkit-text-stroke:16px #000;text-shadow:8px 10px 0 #000,0 0 40px ${PINK},0 0 80px ${PINK}}
.st.front{color:transparent;-webkit-text-stroke:4px #000;background:repeating-linear-gradient(#fff 0 11px,${PINK} 11px 24px);-webkit-background-clip:text;background-clip:text}
.card{left:70px;top:${Y.card}px;width:860px;padding:56px 40px 60px;background:rgba(10,8,14,.88);border:4px solid ${PINK};border-radius:34px;
  box-shadow:0 0 30px ${PINK},inset 0 0 30px rgba(255,47,208,.25);text-align:center;z-index:4}
.card p{margin:0 0 34px;font-size:54px;line-height:1.18;color:#fff;text-shadow:3px 3px 0 #000}
.card p.sm{font-size:42px;color:#e8dcef}
.hl{color:${PINK};text-shadow:0 0 14px ${PINK},3px 3px 0 #000}
.ok{display:inline-block;margin:6px 0 34px;padding:14px 34px;border:4px solid ${SLIME};border-radius:20px;font:400 52px Bungee;color:${SLIME};
  text-shadow:0 0 16px ${SLIME};box-shadow:0 0 22px ${SLIME},inset 0 0 18px rgba(57,255,20,.25)}
.card p.last{margin:0;font-size:58px;color:#fff;text-shadow:0 0 18px ${CYAN},3px 3px 0 #000}
.sig{left:0;width:1080px;top:${Y.sig}px;text-align:center;font-size:56px;color:#ffe0f8;-webkit-text-stroke:2px ${PINK};text-shadow:0 0 18px ${PINK},4px 4px 0 #000}
.h{left:0;width:1080px;top:${Y.h}px;text-align:center;font:400 32px Bungee;letter-spacing:4px;text-shadow:0 0 12px ${CYAN},3px 3px 0 #000}
</style></head><body><div id="c">
${BGL.map(([x, y, w, r, o]) => `<img class="a bgl" src="${LET}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg);opacity:${o}">`).join("")}
<div class="a ttl">
  <div class="a t rh back" style="left:0;top:0">A NOTE FROM US</div><div class="a t rh front" style="left:0;top:0">A NOTE FROM US</div>
  <div class="a t st back" style="left:180px;top:120px">SORRY!!</div><div class="a t st front" style="left:180px;top:120px">SORRY!!</div>
</div>
<div class="a card">
  <p>some recent orders came out with the <span class="hl">wrong kind of print</span></p>
  <p class="sm">a stiff print that sits on top of the shirt, instead of our soft print that soaks right into the tee</p>
  <p>we're so sorry to everyone who placed an order &amp; for the inconvenience 🖤</p>
  <div class="ok">✔ ISSUE SOLVED</div>
  <p class="last">we promise quality tees</p>
</div>
<div class="a sig">— brootal kids 🖤</div>
<div class="a h">@XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
