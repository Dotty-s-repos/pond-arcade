// Frog Courier: deterministic, bounded teaching language. No eval or external IO.
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.FrogCourier=factory()})(globalThis,function(){
"use strict";
const LIMIT=256,SOURCE_LIMIT=2048,DEPTH=6;
function parse(source){
 if(typeof source!=="string")return {ok:false,error:"Program must be text.",offset:0};
 if(source.length>SOURCE_LIMIT)return {ok:false,error:"Program is too long.",offset:SOURCE_LIMIT};
 let i=0,nodes=0;
 function fail(error,offset=i){throw {error,offset}}
 function ws(){while(i<source.length&&/\s/u.test(source[i]))i++}
 function block(depth,close){
  const actions=[]; let count=0; ws();
  while(i<source.length){
   const at=i,c=source[i++];
   if(c==="}"){
    if(!close)fail("Unexpected closing brace.",at);
    if(!count)fail("Repeat block cannot be empty.",at);
    return actions;
   }
   if("FLR".includes(c)){nodes++;actions.push({op:c,offset:at});count++;}
   else if(/[2-9]/.test(c)){
    if(depth>=DEPTH)fail("Repeat nesting exceeds six levels.",at);
    ws();if(source[i++]!=="{")fail("Expected a repeat block after the number.",Math.min(i-1,source.length));
    nodes++;const body=block(depth+1,true);
    if(actions.length+Number(c)*body.length>LIMIT)fail("Expanded program exceeds 256 actions.",at);
    for(let j=0;j<Number(c);j++)actions.push(...body);
    count++;
   }else fail("Use F, L, R, or repeats 2–9 with braces.",at);
   if(actions.length>LIMIT)fail("Expanded program exceeds 256 actions.",at);
   ws();
  }
  if(close)fail("Missing closing brace.",source.length);
  return actions;
 }
 try {const actions=block(0,false);return {ok:true,actions,blocks:nodes}}
 catch(e){return {ok:false,error:e.error,offset:e.offset}}
}
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
function prepare(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>12||typeof rows[0]!=="string"||!rows[0].length||rows[0].length>12)throw Error("Invalid board dimensions");
 const w=rows[0].length,h=rows.length;let start=null,end=null,stamps=[];
 for(let y=0;y<h;y++){
  if(typeof rows[y]!=="string"||rows[y].length!==w||/[^S.E*#]/.test(rows[y]))throw Error("Invalid board row");
  for(let x=0;x<w;x++){
   const c=rows[y][x];
   if(c==="S"){if(start)throw Error("Duplicate start");start=[x,y]}
   if(c==="E"){if(end)throw Error("Duplicate end");end=[x,y]}
   if(c==="*")stamps.push([x,y]);
  }
 }
 if(!start||!end||stamps.length>12)throw Error("Need one start, one end, at most twelve stamps");
 const bits=new Map(stamps.map(([x,y],i)=>[y*w+x,1<<i]));
 return {rows:rows.slice(),w,h,start,end,stamps,bits,all:(1<<stamps.length)-1};
}
function initial(board){return {x:board.start[0],y:board.start[1],dir:0,mask:0}}
function step(board,s,op){
 if(op==="L"||op==="R")return {...s,dir:(s.dir+(op==="R"?1:3))%4};
 if(op!=="F")throw Error("Unknown action");
 const [dx,dy]=dirs[s.dir],x=s.x+dx,y=s.y+dy;
 if(x<0||y<0||x>=board.w||y>=board.h||board.rows[y][x]==="#")return null;
 return {x,y,dir:s.dir,mask:s.mask|(board.bits.get(y*board.w+x)||0)};
}
function won(b,s){return s.x===b.end[0]&&s.y===b.end[1]&&s.mask===b.all}
function run(board,source){
 const parsed=parse(source);
 if(!parsed.ok)return {status:"syntax",...parsed,frames:[initial(board)]};
 const frames=[initial(board)];
 for(let i=0;i<parsed.actions.length;i++){
  const a=parsed.actions[i],next=step(board,frames.at(-1),a.op);
  if(!next)return {status:"blocked",frames,action:i,offset:a.offset,blocks:parsed.blocks,expanded:parsed.actions.length};
  frames.push(next);
 }
 return {status:won(board,frames.at(-1))?"delivered":"unfinished",frames,blocks:parsed.blocks,expanded:parsed.actions.length};
}
function shortest(board){
 let states=[initial(board)],prev=[-1],moves=[""],seen=new Set(),head=0;
 function key(s){return (((s.mask*board.h+s.y)*board.w+s.x)*4+s.dir)}
 seen.add(key(states[0]));
 while(head<states.length){
  let s=states[head];
  if(won(board,s)){
   let p=head,route="";while(prev[p]>=0){route=moves[p]+route;p=prev[p]}
   return {distance:route.length,route,visited:seen.size};
  }
  for(const op of "FLR"){const n=step(board,s,op);if(!n||seen.has(key(n)))continue;seen.add(key(n));states.push(n);prev.push(head);moves.push(op)}
  head++;
 }
 return null;
}
// Minimize AST node count for one fixed flat route; not a global program search.
function compress(route){
 if(typeof route!=="string"||route.length>LIMIT||/[^FLR]/.test(route))throw Error("Invalid flat route");
 const memo=new Map();
 function best(word,depth){
  if(!word.length)return {cost:0,source:""};
  const key=depth+":"+word;if(memo.has(key))return memo.get(key);
  let result={cost:word.length,source:word};
  function consider(candidate){if(candidate.cost<result.cost||(candidate.cost===result.cost&&candidate.source.length<result.source.length))result=candidate}
  for(let split=1;split<word.length;split++){
   const a=best(word.slice(0,split),depth),b=best(word.slice(split),depth);
   consider({cost:a.cost+b.cost,source:a.source+b.source});
  }
  if(depth>0)for(let n=2;n<=9;n++){
   if(word.length%n)continue;
   const base=word.slice(0,word.length/n);
   if(base.repeat(n)!==word)continue;
   const inner=best(base,depth-1);
   consider({cost:1+inner.cost,source:n+"{"+inner.source+"}"});
  }
  memo.set(key,result);return result;
 }
 return best(route,DEPTH);
}
return {parse,prepare,initial,step,won,run,shortest,compress,LIMIT,SOURCE_LIMIT,DEPTH};
});
