"""Gives a photo a 2008 MySpace-camera look: faded blacks, glow, pink-warm tint, vignette.
Usage: python3 promo/y2k-filter.py in.jpg out.jpg
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB").resize((1080, 1440), Image.LANCZOS)
x = np.array(im, dtype=np.float32) / 255

# overexposed, faded film
x = np.clip((x - 0.5) * 1.15 + 0.55, 0, 1)
x = 0.92 * x + 0.04
# soft bloom (screen-blend a blurred copy)
glow = np.array(Image.fromarray((x * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14)), dtype=np.float32) / 255
x = 1 - (1 - x) * (1 - glow * 0.38)
# pink-warm highlights, cool shadows
lum = x.mean(axis=2, keepdims=True)
x = x + (lum * np.array([0.07, -0.02, 0.05]) + (1 - lum) * np.array([-0.03, 0.0, 0.04]))
# a touch less saturation
x = lum + (x - lum) * 1.12
# vignette
H, W = x.shape[:2]
yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
x = x * (1 - 0.62 * np.clip(r - 0.45, 0, 1) ** 1.3)[..., None]
out = Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
out.save(dst, quality=90)
print("saved", dst)
