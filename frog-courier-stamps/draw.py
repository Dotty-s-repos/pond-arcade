from pathlib import Path
from gpt_paint import Canvas
from PIL import Image
import json

D=Path(__file__).resolve().parent
W,H=280,320
cards=[
 ("first","FIRST DELIVERY","07","#e1eccb","#a9d4bb","#396c60","#b65d44","A small frog carries an envelope across a lily pad toward the red postbox."),
 ("stair","STAIR POST","15","#f2d9ab","#d7b58c","#7b5d53","#b34b49","A frog climbs three terraced levels of ochre stone past a red postal flag."),
 ("round","ROUND THE POND","23","#c8dce0","#7aaebd","#315a6b","#ce7860","A frog beside the nighttime pond looks toward the lantern-lit postbox and reflected moon.")
]
def frog(c,x,y,scale=1):
 def box(a,b,d,e):return (x+a*scale,y+b*scale,x+d*scale,y+e*scale)
 def ell(b,color,outline=None):c.ellipse(box(*b),color,outline=outline,width=2 if outline else 1)
 def poly(points,color,outline=None):c.polygon([(x+a*scale,y+b*scale) for a,b in points],color,outline=outline,width=2)
 def stroke(points,color,width=2):c.stroke([(x+a*scale,y+b*scale) for a,b in points],color,width=width)
 # Frog has olive legs, two bulging eyes, and a small canvas satchel.
 ell((-22,-5,20,18),"#7bae6b","#355a48")
 ell((-29,6,-5,20),"#88bb72","#355a48");ell((6,6,31,20),"#88bb72","#355a48")
 ell((-19,-22,21,9),"#a0ce7b","#355a48")
 ell((-17,-29,-1,-9),"#b8d990","#355a48");ell((3,-29,19,-9),"#b8d990","#355a48")
 ell((-11,-23,-6,-17),"#263d34");ell((9,-23,14,-17),"#263d34")
 stroke([(-8,-3),(0,1),(9,-3)],"#355a48")
 ell((-15,1,-10,5),"#e2a17e");ell((12,1,17,5),"#e2a17e")
 poly([(12,1),(26,3),(27,14),(10,13)],"#e3b67e","#765a49")
 stroke([(14,-2),(22,4)],"#765a49")
 poly([(14,5),(24,5),(24,11),(14,11)],"#ffefc6","#765a49")
 stroke([(14,5),(19,8),(24,5)],"#b28c69",1)
def mailbox(c,x,y,palette):
 red=palette
 c.rectangle((x+11,y+31,x+19,y+63),"#7d6c52")
 c.rectangle((x,y+9,x+37,y+37),red,outline="#514a47",width=2)
 c.ellipse((x,y-1,x+37,y+23),red,outline="#514a47",width=2)
 c.rectangle((x+5,y+10,x+32,y+29),red)
 c.rectangle((x+8,y+13,x+30,y+17),"#293b3c")
 c.stroke([(x+36,y+23),(x+43,y+23),(x+43,y+5)],"#bf8d57",width=3)
 c.rectangle((x+43,y+5,x+53,y+12),"#f6d59a",outline="#7b594c")
def base(c):
 c.add_layer("Paper shadow and perforated edge")
 c.rectangle((28,23,254,300),"#385451")
 c.rectangle((21,16,249,293),"#fbf0cf")
 for x in range(24,251,14):
  c.ellipse((x-4,11,x+4,21),"#52706b");c.ellipse((x-4,288,x+4,298),"#52706b")
 for y in range(20,294,14):
  c.ellipse((15,y-4,25,y+4),"#52706b");c.ellipse((245,y-4,255,y+4),"#52706b")
 c.rectangle((35,32,235,278),"#f5e6bf",outline="#c29b68",width=1)
def draw(card):
 ident,title,number,sky,water,dark,red,alt=card
 c=Canvas(W,H,"#52706b");c.set_quality(2)
 base(c)
 c.add_layer("Scenery colors and silhouettes")
 c.rectangle((42,61,228,230),sky,outline=dark,width=2)
 if ident=="first":
  c.ellipse((166,75,204,113),"#f7daa0")
  c.polygon([(44,139),(73,111),(112,133),(143,105),(173,128),(227,110),(227,229),(44,229)],"#88b48d")
  c.rectangle((44,151,227,229),water)
  for x,y in [(60,167),(115,201),(195,169)]:
   c.stroke([(x,y),(x+22,y),(x+29,y-2)],"#e7f2ce",width=2)
  c.ellipse((52,180,144,224),"#82a96f",outline=dark,width=2)
  c.polygon([(96,201),(144,187),(144,215)],water)
  c.ellipse((155,176,222,209),"#b2c993",outline=dark,width=2)
  c.polygon([(189,194),(222,180),(223,204)],water)
  c.ellipse((60,178,72,190),"#f2b8a1")
  c.ellipse((68,176,79,188),"#fbd7b7")
  c.add_layer("Postbox and reeds")
  mailbox(c,170,127,red)
  for x in (51,59,216,222):
   c.stroke([(x,222),(x-3,203),(x+3,194)],dark,width=2)
  c.add_layer("Courier with shoulder bag")
  frog(c,101,193,1.12)
 elif ident=="stair":
  c.ellipse((60,74,99,113),"#fbecbf")
  c.polygon([(45,136),(82,104),(107,125),(153,86),(195,129),(227,110),(227,229),(45,229)],"#c4a080")
  c.polygon([(45,202),(100,202),(100,170),(155,170),(155,135),(227,135),(227,229),(45,229)],"#9a745c",outline=dark,width=2)
  for x,y,r in [(45,202,100),(100,170,155),(155,135,227)]:
   c.stroke([(x,y),(r,y)],"#e8ce99",width=5)
   c.stroke([(x+5,y+13),(r-2,y+13)],"#7b5d53",width=1)
  for x,y in [(63,212),(117,183),(180,150),(195,179),(200,211)]:
   c.rectangle((x,y,x+15,y+6),"#b99572",outline="#8b6957",width=1)
  c.add_layer("Postbox and trail markers")
  mailbox(c,176,74,red)
  for x,y in [(74,194),(131,163),(207,129)]:c.ellipse((x-3,y-6,x+3,y),"#f4d791")
  c.add_layer("Courier with shoulder bag")
  frog(c,123,149,.92)
 else:
  c.rectangle((44,63,227,229),"#385a72")
  c.ellipse((170,75,200,105),"#eadba9")
  for x,y in [(59,83),(77,98),(117,76),(152,91),(212,84)]:c.ellipse((x,y,x+2,y+2),"#f7e7b9")
  c.polygon([(44,139),(74,123),(102,138),(127,117),(160,136),(191,120),(227,134),(227,229),(44,229)],"#324e5d")
  c.rectangle((44,151,227,229),water)
  for i in range(5):
   x=185-(i%2)*9;y=159+i*9
   c.stroke([(x-13+i,y),(x+16-i,y)],"#dbe6c9",width=2)
  c.ellipse((45,173,122,222),"#8fae94",outline=dark,width=2)
  c.polygon([(84,198),(121,183),(122,210)],water)
  c.ellipse((152,145,222,179),"#748f85",outline=dark,width=2)
  c.add_layer("Postbox and lantern")
  mailbox(c,164,101,red)
  c.ellipse((207,126,221,141),"#ebd199",outline="#ad9375",width=2)
  c.stroke([(214,126),(214,117),(221,117)],"#d2b689",width=2)
  c.add_layer("Courier with shoulder bag")
  frog(c,83,187,1.02)
 c.add_layer("Letterpress titles and route numbers")
 c.text(46,40,"POND POST","#31554d",2)
 c.text(201,39,number,red,2)
 c.rectangle((44,236,226,238),dark)
 c.text(47,246,title,dark,1)
 c.text(47,262,"ROUTE "+number+"  /  F L R",dark,1)
 c.ellipse((206,247,219,260),red)
 c.stroke([(208,253),(212,257),(217,250)],"#fff3d6",width=1)
 c.save(D/(ident+".gpaint"));c.export(D/(ident+".png"))
 reload=Canvas.load(D/(ident+".gpaint"));reload.export(D/"reload.png")
 assert (D/"reload.png").read_bytes()==(D/(ident+".png")).read_bytes()
 (D/"reload.png").unlink()
 return {"id":ident,"title":title,"actions":int(number),"alt":alt,"layers":len(c.layers)}
metadata=[draw(card) for card in cards]
sheet=Image.new("RGB",(W*3,H),"#52706b")
for i,record in enumerate(metadata):
 im=Image.open(D/(record["id"]+".png")).convert("RGB")
 assert im.size==(W,H)
 sheet.paste(im,(i*W,0))
sheet.save(D/"stamp-sheet.png")
(D/"stamps.json").write_text(json.dumps(metadata,indent=2)+"\n")
print(metadata)
