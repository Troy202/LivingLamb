import re,json,os,glob,xml.etree.ElementTree as ET
OUT='site/data'; os.makedirs(OUT,exist_ok=True)
order="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split()
# format: book = [chapter,...]; chapter = [block,...]; block=[style, run,...]; run = "text" | n (verse number) | ["j",text] | ["n",note text] | ["i",text]
meta=[];total=0;red=0
for b in order:
    root=ET.fromstring(open(f'src/rl/bsb/USX_1/{b}.usx',encoding='utf-8-sig').read())
    chs=[];cur=None;name='';vc=[];words=0;cw=[]
    for el in root:
        st=el.get('style')
        if el.tag=='chapter':
            if el.get('number'): cur=[];chs.append(cur);vc.append(0);cw.append(0)
            continue
        if el.tag!='para': 
            if el.tag!='book': print('tag',b,el.tag)
            continue
        if cur is None:
            if st=='h': name=''.join(el.itertext())
            continue
        blk=[st]
        def add(t,k):
            if not t: return
            t=re.sub(r'\s+',' ',t)
            if k=='t':
                if len(blk)>1 and isinstance(blk[-1],str): blk[-1]+=t
                else: blk.append(t)
            else:
                if len(blk)>1 and isinstance(blk[-1],list) and blk[-1][0]==k: blk[-1][1]+=t
                else: blk.append([k,t])
        # keep first index a style: guard so text never merges into it
        def walk(e,k):
            global red
            if e.tag=='verse':
                if e.get('number'):
                    n=e.get('number'); blk.append(int(n)); vc[-1]=max(vc[-1],int(n))
            elif e.tag=='note':
                add(re.sub(r'^\s*\d+:\d+[\d–, -]*\s*','',re.sub(r'\s+',' ',''.join(e.itertext()))).strip(),'n')
            else:
                s=e.get('style'); k2='j' if s=='wj' else k
                if s in('qa','fv','pc') and 0: pass
                add(e.text,k2)
                for c in e: walk(c,k2); add(c.tail,k2)
        add((el.text or '').lstrip(),'t')
        for c in el:
            walk(c,'t'); add(c.tail,'t')
        if len(blk)>1 and isinstance(blk[-1],str): blk[-1]=blk[-1].rstrip()
        if blk[-1]=='' : blk.pop()
        cur.append(blk)
        w=sum(len((r if isinstance(r,str) else r[1] if r[0]=='j' else '').split()) for r in blk[1:] if not isinstance(r,int))
        if st not in('s1','s2','ms','d','qa'): cw[-1]+=w
        red+=sum(1 for r in blk[1:] if isinstance(r,list) and r[0]=='j')
    name={'Psalm':'Psalms'}.get(name,name)
    json.dump(chs,open(f'{OUT}/{b}.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    meta.append([b,name,vc,cw]);total+=sum(vc)
json.dump(meta,open(f'{OUT}/index.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(meta),sum(len(m[2]) for m in meta),total,red,sum(sum(m[3]) for m in meta)); print([m[1] for m in meta])
