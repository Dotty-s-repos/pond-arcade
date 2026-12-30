"use strict";
function anchors(s,cap){
 if(cap<2||s.length!==3||s.some(t=>t.length>cap)||s.join("").length!==2*cap)throw Error("Need exactly "+(2*cap)+" ingredients with no tray longer than "+cap+".");
 return [s[0][0]||s[1].slice(-1),s[2][0]||s[1].slice(-1)];
}
function parse(text,cap){
 let s=text.toUpperCase().split("|").map(t=>t.trim());
 if(s.some(t=>/[^PCTL]/.test(t)))throw Error("Use P, C, T, L only (Patty, Cheese, Tomato, Lettuce).");
 anchors(s,cap);return s;
}
function inspect(start,goal,cap){
 let a=parse(start,cap),b=parse(goal,cap);
 if([...a.join("")].sort().join("")!==[...b.join("")].sort().join(""))throw Error("The two arrangements must have the same ingredient inventory.");
 let x=anchors(a,cap),y=anchors(b,cap);
 if(x.join("")!==y.join(""))return {ok:false,message:"Impossible: "+LABELS[0]+" bottom is "+NAMES[x[0]]+" → "+NAMES[y[0]]+", "+LABELS[2]+" bottom is "+NAMES[x[1]]+" → "+NAMES[y[1]]+". Those two anchors cannot swap."};
 let card={name:"Custom order",cap,start:a,goal:b},d=census(card),dist=d.get(key(a));
 if(dist===undefined)throw Error("Internal inconsistency: anchor theorem and search disagree.");
 return {ok:true,card,distance:dist,message:"Possible: "+dist+" moves shortest. "+d.size+" connected positions."};
}
if(typeof module!=="undefined")module.exports={anchors,parse,inspect};
