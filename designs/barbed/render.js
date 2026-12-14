// original double barbed-wire heart, drawn in code. transparent PNGs in several colors.
// run from repo root: node designs/barbed/render.js
const path = require("path");
const { chromium } = require("playwright");
const COLORS = { black: "#0a0a0a", white: "#ffffff", pink: "#ff2fa0", lime: "#39ff14", cyan: "#28f5ff" };
const page = color => `<!doctype html><html><body style="margin:0;background:transparent">
<svg id="s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 1800" width="2000" height="1800"></svg>
<script>
const C = "${color}", NS = "http://www.w3.org/2000/svg", svg = document.getElementById("s");
// heart path in a 0..1 box, scaled + placed
const heart = (x, y, w, rot) => {
  const p = (u, v) => [x + u * w, y + v * w];
  const d = "M" + p(.5,.22) + " C" + p(.42,.05) + " " + p(.12,.0) + " " + p(.05,.25) + " C" + p(-.02,.5) + " " + p(.25,.72) + " " + p(.5,.95)
    + " C" + p(.75,.72) + " " + p(1.02,.5) + " " + p(.95,.25) + " C" + p(.88,.0) + " " + p(.58,.05) + " " + p(.5,.22) + " Z";
  const el = document.createElementNS(NS, "path"); el.setAttribute("d", d);
  el.setAttribute("transform", "rotate(" + rot + " " + (x + w / 2) + " " + (y + w / 2) + ")");
  return el;
};
const draw = (hp, barbs, gap) => {
  svg.appendChild(hp); const L = hp.getTotalLength(); const m = hp.getCTM();
  const pt = s => { const q = hp.getPointAtLength(((s % L) + L) % L); return [q.x * m.a + q.y * m.c + m.e, q.x * m.b + q.y * m.d + m.f]; };
  svg.removeChild(hp);
  const g = document.createElementNS(NS, "g"); svg.appendChild(g);
  const barbAt = barbs.map(f => f * L), skip = s => barbAt.some(b => Math.abs(s - b) < 36);
  // two twisted strands
  for (const ph of [0, Math.PI]) {
    let d = ""; let first = true;
    for (let s = 0; s <= L; s += 3) {
      if (gap && Math.abs(s - gap * L) < 30) { first = true; continue; }
      const [x, y] = pt(s), [x2, y2] = pt(s + 1); let nx = -(y2 - y), ny = x2 - x; const n = Math.hypot(nx, ny) || 1; nx /= n; ny /= n;
      const o = Math.sin(s / 16 + ph) * 9; d += (first ? "M" : "L") + (x + nx * o).toFixed(1) + "," + (y + ny * o).toFixed(1); first = false;
    }
    const st = document.createElementNS(NS, "path"); st.setAttribute("d", d); st.setAttribute("fill", "none");
    st.setAttribute("stroke", C); st.setAttribute("stroke-width", "14"); st.setAttribute("stroke-linecap", "round"); g.appendChild(st);
  }
  // barbs: wrapped coil + 4 spikes
  for (const b of barbAt) {
    const [x, y] = pt(b), [x2, y2] = pt(b + 1), ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
    const k = document.createElementNS(NS, "g"); k.setAttribute("transform", "translate(" + x + " " + y + ") rotate(" + ang + ")");
    let h = ""; for (let i = -30; i <= 30; i += 10) h += '<rect x="' + (i - 4) + '" y="-24" width="8" height="48" rx="4" fill="' + C + '"/>';
    h += '<path d="M-14,-16 L-60,-95 L-2,-20 Z M14,-16 L70,-88 L4,-20 Z M-14,16 L-70,88 L-4,20 Z M14,16 L60,95 L2,20 Z" fill="' + C + '"/>';
    k.innerHTML = h; g.appendChild(k);
  }
};
draw(heart(60, 60, 1250, -6), [.07, .2, .33, .48, .62, .76, .9], .6);
draw(heart(640, 520, 1100, 4), [.04, .17, .3, .45, .58, .72, .86], 0);
</script></body></html>`;
(async () => {
  const b = await chromium.launch();
  for (const [n, c] of Object.entries(COLORS)) {
    const p = await b.newPage({ viewport: { width: 2000, height: 1800 } });
    await p.setContent(page(c)); await p.waitForTimeout(300);
    await p.locator("svg").screenshot({ path: path.join(__dirname, `barbed-hearts-${n}.png`), omitBackground: true });
    await p.close();
  }
  await b.close(); console.log("rendered");
})();
