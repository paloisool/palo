# Brootal Kids shop banner, 3000x1000: tees + hoodies, neon logo, original icons on a grungy checkerboard.
# run from repo root: python3 promo/banner/render.py
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W,H=3000,1000; rng=np.random.default_rng(9)
# checker + ink splatter background (drawn here)
bg=Image.new('RGB',(W,H),(232,232,232)); d=ImageDraw.Draw(bg); T=200
for y in range(0,H,T):
    for x in range(0,W,T):
        if (x//T+y//T)%2: d.rectangle([x,y,x+T,y+T],fill=(12,12,12))
spl=Image.new('L',(W,H),0); sd=ImageDraw.Draw(spl)
for _ in range(3500):
    x,y=rng.uniform(0,W),rng.uniform(0,H); r=abs(rng.normal(0,6))+1; sd.ellipse([x-r,y-r,x+r,y+r],fill=255)
for _ in range(55):
    cx,cy=rng.uniform(0,W),rng.uniform(0,H)
    for _ in range(50):
        a=rng.uniform(0,6.28); dist=abs(rng.normal(0,60)); r=abs(rng.normal(0,12))+2
        sd.ellipse([cx+np.cos(a)*dist-r,cy+np.sin(a)*dist-r,cx+np.cos(a)*dist+r,cy+np.sin(a)*dist+r],fill=255)
B=np.array(bg,np.float32); m=np.array(spl.filter(ImageFilter.GaussianBlur(1)),np.float32)[...,None]/255
light=(B.mean(2,keepdims=True)>128)
B=np.where(light,B*(1-m)+12*m,B*(1-m)+232*m)*0.55
import os
BG=os.environ.get('BG')
if BG:
    src=Image.open(BG).convert('RGB'); src=src.resize((1500,round(src.height*1500/src.width)),Image.LANCZOS)
    tile=Image.new('RGB',(W,src.height)); tile.paste(src,(0,0)); tile.paste(src.transpose(Image.FLIP_LEFT_RIGHT),(1500,0))
    t=(tile.height-H)//2; B=np.array(tile.crop((0,t,W,t+H)),np.float32)*0.6
# dark center band so the logo reads
yy,xx=np.mgrid[0:H,0:W]; band=np.exp(-((xx-W/2)/600)**2)*0.6
B=B*(1-band[...,None])
img=Image.fromarray(B.clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2)).convert('RGBA')
def load(p): return Image.open(p).convert('RGBA')
def glow(im,col,r=22,strength=1.0):
    a=im.getchannel('A').filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(r))
    g=Image.new('RGBA',im.size,col+(0,)); g.putalpha(a.point(lambda v:int(min(255,v*strength))))
    out=Image.new('RGBA',im.size); out.alpha_composite(g); out.alpha_composite(im); return out
def place(im,cx,cy,h,rot=0,col=None):
    i=im.copy(); w=round(h*i.width/i.height); i=i.resize((w,h),Image.LANCZOS)
    pad=60; p=Image.new('RGBA',(w+2*pad,h+2*pad)); p.alpha_composite(i,(pad,pad)); i=p
    if col: i=glow(i,col)
    if rot: i=i.rotate(rot,resample=Image.BICUBIC,expand=True)
    img.alpha_composite(i,(int(cx-i.width/2),int(cy-i.height/2)))
PINK,CYAN,LIME=(255,47,200),(40,245,255),(57,255,20)
# icons scattered behind
for_icons = [] if os.environ.get('NO_ICONS') else [1]
for f,cx,cy,h,r in [('designs/pentagram/pentagram-lime.png',220,170,230,-10),('designs/knuckles/knuckles-pink-solid.png',2800,140,150,12),
                    ('designs/hearts/heart-pink-checker.png',2840,860,220,14),('designs/barbed/barbed-hearts-cyan.png',150,860,260,-8),
                    ('designs/hearts/heart-broken.png',1080,880,170,-12),('designs/hearts/heart-neon.png',1930,880,170,10)]:
    if for_icons: place(load(f),cx,cy,h,r)
# left: tees
place(load('promo/brootal-goblin-unisex.png'),480,560,760,-5,PINK)
place(load('promo/wolf/brootal-wolf-unisex-blue.png'),860,600,720,5,CYAN)
# right: hoodies
place(load('promo/hoodies/hoodie-red.png'),2080,600,640,-5,PINK)
place(load('promo/hoodies/hoodie-blue.png'),2370,540,680,0,CYAN)
place(load('promo/hoodies/hoodie-pink.png'),2650,600,640,5,PINK)
# center: logo
place(load('tags/brootal-kids-neon-text.png'),1500,400,330)
place(load('tags/stay-brootal-neon-text.png'),1500,640,190)
d=ImageDraw.Draw(img)
img.convert('RGB').save(os.environ.get('OUT','promo/banner/brootal-kids-banner.png')); print('ok')
