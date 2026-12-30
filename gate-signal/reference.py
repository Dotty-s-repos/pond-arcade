"""Independent exhaustive history generator; enumerate all action strings."""
import itertools,random,json
from pathlib import Path
NAMES=['Candle','Gate','Flag']
def world(start,seq):
    state=start;history=[state]
    for bit in seq:
        state ^= 1<<bit;history.append(state)
    return tuple(history)
def histories(n,start,end):
    return [(seq,h) for seq in itertools.product(range(3),repeat=n) if (h:=world(start,seq))[-1]==end]
def matching(records,clues):
    return [(seq,h) for seq,h in records if all((h[t]>>b)&1==v for t,b,v,w in clues)]
def make_round(n,seed,title):
    rng=random.Random(seed)
    for attempt in range(300):
        start=rng.randrange(8);seq=tuple(rng.randrange(3) for _ in range(n))
        if len(set(seq))<3:continue
        if n>=7 and (min(seq.count(i) for i in range(3))<2 or max(seq.count(i) for i in range(3))>4):continue
        h=world(start,seq);records=histories(n,start,h[-1])
        clues=[(t,b,(h[t]>>b)&1,0 if b==0 else 1 if b==2 else (t%2)) for t in range(1,n) for b in range(3)]
        rng.shuffle(clues)
        for clue in list(clues):
            subset=[x for x in clues if x!=clue]
            if len(matching(records,subset))==1:clues=subset
        a=[c for c in clues if c[3]==0];b=[c for c in clues if c[3]==1]
        if len(a)<2 or len(b)<2 or len(clues)<n-1:continue
        if len({c[0] for c in clues})<n-2:continue
        assert len(matching(records,clues))==1
        assert all(len(matching(records,[x for x in clues if x!=c]))>1 for c in clues)
        counts=[len(records),len(matching(records,a)),len(matching(records,b)),1]
        if min(counts[1:3])<3:continue
        return dict(title=title,n=n,start=start,end=h[-1],clues=sorted(clues)),dict(seq=seq,history=h,counts=counts,omit=[len(matching(records,[x for x in sorted(clues) if x!=c])) for c in sorted(clues)])
    raise RuntimeError('no round')
if __name__=='__main__':
    pairs=[make_round(n,s,title) for n,s,title in [(5,14,'The early watch'),(7,23,'The lantern ledger'),(9,37,'The last signal')]]
    rounds=[x[0] for x in pairs];answers=[x[1] for x in pairs]
    Path('rounds.json').write_text(json.dumps(rounds,indent=2)+'\n')
    Path('answers.json').write_text(json.dumps(answers,indent=2)+'\n')
    for r,a in pairs:print(r,a)
