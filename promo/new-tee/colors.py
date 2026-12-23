"""Try the new slime zombie tee on different shirt colors (unisex blank, recolored) and save a comparison sheet.
The design file is private (promo/source/private/new-tee/slime-zombie.png), so the outputs go there too.
Run from the repo root: python3 promo/new-tee/colors.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFont

src = open("promo/mockups.py").read().split("fitted = Image.open")[0]   # reuse cut_white/print_on only
mk = {}
exec(src, mk)
OUT = "promo/source/private/new-tee"
mk["DESIGN"] = f"{OUT}/slime-zombie.png"

# Gildan 5000-style colors: name -> RGB of the fabric
COLORS = {"black": (28, 28, 30), "charcoal": (70, 72, 76), "white": (238, 238, 236), "purple": (84, 52, 140),
          "light blue": (88, 186, 232), "heliconia pink": (226, 64, 140), "safety green": (196, 238, 60), "maroon": (96, 24, 36)}

def recolor(shirt, rgb):
  a = np.array(shirt).astype(np.float32)
  lum = a[..., :3].mean(axis=2, keepdims=True)
  t = lum / np.median(lum[a[..., 3] > 0])                       # keep folds + shading
  base = np.array(rgb, np.float32)
  if base.mean() < 60:                                          # dark shirts: add shading on top so folds still show
    c = base * (0.55 + 0.45 * t) + 18 * (t - 1)
  else:
    c = base * (0.25 + 0.75 * t)
  a[..., :3] = np.clip(c, 0, 255)
  return Image.fromarray(a.astype(np.uint8), "RGBA")

blank = mk["cut_white"](Image.open("promo/source/tee-unisex-purple.png"))
tiles = []
for name, rgb in COLORS.items():
  im = mk["print_on"](recolor(blank, rgb), (232, 100, 436))
  im.save(f"{OUT}/slime-zombie-{name.replace(' ', '-')}.png")
  tiles.append((name, im))

tw, th = 450, 518
sheet = Image.new("RGB", (tw * 4, (th + 50) * 2), (40, 40, 44))
dr = ImageDraw.Draw(sheet)
try:
  font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30)
except OSError:
  font = ImageFont.load_default()
for i, (name, im) in enumerate(tiles):
  t = im.copy(); t.thumbnail((tw, th))
  x, y = (i % 4) * tw, (i // 4) * (th + 50)
  sheet.paste(t, (x + (tw - t.width) // 2, y), t)
  dr.text((x + tw // 2, y + th + 8), name, fill="white", font=font, anchor="mt")
sheet.save(f"{OUT}/colors-sheet.jpg", quality=90)
print("saved", f"{OUT}/colors-sheet.jpg")
