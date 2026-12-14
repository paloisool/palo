# original brass knuckles icon (drawn from shapes) with Brootal Kids neon treatments. transparent PNGs.
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
W,H=2400,1300; K=2
m=Image.new('L',(W*K,H*K),0); d=ImageDraw.Draw(m)
def E(x0,y0,x1,y1,f): d.ellipse([x0*K,y0*K,x1*K,y1*K],fill=f)
rings=[(370,640,250),(860,470,275),(1540,470,275),(2030,640,250)]   # cx, cy, outer radius
# body: rounded slab joining the rings + palm grip
d.rounded_rectangle([300*K,520*K,2100*K,1000*K],radius=200*K,fill=255)
for cx,cy,r in rings: E(cx-r,cy-r,cx+r,cy+r,255)
d.rounded_rectangle([560*K,1010*K,1840*K,1120*K],radius=55*K,fill=255)   # grip bar
d.polygon([(620*K,1000*K),(1780*K,1000*K),(1840*K,1060*K),(560*K,1060*K)],fill=255)
# finger holes
for cx,cy,r in rings: hr=r*0.62; E(cx-hr,cy-hr,cx+hr,cy+hr,0)
# palm cutout (big smile-shaped opening)
cut=Image.new('L',(W*K,H*K),0); cd=ImageDraw.Draw(cut)
cd.ellipse([560*K,560*K,1840*K,1010*K],fill=255)
cd.rectangle([0,0,W*K,760*K],fill=0)
for cx,cy,r in rings[1:3]: cd.ellipse([(cx-r-40)*K,(cy-r-40)*K,(cx+r+40)*K,(cy+r+40)*K],fill=0)
cut=cut.filter(ImageFilter.GaussianBlur(25*K)).point(lambda v:255 if v>128 else 0)
mm=np.array(m)&~np.array(cut)
body=np.array(Image.fromarray(mm).resize((W,H),Image.LANCZOS),np.float32)/255
er=np.array(Image.fromarray((body*255).astype(np.uint8)).filter(ImageFilter.MinFilter(17)),np.float32)/255
edge=np.clip(body-er,0,1)
def make(name,ln,fill,glow,outer=None):
    pad=120; B=np.pad(body,pad); Ed=np.pad(edge,pad); h,w=B.shape
    gl=np.array(Image.fromarray((B*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(30)),np.float32)/255
    rgb=np.zeros((h,w,3),np.float32); al=np.zeros((h,w),np.float32)
    def over(c,x):
        nonlocal rgb,al
        x2=x[...,None]; rgb=np.array(c,np.float32)*x2+rgb*(1-x2); al=x+al*(1-x)
    over(glow,gl*0.9)
    if outer: over(outer,np.array(Image.fromarray((B*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(25)),np.float32)/255)
    over(fill,B); over(ln,Ed)
    o=Image.fromarray(np.dstack([rgb.clip(0,255),(al*255).clip(0,255)]).astype(np.uint8),'RGBA'); o.crop(o.getbbox()).save(f'designs/knuckles/knuckles-{name}.png',dpi=(300,300))
V={'pink':((255,47,200),(15,8,18),(255,47,200),None),'cyan':((40,245,255),(8,14,22),(40,245,255),None),'lime':((57,255,20),(8,16,8),(57,255,20),None),
   'pink-solid':((255,255,255),(255,47,200),(255,47,200),None),'cyan-solid':((0,0,0),(40,245,255),(40,245,255),None),'lime-solid':((0,0,0),(57,255,20),(255,47,200),(0,0,0))}
for n,v in V.items(): make(n,*v)
s=Image.new('RGBA',(1500,700),(20,20,28,255))
for i,n in enumerate(V): t=Image.open(f'designs/knuckles/knuckles-{n}.png'); t.thumbnail((480,330)); s.alpha_composite(t,(10+(i%3)*500,10+(i//3)*350))
s.convert('RGB').save('designs/knuckles/sheet.png')
