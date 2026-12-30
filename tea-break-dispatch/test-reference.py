from collections import deque,defaultdict
import json,random
from pathlib import Path
p=Path(__file__).parent; cards=json.loads((p/'cards.json').read_text());rng=random.Random(151)
# 3x3 complete assignments with three fixed special tiles; remaining 6 vary among ground/hill/tea/wall.
from itertools import product
for tail in product('.^B#',repeat=6):
 a=['S',*tail[:3],'P',*tail[3:],'G'];cards.append({'name':'tiny','capacity':3,'rows':[''.join(a[i:i+3]) for i in range(0,9,3)]})
for i in range(256):
 w=rng.randint(3,8);h=rng.randint(3,8);a=rng.choices('.^B#',k=w*h)
 for at,k in zip(rng.sample(range(w*h),3),'SPG'):a[at]=k
 cards.append({'name':'mixed','capacity':rng.randint(2,8),'rows':[''.join(a[j:j+w]) for j in range(0,len(a),w)]})
# reverse reachable goal distances and exact route counts; separate forward traversal for walk-only distance.
def truth(c):
 r=c['rows'];C=c['capacity'];tiles={(x,y):t for y,row in enumerate(r) for x,t in enumerate(row) if t!='#'}
 start=next(k for k,t in tiles.items() if t=='S');end=next(k for k,t in tiles.items() if t=='G')
 neighbors={k:[(k[0]+dx,k[1]+dy) for dx,dy in ((0,1),(0,-1),(1,0),(-1,0)) if (k[0]+dx,k[1]+dy) in tiles] for k in tiles}
 rev=defaultdict(list); goals=[]
 for xy,t in tiles.items():
  for e in range(C+1):
   for b in range(2):
    u=(*xy,e,b)
    if xy==end and b:goals.append(u);continue
    for vxy in neighbors[xy]:
     cost=1+(tiles[vxy]=='^')
     if e>=cost:rev[(*vxy,e-cost,int(b or tiles[vxy]=='P'))].append(u)
    if t=='B' and e<C:rev[(*xy,C,b)].append(u)
 q=deque(goals);dist={g:0 for g in goals};cnt={g:1 for g in goals}
 while q:
  v=q.popleft()
  for u in rev[v]:
   if u not in dist:dist[u]=dist[v]+1;cnt[u]=0;q.append(u)
   if dist[u]==dist[v]+1:cnt[u]+=cnt[v]
 s=(*start,C,0)
 # unbudgeted route is shortest S->P + P->G via ordinary walks.
 def walk(a,b):
  q=deque([(a,0)]);seen={a}
  while q:
   u,d=q.popleft()
   if u==b:return d
   for v in neighbors[u]:
    if v not in seen:seen.add(v);q.append((v,d+1))
 parcel=next(k for k,t in tiles.items() if t=='P');a,b=walk(start,parcel),walk(parcel,end)
 return {'turns':dist.get(s),'shortest':str(cnt.get(s,0)),'noBudget':None if a is None or b is None else a+b}
results=[[c,truth(c)] for c in cards];(p/'fixtures.json').write_text(json.dumps(results,separators=(',',':'))+'\n')
from collections import Counter
print(len(results),Counter('unreachable' if r['turns'] is None else 'unique' if r['shortest']=='1' else 'multiple' for _,r in results))
