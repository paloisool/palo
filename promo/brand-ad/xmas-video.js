// "Don't know what to get them for Christmas?" video ad (1080 x 1920, 30 fps, 16 s). Silent by default
// (add a trending sound in TikTok/IG); AUDIO=1 adds the ElevenLabs voiceover + music. Frames are drawn in the page for each time t, screenshotted, then
// joined with ffmpeg. Uses the private hoodie cutouts + collage stickers, so the output stays private.
// run from repo root:
//   python3 promo/brand-ad/layers.py
//   [VO=roxy|whisper] [AUDIO=1] node promo/brand-ad/xmas-video.js [out.mp4]
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "../..");
const d = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, f)).toString("base64");
const [OUT = "promo/source/private/xmas-video.mp4"] = process.argv.slice(2);
const FPS = 30;
const PINK = "#FF2FA0", LIME = "#39FF14", CYAN = "#28F5FF", RED = "#FF2A45", GREEN = "#3CCB4A";
const HC = (c) => `promo/source/private/hoodies-your-cut/hoodie-${c}-front-transparent.png`;
const STK = (n) => `promo/source/private/myspace/cut/${n}.png`;

// [image, glow, caption, name, price]
const PRODUCTS = [
  ["promo/brootal-goblin-unisex.png", PINK, "for ur scene bestie", "brootal goblin tee", "$22.99"],
  ["promo/wolf/brootal-wolf-unisex-blue.png", CYAN, "for ur emo bf", "brootal wolf tee", "$22.99"],
  [HC("pink"), PINK, "for ur emo gf", "stay brootal zip hoodie", "$37.99"],
  [HC("blue"), CYAN, "for the one who still says rawr", "stay brootal zip hoodie", "$37.99"],
  [HC("green"), GREEN, "for the grinch ;)", "stay brootal zip hoodie", "$37.99"],
  [HC("red"), RED, "for santa's emo kid", "stay brootal zip hoodie", "$37.99"],
];
// Scene times (s), lined up with each voiceover's word timings. VO picks the version:
//   roxy    - sassy girl voice over music the whole way.
//   whisper - soft slow whisper, quiet and dark, then a yelled echoey "BROOTAL!" where the lights kick in,
//             and a yelled echoey "STAY BROOTAL!" at the end.
// Voiceovers + music are ElevenLabs (private): AUDIO=1 mixes them in; their files carry a C2PA "AI-generated" tag.
const MODES = {
  roxy: { DUR: 16, VOICE: "voice.mp3", HOOKT: [0.16, 0.36, 0.48, 0.6, 0.72, 0.88, 1.04, 1.52],
    T_SAY: 1.95, SAY1: "say less...", T_SAY2: 3.75, SAY2: "get them<br>something<br>BROOTAL", S2SIZE: 150,
    STARTS: [5.7, 6.85, 7.9, 10.2, 10.7, 11.25], T_END: 12.05, T_STAY: 0, T_LIGHTS: 0,
    MIX: "[2:a]volume=0.28,afade=t=out:st=14:d=2[m];[1:a]volume=1.6[v];[v][m]amix=inputs=2:duration=longest:normalize=0[a]" },
  whisper: { DUR: 18, VOICE: "whisper.mp3", HOOKT: [0.16, 0.4, 0.56, 0.8, 0.96, 1.2, 1.84, 2.0],
    T_SAY: 3.2, SAY1: "get them something...", T_SAY2: 4.64, SAY2: "BROOTAL!!", S2SIZE: 185,
    STARTS: [6.0, 7.28, 8.4, 10.36, 11.12, 11.84], T_END: 12.64, T_STAY: 14.96, T_LIGHTS: 4.64,
    // on-screen words = exactly what he says
    CAPS: ["the goblin tee.", "the wolf tee.", "the zip hoodie... in pink.", "blue.", "green.", "and red."],
    E1: "link in bio.", T_E1: 13.84, E2: "",
    // whispers boosted; the two yells boosted + stacked echoes. No music: a metal Christmas track gets added in the app.
    MIX: "[1:a]asplit[w0][s0];" +
      "[w0]volume=0:enable='between(t,4.56,5.72)+between(t,14.9,16.3)',volume=2.4[w];" +
      "[s0]volume=0:enable='not(between(t,4.56,5.72)+between(t,14.9,16.3))',volume=1.5," +
      "aecho=0.8:0.9:110|230|380|560|800|1100:0.6|0.48|0.38|0.28|0.2|0.12,apad[s];" +
      "[w][s]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[a]" },
};
const M = MODES[process.env.VO || "roxy"];
const { DUR, HOOKT, T_SAY, T_SAY2, STARTS, T_END, T_STAY, T_LIGHTS } = M;
const T_PROD = STARTS[0];
const VOICE = "promo/source/private/audio/" + M.VOICE, MUSIC = "promo/source/private/audio/music.mp3";

const html = `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Metal+Mania&family=Rubik+Wet+Paint&family=VT323&display=swap">
<style>
html,body{margin:0;background:#000}
#c{position:relative;width:1080px;height:1920px;overflow:hidden;background:url(${d("promo/source/private/gen/bg-checker-1080x1920.png")})}
.a{position:absolute}
.big{left:0;width:1080px;text-align:center;font-family:'Metal Mania';color:#fff;line-height:1.05}
.hook span{display:inline-block;margin:0 12px}
.grad{background:linear-gradient(#7fe9ff,#58b8ff 45%,#b56bff);-webkit-background-clip:text;background-clip:text;color:transparent;
  -webkit-text-stroke:3px ${LIME};filter:drop-shadow(0 0 3px #000) drop-shadow(0 0 16px ${PINK})}
.wht{text-shadow:0 0 4px #000,0 0 16px ${PINK},0 0 34px ${PINK}}
.cap{font-family:'Metal Mania';font-size:74px;color:#fff;text-shadow:0 0 4px #000,0 0 14px var(--g),0 0 30px var(--g)}
.nm{font-family:VT323;font-size:58px;color:#fff;text-shadow:0 0 6px #000}
.pr{font-family:VT323;font-size:72px;color:${LIME};text-shadow:0 0 6px #000,0 0 14px ${LIME}}
.bulb{width:22px;height:30px;border-radius:50%}
.flake{color:#fff;font-size:30px;text-shadow:0 0 6px #fff}
</style></head><body><div id="c">
<div id="dim" class="a" style="inset:0;background:#000"></div>
<div id="snow"></div><div id="lights"></div>

<div id="hook" class="a big hook wht" style="top:560px;font-size:118px"></div>
<div id="say1" class="a big wht" style="top:600px;font-size:96px">${M.SAY1}</div>
<div id="say2" class="a big grad" style="top:760px;font-size:${M.S2SIZE}px">${M.SAY2}</div>
<div id="flash" class="a" style="inset:0;background:#fff;opacity:0"></div>

<div id="prod" class="a" style="inset:0">
  <div id="pcap" class="a big cap" style="top:330px"></div>
  <img id="pimg" class="a">
  <div id="pnm" class="a big nm" style="top:1500px"></div>
  <div id="ppr" class="a big pr" style="top:1570px"></div>
</div>

<div id="end" class="a" style="inset:0">
  <img id="elogo" class="a" src="${d("promo/source/private/gen/brootal-kids-clean.png")}" style="left:70px;top:520px;width:940px;filter:drop-shadow(0 0 22px rgba(255,47,160,.85)) drop-shadow(0 0 50px rgba(157,0,255,.5))">
  <div id="ehat" class="a" style="left:820px;top:430px;width:200px">${hat()}</div>
  <div id="e1" class="a big wht" style="top:960px;font-size:92px">${M.E1 ?? "the gift they<br>actually want"}</div>
  <div id="e2" class="a big" style="top:1220px;font-family:'Metal Mania';font-size:64px;color:#fff;text-shadow:0 0 14px ${CYAN},0 0 30px ${CYAN}">shop ✦ link in bio</div>
  <img id="estay" class="a" src="${d("promo/source/private/gen/stay-brootal-clean.png")}" style="left:280px;top:1360px;width:520px;filter:drop-shadow(0 0 18px rgba(40,245,255,.7))">
  <div class="a big" style="top:1560px;font-family:'Metal Mania';font-size:44px;color:#fff;text-shadow:0 0 12px ${PINK}">@xx_brootalkidz_xx</div>
</div>

<img id="s1" class="a" src="${d(STK("rawr"))}" style="width:260px">
<img id="s2" class="a" src="${d(STK("xoxo"))}" style="width:200px">
<img id="s3" class="a" src="${d(STK("skull-bow"))}" style="width:170px">
<img id="s4" class="a" src="${d(STK("checker-heart"))}" style="width:170px">
</div>
<script>
const P = ${JSON.stringify(PRODUCTS.map(([f, g, c, n, p]) => [d(f), g, c, n, p]))};
const C = ${JSON.stringify({ CAPS: M.CAPS || null, T_E1: M.T_E1 || 0, HOOKT, STARTS, T_SAY, T_SAY2, T_PROD, T_END, T_STAY, T_LIGHTS, PINK, LIME, CYAN, RED, GREEN })};
const $ = (id) => document.getElementById(id);
const cl = (x) => Math.max(0, Math.min(1, x));
const back = (x) => { x = cl(x); const s = 1.9; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const show = (el, on) => el.style.display = on ? "" : "none";

// deterministic snow + light bulbs
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const flakes = Array.from({ length: 70 }, () => ({ x: rnd() * 1080, y: rnd() * 1920, v: 60 + rnd() * 140, s: 18 + rnd() * 26, w: rnd() * 6.28, ch: rnd() < 0.5 ? "✦" : "❄" }));
$("snow").innerHTML = flakes.map((f, i) => '<div class="a flake" id="f' + i + '" style="font-size:' + f.s + 'px">' + f.ch + '</div>').join("");
const BC = [C.RED, C.GREEN, C.PINK, C.CYAN, "#FFD23F"];
const bulbs = [];
for (let i = 0; i < 18; i++) bulbs.push({ x: 20 + i * 60, y: 26 + 18 * Math.sin(i * 0.9) }, { x: 20 + i * 60, y: 1862 + 18 * Math.sin(i * 0.9 + 1) });
$("lights").innerHTML = bulbs.map((b, i) => '<div class="a bulb" id="b' + i + '" style="left:' + b.x + 'px;top:' + b.y + 'px"></div>').join("");

const HOOK = "don't know what to get them for christmas??".split(" ");
$("hook").innerHTML = HOOK.map((w, i) => '<span id="w' + i + '">' + w + '</span>').join(" ");

const sticker = (el, x, y, r, t0, t) => { const k = back((t - t0) / 0.3); el.style.display = t >= t0 ? "" : "none";
  el.style.left = x + "px"; el.style.top = y + "px"; el.style.transform = "rotate(" + r + "deg) scale(" + k + ")";
  el.style.filter = "drop-shadow(0 0 6px #fff)"; };

window.setT = (t) => {
  // background: darkened behind text scenes
  $("dim").style.opacity = t < C.T_PROD ? 0.45 : 0.25;
  flakes.forEach((f, i) => { const e = $("f" + i); e.style.left = (f.x + 22 * Math.sin(t * 1.5 + f.w)) + "px"; e.style.top = ((f.y + f.v * t) % 1960 - 40) + "px"; });
  bulbs.forEach((b, i) => { const on = t >= C.T_LIGHTS && (Math.floor(t * 3) + i) % 3 !== 0, c = BC[i % BC.length], e = $("b" + i);
    e.style.background = on ? c : "#333"; e.style.boxShadow = on ? "0 0 12px " + c + ",0 0 26px " + c : "none"; });

  // 1) hook: words pop in
  show($("hook"), t < C.T_SAY);
  HOOK.forEach((w, i) => { const t0 = C.HOOKT[i], e = $("w" + i);
    e.style.opacity = t >= t0 ? 1 : 0; e.style.transform = "scale(" + back((t - t0) / 0.25) + ")"; });
  // 2) say less / get them something brootal (shake on slam)
  show($("say1"), t >= C.T_SAY && t < C.T_PROD);
  $("say1").style.opacity = cl((t - C.T_SAY) / 0.2);
  const s2 = C.T_SAY2; show($("say2"), t >= s2 && t < C.T_PROD);
  const k = 2.4 - 1.4 * cl((t - s2) / 0.18), sh = t - s2 < 0.45 && t > s2 + 0.18 ? 14 * Math.sin(t * 90) : 0;
  $("say2").style.transform = "translate(" + sh + "px," + (-sh / 2) + "px) scale(" + k + ")";
  // 3) products
  let pi = -1; C.STARTS.forEach((s, i) => { if (t >= s) pi = i; }); const on = pi >= 0 && t < C.T_END;
  show($("prod"), on);
  if (on) {
    const [src, g, cap, nm, pr] = P[pi], lt = t - C.STARTS[pi], kk = back(lt / 0.3);
    const img = $("pimg"); if (img.dataset.i != pi) { img.src = src; img.dataset.i = pi; }
    const tee = pi < 2, w = tee ? 860 : 700;
    img.style.width = w + "px"; img.style.left = (540 - w / 2) + "px"; img.style.top = (tee ? 470 : 450) + "px";
    img.style.transform = "scale(" + kk + ") rotate(" + ((pi % 2 ? 4 : -4) * (1 - cl(lt / 0.3))) + "deg)";
    img.style.filter = "drop-shadow(0 0 18px " + g + ") drop-shadow(0 0 45px " + g + ")";
    $("pcap").textContent = C.CAPS ? C.CAPS[pi] : cap; $("pnm").style.display = C.CAPS ? "none" : ""; $("pcap").style.setProperty("--g", g); $("pcap").style.opacity = cl((lt - 0.1) / 0.2);
    $("pnm").textContent = nm; $("ppr").textContent = pr;
    $("pnm").style.opacity = $("ppr").style.opacity = cl((lt - 0.25) / 0.2);
  }
  // 4) end card
  show($("end"), t >= C.T_END);
  const et = t - C.T_END;
  $("elogo").style.transform = "scale(" + back(et / 0.35) + ")";
  $("ehat").style.transform = "translateY(" + (-500 * (1 - back((et - 0.3) / 0.35))) + "px) rotate(18deg)";
  $("e1").style.opacity = C.T_E1 ? cl((t - C.T_E1) / 0.2) : cl((et - 0.5) / 0.25);
  $("e2").style.opacity = C.CAPS ? 0 : cl((et - 0.9) / 0.25);
  if (C.T_STAY) { // yelled "STAY BROOTAL!": bigger, slam + shake
    $("estay").style.left = "140px"; $("estay").style.top = "1330px"; $("estay").style.width = "800px";
    const st = t - C.T_STAY, ks = 2.6 - 1.6 * cl(st / 0.18), shk = st > 0.18 && st < 0.7 ? 16 * Math.sin(t * 90) : 0;
    $("estay").style.opacity = st >= 0 ? 1 : 0;
    $("estay").style.transform = "translate(" + shk + "px," + (-shk / 2) + "px) scale(" + ks + ")";
  } else $("estay").style.opacity = cl((et - 1.2) / 0.25);
  const fl = (t0) => t >= t0 ? Math.max(0, 1 - (t - t0) / 0.3) * 0.55 : 0;
  $("flash").style.opacity = Math.max(fl(C.T_SAY2), C.T_STAY ? fl(C.T_STAY) : 0);
  // stickers
  sticker($("s1"), 30, 300, -8, 1.2, t < C.T_SAY ? t : -1);
  sticker($("s2"), 820, 1280, 10, 2.2, t < C.T_SAY ? t : -1);
  sticker($("s3"), 60, 1700, -8, C.T_END + 1.4, t);
  sticker($("s4"), 860, 1690, 10, C.T_END + 1.6, t);
};
</script></body></html>`;

function hat() { // black santa hat with fluffy white fur (drawn here, no photo)
  return `<svg viewBox="0 0 200 170" width="200" height="170" style="overflow:visible"><defs>
  <filter id="fur" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="4"/>
    <feDisplacementMap in="SourceGraphic" scale="12"/></filter>
  <filter id="hg" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="6" flood-color="${PINK}"/>
    <feDropShadow dx="0" dy="0" stdDeviation="14" flood-color="${PINK}" flood-opacity=".6"/></filter>
  <linearGradient id="vel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset=".5" stop-color="#111"/><stop offset="1" stop-color="#000"/></linearGradient></defs>
  <g filter="url(#hg)">
    <path d="M22 128 Q50 22 140 28 Q182 36 176 100 L158 98 Q150 62 120 64 Q92 72 74 128 Z" fill="url(#vel)" stroke="#000" stroke-width="3"/>
    <path d="M60 60 Q100 34 140 40" fill="none" stroke="#555" stroke-width="4" opacity=".6"/>
    <g filter="url(#fur)" fill="#fff"><rect x="6" y="114" width="126" height="38" rx="19"/><circle cx="170" cy="106" r="22"/></g>
  </g></svg>`;
}

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "xmas-"));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  const N = FPS * DUR;
  for (let i = 0; i < N; i++) {
    await p.evaluate((t) => window.setT(t), i / FPS);
    await p.locator("#c").screenshot({ path: path.join(dir, String(i).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 92 });
  }
  await b.close();
  const audio = process.env.AUDIO ? ["-i", path.join(ROOT, VOICE), "-i", path.join(ROOT, MUSIC), "-filter_complex",
    M.MIX,
    "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k", "-t", String(DUR)] : [];
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(dir, "%04d.jpg"), ...audio,
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", path.join(ROOT, OUT)]);
  fs.rmSync(dir, { recursive: true });
  console.log("rendered", OUT);
})();
