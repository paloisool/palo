"""Turn the neon BROOTAL lettering into one-color (black) print art.

Letter fill -> black, the lime outline -> gap (bag shows through),
plus an outer black outline. Transparent background.
Usage: python3 packaging/onecolor_text.py in.png out.png [scale]
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
scale = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
im = Image.open(src).convert('RGB')
im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
a = np.asarray(im).astype(int)
R, G, B = a[..., 0], a[..., 1], a[..., 2]
green = (G > 140) & (R < 170) & (B < 140)
fill = (B > 140) & (G > 85) & ~green

def m2i(m):
    return Image.fromarray((m * 255).astype(np.uint8))

def clean(img, r):
    # smooth jaggies: blur + threshold
    return img.filter(ImageFilter.GaussianBlur(r)).point(lambda v: 255 if v > 127 else 0)

px = max(1, int(3 * scale))
fill_i = clean(m2i(fill), scale)
letters = clean(m2i(fill | green), scale)
# close tiny holes in the letter silhouette
letters = letters.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
gap_px = int(3 * scale)      # bag-colored gap around each letter
line_px = int(7 * scale)     # outer black outline thickness
def grow(img, r):
    out = img
    while r > 0:
        k = min(r, 10)
        out = out.filter(ImageFilter.MaxFilter(2 * k + 1))
        r -= k
    return out
gap = clean(grow(letters, gap_px), scale)
outer = clean(grow(letters, gap_px + line_px), scale)

f = np.asarray(fill_i) > 0
o = np.asarray(outer) > 0
g = np.asarray(gap) > 0
ink = f | (o & ~g)
alpha = Image.fromarray((ink * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))
res = Image.new('RGBA', im.size, (0, 0, 0, 0))
res.putalpha(alpha)
bbox = res.getbbox()
res.crop(bbox).save(out)
print(out, res.crop(bbox).size)
