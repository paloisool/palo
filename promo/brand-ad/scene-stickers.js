// The scene stickers from the hoodie collage ad (promo/hoodies/render-collage.js), as reusable SVG.
// All drawn in code: white die-cut border + drop shadow come from the #sticker filter in defs().
let seed = 29;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const glitter = (id, base) => {
  let g = "";
  for (let i = 0; i < 120; i++) g += `<circle cx="${(rnd() * 40).toFixed(1)}" cy="${(rnd() * 40).toFixed(1)}" r="${(0.6 + rnd() * 1.6).toFixed(1)}" fill="${["#fff", "#ffe9f6", base, "#ffd1ec"][i % 4]}"/>`;
  return `<pattern id="${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${base}"/>${g}</pattern>`;
};
const starPath = (cx, cy, R, rot = 0) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + rot * Math.PI / 180 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; d += `${i ? "L" : "M"}${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)} `; } return d + "Z"; };
const heart = (cx, top, w) => { const s = w / 860; return `M${cx},${top + 100 * s} C${cx - 30 * s},${top + 40 * s} ${cx - 110 * s},${top - 25 * s} ${cx - 230 * s},${top} C${cx - 450 * s},${top + 50 * s} ${cx - 400 * s},${top + 400 * s} ${cx},${top + 650 * s} C${cx + 400 * s},${top + 400 * s} ${cx + 450 * s},${top + 50 * s} ${cx + 230 * s},${top} C${cx + 110 * s},${top - 25 * s} ${cx + 30 * s},${top + 40 * s} ${cx},${top + 100 * s} Z`; };
const wrap = (inner, rot, cx, cy) => `<g transform="rotate(${rot} ${cx} ${cy})" filter="url(#sticker)">${inner}</g>`;
const PIX_HEART = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
const pix = (g, x, y, s, c) => g.map((r, j) => [...r].map((ch, i) => ch === "X" ? `<rect x="${x + i * s}" y="${y + j * s}" width="${s + .5}" height="${s + .5}" fill="${c}"/>` : "").join("")).join("");

const defs = () => `${glitter("gpink", "#ff2fa0")}${glitter("gblue", "#2ec8ff")}${glitter("glime", "#8cff1a")}
  <filter id="sticker" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feDropShadow in="w" dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".6" result="ws"/><feMerge><feMergeNode in="ws"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

const rawr = (x, y, rot = -8, size = 84) => wrap(`<text x="${x}" y="${y}" font-family="'Rubik Wet Paint'" font-size="${size}" fill="url(#gblue)" stroke="#000" stroke-width="8" paint-order="stroke" text-anchor="middle">rawr xD</text>`, rot, x, y - 30);
const addict = (x, y, rot = 6, size = 56) => wrap(`<text x="${x}" y="${y}" font-family="'Rubik Wet Paint'" font-size="${size}" fill="url(#glime)" stroke="#000" stroke-width="7" paint-order="stroke" text-anchor="middle">brootal addict</text>`, rot, x, y - 20);
const skullBow = (x, y, s = 1, rot = -12) => wrap(`<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M-60,-30 C-60,-90 60,-90 60,-30 C60,10 40,25 30,30 L30,55 L-30,55 L-30,30 C-40,25 -60,10 -60,-30 Z" fill="#fff" stroke="#000" stroke-width="8"/>
  <ellipse cx="-24" cy="-22" rx="17" ry="20" fill="#000"/><ellipse cx="24" cy="-22" rx="17" ry="20" fill="#000"/><path d="M0,0 l-7,14 h14 Z" fill="#000"/>
  <path d="M-14,40 V55 M0,40 V55 M14,40 V55" stroke="#000" stroke-width="5"/>
  <g transform="translate(34 -70) rotate(20)"><path d="M0,0 L-34,-20 L-34,20 Z M0,0 L34,-20 L34,20 Z" fill="#ff2fa0" stroke="#000" stroke-width="5"/><circle r="10" fill="#ff2fa0" stroke="#000" stroke-width="5"/></g></g>`, rot, x, y);
const checkHeart = (x, y, w, rot = 10) => wrap(`<clipPath id="ch${x}"><path d="${heart(x, y, w)}"/></clipPath>
  <g clip-path="url(#ch${x})">${Array.from({ length: 144 }, (_, i) => `<rect x="${x - w / 2 + (i % 12) * w / 12}" y="${y - 20 + Math.floor(i / 12) * w / 12}" width="${w / 12 + .5}" height="${w / 12 + .5}" fill="${((i % 12) + Math.floor(i / 12)) % 2 ? "#e00000" : "#000"}"/>`).join("")}</g>
  <path d="${heart(x, y, w)}" fill="none" stroke="#000" stroke-width="10"/>
  <g transform="translate(${x + w * .1} ${y + w * .05}) rotate(35)"><rect x="-6" y="-70" width="12" height="150" rx="6" fill="#ddd" stroke="#555" stroke-width="3"/><circle cx="0" cy="88" r="16" fill="none" stroke="#bbb" stroke-width="7"/><rect x="-16" y="-84" width="32" height="26" rx="6" fill="#999"/></g>`, rot, x, y + w * .4);
const pixHeart = (x, y, s = 20, rot = 0) => wrap(pix(PIX_HEART, x, y, s, "#ff2fa0"), rot, x + 3.5 * s, y + 3 * s);
const glitterStar = (x, y, R = 70, rot = 0) => wrap(`<path d="${starPath(x, y, R, 8)}" fill="url(#glime)" stroke="#000" stroke-width="6"/>`, rot, x, y);
const glitterHeart = (x, top, w = 140, rot = -10) => wrap(`<path d="${heart(x, top, w)}" fill="url(#gpink)" stroke="#000" stroke-width="6"/>`, rot, x, top + w * .35);

module.exports = { defs, rawr, addict, skullBow, checkHeart, pixHeart, glitterStar, glitterHeart, FONTS: "family=Rubik+Wet+Paint" };
