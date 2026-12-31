// "Build ur fit" comment ad (1080 x 1920): hoodies A-D + tees 1-4, comment a combo like B3, same layout family as drop-post.js: rhinestone-filled chunky title + striped
// "OUT NOW!!", the purple tee with a thick pink neon glow, black tee inset, faded gray copies of the user's drippy
// lettering in the background, slanted pink "black + purple" note and the store URL. Inspired by the general scene pre-order post
// look; all wording/art here is Brootal Kids' own. Uses the user's zombie mockups (private) -> private output.
// run from repo root:
//   node promo/brand-ad/build-fit.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const BLOOD = d("promo/source/private/lettering/brootal-kids-green.png");
const H = (c) => d(`promo/source/private/hoodies-flat/${c}-cut.png`);
const [OUT = "promo/source/private/build-fit-ad.png"] = process.argv.slice(2);
const PINK = "#FF2FD0", CYAN = "#2BF0FF", SLIME = "#39FF14", PURP = "#B04DFF", RED = "#FF1A3C";

// faded background graffiti words [text, x, y, size, rot]
const BG = [["BROOTAL", -40, 420, 290, -8], ["KIDS", 480, 880, 330, 6], ["STAY", -30, 1220, 270, 4], ["BROOTAL", 250, 1560, 280, -6], ["XX", 800, 120, 240, 10]];
// faded copies of the user's bloody red lettering [x, y, width, rot, opacity]
const BGL = [[-260, 470, 1500, -9, .28], [-120, 930, 1400, 7, .24], [-300, 1330, 1600, -5, .26], [-80, 1640, 1300, 8, .22], [60, -10, 1100, 4, .14]];
// splatter blobs
const SPL = Array.from({ length: 26 }, (_, i) => [(i * 211) % 1080, (i * 337) % 1920, 20 + ((i * 53) % 90)]);

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bungee&family=Rubik+Mono+One&family=Lilita+One&family=Creepster&family=Nosifer&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#17141b;font-family:Bungee;color:#fff}
.a{position:absolute}
.bg{font:400 var(--s) Creepster;color:#3a3043;-webkit-text-stroke:4px #121014;white-space:nowrap;letter-spacing:2px}
.bgl{filter:grayscale(1) brightness(.45)}
.spl{border-radius:50%;background:#0c0c0d}
.t{white-space:nowrap}
.ttl{left:34px;top:120px;width:760px;height:300px;transform:rotate(-7deg);transform-origin:left top;z-index:5}
.rh{font:400 100px 'Rubik Mono One';letter-spacing:-4px;word-spacing:-50px}
.rh.back{color:#000;-webkit-text-stroke:18px #000;text-shadow:8px 10px 0 #000,0 0 40px ${CYAN},0 0 80px ${CYAN}}
.rh.front{-webkit-text-stroke:5px #000;color:transparent;-webkit-background-clip:text;background-clip:text;
  background:radial-gradient(circle at 35% 35%,#fff 0 2px,#e4e4ec 3px,#8a8a96 6px,#2a2a30 7.5px,transparent 8px) 0 0/16px 16px,
             radial-gradient(circle at 35% 35%,#fff 0 2px,#d6d6e0 3px,#6e6e7a 6px,#222 7.5px,transparent 8px) 8px 8px/16px 16px,#4a4a54;
  -webkit-background-clip:text;background-clip:text}
.st{font:400 96px Bungee}
.st.back{color:#000;-webkit-text-stroke:16px #000;text-shadow:8px 10px 0 #000,0 0 40px ${PINK},0 0 80px ${PINK}}
.st.front{color:transparent;-webkit-text-stroke:4px #000;background:repeating-linear-gradient(#fff 0 10px,${PINK} 10px 22px);-webkit-background-clip:text;background-clip:text}
.tee{filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff) drop-shadow(0 0 14px var(--g)) drop-shadow(0 0 30px var(--g)) drop-shadow(0 20px 20px #000)}
.slant{font:400 92px/0.95 'Lilita One';color:#ffe0f8;-webkit-text-stroke:3px ${PINK};text-shadow:0 0 18px ${PINK},5px 5px 0 #000;transform:rotate(14deg);text-align:center}
.num{width:110px;height:110px;border-radius:50%;background:#000;border:5px solid var(--g);box-shadow:0 0 20px var(--g);z-index:7;
  display:flex;align-items:center;justify-content:center;font:400 64px Bungee;color:#fff;text-shadow:0 0 12px var(--g)}
.lbl{text-align:center;font:400 54px 'Lilita One';color:#fff;-webkit-text-stroke:2px var(--g);text-shadow:0 0 16px var(--g),4px 4px 0 #000;z-index:7}
.num.sm{width:90px;height:90px;font-size:50px}
.plus{left:0;width:1080px;top:860px;text-align:center;font:400 120px Bungee;color:#fff;text-shadow:0 0 20px ${PINK},5px 5px 0 #000;z-index:7}
.ex{left:0;width:1080px;top:1450px;text-align:center;font:400 46px 'Lilita One';color:#fff;text-shadow:0 0 12px ${CYAN},3px 3px 0 #000}
.ex b{color:${CYAN};font-weight:400}
.url{left:0;width:1080px;text-align:center;font:400 88px 'Lilita One';color:#e4ffd8;-webkit-text-stroke:3px ${SLIME};
  text-shadow:0 0 18px ${SLIME},0 0 40px rgba(57,255,20,.7),5px 6px 0 #000;letter-spacing:1px}
.name{left:0;width:1080px;text-align:center;font:400 46px Bungee;color:#fff;letter-spacing:4px;text-shadow:0 0 14px ${PINK},4px 4px 0 #000}
</style></head><body><div id="c">
${SPL.map(([x, y, r]) => `<div class="a spl" style="left:${x}px;top:${y}px;width:${r}px;height:${r * 0.8}px"></div>`).join("")}
${BGL.map(([x, y, w, r, o]) => `<img class="a bgl" src="${BLOOD}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg);opacity:${o}">`).join("")}
<div class="a ttl">
  <div class="a t rh back" style="left:0;top:0">BUILD UR</div>
  <div class="a t rh front" style="left:0;top:0">BUILD UR</div>
  <div class="a t st back" style="left:330px;top:112px">FIT!!</div>
  <div class="a t st front" style="left:330px;top:112px">FIT!!</div>
</div>
<div class="a slant" style="left:800px;top:60px;width:270px;font-size:58px;z-index:5;top:100px;left:790px">comment<br>ur<br>combo!!</div>
${[["pink","PINK","A"],["blue","CYAN","B"],["green","SLIME","C"],["red","RED","D"]].map(([c,g,n],i)=>{const x=20+i*262,r=[-5,3,-3,5][i];return `
<img class="a tee" src="${H(c)}" style="--g:${({PINK,CYAN,SLIME,RED})[g]};left:${x}px;top:420px;width:250px;transform:rotate(${r}deg)">
<div class="a num sm" style="--g:${({PINK,CYAN,SLIME,RED})[g]};left:${x+70}px;top:775px">${n}</div>`}).join("")}
<div class="a plus">+</div>
${[["promo/brootal-goblin-unisex.png","PURP","1"],["promo/wolf/brootal-wolf-unisex-blue.png","CYAN","2"],["promo/source/private/zombie/zombie-black-cut.png","SLIME","3"],["promo/source/private/zombie/zombie-purple-cut.png","RED","4"]].map(([f,g,n],i)=>{const x=10+i*265,r=[4,-3,3,-4][i];return `
<img class="a tee" src="${d(f)}" style="--g:${({PURP,CYAN,SLIME,RED})[g]};left:${x}px;top:1010px;width:270px;transform:rotate(${r}deg)">
<div class="a num sm" style="--g:${({PURP,CYAN,SLIME,RED})[g]};left:${x+80}px;top:1325px">${n}</div>`}).join("")}
<div class="a ex">ex: <b>B3</b> = brootal blue + brootal zombie black</div>
<div class="a name" style="top:1560px">HOODIES $37.99 · TEES $22.99</div>
<div class="a url" style="top:1650px">brootalkids.net</div>
<div class="a name" style="top:1790px;font-size:34px;text-shadow:0 0 12px ${CYAN},3px 3px 0 #000">@XX_BROOTALKIDZ_XX</div>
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
