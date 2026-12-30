const F=require("./model"),C=require("./cards");
let all=[],hist={},wins=[0,0,0,0];
for(let mask=0;mask<65536;mask++){
 let a=F.metrics(mask);all.push([a.finite,a.repeat===Infinity?-1:a.repeat,a.total]);
 if(a.total===8){let k=a.finite+"/"+a.repeat;hist[k]=(hist[k]||0)+1;}
 C.cards.forEach((c,i)=>{if(C.solved(F,mask,c))wins[i]++});
}
console.log(JSON.stringify({all,hist,wins}));
