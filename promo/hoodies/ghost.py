"""Removes the model from a hoodie product photo (ghost mannequin look).
Cuts out just the hoodie, cleans the edge, and fills the neck/hood opening with the
black hood lining so it doesn't look hollow. Output is a transparent PNG.
Needs: pip install "rembg[cpu]" opencv-python-headless
Usage: python3 promo/hoodies/ghost.py in.jpg out.png
"""
import sys
import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGB")
W, H = im.size
seg = remove(im, session=new_session("u2net_cloth_seg"), only_mask=True)
m = np.array(seg.convert("L"))[:H] > 110  # first band = upper-body clothes

# biggest blob only, tidy edge
n, lab, stats, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
m = lab == (1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]))
k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, k)
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, k)
# fill holes inside the hoodie (zipper pulls, drawstring tips)
ff = m.copy() * 255
pad = np.zeros((H + 2, W + 2), np.uint8)
cv2.floodFill(ff, pad, (0, 0), 128)
m = ((ff != 128)).astype(np.uint8)

# black hem: the clothes model can drop part of it when it touches black pants.
# find the hem band from the part it did keep, then add the dark pixels in that band back
lum = np.array(im.convert("L")).astype(int)
ys, xs = np.nonzero(m)
y0, y1 = ys.min(), ys.max()
rows = [y for y in range(y0 + int((y1 - y0) * .7), y1 + 1)
        if m[y].sum() > 40 and ((lum[y] < 75) & (m[y] == 1)).sum() > 0.25 * m[y].sum()]
if len(rows) > 5:
    ht, hb = int(np.percentile(rows, 5)), int(np.percentile(rows, 95))
    ref = np.nonzero(m[max(y0, ht - 15)])[0]
    for y in range(ht, hb + 1):
        band = np.zeros(W, bool); band[ref.min():ref.max() + 1] = True
        m[y] = (m[y] == 1) | (band & (lum[y] < 75))

# skin / hair the clothes model kept (hands at the cuffs, edge of the neck): r > g > b, warm, not too dark
rgb0 = np.array(im).astype(int)
r, g, b = rgb0[..., 0], rgb0[..., 1], rgb0[..., 2]
skin = (r > 90) & (r > g + 12) & (g > b + 4) & (r - g < 90) & (g > 50)
skin = cv2.morphologyEx(skin.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
skin = cv2.dilate(skin, np.ones((5, 5), np.uint8))
m = (m & (1 - skin)).astype(np.uint8)
n, lab, stats, _ = cv2.connectedComponentsWithStats(m)
m = (lab == (1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)

# neck / hood opening: inside the convex hull of the top quarter, where the hoodie isn't
ys, xs = np.nonzero(m)
top, bot = ys.min(), ys.max()
cut = top + int((bot - top) * 0.28)
pts = np.column_stack([xs[ys < cut], ys[ys < cut]]).astype(np.int32)
hull = np.zeros_like(m)
cv2.fillConvexPoly(hull, cv2.convexHull(pts), 1)
hull[cut:] = 0
neck = (hull == 1) & (m == 0)

rgb = np.array(im).astype(np.float32)
lining = np.zeros_like(rgb)
yy = np.mgrid[0:H, 0:W][0].astype(np.float32)
shade = 18 + 22 * np.clip((yy - top) / max(1, cut - top), 0, 1)  # darker deeper in the hood
lining[...] = shade[..., None]
rgb = np.where(neck[..., None], lining, rgb)
# soft shadow where the lining meets the fabric
alpha = ((m == 1) | neck).astype(np.uint8) * 255
# pull the edge in a little so no white studio background halo is left
alpha = cv2.GaussianBlur(cv2.erode(alpha, np.ones((5, 5), np.uint8), iterations=2), (5, 5), 0)
# defringe: edge pixels take the colour from a few px further inside
inner = cv2.erode(alpha, np.ones((9, 9), np.uint8))
fill = cv2.inpaint(rgb.clip(0, 255).astype(np.uint8), ((inner < 200) & (alpha > 0)).astype(np.uint8), 3, cv2.INPAINT_TELEA).astype(np.float32)
edge = ((alpha > 0) & (inner < 200))[..., None]
rgb = np.where(edge, fill, rgb)
# keep only the hoodie itself (drop leftover specks)
n, lab, stats, _ = cv2.connectedComponentsWithStats((alpha > 20).astype(np.uint8))
alpha[lab != (1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]))] = 0
out = np.dstack([rgb.clip(0, 255).astype(np.uint8), alpha])
o = Image.fromarray(out, "RGBA")
o.crop(o.getbbox()).save(dst)
print("saved", dst)
