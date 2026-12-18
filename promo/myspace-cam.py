"""Makes a photo look like it came off a 2008 digital camera / MySpace upload:
low res, oversharpened, crunchy jpeg, flash hot spot, orange date stamp.
Run after promo/y2k-filter.py (soft) for the full look.
Usage: python3 promo/myspace-cam.py in.jpg out.jpg [--stamp "12 18 '08"]  (no date stamp unless --stamp is given)
"""
import io
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

src, dst = sys.argv[1], sys.argv[2]
stamp = sys.argv[4] if len(sys.argv) > 4 and sys.argv[3] == "--stamp" else None
im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
W, H = im.size

# flash hot spot in the middle, falloff to the edges
x = np.asarray(im, dtype=np.float32) / 255
yy, xx = np.mgrid[0:H, 0:W]
r = np.sqrt(((xx - W * .5) / W) ** 2 + ((yy - H * .45) / H) ** 2)
x = x * (1.10 - 0.45 * np.clip(r, 0, 1)[..., None]) + 0.05 * np.exp(-(r / .18) ** 2)[..., None]
im = Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8))

# 640px camera, oversharpened, then blown back up
s = 640 / max(W, H)
small = im.resize((round(W * s), round(H * s)), Image.BILINEAR)
small = small.filter(ImageFilter.UnsharpMask(radius=1.2, percent=160, threshold=2))
for q in (45, 38):
    b = io.BytesIO(); small.save(b, "JPEG", quality=q); small = Image.open(io.BytesIO(b.getvalue())).convert("RGB")
im = small.resize((W, H), Image.BILINEAR)

# optional orange date stamp, bottom right
if stamp:
    d = ImageDraw.Draw(im)
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", int(W * .045))
    tw = d.textlength(stamp, font=font)
    pos = (W - tw - W * .05, H - W * .1)
    glow = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(glow).text(pos, stamp, font=font, fill=(255, 120, 20, 200))
    im = Image.alpha_composite(im.convert("RGBA"), glow.filter(ImageFilter.GaussianBlur(4)))
    ImageDraw.Draw(im).text(pos, stamp, font=font, fill=(255, 150, 40, 255))
b = io.BytesIO(); im.convert("RGB").save(b, "JPEG", quality=55)
Image.open(io.BytesIO(b.getvalue())).save(dst, quality=92)
print("saved", dst)
