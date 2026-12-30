from pathlib import Path
p=Path(__file__).parent
s=(p/'template.html').read_text()
for k,f in [('/*MODEL*/','model.js'),('/*UI*/','ui.js')]:
    assert s.count(k)==1
    s=s.replace(k,(p/f).read_text())
(p/'play.html').write_text(s)
