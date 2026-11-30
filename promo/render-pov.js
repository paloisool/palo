// "pov: other bands' merch -> ur own" transition video (1080 x 1920 mp4, no audio). Photos stay in the private folder.
// run from the repo root:  node promo/render-pov.js   (needs playwright + ffmpeg)
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

const RED = "#e00000", BLACK = "#050505";
const P = path.join(__dirname, "source/private");
const OUT = path.join(__dirname, "video-frames/pov");
const data = (f, t) => `data:image/${t};base64,` + fs.readFileSync(f).toString("base64");
const BEFORE = path.join(P, "selfie-bmth-2008.jpg");
const AFTER = process.env.AFTER || path.join(P, "selfie-theirs.jpg");

const cap = (t, y) => `<text x="540" y="${y}" font-family="Arimo" font-weight="700" font-size="58" fill="#fff" text-anchor="middle" stroke="#000" stroke-width="3" paint-order="stroke" style="filter: drop-shadow(0 3px 5px rgba(0,0,0,.8))">${t}</text>`;
const full = (f, extra = "", crop = "xMidYMid slice") => `<image href="${data(f, "jpeg")}" x="0" y="0" width="1080" height="1920" preserveAspectRatio="${crop}"/>${extra}`;
const lettering = (y, s = 1) => `<image href="${data(path.join(__dirname, "source/lettering-brootal@3x.png"), "png")}" x="${540 - 400 * s}" y="${y}" width="${400 * s}" height="${222 * s}" style="filter: drop-shadow(4px 5px 0 #000)"/>
  <image href="${data(path.join(__dirname, "source/lettering-goblin@3x.png"), "png")}" x="${540 + 10 * s}" y="${y}" width="${345 * s}" height="${228 * s}" style="filter: drop-shadow(4px 5px 0 #000)"/>`;

let skulls = `<rect width="1080" height="1920" fill="${BLACK}"/>`;
const skull = (x, y) => `<g transform="translate(${x} ${y})" fill="#3a0000"><g transform="rotate(35)"><rect x="-50" y="-8" width="100" height="16" rx="8"/></g><g transform="rotate(-35)"><rect x="-50" y="-8" width="100" height="16" rx="8"/></g><circle cx="0" cy="-16" r="30"/><rect x="-17" y="4" width="34" height="24" rx="7"/><circle cx="-11" cy="-16" r="9" fill="${BLACK}"/><circle cx="11" cy="-16" r="9" fill="${BLACK}"/></g>`;
for (let r = 0; r < 14; r++) for (let c = 0; c < 7; c++) skulls += skull(c * 180 + (r % 2) * 90 + 40, r * 150 + 60);

// [name, seconds, zoom-from, zoom-to, svg]
const shots = [
  ["a", 2.4, 1.0, 1.10, full(BEFORE, cap("pov: u spent years repping", 300) + cap("other bands' merch", 375))],
  ["flash", 0.12, 1, 1, `<rect width="1080" height="1920" fill="#fff"/>`],
  ["b", 2.2, 1.12, 1.0, full(AFTER, cap("so u made ur own.", 320))],
  ["c", 1.6, 1.0, 1.15, `<image href="${data(AFTER, "jpeg")}" x="-700" y="-1150" width="2380" height="3200" preserveAspectRatio="xMidYMid slice"/>${lettering(180)}`],
  ["d", 2.6, 1.0, 1.04, `${skulls}${lettering(560, 1.15)}
    <g transform="rotate(-4 540 1010)"><rect x="140" y="930" width="800" height="140" rx="14" fill="${BLACK}" stroke="${RED}" stroke-width="8"/>
    <text x="540" y="1040" font-family="'Rubik Wet Paint'" font-size="110" fill="${RED}" text-anchor="middle" textLength="700" lengthAdjust="spacingAndGlyphs">COMING SOON</text></g>
    <text x="540" y="1170" font-family="Arimo" font-weight="700" font-size="48" fill="#fff" text-anchor="middle">follow @xx_brootalkidz_xx</text>`],
];

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const clips = [];
  for (const [name, secs, z0, z1, body] of shots) {
    await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:wght@700&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${body}</svg></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    const png = path.join(OUT, `${name}.png`), mp4 = path.join(OUT, `${name}.mp4`);
    await page.locator("svg").screenshot({ path: png });
    const n = Math.round(secs * 30);
    // slow zoom (ken burns) around the center, rendered at 2x then scaled down for smoothness
    const z = `${z0}+(${z1}-${z0})*on/${Math.max(n - 1, 1)}`;
    execFileSync("ffmpeg", ["-y", "-v", "error", "-loop", "1", "-i", png, "-vf",
      `scale=2160:3840,zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=1080x1920:fps=30,format=yuv420p`,
      "-frames:v", String(n), "-c:v", "libx264", "-crf", "19", mp4]);
    clips.push(mp4);
  }
  await browser.close();
  fs.writeFileSync(path.join(OUT, "list.txt"), clips.map(c => `file '${c}'`).join("\n"));
  const out = path.join(P, "brootal-goblin-pov.mp4");
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(OUT, "list.txt"), "-c:v", "libx264", "-crf", "20", "-movflags", "+faststart", out]);
  console.log("rendered", out);
})();
