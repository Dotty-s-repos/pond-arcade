from collections import deque
from random import Random
N=5
D=[(-1,0),(0,1),(1,0),(0,-1)]
A='LRFnesw'
def move(m,s,a):
 r,c,h=s
 if a=='L':return (r,c,(h-1)%4)
 if a=='R':return (r,c,(h+1)%4)
 if a!='F': h='nesw'.index(a)
 dr,dc=D[h];r+=dr;c+=dc
 return (r,c,h) if (r,c) in m else None
def solve(m,s,g):
 q=deque([s]);d={s:0};count={s:1};path={s:''};wins=[]
 while q:
  x=q.popleft()
  if wins and d[x]>d[wins[0]]:break
  if tuple(t[:2] for t in x)==g:wins.append(x);continue
  for a in A:
   y=tuple(move(b,t,a) for b,t in zip(m,x))
   if None in y:continue
   if y not in d:d[y]=d[x]+1;count[y]=0;path[y]=path[x]+a;q.append(y)
   if d[y]==d[x]+1:count[y]+=count[x]
 return (d[wins[0]],sum(count[w] for w in wins),path[wins[0]]) if wins else None
if __name__=='__main__':
 rng=Random(271)
 chosen={}
 for i in range(5000):
  cells=[(r,c) for r in range(N) for c in range(N)]
  m=tuple(set(rng.sample(cells,18)) for _ in range(2))
  s=tuple((*rng.choice(sorted(b)),rng.randrange(4)) for b in m)
  g=tuple(rng.choice(sorted(b-set([t[:2]]))) for b,t in zip(m,s))
  result=solve(m,s,g)
  if not result:continue
  n,k,p=result
  if n in (5,8,11) and n not in chosen and k<=3 and any(a in p for a in 'nesw') and 'F' in p and any(a in p for a in 'LR'):
   chosen[n]=1
   print(n,k,p,s,g,flush=True)
   for b in m:print('\n'.join(''.join('.' if (r,c) in b else '#' for c in range(N)) for r in range(N)),flush=True)
  if len(chosen)==3:break
