// Export every top-level element of a rendered #c canvas as its own full-size transparent PNG (glows included),
// plus the plain background, so tools/psd-from-layers.py can stack them into a layered PSD.
// Use from an ad script after setContent: if (process.env.LAYERS) await require("./layers")(page, dir);
const fs = require("fs");
const path = require("path");

module.exports = async function exportLayers(page, dir) {
  fs.mkdirSync(dir, { recursive: true });
  const names = await page.evaluate(() => {
    const kids = [...document.querySelectorAll("#c > *")];
    const count = {};
    const label = (el) => {
      const cls = el.className || "";
      const txt = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 28);
      if (el.alt) return el.alt;
      if (el.id) return el.id;
      if (cls.includes("tape")) return `caution tape: ${txt.slice(0, 20)}`;
      if (el.tagName === "IMG") {
        const base = cls.includes("bgl") ? "bg lettering" : cls.includes("tee") ? "tee" : "image";
        const g = el.style.getPropertyValue("--g");
        const cn = { "#FF1A3C": "red", "#FF2FD0": "pink", "#39FF14": "green", "#2BF0FF": "blue", "#B04BFF": "purple" }[g.trim().toUpperCase()] || g.trim();
        return base + (g && base === "tee" ? ` ${cn}` : "");
      }
      if (cls.includes("ttl")) return "title group";
      if (el.dataset.split !== undefined) return "split:" + (el.dataset.split || cls.split(" ").pop());
      return txt ? `text: ${txt}` : cls || el.tagName.toLowerCase();
    };
    return kids.map((el, i) => {
      let n = label(el);
      count[n] = (count[n] || 0) + 1;
      el.dataset.layer = String(i);
      return n;
    });
  });
  // title group: split its children (shadow + gem/stripe faces) into separate layers too
  const out = [];
  const hideAll = () => page.evaluate(() => {
    document.querySelectorAll("#c > *").forEach((e) => (e.style.visibility = "hidden"));
    document.querySelectorAll("#c .ttl > *, #c [data-split] > *").forEach((e) => (e.style.visibility = "hidden"));
  });
  // each layer is shot on black and on white; tools/psd-from-layers.py recovers exact alpha from the pair
  // (the browser's own transparent screenshots get soft glows wrong)
  const setBg = (c) => page.evaluate((c) => { for (const e of [document.documentElement, document.body, document.querySelector("#c")]) e.style.background = c; }, c);
  const shoot = async (file) => {
    await setBg("#000"); await page.locator("#c").screenshot({ path: path.join(dir, file) });
    await setBg("#fff"); await page.locator("#c").screenshot({ path: path.join(dir, file.replace(".png", "-w.png")) });
  };
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector("#c")).backgroundColor);
  await hideAll();
  await page.locator("#c").screenshot({ path: path.join(dir, "00-bg.png") });
  // blend mode / opacity of each element go to the PSD as layer settings; shots are taken at full opacity, normal blend
  const fx = await page.evaluate(() => [...document.querySelectorAll("#c > *")].map((e) => {
    const cs = getComputedStyle(e); const r = { blend: cs.mixBlendMode, opacity: +cs.opacity };
    if (r.blend !== "normal" || r.opacity < 1) { e.style.mixBlendMode = "normal"; e.style.opacity = "1"; }
    return r; }));
  let n = 0;
  const seen = {};
  for (let i = 0; i < names.length; i++) {
    if (names[i] === "title group" || names[i].startsWith("split:")) {
      const grp = names[i].startsWith("split:") ? names[i].slice(6) : null;
      const parts = await page.evaluate(([i, grp]) => [...document.querySelector(`#c > [data-layer="${i}"]`).children].map((c) => grp
        ? `${grp}: ${(c.textContent.trim() || c.className).replace(/\s+/g, " ").slice(0, 30)}`
        : `title: ${c.textContent.trim()} (${c.className.includes("back") ? "shadow + glow" : c.className.includes("rh") ? "rhinestones" : "stripes"})`), [i, grp]);
      if (grp) {
        await hideAll();
        await page.evaluate((i) => { const g = document.querySelector(`#c > [data-layer="${i}"]`); g.style.visibility = "visible"; [...g.children].forEach((c) => (c.style.visibility = "hidden")); }, i);
        const bf = `${String(++n).padStart(2, "0")}.png`; await shoot(bf);
        out.push({ file: bf, name: `${grp}: box` });
        await page.evaluate((i) => { const g = document.querySelector(`#c > [data-layer="${i}"]`); g.style.background = "transparent"; g.style.borderColor = "transparent"; g.style.boxShadow = "none"; }, i);
      }
      for (let j = 0; j < parts.length; j++) {
        await hideAll();
        await page.evaluate(([i, j]) => {
          const g = document.querySelector(`#c > [data-layer="${i}"]`); g.style.visibility = "visible";
          [...g.children].forEach((c, k) => (c.style.visibility = k === j ? "visible" : "hidden"));
        }, [i, j]);
        const f = `${String(++n).padStart(2, "0")}.png`; await shoot(f); out.push({ file: f, name: parts[j] });
      }
      continue;
    }
    await hideAll();
    await page.evaluate((i) => (document.querySelector(`#c > [data-layer="${i}"]`).style.visibility = "visible"), i);
    seen[names[i]] = (seen[names[i]] || 0) + 1;
    const nm = names.filter((x) => x === names[i]).length > 1 ? `${names[i]} ${seen[names[i]]}` : names[i];
    const f = `${String(++n).padStart(2, "0")}.png`; await shoot(f);
    // glowing images: also shoot them without the filter so the PSD can split "glow" from the picture
    const glowy = await page.evaluate((i) => { const e = document.querySelector(`#c > [data-layer="${i}"]`); return e.tagName === "IMG" && getComputedStyle(e).filter !== "none" && !e.classList.contains("bgl"); }, i);
    if (glowy) {
      await page.evaluate((i) => (document.querySelector(`#c > [data-layer="${i}"]`).style.filter = "none"), i);
      const pf = `${String(n).padStart(2, "0")}-plain.png`; await shoot(pf);
      await page.evaluate((i) => (document.querySelector(`#c > [data-layer="${i}"]`).style.filter = ""), i);
      out.push({ file: f, name: nm, plain: pf });
    } else out.push({ file: f, name: nm });
    if (fx[i].blend !== "normal" || fx[i].opacity < 1) Object.assign(out[out.length - 1], fx[i]);
  }
  fs.writeFileSync(path.join(dir, "layers.json"), JSON.stringify({ background: bg, bgFile: "00-bg.png", layers: out }, null, 1));
  console.log("exported", out.length, "layers to", dir);
};
