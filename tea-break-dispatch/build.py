from pathlib import Path
p=Path(__file__).parent;s=(p/'template.html').read_text()
for a,b in {'MODEL':'model.js','DISPATCH':'dispatch.js','CARDS':'cards.json','UI':'ui.js'}.items():s=s.replace('/*'+a+'*/',(p/b).read_text().strip())
(p/'dispatch.html').write_text(s)
