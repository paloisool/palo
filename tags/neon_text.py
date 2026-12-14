"""Neon scene-style lettering: cyan -> hot pink fill, white shine, black + lime outlines, pink glow.
Usage: python3 tags/neon_text.py in.png out.png   (input: black lettering on transparent)
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

im = Image.open(sys.argv[1]).convert("RGBA"); im = im.crop(im.getbbox())
S = 4; im = im.resize((im.width * S, im.height * S), Image.LANCZOS)
W, H = im.size; pad = 120
A = np.zeros((H + 2 * pad, W + 2 * pad), np.float32); A[pad:pad + H, pad:pad + W] = np.array(im)[..., 3] / 255
H2, W2 = A.shape; m = Image.fromarray((A * 255).astype(np.uint8))
grow = lambda r: np.array(m.filter(ImageFilter.MaxFilter(r)).filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255
lime = grow(17); black = grow(41)
glow = np.array(Image.fromarray((black * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(30)), np.float32) / 255

# vertical gradient over the letter band only
ys = np.nonzero(A.max(1) > 0)[0]; t = np.clip((np.arange(H2) - ys[0]) / (ys[-1] - ys[0]), 0, 1)
stops = np.array([0, .45, 1]); cols = np.array([[40, 245, 255], [90, 200, 255], [255, 45, 200]], np.float32)
row = np.stack([np.interp(t, stops, cols[:, c]) for c in range(3)], -1)
fill = row[:, None, :] * np.ones((1, W2, 1))
shine = np.exp(-((t - 0.22) / 0.06) ** 2)[:, None, None] * 0.6
fill = fill * (1 - shine) + 255 * shine

rgb = np.zeros((H2, W2, 3), np.float32); al = np.zeros((H2, W2), np.float32)
def over(c, a):
    global rgb, al
    a2 = a[..., None]; rgb = c * a2 + rgb * (1 - a2); al = a + al * (1 - a)
over(np.array([255, 40, 200.]) * np.ones((H2, W2, 1)), np.clip(glow * 1.3, 0, 1))
over(np.zeros((H2, W2, 3)), black)
over(np.array([57, 255, 20.]) * np.ones((H2, W2, 1)), lime)
over(np.zeros((H2, W2, 3)), grow(5) * .9)
over(fill, A)
o = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(al * 255, 0, 255)]).astype(np.uint8), "RGBA")
o.crop(o.getbbox()).save(sys.argv[2], dpi=(300, 300))
print("saved", sys.argv[2], o.size)
