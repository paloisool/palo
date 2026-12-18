# Builds the layers for the brand-style ad (same look as the shop banner + logo):
# a grungy grey/black checker with ink splatter, and the neon lettering with its black box removed.
# Output goes to the private folder (the ad uses it next to the user's photo).
# run from repo root: python3 promo/brand-ad/layers.py
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = 'promo/source/private/gen'; os.makedirs(OUT, exist_ok=True)
W, H, T = 1080, 1920, 135
rng = np.random.default_rng(9)
bg = Image.new('RGB', (W, H), (232, 232, 232)); d = ImageDraw.Draw(bg)
for y in range(0, H, T):
    for x in range(0, W, T):
        if (x // T + y // T) % 2: d.rectangle([x, y, x + T, y + T], fill=(12, 12, 12))
spl = Image.new('L', (W, H), 0); sd = ImageDraw.Draw(spl)
for _ in range(2200):
    x, y = rng.uniform(0, W), rng.uniform(0, H); r = abs(rng.normal(0, 5)) + 1; sd.ellipse([x - r, y - r, x + r, y + r], fill=255)
for _ in range(40):
    cx, cy = rng.uniform(0, W), rng.uniform(0, H)
    for _ in range(45):
        a = rng.uniform(0, 6.28); dist = abs(rng.normal(0, 50)); r = abs(rng.normal(0, 10)) + 2
        sd.ellipse([cx + np.cos(a) * dist - r, cy + np.sin(a) * dist - r, cx + np.cos(a) * dist + r, cy + np.sin(a) * dist + r], fill=255)
B = np.array(bg, np.float32); m = np.array(spl.filter(ImageFilter.GaussianBlur(1)), np.float32)[..., None] / 255
light = B.mean(2, keepdims=True) > 128
B = np.where(light, B * (1 - m) + 12 * m, B * (1 - m) + 232 * m) * 0.5
# darker behind the top lettering and bottom text so they read
yy = np.mgrid[0:H, 0:W][0]
shade = 0.65 * np.exp(-((yy - 190) / 230) ** 2) + 0.7 * np.clip((yy - 1480) / 250, 0, 1)
B = B * (1 - np.clip(shade, 0, 0.8)[..., None])
Image.fromarray(B.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1)).save(f'{OUT}/bg-checker-1080x1920.png')

def clean_bg(im):
    # same as logo/v2/render.py: drop the flat black box, keep letters, outline and glow
    a = np.asarray(im).astype(int)
    col = (a[..., :3].max(2) > 60) & (a[..., 3] > 40)
    mk = Image.fromarray((col * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(3))
    lum = a[..., :3].max(2)
    keep = np.asarray(mk).astype(float) / 255
    far = np.asarray(Image.fromarray((col * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) == 0
    alpha = a[..., 3] * keep
    alpha = np.where(far & (lum < 140), np.minimum(alpha, lum * 1.6), alpha)
    out = im.copy(); out.putalpha(Image.fromarray(np.clip(alpha, 0, 255).astype(np.uint8)))
    return out.crop(out.getbbox())

for n in ('brootal-kids', 'stay-brootal'):
    clean_bg(Image.open(f'tags/{n}-neon-text.png').convert('RGBA')).save(f'{OUT}/{n}-clean.png')
print('layers ok')
