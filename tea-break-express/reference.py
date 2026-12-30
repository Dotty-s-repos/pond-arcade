"""Independent full state graph, reverse distances and shortest path counts."""
import json
from collections import deque,defaultdict
from pathlib import Path
D=Path(__file__).parent;cards=json.loads((D/'cards.json').read_text());result=[]
for c in cards:
 rows=c['rows'];C=c['capacity']; H=len(rows);W=len(rows[0]);loc={ (x,y):rows[y][x] for x in range(W) for y in range(H) if rows[y][x]!='#'}
 states=[(x,y,e,p) for x,y in loc for e in range(C+1) for p in range(2)]
 adj={};rev=defaultdict(list);goals=[]
 for s in states:
  x,y,e,p=s;opts={}
  if loc[x,y]=='G' and p:goals.append(s)
  else:
   for a,xy in zip('NESW',[(x,y-1),(x+1,y),(x,y+1),(x-1,y)]):
    if xy not in loc:continue
    charge=1+(loc[xy]=='^')
    if charge<=e:opts[a]=(*xy,e-charge,int(p or loc[xy]=='P'))
   if loc[x,y]=='B' and e<C:opts['R']=(x,y,C,p)
  adj[s]=opts
  for v in opts.values():rev[v].append(s)
 dist={s:0 for s in goals};count={s:1 for s in goals};q=deque(goals)
 while q:
  v=q.popleft()
  for u in rev[v]:
   if u not in dist:dist[u]=dist[v]+1;count[u]=0;q.append(u)
   if dist[u]==dist[v]+1:count[u]+=count[v]
 start=(*next(xy for xy,t in loc.items() if t=='S'),C,0);reach={start};q=deque([start])
 while q:
  for v in adj[q.popleft()].values():
   if v not in reach:reach.add(v);q.append(v)
 cur=start;route=''
 while dist[cur]:
  a,v=next((a,v) for a,v in adj[cur].items() if dist.get(v)==dist[cur]-1);route+=a;cur=v
 assert count[start]==1
 out={'par':dist[start],'shortest':count[start],'route':route,'reachable':len(reach),'trapped':sum(s not in dist for s in reach),'states':[{'s':s,'moves':adj[s],'distance':dist.get(s)} for s in states]}
 print(c['name'],{k:v for k,v in out.items() if k!='states'});result.append(out)
(D/'reference.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
