"""Independent Python reference: generate reachable occupancy sets from individual moves."""
import json,itertools,random
from pathlib import Path
d=Path(__file__).parent
def neighbors(w,h,i):
 x,y=i%w,i//w
 return [j for j in range(w*h) if abs(x-j%w)+abs(y-j//w)<=1]
def possible(frame):
 hidden=frame['hidden'];seen=set(frame['seen'])
 return [tuple(sorted(seen|set(x))) for k in range(len(hidden)+1) for x in itertools.combinations(hidden,k)]
def destinations(w,h,old):
 # Assign a destination to each old occupant; no double occupancy. This differs
 # from the browser's matching of a proposed occupancy pair.
 steps=[neighbors(w,h,x) for x in old]
 return set(tuple(sorted(a)) for a in itertools.product(*steps) if len(set(a))==len(a))
def solve(w,h,frames):
 paths={s:[s] for s in possible(frames[0])}
 comparisons=0
 for frame in frames[1:]:
  valid=set(possible(frame));nxt={}
  for old,path in paths.items():
   targets=destinations(w,h,old);comparisons+=len(targets)
   for new in sorted(valid&targets):
    if new not in nxt:nxt[new]=path+[new]
  paths=nxt
 counts=sorted(set(map(len,paths)))
 return {'counts':counts,'witnesses':{str(n):[list(s) for s in next(path for new,path in sorted(paths.items()) if len(new)==n)] for n in counts},'destinations':comparisons}
def frame(w,h,hidden,full):
 return {'hidden':sorted(hidden),'seen':sorted(set(full)-set(hidden))}
def make():
 rng=random.Random(2705);rounds=[]
 for j,(w,h,k,target) in enumerate([(3,3,2,'minimum'),(4,3,3,'maximum'),(4,4,3,'both')]):
  for attempt in range(20000):
   full=tuple(sorted(rng.sample(range(w*h),k)));frames=[]
   for _ in range(3):
    hidden=rng.sample(range(w*h),rng.randint(2,4));frames.append(frame(w,h,hidden,full))
    full=rng.choice(sorted(destinations(w,h,full)))
   r=solve(w,h,frames)
   low=max(len(f['seen']) for f in frames);high=min(len(f['seen'])+len(f['hidden']) for f in frames)
   if not r['counts']:continue
   first,last=r['counts'][0],r['counts'][-1]
   if first==last:continue
   good={'minimum':first>low and last==high,'maximum':first==low and last<high,'both':first>low and last<high}[target]
   if good:
    rounds.append({'name':['Edge of the hedge','The narrow walk','The moving shadows'][j],'w':w,'h':h,'frames':frames,'reference':r,'snapshotBounds':[low,high]});break
  else:raise RuntimeError(target)
 return rounds
if __name__=='__main__':
 rounds=make()
 (d/'rounds.json').write_text(json.dumps(rounds,indent=2)+'\n')
 for r in rounds:print(r['name'],r['snapshotBounds'],r['reference']['counts'],r['frames'])
