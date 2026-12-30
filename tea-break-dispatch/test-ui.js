const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');let checks=0,focus,listener;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
class Node{constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.style={};this.disabled=false;this.hidden=false;this.textContent='';this.value=''}
appendChild(n){this.children.push(n);return n}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}click(){if(!this.disabled){this.focus();this.onclick?.()}}focus(){focus=this}}
const nodes=new Map(),doc={getElementById(id){if(!nodes.has(id))nodes.set(id,new Node('div'));return nodes.get(id)},createElement:t=>new Node(t),addEventListener:(k,f)=>{eq(k,'keydown');listener=f}};
const ctx=vm.createContext({document:doc,structuredClone});for(const [,code] of fs.readFileSync('dispatch.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(code,ctx);
const n=id=>nodes.get(id),read=expr=>JSON.parse(vm.runInContext('JSON.stringify('+expr+')',ctx)),current=()=>read('design'),cards=require('./cards.json'),routes=["ERNEERSSS", "SSSSRWWWWRNSREEE", "NNRENNREEWWRSSWREEE"];
function report(){const r=read('D.analyze(design)');eq(n('par').textContent,r.turns??'—');eq(n('count').textContent,r.shortest??'—');eq(n('geo').textContent,r.noBudget??'—');eq(n('try').disabled,!!r.error||r.turns===null)}
function choose(t){n('palette').children['.#^BSPG'.indexOf(t)].click()}
function paint(x,y){const idx=y*current().rows[0].length+x,old=n('grid').children[idx];old.click();eq(n('grid').children[idx],old);eq(focus,old)}
function load(i){n('preset').value=String(i);n('load').click()}
eq(current(),cards[0]);report();
choose('S');paint(0,0);eq(current().rows[0][0],'S');eq(current().rows[1][1],'.');report();n('editUndo').click();eq(current(),cards[0]);
choose('#');paint(2,0);eq(current().rows[0][2],'#');eq(n('try').disabled,true);eq(n('report').textContent,'Place exactly one P tile');n('editUndo').click();eq(current(),cards[0]);
n('capacity').value='2';n('capacity').onchange();eq(current().capacity,2);report();n('editUndo').click();eq(current(),cards[0]);
n('export').click();eq(JSON.parse(n('json').value),cards[0]);n('json').value='{"name":"broken"}';n('import').click();eq(current(),cards[0]);eq(n('editStatus').textContent,'Expected only name, capacity, rows');
n('json').value=JSON.stringify(cards[2]);n('import').click();eq(current(),cards[2]);eq(n('grid').children.length,42);n('editUndo').click();eq(current(),cards[0]);
for(let i=0;i<cards.length;i++){load(i);report();const before=current(),oldHist=read('history.length');n('try').click();eq(n('editor').hidden,true);eq(n('player').hidden,false);eq(read('game.c'),before);eq(focus,n('actions').children[0]);n('check').click();eq(n('playStatus').textContent,[9,16,19][i]+' more turns at best.');
for(const a of routes[i])n('actions').children['NESWR'.indexOf(a)].click();
eq(n('parcel').textContent,'Parcel delivered!');eq(n('playStatus').textContent,'Delivered in '+[9,16,19][i]+' turns!');eq(focus,n('playUndo'));n('playUndo').click();eq(read('M.won(game.c,game.s)'),false);
n('restart').click();eq(read('game.history.length'),0);eq(focus,n('actions').children[0]);n('return').click();eq(n('editor').hidden,false);eq(current(),before);eq(read('history.length'),oldHist);eq(focus,n('try'))
}
load('blank');eq(n('grid').children.length,25);report();n('try').click();eq(n('editor').hidden,true);let prevented=0;listener({key:'ArrowRight',preventDefault:()=>prevented++});eq(read('game.history.length'),1);listener({key:'z',preventDefault:()=>prevented++});eq(read('game.history.length'),0);eq(prevented,2);n('return').click();
console.log(checks+' actual-script mock UI assertions passed')
