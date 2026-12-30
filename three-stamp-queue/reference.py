from itertools import product
from collections import Counter
from functools import lru_cache
from pathlib import Path
import json,subprocess,random
p=Path(__file__).resolve().parent
# Enumerate Catalan trees explicitly, independently implement merging via ink lists.
@lru_cache(None)
def shapes(n):
 if n==1:return (0,)
 return tuple((l,r) for k in range(1,n) for l in shapes(k) for r in shapes(n-k))
def score(t,items):
 if t==0:return items.pop(0)
 a=score(t[0],items);b=score(t[1],items)
 if not a:return b
 if not b:return a
 if a[0]==b[0]:return a+b
 k=min(len(a),len(b))
 return a[k:]+b[k:]
def ref(q):
 result=Counter()
 for t in shapes(len(q)):
  s=score(t,[[c]*n for c,n in q]);result[f'{s[0] if s else 0},{len(s)}']+=1
 return dict(result)
seed=random.Random(20261227)
v=[(0,0),(0,1),(1,1),(2,1),(0,2),(1,2),(2,2)]
fixtures=[q for n in range(1,6) for q in product(v,repeat=n)]
fixtures += [tuple(seed.choice(v) for _ in range(seed.randint(6,8))) for _ in range(128)]
cards=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./model.js').cards))"],cwd=p))
fixtures += [c['q'] for c in cards]
js="const m=require('./model.js'),qs=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(qs.map(q=>Object.fromEntries(m.outcomes(q)))))"
actual=json.loads(subprocess.check_output(['node','-e',js],cwd=p,input=json.dumps(fixtures).encode()))
total=0
for q,a in zip(fixtures,actual):
 b=ref(q);assert a==b,(q,a,b);total+=sum(b.values())
assert len(actual)==len(fixtures)
report={'fixtures':len(fixtures),'explicit_trees':total,'cards':[{'name':c['name'],'goal_bracketings':ref(c['q']).get(','.join(map(str,c['goal'])),0),'total':sum(ref(c['q']).values()),'outcomes':ref(c['q'])} for c in cards]}
print(json.dumps(report,indent=2))
