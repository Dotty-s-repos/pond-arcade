const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const refs=require('./reference.json'),cards=require('./cards.json'),M=require('./model');
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
let focused,listener;
class Node{constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.style={};this.disabled=false;this.textContent=''}
appendChild(n){this.children.push(n);return n}replaceChildren(){this.children=[]}setAttribute(k,v){this.attrs[k]=v}click(){if(!this.disabled)this.onclick?.()}focus(){focused=this}}
const nodes=new Map();const document={getElementById(id){if(!nodes.has(id))nodes.set(id,new Node('div'));return nodes.get(id)},createElement:t=>new Node(t),addEventListener:(k,f)=>{eq(k,'keydown');listener=f}};
const ctx=vm.createContext({document});const html=fs.readFileSync('play.html','utf8');for(const [,code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(code,ctx);
const n=id=>nodes.get(id),read=expr=>JSON.parse(vm.runInContext('JSON.stringify('+expr+')',ctx)),buttons=n('actions').children,action=a=>buttons[M.actions.indexOf(a)].click(),s=()=>read('state().s'),h=()=>read('state().history.length');
function renderCheck(i){let c=cards[i],v=s();eq(n('board').children.length,c.rows.join('').length);eq(n('stamina').textContent,'Stamina: '+v[2]+' / '+c.capacity);eq(n('energy').children.filter(x=>x.className==='full').length,v[2]);eq(n('board').children.filter(x=>x.className.includes('current')).length,1);eq(n('steps').textContent,'Turns: '+h()+' · par '+refs[i].par);
for(let j=0;j<M.actions.length;j++){const m=M.move(c,v,M.actions[j]);eq(buttons[j].children[1].textContent,m.state?m.reason+' · '+m.state[2]+'/'+c.capacity+' left':m.reason);eq(buttons[j].disabled,M.won(c,v))}
}
for(let i=0;i<cards.length;i++){const c=cards[i],r=refs[i];n('cards').children[i].click();eq(s(),M.initial(c));renderCheck(i);
action('R');eq(h(),0);eq(n('status').textContent,'No tea bench here');n('check').click();eq(n('status').textContent,r.par+' more turns at best. No directions revealed.');
for(const a of r.route){const old=s(),v=M.move(c,old,a).state;action(a);eq(s(),v);renderCheck(i)}
eq(n('status').textContent,'Delivered in '+r.par+' turns! Perfect route.');eq(focused,n('undo'));eq(n('parcel').textContent,'Parcel delivered!');
n('undo').click();eq(h(),r.par-1);eq(M.won(c,s()),false);action(r.route.at(-1));eq(M.won(c,s()),true);
}
for(let i=0;i<cards.length;i++){n('cards').children[i].click();eq(M.won(cards[i],s()),true);eq(h(),refs[i].par);n('reset').click();eq(s(),M.initial(cards[i]));eq(h(),0);eq(n('undo').disabled,true);renderCheck(i)}
n('cards').children[0].click();let prevented=0;listener({key:'ArrowRight',preventDefault:()=>prevented++});eq(prevented,1);eq(s(),M.move(cards[0],M.initial(cards[0]),'E').state);eq(h(),1);listener({key:'z',preventDefault:()=>prevented++});eq(h(),0);eq(focused,buttons[0]);eq(prevented,2);
function deadPath(c){const init=M.initial(c),q=[[init,[]]],seen=new Set([M.key(init)]);for(let i=0;i<q.length;i++){const [u,p]=q[i];if(M.distance(c,u)===null)return p;for(const a of M.actions){const v=M.move(c,u,a).state;if(v&&!seen.has(M.key(v))){seen.add(M.key(v));q.push([v,p.concat(a)])}}}}
const path=deadPath(cards[0]);for(const a of path)action(a);eq(M.distance(cards[0],s()),null);n('check').click();eq(n('status').textContent,'No route from here. Undo or reset.');n('undo').click();eq(M.distance(cards[0],s())!==null,true);
console.log(checks+' actual-inline-script mock UI assertions passed');
