"""Exact reachability for Counter Relay with N=2*capacity tokens.

The left and right bottom ingredients are two immutable anchors.
If an outer tray is empty, its anchor is temporarily the pass's top.
"""
from collections import Counter,deque
from itertools import permutations
from math import comb,factorial,prod
import json
from relay import edges,CARDS,census

def anchors(s,cap):
    if cap<2 or len(s)!=3 or any(len(t)>cap for t in s) or sum(map(len,s))!=2*cap:
        raise ValueError("Need capacity >=2 and exactly twice capacity ingredients in three trays.")
    return s[0][0] if s[0] else s[1][-1], s[2][0] if s[2] else s[1][-1]

def counts(s):return Counter(x for tray in s for x in tray)

def reachable(a,b,cap):
    ka,kb=anchors(a,cap),anchors(b,cap)
    return counts(a)==counts(b) and ka==kb

def size(s,cap):
    k=anchors(s,cap)
    rem=counts(s)
    rem.subtract(k)
    return comb(cap+2,2)*factorial(2*cap-2)//prod(factorial(v) for v in rem.values())

def multiset_perms(items):
    cnt=Counter(items);n=len(items);path=[]
    def rec():
        if len(path)==n:
            yield tuple(path);return
        for x in sorted(cnt):
            if cnt[x]:
                cnt[x]-=1;path.append(x)
                yield from rec()
                path.pop();cnt[x]+=1
    yield from rec()

def layouts(items,cap):
    for seq in multiset_perms(items):
        for a in range(cap+1):
            for b in range(cap+1):
                c=len(seq)-a-b
                if 0<=c<=cap:yield seq[:a],seq[a:a+b],seq[a+b:]

def audit(items,cap):
    states=set(layouts(items,cap));n=len(states);remaining=states.copy()
    components={};edges_checked=0
    while remaining:
        root=remaining.pop();q=[root];k=anchors(root,cap)
        for s in q:
            assert anchors(s,cap)==k
            for t,_ in edges(s,cap):
                edges_checked+=1
                assert anchors(t,cap)==k
                assert t in states
                if t in remaining:remaining.remove(t);q.append(t)
        assert k not in components, "anchor class split into multiple components"
        assert len(q)==size(root,cap)
        components[k]=len(q)
    return dict(capacity=cap,tokens=items,states=n,components=len(components),component_sizes=dict(sorted(Counter(components.values()).items())),directed_edges=edges_checked)

if __name__=="__main__":
    cases=[("ABCD",2),("ABCDEF",3),("PCCTLP",3),("PCTLCLPT",4)]
    print(json.dumps([audit(items,cap) for items,cap in cases],indent=2))
