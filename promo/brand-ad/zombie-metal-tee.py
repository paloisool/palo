# "Metal" take on the Brootal Skeleton Zombie tee: the zombie art from the original PSD (no red drip logo), over a
# big white black-metal BROOTAL KIDS logo, with the white-outlined black-metal logo across the bottom.
# Uses private art -> private output (transparent 4500 x 5400 print file + black-tee preview).
# run from repo root: python3 promo/brand-ad/zombie-metal-tee.py
#   FONT=path/to/font.ttf python3 promo/brand-ad/zombie-metal-tee.py   (stacked BROOTAL/KIDS in that font instead)
import numpy as np
from PIL import Image, ImageFilter
from psd_tools import PSDImage
from scipy import ndimage as ndi
import os

P = "promo/source/private"
psd = PSDImage.open(f"{P}/zombie-psd/Brootal kids zombie.psd")
L = list(psd)
SPLAT = [3, 4]                                           # purple/pink splatter behind the zombie
ZOMBIE = ([] if os.environ.get("NOSPLAT") else SPLAT) + [8, 9, 10, 11, 12, 13, 14, 15]  # bottom to top (skip bg, sketches, red logo)
z = Image.new("RGBA", psd.size, (0, 0, 0, 0))
for i in ZOMBIE:
    im = L[i].topil().convert("RGBA")
    z.alpha_composite(im, (0, 0)) if im.size == psd.size else z.alpha_composite(im, (L[i].left, L[i].top))
z = z.crop(z.getbbox())

def crisp(alpha, w):
    """upscale a lettering alpha to width w and re-sharpen its edges"""
    h = round(alpha.height * w / alpha.width)
    a = np.asarray(alpha.resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(w / 1400)), float) / 255
    return np.clip((a - .42) / .16, 0, 1)

def solid(a, rgb):
    return Image.fromarray(np.dstack([np.broadcast_to(np.array(rgb, float), a.shape + (3,)), a * 255]).astype(np.uint8), "RGBA")

metal = Image.open(f"{P}/lettering/brootal-kids-black-metal.png").split()[3]

def outlined(w, px):
    a = crisp(metal, w); pad = px + 4; a = np.pad(a, pad)
    yy, xx = np.mgrid[-px:px + 1, -px:px + 1]
    ol = ndi.binary_dilation(a > .5, structure=(xx ** 2 + yy ** 2) <= px * px)
    ol = np.asarray(Image.fromarray((ol * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)), float) / 255
    rgb = np.ones(a.shape + (3,)) * 255 * (1 - a[..., None])
    return Image.fromarray(np.dstack([rgb, np.maximum(ol, a) * 255]).astype(np.uint8), "RGBA")

import os, sys
from PIL import ImageDraw, ImageFont
FONT = os.environ.get("FONT")        # optional font file (e.g. a licensed deathcore font) instead of the brand's lettering

def text_alpha(lines, w, gap=.0):
    """render stacked, centered lines in FONT at one size, block scaled to width w; returns float alpha"""
    f = ImageFont.truetype(FONT, 600); rows = []
    for ln in lines:
        bb = f.getbbox(ln)
        im = Image.new("L", (bb[2] - bb[0] + 40, bb[3] - bb[1] + 40), 0)
        ImageDraw.Draw(im).text((20 - bb[0], 20 - bb[1]), ln, font=f, fill=255); rows.append(np.asarray(im, float) / 255)
    bw = max(r.shape[1] for r in rows); gp = int(rows[0].shape[0] * gap)
    a = np.zeros((sum(r.shape[0] for r in rows) + gp * (len(rows) - 1), bw)); y = 0
    for r in rows:
        x = (bw - r.shape[1]) // 2; a[y:y + r.shape[0], x:x + r.shape[1]] = np.maximum(a[y:y + r.shape[0], x:x + r.shape[1]], r); y += r.shape[0] + gp
    im = Image.fromarray((a * 255).astype(np.uint8)).resize((w, round(a.shape[0] * w / bw)), Image.LANCZOS)
    return np.asarray(im, float) / 255

def tracked_alpha(text, target, size=600):
    """render text at one font size with extra letter spacing so the line is `target` px wide (glyphs unchanged)"""
    f = ImageFont.truetype(FONT, size); gl = []
    for ch in text:
        bb = f.getbbox(ch); im = Image.new("L", (bb[2] - bb[0] + 40, bb[3] - bb[1] + 40), 0)
        ImageDraw.Draw(im).text((20 - bb[0], 20 - bb[1]), ch, font=f, fill=255); gl.append((np.asarray(im, float) / 255, bb[1]))
    top = min(b for _, b in gl); hgt = max(g.shape[0] + b - top for g, b in gl)
    tot = sum(g.shape[1] for g, _ in gl); gap = max(0, (target - tot) / max(1, len(gl) - 1))
    a = np.zeros((hgt, int(max(target, tot)) + 2)); x = 0.0
    for g, b in gl:
        y = b - top; xi = int(round(x)); a[y:y + g.shape[0], xi:xi + g.shape[1]] = np.maximum(a[y:y + g.shape[0], xi:xi + g.shape[1]], g); x += g.shape[1] + gap
    return a

def ring_outline(a, px, fill_black=True):
    pad = px + 4; a = np.pad(a, pad)
    yy, xx = np.mgrid[-px:px + 1, -px:px + 1]
    ol = ndi.binary_dilation(a > .5, structure=(xx ** 2 + yy ** 2) <= px * px)
    ol = np.asarray(Image.fromarray((ol * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5)), float) / 255
    rgb = np.ones(a.shape + (3,)) * 255 * (1 - a[..., None])
    return Image.fromarray(np.dstack([rgb, np.maximum(ol, a) * 255]).astype(np.uint8), "RGBA")

W, H = 4500, 5400
art = Image.new("RGBA", (W, H), (0, 0, 0, 0))
if FONT:
    if os.environ.get("WALL"):            # a solid wall of stacked lettering behind the zombie, stretched to fill
        rows = [text_alpha([t], 4400) for t in (["BROOTAL", "KIDS"] * 3)[:int(os.environ.get("WALLROWS", 4))]]   # every row full width
        rh = 1250; step = 900; wa = np.zeros((step * (len(rows) - 1) + rh, 4400))
        for k, r in enumerate(rows):
            r = np.asarray(Image.fromarray((r * 255).astype(np.uint8)).resize((4400, rh), Image.LANCZOS), float) / 255
            if k % 2 and not os.environ.get("NOMIRROR"): r = r[:, ::-1]                                          # mirror alternate rows: more tangle
            wa[k * step:k * step + rh] = np.maximum(wa[k * step:k * step + rh], r)
        wa = ndi.grey_dilation(wa, size=(9, 9))                               # heavier strokes -> one white mass
        if os.environ.get("SYM"): wa = np.maximum(wa, wa[:, ::-1])           # mirror-merge: both sides even
        ys, xs = np.nonzero(wa > .05); wa = wa[ys.min():ys.max() + 1, xs.min():xs.max() + 1]   # trim to the ink so it centers
        if os.environ.get("MIRRORLEFT"):                                      # right half = mirror of the left half
            h2 = wa.shape[1] // 2; wa = wa.copy(); wa[:, wa.shape[1] - h2:] = wa[:, :h2][:, ::-1]
        wa = np.asarray(Image.fromarray((wa * 255).astype(np.uint8)).resize((int(os.environ.get("WALLW", 4400)), int(os.environ.get("WALLH", 3950))), Image.LANCZOS), float) / 255
        back = solid(wa, (255, 255, 255)); WALLIMG = (back, ((W - back.width) // 2 + int(os.environ.get("WALLOX", 0)), int(os.environ.get("WALLY", 40))))
        if not os.environ.get("HUG") and not os.environ.get("EVEN") and not os.environ.get("CENTERWALL"): art.alpha_composite(*WALLIMG)
    else:
        back = solid(text_alpha(["BROOTAL KIDS"], 4450), (255, 255, 255))
        art.alpha_composite(back, ((W - back.width) // 2, 60))
    ZW = 3400
    if os.environ.get("LOGO") not in ("ref", "line"):
        zs = ZW / z.width; zz = z.resize((ZW, round(z.height * zs)), Image.LANCZOS)
        art.alpha_composite(zz, ((W - zz.width) // 2, int(os.environ.get("ZTOP", 20 if FONT else 380))))
    LOGO = os.environ.get("LOGO", "stack")
    _FS = FONT; FONT = os.environ.get("LOGOFONT", FONT)   # bottom logo can use its own font
    if LOGO == "ref":                     # like the ref: two lines across the whole bottom. BROOTAL set tight; KIDS a bit
        ST = float(os.environ.get("STRETCH", 1.25))     # bigger with letter spacing; both widened only slightly (ST)
        KS = float(os.environ.get("KSCALE", 1.0))
        f600 = ImageFont.truetype(FONT, 600); b1 = f600.getbbox("BROOTAL")
        im = Image.new("L", (b1[2] - b1[0] + 40, b1[3] - b1[1] + 40), 0)
        ImageDraw.Draw(im).text((20 - b1[0], 20 - b1[1]), "BROOTAL", font=f600, fill=255); r1 = np.asarray(im, float) / 255
        r2 = tracked_alpha("KIDS", r1.shape[1] / KS, 600)
        r2 = np.asarray(Image.fromarray((r2 * 255).astype(np.uint8)).resize((r1.shape[1], round(r2.shape[0] * KS)), Image.LANCZOS), float) / 255
        ov = int(r1.shape[0] * float(os.environ.get("OVERLAP", .2)))
        fa = np.zeros((r1.shape[0] + r2.shape[0] - ov, r1.shape[1])); fa[:r1.shape[0]] = r1
        fa[r1.shape[0] - ov:] = np.maximum(fa[r1.shape[0] - ov:], r2)
        p1 = np.zeros_like(fa); p1[:r1.shape[0]] = r1; p2 = np.zeros_like(fa); p2[r1.shape[0] - ov:] = r2
        h = round(fa.shape[0] * (4300 / ST) / fa.shape[1])
        rs = lambda q, wh: np.asarray(Image.fromarray((q * 255).astype(np.uint8)).resize(wh, Image.LANCZOS), float) / 255
        fa = rs(fa, (4300, h)); PARTS = [("BROOTAL", rs(p1, (4300, h))), ("KIDS", rs(p2, (4300, h)))]
    elif LOGO == "line":                  # one long line across the bottom
        if os.environ.get("LOGOIMG"):     # the brand's own lettering image (alpha or dark-on-light)
            li = Image.open(os.environ["LOGOIMG"]).convert("RGBA"); la = np.asarray(li, float)
            al = la[..., 3] / 255 if la[..., 3].min() < 250 else 1 - la[..., :3].mean(2) / 255
            ys, xs = np.nonzero(al > .1); al = al[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            fa = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).resize((4300, round(al.shape[0] * 4300 / al.shape[1])), Image.LANCZOS), float) / 255
        else:
            _F = FONT; FONT = os.environ.get("LOGOFONT", FONT)
            fa = text_alpha(["BROOTAL KIDS"], 4300); FONT = _F
        MH = int(os.environ.get("LOGOMAXH", 0))
        if MH and fa.shape[0] > MH:        # taller fonts: shrink evenly so the logo fits the same box (no squish)
            fa = np.asarray(Image.fromarray((fa * 255).astype(np.uint8)).resize((round(fa.shape[1] * MH / fa.shape[0]), MH), Image.LANCZOS), float) / 255
        print("logo", fa.shape)
    elif LOGO in ("full", "lock"):        # two lines, both the same width (lock: KIDS taller, tucked up into BROOTAL)
        w = 3100 if LOGO == "full" else 2800
        r1 = text_alpha(["BROOTAL"], w); r2 = text_alpha(["KIDS"], w)
        if LOGO == "lock": r2 = np.asarray(Image.fromarray((r2 * 255).astype(np.uint8)).resize((w, int(r2.shape[0] * .8)), Image.LANCZOS), float) / 255
        else: r2 = np.asarray(Image.fromarray((r2 * 255).astype(np.uint8)).resize((w, r1.shape[0])), float) / 255
        ov = int(r1.shape[0] * (.22 if LOGO == "full" else .38))
        fa = np.zeros((r1.shape[0] + r2.shape[0] - ov, w)); fa[:r1.shape[0]] = r1
        fa[r1.shape[0] - ov:] = np.maximum(fa[r1.shape[0] - ov:], r2)
    else:
        fa = text_alpha(["BROOTAL", "KIDS"], 2700, -.22)
    FONT = _FS
    MH2 = int(os.environ.get("LOGOH", 0))
    if MH2 and fa.shape[0] > MH2:
        _rs = lambda q: np.asarray(Image.fromarray((q * 255).astype(np.uint8)).resize((round(fa.shape[1] * MH2 / fa.shape[0]), MH2), Image.LANCZOS), float) / 255
        if "PARTS" in globals(): PARTS = [(n, _rs(q)) for n, q in PARTS]
        fa = _rs(fa)
    front = ring_outline(fa, 14)
    fy = H - front.height - 40
    if os.environ.get("LOGOMAXH"):      # keep the logo centered in the same box as the approved version
        bh = int(os.environ["LOGOMAXH"]) + (front.height - fa.shape[0]); fy = H - 40 - bh + (bh - front.height) // 2
    if os.environ.get("ZFRONT"):          # zombie stays full size and goes IN FRONT of the logo
        zs = ZW / z.width; zz = z.resize((ZW, round(z.height * zs)), Image.LANCZOS)
        art.alpha_composite(front, ((W - front.width) // 2, fy))
        art.alpha_composite(zz, ((W - zz.width) // 2, max(300, fy + int(front.height * .55) - zz.height)))
        front = None
    elif os.environ.get("LOGO") in ("ref", "line"):   # fit the zombie between the top and the logo: skull + bones stay uncovered
        top = int(os.environ.get("ZTOP", 20)); SK = .93               # skull bottom sits ~93% down the zombie art
        zh = (fy + int(front.height * .12) - top) / SK     # let only the slime puddle tuck under the logo's spikes
        if os.environ.get("ZH"): zh = float(os.environ["ZH"])   # lock the zombie size (so only the logo changes)
        print("zombie height", round(zh))
        zw = round(z.width * zh / z.height); zz = z.resize((zw, round(zh)), Image.LANCZOS)
        if os.environ.get("CENTERWALL") and os.environ.get("WALL") and not os.environ.get("HUG"):
            # slide the whole wall so it's centered on the zombie's body (equal white showing each side)
            zal = np.asarray(zz)[..., 3] > 128; zx = (W - zw) // 2
            L = []; R = []
            for y in range(0, zal.shape[0], 20):
                xs = np.nonzero(zal[y])[0]
                if len(xs): L.append(xs.min()); R.append(xs.max())
            cx = zx + (np.median(L) + np.median(R)) / 2 + int(os.environ.get("WALLDX", 0))
            wimg, wpos = WALLIMG; art.alpha_composite(wimg, (int(cx - wimg.width / 2), wpos[1]))
            print("zombie body center", cx, "canvas center", W / 2)
        if os.environ.get("EVEN") and os.environ.get("WALL") and not os.environ.get("HUG"):
            # same amount of white showing past the zombie on the left and the right, row by row
            M = int(os.environ["EVEN"]); zx = (W - zw) // 2
            za = np.zeros((H, W)); za[top:top + zz.height, zx:zx + zw] = np.asarray(zz)[..., 3] > 128
            rows = np.nonzero(za.any(1))[0]
            zl = np.full(H, np.nan); zr = np.full(H, np.nan)
            for y in rows:
                xs = np.nonzero(za[y])[0]; zl[y] = xs.min(); zr[y] = xs.max()
            idx = np.arange(H); ok = ~np.isnan(zl)
            zl = np.interp(idx, idx[ok], zl[ok]); zr = np.interp(idx, idx[ok], zr[ok])
            zl = ndi.minimum_filter1d(zl, 500); zr = ndi.maximum_filter1d(zr, 500)          # ignore gaps between drips
            zl = ndi.uniform_filter1d(zl, 300); zr = ndi.uniform_filter1d(zr, 300)          # smooth the edge
            X = np.arange(W)[None, :]
            keep = np.clip(np.minimum(X - (zl[:, None] - M), (zr[:, None] + M) - X) / 25 + .5, 0, 1)
            wimg, wpos = WALLIMG; wl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); wl.alpha_composite(wimg, wpos)
            wa2 = np.asarray(wl).astype(float); wa2[..., 3] *= keep
            art.alpha_composite(Image.fromarray(wa2.astype(np.uint8), "RGBA"))
        if os.environ.get("HUG") and os.environ.get("WALL"):   # white lettering only in a band hugging the zombie
            R = int(os.environ.get("HUG"))
            zm = np.zeros((H, W)); zx = (W - zw) // 2
            zm[top:top + zz.height, zx:zx + zw] = np.asarray(zz)[..., 3] / 255 > .5
            small = zm[::8, ::8]; yy, xx = np.mgrid[-R // 8:R // 8 + 1, -R // 8:R // 8 + 1]
            band = ndi.binary_dilation(small > 0, structure=(xx ** 2 + yy ** 2) <= (R // 8) ** 2)
            band = np.asarray(Image.fromarray((band * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(6)), float) / 255
            band = np.clip((band - .4) / .2, 0, 1)
            wimg, wpos = WALLIMG; wl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); wl.alpha_composite(wimg, wpos)
            wa2 = np.asarray(wl).astype(float); wa2[..., 3] *= band
            art.alpha_composite(Image.fromarray(wa2.astype(np.uint8), "RGBA"))
        art.alpha_composite(zz, ((W - zw) // 2 + int(os.environ.get("ZDX", 0)), top))
    if front is not None: art.alpha_composite(front, ((W - front.width) // 2, fy))
    LD = os.environ.get("LAYERDIR")
    if LD:                                   # full-canvas layer PNGs for a PSD
        os.makedirs(LD, exist_ok=True)
        def lay(name, img, pos):
            L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); L.alpha_composite(img, pos); L.save(f"{LD}/{name}.png")
        wimg, wpos = WALLIMG; lay("1 white lettering", wimg, wpos)
        lay("2 zombie", zz, ((W - zw) // 2 + int(os.environ.get("ZDX", 0)), top))
        for i, (n, q) in enumerate(globals().get("PARTS", [("BROOTAL KIDS", fa)])):
            lay(f"{3 + i} {n}", ring_outline(q, 14), ((W - front.width) // 2, fy))
        lay("9 BROOTAL KIDS merged", front, ((W - front.width) // 2, fy))
    tag = os.path.splitext(os.path.basename(FONT))[0].split("-")[0].lower() + ("-wall" if os.environ.get("WALL") else "") + ("-" + os.environ["LOGO"] if os.environ.get("LOGO") else "") + ("-zfront" if os.environ.get("ZFRONT") else "") + ("-hug" if os.environ.get("HUG") else "") + ("-short" if os.environ.get("WALLW") else "")
    OUTP, PREV = f"{P}/zombie-metal-{tag}-print.png", f"{P}/zombie-metal-{tag}-preview.png"
else:
    OUTP, PREV = f"{P}/zombie-metal-print.png", f"{P}/zombie-metal-preview.png"
if not FONT:
    back = solid(crisp(metal, 4400), (255, 255, 255))              # big white logo behind
    art.alpha_composite(back, ((W - back.width) // 2, 180))
    zs = 3500 / z.width; zz = z.resize((3500, round(z.height * zs)), Image.LANCZOS)
    art.alpha_composite(zz, ((W - zz.width) // 2, 650))
    front = outlined(4100, 26)                                      # white-outlined logo across the bottom
    art.alpha_composite(front, ((W - front.width) // 2, H - front.height - 60))
art = art.crop(art.getbbox())
out = Image.new("RGBA", (W, H), (0, 0, 0, 0)); out.alpha_composite(art, ((W - art.width) // 2, (H - art.height) // 2))
out.save(OUTP, dpi=(300, 300))

tee = Image.open(f"{P}/zombie/black-blank.png").convert("RGBA"); tw, th = tee.size
dw = int(tw * .5); d = out.resize((dw, int(dw * 1.2)), Image.LANCZOS)
tee.alpha_composite(d, (int(tw * .5 - dw / 2) + 8, int(th * .19)))
bg = Image.new("RGBA", (1200, 1300), (235, 235, 238, 255)); t = tee.copy(); t.thumbnail((1100, 1200))
bg.alpha_composite(t, ((1200 - t.width) // 2, (1300 - t.height) // 2)); bg.convert("RGB").save(PREV)
print("wrote", OUTP, out.size)
