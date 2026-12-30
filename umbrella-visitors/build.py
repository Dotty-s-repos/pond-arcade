from pathlib import Path
import base64
s=Path('template.html').read_text()
for k,v in {'IMAGE':base64.b64encode(Path('pond.png').read_bytes()).decode(),'LEVELS':'const LEVELS='+Path('levels.json').read_text().strip()+';','MODEL':Path('model.js').read_text(),'UI':Path('ui.js').read_text()}.items():s=s.replace('@@'+k+'@@',v)
assert '@@' not in s
Path('play.html').write_text(s)
