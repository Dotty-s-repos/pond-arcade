(function(root){
'use strict';
const cards=[{name:'Stepped Slip',mask:126},{name:'Spool Ticket',mask:63087},{name:'Forked Window',mask:45034}];
const pop=new Uint8Array(65536);for(let n=1;n<65536;n++)pop[n]=1+pop[n&(n-1)];
const rects=[],by=Array.from({length:16},()=>[]);
function mask(a,b){
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>15||b>15)return 0;
 let u=Math.min(a%4,b%4),v=Math.max(a%4,b%4),r=Math.min(a>>2,b>>2),s=Math.max(a>>2,b>>2),m=0;
 for(let y=r;y<=s;y++)for(let x=u;x<=v;x++)m|=1<<(y*4+x);return m
}
for(let a=0;a<16;a++)for(let b=a;b<16;b++)if(a%4<=b%4){let m=mask(a,b);rects.push(m);for(let i=0;i<16;i++)if(m&(1<<i))by[i].push(m)}
const best=new Int8Array(65536).fill(-1),count=new Int32Array(65536),g=new Int8Array(65536).fill(-1);best[0]=g[0]=0;count[0]=1;
function optimal(s){if(best[s]>=0)return {min:best[s],ways:count[s]};let i=31-Math.clz32(s),m=17,n=0;for(let r of by[i])if((r&s)===r){let t=optimal(s^r);if(t.min+1<m){m=t.min+1;n=t.ways}else if(t.min+1===m)n+=t.ways}best[s]=m;count[s]=n;return {min:m,ways:n}}
function greedy(s){if(g[s]>=0)return g[s];let m=0,n=17;for(let r of rects)if((r&s)===r){let a=pop[r];if(a<m)continue;if(a>m){m=a;n=17}n=Math.min(n,1+greedy(s^r))}g[s]=n;return n}
function placed(board,parts){let rest=board;for(let r of parts){if(!rects.includes(r)||(r&rest)!==r)throw Error('Invalid or overlapping rectangle');rest^=r}return rest}
const api={cards,pop,rects,mask,optimal,greedy,placed};if(typeof module!=='undefined')module.exports=api;else root.StampModel=api;
})(typeof globalThis==='undefined'?this:globalThis);
