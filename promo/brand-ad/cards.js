// Holo monster trading card ad (1080 x 1920): the goblin and wolf tees as two foil "ultra brootal" cards with
// made-up stats and moves. Own card layout (black frame, foil). Only uses the brand's own art, so the output is committed.
// run from repo root:
//   python3 promo/brand-ad/layers.py
//   node promo/brand-ad/cards.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/brand-ad/cards-ad.png"] = process.argv.slice(2);
const PINK = "#FF2FA0", LIME = "#39FF14", CYAN = "#28F5FF", PURP = "#9D4DFF";

// [name, tee image, accent, type, number, moves[[name, dmg, text]], stats[[label, n/10]]]
const CARDS = [
  ["BROOTAL GOBLIN", "promo/brootal-goblin-unisex.png", LIME, "SLIME ✦ GORE", "001",
    [["Eyeball Yank", 80, "Steals one (1) eyeball. Keeps it."], ["Skull Crunch", 120, "Posers take double damage."]],
    [["BROOTALITY", 10], ["RAWR", 8], ["EYEBALLS", 9]]],
  ["BROOTAL WOLF", "promo/wolf/brootal-wolf-unisex-blue.png", CYAN, "FANG ✦ BRAIN", "002",
    [["Brain Snack", 90, "Eats the brain. Gets smarter."], ["Howl of 2008", 130, "Everyone nearby turns scene."]],
    [["BROOTALITY", 10], ["RAWR", 9], ["TEETH", 10]]],
];

const card = ([name, img, acc, type, num, moves, stats], x, y, rot) => `
<div class="a card" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg);--acc:${acc}">
  <div class="in">
    <div class="top"><span class="nm">${name}</span><span class="rar">ULTRA<br>BROOTAL</span></div>
    <div class="win"><div class="holo"></div><img src="${d(img)}"></div>
    <div class="type">${type} · TEE · #${num}/002</div>
    ${moves.map(([m, dmg, t]) => `<div class="mv"><div><b>${m}</b><i>${t}</i></div><span>${dmg}</span></div>`).join("")}
    <div class="stats">${stats.map(([l, n]) => `<div class="st"><span>${l}</span><div class="bar"><div style="width:${n * 10}%"></div></div></div>`).join("")}</div>
    <div class="bot"><span>$22.99</span><span>© BROOTAL KIDS</span></div>
  </div>
  <div class="foil"></div>
</div>`;

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Metal+Mania&family=Bebas+Neue&family=Oswald:wght@400;600;700&family=Press+Start+2P&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")})}
.a{position:absolute}
#dim{inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(60,0,80,.35),rgba(0,0,0,.75))}
.head{left:0;width:1080px;text-align:center;font-family:'Metal Mania';line-height:1;
  background:linear-gradient(#7fe9ff,#58b8ff 45%,#b56bff);-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-stroke:3px ${LIME};filter:drop-shadow(0 0 3px #000) drop-shadow(0 0 16px ${PINK})}
.pull{left:0;width:1080px;text-align:center;font:30px 'Press Start 2P';color:#fff;text-shadow:0 0 10px ${PINK},0 0 22px ${PINK};line-height:1.5}
.card{width:490px;height:760px;border-radius:26px;padding:14px;box-sizing:border-box;
  background:linear-gradient(135deg,#111,#2a2a2a 40%,#0a0a0a);box-shadow:0 0 0 4px var(--acc),0 0 30px var(--acc),0 30px 50px #000}
.in{position:relative;height:100%;border-radius:16px;background:linear-gradient(#1a0f24,#0b0710);border:3px solid #444;overflow:hidden;
  font-family:Oswald;color:#fff;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;padding:10px 14px 6px}
.nm{font:44px 'Metal Mania';color:var(--acc);text-shadow:0 0 10px var(--acc)}
.rar{font:600 15px Oswald;text-align:right;line-height:1.05;letter-spacing:2px;color:#ffd23f}
.win{position:relative;margin:0 14px;height:330px;border:3px solid var(--acc);border-radius:6px;overflow:hidden;
  background:radial-gradient(circle at 50% 45%,#3a2050,#0d0614 75%)}
.win img{position:absolute;left:50%;top:50%;width:330px;transform:translate(-50%,-48%);filter:drop-shadow(0 0 14px var(--acc))}
.holo,.foil{position:absolute;inset:0;mix-blend-mode:color-dodge;opacity:.5;pointer-events:none;
  background:linear-gradient(115deg,transparent 20%,rgba(255,47,160,.7) 35%,rgba(40,245,255,.7) 45%,rgba(57,255,20,.6) 55%,rgba(255,210,63,.6) 65%,transparent 80%)}
.foil{border-radius:26px;opacity:.12}
.type{margin:8px 14px 4px;font:600 17px Oswald;letter-spacing:2px;color:#bbb;text-align:center;border-bottom:2px solid #333;padding-bottom:6px}
.mv{display:flex;justify-content:space-between;align-items:center;margin:4px 16px;padding:6px 0;border-bottom:1px solid #333}
.mv b{display:block;font:600 26px Oswald}.mv i{font:400 17px Oswald;color:#aaa;font-style:normal}
.mv span{font:44px 'Bebas Neue';color:var(--acc)}
.stats{margin:8px 16px 0}
.st{display:flex;align-items:center;gap:10px;margin:4px 0}.st span{width:120px;font:600 15px Oswald;letter-spacing:2px;color:#ccc}
.bar{flex:1;height:12px;background:#222;border:1px solid #555;border-radius:6px;overflow:hidden}.bar div{height:100%;background:linear-gradient(90deg,var(--acc),#fff)}
.bot{margin-top:auto;display:flex;justify-content:space-between;padding:8px 16px;background:#000;font:600 18px Oswald;letter-spacing:2px}
.bot span:first-child{color:var(--acc);font-size:24px}
.foot{left:0;width:1080px;text-align:center;font:600 38px Oswald;color:#fff;letter-spacing:3px;text-shadow:0 0 12px ${PINK}}
</style></head><body><div id="c"><div id="dim" class="a"></div>
<div class="a head" style="top:50px;font-size:120px">MONSTER CARDS</div>
<div class="a pull" style="top:200px">u pulled 2 ultra rares!!</div>

${card(CARDS[0], 12, 330, -5)}
${card(CARDS[1], 578, 360, 5)}

<div class="a pull" style="top:1190px;font-size:26px">✦ wear the card ✦</div>
<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:150px;top:1260px;width:780px;filter:drop-shadow(0 0 20px rgba(255,47,160,.85)) drop-shadow(0 0 44px rgba(157,0,255,.5))">
<img class="a" src="${d("promo/source/private/gen/stay-brootal-clean.png")}" style="left:300px;top:1560px;width:480px;filter:drop-shadow(0 0 18px rgba(40,245,255,.7))">
<div class="a foot" style="top:1760px">COLLECT BOTH ✦ LINK IN BIO</div>
<div class="a foot" style="top:1830px;font-size:32px">@XX_BROOTALKIDZ_XX</div>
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
