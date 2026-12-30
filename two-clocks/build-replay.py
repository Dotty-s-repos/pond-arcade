from pathlib import Path
p=Path(__file__).parent
s=(p/'replay-template.html').read_text()
for tag,file in [('__MAP__','map.json'),('__REPORT__','report.json'),('__ENGINE__','expedition.js'),('__REPLAY__','replay.js'),('__UI__','replay-ui.js')]:
    val=(p/file).read_text()
    assert tag in s and '</script' not in val.lower()
    s=s.replace(tag,val)
(p/'replay.html').write_text(s)
