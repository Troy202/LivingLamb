import json
L="""JHN 3 16|GEN 1 1|PSA 23 1-3|PHP 4 13|JER 29 11|ROM 8 28|ISA 40 31|JHN 14 6|PRO 3 5-6|MAT 11 28|JOS 1 9|PSA 46 1|ROM 8 38-39|2CO 5 17|GAL 5 22-23|EPH 2 8-9|PSA 119 105|MAT 5 16|JHN 8 12|HEB 11 1|1CO 13 4|ISA 41 10|PSA 27 1|LAM 3 22-23|MAT 6 33|JHN 1 1|JHN 1 14|ROM 5 8|PHP 4 6-7|1JN 4 19|PSA 34 8|MIC 6 8|ZEP 3 17|JHN 11 25|MAT 28 20|REV 21 4|PSA 121 1-2|ROM 12 2|JAS 1 5|1PE 5 7|HEB 13 8|JHN 15 5|PSA 139 14|ISA 53 5|COL 3 23|2TI 1 7|PSA 91 1-2|JHN 10 11|MAT 7 7|DEU 31 6|EPH 3 20|1JN 1 9|PSA 19 1|ISA 9 6|LUK 2 11|MAT 5 9|JHN 14 27|ROM 15 13|GAL 2 20|PSA 118 24|NEH 8 10|HEB 4 16|EPH 6 10-11|JHN 13 34|PSA 51 10|REV 3 20|1CO 10 13|ISA 26 3|PSA 37 4|2CO 12 9|HAB 3 19|MAT 19 26|ROM 10 9|LUK 6 31|PRO 18 10|COL 1 17|PSA 103 11-12|JAS 4 8|TIT 3 5|JHN 16 33|NUM 6 24-26|EXO 14 14|1TH 5 16-18|HEB 12 1-2|MAT 5 3|PSA 16 11|ISA 43 2|LUK 19 10|ROM 6 23|JHN 8 36|PSA 145 18|MRK 10 45|1PE 2 9|2CO 4 18|DEU 6 5|LUK 1 37|PSA 62 1-2|ACT 1 8|JHN 20 29|REV 22 20"""
out=[]
for r in L.split('|'):
    b,c,v=r.split();a,z=(v.split('-')+[v])[:2] if '-' in v else (v,v)
    chs=json.load(open(f'site/data/{b}.json'))[int(c)-1]; runs=[];cur=0
    for bl in chs:
        if bl[0] in('s1','s2','ms','qa','d','qr'): 
            for x in bl[1:]:
                if isinstance(x,int):cur=x
            continue
        if runs and runs[-1][1][-1:]!=' ': runs.append(['t',' '])
        for x in bl[1:]:
            if isinstance(x,int): cur=x;continue
            if not int(a)<=cur<=int(z): continue
            if isinstance(x,str): runs.append(['t',x])
            elif x[0]=='j': runs.append(['j',x[1]])
    m=[]
    for k,t in runs:
        if m and (m[-1][0]==k or not t.strip()): m[-1][1]+=t
        elif t.strip() or m: m.append([k,t])
    if m: m[0][1]=m[0][1].lstrip(); m[-1][1]=m[-1][1].rstrip()
    m=[x for x in m if x[1].strip()]
    out.append([b,int(c),int(a),int(z),m])
json.dump(out,open('site/data/votd.json','w'),ensure_ascii=False,separators=(',',':'))
for o in out: print(o[0],o[1],o[2],''.join(('*' if k=='j' else '')+t for k,t in o[4])[:200])
print(len(out))
