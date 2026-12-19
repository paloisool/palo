"""Copies a hand-made hoodie cutout onto the other color variants of the same mockup photo.
The variants are the same photo recolored, so the cut lines up pixel for pixel.
Brown hair left inside the cut near the top (hood opening) is painted over with the black lining.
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
ys = np.nonzero(a > 0.5)[0]
top_rows = ys.min() + int((ys.max() - ys.min()) * 0.15)
# hair in the hood opening: warm brown (r > g > b), top of the hoodie only.
# Found on the reference photo only, then used for every colour (same photo), so red fabric is never mistaken for hair.
rs = ref[oy:oy + H, ox:ox + W]
rr, gg, bb = rs[..., 0], rs[..., 1], rs[..., 2]
hair = (rr > gg + 8) & (gg > bb) & (rr > 55) & (rr - bb > 25) & (rr < 235)
hair[top_rows:] = False
hair = cv2.dilate(hair.astype(np.uint8), np.ones((5, 5), np.uint8)) == 1
lining = (rs.max(2) < 60) & ~hair
lining[top_rows:] = False
for p in [ref_p] + others:
    src = np.array(Image.open(p).convert("RGB")).astype(np.float32)[oy:oy + H, ox:ox + W]
    if hair.any() and lining.sum() > 50:
        src[hair] = np.median(src[lining], axis=0)
    name = os.path.splitext(os.path.basename(p))[0]
    white = src * a[..., None] + 255 * (1 - a[..., None])
    Image.fromarray(white.clip(0, 255).astype(np.uint8)).save(f"{out_dir}/{name}-white.jpg", quality=95)
    # transparent version: pull the edge in 1px and un-mix the white studio background,
    # so there's no white outline when it's put on a dark background
    at = cv2.erode(a.astype(np.float32), np.ones((3, 3), np.uint8))
    edge = cv2.dilate((a > 0).astype(np.uint8), np.ones((9, 9), np.uint8)) & (cv2.erode((a > 0.99).astype(np.uint8), np.ones((9, 9), np.uint8)) == 0)
    lum_s = src.min(2)
    wf = np.clip((lum_s - 120) / 135, 0, 1) * edge  # how much white is mixed into edge pixels
    clean = np.where((wf > 0)[..., None], (src - 255 * wf[..., None] * 0.85) / (1 - wf[..., None] * 0.85), src)
    at = at * (1 - 0.6 * wf)
    rgba = Image.fromarray(np.dstack([clean.clip(0, 255).astype(np.uint8), (at * 255).astype(np.uint8)]), "RGBA")
    rgba.crop(rgba.getbbox()).save(f"{out_dir}/{name}.png")
    print("saved", name)
