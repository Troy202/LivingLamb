# Builds the ten further versions from free sources: python more.py <sources> <site> . Run versions.py first.
import json,re,os,glob,difflib,sys,collections,unicodedata
import xml.etree.ElementTree as E
V,S=sys.argv[1],sys.argv[2];rd=lambda f:json.load(open(f,encoding='utf8'))
idx=rd(S+'/data/index.json');ids=[x[0] for x in idx];name={x[0]:x[1] for x in idx};by={x[1]:x[0] for x in idx};by|={'Psalm':'PSA','Psalms':'PSA','Song of Solomon':'SNG','Song of Songs':'SNG','Revelation of John':'REV','Acts of the Apostles':'ACT'}
load=lambda d:{b:rd(f'{S}/data/{b}.json') for b in ids} if not d else {k:v for i in range(10) for k,v in rd(f'{S}/data/{d}{i}.json').items()}
BSB,KJV,WEB,ASV=load(''),load('kjv/'),load('web/'),load('asv/')
HEAD={'s1','s2','ms','qa','b','qr'}
ws=lambda t:re.sub(r'\s+',' ',t).strip()
key=lambda s:re.sub(r'[^a-z]','',unicodedata.normalize('NFKD',s).lower())
def segs(B):
    # verse -> [(is red, text), ...]
    o=collections.defaultdict(list)
    for b in B:
        for c,ch in enumerate(B[b],1):
            v=0
            for bl in ch:
                if bl[0] in HEAD or (bl[0]=='d' and not any(isinstance(x,int) for x in bl)): continue
                for x in bl[1:]:
                    if isinstance(x,int): v=x;continue
                    if isinstance(x,list) and x[0]=='n': continue
                    r=isinstance(x,list);t=x[1] if r else x
                    if not t.strip(): continue
                    L=o[b,c,v]
                    if L and L[-1][0]==r: L[-1][1]+=' '+t
                    else: L.append([r,t])
    return o
RK,RW,RA,RB=segs(KJV),segs(WEB),segs(ASV),segs(BSB)
STOP=set('the and of to a in that he him his unto it is for i you ye not be them they with shall which this but was thou thy thee as my me on have are said saith from'.split())
def stem(w):
    w=key(w).replace('v','u').replace('j','i')
    for e in('eth','est','ing','ed','es','e','s'):
        if len(w)>len(e)+3 and w.endswith(e): return w[:-len(e)]
    return w
SAY=re.compile(r'^(said|saith|says|saying|say|sayd|sayde|answered|answering|answer|cried|spake|spoke|asked|him|them|her|thus|jesus|iesus|lord|peter|voice|parable|disciples|commanded|charged|told|again)\W*$',re.I)
END=re.compile(r'[,.:;?!)\]—–][”’"\'\])]*$')
def cut(words,parts,red=None,soft=False):
    # split words into len(parts) pieces matching parts in order, only after punctuation
    n,k=len(words),len(parts);st=[stem(w) for w in words]
    P=[[stem(w) for w in p.split()] for p in parts];m=max(1,sum(map(len,P)))
    ed=[0]+[i for i in range(1,n) if END.search(words[i-1].rstrip('\ue010')) or words[i][0]=='(']+[n]
    if k==1:
        b=set(stem(w) for w in parts[0].split());return [(0,n)],sum((.35 if x in STOP else 1) for x in st if x in b)/max(4,n)
    if len(ed)<k+1: return None,-9
    pre=[]
    for j in range(k):
        bag=set(P[j]);oth=set(x for q in range(k) if q!=j for x in P[q]);a=[0]
        for w in st:
            u=.35 if w in STOP else 1
            a.append(a[-1]+(u if w in bag and w not in oth else .15*u if w in bag else -u if w in oth else 0))
        pre.append(a)
    best=[{0:(0,None)}]
    for j in range(k):
        cur={}
        for e in (ed[1:-1] if j<k-1 else [n]):
            for s0,(sc,_) in best[-1].items():
                if e<=s0: continue
                v=sc+pre[j][e]-pre[j][s0]-3*abs((e-s0)/n-len(P[j])/m)
                if j<k-1:
                    q=words[e];opening=q[0] in '“‘"'
                    if red is None: pass
                    elif red[j+1]: v+=(1.2 if SAY.match(words[e-1]) else 0)+(1.2 if opening else .4 if q[0].isupper() else 0)-(1 if re.search(r'[;?!]$',words[e-1]) else 0)
                    else: v+=(1.2 if re.search(r'[”"]$',words[e-1]) else .4 if re.search(r'[.?!;]\W*$',words[e-1]) else 0)
                if e not in cur or v>cur[e][0]: cur[e]=(v,s0)
        if not cur: return None,-9
        best.append(cur)
    if n not in best[-1]: return None,-9
    e=n;out=[]
    for j in range(k,0,-1): s0=best[j][e][1];out.append((s0,e));e=s0
    return out[::-1],best[-1][n][0]/max(4,n)
def paint(t,k,refs):
    rs=[r[k] for r in refs if r.get(k)]
    if not rs or not any(x[0] for r in rs for x in r): return [t],1
    w=re.sub(r'—(?=[‘“(])','—\ue010 ',t).split();c=[];whole=any(len(x)==1 for x in rs) or len(rs)<len(refs)
    if all(all(x[0] for x in r) for r in rs): return [['j',t]],1
    for i,r in enumerate(rs):
        if len(r)==1: c.append((None if not r[0][0] else [(0,len(w))],-.02*i,r));continue
        z,sc=cut(w,[x[1] for x in r],[x[0] for x in r])
        if z: c.append((z,sc+.05*(len(rs)-i)-(.2 if whole else 0),r))
        # the same pattern without a stray "Amen" or "Saying," that this version may not have
        q=[]
        for x in r:
            if not x[0] and len(x[1].split())<=2: continue
            if q and q[-1][0]==x[0]: q[-1]=[x[0],q[-1][1]+' '+x[1]]
            else: q.append(list(x))
        if len(q)<len(r):
            z,sc=([(0,len(w))],.3) if len(q)==1 and len(w)<4 else cut(w,[x[1] for x in q],[x[0] for x in q])
            if z: c.append((z,sc+.05*(len(rs)-i)-.06-(.2 if whole and len(q)>1 else 0),q))
    if not c: return ([['j',t]] if rs[0][0][0] else [t]),-1
    z,sc,r=max(c,key=lambda x:x[1])
    if z is None: return [t],0
    if len(r)==1: return [['j',t]],0
    o=[]
    for (a,b),x in zip(z,r):
        s=' '.join(w[a:b])
        if x[0]: o.append(['j',s])
        else: o.append((' ' if a else '')+s+(' ' if b<len(w) else ''))
    f=lambda y:y.replace('\ue010 ','').replace('\ue010','')
    return [f(x) if isinstance(x,str) else [x[0],f(x[1])] for x in o],sc
paint0=paint
# verses settled by hand: 'all' of it is Jesus, 'none' of it is, or only the part that matches
HAND={('LUK',10,22):'all',('MAT',28,20):'all',('JHN',8,33):'none',('JHN',6,42):'none',('JHN',12,34):'none',('LUK',20,23):r'(?<=said to them, ).*[?]|(?<=said unto them, ).*[?]',
('REV',16,15):'all',('REV',21,7):'none',('REV',21,8):'none',('REV',22,14):'none',('REV',22,15):'none',('LUK',9,55):None,('1TI',5,18):'none'}
def paint(t,k,refs):
    o,q=paint0(t,k,refs);h=HAND.get(k)
    if k==('MRK',10,49) and not re.search('said|saying',t.split('blind')[0]): h='none'
    if k==('MRK',7,20) and 'said that the things' in t: h=r'the things.*'
    if k==('LUK',22,35) and t.startswith('When I sent'): h='all'
    if k==('ACT',9,6): h='none' if t.startswith('And he trembling') and 'And the Lord said' not in t else 'all' if re.match('“?But',t) else None
    if not h: return o,q
    if h=='none': return [t],1
    if h=='all': return [['j',t]],1
    m=re.search(h,t)
    if not m: return [t],1
    return [x for x in(t[:m.start()],['j',m[0]],t[m.end():]) if x],1
def title(full,ref,rest):
    kr=key(rest)[:80];R=lambda a,b:difflib.SequenceMatcher(None,a,b,autojunk=False).ratio();best=('',full,R(key(full)[:80],kr)+.35)
    for m in re.finditer(r'[.:,?!](?= )',full):
        i=m.end();a,b=full[:i].strip(),full[i:].strip()
        if i>len(ref)*2.2+30: break
        q=R(key(a),key(ref))+R(key(b)[:80],kr)
        if q>best[2]: best=(a,b,q)
    return best[:2]
TI={c:ch[0][1] for c,ch in enumerate(ASV['PSA'],1) if ch[0][0]=='d'}
lowq=collections.defaultdict(list)
def lines(T,refs,tag,titles={}):
    # one verse to a line
    B={}
    for b in ids:
        B[b]=[]
        for c in range(1,len(KJV[b])+1):
            ch=[]
            for v in sorted(x[2] for x in T if x[0]==b and x[1]==c) if False else VS[tag][b,c]:
                t=T[b,c,v]
                if b=='PSA' and v==1:
                    d=titles.get(c)
                    if d is None and c in TI and titles is not False: d,t=title(t,TI[c],RA[b,c,1][0][1])
                    if d: ch.append(['d',d])
                if not t: continue
                if b=='PSA' and c==119 and v%8==1 and (m:=re.match(r"[<\[]?([A-Za-z]+)[>\].]+\s*",t)): ch.append(['qa',m[1].title()]);t=t[m.end():]
                r,q=paint(t,(b,c,v),refs)
                if q<.12: lowq[tag].append(((b,c,v),round(q,2),r))
                ch.append(['p',v]+r)
            B[b].append(ch)
    return B
VS={}
def reg(tag,T):
    d=collections.defaultdict(list)
    for (b,c,v),t in T.items():
        if t: d[b,c].append(v)
    VS[tag]={k:sorted(x) for k,x in d.items()};return T
def layout(base,T,refs,tag,notes=False):
    B={};same=0
    for b in ids:
        B[b]=[]
        for c,ch in enumerate(base[b],1):
            frag=collections.defaultdict(list);v=0
            for i,bl in enumerate(ch):
                if bl[0] in HEAD: continue
                for x in bl[1:]:
                    if isinstance(x,int): v=x
                    elif v and not(isinstance(x,list) and x[0]=='n'):
                        t=x if isinstance(x,str) else x[1]
                        if t.strip():
                            if frag[v] and frag[v][-1][0]==i: frag[v][-1][1]+=t
                            else: frag[v].append([i,t])
            keep={v for v,f in frag.items() if key(''.join(x[1] for x in f))==key(T.get((b,c,v),'') )};put=collections.defaultdict(list);same+=len(keep)
            for v,f in frag.items():
                if v in keep or not T.get((b,c,v)): continue
                t=T[b,c,v];d=None
                r,q=paint(t,(b,c,v),refs)
                if q<.12: lowq[tag].append(((b,c,v),round(q,2),r))
                w=t.split();z=None
                if len(f)>1: z,_=cut(w,[x[1] for x in f])
                if not z: put[f[0][0]].append((v,r));continue
                pos=0;red=[]
                for x in r: n=len((x if isinstance(x,str) else x[1]).split());red+=[not isinstance(x,str)]*n
                for (a,e),x in zip(z,f):
                    o=[]
                    for q in range(a,e):
                        if o and isinstance(o[-1],list)==red[q]:
                            if red[q]: o[-1][1]+=' '+w[q]
                            else: o[-1]+=' '+w[q]
                        else:
                            if red[q]:
                                if o: o[-1]+=' '
                                o.append(['j',w[q]])
                            else: o.append((' ' if o else '')+w[q])
                    put[x[0]].append((v,o))
            out=[];v=0;done=set();first={v:f[0][0] for v,f in frag.items()};vs=VS[tag][b,c]
            for i,bl in enumerate(ch):
                if bl[0] in HEAD: out.append(bl);continue
                nb=[bl[0]];p=dict(put.get(i,[]));cv=v
                run=[]
                def emit(cv):
                    if cv in p and (i,cv) not in done:
                        done.add((i,cv));nb.extend(p[cv]);nb.append(' ') if isinstance(p[cv][-1],str) is False else None
                emit(cv)
                for x in bl[1:]:
                    if isinstance(x,int):
                        # verses only this version has go in before the next number
                        for y in vs:
                            if cv<y<x and y not in frag: r,_=paint(T[b,c,y],(b,c,y),refs);nb+=[y]+r+[' ']
                        cv=x
                        if T.get((b,c,x)): nb.append(x);emit(x)
                    elif cv in keep or cv==0:
                        if isinstance(x,list) and x[0]=='n' and not notes: continue
                        nb.append(x)
                v=cv
                if len(nb)>1: out.append(nb)
            for y in vs:
                if y>max(frag) : r,_=paint(T[b,c,y],(b,c,y),refs);out[-1]+=[' ',y]+r
            while out and out[-1][0] in HEAD: out.pop()
            B[b].append(out)
    print('  ',tag,'verses identical to base',same);return B
def txt(f,enc='utf-8-sig'):
    T={}
    for l in open(f,encoding=enc):
        m=re.match(r'(.+?) (\d+):(\d+)\t(.*)',l)
        if m and m[1] in by: T[by[m[1]],int(m[2]),int(m[3])]=ws(m[4])
    return T
def usfx(f,want=None):
    T=collections.defaultdict(str);s={'b':None,'c':0,'v':0}
    def w(e):
        t=e.tag
        if t=='book': s.update(b=e.get('id'),c=0,v=0)
        elif t=='c': s.update(c=int(e.get('id')),v=0)
        elif t=='v': s['v']=int(re.match(r'\d+',e.get('id'))[0])
        elif t=='ve': s['v']=0
        if t in('f','x'): return
        if s['v'] and e.text: T[s['b'],s['c'],s['v']]+=e.text
        for x in e:
            w(x)
            if s['v'] and x.tail: T[s['b'],s['c'],s['v']]+=x.tail
    w(E.parse(f).getroot());return {k:ws(t) for k,t in T.items()}
def stats(tag,B):
    sg=segs(B);n=lambda t:len(t.split());red=sum(n(x[1]) for s in sg.values() for x in s if x[0])
    ks=set(k for k in sg if k[2]);kk=set(RK);full=sum(map(len,B.values()))
    print(f'{tag}: chapters {full}, verses {len(ks)}, red words {red}, missing vs KJV {sorted(kk-ks)[:24]} ({len(kk-ks)}), extra {sorted(ks-kk)[:8]}, low-confidence red {len(lowq[tag])}')
    assert full==1189 and all(ch for b in B for ch in B[b])
def save(tag,B):
    os.makedirs(f'{S}/data/{tag}',exist_ok=True)
    for i in range(0,66,7):
        with open(f'{S}/data/{tag}/{i//7}.json','w') as f: json.dump({b:B[b] for b in ids[i:i+7]},f,ensure_ascii=False,separators=(',',':'))
