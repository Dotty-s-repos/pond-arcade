"""Animated constructive proof, GPT Paint editable cels and lossless APNG."""
from pathlib import Path
from gpt_paint import Canvas
from PIL import Image
import hashlib,json
from relay import move
from anchors import anchors
D=Path(__file__).resolve().parent
W,H=480,330
start=(tuple("ABC"),(),tuple("DEF"))
moves=[(2,1),(0,1),(0,1),(1,2),(1,0),(2,1),(1,0),(1,2)]
states=[start]
for a,b in moves:states.append(move(states[-1],a,b,3))
assert states[-1]==(tuple("ACB"),(),tuple("DEF"))
assert all(s and anchors(s,3)==("A","D") for s in states)
colors={'A':'#9a523b','B':'#f1cd59','C':'#d95d49','D':'#447b64','E':'#c3a166','F':'#718dca'}
dark='#242f38'; ink='#f4ebd6'; muted='#beced0'; bg='#172e37'
labels=['LEFT','PASS','RIGHT']; cx=[92,240,388]
def draw(j):
 s=states[j]
 c=Canvas(W,H,bg);c.set_quality(1)
 c.add_layer('Header and counter')
 c.rectangle((0,0,479,51),'#203f4b')
 c.text(14,9,'THE TWO ANCHORS',ink,3)
 c.text(14,35,'Swap B and C without moving the bases.',muted,1)
 c.rectangle((9,60,470,250),'#254b52',outline='#426068',width=2)
 c.add_layer('Three trays')
 for i,x in enumerate(cx):
  c.rectangle((x-56,85,x+56,228),'#1d3740',outline='#95aaa5',width=2)
  for k in range(3):
   y=211-41*k;c.rectangle((x-49,y-25,x+49,y+3),'#31515a',outline='#45656e',width=1)
  c.text(x-24,64,labels[i],ink,2)
  c.text(x-14,234,f'{len(s[i])}/3',muted,1)
 c.add_layer('Ingredient tokens')
 check=[]
 for i,x in enumerate(cx):
  for k,t in enumerate(s[i]):
   y=211-41*k
   c.rectangle((x-47,y-24,x+47,y+1),colors[t],outline=dark,width=2)
   c.text(x-5,y-21,t,'#15262d' if t in ('B','E','F') else '#fff5e1',2)
   check.append((x+34,y-10,colors[t]))
   if t in ('A','D'):
    c.stroke([(x-45,y-2),(x+44,y-2)],'#ffeead',width=2)
    c.text(x-40,y-20,'BASE',ink,1)
 c.add_layer('Motion and label')
 if j:
  a,b=moves[j-1];x,y=cx[a],cx[b];yy=54
  c.stroke([(x,yy),(y,yy)],'#f6db82',width=3)
  sign=1 if y>x else -1
  c.polygon([(y,yy),(y-8*sign,yy-5),(y-8*sign,yy+5)],'#f6db82')
  tok=states[j-1][a][-1]
  label=f'{j}. Move {tok}: {labels[a]} to {labels[b]}'
 else:label='0. Starting arrangement'
 c.text(15,263,label,ink,2)
 c.text(15,289,'Bases A and D unchanged.' if j<8 else 'Done: only B and C swapped!', '#f6db82',2)
 for i in range(9):
  c.ellipse((163+18*i,315,172+18*i,324),'#f6db82' if j==i else '#749298')
 return c,check
def main():
 master=Canvas(W,H,bg);master.set_quality(1);meta=[]
 for j in range(9):
  c,check=draw(j);master.layers=c.layers;master.active=c.active
  duration=1100 if j in (0,8) else 780
  master.add_frame(duration,capture=True)
  path=D/f'anchor-pose-{j}.png';c.export(path)
  im=Image.open(path).convert('RGB')
  for x,y,col in check:assert im.getpixel((x,y))==tuple(bytes.fromhex(col[1:])),(j,x,y,col)
  meta.append(dict(step=j,move=moves[j-1] if j else None,stacks=[''.join(t) for t in states[j]],anchors=list(anchors(states[j],3)),durationMs=duration,sha256=hashlib.sha256(c.render()).hexdigest()))
 master.layers=draw(0)[0].layers;master.active=0;master.set_loop(0)
 master.save(D/'anchor-swap.gpaint');master.contact_sheet(D/'anchor-contact.png',columns=3);master.export_animation(D/'anchor-swap.apng')
 v=Canvas.load(D/'anchor-swap.gpaint')
 with Image.open(D/'anchor-swap.apng') as im:
  assert im.n_frames==9
  for j,m in enumerate(meta):
   im.seek(j);assert round(im.info['duration'])==m['durationMs']
   assert hashlib.sha256(v.frame_image(j)).hexdigest()==m['sha256']
   assert len(v.open_frame(j).layers)==5
   assert im.convert('RGBA').tobytes()==Image.open(D/f'anchor-pose-{j}.png').convert('RGBA').tobytes()
 (D/'anchor-frames.json').write_text(json.dumps(meta,indent=2)+'\n')
 print('9 frames, 54 tokens exact, 5 native layers per frame, each APNG frame lossless')
if __name__=='__main__':main()
