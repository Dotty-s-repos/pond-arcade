'use strict';
const $=id=>document.getElementById(id),peg='ABC',letters=s=>s.map(p=>peg[p]).join('');
const colors=['#3d8c79','#d79a35','#497ea6','#bc645a','#709746','#8c79ab','#c57739','#498c8a','#9c5a77'];
let s=[1,1,0],t=[0,0,1],way=2,step=0,k,frames;
function board(s,id,txt){
 const parts=[];let out='<path d="M6 160H324" stroke="#5c8072" stroke-width="4"/>';
 for(let p=0;p<3;p++){
  const x=55+110*p,ds=s.map((a,i)=>a===p?i+1:0).filter(Boolean).reverse();
  out+='<rect x="'+(x-3)+'" y="13" width="6" height="147" rx="3" fill="#789087"/><text x="'+x+'" y="176" text-anchor="middle">'+peg[p]+'</text>';
  ds.forEach((d,j)=>{const w=24+70*d/s.length,y=158-15*(j+1);out+='<rect x="'+(x-w/2)+'" y="'+y+'" width="'+w+'" height="14" rx="4" fill="'+colors[d-1]+'" stroke="#263e33"/><text x="'+x+'" y="'+(y+11)+'" font-size="11" text-anchor="middle" fill="white" stroke="#20372d" stroke-width=".3">'+d+'</text>'});
  parts.push(peg[p]+': '+(ds.length?ds.reverse().join(', ')+' (top first)':'empty'));
 }
 $(id).innerHTML=out;$(id).setAttribute('aria-label',parts.join('; '));$(txt).textContent=parts.join(' · ');
}
function renderFrame(){
 const count=frames.r.length,m=frames.r[step-1];
 $('step').max=count;$('step').value=step;$('step').disabled=count===0;
 $('current').textContent='Frame '+step+' of '+count;
 $('move').textContent=(m?'Moved disc '+m.disc+' from '+peg[m.from]+' to '+peg[m.to]+'.':'Before any moves.')+(step===count?' Destination reached.':'');
 $('prev').disabled=step===0;$('restart').disabled=step===0;$('next').disabled=step===count;
 board(frames.f[step],'board','positions');board(t,'targetBoard','targetPositions');
}
function choose(w){
 if(!k.disc&&w===2)return;
 way=w;step=0;frames=Pairs.frames(s,t,way);
 $('one').setAttribute('aria-pressed',String(way===1));$('two').setAttribute('aria-pressed',String(way===2));
 renderFrame();
}
function show(){
 k=Pairs.compare(s,t);
 $('committed').textContent=letters(s)+' → '+letters(t);
 $('summary').textContent=!k.disc?'Already at the destination: zero moves.':k.one===k.two?'Tie: both routes take '+k.best+' moves.':(k.one<k.two?'Direct':'Indirect')+' wins by '+Math.abs(k.one-k.two)+' move(s). Minimum '+k.best+'.';
 $('details').textContent=k.disc?'Largest differing disc: '+k.disc+'. Compare '+peg[k.a]+' → '+peg[k.b]+' versus '+peg[k.a]+' → '+peg[k.c]+' → '+peg[k.b]+'.':'No disc needs to move.';
 $('one').textContent='Direct · '+k.one+' moves';$('two').textContent=k.disc?'Via third peg · '+k.two+' moves':'Via third peg · not needed';
 $('one').disabled=!k.disc;$('two').disabled=!k.disc;choose(!k.disc||k.one<=k.two?1:2);
}
function preset(a,b){
 $('start').value=a;$('goal').value=b;
 s=[...a].map(c=>peg.indexOf(c));t=[...b].map(c=>peg.indexOf(c));
 $('note').textContent='Compared '+a+' with '+b+'.';show();
}
$('form').addEventListener('submit',e=>{
 e.preventDefault();const a=$('start').value.trim().toUpperCase(),b=$('goal').value.trim().toUpperCase();
 if(!/^[ABC]{1,9}$/.test(a)||!/^[ABC]{1,9}$/.test(b)||a.length!==b.length){$('note').textContent='Use matching lengths of 1–9 peg letters A, B or C. Previous comparison retained.';return}
 preset(a,b);
});
$('indirect').addEventListener('click',()=>preset('BBA','AAB'));
$('tie').addEventListener('click',()=>preset('BA','AB'));
$('direct').addEventListener('click',()=>preset('AAAA','CCCC'));
$('swap').addEventListener('click',()=>preset(letters(t),letters(s)));
$('one').addEventListener('click',()=>choose(1));$('two').addEventListener('click',()=>choose(2));
$('step').addEventListener('input',()=>{step=Math.max(0,Math.min(frames.r.length,Number($('step').value)||0));renderFrame()});
$('prev').addEventListener('click',()=>{if(step>0)step--;renderFrame();if($('prev').disabled)$('next').focus()});
$('next').addEventListener('click',()=>{if(step<frames.r.length)step++;renderFrame();if($('next').disabled)$('prev').focus()});
$('restart').addEventListener('click',()=>{step=0;renderFrame();$('next').focus()});
preset('BBA','AAB');
