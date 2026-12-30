import json
from pathlib import Path
cards=json.loads(Path('cards.json').read_text())
data=[{k:v for k,v in c.items() if k not in ('solution','unclued')} for c in cards]
html=Path('template.html').read_text().replace('/*MODEL*/',Path('model.js').read_text()).replace('/*DATA*/',json.dumps(data,ensure_ascii=False,separators=(',',':'))).replace('/*UI*/',Path('ui.js').read_text())
Path('play.html').write_text(html)
