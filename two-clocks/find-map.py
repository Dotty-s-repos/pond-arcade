from itertools import permutations, combinations
from random import Random
def distance(coords,p,q):
    return sum(abs(a-b) for a,b in zip(coords[p],coords[q]))
def options(coords):
    d=[[distance(coords,p,q) for q in range(8)] for p in range(8)]
    def best(sub):
        return min((sum(d[a][b] for a,b in zip((0,)+path,path+(0,))),path) for path in permutations(sub))
    outcomes=[]
    for size in range(2,6):
        for optional in combinations(range(3,8),size-1):
            a=(1,)+optional
            b=tuple(i for i in range(1,8) if i not in a)
            x,px=best(a); y,py=best(b)
            outcomes.append((max(x,y),x+y,x,y,px,py))
    front=[v for v in outcomes if not any(w[:2]!=v[:2] and w[0]<=v[0] and w[1]<=v[1] for w in outcomes)]
    return sorted(front),outcomes
r=Random(343)
for n in range(1000):
    points=[(5,5)]+r.sample([(x,y) for x in range(1,10) for y in range(1,10) if (x,y)!=(5,5)],7)
    f,all_=options(points)
    if len(set(x[:2] for x in f))>=3 and len(f)<=6:
        print(n, points, *f,sep='\n');break
