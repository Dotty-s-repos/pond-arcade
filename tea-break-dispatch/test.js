const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');let checks=0;
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync('model.js','utf8')+'\n'+fs.readFileSync('dispatch.js','utf8'),ctx);
function eq(a,b){assert.deepEqual(a,b);checks++}
function run(x){return JSON.parse(vm.runInContext('JSON.stringify('+x+')',ctx))}
const cards=require('./cards.json');for(const [c,r] of require('./fixtures.json'))eq(run('D.analyze('+JSON.stringify(c)+')'),r)
for(const c of cards){eq(run('D.importCard('+JSON.stringify(JSON.stringify(c))+')'),{card:c});for(let y=0;y<c.rows.length;y++)for(let x=0;x<c.rows[0].length;x++)for(const t of '.#^BSPG'){
 const p=run('D.paint('+JSON.stringify(c)+','+x+','+y+','+JSON.stringify(t)+')');
 if(c.rows[y][x]===t){eq(p,null);continue}
 let rows=c.rows.map(row=>row.split(''));if('SPG'.includes(t))rows=rows.map(row=>row.map(v=>v===t?'.':v));rows[y][x]=t;eq(p,{...c,rows:rows.map(row=>row.join(''))})
}}
for(const c of [null,[],{}, {...cards[0],capacity:9},{...cards[0],rows:['....','..S.','....']},{...cards[0],rows:['SSP','G..','...']},{...cards[0],name:' '},{...cards[0],extra:1}])eq(typeof run('D.analyze('+JSON.stringify(c)+')').error,'string');
eq(typeof run('D.importCard("bad")').error,'string');eq(typeof run('D.importCard("x".repeat(4097))').error,'string');
console.log(checks+' assertions passed')
