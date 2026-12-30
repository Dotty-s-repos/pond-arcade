from solver import analyze
import json
from pathlib import Path
levels=json.loads(Path('levels.json').read_text())
out=[]
for l in levels:
    a=analyze(l['rows'],[tuple(p) for p in l['starts']]);w=len(l['rows'][0])
    index=lambda p:p[1]*w+p[0]
    key=lambda s:str(s[1])+':'+','.join(map(str,sorted(index(p) for p in s[0])))
    cases={key(s):{'remaining':a['remaining'].get(s),'actions':sorted([['wait' if action is None else str(index(action[0]))+'>'+str(index(action[1])),key(t)] for t,action in adj])} for s,adj in a['graph'].items()}
    out.append(dict(best=a['best'],count=a['count'],states=a['states'],edges=a['edges'],dead=a['dead'],cases=cases,path=a['path']))
Path('oracle.json').write_text(json.dumps(out,separators=(',',':'),sort_keys=True)+'\n')
for a in out:print({k:a[k] for k in ['best','count','states','edges','dead']})
