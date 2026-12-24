// Animated arcade "SELECT UR ZOMBIE" ad (1080 x 1920, 11 s), built on the layout in arcade.js. The CRT switches on,
// the title drops in, the fighters slide in, VS slams, the cursor flips between black and purple, "WHY NOT BOTH?",
// the high scores type in and INSERT COIN blinks. AUDIO=1 adds chiptune music + sound effects from
// promo/source/private/audio/arcade (SOUND_ONLY=1 re-mixes onto an existing video). Output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py && python3 promo/new-tee/colors.py && python3 promo/new-tee/recolor-title.py
//   AUDIO=1 node promo/brand-ad/arcade-video.js [out.mp4]
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { html: base } = require("./arcade.js");
const ROOT = path.join(__dirname, "../..");
const [OUT = "promo/source/private/arcade-video.mp4"] = process.argv.slice(2);
const FPS = 30, DUR = 11;
const FLIPS = [3.6, 4.2, 4.8, 5.4];   // cursor moves (blip on each)
const BOTH = 6.0, COIN = 8.0;

const extra = `
<style>
#both{z-index:6;left:0;top:780px;width:1020px;text-align:center;opacity:0}
#both span{display:inline-block;font:44px 'Press Start 2P';color:#000;background:#FFE53B;padding:18px 26px;box-shadow:8px 8px 0 #b5001e,0 0 40px #FFE53B}
#flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
#off{position:absolute;inset:0;background:#000}
#line{position:absolute;left:30px;top:958px;width:1020px;height:4px;background:#fff;box-shadow:0 0 30px #fff;opacity:0}
</style>
<div id="off"></div><div id="line"></div><div id="flash"></div>
<script>
const FLIPS = ${JSON.stringify(FLIPS)}, BOTH = ${BOTH}, COIN = ${COIN};
const $ = (id) => document.getElementById(id);
const cl = (x) => Math.max(0, Math.min(1, x));
const k = (t, a, b) => cl((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const show = (el, on) => el.style.visibility = on ? "visible" : "hidden";
document.querySelector("#scr").appendChild($("both") || Object.assign(document.createElement("div"), { id: "both", className: "a", innerHTML: "<span>WHY NOT BOTH?</span>" }));
const bars = [...document.querySelectorAll(".fr")].map((f) => [...f.querySelectorAll(".st")].map((st) => [...st.querySelectorAll("b")]));
const full = bars.map((fr) => fr.map((row) => row.filter((b) => b.style.background !== "rgb(34, 34, 34)").length));
const rows = [...$("tbl").children];

window.setT = (t) => {
  // CRT on: black, a bright line, then the picture opens up
  $("off").style.opacity = t < 0.25 ? 1 : 0;
  $("line").style.opacity = t > 0.05 && t < 0.3 ? 1 : 0;
  $("line").style.transform = "scaleX(" + out(k(t, 0.05, 0.22)) + ")";
  const o = out(k(t, 0.25, 0.55));
  $("scr").style.transform = "scaleY(" + (0.004 + 0.996 * o) + ")";
  $("scr").style.filter = "brightness(" + (1 + 2.5 * (1 - o)) + ")";
  $("grid").style.backgroundPosition = "0 " + (t * 120) + "px, 0 " + (t * 120) + "px";

  show($("hs"), t > 0.6 && !(t < 0.9 && Math.floor(t * 12) % 2));
  for (const [id, a] of [["t1", 0.9], ["t2", 1.2]]) {
    const x = k(t, a, a + 0.4);
    $(id).style.opacity = x > 0 ? 1 : 0;
    $(id).style.transform = "translateY(" + (-160 * (1 - out(x))) + "px) scale(" + (0.7 + 0.3 * back(x)) + ")";
  }
  show($("selt"), t > 1.6 && !(t < 2.1 && Math.floor(t * 8) % 2));

  $("frL").style.transform = "translateX(" + (-620 * (1 - out(k(t, 2.1, 2.5)))) + "px)";
  $("frR").style.transform = "translateX(" + (620 * (1 - out(k(t, 2.2, 2.6)))) + "px)";
  const v = k(t, 2.7, 2.9);
  $("vs").style.opacity = v > 0 && t < BOTH ? 1 : 0;
  $("vs").style.transform = "scale(" + (4 - 3 * out(v) + 0.08 * Math.sin(t * 9)) + ")";

  const fill = k(t, 2.9, 3.6);
  bars.forEach((fr, i) => fr.forEach((row, j) => row.forEach((b, n) => b.style.visibility = n < full[i][j] * fill || n >= full[i][j] ? "visible" : "hidden")));

  // cursor flips, then both light up
  let leftSel = true;
  for (const f of FLIPS) if (t >= f) leftSel = !leftSel;
  const both = t >= BOTH;
  $("frL").classList.toggle("sel", both || leftSel);
  $("frR").classList.toggle("sel", both || !leftSel);
  const bt = k(t, BOTH, BOTH + 0.3);
  $("both").style.opacity = bt > 0 ? 1 - k(t, 7.4, 7.7) : 0;
  $("both").style.transform = "scale(" + (0.2 + 0.8 * back(bt)) + ") rotate(" + (-4 + 2 * Math.sin(t * 5)) + "deg)";

  rows.forEach((r, i) => show(r, t > 6.8 + i * 0.22));
  show($("coin"), t > COIN && Math.floor((t - COIN) * 2) % 2 === 0);
  show($("price"), t > COIN + 0.2);
  const lg = k(t, COIN + 0.4, COIN + 0.8);
  $("logo").style.opacity = lg > 0 ? 1 : 0;
  $("logo").style.transform = "scale(" + (0.3 + 0.7 * back(lg)) + ")";

  const fl = (a, s) => t >= a ? s * Math.exp(-9 * (t - a)) : 0;
  $("flash").style.opacity = fl(0.25, 0.6) + fl(2.75, 0.45) + fl(BOTH, 0.55);
  const sh = (t >= 2.75 ? 18 * Math.exp(-8 * (t - 2.75)) : 0) + (t >= BOTH ? 12 * Math.exp(-8 * (t - BOTH)) : 0);
  document.getElementById("c").style.transform = "translate(" + sh * Math.sin(t * 93) + "px," + sh * Math.cos(t * 71) + "px)";
};
</script>`;
const html = base.replace("</div></body></html>", extra + "</div></body></html>");

// audio: chiptune bed + effects. [file, time (s), volume]; files without an ElevenLabs take are made with ffmpeg tones
const A = path.join(ROOT, "promo/source/private/audio/arcade");
const SFX = () => [
  ["crt", 0.05, 0.9], ["vs", 2.7, 1.0], ...FLIPS.map((f) => ["blip", f, 0.7]), ["select", BOTH, 0.8], ["coin", COIN, 0.8],
];
function makeTones() {
  fs.mkdirSync(A, { recursive: true });
  const sq = (f) => `0.35*sgn(sin(2*PI*${f}*t))`;
  const gen = (name, expr, dur) => { if (!fs.existsSync(path.join(A, name + ".wav"))) execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i",
    `aevalsrc='${expr}':s=44100:d=${dur}`, path.join(A, name + ".wav")]); };
  gen("blip", `${sq(880)}*exp(-30*t)`, 0.12);
  gen("coin", `if(lt(t,0.08),${sq(988)},${sq(1319)}*exp(-6*(t-0.08)))`, 0.6);
  gen("select", `if(lt(t,0.1),${sq(523)},if(lt(t,0.2),${sq(659)},if(lt(t,0.3),${sq(784)},${sq(1047)}*exp(-4*(t-0.3)))))`, 0.9);
  gen("crt", `0.25*(random(0)*2-1)*exp(-5*t)+0.15*sin(2*PI*15700*t)*exp(-2*t)+0.3*sin(2*PI*60*t)*exp(-3*t)`, 1.0);
}
function addSound(mp4) {
  makeTones();
  const file = (f) => ["mp3", "wav"].map((e) => path.join(A, `${f}.${e}`)).find((p) => fs.existsSync(p));
  const sfx = SFX().filter(([f]) => file(f));
  const music = file("music");
  const ins = [...(music ? ["-i", music] : []), ...sfx.flatMap(([f]) => ["-i", file(f)])];
  const off = music ? 1 : 0;
  let fc = music ? `[1:a]volume=0.45,adelay=550:all=1,afade=t=in:st=0.5:d=0.4[m];` : "";
  fc += sfx.map(([, t, v], i) => `[${i + off + 1}:a]volume=${v},adelay=${Math.round(t * 1000)}:all=1[s${i}]`).join(";");
  fc += ";" + (music ? "[m]" : "") + sfx.map((_, i) => `[s${i}]`).join("") +
    `amix=inputs=${sfx.length + off}:normalize=0,afade=t=out:st=${DUR - 1.2}:d=1.2,alimiter=limit=0.9[a]`;
  const tmp = mp4.replace(/\.mp4$/, ".tmp.mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp4, ...ins, "-filter_complex", fc, "-map", "0:v", "-map", "[a]",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(DUR), "-movflags", "+faststart", tmp]);
  fs.renameSync(tmp, mp4);
}
if (process.env.SOUND_ONLY) { addSound(path.resolve(ROOT, OUT)); console.log("added sound to", OUT); process.exit(0); }

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "arcade-"));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  if (process.env.AT) {
    await p.evaluate((t) => window.setT(t), Number(process.env.AT));
    await p.locator("#c").screenshot({ path: path.resolve(ROOT, OUT.replace(/\.mp4$/, ".png")) });
    await b.close(); console.log("still at", process.env.AT); return;
  }
  for (let i = 0; i < FPS * DUR; i++) {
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
