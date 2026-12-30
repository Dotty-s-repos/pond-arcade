"""4x4 Reversi exhaustive reachable positions; bitboards and directional masks."""
from functools import lru_cache
from pathlib import Path
from collections import deque,Counter
import json
P=Path(__file__).parent
N=4; FULL=(1<<(N*N))-1
RAYS={}
for i in range(16):
    y,x=divmod(i,4)
    RAYS[i]=[]
    for dy in (-1,0,1):
        for dx in (-1,0,1):
            if dx==dy==0:continue
            j,k=y+dy,x+dx; ray=[]
            while 0<=j<4 and 0<=k<4:
                ray.append(1<<(4*j+k));j+=dy;k+=dx
            if ray:RAYS[i].append(ray)

@lru_cache(None)
def legal(p,o):
    result=[]
    for i in range(16):
        b=1<<i
        if (p|o)&b:continue
        f=0
        for ray in RAYS[i]:
            cap=0
            for q in ray:
                if q&o:cap|=q
                else:
                    if q&p:f|=cap
                    break
        if f:result.append((i,f))
    return tuple(result)

def advance(p,o,i,f):return o^f, p|f|(1<<i)

@lru_cache(None)
def value(p,o):
    m=legal(p,o)
    if not m:
        return -value(o,p) if legal(o,p) else p.bit_count()-o.bit_count()
    return max(-value(*advance(p,o,i,f)) for i,f in m)

def rows(p,o):
    return [''.join('X' if p&(1<<i) else 'O' if o&(1<<i) else '.' for i in range(y*4,y*4+4)) for y in range(4)]

# Track positions as absolute colors and turn so reachable states are not merged by swapping color.
initial=(1<<6|1<<9,1<<5|1<<10,0)
queue=deque([initial]); paths={initial:[]}; stats=Counter(); picks={}; cases=[]
while queue:
    d,l,t=queue.popleft(); path=paths[d,l,t]
    p,o=(d,l) if t==0 else (l,d)
    m=legal(p,o)
    stats['positions']+=1
    if not m:
        if legal(o,p):
            stats['forced_pass_positions']+=1
            new=(d,l,1-t)
            if new not in paths:paths[new]=path+[-1];queue.append(new)
        else:stats['terminal_positions']+=1
        continue
    scored=[(i, f.bit_count(), -value(*advance(p,o,i,f))) for i,f in m]
    if t==0 and 2<=16-(p|o).bit_count()<=6 and len(m)>=2:
        best=max(x[2] for x in scored); most=max(x[1] for x in scored)
        greedy=max(x[2] for x in scored if x[1]==most)
        corner=[x for x in scored if x[0] in (0,3,12,15)]
        other=[x for x in scored if x[0] not in (0,3,12,15)]
        stats['dark_branching_endgames']+=1
        if greedy<best:stats['all_max_flip_moves_suboptimal']+=1
        if corner:
            stats['endgames_with_corner']+=1
            if max(x[2] for x in corner)<best:stats['all_available_corners_suboptimal']+=1
        win=sum(x[2]>0 for x in scored)
        rec=dict(board=rows(p,o),history=path,moves=[list(x) for x in scored],value=best)
        if greedy<0<best and win==1 and 'greedy' not in picks:picks['greedy']=rec
        if corner and other and max(x[2] for x in corner)<0<best and win==1 and 'corner' not in picks:picks['corner']=rec
        if len(corner)>=2 and min(x[2] for x in corner)<0<best and win==1 and any(x[2]==best for x in corner) and 'two' not in picks and rec!=picks.get('greedy'):picks['two']=rec
        if any(not legal(*advance(p,o,i,f)) and legal(*advance(p,o,i,f)[::-1]) for i,f in m) and 'pass' not in picks:picks['pass']=rec
        cases.append(rec)
    for i,f in m:
        q,r=advance(p,o,i,f)
        new=(r,q,1) if t==0 else (q,r,0)
        if new not in paths:paths[new]=path+[i];queue.append(new)
print(stats)
for name,rec in picks.items(): print(name,rec)
(P/'data.json').write_text(json.dumps(dict(stats=stats,cards=picks),separators=(',',':'))+'\n')
(P/'cases.json').write_text(json.dumps(cases,separators=(',',':'))+'\n')
