// Stacked type tee design: rows of "BROOTAL" / "KIDS" in outlined condensed type, the middle two rows flipped
// upside down, and a heart in the center where the letters turn solid. Pure brand type, so the PNG is committed.
// Output: transparent 4500 x 5400 PNG (15 x 18 in at 300 dpi) for print on demand.
// run from repo root:
//   node designs/stacked-tee.js [color] [out.png]
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..");
const [COLOR = "#39FF14", OUT = "designs/brootal-stacked-green.png"] = process.argv.slice(2);

const W = 1500, H = 1800, PAD = 40, ROW = (H - PAD * 2) / 6;
const words = ["BROOTAL", "KIDS", "BROOTAL", "KIDS", "BROOTAL", "KIDS"];
const rows = words.map((w, i) => {
  const cy = PAD + ROW * i + ROW / 2;
  const flip = i === 2 || i === 3 ? ` transform="rotate(180 ${W / 2} ${cy})"` : "";
  return `<text x="${PAD}" y="${cy}" dominant-baseline="central" textLength="${W - PAD * 2}" lengthAdjust="spacingAndGlyphs"${flip}>${w}</text>`;
}).join("");
// heart centered on the canvas
const cx = W / 2, cy = H / 2 + 30, s = 560;
const heart = `M ${cx} ${cy + s * 0.78}
  C ${cx - s * 0.2} ${cy + s * 0.6}, ${cx - s * 1.05} ${cy + s * 0.05}, ${cx - s * 0.95} ${cy - s * 0.42}
  C ${cx - s * 0.88} ${cy - s * 0.82}, ${cx - s * 0.3} ${cy - s * 0.95}, ${cx} ${cy - s * 0.5}
  C ${cx + s * 0.3} ${cy - s * 0.95}, ${cx + s * 0.88} ${cy - s * 0.82}, ${cx + s * 0.95} ${cy - s * 0.42}
  C ${cx + s * 1.05} ${cy + s * 0.05}, ${cx + s * 0.2} ${cy + s * 0.6}, ${cx} ${cy + s * 0.78} Z`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><clipPath id="h"><path d="${heart}"/></clipPath></defs>
<g font-family="Anton" font-size="${ROW * 1.0}" letter-spacing="0">
  <g fill="none" stroke="${COLOR}" stroke-width="5">${rows}</g>
  <g fill="${COLOR}" clip-path="url(#h)">${rows}</g>
</g>
<path d="${heart}" fill="none" stroke="${COLOR}" stroke-width="10"/>
</svg>`;

const html = `<!doctype html><html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&display=swap">
<style>html,body{margin:0;background:transparent}#c{width:${W}px;height:${H}px}</style></head>
<body><div id="c">${svg}</div></body></html>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3 });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  await p.locator("#c").screenshot({ path: path.join(ROOT, OUT), omitBackground: true });
  await b.close();
  console.log("rendered", OUT);
})();
