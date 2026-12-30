"""Independent exact reference: every cut inventory and every possible plate recipe."""
from functools import lru_cache
from pathlib import Path
import json,math
D=Path(__file__).resolve().parent
def allocations(total,n):
 if n==1:yield (total,);return
 for k in range(total+1):
  for tail in allocations(total-k,n-1):yield (k,*tail)
def reference(n):
 cuts=[k for k in range(2,n+1) if n%k==0];sizes=[n//k for k in cuts]
 def patterns(t,i):
  if i==len(sizes):
   if t==0:yield ()
   return
  for count in range(t//sizes[i]+1):
   for rem in patterns(t-count*sizes[i],i+1):yield (count,*rem)
 recipes=tuple(patterns(n-1,0))
 @lru_cache(None)
 def pack(counts):
  if not any(counts):return ()
  # Anchor largest available portion to reduce symmetric choices.
  first=next(i for i,c in enumerate(counts) if c)
  for recipe in recipes:
   if not recipe[first] or any(a>b for a,b in zip(recipe,counts)):continue
   result=pack(tuple(b-a for a,b in zip(recipe,counts)))
   if result is not None:return (recipe,)+result
  return None
 rows=[]
 for k in allocations(n-1,len(cuts)):
  counts=tuple(a*b for a,b in zip(k,cuts))
  found=pack(counts)
  rows.append({'counts':k,'cost':n-1+sum((c-1)*a for a,c in zip(k,cuts)),'valid':found is not None})
 best=min(row['cost'] for row in rows if row['valid'])
 return {'n':n,'cuts':cuts,'recipes':len(recipes),'inventories':len(rows),'feasible':sum(r['valid'] for r in rows),'best':best,'best_inventory_count':sum(r['valid'] and r['cost']==best for r in rows),'rows':rows}
data=[reference(n) for n in range(2,13)]
(D/'reference.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
for r in data:print({k:v for k,v in r.items() if k!='rows'})
