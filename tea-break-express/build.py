from pathlib import Path
import json
p=Path(__file__).parent
s=(p/'template.html').read_text()
r=json.loads((p/'reference.json').read_text())
for placeholder,content in [('MODEL',(p/'model.js').read_text()),('CARDS',(p/'cards.json').read_text().strip()),('PARS',json.dumps([x['par'] for x in r])),('UI',(p/'ui.js').read_text())]:s=s.replace('/*'+placeholder+'*/',content)
(p/'play.html').write_text(s)
