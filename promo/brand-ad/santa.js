// "dear santa" Christmas wish-list ad (1080 x 1920): a handwritten letter on lined notebook paper on a dark desk, the
// zombie, goblin and wolf tees taped on as polaroids, items checked off in marker. Uses the private zombie-tee mockups,
// so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/santa.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/santa-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";

const LIST = [
  ["brootal skeleton zombie tee (black)", true],
  ["the same one but PURPLE", true],
  ["brootal goblin tee", true],
  ["brootal wolf tee", true],
  ["no posers at my school", false],
];
const polaroid = (src, cap, x, y, r, bg) => `<div class="a pol" style="left:${x}px;top:${y}px;transform:rotate(${r}deg)">
  <div class="tape"></div><div class="ph" style="background:${bg}"><img src="${d(src)}"></div><div class="cap">${cap}</div></div>`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gochi+Hand&family=Permanent+Marker&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(ellipse at 50% 40%,#2a1438,#0a0510 75%)}
.a{position:absolute}
.lights{left:0;top:0;width:1080px;height:120px}
.lights i{position:absolute;width:26px;height:40px;border-radius:50% 50% 45% 45%;top:46px}
.paper{left:70px;top:150px;width:940px;height:1520px;background:
  linear-gradient(90deg,transparent 108px,#ff6b8a 108px 111px,transparent 111px),
  repeating-linear-gradient(transparent 0 69px,#9cc3ff 69px 71px),#fbf8ef;
  background-position:0 0,0 46px,0 0;transform:rotate(-1.2deg);box-shadow:0 30px 60px rgba(0,0,0,.7)}
.holes i{position:absolute;left:36px;width:34px;height:34px;border-radius:50%;background:#170b20}
.hand{font-family:'Gochi Hand';color:#1d2a6b}
.h1{left:140px;top:44px;font-size:76px}
.sub{left:140px;top:130px;font-size:46px;line-height:71px;width:760px}
.li{left:130px;font-size:48px;line-height:71px;width:800px;white-space:nowrap}
.li b{display:inline-block;width:52px;font-family:'Permanent Marker';color:#e0143c;font-weight:400}
.strike{text-decoration:line-through;text-decoration-color:#e0143c;text-decoration-thickness:4px}
.pol{background:#fff;padding:16px 16px 0;box-shadow:0 12px 24px rgba(0,0,0,.45)}
.pol .ph{width:230px;height:250px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.pol img{width:250px}
.pol .cap{font:40px/64px 'Permanent Marker';text-align:center;color:#222}
.tape{position:absolute;left:80px;top:-20px;width:110px;height:38px;background:rgba(255,240,180,.7);transform:rotate(-4deg)}
.foot{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:3px;color:#fff}
</style></head><body><div id="c">
<div class="a lights">${Array.from({ length: 12 }, (_, i) => `<i style="left:${30 + i * 88}px;background:${["#ff2f5a", "#9BFF2E", "#B04DFF", "#28F5FF"][i % 4]};box-shadow:0 0 22px ${["#ff2f5a", "#9BFF2E", "#B04DFF", "#28F5FF"][i % 4]};top:${46 + (i % 2) * 18}px"></i>`).join("")}
<svg class="a" style="left:0;top:20px" width="1080" height="100"><path d="M0 40 Q 90 90 180 50 T 360 50 T 540 50 T 720 50 T 900 50 T 1080 40" stroke="#222" stroke-width="4" fill="none"/></svg></div>

<div class="a paper">
  <div class="holes">${[180, 760, 1340].map((y) => `<i style="top:${y}px"></i>`).join("")}</div>
  <div class="a hand h1">dear santa,</div>
  <div class="a hand sub">i've been SO brootal this year 🖤<br>here's my list:</div>
  ${LIST.map(([t, ok], i) => `<div class="a hand li" style="top:${330 + i * 71}px"><b>${ok ? "✔" : "✘"}</b><span class="${ok ? "" : "strike"}">${t}</span></div>`).join("")}
  <div class="a hand" style="left:600px;top:678px;font-size:38px;color:#e0143c;transform:rotate(-4deg)">(ok that one's impossible)</div>
  <div class="a hand" style="left:140px;top:1320px;font-size:44px;line-height:71px;width:760px">p.s. if u forgot, it's not too late.<br>link in bio 😈 &nbsp;— a brootal kid</div>
</div>

${polaroid(NT + "/slime-zombie-black.png", "black 🧟", 120, 1000, -7, "#1a1a1a")}
${polaroid(NT + "/slime-zombie-purple.png", "purple 💜", 410, 960, 3, "#2a1440")}
${polaroid("promo/brootal-goblin-unisex.png", "goblin", 700, 1010, 8, "#e9e2ff")}
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:230px;top:1690px;width:620px;filter:drop-shadow(0 0 16px rgba(255,47,90,.6))">
<div class="a foot" style="top:1870px">@XX_BROOTALKIDZ_XX</div>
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
