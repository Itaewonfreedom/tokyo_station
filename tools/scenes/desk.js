// how long after the driver's view is chosen does the desk stand in the picture? And do wires stay when the picture eases off?
const log={},img={};S.setTod(0);S.run(5,20);const desk=t=>t&&t.cabCar>=0;
for(const ty of ['yamanote','chuo','tohoku','keihin']){S.rig.shot='auto';S.selectType(ty);S.rig.manual=false;for(let i=0;i<200;i++){S.run(.5,20);if(S.follow&&S.follow.typeKey===ty&&S.follow.speed>8)break;}
 S.rig.shot='side';S.run(5,30);S.rig.shot='cab';let n=0;while(n<300&&!desk(S.follow)){S.run(1/30,30);n++;}const a=+(n/30).toFixed(2);S.run(1,30);img[ty]=shot(.85);
 S.rig.manual=true;S.rig.lastTouch=S.now;S.run(.5,30);S.rig.manual=false;S.rig.key='';n=0;S.run(1/30,30);log[ty]={wait:a,cur:S.rig.cur,v:S.follow&&+S.follow.speed.toFixed(1)};}
return{log,img};
