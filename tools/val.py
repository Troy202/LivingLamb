exec(open('/root/w/more.py').read())
# How well does the red-letter matching do on versions whose own red letters are known?
for nm,true,refs in(('WEB from KJV+ASV',RW,[RK,RA]),('BSB from WEB+KJV',RB,[RW,RK]),('ASV from WEB',RA,[RW]),('KJV from WEB',RK,[RW])):
    tot=bad=vb=vn=0;ex=[]
    for k,s in true.items():
        t=ws(' '.join(x[1] for x in s))
        if not any(r.get(k) and any(x[0] for x in r[k]) for r in refs+[true]): continue
        flag=[x[0] for x in s for _ in x[1].split()];w=[y for x in s for y in x[1].split()]
        r,q=paint(' '.join(w),k,refs);f2=[not isinstance(x,str) for x in r for _ in (x if isinstance(x,str) else x[1]).split()]
        d=sum(a!=b for a,b in zip(flag,f2));tot+=len(flag);bad+=d;vn+=1
        if d: vb+=1;ex.append((k,round(q,2),d))
    print(nm,'verses',vn,'with any difference',vb,'words wrong',round(100*bad/tot,2),'%',ex[:16])
