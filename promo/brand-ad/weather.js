// "BROOTAL WEATHER" TV forecast ad for the Brootal Skeleton Zombie tee (1080 x 1920): a made-up late-night weather
// segment, the tees on the "radar", a 5-day slime forecast and a breaking-news ticker. Generic TV look, no real channel.
// The design is private, so the output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py && python3 promo/new-tee/colors.py && python3 promo/new-tee/recolor-title.py
//   node promo/brand-ad/weather.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/weather-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF", RED = "#FF1E3C", YEL = "#FFE53B";

const DAYS = [["MON", "🟢", "slime<br>showers"], ["TUE", "🦴", "bone<br>storms"], ["WED", "🧟", "zombie<br>fog"],
  ["THU", "💧", "heavy<br>drip"], ["FRI", "☠️", "NEW<br>DROP"]];
const days = DAYS.map(([n, i, t], k) => `<div class="day${k === 4 ? " hot" : ""}"><b>${n}</b><div class="ic">${i}</div><span>${t}</span></div>`).join("");

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;700&family=Anton&family=Arimo:wght@400;700&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:linear-gradient(#0a1530,#050a18 60%,#03060f)}
.a{position:absolute}
.hdr{left:0;top:60px;width:1080px;height:150px;background:linear-gradient(90deg,#c4122f,#7a0a1d);display:flex;align-items:center;padding:0 40px;box-sizing:border-box;gap:24px;
  box-shadow:0 8px 0 #000}
.hdr .logo{font:900 80px Anton;color:#fff;letter-spacing:2px}
.hdr .live{margin-left:auto;font:700 34px Oswald;color:#fff;background:#000;padding:6px 16px;letter-spacing:3px}
.hdr .live i{display:inline-block;width:20px;height:20px;border-radius:50%;background:${RED};margin-right:10px;box-shadow:0 0 12px ${RED}}
.map{left:40px;top:250px;width:1000px;height:820px;border-radius:24px;overflow:hidden;border:4px solid #2a3d6a;
  background:radial-gradient(circle at 30% 40%,rgba(155,255,46,.55) 0,rgba(155,255,46,.2) 18%,transparent 32%),
             radial-gradient(circle at 72% 55%,rgba(176,77,255,.55) 0,rgba(176,77,255,.2) 16%,transparent 30%),
             radial-gradient(circle at 55% 25%,rgba(255,229,59,.35) 0,transparent 14%),
             repeating-linear-gradient(0deg,transparent 0 59px,rgba(80,130,220,.18) 59px 61px),
             repeating-linear-gradient(90deg,transparent 0 59px,rgba(80,130,220,.18) 59px 61px),#0c1a3a}
.ring{border:3px solid rgba(155,255,46,.5);border-radius:50%}
.tag{font:700 30px Oswald;letter-spacing:2px;padding:6px 14px;color:#000}
.big{left:0;width:1000px;top:24px;text-align:center;font:64px/1 Anton;color:#fff;text-shadow:4px 4px 0 #000}
.big b{color:${LIME};font-weight:400}
.hl{left:0;top:1090px;width:1080px;display:flex;justify-content:center;gap:30px}
.hl div{background:#0f1e44;border:3px solid #2a3d6a;padding:14px 30px;text-align:center;font:700 30px Oswald;color:#9fb4e0;letter-spacing:2px}
.hl b{display:block;font:64px/1.1 Anton;color:#fff;letter-spacing:1px}
.fc{left:40px;top:1290px;width:1000px;display:flex;gap:14px}
.day{flex:1;background:linear-gradient(#16295a,#0d1a3c);border:3px solid #2a3d6a;border-radius:14px;text-align:center;padding:16px 0 18px;color:#fff}
.day b{font:700 34px Oswald;letter-spacing:3px}
.day .ic{font-size:76px;line-height:1.25}
.day span{font:700 26px/1.15 Arimo;color:#c9d6f5}
.day.hot{background:linear-gradient(${LIME},#3fd012);border-color:#fff;color:#000;box-shadow:0 0 30px rgba(155,255,46,.7)}
.day.hot span{color:#000;font-size:30px}
.tick{left:0;top:1620px;width:1080px;height:84px;background:${YEL};display:flex;align-items:center;overflow:hidden;white-space:nowrap}
.tick .k{background:${RED};color:#fff;font:700 36px Oswald;height:84px;line-height:84px;padding:0 22px;letter-spacing:2px}
.tick .t{font:700 30px Oswald;color:#000;padding-left:20px;letter-spacing:1px}
.foot{left:0;width:1080px;text-align:center;font:500 32px Oswald;letter-spacing:3px;color:#fff}
</style></head><body><div id="c">
<div class="a hdr"><span class="logo">BROOTAL WEATHER</span><span class="live"><i></i>LIVE</span></div>

<div class="a map">
  <div class="a big">FORECAST: <b>100% CHANCE OF SLIME</b></div>
  <div class="a ring" style="left:110px;top:150px;width:380px;height:380px"></div>
  <div class="a ring" style="left:40px;top:80px;width:520px;height:520px;opacity:.5"></div>
  <img class="a" src="${d(NT + "/slime-zombie-black.png")}" style="left:60px;top:130px;width:500px;transform:rotate(-5deg);filter:drop-shadow(0 0 22px rgba(155,255,46,.7)) drop-shadow(0 12px 16px #000)">
  <img class="a" src="${d(NT + "/slime-zombie-purple.png")}" style="left:560px;top:250px;width:420px;transform:rotate(6deg);filter:drop-shadow(0 0 22px rgba(176,77,255,.8)) drop-shadow(0 12px 16px #000)">
  <div class="a tag" style="left:110px;top:700px;background:${LIME}">BLACK FRONT</div>
  <div class="a tag" style="left:660px;top:730px;background:${PURP};color:#fff">PURPLE SYSTEM</div>
</div>

<div class="a hl">
  <div>HIGH<b>2 HEADS</b></div><div>LOW<b>0 CHILL</b></div><div>DRIP<b>999%</b></div>
</div>
<div class="a fc">${days}</div>

<div class="a tick"><span class="k">BREAKING</span><span class="t">zombie tee spotted in black + purple · $22.99 · link in bio</span></div>

<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:300px;top:1725px;width:480px;filter:drop-shadow(0 0 14px rgba(155,255,46,.6))">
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
