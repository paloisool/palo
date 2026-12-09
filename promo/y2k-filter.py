"""Gives a photo a 2008 MySpace-camera look.
Usage: python3 promo/y2k-filter.py in.jpg out.jpg [soft|hard]
  soft: faded film, glow, pink-warm highlights, vignette
  hard: deep purple/magenta cast, high contrast, blown highlights, crunchy jpeg (old phone cam)
"""
import io
import sys
import numpy as np
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
mode = sys.argv[3] if len(sys.argv) > 3 else "soft"
from PIL import ImageOps
im = ImageOps.exif_transpose(Image.open(src)).convert("RGB").resize((1080, 1440), Image.LANCZOS)
x = np.array(im, dtype=np.float32) / 255
H, W = x.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)

def screen_glow(x, radius, amount):
    g = np.array(Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius)), dtype=np.float32) / 255
    return 1 - (1 - x) * (1 - g * amount)

if mode == "hard":
    # gradient-map the tones to the old-phone-cam palette, then mix some original color back in
    stops = np.array([0.0, 0.22, 0.50, 0.78, 1.0])
    cols = np.array([[12, 2, 40], [58, 22, 132], [196, 108, 168], [252, 186, 192], [255, 232, 230]]) / 255
    lum = (x * np.array([0.3, 0.55, 0.15])).sum(axis=2)
    lum = np.clip((lum - 0.04) / 0.9, 0, 1) ** 1.45
    mapped = np.stack([np.interp(lum, stops, cols[:, c]) for c in range(3)], axis=2)
    gray = x.mean(axis=2, keepdims=True)
    color = gray + (x - gray) * 1.3                           # keep the goblin's colors readable
    x = np.clip(mapped * 0.58 + color * (gray ** 0.4) * 0.42 / np.maximum(gray ** 0.4, 1e-3) * gray ** 0.25, 0, 1)
    g2 = x.mean(axis=2, keepdims=True)
    x = np.clip((g2 + (x - g2) * 1.25) * np.array([1.05, 0.93, 1.0]), 0, 1)
    x = screen_glow(x, 18, 0.22)
    x = x * (1 - 0.35 * np.clip(r - 0.6, 0, 1) ** 1.2)[..., None]
    out = Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8))
    # crunch: shrink, sharpen, re-save at low jpeg quality, scale back up
    small = out.resize((540, 720), Image.BILINEAR).filter(ImageFilter.UnsharpMask(2, 120, 2))
    buf = io.BytesIO(); small.save(buf, "JPEG", quality=38); buf.seek(0)
    out = Image.open(buf).convert("RGB").resize((1080, 1440), Image.BICUBIC)
else:
    x = np.clip((x - 0.5) * 1.15 + 0.55, 0, 1)
    x = 0.92 * x + 0.04
    x = screen_glow(x, 14, 0.38)
    lum = x.mean(axis=2, keepdims=True)
    x = x + (lum * np.array([0.07, -0.02, 0.05]) + (1 - lum) * np.array([-0.03, 0.0, 0.04]))
    x = lum + (x - lum) * 1.12
    x = x * (1 - 0.62 * np.clip(r - 0.45, 0, 1) ** 1.3)[..., None]
    out = Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
out.save(dst, quality=92)
print("saved", dst)
