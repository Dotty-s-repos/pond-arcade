from pathlib import Path
p=Path(__file__).resolve().parent
s=(p/'template.html').read_text()
for marker,f in [('/*MODEL*/','model.js'),('/*UI*/','ui.js')]:s=s.replace(marker,(p/f).read_text())
(p/'play.html').write_text(s)
