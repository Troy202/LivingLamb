import json,glob
n=0
for f in glob.glob('site/data/???.json'):
    chs=json.load(open(f));ch=False
    for c in chs:
        for b in c:
            for i in range(2,len(b)):
                if isinstance(b[i],str) and b[i][:1] in '”’' and b[i]:
                    j=i-1
                    while j>0 and isinstance(b[j],list) and b[j][0]=='n': j-=1
                    if isinstance(b[j],list) and b[j][0]=='j':
                        b[j][1]+=b[i][0]; b[i]=b[i][1:]; n+=1; ch=True
            if ch: b[:]=[x for x in b if x!='']
    if ch: json.dump(chs,open(f,'w'),ensure_ascii=False,separators=(',',':'))
print(n)
