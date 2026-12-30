const M=require('./model'),assert=require('node:assert/strict'),crypto=require('node:crypto'),cp=require('node:child_process');let checks=0,blocked=0,unique=0;const h=crypto.createHash('sha256');
function eq(a,b){assert.deepEqual(a,b);checks++}
for(let s=0;s<65536;s++){let {min,ways}=M.optimal(s),g=M.greedy(s);if(g>min){blocked++;if(ways===1)unique++}h.update([s,min,ways,g].join(',')+'\n');if(s){eq(min<=g,true);eq(min<=M.pop[s],true);eq(ways>0,true)}}
let out={hash:h.digest('hex'),blocked,unique};eq(out,JSON.parse(cp.execFileSync('python',['search.py'],{encoding:'utf8'}).split('\n')[0]));
eq(M.rects.length,100);eq(new Set(M.rects).size,100);for(let a=0;a<16;a++)for(let b=0;b<16;b++){let m=M.mask(a,b);eq(M.rects.includes(m),true);eq(M.pop[m],(1+Math.abs(a%4-b%4))*(1+Math.abs((a>>2)-(b>>2))));eq(M.mask(b,a),m)}
for(let c of M.cards){let rest=c.mask,part=[];while(rest){let r=M.rects.find(m=>(m&rest)===m&&M.optimal(rest^m).min===M.optimal(rest).min-1);part.push(r);rest^=r;eq(M.placed(c.mask,part),rest)}eq(part.length,M.optimal(c.mask).min);eq(M.optimal(c.mask).ways,1);eq(M.greedy(c.mask)>part.length,true);assert.throws(()=>M.placed(c.mask,[part[0],part[0]]));checks++}
console.log(JSON.stringify({...out,checks}))
