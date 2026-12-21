"""Cut a red-on-white graphic out to a transparent PNG.
Only white that touches the border counts as background, so white highlights inside shapes stay.
usage: python3 promo/brand-ad/cut-white.py in.png out.png [x0 y0 x1 y1]   (optional crop box)"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

im = Image.open(sys.argv[1]).convert("RGB")
if len(sys.argv) == 7:
    im = im.crop(tuple(int(v) for v in sys.argv[3:7]))
a = np.asarray(im).astype(np.float32)
white = a.min(axis=2) > 225
lab, _ = ndimage.label(white)
edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
bg = np.isin(lab, edge[edge > 0])
band = ndimage.binary_dilation(bg, iterations=2) & ~bg
# soft edge: in the band, alpha = how far the pixel is from white
dist = (255 - a.min(axis=2)) / 255
alpha = np.where(bg, 0, np.where(band, np.clip(dist * 1.6, 0, 1), 1))
# unmix white from edge pixels so there is no white fringe on dark backgrounds
rgb = np.where(alpha[..., None] > 0, (a - 255 * (1 - alpha[..., None])) / np.maximum(alpha[..., None], 1e-3), 0)
out = np.dstack([np.clip(rgb, 0, 255), alpha * 255]).astype(np.uint8)
img = Image.fromarray(out, "RGBA")
img.crop(img.getbbox()).save(sys.argv[2])
print("wrote", sys.argv[2], img.getbbox())
