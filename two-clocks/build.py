from pathlib import Path
here=Path(__file__).parent
s=(here/'template.html').read_text()
for mark,file in [('__MAP__','map.json'),('__ENGINE__','expedition.js'),('__UI__','ui.js')]:
    data=(here/file).read_text()
    assert mark in s and '</script' not in data.lower()
    s=s.replace(mark,data)
(here/'play.html').write_text(s)
