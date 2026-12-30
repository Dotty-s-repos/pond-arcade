from pathlib import Path
import json
root=Path(__file__).resolve().parent
src=(root/'template.html').read_text()
for name,content in [('MODEL',(root/'model.js').read_text()),('CARDS',json.dumps(json.loads((root/'cards.json').read_text()),ensure_ascii=False,separators=(',',':'))),('UI',(root/'ui.js').read_text())]:
 src=src.replace('__'+name+'__',content)
(root/'play.html').write_text(src)
