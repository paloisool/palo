"""Recolor the title lettering from emerald to the slime's lime, with a top-to-bottom gradient and its own shading kept.
Run from the repo root: python3 promo/new-tee/recolor-title.py  (files are private)"""
import numpy as np
from PIL import Image
D = "promo/source/private/new-tee"
TOP, BOT = np.array([200, 255, 60.]), np.array([70, 230, 20.])     # lime like the drip -> neon green like the zombie
for n in ["title-brootal-skeleton", "title-zombie", "title-new-tee-out"]:
    a = np.array(Image.open(f"{D}/{n}.png").convert("RGBA")).astype(np.float32)
    lum = a[..., :3].mean(axis=2, keepdims=True)
    t = lum / np.median(lum[a[..., 3] > 128])                       # keep highlights + shadows of the original
    y = np.linspace(0, 1, a.shape[0])[:, None, None]
    base = TOP * (1 - y) + BOT * y
    a[..., :3] = np.clip(base * t, 0, 255)
    Image.fromarray(a.astype(np.uint8), "RGBA").save(f"{D}/{n}-lime.png")
print("saved")
