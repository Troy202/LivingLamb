# Builds data/kjv, data/web and data/asv from public domain sources (paths: see README).
import json,re,os,glob,difflib,collections,sys
import xml.etree.ElementTree as E
V,S=sys.argv[1],sys.argv[2]
idx=json.load(open(S+'/data/index.json'));ids=[x[0] for x in idx];names={x[0]:x[1] for x in idx}
def rd(f): return json.load(open(f))
def sm(n):
    return {(ids[i],c['chapter'],v['verse']):re.sub(r'\s+',' ',v['text']).strip() for i,b in enumerate(rd(f'{V}/sm/{n}.json')['books']) for c in b['chapters'] for v in c['verses']}
def out(name,B):
    os.makedirs(f'{S}/data/{name}',exist_ok=True)
    for i in range(0,66,7):
        with open(f'{S}/data/{name}/{i//7}.json','w') as f: json.dump({b:B[b] for b in ids[i:i+7]},f,ensure_ascii=False,separators=(',',':'))
key=lambda s:re.sub(r'[^a-z]','',s.lower())
def split_title(full,body):
    # full = title + verse, body = verse without the title (another edition): cut where the verse begins
    w=full.split();kb=key(' '.join(body.split()[:5]))
    for i in range(1,len(w)):
        if key(' '.join(w[i:])).startswith(kb): return ' '.join(w[:i]),' '.join(w[i:])
    return '',full
def cut_title(full,ref):
    # no edition without titles for the KJV: cut at the sentence end that best matches the ASV's title
    c=[0]+[m.end() for m in re.finditer(r'[.](?= )',full)][:6]
    return max(((full[:i].strip(),full[i:].strip()) for i in c if i),key=lambda x:difflib.SequenceMatcher(None,key(x[0]),key(ref),autojunk=False).ratio(),default=('',full))
def runs(t):
    o=[]
    for i,s in enumerate(re.split(r'[{}]',t)):
        if s: o.append(['j',s] if i%2 else s)
    return o
def red_from(k,a):
    # carry the KJV's red spans over to a sister translation, word by word
    kw=[];red=False
    for tok in re.findall(r'[{}]|[^\s{}]+',k):
        if tok=='{':red=True
        elif tok=='}':red=False
        else: kw.append((key(tok),red))
    aw=a.split();ak=[key(x) for x in aw]
    if all(r for _,r in kw): return '{'+a+'}'
    if not any(r for _,r in kw): return a
    f=[None]*len(aw)
    for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,[x[0] for x in kw],ak,autojunk=False).get_opcodes():
        if tag=='insert': continue
        for j in range(j1,j2): f[j]=kw[min(i2-1,i1+(j-j1)*(i2-i1)//(j2-j1))][1]
    for j in range(len(f)):
        if f[j] is None:
            l=next((f[x] for x in range(j-1,-1,-1) if f[x] is not None),None);r=next((f[x] for x in range(j+1,len(f)) if f[x] is not None),l);f[j]=r if (j and re.search(r'[,.:;?!]\W*$',aw[j-1])) else (l if l is not None else r)
    # changes of speaker fall after punctuation: move each boundary to the nearest one
    edges=[j for j in range(1,len(f)) if f[j]!=f[j-1]];g=[];cur=f[0];last=0;good=0
    for e in edges:
        c=[x for x in range(max(last+1,e-3),min(len(f),e+4)) if re.search(r'[,.:;?!)]\W*$',aw[x-1])]
        if not re.search(r'[,.:;?!)]\W*$',aw[e-1]):
            if c: e=min(c,key=lambda x:abs(x-e))
            else: review.append((a,' '.join(aw[e-2:e+2])))
        g+=[cur]*(e-len(g));cur=not cur;last=e
    g+=[cur]*(len(f)-len(g))
    s='';p=False
    for w,r in zip(aw,g):
        s+=(' ' if s and not(p and not r) else '')
        if r and not p: s+='{'
        if p and not r: s=s.rstrip()+'} '
        s+=w;p=r
    return s+('}' if p else '')
# read by hand: the ASV words differ too much from the KJV's here
FIX={('ACT',9,6):'{but rise, and enter into the city, and it shall be told thee what thou must do.}',('MAT',17,11):'And he answered and said, {Elijah indeed cometh, and shall restore all things:}'}
review=[];fixb=[]
# KJV
kn={rd(f)['book']:rd(f)['chapters'] for f in glob.glob(V+'/kjv/books/*.json')};kn['Song of Songs']=kn.get('Song of Songs') or kn.get('Song of Solomon')
smk,sma=sm('KJV'),sm('ASV')
zef={}
for i,bk in enumerate(E.parse(V+'/ob/eng-asv.zefania.xml').getroot().iter('BIBLEBOOK')):
    for ch in bk.iter('CHAPTER'):
        for v in ch.iter('VERS'): zef[ids[i],int(ch.get('cnumber')),int(v.get('vnumber'))]=re.sub(r'\s+',' ',''.join(v.itertext())).replace('`','’').strip()
K={};A={};titles=collections.Counter()
for b in ids:
    K[b]=[];A[b]=[]
    for c in range(1,len(kn[names[b]])+1):
        kc=[];ac=[];vs=kn[names[b]][str(c)]
        for v in sorted(map(int,vs)):
            t=vs[str(v)].strip();a=sma[b,c,v].replace("'",'’').replace('`','‘')
            if a.count('[')!=a.count(']'): a=re.sub(r'\[(?=Selah|Higgaion)','',a);fixb.append((b,c,v,a[-40:]))
            red=t
            if b=='PSA' and v==1:
                d,a=split_title(a,zef[b,c,1]);d0=d
                if d: ac.append(['d',re.sub(r'[\[\]]','',d)]);titles['asv']+=1
                at={18:'I will love',54:'Save me, O'}.get(c)
                d,t=(t[:t.index(at)].strip(),t[t.index(at):]) if at else cut_title(t,d0) if d0 else ('',t)
                if d: kc.append(['d',d.replace('[','').replace(']','')]);titles['kjv']+=1
            if b=='PSA' and c==119 and v%8==1 and (m:=re.match(r'([A-Z]+)\. ',t)): kc.append(['qa',m[1].title()]);t=t[m.end():]
            kc.append(['p',v]+runs(t))
            if a:
                ac.append(['p',v]+runs(FIX.get((b,c,v)) or (red_from(red,a) if '{' in red else a)))
        K[b].append(kc);A[b].append(ac)
out('kjv',K);out('asv',A)
# WEB
W={};root=E.parse(V+'/ob/eng-web.usfx.xml').getroot();unk=collections.Counter()
ALT=dict(zip("JOS JDG".split(),"JOS JDG".split()))
for bk in root.iter('book'):
    b=bk.get('id')
    if b not in names: continue
    chs=[];st={'blk':None,'j':False}
    def put(t,k=None):
        if not t or not chs: return
        t=re.sub(r'\s+',' ',t)
        if st['blk'] is None:
            if not t.strip(): return
            st['blk']=['p'];chs[-1].append(st['blk'])
        bl=st['blk']
        if k or st['j']:
            k=k or 'j'
            if k=='j' and not t.strip(): return put2(bl,t)
            if len(bl)>1 and isinstance(bl[-1],list) and bl[-1][0]==k=='j': bl[-1][1]+=t
            else: bl.append([k,t])
        else: put2(bl,t)
    def put2(bl,t):
        if len(bl)>1 and isinstance(bl[-1],str): bl[-1]+=t
        elif len(bl)>1 and isinstance(bl[-1],list) and bl[-1][0]=='j' and not t.strip(): bl[-1][1]+=t
        else: bl.append(t)
    def walk(e):
        t=e.tag
        if t=='c': chs.append([]);st['blk']=None
        elif t=='v':
            n=re.match(r'\d+',e.get('id')).group();
            if st['blk'] is None: st['blk']=['p'];chs[-1].append(st['blk'])
            st['blk'].append(int(n))
        elif t in('p','q','d','b'):
            if not chs: return
            sf=e.get('style') or e.get('sfm') or t
            m={'q':'q'+str(min(2,int(e.get('level') or 1))),'d':'d','b':'b'}.get(t) or {'p':'p','m':'p','pi':'li1','mi':'li1','nb':'p','ms':'ms','sp':'qa','li':'li1','qc':'q1','qa':'qa','qr':'qr','cl':None,'mt':None}.get(sf,'?')
            if m=='?': unk[sf]+=1;m='p'
            if m is None: return
            st['blk']=[m];chs[-1].append(st['blk'])
            if t!='b': put(e.text)
            for x in e:
                walk(x);put(x.tail)
            st['blk']=None;return
        elif t=='f':
            n=re.sub(r'\s+',' ',(e.text or '')+''.join(('' if x.tag=='fr' else ''.join(x.itertext()))+(x.tail or '') for x in e)).strip()
            if chs and n: put(n,'n')
        elif t=='wj':
            o=st['j'];st['j']=True;put(e.text)
            for x in e: walk(x);put(x.tail)
            st['j']=o
        elif t in('add','qs','k','it','ref','fl','bk'):
            put(e.text)
            for x in e: walk(x);put(x.tail)
        elif t in('ve','x','id','h','toc','ide','cl','cp','vp'): pass
        else: unk[t]+=1
    for e in bk: walk(e);(put(e.tail) if e.tail and e.tail.strip() else None)
    for i,c in enumerate(chs): chs[i]=[x for x in c if len(x)>1 or x[0]=='b']
    for c in chs:
        while c and c[0]==['b']: c.pop(0)
        while c and c[-1]==['b']: c.pop()
    W[b]=chs
out('web',W)
print('bracket fixes',len(fixb),[x for x in fixb if x[3].count('[')!=x[3].count(']')][:9]);print('titles',titles,'web unknown',unk,'boundaries to review',len(review))
for r in review[:40]: print('  ',r[1],'<<',r[0][:150])
# Checks
def flat(B,f=lambda x:x[1] if x[0]=='j' else ''):
    o=collections.defaultdict(str);dup=[]
    for b in B:
        for c,ch in enumerate(B[b],1):
            v=0;seen=set()
            for bl in ch:
                if bl[0] in('s1','ms','qa','d','b','qr'):
                    if not any(isinstance(x,int) for x in bl[1:]): continue
                if v:o[b,c,v]+=' '
                for x in bl[1:]:
                    if isinstance(x,int):
                        if x in seen: dup.append((b,c,x))
                        seen.add(x);v=x;o[b,c,v]+=''
                    else:o[b,c,v]+=x if isinstance(x,str) else f(x)
    return {k:re.sub(r'\s+',' ',t).strip() for k,t in o.items()},dup
B={b:rd(f'{S}/data/{b}.json') for b in ids}
fb,_=flat(B);n=lambda s:re.sub(r'[\W_]+','',s).lower();import unicodedata
for name,X in(('kjv',K),('asv',A),('web',W)):
    f,d=flat(X);nred=sum(len(x[1].split()) for b in X for c in X[b] for bl in c for x in bl[1:] if isinstance(x,list) and x[0]=='j')
    print(name,len(X),'books',sum(map(len,X.values())),'chapters',len(f),'verses, dup',d[:9],'empty',[k for k in f if not f[k]][:9],'red words',nred)
    print('   missing vs BSB',sorted(set(fb)-set(f))[:20],'extra',sorted(set(f)-set(fb))[:25])
    src={'kjv':{(b,c,int(v)):t for b in ids for c in range(1,151) for v,t in kn[names[b]].get(str(c),{}).items()},'asv':sma}.get(name)
    if src:
        bad=[k for k in src if n(src[k])!=n(f.get(k,'')) and not(k[0]=='PSA' and k[2]==1)];print('   text differs from source',len(bad),bad[:5])
