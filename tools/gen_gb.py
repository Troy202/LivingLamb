# British narrators: python gen_gb.py <name> <kokoro voice> <speed> <chapters|verses>
import json,os,re,sys,subprocess,numpy as np,time,onnxruntime as ort
from kokoro_onnx import Kokoro
from misaki import en,espeak
g2p=en.G2P(trf=False,british=True,fallback=espeak.EspeakFallback(british=True))
S='/root/w/site'; who,voice,speed,part=sys.argv[1:5]; speed=float(speed); OUT=f'{S}/audio/{who}'; os.makedirs(OUT,exist_ok=True)
so=ort.SessionOptions(); so.intra_op_num_threads=1
k=Kokoro.from_session(ort.InferenceSession('/root/w/tts/kokoro-v1.0.onnx',so),'/root/w/tts/voices-v1.0.bin')
names={m[0]:m[1] for m in json.load(open(f'{S}/data/index.json'))}
def clean(t):
    t=re.sub(r"\b[A-Z]{2,}\b",lambda m:m[0].capitalize(),t)
    return re.sub(r'\s+',' ',t.replace('—',', ').replace(',,',',').replace(' ,',',')).strip()
def say(t):
    a,sr=k.create(g2p(re.sub(r'[\[\]]','',clean(t)))[0],voice=voice,speed=speed,is_phonemes=True); a=a.squeeze()
    i=np.where(np.abs(a)>.006)[0]
    return a[max(0,i[0]-600):i[-1]+1800] if len(i) else a[:0]
sil=lambda s:np.zeros(int(s*24000),dtype=np.float32)
def save(name,parts):
    a=np.concatenate(parts).astype(np.float32); a=a/max(.01,np.abs(a).max())*.85
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','24000','-ac','1','-i','-','-af','highpass=f=55,equalizer=f=220:t=q:w=.9:g=1.5,highshelf=f=5200:g=-3.5,alimiter=limit=.9:level=0','-c:a','libmp3lame','-b:a','48k',f'{OUT}/{name}.mp3'],input=a.tobytes(),check=True)
    return round(len(a)/24000,2)
T={}
def chapter(b,c):
    units=[]; v=0  # [verse,text,para]
    for bl in json.load(open(f'{S}/data/{b}.json'))[c-1]:
        if bl[0] in('s1','s2','ms','qa','b','qr'): 
            continue
        if bl[0]=='d' and not any(isinstance(x,int) for x in bl) and v==0: continue
        new=bl[0] in('p','d')
        for x in bl[1:]:
            if isinstance(x,int): v=x; units.append([v,'',new]); new=False; continue
            t=x if isinstance(x,str) else x[1] if x[0]=='j' else ''
            if not units: units.append([v,'',new])
            units[-1][1]+=' '+t if t and units[-1][1] and not units[-1][1].endswith(' ') and new else t
            new=False
        if units: units[-1][1]+=' '
    units=[u for u in units if u[1].strip()]
    title=('Psalm' if b=='PSA' else names[b].replace('1 ','First ').replace('2 ','Second '))+(f' {c}.' if b=='PSA' else f', chapter {c}.')
    parts=[say(title),sil(.9)]; t=sum(map(len,parts))/24000; marks=[]; i=0
    while i<len(units):
        g=[units[i]]
        while not re.search(r'[.!?][”’"\s]*$',g[-1][1]) and i+len(g)<len(units) and len(g)<4: g.append(units[i+len(g)])
        a=say(' '.join(u[1] for u in g)); d=len(a)/24000; tot=sum(len(u[1]) for u in g); p=0
        for u in g: marks.append([round(t+d*p/tot,2),u[0]]); p+=len(u[1])
        i+=len(g); gap=.75 if i<len(units) and units[i][2] else .42
        parts+= [a,sil(gap)]; t+=d+gap
    T[f'{b}-{c}']={'d':save(f'{b}-{c}',parts),'m':marks}
def flush(): json.dump(T,open(f'{S}/audio/{who}.{part}.json','w'),separators=(',',':'))
CH="PSA 23|JHN 3|GEN 1|MAT 5|JHN 1|PSA 91|1CO 13|MAT 6|PSA 1|PSA 121|LUK 15".split("|")
def votd():
    for i,(b,c,a,z,runs) in enumerate(json.load(open(f'{S}/data/votd.json'))):
        T[f'v{i}']={'d':save(f'v{i}',[say(' '.join(t.strip() for _,t in runs)),sil(.2)])}
t0=time.time()
if part=='verses': votd(); flush()
else:
    for x in CH:
        b,c=x.split(); chapter(b,int(c)); flush(); print(x,T[f'{b}-{c}']['d'],round(time.time()-t0),flush=True)
print('DONE',round(time.time()-t0),flush=True)
