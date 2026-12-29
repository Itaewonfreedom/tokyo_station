// the driver's view: three trains, day, night and sunset
const img={},log={};let k=0;S.run(5,20);log.keys=[...new Set(S.trains.map(t=>t.typeKey))].join(' ');for(const [tod,ty] of [[0,'komachi'],[2,null],[1,null]]){S.setTod(tod);if(ty)S.selectType(ty);else{const o=S.trains.filter(t=>t.group.visible&&t.speed>12&&t!==S.follow)[k*3];if(o)S.selectType(o.typeKey);}
S.rig.manual=false;S.rig.free=false;S.rig.shot='cab';
for(let i=0;i<60;i++){S.run(1,20);if(i>3&&S.follow&&S.follow.speed>12)break;}log[k]=[S.follow&&S.follow.typeKey,S.rig.cur,S.follow&&S.follow.speed];S.updateSunShadow();img['c'+k++]=shot(.92);}
return{img,log};
