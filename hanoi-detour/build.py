from pathlib import Path
here=Path(__file__).resolve().parent
x=(here/'template.html').read_text()
for tag,src in [('MODEL','model.js'),('UI','ui.js')]:
    assert x.count('/*'+tag+'*/')==1
    x=x.replace('/*'+tag+'*/',(here/src).read_text())
(here/'inspect.html').write_text(x)
