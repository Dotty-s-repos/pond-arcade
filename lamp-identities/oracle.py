"""Independent exhaustive strategy oracle using explicit tuple worlds."""
import json, itertools, subprocess, functools, hashlib
c=json.loads(subprocess.check_output(["node","-e","console.log(JSON.stringify(require('./model').CASES))"],text=True))
rows=[]
for k,case in enumerate(c):
 v=case["vectors"];n=len(v)
 @functools.lru_cache(None)
 def possible(worlds,budget):
  if len(worlds)<=1:return True
  if budget==0:return False
  for j in range(3):
   groups=[tuple(i for i in worlds if v[i][j]==x) for x in range(4)]
   if all(possible(g,budget-1) for g in groups if g):return True
  return False
 def depth(w):return next(d for d in range(4) if possible(w,d))
 for mask in range(1<<n):
  w=tuple(i for i in range(n) if mask&(1<<i))
  fixed=next(t for t in range(4) if any(len({tuple(v[i][j] for j in js) for i in w})==len(w) for js in itertools.combinations(range(3),t)))
  worst=[0 if len(w)<=1 else (1+max(depth(tuple(i for i in w if v[i][j]==x)) for x in range(4)) if len({v[i][j] for i in w})>1 else -1) for j in range(3)]
  rows.append([k,mask,depth(w),fixed,*worst])
print(len(rows), "candidate subsets", hashlib.sha256(json.dumps(rows,separators=(",",":")).encode()).hexdigest())
