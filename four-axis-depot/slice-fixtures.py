"""Reference slice distances using the independent endpoint-predicate graph."""
from pathlib import Path
import json
from audit import spec, B, endpoint_graph, bfs, origin
D=Path(__file__).resolve().parent
def record(p,k,b):
 graph=endpoint_graph(k,b);dist,_=bfs(graph,p)
 return {",".join(map(str,q)):n for q,n in sorted(dist.items())}
out={}
for name,b in [("empty",set()),("crates",B)]:
 out[name]={m["id"]:record(origin,m["support"],b) for m in spec["modes"]}
# Verify a non-origin start, including unreachable points and corner case.
out["custom"]={"from":[1,0,0,0],"mode":"pair","map":"empty","dist":record((1,0,0,0),2,set())}
(D/"slice-fixtures.json").write_text(json.dumps(out,separators=(",",":"))+"\n")
print("12 origin reference maps and one non-origin map")
