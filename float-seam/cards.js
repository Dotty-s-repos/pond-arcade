(function(root){
const cards=[
 {id:"free",name:"Free swatch",pins:[],initial:8799,desc:"Explore any four-by-four repeat, and notice when a yarn float crosses the join."},
 {id:"tight",name:"1 · Tight crossing",pins:[[0,0]],initial:0,finite:1,repeat:1,example:23130,desc:"Use eight warp-up cells. Keep every continuous float at length 1, including the join."},
 {id:"basket",name:"2 · Basket patch",pins:[[0,0],[1,0],[4,0],[5,0]],initial:0,repeat:2,example:13260,desc:"Eight warp-up cells, fixed upper-left patch, and no repeated float longer than two."},
 {id:"seam",name:"3 · Hidden join",pins:[[0,1],[1,1],[2,1],[3,1],[4,1]],initial:31,finite:2,repeat:3,example:8799,desc:"Eight warp-up cells and a cut-swatch float limit of two. The repeated limit is three; find the hidden crossing."}
];
function solved(F,mask,card){const a=F.metrics(mask);return card.id!=="free"&&F.matches(mask,card.pins)&&a.total===8&&(card.finite===undefined||a.finite<=card.finite)&&a.repeat<=card.repeat;}
const api={cards,solved};if(typeof module!=="undefined")module.exports=api;else root.FloatCards=api;
})(globalThis)
