import itertools,json
from collections import deque,Counter
# Independent representation: graph grouped by stage; build reverse edges
# and solve by multi-source traversal from completed states.
bands=[(range(2,4),range(0,2)),(range(1,3),range(3,5)),(range(3,5),range(2,4))]
starts=[(0,2,0,0),(4,0,0,0),(1,4,0,0)]
def clip(x):return sorted([0,x,4])[1]
def nxt(p,s,a):
    w,l,g,b=s
    if g==3:return s
    if a==0:w,l=w+2,l-1
    elif a==1:w,l=w-1,l+2
    elif a==2:w,l=w+1,l-2
    elif a==3:w,l=w-2,l+1
    w,l=clip(w),clip(l)
    wr,lr=bands[(g+p)%3]
    if w not in wr or l not in lr:b=0
    elif b==0:b=1
    else:g,b=g+1,0
    return w,l,g,b
out=[]
for p in range(3):
    states=list(itertools.product(range(5),range(5),range(3),range(2)))+[(w,l,3,0) for w,l in itertools.product(range(5),repeat=2)]
    rev={s:[] for s in states}
    for s in states:
        for a in range(5):rev[nxt(p,s,a)].append(s)
    d={s:0 for s in states if s[2]==3};q=deque(d)
    while q:
        t=q.popleft()
        for s in rev[t]:
            if s not in d:d[s]=d[t]+1;q.append(s)
    assert len(d)==175
    reach={starts[p]};q=deque(reach)
    while q:
        s=q.popleft()
        for a in range(5):
            t=nxt(p,s,a)
            if t not in reach:reach.add(t);q.append(t)
    paths={s:1 for s in states if s[2]==3}
    for s in sorted(d,key=d.get):
        if d[s]>0:paths[s]=sum(paths[nxt(p,s,a)] for a in range(5) if d[nxt(p,s,a)]==d[s]-1)
    st=starts[p];print(p,'reachable',len(reach),'minimum',d[st],'shortest paths',paths[st],'max distance',max(d.values()))
    out.append({'states':{','.join(map(str,s)):{'d':d[s],'n':[list(nxt(p,s,a)) for a in range(5)]} for s in states},'reachable':len(reach),'min':d[st],'paths':paths[st]})
with open('oracle.json','w') as f:json.dump(out,f,separators=(',',':'))
