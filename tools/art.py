from PIL import Image,ImageOps,ImageFilter
import numpy as np
S='/root/w/src/dore/8710-h/images/'
stops=[(0,(27,5,24)),(.28,(66,17,55)),(.55,(150,74,78)),(.78,(224,170,108)),(1,(255,240,206))]
xs=np.linspace(0,1,256);lut=np.stack([np.interp(xs,[s[0] for s in stops],[s[1][i] for s in stops]) for i in range(3)],1).astype('uint8')
n="006 011 017 019 028 029 031 038 041 047 048 052 054 057 058 059 062 063 064 068 069 073 075 078 080 083 085 086 088 090 091 092 093 096 097 100".split()
for x in n:
    im=Image.open(f'{S}{x}.jpg').convert('L'); w,h=im.size; im=im.crop((12,12,w-12,h-12))
    im=ImageOps.autocontrast(im,cutoff=(1.5,.6)); a=np.asarray(im)/255.; a=a**1.12
    o=Image.fromarray(lut[(a*255).astype('uint8')]); 
    if x in('068','063','093'): o=o.resize((int(o.width*1.5),int(o.height*1.5)),Image.LANCZOS)
    o.save(f'site/art/{x}.webp',quality=74,method=6)
