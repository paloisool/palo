// "Top 8" ad (1080 x 1920): the brand as an old-school profile page, with the 6 products as its Top 8 friends.
// The hoodie cutouts and collage stickers are private, so the output stays in the private folder.
// run from repo root:
//   python3 promo/brand-ad/layers.py
//   node promo/brand-ad/top8.js [out.png]
// REFS=0 leaves out the MySpace collage stickers (use for paid ads).
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/top8-ad.png"] = process.argv.slice(2);
const PINK = "#FF2FA0", LIME = "#39FF14", CYAN = "#28F5FF";
const HC = (c) => `promo/source/private/hoodies-your-cut/hoodie-${c}-front-transparent.png`;

// [label, image, glow, price]
const TOP8 = [
  ["goblin tee", "promo/brootal-goblin-unisex.png", PINK, "$22.99"],
  ["wolf tee", "promo/wolf/brootal-wolf-unisex-blue.png", CYAN, "$22.99"],
  ["pink hoodie", HC("pink"), PINK, "$37.99"],
  ["blue hoodie", HC("blue"), CYAN, "$37.99"],
  ["green hoodie", HC("green"), "#3CCB4A", "$37.99"],
  ["red hoodie", HC("red"), "#FF2A45", "$37.99"],
  ["new tees", "SOON", LIME, "coming soon"],
  ["YOU?", null, PINK, "add me ♥"],
];

const REFS = [
  ["rawr", 760, 250, 230, 8], ["online", 840, 630, 170, -4], ["boo-you-whore", 880, 780, 130, 9],
  ["checker-heart", 30, 1660, 130, -8], ["myspace-whore", 0, 1835, 230, -5],
  ["suck-it", 905, 1615, 140, 8], ["skull-bow", 925, 1745, 135, 8],
];
const CUT = path.join(ROOT, "promo/source/private/myspace/cut");
const refSticker = ([n, x, y, w, r]) => {
  const b = fs.readFileSync(path.join(CUT, `${n}.png`));
  const h = Math.round(w * b.readUInt32BE(20) / b.readUInt32BE(16));
  return `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})" filter="url(#wglow)"><image href="data:image/png;base64,${b.toString("base64")}" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`;
};

// mystery tee for the "new tees coming soon" slot: neon tee outline with SOON inside
const SOON = `<svg viewBox="0 0 200 210" width="200" height="210" style="filter:drop-shadow(0 0 8px ${LIME}) drop-shadow(0 0 20px ${LIME})">
  <path d="M62 12 L20 32 L4 78 L38 90 L44 70 L44 200 L156 200 L156 70 L162 90 L196 78 L180 32 L138 12 Q100 40 62 12 Z"
    fill="#140022" stroke="${LIME}" stroke-width="5" stroke-linejoin="round" stroke-dasharray="14 8"/>
  <text x="100" y="125" text-anchor="middle" font-family="Metal Mania" font-size="78" fill="#fff" stroke="${PINK}" stroke-width="2">?</text>
  <text x="100" y="172" text-anchor="middle" font-family="Metal Mania" font-size="36" fill="${LIME}">SOON</text></svg>`;
const cell = ([label, f, glow, price]) => `<div class="cell">
  <div class="pic" style="--g:${glow}">${f === "SOON" ? SOON : f ? `<img src="${d(f)}">` : `<div class="you">?</div>`}</div>
  <div class="nm">${label}</div><div class="pr">${price}</div></div>`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Metal+Mania&family=Press+Start+2P&family=VT323&family=Arimo:wght@400;700&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")})}
.logo{position:absolute;left:150px;top:30px;width:780px;filter:drop-shadow(0 0 20px rgba(255,47,160,.85)) drop-shadow(0 0 44px rgba(157,0,255,.5))}
.box{position:absolute;left:40px;width:1000px;background:rgba(10,0,20,.82);border:3px solid ${PINK};box-shadow:0 0 18px ${PINK},0 0 40px rgba(255,47,160,.45)}
.bar{background:linear-gradient(#5a8fd8,#2f5fae);color:#fff;font:700 30px Arimo;padding:10px 18px;border-bottom:3px solid ${PINK}}
.bar b{color:#ffcc00}
.prof{top:300px;height:400px;display:flex;gap:30px;padding:0}
.prof .pp{width:330px;height:330px;margin:34px 0 0 30px;border:4px solid #fff;box-shadow:0 0 16px ${CYAN};background:#000}
.prof .pp img{width:100%;height:100%;object-fit:cover}
.info{margin-top:34px;font:34px VT323;color:#eee;line-height:1.25}
.info h1{margin:0 0 6px;font:64px 'Metal Mania';color:#fff;text-shadow:0 0 6px ${PINK},0 0 18px ${PINK}}
.info .k{color:${CYAN}}
.info .q{font:700 30px Arimo;color:#ffcc00;margin-bottom:8px}
.f8{top:740px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding:18px}
.cell{text-align:center}
.pic{height:270px;display:flex;align-items:center;justify-content:center;border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.05)}
.pic img{max-width:92%;max-height:94%;filter:drop-shadow(0 0 10px var(--g)) drop-shadow(0 0 24px var(--g))}
.you{font:120px 'Metal Mania';color:#fff;text-shadow:0 0 12px ${PINK},0 0 30px ${PINK}}
.nm{font:700 27px Arimo;color:#7fb8ff;text-decoration:underline;margin-top:8px}
.pr{font:30px VT323;color:${LIME}}
.cnt{font:30px VT323;color:#eee;padding:12px 18px 0}
.cnt b{color:${PINK}}
.t{position:absolute;left:0;width:1080px;text-align:center;font-family:'Metal Mania';
  background:linear-gradient(#7fe9ff,#58b8ff 45%,#b56bff);-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-stroke:3px ${LIME};filter:drop-shadow(0 0 3px #000) drop-shadow(0 0 16px ${PINK})}
.sub{position:absolute;left:0;width:1080px;text-align:center;font-family:'Metal Mania';font-size:52px;color:#fff;
  text-shadow:0 0 4px #000,0 0 14px ${CYAN},0 0 30px ${CYAN}}
</style></head><body><div id="c">
<img class="logo" src="${d("promo/source/private/gen/brootal-kids-clean.png")}">

<div class="box prof">
  <div class="pp"><img src="${d("logo/v2/brootal-kids-logo-badge.png")}"></div>
  <div class="info">
    <h1>Brootal Kids</h1>
    <div class="q">"stay brootal xD"</div>
    <div><span class="k">Mood:</span> brootal &gt;:D</div>
    <div><span class="k">Interests:</span> rawr, glitter, ur mom</div>
    <div><span class="k">Scene:</span> emo / scene / y2k</div>
    <div><span class="k">Status:</span> new drop out now!!</div>
    <div><span class="k">Last Login:</span> today</div>
  </div>
</div>

<div class="box f8">
  <div class="bar">Brootal Kids's <b>Top 8</b></div>
  <div class="cnt">Brootal Kids has <b>6</b> drops. pick ur fav ♥</div>
  <div class="grid">${TOP8.map(cell).join("")}</div>
</div>

${process.env.REFS === "0" ? "" : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920" style="position:absolute;left:0;top:0"><defs>
<filter id="wglow" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="d"/><feGaussianBlur in="d" stdDeviation="7" result="b"/><feFlood flood-color="#fff" flood-opacity=".6"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
${REFS.map(refSticker).join("")}</svg>`}

<div class="t" style="top:1600px;font-size:92px">MAKE US UR TOP 8</div>
<div class="sub" style="top:1712px">shop the drop ✦ link in bio</div>
<div class="sub" style="top:1800px;font-size:40px">@xx_brootalkidz_xx</div>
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
