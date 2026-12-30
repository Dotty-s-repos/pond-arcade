"""Generate independent rational arithmetic fixtures for every pin combination up to size 2."""
from fractions import Fraction
from itertools import combinations
from math import sin,pi
from pathlib import Path
import json
fixtures=[]
for k in range(3):
 for pins in combinations(range(1,24),k):
  for pluck in range(1,24):
   # A standing-wave mode has sin(pi*h*x) zero iff h*x is an integer.
   # Compute node decisions via Fraction; also check every decision numerically.
   live=[]
   for h in range(1,25):
    allowed=all((h*Fraction(p,24)).denominator==1 for p in pins)
    exciting=(h*Fraction(pluck,24)).denominator!=1
    assert allowed==all(abs(sin(pi*h*p/24))<1e-10 for p in pins)
    assert exciting==(abs(sin(pi*h*pluck/24))>=1e-10)
    if allowed and exciting:live.append(h)
   fixtures.append([pins,pluck,live])
Path('fixtures.json').write_text(json.dumps(fixtures,separators=(',',':'))+'\n')
print(len(fixtures),'fixtures',len(fixtures)*24,'partial decisions')
