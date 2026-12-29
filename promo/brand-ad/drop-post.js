// Scene "drop post" ad (1080 x 1920) for the Skeleton Zombie tee: rhinestone-filled chunky title + striped
// "OUT NOW!!", the purple tee with a thick pink neon glow, black tee inset, big faded gray graffiti letters in the
// background, slanted pink "black + purple" note and the store URL. Inspired by the general scene pre-order post
// look; all wording/art here is Brootal Kids' own. Uses the user's zombie mockups (private) -> private output.
// run from repo root:
//   node promo/brand-ad/drop-post.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/drop-post-ad.png"] = process.argv.slice(2);
const PINK = "#FF2FD0", CYAN = "#2BF0FF";

// faded background graffiti words [text, x, y, size, rot]
const BG = [["BROOTAL", -60, 380, 300, -8], ["KIDS", 420, 900, 360, 6], ["STAY", -40, 1250, 260, 4], ["SCENE", 300, 1560, 280, -6], ["XX", 760, 120, 260, 10]];
// splatter blobs
const SPL = Array.from({ length: 26 }, (_, i) => [(i * 211) % 1080, (i * 337) % 1920, 20 + ((i * 53) % 90)]);

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bungee&family=Rubik+Mono+One&family=Lilita+One&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#1a1a1c;font-family:Bungee;color:#fff}
.a{position:absolute}
.bg{font:400 var(--s) 'Rubik Mono One';color:#38383d;-webkit-text-stroke:6px #121214;white-space:nowrap;letter-spacing:-6px}
.spl{border-radius:50%;background:#0c0c0d}
.t{left:0;width:1080px;text-align:center;white-space:nowrap}
.rh{font:400 150px 'Rubik Mono One';letter-spacing:-4px}
.rh.back{color:#000;-webkit-text-stroke:22px #000;text-shadow:8px 10px 0 #000,0 0 40px ${PINK},0 0 80px ${PINK}}
.rh.front{-webkit-text-stroke:5px #000;color:transparent;-webkit-background-clip:text;background-clip:text;
  background:radial-gradient(circle at 35% 35%,#fff 0 2px,#d8d8e0 3px,#6b6b75 6px,#2a2a30 7.5px,transparent 8px) 0 0/16px 16px,
             radial-gradient(circle at 35% 35%,#fff 0 2px,#cfcfd8 3px,#5d5d66 6px,#222 7.5px,transparent 8px) 8px 8px/16px 16px,#3a3a42;
  -webkit-background-clip:text;background-clip:text}
.st{font:400 170px Bungee}
.st.back{color:#000;-webkit-text-stroke:20px #000;text-shadow:8px 10px 0 #000,0 0 40px ${PINK}}
.st.front{color:transparent;-webkit-text-stroke:4px #000;background:repeating-linear-gradient(#fff 0 12px,${CYAN} 12px 26px);-webkit-background-clip:text;background-clip:text}
.tee{filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff) drop-shadow(0 0 16px ${PINK}) drop-shadow(0 0 34px ${PINK}) drop-shadow(0 0 60px ${PINK})}
.slant{font:400 92px/0.95 'Lilita One';color:#ffd6f6;-webkit-text-stroke:3px ${PINK};text-shadow:0 0 18px ${PINK},5px 5px 0 #000;transform:rotate(14deg);text-align:center}
.url{left:0;width:1080px;text-align:center;font:400 88px 'Lilita One';color:#ffd6f6;-webkit-text-stroke:3px ${PINK};
  text-shadow:0 0 18px ${PINK},0 0 40px ${PINK},5px 6px 0 #000;letter-spacing:1px}
.name{left:0;width:1080px;text-align:center;font:400 46px Bungee;color:#fff;letter-spacing:4px;text-shadow:0 0 14px ${CYAN},4px 4px 0 #000}
</style></head><body><div id="c">
${SPL.map(([x, y, r]) => `<div class="a spl" style="left:${x}px;top:${y}px;width:${r}px;height:${r * 0.8}px"></div>`).join("")}
${BG.map(([t, x, y, s, r]) => `<div class="a bg" style="--s:${s}px;left:${x}px;top:${y}px;transform:rotate(${r}deg)">${t}</div>`).join("")}
<div class="a t rh back" style="top:70px">NEW DROP</div>
<div class="a t rh front" style="top:70px">NEW DROP</div>
<div class="a t st back" style="top:235px">OUT NOW!!</div>
<div class="a t st front" style="top:235px">OUT NOW!!</div>
<img class="a tee" src="${d("promo/source/private/zombie/zombie-purple-cut.png")}" style="left:170px;top:510px;width:760px">
<img class="a tee" src="${d("promo/source/private/zombie/zombie-black-cut.png")}" style="left:-30px;top:1100px;width:360px;transform:rotate(-10deg)">
<div class="a slant" style="left:690px;top:1270px;width:380px">black<br>+ purple<br>$22.99</div>
<div class="a name" style="top:1560px">SKELETON ZOMBIE TEE</div>
<div class="a url" style="top:1650px">brootalkids.net</div>
<div class="a name" style="top:1790px;font-size:34px;text-shadow:0 0 12px ${PINK},3px 3px 0 #000">@XX_BROOTALKIDZ_XX</div>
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
