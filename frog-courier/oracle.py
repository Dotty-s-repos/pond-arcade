"""Independent state-space audit; coordinate arithmetic uses complex unit directions."""
import json
from collections import deque
from pathlib import Path

def audit(card):
    cells={complex(x,y):c for y,row in enumerate(card["rows"]) for x,c in enumerate(row) if c!="#"}
    stamps=[z for z,c in cells.items() if c=="*"]
    start=next(z for z,c in cells.items() if c=="S")
    end=next(z for z,c in cells.items() if c=="E")
    headings=(1,1j,-1,-1j)
    mask_all=(1<<len(stamps))-1
    def move(s,op):
        z,d,m=s
        if op=="L":return z,d*-1j,m
        if op=="R":return z,d*1j,m
        z+=d
        if z not in cells:return None
        if z in stamps:m|=1<<stamps.index(z)
        return z,d,m
    def js(s):
        if s is None:return None
        z,d,m=s
        return [int(z.real),int(z.imag),headings.index(d),m]
    initial=(start,1,0)
    dist={initial:0};ways={initial:1};q=deque([initial])
    best=None;optimal=0
    while q:
        s=q.popleft();distance=dist[s]
        if s[0]==end and s[2]==mask_all:
            if best is None:best=distance
            if distance==best:optimal+=ways[s]
        for op in "FLR":
            t=move(s,op)
            if t is None:continue
            if t not in dist:
                dist[t]=distance+1;ways[t]=ways[s];q.append(t)
            elif dist[t]==distance+1:ways[t]+=ways[s]
    # Include all syntactically valid masks, even states unreachable from the start.
    transitions=[]
    for z in cells:
        for d in headings:
            for m in range(mask_all+1):
                s=(z,d,m)
                transitions.append([js(s),*[js(move(s,op)) for op in "FLR"]])
    return {"id":card["id"],"best":best,"optimal_programs":optimal,"reachable":len(dist),
            "transitions":transitions}

if __name__=="__main__":
    root=Path(__file__).resolve().parent
    cards=json.loads((root/"boards.json").read_text())
    reports=[audit(c) for c in cards]
    (root/"fixtures.json").write_text(json.dumps(reports,separators=(",",":"))+"\n")
    for r in reports: print({k:v for k,v in r.items() if k!="transitions"}|{"states_audited":len(r["transitions"]),"transitions":3*len(r["transitions"])})
