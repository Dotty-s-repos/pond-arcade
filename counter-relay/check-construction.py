"""Check the constructive sufficiency proof, for every swap depth, cap 2–12."""
from relay import move
from anchors import anchors
count=0
for cap in range(2,13):
    goal=(tuple(range(cap)),(),tuple(range(cap,2*cap)))
    def run(seq):
        s=goal
        for a,b in seq:
            s=move(s,a,b,cap);assert s is not None
            assert anchors(s,cap)==anchors(goal,cap)
        return s
    # Top-to-top bridge transposition.
    expected=[list(x) for x in goal]
    expected[0][-1],expected[2][-1]=expected[2][-1],expected[0][-1]
    assert run([(0,1),(2,1),(1,0),(1,2)])==tuple(map(tuple,expected));count+=1
    # Swap any adjacent pair above one anchor by parking the k layers above it.
    for a,r in ((0,2),(2,0)):
        for k in range(cap-2):
            seq=[(a,1)]*k+[(r,1),(a,1),(a,1),(1,r),(1,a),(r,1),(1,a),(1,r)]+[(1,a)]*k
            expected=[list(x) for x in goal]
            expected[a][-k-1],expected[a][-k-2]=expected[a][-k-2],expected[a][-k-1]
            assert run(seq)==tuple(map(tuple,expected));count+=1
print(count,"constructive adjacent transpositions verified, capacities 2–12")
