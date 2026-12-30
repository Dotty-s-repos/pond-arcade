"""Independent breadth-first oracle; no recurrence in graph construction."""
from collections import deque
import json, sys
def adjacent(s):
    # enumerate each disc, using all smaller discs as blockers
    for i, a in enumerate(s):
        if a in s[:i]:continue
        for b in range(3):
            if a!=b and b not in s[:i]:
                yield s[:i]+(b,)+s[i+1:],i+1
def distances(n,t):
    root=(t,)*n
    d={root:0}; q=deque([root])
    while q:
        s=q.popleft()
        for z,i in adjacent(s):
            if z not in d:d[z]=d[s]+1;q.append(z)
    return d
def main():
    oracle=[]; stats=[]
    for n in range(1,10):
        ds=[distances(n,t) for t in range(3)]
        assert all(len(d)==3**n for d in ds)
        unique=0; flats=0; edges=0; maxdist=max(ds[2].values())
        for s,d in ds[2].items():
            adj=list(adjacent(s)); edges+=len(adj)
            best=[i for z,i in adj if ds[2][z]==d-1]
            assert len(best)==(d>0)
            unique+=len(best)
            flats+=sum(ds[2][z]==d for z,i in adj)
            oracle.append([list(s),[x[s] for x in ds],[[list(z),i] for z,i in adj]])
        stats.append({'discs':n,'states':3**n,'directed_edges':edges,'flat_edges_to_C':flats,'maximum_distance':maxdist,'unique_nonterminal_hints':unique})
    json.dump({'stats':stats,'states':oracle},sys.stdout,separators=(',',':'))
if __name__=='__main__':main()
