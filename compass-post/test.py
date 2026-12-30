"""Independent reference: enumerate the reachable directed graph, reverse distances."""
import json,hashlib
from collections import deque, defaultdict, Counter
from pathlib import Path
cards=json.loads(Path('cards.json').read_text())
def steps(card,st,a):
    result=[]
    for i,(r,c,h) in enumerate(st):
        if a=='L':result.append((r,c,(h+3)%4));continue
        if a=='R':result.append((r,c,(h+1)%4));continue
        direction=h if a=='F' else {'n':0,'e':1,'s':2,'w':3}[a]
        dr,dc=[(-1,0),(0,1),(1,0),(0,-1)][direction]
        rr,cc=r+dr,c+dc
        if not(0<=rr<5 and 0<=cc<5 and card['maps'][i][rr][cc]=='.'):return None
        result.append((rr,cc,direction))
    return tuple(result)
def key(st):return ','.join(str(v) for s in st for v in s)
A='LRFnesw'
out=[]
for card in cards:
    start=tuple(map(tuple,card['start']))
    goal=tuple(map(tuple,card['goal']))
    done=lambda s:tuple(x[:2] for x in s)==goal
    queue=deque([start]);seen={start};reverse=defaultdict(list);edges={}
    while queue:
        s=queue.popleft()
        transitions={a:steps(card,s,a) for a in A}
        edges[s]=transitions
        for t in transitions.values():
            if t is None:continue
            reverse[t].append(s)
            if t not in seen:seen.add(t);queue.append(t)
    q=deque(s for s in seen if done(s));dist={s:0 for s in q};count={s:1 for s in q}
    while q:
        t=q.popleft()
        for s in reverse[t]:
            if s not in dist:dist[s]=dist[t]+1;count[s]=0;q.append(s)
            if dist[s]==dist[t]+1:count[s]+=count[t]
    assert (dist[start],count[start])==(card['par'],card['shortest'])
    out.append({key(s):{'next':{a:key(t) if t is not None else None for a,t in edges[s].items()},'distance':dist.get(s),'ways':count.get(s,0)} for s in sorted(seen)})
    print(card['name'],len(seen),'states',sum(t is None for s in edges.values() for t in s.values()),'refused',len(seen)-len(dist),'trapped',dist[start],count[start])
data=json.dumps(out,sort_keys=True,separators=(',',':'))
Path('reference.json').write_text(data+'\n')
print('reference sha256',hashlib.sha256((data+'\n').encode()).hexdigest())
