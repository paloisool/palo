# original inverted pentagram (drawn from geometry) with Brootal Kids neon treatments. 2000x2000 transparent PNGs.
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
S=2000; C=S/2; R=880; RW=58; SW=52
def mask(draw_fn):
    m=Image.new('L',(S*2,S*2),0); draw_fn(ImageDraw.Draw(m),2); return m.resize((S,S),Image.LANCZOS)
pts=[(C+np.cos(np.radians(90+i*72))*(R-RW/2), C+np.sin(np.radians(90+i*72))*(R-RW/2)) for i in range(5)]  # point down = inverted
order=[0,2,4,1,3,0]
def star(d,k):
    for a,b in zip(order,order[1:]): d.line([(pts[a][0]*k,pts[a][1]*k),(pts[b][0]*k,pts[b][1]*k)],fill=255,width=int(SW*k))
    for p in pts: d.ellipse([(p[0]-SW/2)*k,(p[1]-SW/2)*k,(p[0]+SW/2)*k,(p[1]+SW/2)*k],fill=255)
def ring(d,k): d.ellipse([(C-R)*k,(C-R)*k,(C+R)*k,(C+R)*k],outline=255,width=int(RW*k))
body=np.maximum(np.array(mask(star),np.float32),np.array(mask(ring),np.float32))/255
# outline = edge band of body; fill = inside of body
er=np.array(Image.fromarray((body*255).astype(np.uint8)).filter(ImageFilter.MinFilter(15)),np.float32)/255
edge=np.clip(body-er,0,1)
def make(name,ln,fill,glow,extra_outline=None):
    gl=np.array(Image.fromarray((body*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(28)),np.float32)/255
    rgb=np.zeros((S,S,3),np.float32); al=np.zeros((S,S),np.float32)
    def over(c,x):
        nonlocal rgb,al
        x2=x[...,None]; rgb=np.array(c,np.float32)*x2+rgb*(1-x2); al=x+al*(1-x)
    over(glow,gl*0.9)
    if extra_outline:
        ob=np.array(Image.fromarray((body*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(23)),np.float32)/255
        over(extra_outline,ob)
    over(fill,body); over(ln,edge)
    Image.fromarray(np.dstack([rgb.clip(0,255),(al*255).clip(0,255)]).astype(np.uint8),'RGBA').save(f'designs/pentagram/pentagram-{name}.png',dpi=(300,300))
V={'pink':((255,47,200),(15,8,18),(255,47,200),None),
   'cyan':((40,245,255),(8,14,22),(40,245,255),None),
   'lime':((57,255,20),(8,16,8),(57,255,20),None),
   'pink-solid':((255,255,255),(255,47,200),(255,47,200),None),
   'cyan-solid':((0,0,0),(40,245,255),(40,245,255),None),
   'lime-solid':((0,0,0),(57,255,20),(255,47,200),(0,0,0))}
for n,v in V.items(): make(n,*v)
s=Image.new('RGBA',(1500,1000),(20,20,28,255))
for i,n in enumerate(V): t=Image.open(f'designs/pentagram/pentagram-{n}.png'); t.thumbnail((480,480)); s.alpha_composite(t,(10+(i%3)*500,10+(i//3)*500))
s.convert('RGB').save('designs/pentagram/sheet.png')
