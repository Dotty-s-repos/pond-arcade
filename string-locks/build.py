from pathlib import Path
p=Path('template.html').read_text()
for marker,name in [('MODEL','model.js'),('UI','ui.js')]:
 s=Path(name).read_text();assert '</script' not in s.lower();p=p.replace('/* '+marker+' */',s)
Path('play.html').write_text(p)
