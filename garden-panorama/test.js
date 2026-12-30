const assert=require('node:assert/strict'),G=require('./model.js'),cards=require('./cards.json');
let count=0;const eq=(a,b)=>{assert.deepEqual(a,b);count++};
for(const card of cards){
 const found=[],unclued=[];
 function rec(arr){
  if(arr.length===card.strips.length){
   const a=G.inspect(card,arr),b=G.inspect({...card,anchor:null},arr);
   // Reference independent: compare each pair of letters in every overlapping window,
   // and measure coverage by union of integer intervals.
   const distinct=new Set(arr.filter(x=>x!==null)).size===arr.filter(x=>x!==null).length;
   const union=new Set();let ok=true;
   for(let i=0;i<arr.length;i++)if(arr[i]!==null){
    for(let p=0;p<4;p++){
     union.add(arr[i]+p);
     for(let j=i+1;j<arr.length;j++)if(arr[j]!==null){
      let q=arr[i]+p-arr[j];
      if(q>=0&&q<4&&card.strips[i][p]!==card.strips[j][q])ok=false;
     }
    }
   }
   const fully=arr.every(x=>x!==null)&&distinct&&ok&&union.size===card.n;
   let clue=true;if(card.anchor){const [p,v]=card.anchor;for(let j=0;j<arr.length;j++)if(arr[j]!==null&&p-arr[j]>=0&&p-arr[j]<4&&card.strips[j][p-arr[j]]!==v)clue=false;}
   eq(b.complete,fully);eq(a.complete,fully&&clue);
   if(a.complete)found.push(arr);if(b.complete)unclued.push(arr);
   return;
  }
  for(const s of [null,...Array.from({length:card.n-3},(_,j)=>j)])rec([...arr,s]);
 }
 rec([]);eq(found,[card.solution[0]]);eq(unclued.length,card.unclued);
 eq(G.inspect(card,card.solution[0]).actual.map(a=>a[0]).join(''),card.solution[1]);
 let state=G.initial(card);
 for(let i=0;i<card.strips.length;i++){let old=state;state=G.set(card,state,i,card.solution[0][i]);eq(G.undo(state),old);eq(G.set(card,state,i,card.solution[0][i]),state);}
 const old=state;state=G.reset(card,state);eq(G.undo(state),old);eq(G.reset(card,state),state);eq(G.set(card,state,-1,0),state);eq(G.set(card,state,0,99),state);
 console.log(card.name,found.length,'solution;',unclued.length,'without clue');
}
console.log(count,'assertions passed');
