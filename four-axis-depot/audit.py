"""Exact finite 4-axis graph census. Two independent adjacency implementations."""
from itertools import product,combinations,permutations
from collections import deque,Counter
from pathlib import Path
import json,hashlib
D=Path(__file__).resolve().parent
spec=json.loads((D/"depot.json").read_text())
lo,hi=spec["min"],spec["max"]
points=list(product(range(lo,hi+1),repeat=4));origin=tuple(spec["origin"])
B=set(map(tuple,spec["blockers"]))
def directions(k):
    if k==-1:
        for a,b in permutations(range(4),2):
            for m,n in product((-1,1),repeat=2):
                p=[0]*4;p[a]=2*m;p[b]=n;yield tuple(p)
    else:
        for axes in (combinations(range(4),k) if k else
                     (a for n in range(1,5) for a in combinations(range(4),n))):
            for signs in product((-1,1),repeat=len(axes)):
                p=[0]*4
                for j,s in zip(axes,signs):p[j]=s
                yield tuple(p)
def enum_neighbours(p,k,blocked):
    for d in directions(k):
        for n in range(1,(1 if k==-1 else hi-lo)+1):
            q=tuple(a+n*b for a,b in zip(p,d))
            if any(x<lo or x>hi for x in q) or q in blocked:break
            yield q
def endpoint_graph(k,blocked):
    # Distinct implementation: test endpoint differences instead of marching rays.
    graph={}
    candidates=[p for p in points if p not in blocked]
    for a in candidates:
        qset=set()
        for b in candidates:
            if a==b:continue
            delta=tuple(y-x for x,y in zip(a,b))
            mag=sorted(abs(d) for d in delta if d)
            if k==-1:
                if mag==[1,2]:qset.add(b)
                continue
            if (k and len(mag)!=k) or mag[0]!=mag[-1]:continue
            length=mag[0]
            if any(tuple(x+(d//length)*step for x,d in zip(a,delta)) in blocked
                   for step in range(1,length)):continue
            qset.add(b)
        graph[a]=qset
    return graph
def bfs(adj,o):
    dist={o:0};queue=deque([o]);parent={}
    while queue:
        p=queue.popleft()
        for q in sorted(adj[p]):
            if q in dist:continue
            parent[q]=p;dist[q]=dist[p]+1;queue.append(q)
    return dist,parent
def route(parent,target):
    r=[target]
    while r[-1] in parent:r.append(parent[r[-1]])
    return list(reversed(r))
def stats(k,blocked):
    graph={p:set(enum_neighbours(p,k,blocked)) for p in points if p not in blocked}
    other=endpoint_graph(k,blocked);assert graph==other
    edges=sum(map(len,graph.values()))
    edge_list=sorted(','.join(map(str,p))+':'+','.join(map(str,q)) for p,qs in graph.items() for q in qs)
    assert all(p in graph[q] for p,qs in graph.items() for q in qs)
    d,parent=bfs(graph,origin)
    unseen=set(graph);sizes=[]
    while unseen:
        comp,_=bfs(graph,min(unseen));sizes.append(len(comp));unseen.difference_update(comp)
    sample=(2,1,-2,1)
    odd=(1,0,0,0)
    return dict(directions=len(set(directions(k))),vertices=len(graph),direct=len(graph[origin]),
        directedEdges=edges,edgeDigest=hashlib.sha256('\n'.join(edge_list).encode()).hexdigest(),
        isolated=[list(p) for p,qs in graph.items() if not qs],reachable=len(d),histogram=dict(sorted(Counter(d.values()).items())),
        components=dict(sorted(Counter(sizes).items())),sampleRoute=route(parent,sample) if sample in d else None,
        oddRoute=route(parent,odd) if odd in d else None,
        originTargets=[list(x) for x in sorted(graph[origin])])
def main():
    reports={}
    for mapname,blocked in [("empty",set()),("crates",B)]:
        reports[mapname]={}
        for m in spec["modes"]:
            r=stats(m["support"],blocked);reports[mapname][m["id"]]=r
            print(mapname,m["id"],r["directions"],r["direct"],r["reachable"],r["histogram"],r["components"])
    e=reports["empty"]
    assert [e[k]["directions"] for k in ("axis","pair","triple","four","any","jump")]==[8,24,32,16,80,48]
    assert [e[k]["direct"] for k in ("axis","pair","triple","four","any","jump")]==[16,48,64,32,160,48]
    assert e["pair"]["reachable"]==313 and e["four"]["reachable"]==97
    assert e["any"]["histogram"]=={0:1,1:160,2:464}
    assert e["axis"]["histogram"]=={0:1,1:16,2:96,3:256,4:256}
    # Two-axis moves preserve total parity, four-axis moves preserve all relative
    # parity bits. In the empty cube, every such class is connected.
    parity=Counter(sum(p)%2 for p in points)
    relative=Counter(tuple((v-p[0])%2 for v in p[1:]) for p in points)
    assert Counter(parity.values())==e["pair"]["components"]
    assert Counter(relative.values())==e["four"]["components"]
    isolated=tuple(reports["crates"]["four"]["isolated"][0])
    former=list(enum_neighbours(isolated,4,set()))
    assert isolated==(2,-2,2,-2) and former[0] in B and len(former)==4
    report={"isolatedCorner":{"point":isolated,"formerlyReachable":former,"firstCrate":former[0]},
            "adjacencyOriginsCompared":6*(625+617),"orderedEndpointPairsCompared":6*(625*624+617*616),"maps":reports}
    (D/"report.json").write_text(json.dumps(report,indent=2)+"\n")
if __name__=="__main__":main()
