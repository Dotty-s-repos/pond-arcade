"""Count append orders for fixed legal scripts with parked-tail validation."""
from itertools import product
from functools import lru_cache
from math import factorial
import json
from pathlib import Path
D=Path(__file__).resolve().parent

def audit(case):
    paths=case["paths"];ends=tuple(len(p)-1 for p in paths);n=len(paths)
    origin=(0,)*n
    def failure(lengths):
        for t in range(max(lengths)+1):
            cells=[path[min(t,k)] for path,k in zip(paths,lengths)]
            for i,c in enumerate(cells):
                if c.startswith("g") and ("p"+c[1:]) not in cells:
                    return [t,i,c[1:]]
        return None
    def nexts(s):
        for i in range(n):
            if s[i]<ends[i]:
                t=list(s);t[i]+=1;t=tuple(t)
                if failure(t) is None:yield i,t
    states=list(product(*(range(k+1) for k in ends)))
    # From the start, count all safe edit histories to every prefix.
    incoming={s:0 for s in states};incoming[origin]=1
    for s in sorted(states,key=sum):
        if incoming[s]:
            for i,t in nexts(s):incoming[t]+=incoming[s]
    # Independent backward minimum switch cost and count from (prefix,last editor).
    @lru_cache(None)
    def finish(s,last):
        if s==ends:return 1,0,()
        count=0;best=None;witness=()
        for i,t in nexts(s):
            c,k,w=finish(t,i)
            if not c:continue
            count+=c
            k+=int(last!=-1 and last!=i)
            if best is None or k<best:best,witness=k,(i,)+w
        return count,best,witness
    assert failure(ends) is None
    count,best,w=finish(origin,-1);assert count==incoming[ends]
    possible=factorial(sum(ends))
    for k in ends:possible//=factorial(k) # factorial product divides exactly at each step
    reports=[]
    for s in states:
        f=failure(s)
        c=finish(s,-1)[0] if f is None else 0
        reports.append({"prefix":s,"failure":f,"fromStart":str(incoming[s]),"toFinish":str(c)})
    return {"id":case["id"],"ends":ends,"allOrders":str(possible),"safeOrders":str(count),"minSwitches":best,
            "witness":w,"validPrefixes":sum(r["failure"] is None for r in reports),
            "reachablePrefixes":sum(int(r["fromStart"])>0 for r in reports),
            "deadEnds":sum(int(r["fromStart"])>0 and int(r["toFinish"])==0 for r in reports),"states":reports}

if __name__=="__main__":
    cases=json.loads((D/"cases.json").read_text())
    reports=[audit(c) for c in cases]
    (D/"reports.json").write_text(json.dumps(reports,separators=(",",":"))+"\n")
    for r in reports:print({k:v for k,v in r.items() if k!="states"})
