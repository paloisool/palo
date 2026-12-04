"""Light blue tee mockup for the wolf print. Run from the repo root: python3 promo/wolf/mockup.py"""
import importlib.util
import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location("mk", "promo/mockups.py")
src = open("promo/mockups.py").read().split("fitted = Image.open")[0]   # reuse cut_white/print_on only
mk = {}
exec(src, mk)

def blue(shirt):
  a = np.array(shirt).astype(np.float32)
  lum = a[..., :3].mean(axis=2, keepdims=True)
  t = lum / np.median(lum[a[..., 3] > 0])                       # keep folds + shading
  b = np.clip(np.array([88, 186, 232], np.float32) * (0.25 + 0.75 * t), 0, 255)
  a[..., :3] = b
  return Image.fromarray(a.astype(np.uint8), "RGBA")

mk["DESIGN"] = "promo/wolf/brootal-wolf-lettered.png"
mk["print_on"](blue(Image.open("promo/source/tee-fitted-purple.png").convert("RGBA")), (235, 160, 430)).save("promo/wolf/brootal-wolf-fitted-blue.png")
mk["print_on"](blue(mk["cut_white"](Image.open("promo/source/tee-unisex-purple.png"))), (225, 100, 450)).save("promo/wolf/brootal-wolf-unisex-blue.png")
print("saved")
