const fs=require('fs'),vm=require('vm'),a=require('node:assert/strict');
const elements={},audio=[],nodes=[],frames=new Map();let id=0,ctx;
class E{constructor(){this.children=[];this.attrs={};this.disabled=false;this.classList={remove:k=>delete this[k],toggle:(k,on)=>this[k]=on};}
append(...c){this.children.push(...c)}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this[k]=f}pause(){this.paused=true}}
const el=i=>elements[i]??=new E();audio.push(new E(),new E());
class C{constructor(){ctx=this;this.currentTime=8;this.destination={};}async resume(){}createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}createOscillator(){let o={frequency:{},connect(){},start(t){this.t=t},stop(t){this.end=t;this.stopped=t===undefined;}};nodes.push(o);return o;}}
const scripts=[...fs.readFileSync('listen.html','utf8').matchAll(/<script>(.*?)<\/script>/gs)].map(x=>x[1]);
const doc={getElementById:el,createElement:()=>new E(),querySelectorAll:()=>audio};
vm.runInNewContext(scripts.join('\n'),{document:doc,window:{AudioContext:C},requestAnimationFrame:f=>{frames.set(++id,f);return id},cancelAnimationFrame:i=>frames.delete(i)});
const button=i=>el('lanes').children[i].children[0];
const label=i=>button(i).attrs['aria-label'];
(async()=>{
 a.equal(el('lanes').children.length,4);
 a.match(label(0),/delay 2 ticks, arrival 2/);
 button(0).click();a.equal(button(0).attrs['aria-pressed'],'true');el('lanes').keydown({key:'Escape'});a.equal(button(0).attrs['aria-pressed'],'false');
 button(0).click();button(1).click();a.match(label(0),/delay 0 ticks, arrival 0/);el('undo').onclick();a.match(label(0),/delay 2 ticks/);el('redo').onclick();a.match(label(0),/delay 0 ticks/);
 el('gather').onclick();a.match(el('status').innerHTML,/Chord solved/);
 audio[0].paused=false;await el('play').onclick();a.ok(audio[0].paused);a.equal(nodes.length,12);a.equal(el('stop').disabled,false);
 const bell=nodes.filter(n=>n.frequency.value>200);a.equal(bell.length,8);a.ok(bell.every(n=>Math.abs(n.t-(8.1+3*.3125))<1e-7));ctx.currentTime=9.05;[...frames.values()].at(-1)();a.equal(el('progress').textContent,'Tick 3');
 el('spread').onclick();a.ok(nodes.every(n=>n.stopped));a.match(el('status').innerHTML,/Arpeggio solved/);
 await el('play').onclick();let more=nodes.slice(12).filter(n=>n.frequency.value>200);a.equal(new Set(more.map(n=>n.t)).size,4);audio[1].play();a.equal(el('stop').disabled,true);a.ok(audio[0].paused);a.ok(nodes.every(n=>n.stopped));
 el('reset').onclick();a.match(label(0),/delay 2 ticks/);
 console.log('Mock DOM: select/cancel/swap, undo/redo, solutions, preview schedules, audio mutual exclusion, reset passed.');
})().catch(e=>{console.error(e);process.exitCode=1})
