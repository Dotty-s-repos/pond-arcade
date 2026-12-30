"""Finite graph oracle: explicit tuple transitions, independent of browser JS."""
import collections,json
START=('yard','high',False,False,False,None,False)
A=('workshop','yard','pier','key','striker','lamp','wait','bell','signal','read')
def transition(s,a):
    p,t,k,b,l,r,d=s
    if a=='workshop' and p in ('yard','pier'):p=a
    elif a in ('yard','pier') and p=='workshop':p=a
    elif r is None and a=='key' and p=='yard' and not k:k=True
    elif r is None and a=='striker' and p=='workshop' and k and not b:b=True
    elif r is None and a=='lamp' and p=='workshop' and not l:l=True
    elif r is None and a=='wait' and p=='pier':t='low' if t=='high' else 'high'
    elif r is None and a=='bell' and p=='pier' and t=='low' and b:r='bell'
    elif r is None and a=='signal' and p=='pier' and t=='high' and l:r='signal'
    elif r is not None and a=='read' and p=='pier' and not d:d=True
    else:return None
    return p,t,k,b,l,r,d
def obj(s):return dict(zip(('place','tide','key','striker','lamp','arrival','read'),s))
queue=collections.deque([START]);dist={START:0};routes={START:()};counts={START:1};edges=[]
while queue:
    s=queue.popleft()
    for a in A:
        n=transition(s,a)
        if n is None:continue
        edges.append((s,a,n))
        if n not in dist:dist[n]=dist[s]+1;routes[n]=routes[s]+(a,);counts[n]=counts[s];queue.append(n)
        elif dist[n]==dist[s]+1:counts[n]+=counts[s]
rev=collections.defaultdict(list)
for s,a,n in edges:rev[n].append(s)
end=[s for s in dist if s[-1]]
remaining={s:0 for s in end};q=collections.deque(end)
while q:
    n=q.popleft()
    for s in rev[n]:
        if s not in remaining:remaining[s]=remaining[n]+1;q.append(s)
report={'states':len(dist),'edges':len(edges),'finishable':len(remaining),'longest_remaining':max(remaining.values())}
for method in ('bell','signal'):
    goal=[s for s in end if s[-2]==method]
    d=min(dist[s] for s in goal)
    report[method]={'shortest':d,'routes':sum(counts[s] for s in goal if dist[s]==d),'example':list(routes[next(s for s in goal if dist[s]==d)])}
assert len(remaining)==len(dist)
data={'report':report,'states':[{'state':obj(s),'remaining':remaining[s],'route':routes[s],'actions':{a:obj(n) for a in A if (n:=transition(s,a)) is not None}} for s in dist]}
with open('oracle.json','w') as f:json.dump(data,f,separators=(',',':'))
with open('report.json','w') as f:json.dump(report,f,indent=2);f.write('\n')
print(json.dumps(report,indent=2))
