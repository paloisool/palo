// AIM-style chat ad for the Brootal Goblin (1080 x 1920, TikTok / stories)
// run from the repo root:  node promo/render-aim.js   (needs playwright)
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const RED = "#e00000", BLACK = "#050505", GOB = "#d00000", US = "#1a3fbf";
const img = (f) => "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "..", f)).toString("base64");
let seed = 5;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const skull = (x, y, c) => `<g transform="translate(${x} ${y})" fill="${c}"><g transform="rotate(35)"><rect x="-50" y="-8" width="100" height="16" rx="8"/></g><g transform="rotate(-35)"><rect x="-50" y="-8" width="100" height="16" rx="8"/></g><circle cx="0" cy="-16" r="30"/><rect x="-17" y="4" width="34" height="24" rx="7"/><circle cx="-11" cy="-16" r="9" fill="${BLACK}"/><circle cx="11" cy="-16" r="9" fill="${BLACK}"/></g>`;
let bg = "";
for (let r = 0; r < 14; r++) for (let c = 0; c < 7; c++) bg += skull(c * 180 + (r % 2) * 90 + 40, r * 150 + 60, "#3a0000");
for (let i = 0; i < 160; i++) bg += `<circle cx="${(rnd() * 1080).toFixed(0)}" cy="${(rnd() * 1920).toFixed(0)}" r="${(2 + rnd() * rnd() * 14).toFixed(1)}" fill="${RED}" opacity="${(0.25 + rnd() * 0.4).toFixed(2)}"/>`;

// chat lines: [who, text]
const GN = "BrootalGoblin666", UN = "xx_brootalkidz_xx";
// ME=1: the brand account answers with a selfie (photo kept in the untracked private folder)
const ME = !!process.env.ME;
const lines = ME ? [
  [GN, "heyyy"],
  [UN, "who is this"],
  [GN, "ur new mascot &gt;:D"],
  [GN, "look at my new fit"],
  ["IMG"],
  [UN, "lol i already got mine on"],
  ["ME"],
  [GN, "...ok thats hard"],
  [GN, "tell everyone 2 follow u 4 the drop"],
  [GN, "or i eat their eyeballs"],
  [UN, "rawr xD"],
] : [
  [GN, "heyyy"],
  [UN, "who is this"],
  [GN, "ur new mascot &gt;:D"],
  [GN, "look at my new fit"],
  ["IMG"],
  [UN, "omg ur on a shirt now??"],
  [GN, "2 shirts. mens + womens"],
  [GN, "tell everyone 2 follow u 4 the drop"],
  [GN, "or i eat their eyeballs"],
  [UN, "rawr xD"],
];
let y = ME ? 520 : 548, chat = "";
const LH = ME ? 48 : 54, FS = ME ? 30 : 33;
for (const l of lines) {
  if (l[0] === "ME") {
    chat += `<rect x="90" y="${y - 22}" width="194" height="256" fill="#f3eefb" stroke="#c9bde6" stroke-width="3"/>
      <image href="${img(process.env.ME_PHOTO || "promo/source/private/selfie-brootal-goblin-purple-2008-hard.jpg").replace("image/png", "image/jpeg")}" x="97" y="${y - 15}" width="180" height="242" preserveAspectRatio="xMidYMid slice"/>`;
    y += 274; continue;
  }
  if (l[0] === "IMG" && ME) {
    chat += `<rect x="90" y="${y - 22}" width="420" height="236" fill="#f3eefb" stroke="#c9bde6" stroke-width="3"/>
      <image href="${img("promo/brootal-goblin-fitted.png")}" x="98" y="${y - 16}" width="200" height="223"/>
      <image href="${img("promo/brootal-goblin-unisex.png")}" x="302" y="${y - 18}" width="200" height="230"/>`;
    y += 258; continue;
  }
  if (l[0] === "IMG") {
    chat += `<rect x="90" y="${y - 22}" width="500" height="290" fill="#f3eefb" stroke="#c9bde6" stroke-width="3"/>
      <image href="${img("promo/brootal-goblin-fitted.png")}" x="98" y="${y - 14}" width="240" height="268"/>
      <image href="${img("promo/brootal-goblin-unisex.png")}" x="340" y="${y - 16}" width="240" height="276"/>`;
    y += 318; continue;
  }
  const [who, text] = l, c = who === GN ? GOB : US;
  chat += `<text x="90" y="${y}" font-family="Arimo" font-size="${FS}"><tspan font-weight="700" fill="${c}">${who}:</tspan> <tspan fill="#111">${text}</tspan></text>`;
  y += LH;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">
  <defs>
    <filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feOffset in="o" dx="5" dy="6" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="shadow"><feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#000" flood-opacity=".7"/></filter>
    <linearGradient id="title" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d8bf0"/><stop offset=".5" stop-color="#0a5fd8"/><stop offset="1" stop-color="#0645b0"/></linearGradient>
    <linearGradient id="btn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d6d2c2"/></linearGradient>
  </defs>
  <rect width="1080" height="1920" fill="${BLACK}"/>${bg}

  <image href="${img("promo/source/lettering-brootal@3x.png")}" x="150" y="70" width="330" height="183" filter="url(#ink)"/>
  <image href="${img("promo/source/lettering-goblin@3x.png")}" x="510" y="70" width="284" height="188" filter="url(#ink)"/>

  <g filter="url(#shadow)">
    <rect x="40" y="300" width="1000" height="1250" rx="14" fill="#ece9d8" stroke="#0a3fa0" stroke-width="5"/>
    <path d="M40,354 V314 Q40,300 54,300 H1026 Q1040,300 1040,314 V354 Z" fill="url(#title)"/>
  </g>
  <circle cx="78" cy="327" r="15" fill="#ffd54a" stroke="#a07800" stroke-width="3"/><path d="M71,320 l4,8 l4,-8 M80,320 l4,8 l4,-8" stroke="#000" stroke-width="2.5" fill="none"/>
  <text x="105" y="338" font-family="Arimo" font-weight="700" font-size="30" fill="#fff">${GN} - Instant Message</text>
  <g font-family="Arimo" font-weight="700" font-size="26" fill="#fff" text-anchor="middle">
    <rect x="890" y="310" width="40" height="36" rx="5" fill="#2a6fe0" stroke="#fff" stroke-width="2"/><text x="910" y="337">_</text>
    <rect x="938" y="310" width="40" height="36" rx="5" fill="#2a6fe0" stroke="#fff" stroke-width="2"/><rect x="949" y="320" width="18" height="16" fill="none" stroke="#fff" stroke-width="3"/>
    <rect x="986" y="310" width="40" height="36" rx="5" fill="#e0522b" stroke="#fff" stroke-width="2"/><text x="1006" y="338">X</text>
  </g>
  <text x="60" y="395" font-family="Arimo" font-size="26" fill="#222">File   Edit   Insert   People</text>
  <rect x="60" y="415" width="960" height="${ME ? 1035 : 940}" fill="#fff" stroke="#7f9db9" stroke-width="3"/>
  <text x="90" y="${ME ? 452 : 460}" font-family="Arimo" font-style="italic" font-size="26" fill="#888">${GN} has signed on at 3:33 AM</text>
  ${chat}
  <rect x="60" y="${ME ? 1462 : 1370}" width="790" height="${ME ? 72 : 150}" fill="#fff" stroke="#7f9db9" stroke-width="3"/>
  <text x="80" y="${ME ? 1508 : 1415}" font-family="Arimo" font-size="30" fill="#aaa">type here... if u dare</text>
  <rect x="870" y="${ME ? 1462 : 1440}" width="150" height="${ME ? 72 : 80}" rx="8" fill="url(#btn)" stroke="#555" stroke-width="3"/>
  <text x="945" y="${ME ? 1509 : 1492}" font-family="Arimo" font-weight="700" font-size="32" fill="#222" text-anchor="middle">Send</text>

  <g transform="rotate(-8 830 255)">
    <rect x="660" y="208" width="360" height="86" rx="10" fill="#fff" stroke="${RED}" stroke-width="7"/>
    <text x="840" y="274" font-family="'Rubik Wet Paint'" font-size="60" fill="${RED}" text-anchor="middle" textLength="310" lengthAdjust="spacingAndGlyphs">COMING SOON</text>
  </g>
</svg>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(`<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:ital,wght@0,400;0,700;1,400&family=Rubik+Wet+Paint&display=swap"><style>html,body{margin:0;background:#000}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.locator("svg").screenshot({ path: ME ? path.join(__dirname, `source/private/brootal-goblin-aim-ad-me${process.env.ME_PHOTO ? "-2" : ""}.png`) : path.join(__dirname, "brootal-goblin-aim-ad.png") });
  await browser.close();
  console.log("rendered promo/brootal-goblin-aim-ad.png");
})();
