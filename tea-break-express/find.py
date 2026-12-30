from collections import deque
import random,json
A=[(0,-1,'N'),(1,0,'E'),(0,1,'S'),(-1,0,'W')]
def solve(rows,capacity):
 h,w=len(rows),len(rows[0]);start=next((x,y) for y in range(h) for x in range(w) if rows[y][x]=='S')
 s=(*start,capacity,False); d={s:0}; n={s:1}; path={s:''}; q=deque([s]); goals=[]
 while q:
  u=q.popleft();x,y,e,p=u
  if rows[y][x]=='G' and p: goals.append(u);continue
  vlist=[]
  for dx,dy,a in A:
   xx,yy=x+dx,y+dy
   if 0<=xx<w and 0<=yy<h and rows[yy][xx]!='#':
    c=2 if rows[yy][xx]=='^' else 1
    if e>=c:vlist.append(((xx,yy,e-c,p or rows[yy][xx]=='P'),a))
  if rows[y][x]=='B' and e<capacity:vlist.append(((x,y,capacity,p),'R'))
  for v,a in vlist:
   if v not in d:d[v]=d[u]+1;n[v]=0;path[v]=path[u]+a;q.append(v)
   if d[v]==d[u]+1:n[v]+=n[u]
 if not goals:return None
 m=min(d[v] for v in goals);g=[v for v in goals if d[v]==m];return m,sum(n[v] for v in g),path[g[0]],len(d)
if __name__=='__main__':
 rng=random.Random(2658)
 for w,h,cap,limit in [(5,4,4,8),(6,5,5,12),(7,6,5,17)]:
  for it in range(200000):
   arr=rng.choices('.^#B',weights=[40,24,19,17],k=w*h);s,p,g=rng.sample(range(w*h),3);arr[s]='S';arr[p]='P';arr[g]='G';rows=[''.join(arr[y*w:(y+1)*w]) for y in range(h)];r=solve(rows,cap)
   if not r or r[1]!=1 or r[0]<limit or r[2].count('R')<(2 if w>5 else 1):continue
   geo=solve(rows,50)
   if not geo or r[0]-geo[0]<2:continue
   print(rows,cap,r,geo);break
