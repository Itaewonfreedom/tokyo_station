// running trains, close to their front: twelve pictures in a row, drawn by the loop itself; where front, body and gear are, against where the train says it is
while(document.getElementById("overlay").classList.contains("loading"))await new Promise(r=>setTimeout(r,200));
const img={},log=[];S.setTod(0);S.run(3,20);let now=performance.now()+1e5;const V=new T.Vector3(),M=new T.Matrix4();
for(const ty of ['yamanote','tohoku','chuo']){let t;for(let i=0;i<1200;i++){S.run(.25,20);t=S.trains.find(q=>q.group.visible&&q.typeKey===ty&&q.speed>7&&Math.abs(q.cars[0].position.z)>130&&Math.abs(q.cars[0].position.z)<420);if(t)break;}if(!t){log.push(ty+' -');continue}
 const d0=[];for(let i=0;i<10;i++){const c=t.cars[0].position,q=t.cars[1].position,f=c.clone().sub(q).normalize();S.rig.manual=true;S.rig.lastTouch=S.now;S.rig.hasCarry=false;S.camera.position.set(c.x+f.x*22+f.z*9,c.y+4.5,c.z+f.z*22-f.x*9);S.controls.target.set(c.x,c.y+1.5,c.z);S.camera.fov=45;S.camera.updateProjectionMatrix();S.camera.lookAt(c.x,c.y+1.5,c.z);const p=c.z;now+=[33.3,16.7,33.3][i%3];S.animate(now);d0.push(+((c.z-p)/[33.3,16.7,33.3][i%3]*1000).toFixed(1));if(i===8||i===9)img[ty+i]=S.renderer.domElement.toDataURL('image/jpeg',.9);}
 log.push(ty+' m/s per picture '+d0.join(' '));}
return{img,log};
