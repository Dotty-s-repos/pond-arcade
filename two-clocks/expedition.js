"use strict";
(function(root){
  function create(config) {
    const N=config.points.length;
    const max=config.maximum, min=config.minimum;
    const empty=()=>[[],[]];
    const possible=(team,id)=>Number.isInteger(team)&&team>=0&&team<2&&Number.isInteger(id)&&id>0&&id<N&&
      (config.points[id].tag==='either'||config.points[id].tag===config.teams[team].tag);
    const valid=routes=>Array.isArray(routes)&&routes.length===2&&routes.every((r,t)=>Array.isArray(r)&&r.length<=max&&r.every(id=>possible(t,id)))&&
      new Set(routes.flat()).size===routes.flat().length;
    function add(routes,t,id){
      if(!valid(routes)||!possible(t,id)||routes[t].length>=max||routes.flat().includes(id))return null;
      return routes.map((r,i)=>i===t?[...r,id]:[...r]);
    }
    function remove(routes,t){
      if(!valid(routes)||!Number.isInteger(t)||t<0||t>=2||!routes[t].length)return null;
      return routes.map((r,i)=>i===t?r.slice(0,-1):[...r]);
    }
    function path(route){
      const cells=[[...config.points[0].xy]];
      for(const id of [...route,0]){
        let [x,y]=cells[cells.length-1];
        const [tx,ty]=config.points[id].xy;
        while(x!==tx){x+=Math.sign(tx-x);cells.push([x,y]);}
        while(y!==ty){y+=Math.sign(ty-y);cells.push([x,y]);}
      }
      return cells;
    }
    function metrics(routes){
      if(!valid(routes))return null;
      const times=routes.map(r=>path(r).length-1);
      return {times,finish:Math.max(...times),travel:times[0]+times[1],
        complete:routes.flat().length===N-1&&routes.every(r=>r.length>=min)};
    }
    return {valid,possible,add,remove,path,metrics,empty};
  }
  if(typeof module!=='undefined')module.exports={create};
  else root.Expedition={create};
})(typeof globalThis!=='undefined'?globalThis:this);
