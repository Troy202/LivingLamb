import os;exec(open(os.path.dirname(os.path.abspath(__file__))+'/more.py').read())
OLD=[RK,RA,RW]
# Douay-Rheims: from the Vulgate's numbering to the numbering the other versions use
d=usfx(V+'/ob/eng-dra.usfx.xml');T={}
def flow(b): return [(c,v,x) for (bb,c,v),x in sorted((k,x) for k,x in d.items() if k[0]==b) if x]
def psalms():
    f=flow('PSA');by_=collections.defaultdict(list)
    for c,v,x in f: by_[c].append(x)
    H={}
    for c in range(1,9):H[c]=by_[c]
    H[9],H[10]=by_[9][:21],by_[9][21:]
    for c in range(10,113):H[c+1]=by_[c]
    H[114],H[115]=by_[113][:8],by_[113][8:];H[116]=by_[114]+by_[115]
    for c in range(116,146):H[c+1]=by_[c]
    H[147]=by_[146]+by_[147]
    for c in(148,149,150):H[c]=by_[c]
    return H
B0=set(STOP)
bagc={}
def bag(a):
    if a not in bagc: bagc[a]={stem(x):(.3 if x in STOP else 1) for x in a.split()}
    return bagc[a]
def sim(p,q):
    A={};C={}
    for x in p:A.update(bag(x))
    for x in q:C.update(bag(x))
    s=sum(w for k,w in A.items() if k in C);return s/max(1,sum(A.values())+sum(C.values())-s)
def align(src,tgt):
    # src: DRA verse texts in order; tgt: [(key, KJV text)]. Steps 1-1, 2-1, 1-2, 0-1, 1-0
    n,m=len(src),len(tgt);INF=-1e9;D={(0,0):(0,None)}
    for i in range(n+1):
        for j in range(max(0,int(i*m/max(1,n))-12),min(m,int(i*m/max(1,n))+12)+1):
            if (i,j)==(0,0): continue
            b=(INF,None)
            for di,dj in((1,1),(2,1),(1,2),(1,0),(0,1)):
                p=D.get((i-di,j-dj))
                if not p: continue
                if di and dj: g=sim(src[i-di:i],[x[1] for x in tgt[j-dj:j]])*(di+dj)/2-(.12 if di+dj>2 else 0)
                else: g=-.05 if dj else -.6
                if p[0]+g>b[0]: b=(p[0]+g,(di,dj))
            if b[1]: D[i,j]=b
    i,j=n,m;out=[]
    while (i,j)!=(0,0): di,dj=D[i,j][1];out.append((src[i-di:i],tgt[j-dj:j]));i-=di;j-=dj
    return out[::-1]
drop=[];joined=[];tid={}
KT=lambda b:{k:' '.join(x[1] for x in s) for k,s in RK.items() if k[0]==b}
for b in ids:
    kt=KT(b)
    if b=='PSA':
        H=psalms();jobs=[(H[c],[(k,kt[k]) for k in sorted(kt) if k[1]==c],c) for c in H]
    else:
        f=flow(b)
        if b=='EST': f=[x for x in f if (x[0],x[1])<=(10,3)]
        if b=='DAN': f=[x for x in f if x[0]<13 and not(x[0]==3 and 24<=x[1]<=90)]
        cs=collections.Counter(x[0] for x in f);ck=collections.Counter(k[1] for k in kt)
        # chapters with the same count go verse for verse; neighbours that differ are matched together
        g=[]
        for c in sorted(ck):
            if cs[c]!=ck[c] and g and g[-1][-1]==c-1 and cs[c-1]!=ck[c-1]: g[-1].append(c)
            else: g.append([c])
        jobs=[([x[2] for x in f if x[0] in q],[(k,kt[k]) for k in sorted(kt) if k[1] in q],0) for q in g]
    for s,tg,pc in jobs:
        if len(s)==len(tg) and not pc: z=[([x],[y]) for x,y in zip(s,tg)]
        else:
            if pc:
                n=len(s)-len(tg);tt=[]
                if pc in(20,56,72,100,109): tt=[s[0]];s=s[1:]
                elif pc in TI and n>0: tt=s[:min(n,2)];s=s[len(tt):]
                elif pc in TI:
                    a,r=title(s[0],TI[pc],tg[0][1])
                    if a: tt=[a];s=[r]+s[1:]
                tid[pc]=ws(' '.join(tt))
            z=align(s,tg)
        for x,y in z:
            if not y:
                if pc and not any(k[0]=='PSA' and k[1]==pc for k in T): tid[pc]=ws(tid[pc]+' '+x[0])
                else: T[last]=ws(T[last]+' '+x[0]);drop.append((last,x[0][:60]))
                continue
            if not x: continue
            last=y[0][0];T[last]=ws(' '.join(x))
            if len(y)>1: joined.append(y[1][0])
print('   dra: source verses appended to the one before',len(drop),drop[:12]);print('   dra: verses printed with the one before',len(joined),joined[:60])
B=lines(reg('dra',T),OLD,'dra',{c:tid.get(c,'') for c in range(1,151)});stats('dra',B);save('dra',B)
json.dump({k:v for k,v in lowq.items()},open('/tmp/lowd.json','w'),ensure_ascii=False)

n0=sum(len(x.split()) for k,x in d.items() if k[0] in name and not(k[0]=='EST' and k[1:]>(10,3)) and not(k[0]=='DAN' and (k[1]>12 or k[1]==3 and 24<=k[2]<=90)));n1=sum(len((x if isinstance(x,str) else x[1]).split()) for b in B for ch in B[b] for bl in ch for x in bl[1:] if not isinstance(x,int))
print('words in',n0,'out',n1);print([(c,tid[c]) for c in sorted(tid) if tid[c]][::9]);print([(c) for c in TI if not tid.get(c)])
for k in(('PSA',23,1),('PSA',51,1),('PSA',10,1),('PSA',147,12),('DAN',3,24),('DAN',4,1),('MAT',5,4),('JOB',41,1),('NUM',13,1),('REV',22,21)): print(k,T[k][:110])
