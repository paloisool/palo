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
      if (el.tagName === "IMG") {
        const base = cls.includes("bgl") ? "bg lettering" : cls.includes("tee") ? "tee" : "image";
        const g = el.style.getPropertyValue("--g");
        const cn = { "#FF1A3C": "red", "#FF2FD0": "pink", "#39FF14": "green", "#2BF0FF": "blue", "#B04BFF": "purple" }[g.trim().toUpperCase()] || g.trim();
        return base + (g && base === "tee" ? ` ${cn}` : "");
      }
      if (cls.includes("ttl")) return "title group";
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
    document.querySelectorAll("#c .ttl > *").forEach((e) => (e.style.visibility = "hidden"));
  });
  const shoot = async (file) => page.locator("#c").screenshot({ path: path.join(dir, file), omitBackground: true });
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector("#c")).backgroundColor);
  await page.evaluate(() => { for (const e of [document.documentElement, document.body, document.querySelector("#c")]) e.style.background = "transparent"; });
  let n = 0;
  const seen = {};
  for (let i = 0; i < names.length; i++) {
    if (names[i] === "title group") {
      const parts = await page.evaluate((i) => [...document.querySelector(`#c > [data-layer="${i}"]`).children].map((c) =>
        `title: ${c.textContent.trim()} (${c.className.includes("back") ? "shadow + glow" : c.className.includes("rh") ? "rhinestones" : "stripes"})`), i);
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
  }
  fs.writeFileSync(path.join(dir, "layers.json"), JSON.stringify({ background: bg, layers: out }, null, 1));
  console.log("exported", out.length, "layers to", dir);
};
