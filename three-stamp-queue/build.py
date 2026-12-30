from pathlib import Path
p=Path(__file__).resolve().parent
s=(p/'template.html').read_text()
for marker,name in [('/*MODEL*/','model.js'),('/*UI*/','ui.js')]:
 assert s.count(marker)==1
 s=s.replace(marker,(p/name).read_text())
(p/'play.html').write_text(s)
