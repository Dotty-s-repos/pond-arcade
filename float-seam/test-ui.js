const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict"),F=require("./model"),C=require("./cards");
let el={},checks=0;class E{constructor(){this.attrs={};this.children=[];this.disabled=false}set id(x){el[x]=this}set innerHTML(x){this.html=x;this.children=[]}get innerHTML(){return this.html}append(x){this.children.push(x)}setAttribute(k,v){this.attrs[k]=v}}
for(const x of ["goal","undo","example","tie","preview","total","finite","repeat","witness","status","card","reset","hist"])el[x]=new E;
const ctx=vm.createContext({document:{getElementById:i=>el[i],createElement:()=>new E}});for(const f of ["model.js","cards.js","ui.js"])vm.runInContext(fs.readFileSync(f,"utf8"),ctx);
const ck=(a,b)=>{assert.deepEqual(a,b);checks++};
function verify(mask){let m=F.metrics(mask);ck(el.total.textContent,m.total+"/16");ck(el.finite.textContent,String(m.finite));ck(el.repeat.textContent,m.repeat===Infinity?"∞":String(m.repeat));ck((el.preview.innerHTML.match(/class="thread/g)||[]).length,64);for(let i=0;i<16;i++)ck(el["cell"+i].attrs["aria-pressed"],String(!!(mask>>i&1)))}
ck(el.tie.children.length,16);verify(8799);assert.match(el.witness.textContent,/crosses the repeat seam/);checks++;
for(let i=0;i<4;i++){const card=C.cards[i];el.card.value=String(i);el.card.onchange();verify(card.initial);ck(el.undo.disabled,true);
 for(let j=0;j<16;j++){let locked=card.pins.some(([p])=>j===p),b=el["cell"+j];ck(b.disabled,locked);b.onclick();verify(locked?card.initial:card.initial^(1<<j));if(!locked){ck(el.undo.disabled,false);el.undo.onclick();verify(card.initial);ck(el.undo.disabled,true);}}
 el.example.onclick();verify(i?card.example:8799);if(i)ck(el.status.textContent,"Pattern accepted!");el.reset.onclick();verify(card.initial);ck(el.undo.disabled,true);
}
console.log("DOM mock checks",checks)
