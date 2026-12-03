"""Cuts the wolf art off its black background, keeping the black outline around the edge.
Run from the repo root: python3 promo/wolf/cutout.py
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

im = Image.open("promo/wolf/source/brootal-wolf-original.jpg").convert("RGB")
a = np.array(im).astype(int)
colored = (a.max(axis=2) > 60)                      # anything that isn't the black background
m = Image.fromarray((colored * 255).astype(np.uint8))
m = m.filter(ImageFilter.MaxFilter(27))             # grow to include the outer black outline
# fill enclosed black areas (mouth, skull eyes, outlines) by flooding the outside only
rgb = m.convert("RGB")
ImageDraw.floodfill(rgb, (0, 0), (255, 0, 0), thresh=10)
outside = (np.array(rgb)[..., 0] == 255) & (np.array(rgb)[..., 1] == 0)
alpha = Image.fromarray(np.where(outside, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.5))
out = im.convert("RGBA"); out.putalpha(alpha)
out = out.crop(out.getbbox())
out.save("promo/wolf/brootal-wolf-art.png")
print(out.size)
