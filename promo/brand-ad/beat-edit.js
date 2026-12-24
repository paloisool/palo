// Fast beat-cut edit of the user's own tee clips (1080 x 1920, ~17 s, no text): strobe intro, a cut every 2 s on a
// 120 BPM grid, a zoom bump on every beat, white line-art flash frames between cuts and a rapid-fire outro.
// Footage is private (promo/source/private/real + ref/ref1-2), so the output stays private. Silent: add a sound in TikTok.
// run from repo root:  node promo/brand-ad/beat-edit.js [out.mp4]
const path = require("path");
const { execFileSync } = require("child_process");
const ROOT = path.join(__dirname, "../..");
const P = (f) => path.join(ROOT, "promo/source/private", f);
const [OUT = "promo/source/private/beat-edit.mp4"] = process.argv.slice(2);
const FPS = 30, BEAT = 15; // 120 BPM at 30 fps

// [file, start, duration, mode]  mode: strobe = flicker intro, flash = line-art flash on first frames, neg = whole cut negated
const SEGS = [
  ["ref/ref2.mp4", 0.0, 2.0, "strobe"],
  ["real/clip1.mp4", 0.6, 2.0, "flash"],
  ["real/clip2.mp4", 0.0, 2.0, "flash"],
  ["ref/ref1.mp4", 0.0, 2.0, "flash"],
  ["real/clip4.mp4", 0.3, 2.0, "flash"],
  ["real/clip7.mp4", 1.5, 2.0, "flash"],
  ["real/clip5.mp4", 0.0, 2.0, "flash"],
  // rapid-fire outro: 3-frame cuts
  ...[["ref/ref2.mp4", 0.2], ["ref/ref1.mp4", 0.3], ["real/clip2.mp4", 1.2], ["real/clip7.mp4", 2.4], ["ref/ref2.mp4", 1.0],
    ["ref/ref1.mp4", 1.2], ["real/clip1.mp4", 2.2], ["real/clip7.mp4", 3.2], ["real/clip2.mp4", 2.0], ["ref/ref1.mp4", 2.0]]
    .map(([f, s], i) => [f, s, 0.1, i % 2 ? "neg" : "plain"]),
  ["real/clip6.mp4", 0.0, 1.5, "flash"],
];

const ins = [], fc = [];
SEGS.forEach(([f, s, du]) => ins.push("-ss", String(s), "-t", String(du + 0.2), "-i", P(f)));
SEGS.forEach(([, , du, mode], i) => {
  const zoom = du > 0.5 ? `1.03+0.0012*on+0.07*exp(-mod(on\\,${BEAT})/3)` : "1.12";
  let f = `[${i}:v]trim=duration=${du},setpts=PTS-STARTPTS,fps=${FPS},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,` +
    `zoompan=z='${zoom}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=${FPS},setsar=1,eq=saturation=1.25:contrast=1.08`;
  if (mode === "strobe") f += `,eq=brightness='if(lt(t\\,1.5)\\,-0.5*mod(floor(t*10)\\,2)\\,0)':eval=frame`;
  if (mode === "flash") f += `,edgedetect=mode=colormix:high=0.2:low=0.05:enable='lt(t\\,0.1)',negate=enable='lt(t\\,0.1)',curves=all='0/0.45 0.5/0.92 1/1':enable='lt(t\\,0.1)'`;
  if (mode === "neg") f += `,edgedetect=mode=colormix:high=0.2:low=0.05,negate,curves=all='0/0.45 0.5/0.92 1/1'`;
  fc.push(f + `,format=yuv420p[s${i}]`);
});
fc.push(SEGS.map((_, i) => `[s${i}]`).join("") + `concat=n=${SEGS.length}:v=1:a=0,fade=t=out:st=${SEGS.reduce((a, s) => a + s[2], 0) - 0.3}:d=0.3[out]`);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...ins, "-filter_complex", fc.join(";"), "-map", "[out]",
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", path.resolve(ROOT, OUT)], { stdio: "inherit" });
console.log("rendered", OUT);
