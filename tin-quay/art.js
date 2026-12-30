'use strict';
// The drawing is derived only from the readable room snapshot.
const start='<defs><linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#385468"/><stop offset="1" stop-color="#e1b99e"/></linearGradient><pattern id="cobble" width="44" height="22" patternUnits="userSpaceOnUse"><path d="M0 0 H44 M0 22 H44 M22 0 V11 M0 11 H44 M0 11 V22" stroke="#263d45" stroke-width="1" opacity=".42" fill="none"/></pattern><pattern id="plank" width="82" height="24" patternUnits="userSpaceOnUse"><path d="M0 0 H82 M41 0 V24" stroke="#3c3938" stroke-width="1.4" opacity=".45" fill="none"/></pattern></defs>';
const rect=(x,y,w,h,fill,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+extra+'/>';
const line=(d,stroke,width=2)=>'<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+width+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const poly=(points,fill,extra='')=>'<polygon points="'+points+'" fill="'+fill+'" '+extra+'/>';
const label=(x,y,s,fill='#f9e5c0')=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="1">'+s+'</text>';
const circle=(cx,cy,r,fill)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'"/>';
function key(x,y){return '<g transform="translate('+x+' '+y+')">'+circle(0,0,7,'#ecc176')+circle(0,0,3,'#694e44')+line('M5 0 h18 v6 m-7 -6 v4','#ecc176',3)+'</g>'}
function lantern(x,y){return '<g transform="translate('+x+' '+y+')">'+line('M-9 -15 Q0 -29 9 -15','#d6a571',3)+rect(-14,-15,28,34,'#674c46','rx="3" stroke="#e7c484" stroke-width="2"')+rect(-8,-9,16,22,'#ffd997')+line('M0 -9 v22','#aa7f5c',2)+poly('-17,-15 0,-25 17,-15','#b88e62')+'</g>'}
function striker(x,y){return '<g transform="translate('+x+' '+y+') rotate(-25)">'+rect(-4,-4,8,33,'#c99c73','rx="3"')+rect(-16,-12,32,14,'#d1b095','rx="5"')+'</g>'}
function boat(){return '<g>'+poly('315,208 499,208 477,233 343,233','#8c564c','stroke="#dfaf82" stroke-width="2"')+rect(373,170,78,38,'#e7c690','rx="3"')+poly('365,170 412,148 459,170','#784b46')+rect(386,180,18,19,'#31505e')+rect(419,180,18,19,'#31505e')+line('M341 239 q40 5 79 0 t78 0','#afc4be',2)+'</g>'}
function draw(v){
 let s=start+rect(0,0,640,320,'#314752');
 if(v.place==='yard'){
   s+=rect(0,0,640,176,'url(#sky)')+circle(472,70,32,'#f1d7b1')+poly('0,83 110,47 217,82 280,46 412,97 553,44 640,80 640,180 0,180','#597083')+rect(0,165,640,155,'#6e8180')+rect(0,165,640,155,'url(#cobble)');
   s+=rect(408,85,232,132,'#766957')+poly('392,87 514,18 640,87','#3e4b51')+rect(487,123,45,94,'#35434b','stroke="#ac8a69" stroke-width="4"')+rect(552,112,51,46,'#efc98f','stroke="#4b4c4b" stroke-width="5"')+line('M577 114 v42 M554 135 h46','#775b4b',3);
   s+=rect(117,165,184,15,'#94715b','rx="4"')+rect(126,181,165,18,'#775747')+rect(135,198,9,48,'#4e4342')+rect(272,198,9,48,'#4e4342')+rect(121,227,174,8,'#4e4342');
   if(!v.objects[0].startsWith('Empty'))s+=key(197,174);
   s+=label(206,270,v.objects[0].startsWith('Empty')?'EMPTY BENCH':'BRASS KEY ON BENCH')+label(511,245,'WORKSHOP →');
 }else if(v.place==='workshop'){
   s+=rect(0,0,640,227,'#756453')+rect(0,227,640,93,'#827363')+rect(0,227,640,93,'url(#plank)')+rect(0,0,640,14,'#3d4445')+rect(0,91,640,9,'#655040')+rect(0,221,640,9,'#574b42');
   s+=rect(430,29,120,99,'#524c45','stroke="#c5996e" stroke-width="5"')+rect(440,38,100,80,'#e6bc8e')+line('M490 40 v78 M441 78 h98','#6d5e54',4)+poly('440,119 540,119 592,227 390,227','#bc9b69','opacity=".3"');
   s+=rect(102,67,165,153,'#624c3b','rx="4" stroke="#c19c73" stroke-width="4"');
   let open=v.objects[0].startsWith('Open');
   if(open){s+=rect(113,79,145,129,'#3d3b35')+line('M114 138 h144','#a08466',4)+poly('103,72 61,93 61,218 103,217','#957454','stroke="#bfa17e" stroke-width="2"')}
   else{s+=rect(114,80,141,125,'#956d4c','rx="2"')+line('M182 83 v119','#6c513f',3)+circle(174,145,4,'#d3ae75')+circle(194,145,4,'#d3ae75')}
   s+=line('M359 83 v27 q0 12 10 12 q11 0 11 -12','#e5b57f',4);
   if(!v.objects[1].startsWith('Empty'))s+=lantern(369,144);
   s+=label(182,249,open?'CABINET OPEN':'LOCKED CABINET')+label(369,195,v.objects[1].startsWith('Empty')?'EMPTY HOOK':'SHUTTER LANTERN')+label(54,296,'← YARD')+label(575,296,'PIER →');
 }else{
   s+=rect(0,0,640,182,'url(#sky)')+circle(504,62,30,'#f6d5a9')+poly('0,132 105,91 193,119 305,91 395,128 520,99 640,119 640,190 0,190','#617889');
   s+=rect(0,154,640,166,'#496f7a');for(let i=0;i<12;i++)s+=line('M'+(18+(i*83)%580)+' '+(173+i*11)+' h'+(24+(i%3)*29),'#9cb8b5',1.5);
   if(v.tide==='low')s+=poly('0,237 80,215 156,227 193,258 253,270 311,320 0,320','#9a8970');
   s+=poly('0,234 277,234 311,320 0,320','#826a55')+poly('0,234 277,234 311,320 0,320','url(#plank)');
   s+=rect(63,122,12,112,'#5a4c44')+rect(181,122,10,112,'#5a4c44')+line('M63 125 h128','#b08e69',8);
   s+=line('M126 123 v27','#d6b183',3)+poly('109,151 143,151 151,180 160,187 92,187 101,180','#d1a26a','stroke="#ebc590" stroke-width="2"')+circle(126,191,4,'#eccc92')+line('M219 156 V232 M219 157 q34 -25 34 0','#b59770',5);
   if(v.arrival){s+=boat();if(!v.read)s+=rect(232,251,35,19,'#f1d7ac','rx="2"')+line('M239 258 h22 M239 264 h15','#8b6054',1);s+=label(246,286,v.read?'TICKET READ':'TICKET')}
   else{s+=label(125,214,'BELL')+label(241,193,'LANTERN HOOK')}
   s+=label(532,296,v.tide==='high'?'HIGH WATER':'LOW WATER');
 }
 s+='<rect x="1.5" y="1.5" width="637" height="317" fill="none" stroke="#e0bf95" stroke-width="3" rx="6"/>';
 return s;
}
if(typeof module!=='undefined')module.exports={draw};
