"""Removes the model from hoodie product photos (ghost mannequin look).
Cuts out just the hoodie, cleans the edge, rebuilds the black hem and fills the neck/hood
opening with the black hood lining. Outputs transparent PNGs.

The color variants of a mockup are the same photo recolored, so pass all of them at once:
each one gets its own cutout, then a pixel is kept only if most of the colors agree.
That throws away the mistakes any single color makes (red next to skin, black hem next to black pants).

Needs: pip install "rembg[cpu]" opencv-python-headless
Usage: python3 promo/hoodies/ghost.py out_dir in1.jpg [in2.jpg ...]   (writes out_dir/<name>.png)
"""
import os
import sys
import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove

SESSION = new_session("u2net_cloth_seg")


def biggest(mk):
    n, lab, stats, _ = cv2.connectedComponentsWithStats(mk.astype(np.uint8))
    if n < 2:
        return mk.astype(np.uint8)
    return (lab == (1 + np.argmax(stats[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)


def fill_holes(mk):
    H, W = mk.shape
    ff = mk.astype(np.uint8) * 255
    cv2.floodFill(ff, np.zeros((H + 2, W + 2), np.uint8), (0, 0), 128)
    return (ff != 128).astype(np.uint8)


def cut(im):
    """one photo -> (hoodie mask, hem mask)"""
    W, H = im.size
    seg = np.array(remove(im, session=SESSION, only_mask=True).convert("L"))[:H] > 110
    seg = biggest(seg)
    # the fabric is one solid colour: same hue as the middle of the clothes cutout
    hsv = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2HSV).astype(int)
    hue, sat, val = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    core = (cv2.erode(seg, np.ones((25, 25), np.uint8)) == 1) & (sat > 60)
    h0 = int(np.median(hue[core])); s0 = np.median(sat[core])
    dh = np.minimum(abs(hue - h0), 180 - abs(hue - h0))
    fab = ((dh < 10) & (sat > 0.45 * s0) & (val > 40)).astype(np.uint8)
    fab = cv2.morphologyEx(fab, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    m = fill_holes(biggest(fab))  # print icons, zipper and drawstrings sit inside the fabric
    # black hem: a dark band right under the body
    lum = np.array(im.convert("L")).astype(int)
    ys, _ = np.nonzero(m)
    y0, y1 = ys.min(), ys.max()
    rows = [y for y in range(y0 + int((y1 - y0) * .7), min(H, y1 + 60))
            if seg[y].sum() > 40 and ((lum[y] < 75) & (seg[y] == 1)).sum() > 0.25 * seg[y].sum()]
    hem_h = int(np.clip(np.percentile(rows, 95) - np.percentile(rows, 5), .035 * (y1 - y0), .07 * (y1 - y0))) if len(rows) > 5 else int(.05 * (y1 - y0))
    hem = np.zeros_like(m)
    for x in np.nonzero(m.any(0))[0]:
        yb = np.nonzero(m[:, x])[0].max()
        if yb < y0 + .6 * (y1 - y0) or yb + 8 >= H:
            continue
        if lum[yb + 3:yb + 8, x].mean() < 80:
            hem[yb:yb + hem_h, x] = 1
    return m, hem


def finish(im, m, hem):
    W, H = im.size
    m = m.astype(np.uint8)
    lum = np.array(im.convert("L")).astype(int)
    # neck / hood opening: inside the convex hull of the top part, where the hoodie isn't
    ys, xs = np.nonzero(m)
    top, bot = ys.min(), ys.max()
    c = top + int((bot - top) * 0.28)
    hull = np.zeros_like(m)
    cv2.fillConvexPoly(hull, cv2.convexHull(np.column_stack([xs[ys < c], ys[ys < c]]).astype(np.int32)), 1)
    hull[c:] = 0
    neck = (hull == 1) & (m == 0)
    rgb = np.array(im).astype(np.float32)
    yy = np.mgrid[0:H, 0:W][0].astype(np.float32)
    shade = 18 + 22 * np.clip((yy - top) / max(1, c - top), 0, 1)  # darker deeper in the hood
    rgb = np.where(neck[..., None], shade[..., None].repeat(3, 2), rgb)
    # hem: one clean charcoal so pants never show through
    dark = rgb[(hem == 1) & (lum < 75)]
    hem_col = np.median(dark, axis=0) if len(dark) > 50 else np.array([34., 34., 36.])
    rgb = np.where((hem == 1)[..., None], hem_col + (rgb - hem_col) * 0.25, rgb)
    alpha = ((m == 1) | neck).astype(np.uint8) * 255
    # pull the edge in a little so no white studio halo is left, then soften
    alpha = cv2.GaussianBlur(cv2.erode(alpha, np.ones((5, 5), np.uint8), iterations=2), (5, 5), 0)
    # defringe: edge pixels take the colour from a few px further inside
    inner = cv2.erode(alpha, np.ones((9, 9), np.uint8))
    edge = (alpha > 0) & (inner < 200)
    fill = cv2.inpaint(rgb.clip(0, 255).astype(np.uint8), edge.astype(np.uint8), 3, cv2.INPAINT_TELEA).astype(np.float32)
    rgb = np.where(edge[..., None], fill, rgb)
    alpha[biggest(alpha > 20) == 0] = 0
    return Image.fromarray(np.dstack([rgb.clip(0, 255).astype(np.uint8), alpha]), "RGBA")


def main():
    out_dir, srcs = sys.argv[1], sys.argv[2:]
    os.makedirs(out_dir, exist_ok=True)
    ims = [Image.open(s).convert("RGB") for s in srcs]
    cuts = [cut(im) for im in ims]
    need = len(ims) // 2 + 1  # majority: 3 of 4, 2 of 3
    m = biggest(sum(c[0] for c in cuts) >= need)
    hem = (sum(c[1] for c in cuts) >= need).astype(np.uint8)
    # even out the hem: same bottom line, no ragged columns
    hem = cv2.morphologyEx(hem, cv2.MORPH_CLOSE, np.ones((9, 25), np.uint8))
    hem = cv2.morphologyEx(hem, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    if hem.any():
        hem = biggest(hem)
    m = biggest(fill_holes(cv2.morphologyEx(m | hem, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))))
    outs = [(s, finish(im, m, hem & m)) for s, im in zip(srcs, ims)]
    bbox = outs[0][1].getbbox()
    for s, o in outs:  # same crop for every colour so they line up
        p = os.path.join(out_dir, os.path.splitext(os.path.basename(s))[0] + ".png")
        o.crop(bbox).save(p)
        print("saved", p)


if __name__ == "__main__":
    main()
