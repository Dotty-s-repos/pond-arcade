const $=id=>document.getElementById(id),M=Slices,summary=SUMMARY,drafts=new Map();
let n=6,counts=[],activeResult=null;
const total=()=>counts.reduce((a,b)=>a+b,0),cost=()=>n-1+counts.reduce((s,k,i)=>s+k*(M.divisors(n)[i]-1),0);
function text(tag,value,cls){let e=document.createElement(tag);e.textContent=value;if(cls)e.className=cls;return e}
function button(title,label,fn){let b=text('button',title);b.type='button';b.setAttribute('aria-label',label);b.addEventListener('click',fn);return b}
function clearResult(){activeResult=null;$('result').textContent='Assign all the ordinary pastries and check your plan.';$('plates').replaceChildren()}
function renderCounts(){
 const cuts=M.divisors(n),grid=$('counts');if(grid.childElementCount!==cuts.length){grid.replaceChildren();
  cuts.forEach((k,i)=>{const card=document.createElement('article');card.className='card';card.append(text('h3',k+' equal wedges'),text('span','','value'),text('p',''),button('−','Remove one pastry cut into '+k,()=>change(i,-1)),button('+','Add one pastry cut into '+k,()=>change(i,1)));grid.append(card)})
 }
 cuts.forEach((k,i)=>{const c=grid.children[i];c.children[1].textContent=String(counts[i]);c.children[2].textContent=counts[i]*k+' ordinary wedges, each 1/'+k;c.children[3].disabled=counts[i]===0;c.children[4].disabled=total()===n-1;});
 $('inventory').textContent=total()+' / '+(n-1)+' ordinary pastries assigned · '+cost()+' splits so far (including '+(n-1)+' for the special tart).';
 $('check').disabled=total()!==n-1;
}
function change(i,delta){if(counts[i]+delta<0||total()+delta>n-1)return;counts[i]+=delta;drafts.set(n,counts.slice());clearResult();renderCounts()}
function setTable(next){
 if(n&&counts.length)drafts.set(n,counts.slice());
 n=next;$('size').value=String(n);counts=(drafts.get(n)||M.divisors(n).map(()=>0)).slice();$('counts').replaceChildren();clearResult();
 $('rules').textContent=n+' guests, '+n+' pastries: one special tart and '+(n-1)+' ordinary pastries. Every table guest gets 1/'+n+' of the special tart.';
 $('goal').textContent='Challenge: use the fewest possible splits. Exact optimum for this table: '+summary[n].best+'.';
 renderCounts();
}
function renderResult(r){
 const best=summary[n].best;activeResult=r;
 $('plates').replaceChildren();
 if(!r.valid){$('result').textContent='No exact serving arrangement exists for these cuts. Try a different inventory.';return}
 $('result').textContent=r.cost===best?'Optimal! '+r.cost+' splits. All guests receive exactly the same amount.':'Fair and feasible with '+r.cost+' splits. Can you save '+(r.cost-best)+' more?';
 r.plates.forEach((p,i)=>{
  const card=document.createElement('article');card.className='plate';card.append(text('h3','Plate '+(i+1)));
  const bar=document.createElement('div');bar.className='bar';bar.setAttribute('aria-hidden','true');
  const amounts=[1,...p];amounts.forEach((v,j)=>{const e=text('span',v*100/n>=15?'1/'+(n/v):'',j===0?'rare':'plain');e.style.width=100*v/n+'%';bar.append(e)});
  card.append(bar,text('p','Special 1/'+n+' + '+p.map(v=>'1/'+(n/v)).join(' + ')+' = 1'));$('plates').append(card)
 })
}
$('size').addEventListener('change',()=>setTable(Number($('size').value)));
$('check').addEventListener('click',()=>{if(total()===n-1)renderResult(M.pack(n,counts))});
$('reset').addEventListener('click',()=>{counts=M.divisors(n).map(()=>0);drafts.set(n,counts.slice());clearResult();renderCounts()});
$('hint').addEventListener('click',()=>{const opts=M.optimize(n);counts=opts.winners[0].slice();drafts.set(n,counts.slice());renderCounts();renderResult(M.pack(n,counts))});
setTable(6);
