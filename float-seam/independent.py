import json,itertools,collections,sys
from pathlib import Path
data=json.loads(Path(sys.argv[1]).read_text());hist=collections.Counter();wins=[0,0,0,0];checks=0
pins=[[],[(0,0)],[(0,0),(1,0),(4,0),(5,0)],[(i,1) for i in range(5)]]
for m in range(65536):
 a=[(m>>i)&1 for i in range(16)];finite=0;rep=0
 for k in range(4):
  seqs=[(a[4*k:4*k+4],0),(a[k::4],1)]
  for seq,target in seqs:
   # Independent: search all starting indices and all lengths on
   # the finite and circular sequence, not a run accumulator.
   for start in range(4):
    for length in range(1,5):
     if start+length<=4 and all(seq[i]==target for i in range(start,start+length)):finite=max(finite,length)
     if all(seq[i%4]==target for i in range(start,start+length)):rep=max(rep,length)
 a_total=sum(a)
 assert data['all'][m]==[finite,(-1 if rep==4 else rep),a_total];checks+=1
 if a_total==8:
  hist[f'{finite}/'+('Infinity' if rep==4 else str(rep))]+=1
  for i,p in enumerate(pins):
   if i and all(a[j]==v for j,v in p) and ((i==1 and finite<=1 and rep<=1) or (i==2 and rep<=2) or (i==3 and finite<=2 and rep<=3)):wins[i]+=1
assert dict(hist)==data['hist'];assert wins==data['wins'];checks+=2
print(checks,'independent comparisons',dict(hist),'card solutions',wins)
