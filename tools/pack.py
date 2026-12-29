import json,os,base64,shutil
S='/root/w/site/audio'; O='/home/user/l/audio'; new=[]
shutil.rmtree(O,ignore_errors=True)
for v in('grace','silas'):
    os.makedirs(f'{O}/{v}'); j=json.load(open(f'{S}/{v}.json'))
    for p in range(10): json.dump([base64.b64encode(open(f'{S}/{v}/v{p*10+i}.mp3','rb').read()).decode() for i in range(10)],open(f'{O}/{v}/verses-{p}.json','w'))
    ch={k:x for k,x in j.items() if '-' in k}
    for k in ch: shutil.copy(f'{S}/{v}/{k}.mp3',f'{O}/{v}/')
    json.dump(ch,open(f'{O}/{v}.json','w'),separators=(',',':')); print(v,list(ch))
