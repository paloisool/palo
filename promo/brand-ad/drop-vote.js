// Feed post (1080 x 1920): "SHOULD I DROP THIS??" comment vote for the stacked brass-knuckles tee in green,
// red, pink on black tees. People vote in the comments (no poll sticker on a feed post). Uses private tee mockups -> private output.
// run from repo root:
//   node promo/brand-ad/drop-vote.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const T = (c) => d(`promo/source/private/zombie/knuckles-tee-${c}.png`);
const [OUT = "promo/source/private/drop-vote.png"] = process.argv.slice(2);
const PINK = "#FF2FD0", SLIME = "#39FF14", RED = "#FF1A3C", CYAN = "#2BF0FF";
const BLOOD = d("promo/source/private/lettering/brootal-kids-green.png");
const BGL = [[-260, 470, 1500, -9, .28], [-120, 930, 1400, 7, .24], [-300, 1330, 1600, -5, .26], [-80, 1640, 1300, 8, .22], [60, -10, 1100, 4, .14]];

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bungee&family=Rubik+Mono+One&family=Lilita+One&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#17141b;color:#fff;font-family:Bungee}
.a{position:absolute}
.bgl{filter:grayscale(1) brightness(.45)}
.t{white-space:nowrap}
.ttl{left:34px;top:140px;width:1000px;transform:rotate(-6deg);transform-origin:left top;z-index:5}
.rh{font:400 112px 'Rubik Mono One';letter-spacing:-4px;word-spacing:-40px}
.rh.back{color:#000;-webkit-text-stroke:18px #000;text-shadow:8px 10px 0 #000,0 0 40px ${CYAN},0 0 80px ${CYAN}}
.rh.front{-webkit-text-stroke:5px #000;color:transparent;
  background:radial-gradient(circle at 35% 35%,#fff 0 2px,#e4e4ec 3px,#8a8a96 6px,#2a2a30 7.5px,transparent 8px) 0 0/16px 16px,
             radial-gradient(circle at 35% 35%,#fff 0 2px,#d6d6e0 3px,#6e6e7a 6px,#222 7.5px,transparent 8px) 8px 8px/16px 16px,#4a4a54;
  -webkit-background-clip:text;background-clip:text}
.st{font:400 100px Bungee}
.st.back{color:#000;-webkit-text-stroke:16px #000;text-shadow:8px 10px 0 #000,0 0 40px ${PINK},0 0 80px ${PINK}}
.st.front{color:transparent;-webkit-text-stroke:4px #000;background:repeating-linear-gradient(#fff 0 10px,${PINK} 10px 22px);-webkit-background-clip:text;background-clip:text}
.tee{filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 14px var(--g)) drop-shadow(0 0 34px var(--g)) drop-shadow(0 20px 20px #000)}
.lbl{font:400 56px 'Lilita One';color:#fff;-webkit-text-stroke:2px var(--g);text-shadow:0 0 16px var(--g),4px 4px 0 #000;text-align:center}
.sub{left:0;width:1080px;text-align:center;font:400 44px Bungee;letter-spacing:3px;text-shadow:0 0 14px ${PINK},4px 4px 0 #000}
.vote{left:0;width:1080px;text-align:center;font:400 64px 'Lilita One';color:#ffe0f8;-webkit-text-stroke:2px ${PINK};text-shadow:0 0 18px ${PINK},4px 4px 0 #000}
.vote b{color:#fff;-webkit-text-stroke:2px ${SLIME};text-shadow:0 0 18px ${SLIME},4px 4px 0 #000;font-weight:400}
.vote.sm{font-size:52px}
.tag{left:790px;top:70px;width:270px;transform:rotate(8deg);text-align:center;font:400 60px/1.05 'Lilita One';color:#ffd6f5;-webkit-text-stroke:2px ${PINK};text-shadow:0 0 16px ${PINK},4px 4px 0 #000;z-index:6}
.h{left:0;width:1080px;text-align:center;font:400 32px Bungee;letter-spacing:4px;text-shadow:0 0 12px ${CYAN},3px 3px 0 #000}
</style></head><body><div id="c">
${BGL.map(([x, y, w, r, o]) => `<img class="a bgl" src="${BLOOD}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg);opacity:${o}">`).join("")}
<div class="a ttl">
  <div class="a t rh back" style="left:0;top:0">SHOULD I</div><div class="a t rh front" style="left:0;top:0">SHOULD I</div>
  <div class="a t st back" style="left:150px;top:125px">DROP THIS??</div><div class="a t st front" style="left:150px;top:125px">DROP THIS??</div>
</div>
<img class="a tee" src="${T("red")}" style="--g:${RED};left:-60px;top:640px;width:500px;transform:rotate(-9deg)">
<img class="a tee" src="${T("pink")}" style="--g:${PINK};left:640px;top:640px;width:500px;transform:rotate(9deg)">
<img class="a tee" src="${T("green")}" style="--g:${SLIME};left:205px;top:540px;width:670px;z-index:3">
<div class="a lbl" style="--g:${RED};left:0;top:1170px;width:360px">red</div>
<div class="a lbl" style="--g:${SLIME};left:360px;top:1205px;width:360px;z-index:4">green</div>
<div class="a lbl" style="--g:${PINK};left:720px;top:1170px;width:360px">pink</div>
<div class="a sub" style="top:1315px">BROOTAL KNUCKLES TEE</div>
<div class="a vote" style="top:1400px">comment <b>YES</b> or <b>NO</b> 👇</div>
<div class="a vote sm" style="top:1490px">+ ur color 🖤</div>
<div class="a tag">comment<br>to vote!!</div>
<div class="a h" style="top:1620px">@XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  if (process.env.LAYERS) await require("./layers")(p, path.join(ROOT, process.env.LAYERS));
  await b.close();
  console.log("rendered", OUT);
})();
