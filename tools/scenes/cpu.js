// JavaScript time of a frame from fixed viewpoints (a directed camera would give every run other pictures); run at 96x54 so that pixels hardly count, one browser at a time
const log={};await new Promise(r=>setTimeout(r,11000));S.setTod(0);S.run(26,15);S.rig.manual=true;
const V={yard:[-20,14,-150,10,9,-40,50],platform:[3,11.8,-60,14,11,40,52],street:[150.5,2.2,128,122,6,20,52],air:[-138,61,50,-60,12,-10,34]};
for(const n in V){const a=V[n],g=()=>{S.camera.position.set(a[0],a[1],a[2]);S.camera.fov=a[6];S.camera.updateProjectionMatrix();S.controls.target.set(a[3],a[4],a[5]);S.camera.lookAt(a[3],a[4],a[5]);S.camera.updateMatrixWorld();};
for(let i=0;i<8;i++){g();S.run(1/60,60);g();S.present(0);}const sim=[],draw=[];
for(let i=0;i<60;i++){g();let t=performance.now();S.run(1/60,60);sim.push(performance.now()-t);g();t=performance.now();S.present(0);draw.push(performance.now()-t);}
const q=(l,p)=>{l.sort((x,y)=>x-y);return+l[l.length*p|0].toFixed(2);};log[n]={sim:q(sim,.5),draw:q(draw,.5),simWorst:q(sim,.99)};}
return{log};
