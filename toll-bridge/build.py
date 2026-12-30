from pathlib import Path
import base64,html
D=Path(__file__).resolve().parent
def uri(name,mime):
 return 'data:'+mime+';base64,'+base64.b64encode((D/name).read_bytes()).decode()
p=(D/'page.template').read_text()
files=['spread.gstudio','gather.gstudio','spread.mid','gather.mid','compose.py','check.json','spread-timing.json','gather-timing.json','spread.flac','gather.flac']
for token,value in {'@@SPREAD@@':uri('spread.flac','audio/flac'),'@@GATHER@@':uri('gather.flac','audio/flac'),'@@ENGINE@@':(D/'arranger.js').read_text(),'@@DOWNLOADS@@':''.join(f'<a class="download" download="{html.escape(n)}" href="{uri(n,"application/octet-stream")}">{html.escape(n)}</a>' for n in files)}.items():p=p.replace(token,value)
assert '@@' not in p
(D/'listen.html').write_text(p)
