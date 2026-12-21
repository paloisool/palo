// "Cute on the outside / brootal on the inside" ad (1080 x 1920). Top half: pink, glittery, the cute hoodies.
// Bottom half: black + blood red, the goblin and wolf tees. A blood drip edge joins them.
// Uses the private hoodie cutouts, so the output stays in the private folder.
// run from repo root:
//   python3 promo/brand-ad/layers.py
//   node promo/brand-ad/cute-brootal.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/cute-brootal-ad.png"] = process.argv.slice(2);
const PINK = "#FF2FA0", BLOOD = "#B00018";
const HC = (c) => `promo/source/private/hoodies-your-cut/hoodie-${c}-front-transparent.png`;
const SPLIT = 930; // y where the pink half ends and the blood starts

// blood drip edge: a wavy band along SPLIT with drips of mixed lengths hanging down
function drips() {
  let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let dPath = `M0 ${SPLIT - 30} `, hi = "";
  for (let x = 0; x <= 1080; x += 40) {
    const y = SPLIT - 30 + 14 * Math.sin(x / 70);
    dPath += `L${x} ${y} `;
  }
  dPath += `L1080 ${SPLIT + 40} L0 ${SPLIT + 40} Z`;
  let ds = "";
  for (let x = 25; x < 1080; x += 45 + r() * 55) {
    const len = 30 + r() * (r() < 0.25 ? 150 : 80), w = 14 + r() * 16, y0 = SPLIT + 20;
    ds += `<path d="M${x - w / 2} ${y0} L${x - w / 2} ${y0 + len} A${w / 2} ${w / 2} 0 0 0 ${x + w / 2} ${y0 + len} L${x + w / 2} ${y0} Z"/>`;
    hi += `<ellipse cx="${x - w / 4}" cy="${y0 + len - 2}" rx="${w / 8}" ry="${w / 4}" fill="#fff" opacity=".35"/>`;
  }
  return `<svg class="a" viewBox="0 0 1080 1920" width="1080" height="1920" style="left:0;top:0">
    <defs><linearGradient id="bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0102a"/><stop offset="1" stop-color="#6a000c"/></linearGradient></defs>
    <g fill="url(#bl)" style="filter:drop-shadow(0 6px 10px rgba(0,0,0,.6))"><path d="${dPath}"/>${ds}</g>${hi}</svg>`;
}

// your blood drip graphics (cut from the white sheet with cut-white.py), three side by side across the split,
// the middle one flipped so the dark ends meet; falls back to the drawn drips if they aren't there
const BLOOD_DIR = "promo/source/private/blood";
function bloodDrips() {
  const parts = [["drip-a", 1], ["drip-b", -1], ["drip-c", 1]].map(([n, flip]) => {
    const b = fs.readFileSync(path.join(ROOT, BLOOD_DIR, n + ".png"));
    return { n, flip, w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  });
  const k = 1110 / parts.reduce((t, p) => t + p.w, 0);
  let x = -15;
  return parts.map((p) => { const w = p.w * k, el = `<img class="a" src="${d(BLOOD_DIR + "/" + p.n + ".png")}" style="left:${x}px;top:${SPLIT - 22}px;width:${w + 6}px;transform:scaleX(${p.flip});filter:brightness(1.45) saturate(1.3) drop-shadow(0 0 10px rgba(255,20,50,.55))">`; x += w; return el; }).join("");
}

const img = (f, x, y, w, rot, glow, big = 16) =>
  `<img class="a" src="${d(f)}" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${rot}deg);${big ? `filter:drop-shadow(0 0 ${big}px ${glow}) drop-shadow(0 0 ${big * 2.5}px ${glow})` : ""}">`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Metal+Mania&family=Rubik+Bubbles&family=Rubik+Wet+Paint&family=VT323&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000}
.a{position:absolute}
#top{left:0;top:0;width:1080px;height:${SPLIT}px;
  background:radial-gradient(circle at 50% 45%,#ffd6ee 0,#ff8fcf 45%,#ff4fb0 100%)}
#top:after{content:"";position:absolute;inset:0;opacity:.18;
  background:repeating-conic-gradient(#fff 0 25%,transparent 0 50%) 0 0/90px 90px}
#bot{left:0;top:${SPLIT}px;width:1080px;height:${1920 - SPLIT}px;
  background:radial-gradient(circle at 50% 35%,#3a0008 0,#140003 55%,#000 100%)}
.cute{left:0;width:1080px;text-align:center;font-family:'Rubik Bubbles';color:#fff;font-size:92px;line-height:1;
  -webkit-text-stroke:3px #c8006e;text-shadow:0 6px 0 #c8006e,0 0 24px #fff}
.cute small{display:block;font-size:52px;margin-top:6px}
.brut{left:0;width:1080px;text-align:center;font-family:'Rubik Wet Paint';color:#e0102a;font-size:86px;line-height:1;
  -webkit-text-stroke:2px #ff3350;text-shadow:0 0 18px rgba(255,0,40,.7),0 0 4px #000}
.brut small{display:block;font-family:'Metal Mania';color:#fff;-webkit-text-stroke:0;font-size:54px;text-shadow:0 0 12px ${BLOOD};margin-top:6px}
.handle{left:0;width:1080px;text-align:center;font-family:'Metal Mania';font-size:40px;color:#fff;text-shadow:0 0 12px ${BLOOD}}
</style></head><body><div id="c">
<div id="top" class="a"></div><div id="bot" class="a"></div>

<div class="a cute" style="top:52px">cute on the outside<small>♡ zip hoodies ♡</small></div>
${img(HC("pink"), 120, 230, 400, -6, "#fff", 14)}
${img(HC("blue"), 560, 230, 400, 6, "#fff", 14)}
${img("designs/hearts/heart-glitter.png", 20, 560, 150, -14, "#fff", 6)}
${img("designs/hearts/heart-pink-checker.png", 930, 600, 130, 12, "#fff", 6)}
${img("designs/barbed/barbed-hearts-white.png", 440, 250, 200, 0, "#fff", 0)}

${fs.existsSync(path.join(ROOT, BLOOD_DIR, "drip-a.png")) ? bloodDrips() : drips()}

${fs.existsSync(path.join(ROOT, BLOOD_DIR, "text2.png"))
  ? `<img class="a" src="${d(BLOOD_DIR + "/text2.png")}" style="left:50px;top:1078px;width:980px;filter:brightness(1.15) drop-shadow(0 0 14px rgba(255,20,50,.6))">
     <div class="a brut" style="top:1192px"><small>goblin + wolf tees</small></div>`
  : `<div class="a brut" style="top:1100px">brootal on the inside<small>goblin + wolf tees</small></div>`}
${img("promo/brootal-goblin-unisex.png", 95, 1255, 420, -6, "#ff1030", 18)}
${img("promo/wolf/brootal-wolf-unisex-blue.png", 565, 1265, 420, 6, "#ff1030", 18)}
${img("designs/hearts/heart-black-red.png", 10, 1290, 110, -12, BLOOD, 6)}
${img("designs/hearts/heart-broken.png", 960, 1290, 110, 12, BLOOD, 6)}

<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:290px;top:1705px;width:500px;filter:drop-shadow(0 0 16px rgba(255,16,48,.8))">
<div class="a handle" style="top:1868px;font-size:34px">@xx_brootalkidz_xx ✦ link in bio</div>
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
