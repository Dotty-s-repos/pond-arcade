from pathlib import Path
import json,random,itertools
from reference import matching,histories,world
R=json.loads(Path('rounds.json').read_text())
rng=random.Random(41);out=[]
for r in R:
 rec=histories(r['n'],r['start'],r['end'])
 for d in [[-1]*r['n']]+[[rng.choice([-1,-1,0,1,2]) for _ in range(r['n'])] for _ in range(255)]:
  records=[(seq,h) for seq,h in rec if all(b==-1 or seq[i]==b for i,b in enumerate(d))]
  counts=[len(matching(records,[c for c in r['clues'] if source=='both' or source==c[3]])) for source in ['both',0,1]]
  out.append(dict(round=r['title'],draft=d,counts=counts))
# All 3^3 complete action histories, all partial drafts, all start/end states,
# random single-bit reports on 2 intermediate watches including contradictions.
for _ in range(768):
 n=rng.choice([2,3,4,5]);start=rng.randrange(8);end=rng.randrange(8)
 clues=[(rng.randint(1,n-1),rng.randrange(3),rng.randrange(2),rng.randrange(2)) for _ in range(rng.randrange(0,7))]
 r=dict(n=n,start=start,end=end,clues=clues)
 d=[rng.choice([-1,-1,0,1,2]) for _ in range(n)]
 rec=[(seq,h) for seq,h in histories(n,start,end) if all(b==-1 or seq[i]==b for i,b in enumerate(d))]
 counts=[len(matching(rec,[c for c in clues if source=='both' or source==c[3]])) for source in ['both',0,1]]
 out.append(dict(spec=r,draft=d,counts=counts))
Path('fixtures.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
print(len(out))
