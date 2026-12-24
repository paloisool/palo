// "We got them IRL" video (1080 x 1920, ~19 s) cut from the user's own phone clips of the real goblin + wolf tees
// (promo/source/private/real/clip*.mp4), with text overlays and an end card. Overlays and the end card are drawn with
// Playwright as PNGs, then ffmpeg trims, crops, overlays and joins everything. Silent: add a trending sound in TikTok.
// The clips are private, so the output stays private.
// run from repo root:  node promo/brand-ad/irl-video.js [out.mp4]
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const R = path.join(ROOT, "promo/source/private/real");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/irl-video.mp4"] = process.argv.slice(2);
const LIME = "#9BFF2E", PURP = "#B04DFF", CYAN = "#28F5FF", YEL = "#FFE53B";

// [clip, start, duration, big text, small text, big color]
const SEGS = [
  ["clip6", 0.0, 1.6, "we got them IRL 😭", "brootal kids tees", "#fff"],
  ["clip1", 0.0, 3.1, "BROOTAL GOBLIN", "$22.99", LIME],
  ["clip2", 0.0, 2.7, "look at the detail 👀", "", "#fff"],
  ["clip4", 0.0, 3.0, "BROOTAL WOLF", "$22.99", CYAN],
  ["clip7", 0.8, 3.8, "brains. eyeballs. drip.", "", YEL],
  ["clip5", 0.0, 2.2, "which one r u getting?", "", "#fff"],
];
const END = 2.8;

const overlay = (big, small, col) => `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&family=Oswald:wght@700&display=swap">
<style>html,body{margin:0;background:transparent}
#c{position:relative;width:1080px;height:1920px}
.big{position:absolute;left:60px;right:140px;top:250px;text-align:center;font:96px/1.05 'Rubik Wet Paint';color:${col};
  -webkit-text-stroke:4px #000;paint-order:stroke fill;text-shadow:0 0 24px rgba(0,0,0,.7),6px 6px 0 #000}
.small{position:absolute;left:60px;right:140px;top:${big.length > 16 ? 500 : 390}px;text-align:center}
.small span{display:inline-block;font:700 56px Oswald;letter-spacing:3px;color:#000;background:${col === "#fff" ? PURP : col};padding:6px 22px;
  ${col === "#fff" ? "color:#fff;" : ""}box-shadow:6px 6px 0 #000}
</style></head><body><div id="c"><div class="big">${big}</div>${small ? `<div class="small"><span>${small}</span></div>` : ""}</div></body></html>`;

const endCard = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&family=Oswald:wght@500;700&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")});}
#c::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(20,0,40,.55),rgba(0,0,0,.9) 80%)}
.a{position:absolute}.t{left:0;width:1080px;text-align:center}
.n{font:84px/1.1 'Rubik Wet Paint';-webkit-text-stroke:3px #000;paint-order:stroke fill;text-shadow:5px 5px 0 #000}
.p{font:700 64px Oswald;color:#fff;letter-spacing:4px}
.z{font:700 40px Oswald;color:#000;background:${LIME};display:inline-block;padding:8px 24px;letter-spacing:2px;box-shadow:6px 6px 0 #000}
.f{font:500 40px Oswald;color:#fff;letter-spacing:4px}
</style></head><body><div id="c">
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:90px;top:420px;width:900px;filter:drop-shadow(0 0 24px rgba(255,47,160,.8))">
<div class="a t n" style="top:760px;color:${LIME}">BROOTAL GOBLIN</div>
<div class="a t n" style="top:860px;color:#fff;font-size:60px">+</div>
<div class="a t n" style="top:940px;color:${CYAN}">BROOTAL WOLF</div>
<div class="a t p" style="top:1080px">$22.99 EACH</div>
<div class="a t" style="top:1210px"><span class="z">+ NEW: BROOTAL SKELETON ZOMBIE 🧟</span></div>
<div class="a t f" style="top:1360px">LINK IN BIO</div>
<div class="a t f" style="top:1420px;color:${PURP}">@XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "irl-"));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [i, [, , , big, small, col]] of SEGS.entries()) {
    await p.setContent(overlay(big, small, col));
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.locator("#c").screenshot({ path: path.join(dir, `o${i}.png`), omitBackground: true });
  }
  await p.setContent(endCard);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.locator("#c").screenshot({ path: path.join(dir, "end.png") });
  await b.close();

  const ins = [], fc = [];
  SEGS.forEach(([clip], i) => ins.push("-i", path.join(R, clip + ".mp4")));
  SEGS.forEach((_, i) => ins.push("-loop", "1", "-i", path.join(dir, `o${i}.png`)));
  ins.push("-loop", "1", "-t", String(END), "-i", path.join(dir, "end.png"));
  const n = SEGS.length;
  SEGS.forEach(([, st, du], i) => {
    // clips are autorotated by ffmpeg; crop/scale to fill 1080x1920, a slow push-in, overlay text popping in
    fc.push(`[${i}:v]trim=start=${st}:duration=${du},setpts=PTS-STARTPTS,fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,` +
      `zoompan=z='1+0.0008*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,setsar=1[v${i}]`);
    fc.push(`[${n + i}:v]format=rgba,trim=duration=${du},fade=t=in:st=0:d=0.15:alpha=1[t${i}]`);
    fc.push(`[v${i}][t${i}]overlay=0:0:shortest=1,format=yuv420p[s${i}]`);
  });
  fc.push(`[${2 * n}:v]fps=30,scale=1080:1920,setsar=1,fade=t=in:st=0:d=0.25,format=yuv420p[se]`);
  fc.push(SEGS.map((_, i) => `[s${i}]`).join("") + `[se]concat=n=${n + 1}:v=1:a=0[out]`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...ins, "-filter_complex", fc.join(";"), "-map", "[out]",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", path.resolve(ROOT, OUT)], { stdio: "inherit" });
  fs.rmSync(dir, { recursive: true });
  console.log("rendered", OUT);
})();
