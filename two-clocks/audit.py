"""Enumerate every labeled pair of closed routes and independently optimize by subsets."""
import json
from itertools import permutations, combinations
from collections import Counter
from pathlib import Path

HERE=Path(__file__).parent
MAP=json.loads((HERE/'map.json').read_text())
P=[tuple(p['xy']) for p in MAP['points']]
D=[[sum(abs(a-b) for a,b in zip(p,q)) for q in P] for p in P]
def length(route):
    return sum(D[a][b] for a,b in zip((0,)+route,route+(0,)))
def result(a,b):
    x,y=length(a),length(b)
    return max(x,y),x+y
counts=Counter()
witness={}
full=0
for perm in permutations(range(1,8)):
    for n in range(2,6):
        a,b=perm[:n],perm[n:]
        if 1 not in a or 2 not in b: continue
        key=result(a,b)
        full+=1
        counts[key]+=1
        witness.setdefault(key,[a,b])

def nondominated(keys):
    return sorted(k for k in keys if not any(
        j!=k and j[0]<=k[0] and j[1]<=k[1] for j in keys))
front=nondominated(counts)
# Independent subset assignment lower bound using dynamic programming, not permutations.
def held_karp(visits):
    mask=sum(1<<i for i in visits)
    dp={}
    for i in visits: dp[(1<<i,i)]=D[0][i]
    for n in range(2,len(visits)+1):
        for s in combinations(visits,n):
            sm=sum(1<<i for i in s)
            for i in s:
                dp[(sm,i)]=min(dp[(sm^(1<<i),j)]+D[j][i] for j in s if j!=i)
    return min(dp[(mask,i)]+D[i][0] for i in visits)
by_subset=[]
for n in range(1,5):
    for s in combinations(range(3,8),n):
        a=(1,)+s
        b=tuple(i for i in range(1,8) if i not in a)
        x,y=held_karp(a),held_karp(b)
        by_subset.append((max(x,y),x+y))
assert nondominated(set(by_subset))==front
assert full==sum(counts.values())
assert front==[(18,36),(20,32),(26,30)]
report={'full_routes':full,'assignments':len(by_subset),'distinct_cost_pairs':len(counts),
 'histogram':{f'{k[0]},{k[1]}':v for k,v in sorted(counts.items())},
 'frontier':[{'finish':k[0],'travel':k[1],'count':counts[k],
   'witness':witness[k]} for k in front]}
(HERE/'report.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='histogram'},indent=2))
