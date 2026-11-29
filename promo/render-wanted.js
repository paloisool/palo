// "what they wanted vs what they got" trend video for the Brootal Goblin (1080 x 1920 mp4, no audio)
// run from the repo root:  node promo/render-wanted.js   (needs playwright + ffmpeg)
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

const RED = "#e00000", BLACK = "#050505";
const OUT = path.join(__dirname, "video-frames");
const img = f => "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "..", f)).toString("base64");
let seed = 9;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const skull = (x, y, c) => `<g transform="translate(${x} ${y})" fill="${c}"><g transform="rotate(35)"><rect x="-50" y="-8" width="100" height="16" rx="8"/></g><g transform="rotate(-35)"><rect x="-50" y="-8" width="100" height="16" rx="8"/></g><circle cx="0" cy="-16" r="30"/><rect x="-17" y="4" width="34" height="24" rx="7"/><circle cx="-11" cy="-16" r="9" fill="${BLACK}"/><circle cx="11" cy="-16" r="9" fill="${BLACK}"/></g>`;
let skullBg = `<rect width="1080" height="1920" fill="${BLACK}"/>`;
for (let r = 0; r < 14; r++) for (let c = 0; c < 7; c++) skullBg += skull(c * 180 + (r % 2) * 90 + 40, r * 150 + 60, "#3a0000");
for (let i = 0; i < 160; i++) skullBg += `<circle cx="${(rnd() * 1080).toFixed(0)}" cy="${(rnd() * 1920).toFixed(0)}" r="${(2 + rnd() * rnd() * 14).toFixed(1)}" fill="${RED}" opacity="${(0.25 + rnd() * 0.4).toFixed(2)}"/>`;

// beige "bedsheet" for the boring part
const bedBg = `<rect width="1080" height="1920" fill="#cfc6b8"/>${Array.from({ length: 40 }, (_, i) => `<path d="M0,${i * 50 + 20} Q540,${i * 50 + (i % 2 ? 60 : -10)} 1080,${i * 50 + 30}" stroke="#bdb3a4" stroke-width="10" fill="none" opacity=".5"/>`).join("")}`;

// trend caption: white tiktok-style text
const caption = (t, y = 320) => `<text x="540" y="${y}" font-family="Arimo" font-weight="700" font-size="64" fill="#fff" text-anchor="middle" stroke="#000" stroke-width="3" paint-order="stroke" style="filter: drop-shadow(0 3px 4px rgba(0,0,0,.6))">${t}</text>`;

// plain boring tee w/ optional slogan
function boringTee(color, ink, lines) {
  const body = "M330,40 Q540,120 750,40 L950,120 L1050,400 L880,460 L850,400 L850,1200 Q540,1230 230,1200 L230,400 L200,460 L30,400 L130,120 Z";
  const t = lines.map((l, i) => `<text x="540" y="${560 + i * 110}" font-family="Arimo" font-weight="${i ? 400 : 700}" font-size="${i ? 80 : 96}" fill="${ink}" text-anchor="middle">${l}</text>`).join("");
  return `<g transform="translate(0 340)"><path d="${body}" fill="${color}" stroke="rgba(0,0,0,.25)" stroke-width="8" stroke-linejoin="round"/>
    <path d="M330,40 Q540,150 750,40" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="12"/>
    <path d="M300,600 Q540,640 780,580 M280,900 Q500,950 800,880" stroke="rgba(0,0,0,.08)" stroke-width="30" fill="none"/>${t}</g>`;
}
const lettering = `<image href="${img("promo/source/lettering-brootal@3x.png")}" x="150" y="150" width="390" height="216"/><image href="${img("promo/source/lettering-goblin@3x.png")}" x="560" y="150" width="335" height="222"/>`;

// STORE=1: use photos of real store tees (kept in the untracked private folder) for the "what they got" part
const STORE = !!process.env.STORE;
const storeTee = n => `<image href="${img(`promo/source/private/store-tees/${n}.png`)}" x="60" y="440" width="960" height="1000" preserveAspectRatio="xMidYMid meet" style="filter: drop-shadow(0 12px 16px rgba(0,0,0,.35))"/>`;
const BG = process.env.WOOD ? `<image href="${img("promo/source/private/store-tees/wood.jpg").replace("image/png", "image/jpeg")}" x="0" y="0" width="1080" height="1920"/>` : bedBg;
// scene band tees for the "what emo/scene kids wanted" part (private folder); fitted into a photo card
const WANTED = STORE && fs.existsSync(path.join(__dirname, "source/private/wanted-tees/1.jpg"));
const jpg = f => "data:image/jpeg;base64," + fs.readFileSync(path.join(__dirname, "..", f)).toString("base64");
const wantedCard = n => `<rect x="70" y="400" width="940" height="1180" rx="8" fill="#111" stroke="#fff" stroke-width="10" style="filter: drop-shadow(0 14px 18px rgba(0,0,0,.6))"/>
  <image href="${jpg(`promo/source/private/wanted-tees/${n}.jpg`)}" x="80" y="410" width="920" height="1160" preserveAspectRatio="xMidYMid slice"/>`;
const gotShots = STORE ? [1, 2, 3, 4].map(n => storeTee(n)) : null;
// [name, seconds, svg body]
const shots = [
  ["05", 1.0, `${BG}${STORE ? gotShots[0] : `${boringTee("#e8e2d6", "#8a7f70", ["LIVE", "laugh love"])}`}${caption("what stores sell now:")}`],
  ["06", 1.0, `${BG}${STORE ? gotShots[1] : `${boringTee("#9aa3a8", "#ffffff", ["GOOD VIBES", "only"])}`}${caption("what stores sell now:")}`],
  ["07", 1.0, `${BG}${STORE ? gotShots[2] : `${boringTee("#f2f2f2", "#333", ["BASIC", "tee"])}`}${caption("what stores sell now:")}`],
  ["08", 1.0, `${BG}${STORE ? gotShots[3] : `${boringTee("#c9b7a0", "#c9b7a0", [""])}`}${caption("what stores sell now:")}`],
  ...(WANTED ? [
  ["w1", 0.9, `${skullBg}${wantedCard(1)}${caption("vs what emo/scene kids wanted:")}`],
  ["w2", 0.9, `${skullBg}${wantedCard(2)}${caption("vs what emo/scene kids wanted:")}`],
  ["w3", 0.9, `${skullBg}${wantedCard(3)}${caption("vs what emo/scene kids wanted:")}`],
  ["w4", 0.9, `${skullBg}${wantedCard(4)}${caption("vs what emo/scene kids wanted:")}`],
  ["01", 1.5, `${skullBg}<image href="${img("promo/brootal-goblin-unisex.png")}" x="90" y="420" width="900" height="1035"/>${caption("so i made my own.")}`],
  ["03", 1.3, `${skullBg}<image href="${img("promo/brootal-goblin-fitted.png")}" x="100" y="420" width="880" height="981"/>${caption("so i made my own.")}`],
  ] : [
  ["01", 1.4, `${skullBg}<image href="${img("promo/brootal-goblin-unisex.png")}" x="90" y="420" width="900" height="1035"/>${caption("vs what emo/scene kids wanted:")}`],
  ["03", 1.4, `${skullBg}<image href="${img("promo/brootal-goblin-fitted.png")}" x="100" y="420" width="880" height="981"/>${caption("vs what emo/scene kids wanted:")}`],
  ["09", 1.4, `<rect width="1080" height="1920" fill="${BLACK}"/>${caption("so i made my own.", 980)}`],
  ]),
  ["10", 3.2, `${skullBg}${lettering}<image href="${img("promo/brootal-goblin-unisex.png")}" x="150" y="400" width="780" height="897"/>
    <g transform="rotate(-4 540 1400)"><rect x="140" y="1320" width="800" height="130" rx="14" fill="${BLACK}" stroke="${RED}" stroke-width="8"/>
    <text x="540" y="1423" font-family="'Rubik Wet Paint'" font-size="104" fill="${RED}" text-anchor="middle" textLength="700" lengthAdjust="spacingAndGlyphs">COMING SOON</text></g>
    <text x="540" y="1530" font-family="Arimo" font-weight="700" font-size="44" fill="#fff" text-anchor="middle">follow @xx_brootalkidz_xx</text>`],
];

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  let list = "";
  for (const [name, secs, body] of shots) {
    await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${body}</svg></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(200);
    const f = path.join(OUT, `${name}.png`);
    await page.locator("svg").screenshot({ path: f });
    list += `file '${f}'\nduration ${secs}\n`;
  }
  list += `file '${path.join(OUT, shots[shots.length - 1][0] + ".png")}'\n`;
  await browser.close();
  fs.writeFileSync(path.join(OUT, "list.txt"), list);
  execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", path.join(OUT, "list.txt"),
    "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-movflags", "+faststart",
    STORE ? path.join(__dirname, "source/private/brootal-goblin-wanted-vs-got-store.mp4") : path.join(__dirname, "brootal-goblin-wanted-vs-got.mp4")]);
  console.log("rendered", STORE ? "store version (private)" : "promo/brootal-goblin-wanted-vs-got.mp4");
})();
