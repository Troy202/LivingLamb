# Packs the British narrators for the site: python pack_gb.py <site folder with raw audio> <output folder>
import json,os,base64,shutil,sys
S,O=sys.argv[1]+'/audio',sys.argv[2]+'/audio'
for v in('clare','alban'):
    j={}
    for p in('verses','chapters','late'):
        f=f'{S}/{v}.{p}.json'
        if os.path.exists(f): j|={k:x for k,x in json.load(open(f)).items() if '-' in k}
    assert len(j)==11,(v,list(j))
    os.makedirs(f'{O}/{v}',exist_ok=True)
    for p in range(10): json.dump([base64.b64encode(open(f'{S}/{v}/v{p*10+i}.mp3','rb').read()).decode() for i in range(10)],open(f'{O}/{v}/verses-{p}.json','w'))
    for k in j: shutil.copy(f'{S}/{v}/{k}.mp3',f'{O}/{v}/')
    for o in(f'{O}/{v}.json',f'{S}/{v}.json'): json.dump(j,open(o,'w'),separators=(',',':'))
    print(v,len(j),sum(x['d'] for x in j.values())/60)
