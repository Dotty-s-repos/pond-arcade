from pathlib import Path
import json
d=Path(__file__).resolve().parent
data=json.loads((d/'reference.json').read_text())
summary={r['n']:{k:r[k] for k in ('best','best_inventory_count','inventories','feasible')} for r in data}
options=''.join(f'<option value="{n}"'+(' selected' if n==6 else '')+f'>{n} guests</option>' for n in summary)
table=''.join(f'<tr><th scope="row">{n}</th><td>{r["best"]}</td><td>{r["best_inventory_count"]}</td></tr>' for n,r in summary.items())
s=(d/'template.html').read_text().replace('OPTIONS',options).replace('TABLE',table).replace('/*MODEL*/',(d/'model.js').read_text()).replace('/*UI*/',(d/'ui.js').read_text().replace('SUMMARY',json.dumps(summary,separators=(',',':'))))
(d/'play.html').write_text(s)
