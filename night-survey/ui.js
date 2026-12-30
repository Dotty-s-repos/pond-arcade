const $=id=>document.getElementById(id);
function el(tag,text,cls){let e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
let index=0,solutions=rounds.map(r=>solve(r.w,r.h,r.frames)),state=rounds.map(()=>({lo:'',hi:'',message:'',opened:false,n:null}));
function coords(w,n){return String.fromCharCode(65+n%w)+(1+Math.floor(n/w))}
function draw(r,f,i,full=null){
 let a=el('article','','photo'),b=el('div','','board');b.style.setProperty('--w',r.w);
 a.append(el('h3','Photo '+(i+1)));
 let text=[];
 for(let n=0;n<r.w*r.h;n++){
  let hidden=f.hidden.includes(n),seen=f.seen.includes(n),occupied=full!==null&&full.includes(n);
  let mark=seen?'●':hidden?(full===null?'?':occupied?'●':'·'):'·';
  let c=el('div',mark,'cell '+(seen?'seen':hidden?'hidden':'empty')+(hidden&&occupied?' revealed':''));
  c.setAttribute('aria-hidden','true');b.append(c);
  text.push(coords(r.w,n)+' '+(seen?'seen':hidden?(full===null?'hidden':occupied?'hidden firefly':'hidden empty'):'empty'))
 }
 let detail=el('details','');detail.append(el('summary','Text map'),el('pre',text.join('\n')));
 a.append(b,el('p',f.seen.length+' visible · '+f.hidden.length+' hidden'),detail);return a
}
function renderWitness(){
 const r=rounds[index],s=state[index],result=solutions[index];
 $('answers').hidden=!s.opened;$('reveal').textContent=s.opened?'Hide possibilities':'Show possible populations';
 $('witnessControls').replaceChildren();$('witness').replaceChildren();$('movement').textContent='';
 if(!s.opened)return;
 $('counts').textContent='Possible populations: '+result.counts.join(', ')+'. Each example below is one complete consistent world, not a unique reconstruction.';
 result.counts.forEach(n=>{let b=el('button','Show '+n+' fireflies');b.setAttribute('aria-pressed',String(n===s.n));b.addEventListener('click',()=>{s.n=n;renderWitness();$('witnessControls').children[result.counts.indexOf(n)].focus()});$('witnessControls').append(b)});
 let path=result.witnesses[s.n];if(!path)return;
 path.frames.forEach((a,i)=>$('witness').append(draw(r,r.frames[i],i,a)));
 $('movement').textContent=path.moves.map((pairs,i)=>'Photo '+(i+1)+' → '+(i+2)+': '+pairs.map(([a,b])=>coords(r.w,a)+'→'+coords(r.w,b)).join(', ')).join(' | ');
}
function render(){
 const r=rounds[index],s=state[index];
 $('title').textContent=r.name;$('photos').replaceChildren();r.frames.forEach((f,i)=>$('photos').append(draw(r,f,i)));
 const lo=Math.max(...r.frames.map(f=>f.seen.length)),hi=Math.min(...r.frames.map(f=>f.seen.length+f.hidden.length));
 $('bound').textContent='Individual photo capacity alone gives '+lo+'–'+hi+'. The movement rule may narrow this interval.';
 $('lo').value=s.lo;$('hi').value=s.hi;$('result').textContent=s.message;
 [...$('rounds').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));renderWitness()
}
rounds.forEach((r,i)=>{let b=el('button',r.name);b.addEventListener('click',()=>{index=i;render()});$('rounds').append(b)});
for(let key of ['lo','hi'])$(key).addEventListener('input',()=>{state[index][key]=$(key).value;state[index].message='';$('result').textContent=''});
$('check').addEventListener('click',()=>{let s=state[index],a=Number(s.lo),b=Number(s.hi),c=solutions[index].counts;if(!s.lo.trim()||!s.hi.trim()||!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<a||b>rounds[index].w*rounds[index].h)s.message='Enter a valid whole-number minimum and maximum.';else if(a===c[0]&&b===c[c.length-1])s.message='Correct bounded report. Both extremes are possible, and no world lies outside them.';else s.message='Not quite. The endpoints must each be possible across all three photos, and the interval must cover every possible world.';$('result').textContent=s.message});
$('clear').addEventListener('click',()=>{Object.assign(state[index],{lo:'',hi:'',message:'',opened:false,n:null});render();$('lo').focus()});
$('reveal').addEventListener('click',()=>{let s=state[index];s.opened=!s.opened;if(s.opened&&s.n===null)s.n=solutions[index].counts[0];renderWitness()});render();
