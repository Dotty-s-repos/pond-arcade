"""Deterministic original route cards and exact bit-mask oracle."""
from collections import deque, defaultdict
import json, random
from pathlib import Path
R=random.Random(752014)
def solve(ports, req, start, end, probe=False):
    initial=(start,0)
    dist={initial:0}
    count={initial:1}
    queue=deque([initial])
    parent={}
    succ={}
    goals=[]
    limit=None
    while queue:
        state=queue.popleft()
        station,used=state
        if probe and limit is not None and dist[state]>limit:break
        if station==end and used&req==req:
            goals.append(state)
            limit=dist[state]
            succ[state]=[]
            continue
        actions=[]
        for i in range(station*4,station*4+4):
            if used>>i&1: continue
            s=(ports[i],used|1<<i)
            actions.append((i,s))
            if s not in dist:
                dist[s]=dist[state]+1
                count[s]=0
                parent[s]=(state,i)
                queue.append(s)
            count[s]+=count[state]
        succ[state]=actions
    if not goals:return None
    d=min(dist[g] for g in goals)
    min_goals=[g for g in goals if dist[g]==d]
    n=sum(count[g] for g in min_goals)
    if probe:return d,n
    goal_set=set(goals)
    best={}
    for s in sorted(dist,key=lambda s:s[1].bit_count(),reverse=True):
        if s in goal_set:best[s]=0
        else:best[s]=min((1+best[t] for _,t in succ[s] if t in best),default=None)
        if best[s] is None:del best[s]
    route=[]
    cur=min_goals[0]
    while cur!=initial:
        cur,i=parent[cur]
        route.append(i)
    return dict(shortest=d,count=n,route=route[::-1],states=len(dist),dead=len(dist)-len(best),oracle=[[s[0],s[1],best.get(s,-1),[[i,t[0],t[1]]for i,t in succ[s]]]for s in sorted(dist)])
def main():
    cards=[]; oracles=[]
    for name,want,stamps in [('First Dispatch',5,3),('Night Transfer',7,5),('Return to the Lantern',9,6)]:
        for attempt in range(10000):
            ports=sum([R.sample(range(4),4) for i in range(4)],[]) if stamps==5 else [R.choice([v for v in range(4) if v!=i//4]) for i in range(16)]
            # Every station offers at least two different destinations.
            if any(len(set(ports[k:k+4]))<2 for k in range(0,16,4)):continue
            req=sum(1<<i for i in R.sample(range(16),stamps))
            start,end=0,0
            probe=solve(ports,req,start,end,True)
            if not probe or probe[0]!=want or not (probe[1]==1 if stamps<6 else 1<=probe[1]):continue
            data=solve(ports,req,start,end)
            if data and data['shortest']==want and data['dead']>=10:
                cards.append(dict(name=name,ports=ports,req=req,start=start,end=end,shortest=want,stamps=stamps))
                oracles.append(data)
                print(name,attempt,{k:v for k,v in data.items() if k!='oracle'},flush=True)
                break
        else: raise RuntimeError(name)
    for name,data in [('cards.json',cards),('oracle.json',oracles)]:
        Path(name).write_text(json.dumps(data,separators=(',',':'))+'\n')
if __name__=='__main__':main()
