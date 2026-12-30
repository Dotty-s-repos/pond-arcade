from pathlib import Path
d=Path(__file__).parent
html=(d/'desk.template.html').read_text()
for marker,file in [('/*ENGINE*/','recorder.js'),('/*CASES*/','cases.json'),('/*UI*/','desk-ui.js')]:
    assert html.count(marker)==1
    text=(d/file).read_text()
    assert '</script' not in text.lower()
    html=html.replace(marker,text)
(d/'desk.html').write_text(html)
