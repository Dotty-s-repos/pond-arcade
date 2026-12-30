const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),cards=require('./cards.json');let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
const ids={};
class E{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.events={};this.attributes={};this.style={setProperty:(k,v)=>this.style[k]=v};this.textContent='';this.value='';this.disabled=false}
 setAttribute(k,v){this.attributes[k]=v}
 append(c){this.children.push(c)}
 replaceChildren(){this.children=[]}
 querySelectorAll(t){return this.children.filter(c=>c.tag===t)}
 querySelector(t){return this.children.find(c=>c.tag===t)}
 addEventListener(t,fn){this.events[t]=fn}
 set innerHTML(markup){this.markup=markup;let m=markup.match(/<select id="(start\d+)"/);if(m){const el=new E('select');ids[m[1]]=el;this.children=[el]}}
 get innerHTML(){return this.markup}
 click(){if(this.disabled)return;(this.onclick||this.events.click)?.()}
 change(v){this.value=v;this.events.change({target:this})}
 focus(){doc.activeElement=this}
}
for(const id of ['title','rounds','clue','bedgrid','world','progress','status','undo','reset','photos'])ids[id]=new E(id);
const doc={getElementById:id=>ids[id],createElement:t=>new E(t)};
const script=fs.readFileSync('play.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
vm.runInNewContext(script,{document:doc});
function place(i,v){ids['start'+i].focus();ids['start'+i].change(String(v));eq(doc.activeElement,ids['start'+i])}
eq(ids.progress.textContent,'0/3 postcards placed · 0/8 beds covered');
place(0,0);place(1,0);eq(ids.status.textContent.includes('Two photos start'),true);eq(ids.status.textContent.includes('Overlaps disagree'),true);
ids.undo.click();eq(ids.start1.value,'');ids.reset.click();eq(ids.start0.value,'');eq(doc.activeElement,ids.start0);ids.undo.click();eq(ids.start0.value,'0');ids.reset.click();
for(let j=0;j<cards.length;j++){
 ids.rounds.children[j].click();eq(ids.title.textContent,cards[j].name);
 eq(ids.rounds.children[j].attributes['aria-pressed'],'true');
 cards[j].solution[0].forEach((s,i)=>place(i,s));
 eq(ids.status.textContent,'Panorama restored! Every bed covered, every overlap agrees.');
 eq(ids.progress.textContent,cards[j].strips.length+'/'+cards[j].strips.length+' postcards placed · '+cards[j].n+'/'+cards[j].n+' beds covered');
 eq(ids.rounds.children[j].textContent.endsWith('✓'),true);
 ids.undo.click();eq(ids.status.textContent.includes('Panorama restored'),false);place(cards[j].strips.length-1,cards[j].solution[0].at(-1));eq(ids.status.textContent.startsWith('Panorama restored'),true);
}
ids.rounds.children[0].click();eq(ids.status.textContent.startsWith('Panorama restored'),true);
ids.reset.click();eq(ids.start0.value,'');eq(ids.rounds.children[0].textContent.endsWith('✓'),false);ids.undo.click();eq(ids.status.textContent.startsWith('Panorama restored'),true);
console.log(checks,'actual inline script mock UI checks passed');
