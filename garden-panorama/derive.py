from itertools import permutations
from random import Random
r=Random(12627)
def solutions(n, strips, anchor=None):
    ans=[]
    for starts in permutations(range(n-3),len(strips)):
        # Independent world reconstruction; every window has four cells.
        cells=[set() for _ in range(n)]
        for start,strip in zip(starts,strips):
            for i,p in enumerate(strip):cells[start+i].add(p)
        if any(len(c)!=1 for c in cells):continue
        world=''.join(next(iter(c)) for c in cells)
        if anchor and world[anchor[0]]!=anchor[1]:continue
        ans.append([list(starts),world])
    return ans
def choose(n,k,mode):
    for trial in range(2000):
        world=''.join(r.choice('FBR') for _ in range(n))
        starts=sorted([0,n-4]+r.sample(range(1,n-4),k-2))
        if any(b-a>4 for a,b in zip(starts,starts[1:])):continue
        r.shuffle(starts)
        strips=[world[s:s+4] for s in starts]
        if len(set(strips))!=k:continue
        a=solutions(n,strips)
        if mode=='unique' and len(a)==1:return dict(n=n,strips=strips,solution=a[0],unclued=len(a),anchor=None)
        if mode=='anchor' and 2<=len(a)<=8:
            for i in range(n):
                b=[x for x in a if x[1][i]==world[i]]
                if len(b)==1:return dict(n=n,strips=strips,solution=b[0],unclued=len(a),anchor=[i,world[i]])
    raise RuntimeError('no puzzle')
if __name__=='__main__':
    import json
    cards=[choose(8,3,'unique'),choose(10,4,'unique'),choose(12,5,'anchor')]
    for c,name in zip(cards,['Morning postcards','Rainy lane','The keeper’s clue']):c['name']=name
    print(json.dumps(cards,ensure_ascii=False,indent=2))
