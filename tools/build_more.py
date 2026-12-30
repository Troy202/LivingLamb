import os;exec(open(os.path.dirname(os.path.abspath(__file__))+'/more.py').read())
OLD=[RK,RA,RW]
def tidy(T): return {k:ws(t) for k,t in T.items() if k[0] in name and 1<=k[1]<=len(KJV[k[0]]) and ws(t)}
# Modern
t=txt(V+'/pdb/MSB.txt');B=layout(BSB,reg('msb',tidy(t)),[RB,RW,RK],'msb');stats('msb',B);save('msb',B)
NC=dict(zip('Gen Exo Lev Num Deu Jos Jdg Rth 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezr Neh Est Job Psa Pro Ecc Son Isa Jer Lam Eze Dan Hos Joe Amo Oba Jon Mic Nah Hab Zep Hag Zec Mal Mat Mar Luk Joh Act Rom 1Co 2Co Gal Eph Phi Col 1Th 2Th 1Ti 2Ti Tit Phm Heb Jam 1Pe 2Pe 1Jn 2Jn 3Jn Jud Rev'.split(),ids))
NC['Jas']='JAS';t={}
for f in glob.glob(V+'/nheb/*/*.txt'):
    for l in open(f,encoding='utf8'):
        m=re.match(r'(\w+) (\d+):(\d+)\s+(.*)',l)
        if m: t[NC[m[1]],int(m[2]),int(m[3])]=ws(m[4])
# the source runs a few words together ("isfor"); part them when both halves are words and the whole is not
voc=collections.Counter(w for x in (RW,RA,RB,RK) for s in x.values() for w in re.findall(r"[a-z]+",' '.join(y[1] for y in s)));own=collections.Counter(w for x in t.values() for w in re.findall(r'[a-z]+',x));parted=[]
SMALL=set('and the is are or than nor to for of they he with that will who as in shall more has those my your his you when but from forty lying according them'.split())
def part(m):
    w=m[0]
    if voc[w] or own[w]>2 or len(w)<5: return w
    c=[(min(voc[w[:i]],voc[w[i:]]),i) for i in range(2,len(w)-1)];q=max(c)
    # both halves must be everyday words, one of them a small one
    if q[0]<150: return w
    if w[q[1]:] not in SMALL and w[:q[1]] not in('and','but','the') or w[:q[1]] in('un','li','at','over','any'): return w
    parted.append(w[:q[1]]+'|'+w[q[1]:]);return w[:q[1]]+' '+w[q[1]:]
t={k:re.sub(r"(?<![\w'’-])[a-z]+(?![\w'’-])",part,x) for k,x in t.items()};print('   nheb parted',parted)
# 299 opening quotes are typed as closing ones in the source
t={k:re.sub(r'(^|\s)”(?=\w)',r'\1“',x) for k,x in t.items()}
t=reg('nheb',tidy(t));ti={}
for c,ch in enumerate(WEB['PSA'],1):
    d=next((bl[1] for bl in ch if bl[0]=='d'),None)
    if d and c!=119: ti[c],t['PSA',c,1]=title(t['PSA',c,1],d,RW['PSA',c,1][0][1])
B=layout(WEB,t,[RW,RA,RK],'nheb')
for c,ch in enumerate(B['PSA'],1):
    for bl in ch:
        if bl[0]=='d' and c in ti: bl[1:]=[ti[c]] if ti[c] else []
    ch[:]=[bl for bl in ch if len(bl)>1 or bl[0]=='b']
stats('nheb',B);save('nheb',B);print('   nheb titles missing',[c for c in ti if not ti[c]])
# LSV
t={};ti={}
for f in glob.glob(V+'/lsv/PSFM/*.sfm'):
    b=re.search(r'-([0-9A-Z]{3})\.p\.sfm',f)[1]
    if b not in name: continue
    c=0;k=None
    for l in open(f,encoding='utf8'):
        l=re.sub(r'\\qac \S\\qac\*','',l);l=re.sub(r'\\fig .*?\\fig\*','',l)
        m=re.match(r'\\c (\d+)',l)
        if m: c=int(m[1]);k=None;continue
        d=re.match(r'\\d (.*)',l)
        l=re.sub(r'\\nd (.*?)\\nd\*',lambda m:m[1].upper() if m[1].lower()=='yhwh' else m[1],l)
        if d and b=='PSA': ti[c]=ws(re.sub(r'\\\w+\*? ?','',d[1]));continue
        m=re.match(r'\\v (\d+) (.*)',l)
        if m: k=b,c,int(m[1]);t[k]=''
        elif re.match(r'\\(p|m|b|q\d?)\b',l) or not l.startswith('\\'): m=re.match(r'(?:\\\w+ ?)?(.*)',l)
        else: k=None if not l.startswith('\\') else k;continue
        if k: t[k]+=' '+re.sub(r'\\\w+\*? ?','',m[2] if m.re.groups==2 else m[1])
B=lines(reg('lsv',tidy(t)),[RA,RK,RW],'lsv',{c:ti.get(c,'') for c in range(1,151)});stats('lsv',B);save('lsv',B)
# Classic, literal and plain
def fix_marks(T,a,z):
    ti={}
    for (b,c,v),t in list(T.items()):
        if b=='PSA' and v==1:
            m=re.match(re.escape(a)+'(.*?)'+re.escape(z)+r'\s*(.*)',t)
            ti[c]=ws(m[1]) if m else ''
            if m: T[b,c,v]=m[2]
    return ti
for tag,f in(('ylt','YLT'),('rv','ERV')):
    t=txt(f'{V}/pdb/{f}.txt');t={k:re.sub(r'^BOOK [IVX]+\.?\s+','',x).replace('up_ ','up ') for k,x in t.items()}
    B=lines(reg(tag,tidy(t)),OLD,tag);stats(tag,B);save(tag,B)
t=txt(V+'/pdb/DARBY.txt');ti=fix_marks(t,'{','}');B=lines(reg('dby',tidy(t)),OLD,'dby',ti);stats('dby',B);save('dby',B)
t=usfx(V+'/ob/eng-bbe.usfx.xml');x=' <A Psalm. Of Asaph.>';assert t['PSA',72,20].endswith(x);t['PSA',72,20]=t['PSA',72,20][:-len(x)];t['PSA',73,1]=t['PSA',73,1] if t['PSA',73,1][0]=='<' else x.strip()+' '+t['PSA',73,1];ti=fix_marks(t,'<','>');t['PSA',119,1]=ti[119]+'. '+t['PSA',119,1];ti[119]='';B=lines(reg('bbe',tidy(t)),OLD,'bbe',ti);stats('bbe',B);save('bbe',B)
# Geneva 1599: chapter files
t={}
for f in glob.glob(V+'/gnv/*/*/data'):
    p=f.split('/');b=by.get(p[-3]);k=None
    if not b: 
        if p[-2]=='1': print('   gnv skipped',p[-3])
        continue
    for l in open(f,encoding='utf8'):
        m=re.match(r'\\v (\d+)\S* (.*)',l)
        if m: k=b,int(p[-2]),int(m[1]);t[k]=m[2]
        elif k and not l.startswith('\\'): t[k]+=' '+l
        elif k and re.match(r'\\q',l): t[k]+=' '+re.sub(r'\\\w+\*? ?','',l)
t={k:re.sub(r'\\\w+\*?','',x) for k,x in t.items()}
g2=txt(V+'/pdb/GENEVA.txt');print('   gnv filled from the second copy',len([k for k in g2 if not t.get(k) and g2[k]]));t={**g2,**{k:x for k,x in t.items() if ws(x)}}
B=lines(reg('gnv',tidy(t)),OLD,'gnv');stats('gnv',B);save('gnv',B)
json.dump({k:v for k,v in lowq.items()},open('/tmp/lowq.json','w'),ensure_ascii=False)
