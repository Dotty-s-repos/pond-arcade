import itertools as it, random, functools
P=list(it.product(range(4),repeat=3))
def groups(c,j):
 d={}
 for v in c:d.setdefault(v[j],[]).append(v)
 return tuple(tuple(x) for x in d.values())
@functools.lru_cache(None)
def depth(c):
 if len(c)<=1:return 0
 return min(1+max(depth(g) for g in groups(c,j)) for j in range(3) if len(groups(c,j))>1)
def starters(c):
 return [1+max(depth(g) for g in groups(c,j)) if len(groups(c,j))>1 else 99 for j in range(3)]
def fixed(c):
 for i in range(1,4):
  for js in it.combinations(range(3),i):
   if len({tuple(v[j] for j in js) for v in c})==len(c):return i
rng=random.Random(48)
found={}
for _ in range(10000):
 if len(found)==3:break
 n=rng.choice([4,6,8,10,12]);c=tuple(sorted(rng.sample(P,n))); d=depth(c);s=starters(c);f=fixed(c)
 if n==4 and d==1 and s.count(1)==1:found.setdefault('ticket',c)
 if n>=6 and d==2 and f==3 and s.count(2)==1:found.setdefault('parcel',c)
 if n>=8 and d==3 and max(s)<99:found.setdefault('vault',c)
for k,c in found.items():print(k,c,depth(c),starters(c),fixed(c))
