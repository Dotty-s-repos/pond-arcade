from pathlib import Path
p=Path('template.html').read_text()
for marker,file in [('MODEL','model.js'),('CARDS','cards.json'),('UI','ui.js')]:p=p.replace('/*'+marker+'*/',Path(file).read_text())
Path('play.html').write_text(p)
