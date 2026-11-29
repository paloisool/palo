"""Puts the Brootal Goblin print on the shirt in a selfie (replaces the old print).
Run from the repo root: python3 promo/selfie-mockup.py
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S = "promo/source/private/selfie-upright.jpg"
im = Image.open(S).convert("RGB")
W, H = im.size
a = np.array(im).astype(np.float32)

# 1. cover the old print with shirt black
poly = [(585, 1460), (610, 1330), (740, 1255), (900, 1170), (1120, 1080), (1280, 1015), (1330, 1000), (1365, 1060),
        (1385, 1260), (1410, 1450), (1425, 1700), (1440, 2000), (580, 2000), (575, 1700)]
m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).polygon(poly, fill=255)
m = m.filter(ImageFilter.GaussianBlur(22))
mask = np.array(m, dtype=np.float32)[..., None] / 255
rng = np.random.default_rng(3)
yy, xx = np.mgrid[0:H, 0:W]
# shirt lighting: fill the print area from the surrounding dark fabric (normalized blur)
lum = a.mean(axis=2)
fabric = ((lum < 95) & (np.array(m) < 2)).astype(np.float32)
def nblur(arr, r):
    # cheap big blur: shrink, then smooth back up
    im_ = Image.fromarray(arr.astype(np.float32), mode="F")
    small = im_.resize((max(1, W // r), max(1, H // r)), Image.BOX)
    return np.array(small.resize((W, H), Image.BICUBIC), dtype=np.float32)
light_rgb = np.zeros_like(a)
den = nblur(fabric * 255, 60) + 1e-3
for c in range(3):
    light_rgb[..., c] = nblur(a[..., c] * fabric * 255, 60) / den
light_rgb = np.where(den[..., None] > 8, light_rgb, 38)
shade = (1 + 0.10 * np.sin(xx / 150 + yy / 230) * np.cos(yy / 180))[..., None]
noise = rng.normal(0, 5.5, (H, W, 1))
fill = np.clip(light_rgb * shade + noise, 0, 255)
a = a * (1 - mask) + fill * mask

# 2. goblin print, tilted to follow the shirt
g = Image.open("logo/source/brootal-goblin-no-text.png").convert("RGBA")
gw = 700; g = g.resize((gw, round(g.height * gw / g.width)), Image.LANCZOS)
g = g.rotate(14, resample=Image.BICUBIC, expand=True)
g = g.filter(ImageFilter.GaussianBlur(0.9))
layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
layer.paste(g, (610, 1020), g)
L = np.array(layer, dtype=np.float32)
la = L[..., 3:4] / 255 * np.clip(mask * 1.6, 0, 1)                         # keep it on the shirt
light = (0.86 + 0.14 * (1 - yy / H))[..., None] * shade * 0.95
rgb = np.clip(L[..., :3] * light, 0, 255)
a = a * (1 - la * 0.97) + rgb * la * 0.97
out = Image.fromarray(a.astype(np.uint8))
out.save("promo/source/private/selfie-brootal-goblin.jpg", quality=93)
print("saved")
