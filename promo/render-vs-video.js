// "them vs us" video (1080 x 1920 mp4, no audio). Photos stay in the untracked private folder.
// run from repo root: node promo/render-vs-video.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const PV = path.join(__dirname, "source/private");
const OUT = path.join(__dirname, "video-frames/vs");
const d = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(f).toString("base64");
const RED = "#e00000", LIME = "#39ff14";
const t = (s, y, size = 80, fill = "#fff") => `<text x="540" y="${y}" font-family="'Rubik Wet Paint'" font-size="${size}" fill="${fill}" text-anchor="middle" stroke="#000" stroke-width="12" paint-order="stroke">${s}</text>`;
const fades = `<rect width="1080" height="460" fill="url(#top)"/><rect y="1380" width="1080" height="540" fill="url(#bot)"/>`;
const listing = (n, x) => `<rect width="1080" height="1920" fill="#000"/>
  <image href="${d(path.join(PV, `wanted-tees/${n}.jpg`), "jpeg")}" x="60" y="260" width="960" height="1400" preserveAspectRatio="xMidYMid meet" style="filter:grayscale(.4)"/>
  ${t("THEM:", 170, 110)}
  ${x ? `<g stroke="${RED}" stroke-width="44" stroke-linecap="round" opacity=".92"><path d="M220,560 L860,1300 M860,560 L220,1300"/></g>` : ""}`;
const photo = (f, top, bottom) => `<image href="${d(path.join(PV, `real/${f}`), "jpeg")}" x="0" y="0" width="1080" height="1920" preserveAspectRatio="xMidYMid slice"/>${fades}
  ${t("US:", 170, 110, LIME)}${top ? t(top, 290, 64) : ""}${bottom ? t(bottom, 1720, 66) : ""}`;
const lettering = `<g filter="url(#ink)"><image href="${d(path.join(__dirname, "source/lettering-brootal@3x.png"))}" x="130" y="560" width="400" height="222"/><image href="${d(path.join(__dirname, "source/lettering-goblin@3x.png"))}" x="550" y="560" width="345" height="228"/></g>`;

// [name, seconds, zoomFrom, zoomTo, body]
const shots = [];
["ebay-1", "ebay-2", "ebay-3", "ebay-4"].forEach(n => {
  shots.push([`${n}a`, 0.55, 1.0, 1.04, listing(n, false)]);
  shots.push([`${n}b`, 0.4, 1.04, 1.06, listing(n, true)]);
});
shots.push(["price", 1.2, 1.0, 1.05, `<rect width="1080" height="1920" fill="#000"/>${t("$80-$100+", 900, 150, RED)}${t("4 OLD MERCH?? 💀", 1060, 90)}`]);
shots.push(["flash", 0.12, 1, 1, `<rect width="1080" height="1920" fill="#fff"/>`]);
shots.push(["us1", 1.6, 1.08, 1.0, photo("mirror.jpg", "", "brand new. original.")]);
shots.push(["us2", 1.3, 1.0, 1.08, photo("print.jpg", "", "look at the print 😭")]);
shots.push(["us3", 1.3, 1.0, 1.08, photo("closeup.jpg", "", "affordable ✓")]);
shots.push(["end", 2.6, 1.0, 1.04, `<image href="${d(path.join(PV, "collage/bg-stars.jpg"), "jpeg")}" x="0" y="0" width="1080" height="1920"/><rect width="1080" height="1920" fill="#000" opacity=".5"/>
  ${lettering}
  <g transform="rotate(-4 540 1000)"><rect x="140" y="930" width="800" height="140" rx="14" fill="#000" stroke="${RED}" stroke-width="8"/>
  <text x="540" y="1040" font-family="'Rubik Wet Paint'" font-size="110" fill="${RED}" text-anchor="middle" textLength="700" lengthAdjust="spacingAndGlyphs">COMING SOON</text></g>
  ${t("follow @xx_brootalkidz_xx", 1180, 56)}`]);

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const clips = [];
  for (const [name, secs, z0, z1, body] of shots) {
    await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><defs>
      <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".8"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
      <linearGradient id="bot" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
      <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dx="5" dy="6" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>${body}</svg></body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(120);
    const png = path.join(OUT, `${name}.png`), mp4 = path.join(OUT, `${name}.mp4`);
    await p.locator("svg").screenshot({ path: png });
    const n = Math.max(1, Math.round(secs * 30));
    const vf = z0 === z1 ? "scale=1080:1920,fps=30,format=yuv420p"
      : `scale=2160:3840,zoompan=z='${z0}+(${z1}-${z0})*on/${Math.max(n - 1, 1)}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=1080x1920:fps=30,format=yuv420p`;
    execFileSync("ffmpeg", ["-y", "-v", "error", "-loop", "1", "-i", png, "-vf", vf, "-frames:v", String(n), "-c:v", "libx264", "-crf", "19", mp4]);
    clips.push(mp4);
  }
  await b.close();
  fs.writeFileSync(path.join(OUT, "list.txt"), clips.map(c => `file '${c}'`).join("\n"));
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(OUT, "list.txt"), "-c:v", "libx264", "-crf", "20", "-movflags", "+faststart", path.join(PV, "brootal-goblin-them-vs-us.mp4")]);
  console.log("rendered");
})();
