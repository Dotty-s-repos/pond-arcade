"""Explicit independent BFS, all ordered pairs up to six discs, byte distances."""
from itertools import product
from collections import deque
from pathlib import Path
for n in range(1,7):
    states=list(product(range(3),repeat=n))
    ix={s:i for i,s in enumerate(states)}
    graph=[]
    for s in states:
        legal=[]
        for i,a in enumerate(s):
            if a in s[:i]:continue
            for b in range(3):
                if b!=a and b not in s[:i]:legal.append(ix[s[:i]+(b,)+s[i+1:]])
        graph.append(legal)
    out=bytearray()
    for i in range(len(states)):
        d=[255]*len(states);d[i]=0;q=deque([i])
        while q:
            x=q.popleft()
            for y in graph[x]:
                if d[y]==255:d[y]=d[x]+1;q.append(y)
        assert 255 not in d
        out.extend(d)
    Path(f'pairs-{n}.bin').write_bytes(out)
    print(n,len(states),len(out),max(out))
