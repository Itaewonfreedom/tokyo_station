// follow the Chuo trains only: is the lens ever inside the brick station beside their track?
const log={n:0,in:0,inRide:0,kinds:{}};S.setTod(0);S.rig.manual=false;S.run(30,10);
const bad=c=>c.x>-76&&c.x<-51.8&&c.y<27&&Math.abs(c.z)<136;let tk=null;
for(let i=0;i<2600;i++){const t=S.trains.find(t=>t.typeKey==='chuo');if(t&&t.group.visible){S.rig.train=t;S.rig.selType='chuo';}S.run(.3,15);const q=S.cine.S.take;if(q&&q.kind)log.kinds[q.kind+'/'+q.where]=(log.kinds[q.kind+'/'+q.where]||0)+1;const c=S.camera.position;log.n++;if(bad(c)){log.in++;log.last=[q&&q.kind+'/'+q.where,+S.cine.S.k.toFixed(1),q&&+q.dur.toFixed(1),...c.toArray().map(v=>+v.toFixed(1))];}}return{img:{},log};
