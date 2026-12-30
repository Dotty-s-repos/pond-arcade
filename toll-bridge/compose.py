"""The Toll Bridge Quartet: route permutations turn a bell arpeggio into a chord."""
from pathlib import Path
from itertools import permutations
from studio import Project
import array,hashlib,json,wave

OUT=Path(__file__).resolve().parent
RATE=24000
BPM=96
BARS=8
# Four launch ticks per phrase. Each tick is half a beat; eighth-note distance.
LAUNCH=[0,1,2,3]
SPREAD=[0,1,2,3]
GATHER=[3,2,1,0]
CHORDS=[
    ("D4","A4","C5","F5"),("Bb3","F4","A4","D5"),
    ("G3","D4","F4","Bb4"),("A3","E4","G4","C#5"),
    ("D4","A4","F5","E5"),("F3","C4","A4","G5"),
    ("A3","E4","G4","C#5"),("D4","F4","A4","D5")]
def arrivals(delays):
    assert sorted(delays)==list(range(4))
    return [a+d for a,d in zip(LAUNCH,delays)]
def compose(delays,name):
    p=Project(BPM,RATE,5315,"The Toll Bridge Quartet — "+name)
    with p.transaction():
        p.settings(metadata={"composer":"Dotty","description":"Four chimes leave on successive eighth notes; reorder the four integer delay paths."})
        p.meter(0,4,4)
        p.instrument("Bridge glass","bell",oscillators=[{"wave":"sine","gain":1},{"wave":"sine","ratio":2.71,"gain":.14},{"wave":"sine","ratio":5.1,"gain":.05}],adsr=[.004,.22,.07,.10])
        p.instrument("Clock wood","marimba",adsr=[.003,.10,.01,.04])
        p.track("Launch clock","Clock wood");p.mix("Launch clock",volume=.13,pan=0)
        for idx in range(4):
            tr=f"Bell {idx+1}";p.track(tr,"Bridge glass");p.mix(tr,volume=.32,pan=[-.6,-.2,.2,.6][idx])
        for bar,chord in enumerate(CHORDS):
            base=bar*4
            p.pattern(f"Clock {bar}",4)
            for tick in LAUNCH:p.note(f"Clock {bar}","C4",tick*.5,.085,.56 if tick==0 else .38)
            p.place("Launch clock",f"Clock {bar}",base)
            p.marker(f"Phrase {bar+1}",base)
            for idx,(pitch,tick) in enumerate(zip(chord,arrivals(delays))):
                tr=f"Bell {idx+1}";pattern=f"{tr} phrase {bar+1}"
                p.pattern(pattern,4)
                p.note(pattern,pitch,.5*tick,.42,[.78,.70,.72,.77][idx])
                p.place(tr,pattern,base)
        p.loop(0,BARS*4)
    return p

def inspect(path):
    with wave.open(str(path)) as f:
        assert (f.getnchannels(),f.getsampwidth(),f.getframerate(),f.getnframes())==(2,2,RATE,480000)
        pcm=array.array("h",f.readframes(f.getnframes()))
        peak=max(map(abs,pcm));assert 500<peak<32000
    return dict(frames=len(pcm)//2,peak=peak,sha256=hashlib.sha256(path.read_bytes()).hexdigest())
def main():
    census=[]
    for d in permutations(range(4)):
        a=arrivals(d)
        assert sum(a)==12
        census.append(dict(delays=list(d),arrivals=a,distinct=len(set(a)),span=max(a)-min(a)))
    assert [x["delays"] for x in census if x["distinct"]==1]==[GATHER]
    assert [x["delays"] for x in census if sorted(x["arrivals"])==[0,2,4,6]]==[SPREAD]
    report={"bpm":BPM,"bars":BARS,"launch_ticks":LAUNCH,"seconds":20,"routes":census,"takes":{}}
    maps=[]
    for name,d in (("spread",SPREAD),("gather",GATHER)):
        p=compose(d,name);source=OUT/(name+".gstudio");wav=OUT/(name+".wav")
        p.save(source);p.wav(wav,loop=True);p.midi(OUT/(name+".mid"))
        loaded=Project.load(source);loaded.wav(OUT/"repeat.wav",loop=True)
        assert wav.read_bytes()==(OUT/"repeat.wav").read_bytes()
        (OUT/"repeat.wav").unlink()
        timing=loaded.timing();maps.append(timing)
        (OUT/(name+"-timing.json")).write_text(json.dumps(timing,indent=2)+"\n")
        report["takes"][name]={"delays":d,"arrival_ticks":arrivals(d),**inspect(wav)}
    (OUT/"check.json").write_text(json.dumps(report,indent=2)+"\n")
    print(json.dumps({k:v for k,v in report.items() if k!="routes"},indent=2))
    print("24 permutations; arithmetic mean arrival identical; unique gather and spread.")
if __name__=="__main__": main()
