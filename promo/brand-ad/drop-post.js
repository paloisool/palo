// Scene "drop post" ad (1080 x 1920) for the Skeleton Zombie tee: rhinestone-filled chunky title + striped
// "OUT NOW!!", the purple tee with a thick pink neon glow, black tee inset, faded copies of the user's bloody red
// lettering in the background, slanted pink "black + purple" note and the store URL. Inspired by the general scene pre-order post
// look; all wording/art here is Brootal Kids' own. Uses the user's zombie mockups (private) -> private output.
// run from repo root:
//   node promo/brand-ad/drop-post.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const BLOOD = d("promo/source/private/lettering/brootal-kids-blood.png");
const [OUT = "promo/source/private/drop-post-ad.png"] = process.argv.slice(2);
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
.bgl{filter:brightness(.75) saturate(1.2)}
.spl{border-radius:50%;background:#0c0c0d}
.t{left:0;width:1080px;text-align:center;white-space:nowrap}
.rh{font:400 150px 'Rubik Mono One';letter-spacing:-4px}
.rh.back{color:#000;-webkit-text-stroke:22px #000;text-shadow:8px 10px 0 #000,0 0 40px ${RED},0 0 80px ${RED}}
.rh.front{-webkit-text-stroke:5px #000;color:transparent;-webkit-background-clip:text;background-clip:text;
  background:radial-gradient(circle at 35% 35%,#f2ffe8 0 2px,#8dff5c 3px,#2fbf12 6px,#0b4a05 7.5px,transparent 8px) 0 0/16px 16px,
             radial-gradient(circle at 35% 35%,#f2ffe8 0 2px,#7dff4a 3px,#25a00e 6px,#083a04 7.5px,transparent 8px) 8px 8px/16px 16px,#0d3a08;
  -webkit-background-clip:text;background-clip:text}
.st{font:400 170px Bungee}
.st.back{color:#000;-webkit-text-stroke:20px #000;text-shadow:8px 10px 0 #000,0 0 40px ${RED},0 0 80px ${RED}}
.st.front{color:transparent;-webkit-text-stroke:4px #000;background:repeating-linear-gradient(#efe0ff 0 12px,${PURP} 12px 26px);-webkit-background-clip:text;background-clip:text}
.tee{filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff) drop-shadow(0 0 16px ${RED}) drop-shadow(0 0 34px ${RED}) drop-shadow(0 0 60px rgba(255,26,60,.75))}
.slant{font:400 92px/0.95 'Lilita One';color:#ffdfe3;-webkit-text-stroke:3px ${RED};text-shadow:0 0 18px ${RED},5px 5px 0 #000;transform:rotate(14deg);text-align:center}
.url{left:0;width:1080px;text-align:center;font:400 88px 'Lilita One';color:#ffdfe3;-webkit-text-stroke:3px ${RED};
  text-shadow:0 0 18px ${RED},0 0 40px rgba(255,26,60,.75),5px 6px 0 #000;letter-spacing:1px}
.name{left:0;width:1080px;text-align:center;font:400 46px Bungee;color:#fff;letter-spacing:4px;text-shadow:0 0 14px ${RED},4px 4px 0 #000}
</style></head><body><div id="c">
${SPL.map(([x, y, r]) => `<div class="a spl" style="left:${x}px;top:${y}px;width:${r}px;height:${r * 0.8}px"></div>`).join("")}
${BGL.map(([x, y, w, r, o]) => `<img class="a bgl" src="${BLOOD}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${r}deg);opacity:${o}">`).join("")}
<div class="a t rh back" style="top:70px">NEW DROP</div>
<div class="a t rh front" style="top:70px">NEW DROP</div>
<div class="a t st back" style="top:235px">OUT NOW!!</div>
<div class="a t st front" style="top:235px">OUT NOW!!</div>
<img class="a tee" src="${d("promo/source/private/zombie/zombie-purple-cut.png")}" style="left:170px;top:510px;width:760px">
<img class="a tee" src="${d("promo/source/private/zombie/zombie-black-cut.png")}" style="left:-30px;top:1100px;width:360px;transform:rotate(-10deg)">
<div class="a slant" style="left:690px;top:1270px;width:380px">black<br>+ purple<br>$22.99</div>
<div class="a name" style="top:1560px">SKELETON ZOMBIE TEE</div>
<div class="a url" style="top:1650px">brootalkids.net</div>
<div class="a name" style="top:1790px;font-size:34px;text-shadow:0 0 12px ${RED},3px 3px 0 #000">@XX_BROOTALKIDZ_XX</div>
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
