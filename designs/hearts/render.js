// Brootal Kids dripping heart variants (original drawing). 1000 x 1000 transparent PNGs + a contact sheet.
// run from repo root: node designs/hearts/render.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const OUT = __dirname;
// heart + drips + drops, drawn as one silhouette
const heart = "M500,300 C455,215 360,175 285,205 C175,250 160,380 225,470 C270,535 330,580 360,640 L360,700 A22,22 0 0 0 404,700 L404,665 C425,690 440,700 452,730 L452,830 A24,24 0 0 0 500,830 L500,745 C515,735 530,725 548,705 L548,760 A22,22 0 0 0 592,760 L592,665 C615,630 670,560 735,480 C820,380 815,255 715,205 C640,170 545,215 500,300 Z";
const drops = `<circle cx="300" cy="760" r="20"/><circle cx="560" cy="880" r="24"/><circle cx="660" cy="720" r="14"/>`;
const shape = fill => `<g fill="${fill}"><path d="${heart}"/>${drops}</g>`;
const outlined = (fill, w = 30) => `<g fill="#000" stroke="#000" stroke-width="${w}" stroke-linejoin="round"><path d="${heart}"/>${drops}</g>${shape(fill)}`;
const neonOutlined = fill => `<g filter="url(#pinkGlow)"><g fill="#000" stroke="#000" stroke-width="50" stroke-linejoin="round"><path d="${heart}"/>${drops}</g></g>
  <g fill="#39ff14" stroke="#39ff14" stroke-width="26" stroke-linejoin="round"><path d="${heart}"/>${drops}</g>
  <g fill="#000" stroke="#000" stroke-width="8" stroke-linejoin="round"><path d="${heart}"/>${drops}</g>${shape(fill)}`;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let glit = ""; for (let i = 0; i < 90; i++) glit += `<circle cx="${(rnd() * 90).toFixed(1)}" cy="${(rnd() * 90).toFixed(1)}" r="${(1.5 + rnd() * 3.5).toFixed(1)}" fill="${["#fff", "#ff9ad5", "#c2006e", "#ffe0f3"][i % 4]}"/>`;
let leo = ""; for (let i = 0; i < 14; i++) { const x = rnd() * 120, y = rnd() * 120, r = 9 + rnd() * 7; leo += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .75}" fill="#c98a2e"/><path d="M${x - r * 1.2},${y} A${r * 1.2} ${r} 0 0 1 ${x + r * .6},${y - r * .9}" stroke="#000" stroke-width="${r * .45}" fill="none" stroke-linecap="round"/><path d="M${x + r * 1.1},${y + r * .2} A${r * 1.2} ${r} 0 0 1 ${x - r * .3},${y + r * .95}" stroke="#000" stroke-width="${r * .4}" fill="none" stroke-linecap="round"/>`; }
const defs = `<defs>
  <linearGradient id="neon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#28f5ff"/><stop offset=".5" stop-color="#5ac8ff"/><stop offset="1" stop-color="#ff2dc8"/></linearGradient>
  <linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff2fa0"/><stop offset=".2" stop-color="#ff8a00"/><stop offset=".4" stop-color="#fff200"/><stop offset=".6" stop-color="#39ff14"/><stop offset=".8" stop-color="#1ab0ff"/><stop offset="1" stop-color="#9d00ff"/></linearGradient>
  <pattern id="checks" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#fff"/><rect width="40" height="40" fill="#000"/><rect x="40" y="40" width="40" height="40" fill="#000"/></pattern>
  <pattern id="pinkchecks" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#ff2fa0"/><rect width="40" height="40" fill="#000"/><rect x="40" y="40" width="40" height="40" fill="#000"/></pattern>
  <pattern id="glitter" width="90" height="90" patternUnits="userSpaceOnUse"><rect width="90" height="90" fill="#ff1f96"/>${glit}</pattern>
  <pattern id="leopard" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="scale(2.2)"><rect width="120" height="120" fill="#e8b25a"/>${leo}</pattern>
  <pattern id="zebra" width="140" height="140" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)"><rect width="140" height="140" fill="#fff"/><path d="M-5,8 C30,-6 60,24 95,10 C115,2 130,14 145,8 L145,21.2 C120,30 100,14.6 80,30 C50,43.2 25,16.8 -5,30 Z" fill="#000"/><path d="M-5,46 C30,32 60,62 95,48 C115,40 130,52 145,46 L145,54.4 C120,60 100,50.2 80,60 C50,68.4 25,51.6 -5,60 Z" fill="#000"/><path d="M-5,78 C30,64 60,94 95,80 C115,72 130,84 145,78 L145,93.6 C120,104 100,85.8 80,104 C50,119.6 25,88.4 -5,104 Z" fill="#000"/><path d="M-5,116 C30,102 60,132 95,118 C115,110 130,122 145,116 L145,123.2 C120,128 100,119.6 80,128 C50,135.2 25,120.8 -5,128 Z" fill="#000"/></pattern>
  <filter id="ol" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="14" result="d"/><feFlood flood-color="#000"/><feComposite in2="d" operator="in" result="o"/><feMerge><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="olLime" x="-15%" y="-15%" width="130%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="d1"/><feFlood flood-color="#39ff14"/><feComposite in2="d1" operator="in" result="l"/><feMorphology in="SourceAlpha" operator="dilate" radius="22" result="d2"/><feFlood flood-color="#000"/><feComposite in2="d2" operator="in" result="b"/><feGaussianBlur in="d2" stdDeviation="22" result="gb"/><feFlood flood-color="#ff2dc8"/><feComposite in2="gb" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="b"/><feMergeNode in="l"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="pinkGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="20" result="b"/><feFlood flood-color="#ff2dc8"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="neonLine" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>`;
const shine = `<path d="M300,280 C255,300 235,350 250,400" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" opacity=".85"/><circle cx="262" cy="440" r="11" fill="#fff" opacity=".85"/>`;
const crack = `<path d="M500,300 L470,400 L530,470 L480,560 L515,640" fill="none" stroke="#000" stroke-width="26" stroke-linejoin="round" stroke-linecap="round"/>`;
const V = {
  "neon":        `${neonOutlined("url(#neon)")}${shine}`,
  "black-red":   `${outlined("#e00000")}${shine}`,
  "checkered":   `${outlined("url(#checks)")}`,
  "pink-checker":`${outlined("url(#pinkchecks)")}${shine}`,
  "glitter":     `${outlined("url(#glitter)")}${shine}`,
  "leopard":     `${outlined("url(#leopard)")}`,
  "zebra":       `${outlined("url(#zebra)")}`,
  "rainbow":     `${outlined("url(#rainbow)")}${shine}`,
  "broken":      `${outlined("#ff2fa0")}${crack}${shine}`,
  "neon-outline":`<g filter="url(#neonLine)" fill="none" stroke-width="22" stroke-linejoin="round"><path d="${heart}" stroke="#ff2dc8"/><g stroke="#28f5ff">${drops}</g></g><g fill="none" stroke="#fff" stroke-width="7"><path d="${heart}"/></g>`,
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1000 } });
  for (const [n, body] of Object.entries(V)) {
    await p.setContent(`<!doctype html><html><body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">${defs}${body}</svg></body></html>`);
    await p.locator("svg").screenshot({ path: path.join(OUT, `heart-${n}.png`), omitBackground: true });
  }
  await b.close(); console.log("rendered", Object.keys(V).length);
})();
