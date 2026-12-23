// Animated "Specimen 003" ad (1080 x 1920, 12 s). AUDIO=1 mixes in the ElevenLabs sound effects from
// promo/source/private/audio/specimen (alarm, bubbles, slam, typing, glass thud, shatter + splash). Bubbles rise in the slime tank, the alarm
// flashes, the title drops in, the lab readouts type out, the glass cracks and the purple tee bursts out in a slime splash,
// then the label plate and logo come in. Frames are drawn for each time t, screenshotted, and joined with ffmpeg.
// The design is private, so the output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py && python3 promo/new-tee/colors.py && python3 promo/new-tee/recolor-title.py
//   node promo/brand-ad/specimen-video.js [out.mp4]
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/specimen-video.mp4"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF", RED = "#FF1E3C";
const FPS = 30, DUR = 12;

const LEFT = "TEMP: -66°\nSTATUS:\nAWAKE\n\nHEADS: 2\nCHILL: 0\n\nLINK:\nIN BIO";
const RIGHT = "ID:\n#003\n\nCOLOR:\nBLACK\n\n$22.99";

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&family=Special+Elite&family=Press+Start+2P&family=Oswald:wght@500;700&family=VT323&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#000}
#scene{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,#0f2a10 0,#060d07 50%,#000 85%)}
.a{position:absolute}
#grid{inset:0;opacity:.18;background:
  repeating-linear-gradient(0deg,transparent 0 79px,#3a6a3a 79px 81px),repeating-linear-gradient(90deg,transparent 0 79px,#3a6a3a 79px 81px)}
#banner{left:-40px;top:70px;width:1160px;height:96px;background:${RED};display:flex;align-items:center;justify-content:center;
  font:44px 'Press Start 2P';color:#fff;letter-spacing:4px;box-shadow:0 0 40px rgba(255,30,60,.7),0 10px 0 #000;
  background-image:repeating-linear-gradient(45deg,transparent 0 30px,rgba(0,0,0,.18) 30px 60px)}
.cap{left:230px;width:620px;height:60px;border-radius:14px;background:linear-gradient(#9aa0a6,#4a4f55 60%,#2b2f33);
  box-shadow:inset 0 3px 0 #d6dade,0 8px 20px #000}
#tank{left:230px;top:560px;width:620px;height:920px;overflow:hidden;border-radius:8px;
  background:linear-gradient(180deg,rgba(130,255,40,.55),rgba(60,200,20,.75));
  box-shadow:0 0 80px rgba(155,255,46,.6),inset 0 0 60px rgba(0,60,0,.8)}
.glass{inset:0;background:linear-gradient(90deg,rgba(255,255,255,.28) 0,rgba(255,255,255,0) 14%,rgba(255,255,255,0) 80%,rgba(255,255,255,.18) 88%,rgba(255,255,255,0) 96%)}
#plate{left:250px;top:1530px;width:580px;background:linear-gradient(#e8e4d8,#c9c3b2);border:4px solid #555;border-radius:6px;padding:14px 20px;
  box-sizing:border-box;font:28px 'Special Elite';color:#1a1a1a;line-height:1.35;box-shadow:0 8px 20px #000}
#plate b{font:700 34px Oswald;letter-spacing:3px}
.screw{width:14px;height:14px;border-radius:50%;background:radial-gradient(#999,#333)}
.side{font:30px VT323;color:${LIME};text-shadow:0 0 8px ${LIME};line-height:1.15;white-space:pre}
#esc{width:330px;filter:drop-shadow(0 0 22px rgba(176,77,255,.8)) drop-shadow(0 16px 20px #000)}
#tag{left:735px;top:1395px;white-space:nowrap;font:700 32px Oswald;color:#fff;letter-spacing:2px;background:${PURP};padding:6px 14px;box-shadow:0 0 20px ${PURP}}
#alarm{inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(255,0,30,0) 30%,rgba(255,0,30,.55) 100%);pointer-events:none}
#flash{inset:0;background:#fff;opacity:0}
</style></head><body><div id="c"><div id="scene">
<div id="grid" class="a"></div>

<div class="a cap" style="top:510px"></div>
<div class="a" id="tank">
  <img id="black" class="a" src="${d(NT + "/slime-zombie-black.png")}" style="left:-10px;top:150px;width:640px;filter:drop-shadow(0 0 18px rgba(0,40,0,.8))">
  <svg id="bub" class="a" width="620" height="920" style="left:0;top:0"></svg>
  <div class="a glass"></div>
</div>
<div class="a cap" style="top:1470px"></div>
<svg id="crack" class="a" width="1080" height="1920" style="left:0;top:0;pointer-events:none">
  <g stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" style="filter:drop-shadow(0 0 6px #fff)">
    <path pathLength="1" d="M850 1080 L800 1050 L770 990 L740 960"/>
    <path pathLength="1" d="M850 1080 L790 1100 L740 1090 L700 1120"/>
    <path pathLength="1" d="M850 1080 L805 1140 L790 1210 L760 1250"/>
    <path pathLength="1" d="M800 1050 L780 1080 L790 1100"/>
    <path pathLength="1" d="M850 1080 L820 1010 L830 940"/>
  </g>
</svg>
<svg width="0" height="0" style="position:absolute"><defs>
  <filter id="goo"><feGaussianBlur stdDeviation="9" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g"/>
    <feDropShadow dx="0" dy="0" stdDeviation="8" flood-color="#9BFF2E" flood-opacity=".8"/></filter>
  <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8ff4a"/><stop offset="1" stop-color="#3fd012"/></linearGradient>
</defs></svg>

<img id="t1" class="a" src="${d(NT + "/title-brootal-skeleton-lime.png")}" style="left:150px;top:235px;width:780px;filter:drop-shadow(5px 6px 0 #000) drop-shadow(0 0 20px rgba(155,255,46,.8))">
<img id="t2" class="a" src="${d(NT + "/title-zombie-lime.png")}" style="left:300px;top:335px;width:480px;filter:drop-shadow(5px 6px 0 #000) drop-shadow(0 0 20px rgba(155,255,46,.8))">

<div id="sl" class="a side" style="left:30px;top:640px"></div>
<div id="sr" class="a side" style="left:880px;top:640px;text-align:right;width:170px;left:780px"></div>

<img id="esc" class="a" src="${d(NT + "/slime-zombie-purple.png")}">
<svg id="splash" class="a" width="1080" height="1920" style="left:0;top:0"></svg>
<div id="tag" class="a">1 ESCAPED: PURPLE</div>

<div id="plate" class="a">
  <div class="a screw" style="left:8px;top:8px"></div><div class="a screw" style="right:8px;top:8px"></div>
  <b>SPECIMEN 003</b><br>do not tap glass.<br>do not feed it ur ex.<br>do NOT let it near posers.
</div>
<img id="logo" class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:310px;top:1745px;width:460px;filter:drop-shadow(0 0 14px rgba(155,255,46,.7))">
<div id="banner" class="a">⚠ CONTAINMENT BREACH ⚠</div>
<div id="alarm" class="a"></div>
</div><div id="flash" class="a"></div></div>
<script>
const LEFT = ${JSON.stringify(LEFT)}, RIGHT = ${JSON.stringify(RIGHT)};
let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const B = Array.from({ length: 46 }, () => ({ x: 30 + r() * 560, y: r() * 1000, rad: 4 + r() * (r() < 0.2 ? 22 : 10), v: 60 + r() * 110, w: r() * 6 }));
const S = Array.from({ length: 40 }, () => ({ a: -Math.PI * (0.5 * r() + 0.05) + (r() < 0.3 ? 0.4 : 0), s: 350 + r() * 650, rad: 6 + r() * 20 }));
const $ = (id) => document.getElementById(id);
const cl = (x) => Math.max(0, Math.min(1, x));
const k = (t, a, b) => cl((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const type = (s, x) => s.slice(0, Math.floor(s.length * x)) + (x > 0 && x < 1 ? "█" : "");

window.setT = (t) => {
  // bubbles rise and wobble the whole time
  let bs = "";
  for (const b of B) {
    const y = ((b.y - b.v * t) % 1000 + 1000) % 1000 - 40, x = b.x + 8 * Math.sin(t * 3 + b.w);
    bs += '<circle cx="' + x + '" cy="' + y + '" r="' + b.rad + '" fill="rgba(230,255,200,.18)" stroke="rgba(240,255,220,.7)" stroke-width="2"/>' +
          '<circle cx="' + (x - b.rad / 3) + '" cy="' + (y - b.rad / 3) + '" r="' + b.rad / 4 + '" fill="rgba(255,255,255,.8)"/>';
  }
  $("bub").innerHTML = bs;
  // black tee floats + bangs on the glass at the crack
  const hit = Math.exp(-12 * Math.abs(t - 4.0)) + Math.exp(-12 * Math.abs(t - 4.6));
  $("black").style.transform = "translate(" + (40 * hit) + "px," + (14 * Math.sin(t * 1.6)) + "px) rotate(" + (-3 + 2 * Math.sin(t * 1.1) + 4 * hit) + "deg)";

  // alarm: banner slams in at 0.6, red pulse after that
  const bi = back(k(t, 0.6, 1.0));
  $("banner").style.transform = "translateY(" + (-260 * (1 - bi)) + "px) rotate(-3deg)";
  $("banner").style.opacity = t < 0.6 ? 0 : 1;
  const pulse = t < 0.6 ? 0 : 0.5 + 0.5 * Math.sin((t - 0.6) * Math.PI * 4 - Math.PI / 2);
  $("alarm").style.opacity = pulse * (t > 7 ? 0.4 : 0.75);
  $("banner").style.filter = "brightness(" + (0.8 + 0.5 * pulse) + ")";

  // title drops in
  for (const [id, a] of [["t1", 1.2], ["t2", 1.6]]) {
    const x = k(t, a, a + 0.45);
    $(id).style.opacity = x > 0 ? 1 : 0;
    $(id).style.transform = "translateY(" + (-120 * (1 - out(x))) + "px) scale(" + (0.6 + 0.4 * back(x)) + ")";
  }

  // readouts type out
  $("sl").textContent = type(LEFT, k(t, 2.2, 3.4));
  $("sr").textContent = type(RIGHT, k(t, 2.6, 3.6));

  // crack grows on the hits
  const c1 = k(t, 4.0, 4.15), c2 = k(t, 4.6, 4.75);
  [...$("crack").querySelectorAll("path")].forEach((p, i) => {
    const v = i < 2 ? c1 : c2;
    p.style.strokeDasharray = "1"; p.style.strokeDashoffset = String(1 - v); p.style.opacity = v > 0 ? 1 : 0;
  });

  // purple tee bursts out at 4.7
  const e = k(t, 4.7, 5.2), eb = back(e);
  $("esc").style.opacity = e > 0 ? 1 : 0;
  $("esc").style.left = (620 + 150 * eb) + "px";
  $("esc").style.top = (930 + 70 * eb) + "px";
  $("esc").style.transform = "scale(" + (0.4 + 0.6 * eb) + ") rotate(" + (-30 + 44 * eb + (t > 5.2 ? 2 * Math.sin((t - 5.2) * 2) : 0)) + "deg)";

  // slime splash: stretched droplets along their motion, merged into goo by the svg filter, with a shine on each
  const st = t - 4.7;
  let ss = "", hi = "";
  if (st > 0 && st < 1.5) for (const p of S) {
    const vx = Math.cos(p.a) * p.s, vy = Math.sin(p.a) * p.s + 1500 * st;
    const x = 850 + vx * st, y = 1080 + Math.sin(p.a) * p.s * st + 750 * st * st;
    const sp = Math.hypot(vx, vy), ang = Math.atan2(vy, vx) * 180 / Math.PI;
    const rad = p.rad * Math.max(0, 1 - st / 1.5), len = rad * (1 + sp / 500);
    ss += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + len + '" ry="' + rad + '" transform="rotate(' + ang + ' ' + x + ' ' + y + ')"/>';
    if (rad > 6) hi += '<ellipse cx="' + (x - rad * .3) + '" cy="' + (y - rad * .35) + '" rx="' + rad * .35 + '" ry="' + rad * .18 + '" fill="rgba(255,255,255,.75)" transform="rotate(' + ang + ' ' + x + ' ' + y + ')"/>';
  }
  if (st > 0 && st < 0.5) ss += '<ellipse cx="850" cy="1080" rx="' + 70 * (1 - st * 2) + '" ry="' + 50 * (1 - st * 2) + '"/>';
  ss = '<g filter="url(#goo)" fill="url(#sg)">' + ss + '</g>' + hi;
  $("splash").innerHTML = ss;

  // flash + shake on the break
  $("flash").style.opacity = 0.75 * Math.exp(-10 * Math.max(0, t - 4.7)) * (t >= 4.7 ? 1 : 0) + 0.3 * Math.exp(-14 * Math.abs(t - 4.0)) * (t >= 4.0 ? 1 : 0);
  const sh = 22 * Math.exp(-6 * Math.max(0, t - 4.7)) * (t >= 4.7 ? 1 : 0) + 10 * Math.exp(-10 * Math.max(0, t - 0.6)) * (t >= 0.6 ? 1 : 0)
           + 8 * Math.exp(-12 * Math.abs(t - 4.0)) * (t >= 4.0 ? 1 : 0);
  $("scene").style.transform = "translate(" + sh * Math.sin(t * 91) + "px," + sh * Math.cos(t * 77) + "px)";

  // tag slaps on
  const g = k(t, 5.4, 5.7);
  $("tag").style.opacity = g > 0 ? 1 : 0;
  $("tag").style.transform = "rotate(5deg) scale(" + (2.2 - 1.2 * out(g)) + ")";

  // plate slides up, logo pops
  const pl = out(k(t, 6.2, 6.8));
  $("plate").style.transform = "translateY(" + (500 * (1 - pl)) + "px)";
  const lg = k(t, 7.0, 7.5);
  $("logo").style.opacity = lg > 0 ? 1 : 0;
  $("logo").style.transform = "scale(" + (0.3 + 0.7 * back(lg)) + ")";
  $("logo").style.filter = "drop-shadow(0 0 " + (14 + 10 * Math.sin(t * 4)) + "px rgba(155,255,46,.8))";
};
</script></body></html>`;

// each sound: file, start time in the video (s, minus the file's own lead-in), volume
const SFX = [
  ["bubbles", 0.0, 2.2], ["slam", 0.49, 1.0], ["alarm", 0.6, 0.5], ["typing", 2.2, 7], ["typing", 2.75, 6],
  ["thud", 3.29, 1.1], ["shatter", 4.6, 1.2], ["slam", 5.29, 0.45],
];
function addSound(mp4) {
  const A = path.join(ROOT, "promo/source/private/audio/specimen");
  const ins = SFX.flatMap(([f]) => ["-i", path.join(A, f + ".mp3")]);
  const parts = SFX.map(([, t, v], i) => `[${i + 1}:a]volume=${v},adelay=${Math.round(t * 1000)}:all=1[s${i}]`);
  const mix = parts.join(";") + ";" + SFX.map((_, i) => `[s${i}]`).join("") +
    `amix=inputs=${SFX.length}:normalize=0,afade=t=out:st=10.8:d=1.2,alimiter=limit=0.9[a]`;
  const tmp = mp4.replace(/\.mp4$/, ".tmp.mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp4, ...ins, "-filter_complex", mix, "-map", "0:v", "-map", "[a]",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(DUR), "-movflags", "+faststart", tmp]);
  fs.renameSync(tmp, mp4);
}
if (process.env.SOUND_ONLY) { addSound(path.resolve(ROOT, OUT)); console.log("added sound to", OUT); process.exit(0); }

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "specimen-"));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  const only = process.env.AT;   // AT=4.8 renders one still to check a moment
  if (only) {
    await p.evaluate((t) => window.setT(t), Number(only));
    await p.locator("#c").screenshot({ path: path.resolve(ROOT, OUT.replace(/\.mp4$/, ".png")) });
    await b.close(); console.log("still at", only); return;
  }
  const N = FPS * DUR;
  for (let i = 0; i < N; i++) {
    await p.evaluate((t) => window.setT(t), i / FPS);
    await p.locator("#c").screenshot({ path: path.join(dir, String(i).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 92 });
  }
  await b.close();
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(dir, "%04d.jpg"),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", path.resolve(ROOT, OUT)]);
  fs.rmSync(dir, { recursive: true });
  if (process.env.AUDIO) addSound(path.resolve(ROOT, OUT));
  console.log("rendered", OUT);
})();
