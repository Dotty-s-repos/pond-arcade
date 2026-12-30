"""Independent Python reference: recursively tile the least-index uncovered cell."""
from functools import lru_cache
from collections import defaultdict
from itertools import product
from hashlib import sha256
import json
R=4;FULL=(1<<16)-1
rects=[(sum(1<<(4*r+c) for r in range(r0,r1+1) for c in range(c0,c1+1)),(r0,c0,r1,c1)) for r0,r1 in product(range(4),repeat=2) if r0<=r1 for c0,c1 in product(range(4),repeat=2) if c0<=c1]
by=[[(m,rc) for m,rc in rects if m>>i&1] for i in range(16)]
@lru_cache(None)
def opt(s):
 if s==0:return 0,1
 q=(s&-s).bit_length()-1;best=17;n=0
 for m,_ in by[q]:
  if s&m==m:
   k,w=opt(s^m);k+=1
   if k<best:best,n=k,w
   elif k==best:n+=w
 return best,n
@lru_cache(None)
def greedy(s):
 if not s:return 0
 options=[m for m,_ in rects if s&m==m]
 mx=max(m.bit_count() for m in options)
 return 1+min(greedy(s^m) for m in options if m.bit_count()==mx)
def connected(s):
 q=s&-s;seen=0
 while q:
  pick=q&-q;q^=pick
  if pick&seen:continue
  seen|=pick;i=pick.bit_length()-1;r,c=divmod(i,4)
  for dr,dc in ((0,1),(0,-1),(1,0),(-1,0)):
   a,b=r+dr,c+dc
   if 0<=a<4 and 0<=b<4:q|=(1<<(4*a+b))&s&~seen
 return seen==s
def show(s):return '/'.join(''.join('#' if s>>((4*r+c))&1 else '.' for c in range(4)) for r in range(4))
if __name__=='__main__':
 h=sha256();rev=0;uniq=0;examples=[]
 for s in range(65536):
  k,n=opt(s);g=greedy(s)
  h.update((f'{s},{k},{n},{g}\n').encode())
  if g>k:
   rev+=1
   if n==1:
    uniq+=1
    if s.bit_count()>=9 and connected(s):examples.append((g-k,s.bit_count(),k,g,s,show(s)))
 print(json.dumps(dict(hash=h.hexdigest(),blocked=rev,unique=uniq)))
 print(sorted(examples,reverse=True)[:40])
