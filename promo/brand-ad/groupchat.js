// Group chat ad for the Brootal Skeleton Zombie tee (1080 x 1920): a dark, generic messaging screen (no real app's look)
// where friends react to the new tee. The design is private, so the output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py && python3 promo/new-tee/colors.py
//   node promo/brand-ad/groupchat.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/groupchat-ad.png"] = process.argv.slice(2);
const NT = "promo/source/private/new-tee";
const LIME = "#9BFF2E", PURP = "#B04DFF", PINK = "#FF2FA0", CYAN = "#28F5FF";

// [who, text or {img}], who = "me" or a friend name
const FR = { "xXvampXx": PINK, "rawr.jess": CYAN, "deadboi": LIME };
const MSGS = [
  ["xXvampXx", "omg whats on ur shirt 😭"],
  ["me", { imgs: [NT + "/slime-zombie-black.png", NT + "/slime-zombie-purple.png"] }],
  ["me", "brootal skeleton zombie. new drop 🧟"],
  ["rawr.jess", "why does he have 2 heads"],
  ["me", "2 heads. 0 chill."],
  ["deadboi", "ok i need the purple one"],
  ["me", "comes in black + purple 💜"],
  ["xXvampXx", "LINK????"],
  ["me", "brootalkids.net 🖤"],
  ["rawr.jess", "ordered. dont tell my mom"],
];

function chat() {
  let h = "", prev = "";
  for (const [who, m] of MSGS) {
    const me = who === "me";
    const name = !me && who !== prev ? `<div class="nm" style="color:${FR[who]}">${who}</div>` : "";
    const body = typeof m === "string" ? `<div class="b ${me ? "me" : "them"}">${m}</div>`
      : `<div class="ph ${me ? "me" : ""}" style="width:640px;display:flex">${m.imgs.map((f) => `<img src="${d(f)}" style="width:50%">`).join("")}</div>`;
    h += `<div class="row ${me ? "r" : ""}">${me ? "" : `<div class="av" style="${who !== prev ? `background:${FR[who]}` : "visibility:hidden"}">${who[0] === "x" ? "v" : who[0]}</div>`}<div>${name}${body}</div></div>`;
    prev = who;
  }
  return h;
}

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Arimo:wght@400;700&family=Oswald:wght@500;700&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:#0b0810;font-family:Arimo}
.a{position:absolute}
#bg{inset:0;opacity:.1;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")})}
.top{left:0;top:0;width:1080px;height:190px;background:rgba(20,14,28,.96);border-bottom:2px solid #2a2035;display:flex;align-items:center;gap:22px;padding:40px 40px 0;box-sizing:border-box}
.back{font:400 64px Arimo;color:${PURP}}
.gav{width:96px;height:96px;border-radius:50%;background:conic-gradient(${PINK},${CYAN},${LIME},${PURP},${PINK});display:flex;align-items:center;justify-content:center;font-size:48px}
.gt b{display:block;font:700 40px Arimo;color:#fff}
.gt span{font:28px Arimo;color:#9a8fa8}
.list{left:0;top:200px;width:1080px;padding:0 34px;box-sizing:border-box}
.row{display:flex;align-items:flex-end;gap:16px;margin:10px 0}
.row.r{justify-content:flex-end}
.av{flex:none;width:62px;height:62px;border-radius:50%;font:700 32px/62px Arimo;color:#000;text-align:center}
.nm{font:700 26px Arimo;margin:10px 0 6px 6px}
.b{max-width:720px;font:38px/1.25 Arimo;padding:20px 30px;border-radius:40px;color:#fff}
.b.them{background:#2a2333;border-bottom-left-radius:12px}
.b.me{background:linear-gradient(135deg,#9a2cff,#e0309a);border-bottom-right-radius:12px;box-shadow:0 0 22px rgba(176,77,255,.4)}
.ph{border-radius:30px;overflow:hidden;background:#1a1520;border:3px solid #3a2f48}
.ph img{display:block;width:100%}
.ph.me{border-color:${PURP};box-shadow:0 0 22px rgba(176,77,255,.45)}
.bar{left:0;bottom:0;width:1080px;height:200px;background:rgba(20,14,28,.97);border-top:2px solid #2a2035}
.inp{left:40px;top:30px;width:860px;height:84px;border-radius:42px;border:2px solid #3a2f48;font:34px/84px Arimo;color:#7d7190;padding-left:36px;box-sizing:border-box}
.send{left:924px;top:30px;width:84px;height:84px;border-radius:50%;background:linear-gradient(135deg,#9a2cff,#e0309a);font:700 44px/84px Arimo;color:#fff;text-align:center}
.brand{left:0;top:132px;width:1080px;text-align:center;font:500 30px Oswald;letter-spacing:4px;color:#c9bfd6}
.brand b{color:${LIME}}
</style></head><body><div id="c">
<div id="bg" class="a"></div>
<div class="a top"><span class="back">‹</span><div class="gav">🖤</div><div class="gt"><b>scene kids 4 life 🦇</b><span>4 members</span></div></div>
<div class="a list">${chat()}</div>
<div class="a bar">
  <div class="a inp">i need it in every color</div><div class="a send">↑</div>
  <div class="a brand"><b>BROOTAL KIDS</b> · NEW TEE · LINK IN BIO · @XX_BROOTALKIDZ_XX</div>
</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  const h = await p.evaluate(() => document.querySelector(".list").getBoundingClientRect().bottom);
  console.log("chat ends at", Math.round(h));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
