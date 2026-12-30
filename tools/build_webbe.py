import os,re,collections;import xml.etree.ElementTree as E;exec(open(os.path.dirname(os.path.abspath(__file__))+'/more.py').read())
# British edition of the WEB, with its own red letters and paragraphs
WE={};root=E.parse(V+'/ob/eng-gb-webbe.usfx.xml').getroot();unk=collections.Counter()
ALT=dict(zip("JOS JDG".split(),"JOS JDG".split()))
for bk in root.iter('book'):
    b=bk.get('id')
    if b not in name: continue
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
        elif t in('add','qs','k','it','ref','fl','bk','w','fq','fqa'):
            put(e.text)
            for x in e: walk(x);put(x.tail)
        elif t in('ve','x','id','h','toc','ide','cl','cp','vp'): pass
        else: unk[t]+=1
    for e in bk: walk(e);(put(e.tail) if e.tail and e.tail.strip() else None)
    for i,c in enumerate(chs): chs[i]=[x for x in c if len(x)>1 or x[0]=='b']
    for c in chs:
        while c and c[0]==['b']: c.pop(0)
        while c and c[-1]==['b']: c.pop()
    WE[b]=chs
stats('webbe',WE);save('webbe',WE);print('unknown tags',unk)
