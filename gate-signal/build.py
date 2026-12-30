from pathlib import Path as P
import base64
s=P('template.html').read_text()
for key,p in [('ROUNDS','rounds.json'),('CORE','core.js'),('UI','ui.js')]:s=s.replace('__'+key+'__',P(p).read_text().replace('<','\\u003c') if key=='ROUNDS' else P(p).read_text())
s=s.replace('__ART__',base64.b64encode(P('gate-night.png').read_bytes()).decode())
P('play.html').write_text(s)
