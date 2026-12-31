const img={},log={};S.setTod(0);S.rig.shot='auto';S.selectType('yamanote');for(let i=0;i<200;i++){S.run(.5,20);const f=S.follow;if(f&&f.typeKey==='yamanote'&&f.speed>6&&Math.abs(f.cars[0].position.z)<330)break;}
const t=S.follow;S.rig.manual=true;S.rig.trans=null;S.camera.fov=50;S.camera.updateProjectionMatrix();log.t=t.id||t.typeKey;
const put=(dx,dy,dz)=>{const p=t.cars[0].position;S.controls.target.set(p.x,p.y+2,p.z);S.camera.position.set(p.x+dx,p.y+dy,p.z+dz);S.rig.hasCarry=false;S.rig.lastTouch=S.now;};
const V={w:[-190,45,30],e:[230,80,-30],far:[-380,170,120],n:[-90,20,-130]};const wait=ms=>new Promise(r=>setTimeout(r,ms));
for(const k in V){put(...V[k]);S.run(.3,30);await wait(k==='w'?9000:300);for(let i=0;i<8;i++){put(...V[k]);S.run(.2,30);}S.camera.updateMatrixWorld();S.updateSunShadow();S.renderer.shadowMap.needsUpdate=true;S.renderer.render(S.scene,S.camera);img[k]=S.renderer.domElement.toDataURL('image/jpeg',.9);log[k]=[S.cutSet.on,+S.camera.near.toFixed(2),S.camera.position.toArray().map(v=>Math.round(v)),S.follow===t];}
// under the ground from everywhere: the view goes down for two seconds at a hundred places
S.rig.manual=false;let low=1e9,at=null,n=0;const C=S.controls,cam0=S.camera;S.rig.free=true;S.run(.2,30);log.free=S.rig.free;
for(let i=0;i<120;i++){const x=-600+((i*0.618)%1)*1200,z=-1000+((i*0.324)%1)*2000,y=30;C.target.set(x+8,y-60,z+8);cam0.position.set(x,y,z);S.run(.05,30);for(let k=0;k<12;k++){cam0.position.y-=6;C.target.y-=6;S.run(1/15,30);}const p=cam0.position,e=S.corridorEdges?S.corridorEdges(p.z):null,on=e&&p.x>e.left&&p.x<e.right;const fl=on?8.5:-2.6;if(p.y-fl<low){low=p.y-fl;at=[p.x|0,+p.y.toFixed(1),p.z|0,on];}if(p.y<(on&&p.y>3?9.5:-1.5))n++;}
log.under={n,low:+low.toFixed(2),at};return{img,log};
