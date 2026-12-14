"""Old 2000s digital camera look: small sensor, cool flash, over-sharpened, jpeg crunch, color fringing, orange date stamp.
Usage: python3 promo/digicam.py in.jpg out.jpg ["12 14 '08"]
"""
import io
import sys
import numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageDraw, ImageFont

src, dst = sys.argv[1], sys.argv[2]
stamp = sys.argv[3] if len(sys.argv) > 3 else "12 14 '08"
im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
W = 1080; H = round(im.height * W / im.width)
small = im.resize((640, round(640 * im.height / im.width)), Image.BILINEAR)   # 2008 sensor res
x = np.array(small, np.float32) / 255
h, w = x.shape[:2]
yy, xx = np.mgrid[0:h, 0:w]
r = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2)
x = np.clip(x * np.clip(1.22 - 0.42 * r, 0.65, 1.22)[..., None], 0, 1)   # on-camera flash falloff
x = np.clip((x - 0.5) * 1.18 + 0.53, 0, 1)
x = x * np.array([0.96, 1.0, 1.08])                                       # cool auto white balance
x[..., 0] = np.roll(x[..., 0], 1, axis=1); x[..., 2] = np.roll(x[..., 2], -1, axis=1)   # color fringing
x = np.clip(x + np.random.default_rng(3).normal(0, 0.02, (h, w, 1)), 0, 1)              # sensor noise
img = Image.fromarray((x * 255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2, 160, 1))
buf = io.BytesIO(); img.save(buf, "JPEG", quality=55); buf.seek(0)
img = Image.open(buf).convert("RGB").resize((W, H), Image.BICUBIC)
d = ImageDraw.Draw(img)
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 46)
except OSError: font = ImageFont.load_default()
tw = d.textlength(stamp, font=font)
d.text((W - tw - 50, H - 90), stamp, font=font, fill=(255, 150, 40))
img.save(dst, quality=90)
print("saved", dst)
