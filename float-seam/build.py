from pathlib import Path
p=Path(__file__).parent
t=(p/'template.html').read_text()
for k,v in [('MODEL','model.js'),('CARDS','cards.js'),('UI','ui.js')]:t=t.replace('/* '+k+' */',(p/v).read_text())
(p/'bench.html').write_text(t)
