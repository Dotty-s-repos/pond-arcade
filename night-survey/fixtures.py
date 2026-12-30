from reference import solve,d
from itertools import product
import json,random
fixtures=[]
# All pairs of 2×2 snapshots: each cell is empty, seen or hidden.
frames=[dict(seen=[i for i,x in enumerate(v) if x==1],hidden=[i for i,x in enumerate(v) if x==2]) for v in product(range(3),repeat=4)]
for a,b in product(frames,repeat=2):
 f=[a,b];fixtures.append([2,2,f,solve(2,2,f)['counts']])
rng=random.Random(27052)
for i in range(512):
 w,h=rng.choice([(3,3),(4,3)])
 f=[]
 for _ in range(3):
  hidden=rng.sample(range(w*h),rng.randint(1,4));visible=[j for j in range(w*h) if j not in hidden]
  seen=rng.sample(visible,rng.randint(0,min(3,len(visible))))
  f.append(dict(seen=sorted(seen),hidden=sorted(hidden)))
 fixtures.append([w,h,f,solve(w,h,f)['counts']])
(d/'fixtures.json').write_text(json.dumps(fixtures,separators=(',',':'))+'\n')
print(len(fixtures),'independent cases')
