from pathlib import Path
p=Path('play.template.html').read_text()
for token,src in [('/*MODEL*/','quay.js'),('/*ART*/','art.js'),('/*UI*/','ui.js')]:
    assert p.count(token)==1
    p=p.replace(token,Path(src).read_text())
Path('play.html').write_text(p)
