// anything sorted as standing still that does move after all?
const log={moves:[],shapes:[]};S.setTod(0);S.run(5,20);const tg=new Set(S.trains.map(t=>t.group));const L=[];(function w(o){if(tg.has(o)||o===S.skyGroup)return;if(o.isMesh)L.push(o);o.children.forEach(w)})(S.scene);
const M=o=>{o.updateWorldMatrix(true,false);return o.matrixWorld.elements.map(v=>v.toFixed(3)).join()};const a=L.map(M),pv=L.map(o=>o.geometry.attributes.position?o.geometry.attributes.position.version:0);const hit=new Set();
for(const [tod,ty] of [[0,'chuo'],[2,'yamanote'],[0,'tohoku']]){S.setTod(tod);S.selectType(ty);S.rig.manual=false;S.rig.shot='cab';S.run(12,20);S.rig.shot='auto';S.run(12,20);L.forEach((o,i)=>{if(M(o)!==a[i])hit.add(i);if((o.geometry.attributes.position?o.geometry.attributes.position.version:0)!==pv[i])log.shapes.push((o.name||o.type)+' shelf:'+!!o.userData.shelf)})}
for(const i of hit){const o=L[i];log.moves.push([(o.name||o.type),o.material.type,o.geometry.attributes.position.count,'fc '+o.frustumCulled,'shelf '+!!o.userData.shelf,'inst '+!!o.isInstancedMesh].join(' '));}
log.n=L.length;log.shapes=[...new Set(log.shapes)];return{log};
