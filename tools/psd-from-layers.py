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
psd.append(PixelLayer.frompil(Image.new("RGBA", (W, H), rgb + (255,)), psd, "background color", 0, 0))
import numpy as np
def add(im, name):
    box = im.getbbox()
    if box: psd.append(PixelLayer.frompil(im.crop(box), psd, name[:60], box[1], box[0]))
for L in meta["layers"]:
    im = Image.open(f"{d}/{L['file']}").convert("RGBA")
    if "plain" in L:   # split into a glow layer (picture knocked out) under the plain picture
        pl = Image.open(f"{d}/{L['plain']}").convert("RGBA")
        g = np.asarray(im).astype(float); pa = np.asarray(pl)[..., 3:4] / 255.0
        g[..., 3:4] *= (1 - pa)
        add(Image.fromarray(g.clip(0, 255).astype(np.uint8), "RGBA"), L["name"] + " glow")
        add(pl, L["name"])
    else:
        add(im, L["name"])
psd.save(out)
print("wrote", out, len(psd), "layers")
