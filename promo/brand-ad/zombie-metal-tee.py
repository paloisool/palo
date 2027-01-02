# "Metal" take on the Brootal Skeleton Zombie tee: the zombie art from the original PSD (no red drip logo), over a
# big white black-metal BROOTAL KIDS logo, with the white-outlined black-metal logo across the bottom.
# Uses private art -> private output (transparent 4500 x 5400 print file + black-tee preview).
# run from repo root: python3 promo/brand-ad/zombie-metal-tee.py
import numpy as np
from PIL import Image, ImageFilter
from psd_tools import PSDImage
from scipy import ndimage as ndi

P = "promo/source/private"
psd = PSDImage.open(f"{P}/zombie-psd/Brootal kids zombie.psd")
L = list(psd)
ZOMBIE = [3, 4, 8, 9, 10, 11, 12, 13, 14, 15]          # splatter + zombie layers, bottom to top (skip bg, sketches, red logo)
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

W, H = 4500, 5400
art = Image.new("RGBA", (W, H), (0, 0, 0, 0))
back = solid(crisp(metal, 4400), (255, 255, 255))              # big white logo behind
art.alpha_composite(back, ((W - back.width) // 2, 180))
zs = 3500 / z.width; zz = z.resize((3500, round(z.height * zs)), Image.LANCZOS)
art.alpha_composite(zz, ((W - zz.width) // 2, 650))
front = outlined(4100, 26)                                      # white-outlined logo across the bottom
art.alpha_composite(front, ((W - front.width) // 2, H - front.height - 60))
art = art.crop(art.getbbox())
out = Image.new("RGBA", (W, H), (0, 0, 0, 0)); out.alpha_composite(art, ((W - art.width) // 2, (H - art.height) // 2))
out.save(f"{P}/zombie-metal-print.png", dpi=(300, 300))

tee = Image.open(f"{P}/zombie/black-blank.png").convert("RGBA"); tw, th = tee.size
dw = int(tw * .5); d = out.resize((dw, int(dw * 1.2)), Image.LANCZOS)
tee.alpha_composite(d, (int(tw * .5 - dw / 2) + 8, int(th * .19)))
bg = Image.new("RGBA", (1200, 1300), (235, 235, 238, 255)); t = tee.copy(); t.thumbnail((1100, 1200))
bg.alpha_composite(t, ((1200 - t.width) // 2, (1300 - t.height) // 2)); bg.convert("RGB").save(f"{P}/zombie-metal-preview.png")
print("wrote", f"{P}/zombie-metal-print.png", out.size)
