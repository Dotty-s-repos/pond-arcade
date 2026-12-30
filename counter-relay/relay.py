"""Counter Relay: a small reversible kitchen puzzle. Python 3, standard library."""
from collections import deque
from dataclasses import dataclass
import argparse,json

NAMES={"P":"Patty","C":"Cheese","T":"Tomato","L":"Lettuce"}
LABELS=("Left","Pass","Right")
State=tuple[tuple[str,...],...]
DIRECT=((0,1),(1,0),(1,2),(2,1))

@dataclass(frozen=True)
class Card:
    name:str
    cap:int
    start:State
    goal:State

CARDS=(
    Card("First service",3,(tuple("PPC"),tuple("T"),tuple("CL")),(tuple("PCT"),(),tuple("CLP"))),
    Card("Closing time",4,(tuple("PTLT"),tuple("PLCC"),()),(tuple("PCTL"),(),tuple("CLPT"))),
)

def move(s:State,a:int,b:int,cap:int)->State|None:
    if (a,b) not in DIRECT or not s[a] or len(s[b])>=cap:
        return None
    t=list(s)
    t[a],t[b]=s[a][:-1],s[b]+s[a][-1:]
    return tuple(t)

def edges(s,cap):
    for a,b in DIRECT:
        t=move(s,a,b,cap)
        if t is not None: yield t,(a,b)

def census(card):
    d={card.goal:0};w={card.goal:1};q=deque([card.goal])
    while q:
        s=q.popleft()
        for t,_ in edges(s,card.cap):
            if t not in d:
                d[t]=d[s]+1
                w[t]=w[s]
                q.append(t)
            elif d[t]==d[s]+1:
                w[t]+=w[s]
    return d,w

def solve(card,s=None):
    d,w=census(card)
    s=card.start if s is None else s
    if s not in d: return None
    route=[]
    while s!=card.goal:
        t,m=next((t,m) for t,m in edges(s,card.cap) if d[t]==d[s]-1)
        route.append(m)
        s=t
    return route

def describe(s):
    return "\n".join(f"{label}: {' → '.join(NAMES[x] for x in tray) or '(empty)'}" for label,tray in zip(LABELS,s))

def play(card):
    s=card.start;history=[]
    print(card.name,"| stack ingredients bottom to top; move one top ingredient between adjacent trays.")
    print("Goal:\n"+describe(card.goal))
    while s!=card.goal:
        print("\n"+describe(s))
        cmd=input("Move L/P/R e.g. L P, undo, reset, distance, or quit: ").lower().split()
        if cmd==["quit"]:return
        if cmd==["undo"] and history:s=history.pop()
        elif cmd==["reset"]:s=card.start;history=[]
        elif cmd==["distance"]:print("Fewest moves remaining:",len(solve(card,s)))
        elif len(cmd)==2 and all(x in ("l","p","r") for x in cmd):
            a,b=("lpr".index(x) for x in cmd);t=move(s,a,b,card.cap)
            if t is None:print("Illegal move: destination full, source empty, or not adjacent.")
            else:history.append(s);s=t
        else:print("No move made.")
    print(f"Order up! {len(history)} moves. Shortest: {len(solve(card))}.")

if __name__=="__main__":
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--card",type=int,choices=(1,2),default=1)
    ap.add_argument("--report",action="store_true")
    args=ap.parse_args()
    if args.report:
        data=[]
        for card in CARDS:
            d,w=census(card)
            data.append(dict(name=card.name,capacity=card.cap,reachable=len(d),diameter_from_goal=max(d.values()),shortest=d[card.start],shortest_routes=w[card.start],unique_states=sum(x==1 for x in w.values())))
        print(json.dumps(data,indent=2))
    else:play(CARDS[args.card-1])
