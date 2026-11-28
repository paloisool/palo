"""Prints the Brootal Goblin design onto the purple shirt photos.
Run from the repo root: python3 promo/mockups.py
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import os
DESIGN = os.environ.get("DESIGN", "logo/source/brootal-goblin-no-text.png")
SUFFIX = os.environ.get("SUFFIX", "")


def cut_white(im):
    """Make the white studio background transparent (flood fill from the corners)."""
    im = im.convert("RGBA")
    mask = Image.new("L", im.size, 0)
    work = im.convert("RGB").copy()
    for corner in [(0, 0), (im.width - 1, 0), (0, im.height - 1), (im.width - 1, im.height - 1)]:
        ImageDraw.floodfill(work, corner, (255, 0, 255), thresh=40)
    a = np.array(work)
    bg = (a[:, :, 0] == 255) & (a[:, :, 1] == 0) & (a[:, :, 2] == 255)
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    mask = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(0.8))
    im.putalpha(mask)
    return im


def print_on(shirt, box, design_path=None):
    """Paste the design into box=(x, y, width) and shade it with the shirt's folds."""
    x, y, w = box
    design = Image.open(DESIGN).convert("RGBA")
    h = round(w * design.height / design.width)
    design = design.resize((w, h), Image.LANCZOS)
    region = np.array(shirt.crop((x, y, x + w, y + h)).convert("L"), dtype=np.float32)
    shade = region / max(np.median(region), 1)          # folds darker, highlights brighter
    shade = np.clip(shade, 0.55, 1.25)[:, :, None]
    d = np.array(design, dtype=np.float32)
    d[:, :, :3] = np.clip(d[:, :, :3] * shade, 0, 255)
    d[:, :, 3] *= 0.96                                    # a hint of fabric showing through
    printed = Image.fromarray(d.astype(np.uint8), "RGBA")
    out = shirt.copy()
    layer = Image.new("RGBA", shirt.size, (0, 0, 0, 0))
    layer.paste(printed, (x, y))
    # keep the print on the shirt only
    layer.putalpha(Image.fromarray(np.minimum(np.array(layer.getchannel("A")), np.array(shirt.getchannel("A")))))
    out.alpha_composite(layer)
    return out


fitted = Image.open("promo/source/tee-fitted-purple.png").convert("RGBA")
unisex = cut_white(Image.open("promo/source/tee-unisex-purple.png"))
# oversized "covers the whole front" print
print_on(fitted, (225, 150, 448)).save(f"promo/brootal-goblin-fitted{SUFFIX}.png")
print_on(unisex, (210, 100, 480)).save(f"promo/brootal-goblin-unisex{SUFFIX}.png")
print("mockups saved")
