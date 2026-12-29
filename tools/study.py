import json,re,html,csv,os
A='/root/w/src/aq/';O='/root/w/site/study';os.makedirs(O,exist_ok=True)
idx=json.load(open('/root/w/site/data/index.json'));order=[m[0] for m in idx];byname={m[1]:m[0] for m in idx};byname['Psalm']='PSA';byname['Song of Songs']='SNG'
osis="Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess 1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev".split()
om=dict(zip(osis,order))
def plain(h):
    h=re.sub(r'<h\d[^>]*>(.*?)</h\d>',r'\n\1:\n',h,flags=re.S);h=re.sub(r'</(p|li)>','\n',h)
    return re.sub(r'\n\s*\n+','\n',re.sub(r'[ \t]+',' ',html.unescape(re.sub('<[^>]+>','',h)))).strip()
D={b:{'intro':'','n':[],'x':{},'w':{}} for b in order}
for i,b in enumerate(order):
    for x in json.load(open(f'{A}n/{i+1:02}.json')):
        m=re.match(r'(\d{8})(?:-(\d{8}))?',x['index_reference']);s=m[1];e=m[2] or s
        assert int(s[:2])==i+1 or int(s[:2])-1==i+1,(b,s)
        D[b]['n'].append([int(s[2:5]),int(s[5:]),int(e[2:5]),int(e[5:]),plain(x['content'])])
    D[b]['intro']=plain(json.load(open(f'{A}i/{i+1:02}.json'))[0]['content'])[:9000]
X={}
bad=set()
for l in open(A+'xr/cross_references.txt').read().split('\n')[1:]:
    p=l.split('\t')
    if len(p)<3: continue
    a=p[0].split('.');t=p[1].split('-');z=t[0].split('.')
    if a[0] not in om or z[0] not in om: bad.add(a[0]);continue
    r=f'{om[z[0]]}-{z[1]}-{z[2]}'
    if len(t)>1:
        q=t[1].split('.')
        if q[0]==z[0] and q[1]==z[1]: r+='-'+q[2]
    X.setdefault((om[a[0]],a[1]+':'+a[2]),[]).append((int(p[2]),r))
for (b,k),v in X.items(): D[b]['x'][k]=' '.join(r for n,r in sorted(v,reverse=True)[:8] if n>0)
skip=re.compile(r'^(Art|Conj|Prep|Prtcl|Pro|PPro|IPro|DPro|RelPro|Prtc|Interjection|DirObjM|Pronoun|Number)')
cur=None
seen=0
for r in csv.reader(open('/root/w/src/rl/bsb_tables.tsv',encoding='utf-8'),delimiter='\t',quoting=csv.QUOTE_NONE):
    if len(r)<19 or r[0]=='Heb Sort': continue
    if r[12]:
        m=re.match(r'(.+) (\d+):(\d+)$',r[12].strip()); cur=(byname[m[1]],m[2]+':'+m[3])
    en=re.sub(r'<[^>]+>','',r[18]).strip(' -[]{}.');st=(r[10] and 'H'+r[10]) or (r[11] and 'G'+r[11])
    if not cur or not en or en in('vvv','. . .') or not st or skip.match(r[8]): continue
    D[cur[0]]['w'].setdefault(cur[1],[]).append([en,r[5].strip(),r[7].strip(),st]);seen+=1
for b in order: json.dump(D[b],open(f'{O}/{b}.json','w'),ensure_ascii=False,separators=(',',':'))
print(bad,seen,D['JHN']['w']['3:16'],D['JHN']['x']['3:16'],[n for n in D['JHN']['n'] if n[0]==3 and n[1]<=16<=n[3]]);print({b:sum(1 for x in D[b]['w']) for b in('GEN','PSA','REV')});print(D['RUT']['intro'][:600])
