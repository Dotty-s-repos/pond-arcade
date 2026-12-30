"""Generate original fixed 5x5 exercises. Only an at-most-two-own-turn horizon."""
import random,json
from pathlib import Path
N=5; M=(1<<(N*N))-1
adj=[]
for p in range(25):
 r,c=divmod(p,5)
 adj.append(sum(1<<(rr*5+cc) for rr,cc in [(r-1,c),(r-1,c+1),(r,c-1),(r,c+1),(r+1,c-1),(r+1,c)] if 0<=rr<5 and 0<=cc<5))
top=31;bottom=31<<20;left=sum(1<<(5*r) for r in range(5));right=left<<4
def bits(mask):
 while mask:
  b=mask&-mask;yield b.bit_length()-1;mask^=b
def connected(mask,blue):
 start,end=(top,bottom) if blue else (left,right)
 reached=mask&start
 while True:
  if reached&end:return True
  frontier=0
  for i in bits(reached):frontier|=adj[i]
  new=reached|(frontier&mask)
  if new==reached:return False
  reached=new
def inspect(B,A):
 empty=M^(B|A);moves={}
 for p in bits(empty):
  b=B|(1<<p)
  if connected(b,True):moves[p]=dict(kind="now",replies={});continue
  replies={}
  # All responses, including opponent wins, not short circuit.
  remaining=empty^(1<<p)
  for q in bits(remaining):
   amber=A|(1<<q)
   wins=connected(amber,False)
   finish=[] if wins else [z for z in bits(remaining^(1<<q)) if connected(b|(1<<z),True)]
   replies[q]={"amberWins":wins,"finishes":finish}
  moves[p]={"kind":"forced" if replies and all(r["finishes"] for r in replies.values()) else "refuted","replies":replies}
 return moves
def board(b,a):return ''.join('B' if b>>i&1 else 'A' if a>>i&1 else '.' for i in range(25))
def main():
 rng=random.Random(20261225);cards={}
 for tries in range(1,20001):
  n=rng.choice([5,6,7,8]);order=rng.sample(range(25),2*n)
  b=sum(1<<i for i in order[:n]);a=sum(1<<i for i in order[n:])
  if connected(b,True) or connected(a,False):continue
  # Classify rapidly before exhaustively expanding replies.
  e=M^(b|a)
  now=[p for p in bits(e) if connected(b|1<<p,True)]
  ambernow=[p for p in bits(e) if connected(a|1<<p,False)]
  if len(now)==1 and 'now' not in cards:kind='now'
  elif now:continue
  else:
   forcing=[]
   for p in bits(e):
    bb=b|1<<p
    # An at-most-one-move opponent win must be prevented; then at least 2 blue immediate wins.
    if any(q!=p for q in ambernow):continue
    f=[q for q in bits(e^(1<<p)) if connected(bb|1<<q,True)]
    if len(f)>=2:forcing.append(p)
   if len(forcing)==1 and ambernow==forcing and 'block' not in cards:kind='block'
   elif len(forcing)>=2 and 'multiple' not in cards:kind='multiple'
   elif not forcing and not ambernow and 'none' not in cards:kind='none'
   elif len(forcing)==1 and not ambernow and 'fork' not in cards:kind='fork'
   else:continue
  names={'now':'Open channel','fork':'Twin routes','block':'The only breakwater','multiple':'Two ways across','none':'A longer crossing'}
  desc={'now':'One stone already has a winning destination. Mark every first move that guarantees the crossing within two blue turns, including instant wins.',
        'fork':'One first move makes two possible finishes. The opponent has a turn in between.',
        'block':'Amber is close to crossing west to east. Block that and preserve both finishing choices.',
        'multiple':'There may be more than one safe first move. Mark every guarantee.',
        'none':'The horizon is strict: there may be no guarantee within two blue moves. That is a valid answer.'}
  results=inspect(b,a)
  cards[kind]={"name":names[kind],"description":desc[kind],"board":board(b,a),"moves":results}
  print(kind,tries,cards[kind]['board'],[(p,r['kind']) for p,r in results.items() if r['kind']!='refuted'])
  if len(cards)==5:break
 assert len(cards)==5
 output=[cards[k] for k in ['now','fork','block','multiple','none']]
 Path('cards.json').write_text(json.dumps([dict(name=c['name'],description=c['description'],board=c['board']) for c in output],indent=2)+'\n')
 Path('oracle.json').write_text(json.dumps(output,separators=(',',':'))+'\n')
if __name__=='__main__':main()
