"""Copies a hand-made hoodie cutout onto the other color variants of the same mockup photo.
The variants are the same photo recolored, so the cut lines up pixel for pixel.
Usage: python3 promo/hoodies/apply-cut.py cut_on_white.jpg matching_original.jpg out_dir other1.jpg [other2.jpg ...]
Finds where the cut sits in the original, takes everything that isn't white as the hoodie,
and writes <name>-white.jpg (same framing as the cut) and <name>.png (transparent) for each photo.
"""
import os
import sys
import cv2
import numpy as np
from PIL import Image

cut_p, ref_p, out_dir, *others = sys.argv[1:]
os.makedirs(out_dir, exist_ok=True)
u = np.array(Image.open(cut_p).convert("RGB")).astype(np.float32)
ref = np.array(Image.open(ref_p).convert("RGB")).astype(np.float32)
H, W = u.shape[:2]
# where does the cut sit inside the original (same scale, find the offset)
g = lambda a: cv2.cvtColor(a.astype(np.uint8), cv2.COLOR_RGB2GRAY)
r = cv2.matchTemplate(g(ref), g(u[H // 5:H * 4 // 5, W // 3:W * 2 // 3]), cv2.TM_CCOEFF_NORMED)
_, score, _, (lx, ly) = cv2.minMaxLoc(r)
ox, oy = lx - W // 3, ly - H // 5
print(f"match {score:.3f} offset {ox},{oy}")
# hoodie = not white; soft edge from how far from white the cut pixel is
a = np.clip((255 - u.min(2) - 4) / 22, 0, 1)
n, lab, stats, _ = cv2.connectedComponentsWithStats((a > 0.5).astype(np.uint8))
main = lab == (1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]))
main = cv2.dilate(main.astype(np.uint8), np.ones((5, 5), np.uint8)) == 1
a = a * main  # drop leftover specks (stray hair bits)
for p in [ref_p] + others:
    src = np.array(Image.open(p).convert("RGB")).astype(np.float32)[oy:oy + H, ox:ox + W]
    name = os.path.splitext(os.path.basename(p))[0]
    white = src * a[..., None] + 255 * (1 - a[..., None])
    Image.fromarray(white.clip(0, 255).astype(np.uint8)).save(f"{out_dir}/{name}-white.jpg", quality=95)
    rgba = Image.fromarray(np.dstack([src.clip(0, 255).astype(np.uint8), (a * 255).astype(np.uint8)]), "RGBA")
    rgba.crop(rgba.getbbox()).save(f"{out_dir}/{name}.png")
    print("saved", name)
