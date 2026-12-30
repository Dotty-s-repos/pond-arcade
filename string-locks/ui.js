'use strict';
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const txt=(id,v)=>{$(id).textContent=v};
function svg(tag,a){let e=document.createElementNS(NS,tag);for(let [k,v]of Object.entries(a))e.setAttribute(k,String(v));return e}
function frac(p){const d=gcd(p,24);return p/d+'/'+24/d}
function button(label,action){let b=document.createElement('button');b.textContent=label;b.addEventListener('click',action);return b}
let index=0,pins=[],pluck=null,solved=false;
for(let p=1;p<24;p++)$('ticks').append(svg('line',{x1:36+p*27,x2:36+p*27,y1:49,y2:61,stroke:'#acbcaa','stroke-width':1}));
for(let i=0;i<cards.length;i++){const o=document.createElement('option');o.value=String(i);o.textContent=cards[i].name;$('card').append(o)}
let touchBtns=[],pluckBtns=[];
function hideAnswers(){$('answers').hidden=true;$('solutions').replaceChildren();txt('feedback','Choose the required touches and a pluck, or classify the receipt.');solved=false}
function configure(){
 let c=cards[index];txt('title',c.name);txt('brief','Choose exactly '+c.k+' '+(c.k===1?'finger touch':'finger touches')+' from the stock, and one pluck location.');
 txt('touchLabel','Touch stock ('+c.k+' needed)');
 touchBtns=c.pins.map(p=>button(frac(p)+' L',()=>{if(pins.includes(p))pins=pins.filter(v=>v!==p);else if(pins.length<c.k)pins=[...pins,p].sort((a,b)=>a-b);hideAnswers();render()}));
 pluckBtns=c.plucks.map(p=>button(frac(p)+' L',()=>{pluck=p;hideAnswers();render()}));
 $('touches').replaceChildren(...touchBtns);$('plucks').replaceChildren(...pluckBtns)
}
function bins(id,on,wanted,preview){
 const groups=[];
 for(let h=1;h<=24;h++){const node=document.createElement('div'),label=document.createElement('strong'),mark=document.createElement('span');
  const active=on.includes(h),goal=wanted.includes(h);node.className='bin'+(preview?(active?(goal?' on':' extra'):(goal?' missing':'')):(active?' on':''));
  label.textContent=String(h)+'f';mark.textContent=preview===null?'?':active?'✓':'–';node.setAttribute('aria-label',h+'f '+(preview===null?'not yet predicted':active?'sounding':'absent')+(preview===true&&active!==goal?(goal?', missing':', unexpected'):''));
  node.append(label,mark);groups.push(node)
 }
 $(id).replaceChildren(...groups)
}
function render(){
 let c=cards[index],ready=pins.length===c.k&&pluck!==null;
 touchBtns.forEach((b,i)=>{let chosen=pins.includes(c.pins[i]);b.setAttribute('aria-pressed',String(chosen));b.disabled=!chosen&&pins.length===c.k});
 pluckBtns.forEach((b,i)=>b.setAttribute('aria-pressed',String(pluck===c.plucks[i])));
 const marks=pins.map(p=>svg('circle',{cx:36+p*27,cy:43,r:7,fill:'#ffd479',stroke:'#7e591c','stroke-width':2}));
 if(pluck!==null)marks.push(svg('path',{d:'M'+(36+pluck*27)+' 65l-8 14h16Z',fill:'#8adeb7'}));
 $('markers').replaceChildren(...marks);
 txt('positions','Touches: '+(pins.length?pins.map(frac).join(', '):'none')+' · Pluck: '+(pluck===null?'not selected':frac(pluck)));
 const pred=ready?spectrum(pins,pluck):[];
 bins('target',c.target,c.target,false);bins('actual',pred,c.target,ready?true:null);
 $('check').disabled=!ready;
 if(ready){
  const allowed=Array.from({length:24},(_,i)=>i+1).filter(h=>pins.every(p=>h*p%24===0));
  const blocked=allowed.filter(h=>h*pluck%24===0);
  txt('details','Allowed by touches: '+(allowed.join(', ')||'none')+'. Pluck suppresses: '+(blocked.join(', ')||'none')+'.')
 }else txt('details','Complete the setup to see its predicted partials.')
}
function reset(){pins=[];pluck=null;hideAnswers();render()}
$('card').addEventListener('change',()=>{index=Number($('card').value);configure();reset()});
$('reset').addEventListener('click',reset);
$('check').addEventListener('click',()=>{
 let c=cards[index];if(pins.length!==c.k||pluck===null)return;
 solved=key(spectrum(pins,pluck))===key(c.target);
 txt('feedback',solved?'Receipt matched! This is a valid setup, not necessarily the only one.':'The spectra differ. Missing and unexpected partials are marked.')
});
$('impossible').addEventListener('click',()=>{
 const c=cards[index],n=solve(c).get(key(c.target))?.length||0;
 txt('feedback',n?'Not impossible: at least one allowed setup matches.':'Correct. No allowed setup matches this receipt.');
});
$('reveal').addEventListener('click',()=>{
 const c=cards[index],rows=solve(c).get(key(c.target))||[];
 $('answers').hidden=false;txt('count',rows.length+' matching '+(rows.length===1?'setup.':'setups.'));
 $('solutions').replaceChildren(...rows.map(r=>{let e=document.createElement('li');e.textContent='Touch '+r.pins.map(frac).join(' & ')+'; pluck '+frac(r.pluck)+'.';return e}));
});
$('card').value='0';configure();reset()
