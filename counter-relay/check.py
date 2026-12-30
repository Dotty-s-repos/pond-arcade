"""Independent string-state forward BFS checks, plus all-path local invariants."""
from collections import Counter,deque
import unittest
from relay import CARDS,move,edges,census,solve

def enc(s):return "|".join("".join(x) for x in s)

def independent(code,cap):
    x=code.split("|")
    for source in range(3):
        for dest in (source-1,source+1):
            if dest<0 or dest>2 or not x[source] or len(x[dest])==cap:continue
            y=x.copy()
            y[dest]+=y[source][-1]
            y[source]=y[source][:-1]
            yield "|".join(y)

def forward(card):
    s,g=map(enc,(card.start,card.goal))
    q=deque([s]);d={s:0};ways={s:1}
    while q:
        t=q.popleft()
        if t==g:return d[t],ways[t]
        for u in independent(t,card.cap):
            if u not in d:
                d[u]=d[t]+1;ways[u]=ways[t];q.append(u)
            elif d[u]==d[t]+1:ways[u]+=ways[t]
    raise AssertionError("goal not reached")

class TestRelay(unittest.TestCase):
    def test_forward(self):
        for card,expected in zip(CARDS,[(5,1),(20,1)]):
            self.assertEqual(forward(card),expected)
            d,w=census(card)
            self.assertEqual((d[card.start],w[card.start]),expected)
            s=card.start
            for a,b in solve(card):s=move(s,a,b,card.cap)
            self.assertEqual(s,card.goal)

    def test_every_state(self):
        transitions=0
        for card,size in zip(CARDS,(240,2700)):
            d,w=census(card)
            self.assertEqual(len(d),size)
            for s,dist in d.items():
                e=list(edges(s,card.cap))
                self.assertEqual({enc(t) for t,_ in e},set(independent(enc(s),card.cap)))
                self.assertEqual(Counter(v for tray in s for v in tray),Counter(v for tray in card.goal for v in tray))
                self.assertTrue(all(len(tray)<=card.cap for tray in s))
                for t,(a,b) in e:
                    transitions+=1
                    self.assertEqual(move(t,b,a,card.cap),s)
                    self.assertIn(t,d)
                    self.assertLessEqual(abs(d[t]-dist),1)
                if dist:
                    best=[t for t,_ in e if d[t]==dist-1]
                    self.assertTrue(best)
                    self.assertEqual(w[s],sum(w[t] for t in best))
                else:self.assertEqual(w[s],1)
        print("verified",transitions,"directed transitions")

    def test_illegal(self):
        for card in CARDS:
            self.assertIsNone(move(card.start,0,2,card.cap))
            self.assertIsNone(move(card.start,1,1,card.cap))
            self.assertIsNone(move(card.goal,1,0,card.cap))
            self.assertIsNone(move(((),("P",),tuple("C"*card.cap)),1,2,card.cap))

if __name__=="__main__":unittest.main()
