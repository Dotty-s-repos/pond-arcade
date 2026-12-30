from pathlib import Path
root=Path(__file__).resolve().parent
s=(root/'template.html').read_text()
for marker,name in [('/*MODEL*/','model.js'),('/*UI*/','ui.js')]:
    assert s.count(marker)==1
    s=s.replace(marker,(root/name).read_text())
(root/'play.html').write_text(s)
