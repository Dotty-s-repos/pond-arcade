"""Exact matching census and small puzzle construction, independent of JavaScript."""
from itertools import permutations,combinations
from pathlib import Path
import json
D=Path(__file__).resolve().parent

def enumeration(n):
    ps=list(permutations(range(n)))
    bits=[sum(1<<(i*n+j) for i,j in enumerate(p)) for p in ps]
    rows=(1<<n)-1
    counts=[];hist={};ambiguous_unique=0;no_match=0;ambiguous_graphs=0
    for mask in range(1<<(n*n)):
        count=sum((mask&b)==b for b in bits)
        counts.append(count)
        hist[count]=hist.get(count,0)+1
        if all(((mask>>(i*n))&rows).bit_count()>=2 for i in range(n)):
            ambiguous_graphs+=1
            ambiguous_unique+=count==1
            no_match+=count==0
    assert ambiguous_unique==0
    return {"size":n,"graphs":len(counts),"histogram":hist,"all_rows_ambiguous":ambiguous_graphs,
        "ambiguous_no_match":no_match,"ambiguous_unique":ambiguous_unique,"counts":counts}

def matches(rows):
    return [p for p in permutations(range(len(rows))) if all(j in rows[i] for i,j in enumerate(p))]
def holds(p,c):
    a,b=p[c["a"]],p[c["b"]]
    op=c["op"]
    return {"before":a<b,"adjacent":abs(a-b)==1,"sameParity":a%2==b%2,"differentParity":a%2!=b%2}[op]
def card(name,rows,clues,target):
    perms=matches(rows)
    survivors=[p for p in perms if all(holds(p,c) for c in clues)]
    assert survivors==[tuple(target)],(name,survivors)
    removed=[sum(all(holds(p,c) for i,c in enumerate(clues) if i!=k) for p in perms) for k in range(len(clues))]
    assert all(n>1 for n in removed)
    return {"name":name,"rows":rows,"clues":clues,"beforeClues":len(perms),"afterClues":1,"withoutEachClue":removed,"solution":list(target)}

def discover():
    n=5;rows=[[i,(i+1)%n,(i+2)%n] for i in range(n)]
    perms=matches(rows)
    # Deterministic search: choose an interesting target, multiple nonredundant
    # clues using different relation types. All desk choices remain ambiguous
    # when inspecting each envelope's own address candidates.
    target=(1,2,3,4,0)
    pool=[]
    for a,b in combinations(range(n),2):
        for op in ("before","adjacent","sameParity","differentParity"):
            if op=="before" and not holds(target,{"a":a,"b":b,"op":op}):
                pair=(b,a)
            else:pair=(a,b)
            c={"a":pair[0],"b":pair[1],"op":op}
            if not holds(target,c):continue
            mask=sum(1<<i for i,p in enumerate(perms) if holds(p,c))
            if mask.bit_count() not in range(2,len(perms)):continue
            pool.append((c,mask))
    targetmask=1<<perms.index(target)
    for k in range(2,5):
        for combo in combinations(pool,k):
            if len({c["op"] for c,_ in combo})<2:continue
            m=(1<<len(perms))-1
            for _,bit in combo:m&=bit
            if m!=targetmask:continue
            redundant=False
            for j in range(k):
                alt=(1<<len(perms))-1
                for i,(_,bit) in enumerate(combo):
                    if i!=j:alt&=bit
                if alt.bit_count()==1:redundant=True;break
            if not redundant:return card("Five Desks",rows,[c for c,_ in combo],target)
    raise AssertionError("No puzzle found")

if __name__=="__main__":
    censuses=[enumeration(n) for n in range(1,5)]
    cards=[
        card("Four-way Loop",[[0,1],[1,2],[2,3],[3,0]],[{"a":0,"b":3,"op":"before"}],range(4)),
        card("Three Pairs",[[0,1],[0,1],[2,3],[2,3],[4,5],[4,5]],[
            {"a":0,"b":1,"op":"before"},{"a":0,"b":2,"op":"sameParity"},{"a":2,"b":4,"op":"sameParity"}],range(6)),
        discover()
    ]
    (D/"census.json").write_text(json.dumps([dict(x) for x in censuses],separators=(",",":"))+"\n")
    (D/"cards.json").write_text(json.dumps(cards,indent=2)+"\n")
    for c in censuses:print({k:v for k,v in c.items() if k!="counts"})
    for c in cards:print(c)
