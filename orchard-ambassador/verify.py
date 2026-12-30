"""Independent exhaustive oracle: measure direct four-turn performances by count and runs."""
from itertools import product
import json, pathlib
builds=[list(b) for b in product(range(1,6),repeat=3) if sum(b)==8]
weights=[(3,2,1),(1,3,2),(2,1,3)]
targets=[[34,34,30],[30,42,31],[26,38,45]]
def score(b,w,p):
    counts=[p.count(a) for a in range(3)]
    repeated=[sum(p[i-1]==p[i]==a for i in range(1,len(p))) for a in range(3)]
    return sum((counts[a]-repeated[a])*b[a]*w[a]+repeated[a]*(b[a]*w[a]//2)+3*bool(counts[a]) for a in range(3))
paths=[list(p) for n in range(5) for p in product(range(3),repeat=n)]
records=[]; wins=[[] for _ in targets]
for b in builds:
    bests=[]
    for k,w in enumerate(weights):
        values={tuple(p):score(b,w,p) for p in paths}
        full={p:v for p,v in values.items() if len(p)==4}
        bests.append(max(full.values()))
        for p,v in values.items():
            best=max(x for q,x in full.items() if q[:len(p)]==p)
            records.append([b,k,list(p),v,best])
    for i,t in enumerate(targets):
        if all(a>=c for a,c in zip(bests,t)):wins[i].append(b)
assert wins==[[[3,3,2]],[[1,4,3]],[[1,2,5]]], wins
print('builds',len(builds),'prefixes',len(paths),'records',len(records),'unique solutions',wins)
pathlib.Path('oracle.json').write_text(json.dumps({'records':records,'wins':wins},separators=(',',':')))
