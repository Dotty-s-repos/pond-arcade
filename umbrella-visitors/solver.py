from collections import deque,defaultdict
import json,random
def analyze(rows,starts):
    w=len(rows[0]);h=len(rows);goal=next((x,y) for y,r in enumerate(rows) for x,c in enumerate(r) if c=='P')
    initial=(tuple(sorted(starts)),0)
    def actions(s):
        bugs,phase=s
        yield (bugs,1-phase),None
        for p in bugs:
            for dx,dy in ((0,-1),(1,0),(0,1),(-1,0)):
                q=(p[0]+dx,p[1]+dy)
                x,y=q
                if not (0<=x<w and 0<=y<h) or q in bugs:continue
                if rows[y][x] not in ('.','P','ab'[phase]):continue
                nxt=tuple(sorted(set(bugs)-{p}|({q} if q!=goal else set())))
                yield (nxt,1-phase),(p,q)
    todo=deque([initial]);distance={initial:0};count={initial:1};parent={};graph={}
    while todo:
        s=todo.popleft()
        graph[s]=list(actions(s)) if s[0] else []
        for t,a in graph[s]:
            if t not in distance:
                distance[t]=distance[s]+1;count[t]=0;todo.append(t);parent[t]=s,a
            if distance[t]==distance[s]+1:count[t]+=count[s]
    goals=[s for s in distance if not s[0]]
    if not goals:return None
    best=min(distance[s] for s in goals);ends=[s for s in goals if distance[s]==best]
    n=sum(count[s] for s in ends)
    rev=defaultdict(list)
    for s,adj in graph.items():
        for t,_ in adj:rev[t].append(s)
    remaining={s:0 for s in goals};todo=deque(goals)
    while todo:
        s=todo.popleft()
        for t in rev[s]:
            if t not in remaining:remaining[t]=remaining[s]+1;todo.append(t)
    path=[];s=ends[0]
    while s!=initial:s,a=parent[s];path.append(a)
    return dict(best=best,count=n,states=len(graph),edges=sum(map(len,graph.values())),dead=len(graph)-len(remaining),path=path[::-1],distance=distance,graph=graph,remaining=remaining)
def find(w,h,k,lo,hi,seed):
    rng=random.Random(seed)
    for _ in range(40000):
        cells=rng.choices('#.ab',weights=[3,3,4,4],k=w*h)
        p=rng.randrange(w*h);cells[p]='P'
        choices=[i for i,c in enumerate(cells) if c!='#' and i!=p]
        if len(choices)<k:continue
        starts=[(i%w,i//w) for i in rng.sample(choices,k)]
        rows=[''.join(cells[y*w:(y+1)*w]) for y in range(h)]
        ans=analyze(rows,starts)
        if ans and lo<=ans['best']<=hi and ans['count']==1 and ans['dead']==0 and None in ans['path']:
            return dict(rows=rows,starts=starts,**{k:ans[k] for k in ('best','count','states','edges','dead','path')})
if __name__=='__main__':
    for args in [(4,3,2,6,10,107),(5,4,3,14,23,299)]:
        print(json.dumps(find(*args)),flush=True)
