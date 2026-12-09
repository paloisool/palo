// "looking for myspace tees" video (1080 x 1920 mp4, no audio). Photos stay in the private folder.
// run from repo root: node promo/render-search.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const PV = path.join(__dirname, "source/private");
const OUT = path.join(__dirname, "video-frames/search");
const d = (f, t = "png") => `data:image/${t};base64,` + fs.readFileSync(f).toString("base64");
const RED = "#e00000";
const cap = (t, y, s = 62) => `<text x="540" y="${y}" font-family="Arimo" font-weight="700" font-size="${s}" fill="#fff" text-anchor="middle" stroke="#000" stroke-width="4" paint-order="stroke">${t}</text>`;
const stars = `<image href="${d(path.join(PV, "collage/bg-stars.jpg"), "jpeg")}" x="0" y="0" width="1080" height="1920"/><rect width="1080" height="1920" fill="#000" opacity=".45"/>`;
const search = (typed, cursor) => `${stars}${cap("pov: ur looking 4 myspace tees", 560)}${cap("in 2026", 640)}
  <rect x="90" y="820" width="900" height="130" rx="65" fill="#fff" stroke="#ff2fa0" stroke-width="8"/>
  <circle cx="175" cy="882" r="28" fill="none" stroke="#666" stroke-width="8"/><path d="M195,902 L222,929" stroke="#666" stroke-width="9" stroke-linecap="round"/>
  <text x="255" y="905" font-family="Arimo" font-size="62" fill="#222">${typed}${cursor ? "|" : ""}</text>`;
const shot = n => `${stars}<rect x="130" y="300" width="820" height="1340" rx="18" fill="#111" stroke="#fff" stroke-width="6"/>
  <image href="${d(path.join(PV, `wanted-tees/${n}.jpg`), "jpeg")}" x="140" y="310" width="800" height="1320" preserveAspectRatio="xMidYMid meet"/>
  ${cap("its all just overpriced", 160)}${cap("scammers &amp; reprints 💀", 240)}`;
const word = "myspace tees";
const shots = [];
for (let i = 0; i <= word.length; i++) shots.push([`t${String(i).padStart(2, "0")}`, i === 0 ? 0.6 : 0.09, 1, 1, search(word.slice(0, i), true)]);
shots.push(["t-hold", 0.6, 1, 1, search(word, false)]);
["ebay-1", "ebay-2", "ebay-3", "ebay-4"].forEach(n => shots.push([n, 1.1, 1.0, 1.06, shot(n)]));
shots.push(["flash", 0.12, 1, 1, `<rect width="1080" height="1920" fill="#fff"/>`]);
shots.push(["me", 3.4, 1.08, 1.0, `<image href="${d(path.join(PV, "real/raiders-purple.jpg"), "jpeg")}" x="0" y="0" width="1080" height="1920" preserveAspectRatio="xMidYMid slice"/>
  <rect width="1080" height="460" fill="url(#top)"/><rect y="1300" width="1080" height="620" fill="url(#bot)"/>
  ${cap("so i made my own.", 170, 70)}
  <g filter="url(#ink)"><image href="${d(path.join(__dirname, "source/lettering-brootal@3x.png"))}" x="130" y="210" width="400" height="222"/><image href="${d(path.join(__dirname, "source/lettering-goblin@3x.png"))}" x="550" y="210" width="345" height="228"/></g>
  <g transform="rotate(-3 540 1440)"><rect x="110" y="1385" width="860" height="105" rx="14" fill="#fff" stroke="#000" stroke-width="5"/>
  <text x="540" y="1458" font-family="Arimo" font-weight="700" font-size="50" fill="#111" text-anchor="middle">affordable. original. no reprints.</text></g>
  <g transform="rotate(-4 540 1600)"><rect x="190" y="1540" width="700" height="120" rx="14" fill="#000" stroke="${RED}" stroke-width="8"/>
  <text x="540" y="1635" font-family="'Rubik Wet Paint'" font-size="92" fill="${RED}" text-anchor="middle" textLength="620" lengthAdjust="spacingAndGlyphs">COMING SOON</text></g>
  ${cap("follow @xx_brootalkidz_xx", 1760, 50)}`]);

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const clips = [];
  for (const [name, secs, z0, z1, body] of shots) {
    await p.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>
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
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(OUT, "list.txt"), "-c:v", "libx264", "-crf", "20", "-movflags", "+faststart", path.join(PV, "brootal-goblin-myspace-search.mp4")]);
  console.log("rendered");
})();
