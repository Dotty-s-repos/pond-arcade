from pathlib import Path
p=Path(__file__).resolve().parent
s=(p/'pairs-template.html').read_text()
for tag,src in [('MODEL','model.js'),('PAIRS','pairs.js'),('UI','pairs-ui.js')]:
    assert s.count('/*'+tag+'*/')==1
    s=s.replace('/*'+tag+'*/',(p/src).read_text())
(p/'pairs.html').write_text(s)
