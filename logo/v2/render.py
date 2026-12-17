"""New Brootal Kids logo options (no goblin). 1080x1080 PNGs + a comparison sheet.
Usage: python3 logo/v2/render.py
"""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops

R = 'logo/v2/'
S = 1080
PINK, CYAN, LIME, PURPLE = (255, 47, 160), (40, 245, 255), (57, 255, 20), (157, 0, 255)

def clean_bg(im):
    # drop the flat black background box, keep letters, their black outline and glow
    a = np.asarray(im).astype(int)
    col = (a[..., :3].max(2) > 60) & (a[..., 3] > 40)
    m = Image.fromarray((col * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(3))
    lum = a[..., :3].max(2)
    keep = np.maximum(np.asarray(m).astype(float) / 255, 0)
    # outside the letters, alpha follows glow brightness so the glow fades into transparency
    far = np.asarray(Image.fromarray((col * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) == 0
    alpha = a[..., 3] * keep
    alpha = np.where(far & (lum < 140), np.minimum(alpha, lum * 1.6), alpha)
    out = im.copy(); out.putalpha(Image.fromarray(np.clip(alpha, 0, 255).astype(np.uint8)))
    return out

word = clean_bg(Image.open('tags/brootal-kids-neon-text.png').convert('RGBA'))
stay = clean_bg(Image.open('tags/stay-brootal-neon-text.png').convert('RGBA'))

def soft_crop(im, x0, x1, fade=26):
    c = im.crop((x0, 0, x1, im.height))
    a = np.asarray(c.getchannel('A')).astype(float)
    ramp = np.ones(c.width)
    if x0 > 0:
        ramp[:fade] = np.linspace(0, 1, fade)
    if x1 < im.width:
        ramp[-fade:] = np.minimum(ramp[-fade:], np.linspace(1, 0, fade))
    c.putalpha(Image.fromarray((a * ramp[None, :]).astype(np.uint8)))
    return c.crop(c.getbbox())

BROOTAL = soft_crop(word, 0, 1222)
KIDS = soft_crop(word, 1208, word.width)

def fit(im, w=None, h=None):
    r = (w / im.width) if w else (h / im.height)
    return im.resize((int(im.width * r), int(im.height * r)), Image.LANCZOS)

def stacked(width):
    b = fit(BROOTAL, w=width)
    k = fit(KIDS, h=b.height)
    gap = -int(b.height * 0.30)
    out = Image.new('RGBA', (width, b.height + k.height + gap), (0, 0, 0, 0))
    out.alpha_composite(k, ((width - k.width) // 2, b.height + gap))
    out.alpha_composite(b, (0, 0))
    return out

def paste_c(base, im, cx, cy):
    base.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))

def glow(im, color, r):
    a = im.getchannel('A').filter(ImageFilter.GaussianBlur(r))
    g = Image.new('RGBA', im.size, color + (0,))
    g.putalpha(a)
    return g

def checker(size, sq, c1=(0, 0, 0, 255), c2=(255, 255, 255, 255)):
    im = Image.new('RGBA', (size, size), c1)
    d = ImageDraw.Draw(im)
    for y in range(0, size, sq):
        for x in range(0, size, sq):
            if (x // sq + y // sq) % 2:
                d.rectangle([x, y, x + sq - 1, y + sq - 1], fill=c2)
    return im

def star(d, cx, cy, r, fill):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.42
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    d.polygon(pts, fill=fill)

def sparkle(d, cx, cy, r, fill):
    d.polygon([(cx, cy - r), (cx + r * .22, cy - r * .22), (cx + r, cy), (cx + r * .22, cy + r * .22),
               (cx, cy + r), (cx - r * .22, cy + r * .22), (cx - r, cy), (cx - r * .22, cy - r * .22)], fill=fill)

def heart_path(cx, cy, w):
    # parametric heart polygon
    pts = []
    for i in range(200):
        t = i / 200 * 2 * math.pi
        x = 16 * math.sin(t) ** 3
        y = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
        pts.append((cx + x * w / 34, cy + y * w / 34))
    return pts

def splat(d, cx, cy, r, fill, rnd):
    n = 18
    pts = [(cx + math.cos(i / n * 2 * math.pi) * r * (0.7 + rnd.random() * 0.5),
            cy + math.sin(i / n * 2 * math.pi) * r * (0.7 + rnd.random() * 0.5)) for i in range(n)]
    d.polygon(pts, fill=fill)
    for _ in range(14):
        a = rnd.random() * 2 * math.pi; dist = r * (1.15 + rnd.random() * 1.4); rr = r * (0.05 + rnd.random() * 0.14)
        x, y = cx + math.cos(a) * dist, cy + math.sin(a) * dist
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=fill)
    for _ in range(5):
        a = rnd.random() * 2 * math.pi; l = r * (1.2 + rnd.random() * 0.8)
        d.line([(cx, cy), (cx + math.cos(a) * l, cy + math.sin(a) * l)], fill=fill, width=int(r * 0.12))

def circle_mask(size, r):
    m = Image.new('L', (size, size), 0)
    ImageDraw.Draw(m).ellipse([size / 2 - r, size / 2 - r, size / 2 + r, size / 2 + r], fill=255)
    return m

# ---------- 1. checker circle badge ----------
def opt_badge():
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ring = checker(S, 45)
    im.paste(ring, (0, 0), circle_mask(S, 520))
    inner = Image.new('RGBA', (S, S), (8, 0, 10, 255))
    im.paste(inner, (0, 0), circle_mask(S, 430))
    d = ImageDraw.Draw(im)
    d.ellipse([S/2-430, S/2-430, S/2+430, S/2+430], outline=PINK + (255,), width=14)
    d.ellipse([S/2-520, S/2-520, S/2+520, S/2+520], outline=(0, 0, 0, 255), width=10)
    for (x, y, r, c) in [(300, 260, 34, CYAN), (790, 290, 26, LIME), (250, 790, 22, PINK), (820, 780, 36, PINK)]:
        sparkle(d, x, y, r, c + (255,))
    t = stacked(720)
    paste_c(im, glow(t, PINK, 22), S / 2, S / 2)
    paste_c(im, t, S / 2, S / 2)
    return im

# ---------- 2. dripping checker heart ----------
def opt_heart():
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    hm = Image.new('L', (S, S), 0)
    hd = ImageDraw.Draw(hm)
    hd.polygon(heart_path(S / 2, 470, 1000), fill=255)
    for x, l, w in [(300, 860, 46), (430, 960, 52), (560, 900, 44), (700, 1010, 50), (800, 850, 40)]:
        hd.rounded_rectangle([x - w / 2, 560, x + w / 2, l], radius=w / 2, fill=255)
    hd.ellipse([370, 980, 410, 1020], fill=255); hd.ellipse([620, 960, 650, 990], fill=255)
    ck = checker(S, 60, (0, 0, 0, 255), PINK + (255,))
    outline = hm.filter(ImageFilter.MaxFilter(25))
    o = Image.new('RGBA', (S, S), (0, 0, 0, 255)); im.paste(o, (0, 0), outline)
    im.paste(ck, (0, 0), hm)
    shine = Image.new('RGBA', (S, S), (0, 0, 0, 0)); sd = ImageDraw.Draw(shine)
    sd.arc([210, 170, 420, 380], 190, 260, fill=(255, 255, 255, 230), width=22)
    im.alpha_composite(shine)
    t = stacked(820)
    paste_c(im, glow(t, (0, 0, 0), 18), S / 2, 470)
    paste_c(im, t, S / 2, 470)
    return im

# ---------- 3. paint splatter sticker ----------
def opt_splat():
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    rnd = random.Random(9)
    splat(d, 380, 470, 250, PINK + (255,), rnd)
    splat(d, 700, 600, 230, CYAN + (255,), rnd)
    splat(d, 560, 330, 120, LIME + (255,), rnd)
    # black sticker outline around everything
    a = im.getchannel('A').filter(ImageFilter.MaxFilter(31))
    base = Image.new('RGBA', (S, S), (0, 0, 0, 0)); base.paste(Image.new('RGBA', (S, S), (0, 0, 0, 255)), (0, 0), a)
    base.alpha_composite(im); im = base
    t = stacked(860)
    paste_c(im, glow(t, (0, 0, 0), 20), S / 2, S / 2)
    paste_c(im, t, S / 2, S / 2)
    d = ImageDraw.Draw(im)
    for (x, y, r) in [(160, 200, 40), (930, 250, 30), (900, 880, 44), (180, 860, 28)]:
        star(d, x, y, r, (255, 255, 255, 255))
    return im

# ---------- 4. stacked + STAY BROOTAL banner (square) ----------
def opt_stack():
    im = Image.new('RGBA', (S, S), (5, 5, 5, 255))
    # checker strips top + bottom
    ck = checker(S, 36)
    im.paste(ck.crop((0, 0, S, 72)), (0, 0)); im.paste(ck.crop((0, 0, S, 72)), (0, S - 72))
    d = ImageDraw.Draw(im)
    d.rectangle([0, 72, S, 80], fill=PINK + (255,)); d.rectangle([0, S - 80, S, S - 72], fill=PINK + (255,))
    for (x, y, r, c) in [(120, 170, 30, CYAN), (960, 190, 24, LIME), (110, 900, 22, PINK), (965, 905, 30, PINK)]:
        sparkle(d, x, y, r, c + (255,))
    t = stacked(900)
    paste_c(im, glow(t, PINK, 26), S / 2, 470)
    paste_c(im, t, S / 2, 470)
    s = fit(stay, w=560)
    paste_c(im, s, S / 2, 850)
    return im

opts = [('badge', opt_badge()), ('heart', opt_heart()), ('splatter', opt_splat()), ('stacked', opt_stack())]
for n, im in opts:
    im.save(R + f'brootal-kids-logo-{n}.png')

# comparison sheet on dark + light
sheet = Image.new('RGB', (2 * 540 + 30, 2 * 590 + 20), (40, 40, 44))
from PIL import ImageFont
for i, (n, im) in enumerate(opts):
    x, y = 10 + (i % 2) * 550, 10 + (i // 2) * 590
    tile = Image.new('RGBA', (540, 540), (24, 24, 28, 255))
    tile.alpha_composite(im.resize((540, 540), Image.LANCZOS))
    sheet.paste(tile.convert('RGB'), (x, y))
    ImageDraw.Draw(sheet).text((x + 8, y + 546), f'{i + 1}. {n}', fill=(255, 255, 255), font=ImageFont.load_default(size=28))
sheet.save(R + 'options-sheet.png')
print('done')
