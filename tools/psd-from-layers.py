# Stack the PNGs written by promo/brand-ad/layers.js into a layered PSD (bottom = first layer).
# usage: python3 tools/psd-from-layers.py <layer dir> <out.psd>
import json, re, sys
from PIL import Image
from psd_tools import PSDImage
from psd_tools.api.layers import PixelLayer

d, out = sys.argv[1], sys.argv[2]
meta = json.load(open(f"{d}/layers.json"))
first = Image.open(f"{d}/{meta['layers'][0]['file']}")
W, H = first.size
psd = PSDImage.new("RGBA", (W, H))
rgb = tuple(int(v) for v in re.findall(r"\d+", meta["background"])[:3])
bgim = Image.open(f"{d}/{meta['bgFile']}").convert("RGBA") if meta.get("bgFile") else Image.new("RGBA", (W, H), rgb + (255,))
psd.append(PixelLayer.frompil(bgim, psd, "background", 0, 0))
import numpy as np
from psd_tools.constants import BlendMode
BM = {"overlay": BlendMode.OVERLAY, "multiply": BlendMode.MULTIPLY, "screen": BlendMode.SCREEN, "soft-light": BlendMode.SOFT_LIGHT}
def add(im, name, L=None):
    box = im.getbbox()
    if not box: return
    lay = PixelLayer.frompil(im.crop(box), psd, name[:60], box[1], box[0])
    if L and L.get("blend") in BM: lay.blend_mode = BM[L["blend"]]
    if L and L.get("opacity", 1) < 1: lay.opacity = round(255 * L["opacity"])
    psd.append(lay)
for L in meta["layers"]:
    im = Image.open(f"{d}/{L['file']}").convert("RGBA")
    if "plain" in L:   # split into a glow layer (picture knocked out) under the plain picture
        pl = Image.open(f"{d}/{L['plain']}").convert("RGBA")
        g = np.asarray(im).astype(float); pa = np.asarray(pl)[..., 3:4] / 255.0
        g[..., 3:4] *= (1 - pa)
        add(Image.fromarray(g.clip(0, 255).astype(np.uint8), "RGBA"), L["name"] + " glow")
        add(pl, L["name"])
    else:
        add(im, L["name"], L)
psd.save(out)
print("wrote", out, len(psd), "layers")
