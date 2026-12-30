from pathlib import Path
import json
s=Path('template.html').read_text()
for key,value in [('MODEL',Path('model.js').read_text()),('CARDS',json.dumps(json.loads(Path('cards.json').read_text()),separators=(',',':'))),('UI',Path('ui.js').read_text())]:
 s=s.replace('/* '+key+' */',value)
Path('play.html').write_text(s)
