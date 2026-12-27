// Thermal-receipt ad (1080 x 1920): a long torn store receipt listing the three tees plus joke line items, with the
// zombie, goblin and wolf mockups peeking out behind it. Uses the private zombie-tee mockup, so the output stays private.
// run from repo root:
//   python3 promo/new-tee/colors.py
//   node promo/brand-ad/receipt.js [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/receipt-ad.png"] = process.argv.slice(2);

const ITEMS = [
  ["1x SKELETON ZOMBIE TEE", "BLACK / 2 HEADS", "22.99"],
  ["1x BROOTAL GOBLIN TEE", "PURPLE / 3 EYES", "22.99"],
  ["1x BROOTAL WOLF TEE", "BLUE / ALL TEETH", "22.99"],
];
const JOKES = [["POSER TAX", "EXEMPT"], ["CHILL", "-100%"], ["SLIME (EXTRA)", "FREE"], ["UR EX", "NOT INCL."]];
const row = (l, r, cls = "") => `<div class="row ${cls}"><span>${l}</span><span>${r}</span></div>`;
// fake barcode: deterministic bar widths
const bars = Array.from({ length: 64 }, (_, i) => `<i style="width:${[3, 6, 2, 8, 4][(i * 7) % 5]}px"></i>`).join("");
const zig = Array.from({ length: 41 }, (_, i) => `${i * 2.5}% ${i % 2 ? 0 : 14}px`).join(",");

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=VT323&family=Permanent+Marker&family=Oswald:wght@500&display=swap">
<style>html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,#2b0f3a,#08030c 75%)}
.a{position:absolute}
.rc{left:200px;top:120px;width:680px;height:1560px;background:linear-gradient(#fdfcf7,#f1eee2);transform:rotate(2deg);
  box-shadow:0 30px 60px rgba(0,0,0,.8);font:44px/1.15 VT323;color:#222;padding:60px 54px;box-sizing:border-box;
  clip-path:polygon(${zig},100% 14px,100% calc(100% - 14px),${Array.from({ length: 41 }, (_, i) => `${100 - i * 2.5}% calc(100% - ${i % 2 ? 0 : 14}px)`).join(",")})}
.ctr{text-align:center}
.big{font-size:64px;letter-spacing:4px}
.dash{border-top:4px dashed #555;margin:18px 0}
.row{display:flex;justify-content:space-between}
.sub{font-size:34px;color:#666;margin:-4px 0 10px 40px}
.tot{font-size:64px}
.bc{display:flex;justify-content:center;gap:3px;height:110px;margin:20px 0 6px}
.bc i{display:block;background:#111}
.stamp{left:560px;top:1300px;font:52px 'Permanent Marker';color:#e0143c;border:6px solid #e0143c;padding:4px 22px;border-radius:12px;
  transform:rotate(-14deg);opacity:.85;mix-blend-mode:multiply}
.tee{filter:drop-shadow(0 0 26px var(--g)) drop-shadow(0 14px 18px #000)}
.foot{left:0;width:1080px;text-align:center;font:500 34px Oswald;letter-spacing:3px;color:#fff}
</style></head><body><div id="c">
<img class="a tee" src="${d("promo/source/private/new-tee/slime-zombie-black.png")}" style="--g:rgba(155,255,46,.55);left:-170px;top:180px;width:520px;transform:rotate(-14deg)">
<img class="a tee" src="${d("promo/brootal-goblin-unisex.png")}" style="--g:rgba(176,77,255,.6);left:720px;top:560px;width:500px;transform:rotate(12deg)">
<img class="a tee" src="${d("promo/wolf/brootal-wolf-unisex-blue.png")}" style="--g:rgba(40,245,255,.55);left:-160px;top:1080px;width:500px;transform:rotate(-8deg)">

<div class="a rc">
  <div class="ctr big">BROOTAL KIDS</div>
  <div class="ctr">BROOTALKIDS.NET</div>
  <div class="ctr">TEL: 666-SCENE</div>
  <div class="dash"></div>
  ${row("ORDER #666", "12/27")}${row("CASHIER:", "A ZOMBIE")}
  <div class="dash"></div>
  ${ITEMS.map(([n, s, p]) => row(n, p) + `<div class="sub">${s}</div>`).join("")}
  <div class="dash"></div>
  ${JOKES.map(([l, r]) => row(l, r)).join("")}
  <div class="dash"></div>
  ${row("TOTAL", "68.97", "tot")}
  ${row("PAID WITH", "UR SOUL")}
  ${row("CHANGE", "0 CHILL")}
  <div class="dash"></div>
  <div class="ctr">*** NO REFUNDS ON VIBES ***</div>
  <div class="bc">${bars}</div>
  <div class="ctr">THANK U 4 STAYING BROOTAL</div>
  <div class="ctr">SHOP AGAIN: LINK IN BIO</div>
</div>
<div class="a stamp">SCENE<br>APPROVED</div>

<img class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:250px;top:1715px;width:580px;filter:drop-shadow(0 0 16px rgba(255,47,160,.6))">
<div class="a foot" style="top:1870px">@XX_BROOTALKIDZ_XX</div>
</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  console.log("content height", await p.evaluate(() => document.querySelector(".rc").scrollHeight));
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT) });
  await b.close();
  console.log("rendered", OUT);
})();
