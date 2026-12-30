(function(){
"use strict";
const cards=STAMP_CARDS;
const earned=new Set();
const list=document.getElementById("stamp-album"),count=document.getElementById("album-count");
const slots=cards.map(c=>{
 const el=document.createElement("article");el.className="album-slot";
 const title=document.createElement("h3");title.textContent=c.title;
 const frame=document.createElement("div");frame.className="album-frame";
 const caption=document.createElement("p");
 el.append(title);el.append(frame);el.append(caption);list.append(el);
 return {c,frame,caption};
});
function render(){
 count.textContent=earned.size+" / "+cards.length+" stamps collected this session";
 for(const {c,frame,caption} of slots){
  frame.replaceChildren();
  if(earned.has(c.id)){
   const image=document.createElement("img");image.src=c.png;image.alt=c.alt;image.width=280;image.height=320;frame.append(image);
   caption.textContent="Delivered · "+c.actions+" action benchmark";
  }else{
   const blank=document.createElement("div");blank.className="album-empty";blank.textContent="✉";blank.setAttribute("aria-hidden","true");frame.append(blank);
   caption.textContent="Not collected";
  }
 }
}
window.PondAlbum={earn(index){const id=cards[index]?.id;if(id&&!earned.has(id)){earned.add(id);render()}}};
document.getElementById("album-reset").addEventListener("click",()=>{earned.clear();render()});
render();
})();
