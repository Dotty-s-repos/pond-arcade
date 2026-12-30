from pathlib import Path
import json
p=Path(__file__).parent
rounds=json.loads((p/'rounds.json').read_text())
# No embedded answer key; the browser computes it.
for r in rounds:r.pop('reference');r.pop('snapshotBounds')
s=(p/'template.html').read_text().replace('__CORE__',(p/'core.js').read_text()).replace('__ROUNDS__',json.dumps(rounds,separators=(',',':'))).replace('__UI__',(p/'ui.js').read_text())
(p/'play.html').write_text(s)
