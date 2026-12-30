"""Independent enumerator for a clocked archive barge puzzle."""
from collections import deque
from itertools import product
from pathlib import Path
import json,random
P=Path(__file__).parent
W=5; H=7; period=W
A=[(0,-1),(1,0),(0,1),(-1,0),(0,0)] # N,E,S,W,Wait
def key(s):return ','.join(map(str,s))
def arrive(cfg,s,a):
    y,x,t,b=s;dx,dy=A[a];Y,X=y+dy,x+dx
    if not(0<=Y<H and 0<=X<W):return None
    row=cfg['rows'][Y]
    if row['type']=='dock':
        if X not in row['open']:return None
    else:
        # On the old phase, the departure side must have a barge; its next position must stay in the channel.
        if (X-row['dir']*t)%W not in row['base']:return None
        X+=row['dir']
        if not 0<=X<W:return None
    for i,(sy,sx) in enumerate(cfg['stamps']):
        if (Y,X)==(sy,sx):b|=1<<i
    return (Y,X,(t+1)%period,b)
def win(cfg,s):
    return s[:2]==tuple(cfg['goal']) and s[3]==(1<<len(cfg['stamps']))-1
def graph(cfg):
    start=tuple(cfg['start']);q=deque([start]);dist={start:0};counts={start:1};prev={};rev={};edges={};ends=[]
    while q:
        s=q.popleft()
        if win(cfg,s):ends.append(s);edges[s]=[None]*5;continue
        step=[]
        for a in range(5):
            n=arrive(cfg,s,a);step.append(n)
            if n is None:continue
            rev.setdefault(n,[]).append(s)
            if n not in dist:dist[n]=dist[s]+1;counts[n]=0;prev[n]=(s,a);q.append(n)
            if dist[n]==dist[s]+1:counts[n]+=counts[s]
        edges[s]=step
    if not ends:return None
    back={s:0 for s in ends};q=deque(ends)
    while q:
        s=q.popleft()
        for n in rev.get(s,[]):
            if n not in back:back[n]=back[s]+1;q.append(n)
    best=min(dist[s] for s in ends);best_count=sum(counts[s] for s in ends if dist[s]==best);s=next(x for x in ends if dist[x]==best);p=[]
    while s!=start:s,a=prev[s];p.append(a)
    return dict(shortest=best,count=best_count,route=p[::-1],states=len(dist),traps=len(dist)-len(back),records=[dict(state=list(s),distance=back.get(s),next=[list(n) if n is not None else None for n in moves])for s,moves in edges.items()])

def random_cfg(rng,stamps):
    rows=[]
    for y in range(H):
        if y%2==0:rows.append(dict(type='dock',open=sorted(rng.sample(range(W),rng.choice((3,4,5))))))
        else:rows.append(dict(type='belt',dir=rng.choice((-1,1)),base=sorted(rng.sample(range(W),rng.choice((2,3))))))
    x=rng.choice(rows[-1]['open']);g=rng.choice(rows[0]['open']);st=[[y,rng.choice(rows[y]['open'])]for y in rng.sample([2,4],stamps)]
    return dict(rows=rows,start=[6,x,0,0],goal=[0,g],stamps=st)

if __name__=='__main__':
    rng=random.Random(1359);cards=[];wanted=[(0,8,11),(1,11,16),(2,16,25)]
    for stamps,lo,hi in wanted:
        for trial in range(10000):
            cfg=random_cfg(rng,stamps);g=graph(cfg)
            if g and lo<=g['shortest']<=hi and g['count']==1 and g['traps']==0:
                cards.append(dict(cfg=cfg,**g));print(stamps,trial,g['shortest'],g['states'],g['route']);break
        else:raise RuntimeError('no card')
    (P/'cards.json').write_text(json.dumps([dict(cfg=c['cfg'],shortest=c['shortest'],count=c['count'],states=c['states'])for c in cards],separators=(',',':'))+'\n')
    (P/'oracle.json').write_text(json.dumps(cards,separators=(',',':'))+'\n')
