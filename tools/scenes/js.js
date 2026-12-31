// where the time of the page itself goes, per picture: world, matrices, sorting, drawing (the chip replaced by nothing)
const log={};S.setTod(0);S.run(4,20);const R=S.renderer,gl=R.getContext();let objs=0,auto=0;S.scene.traverse(o=>{objs++;if(o.matrixAutoUpdate)auto++});log.objs=[objs,auto];
let calls=0;const P=Object.getPrototypeOf(gl);for(const k of Object.getOwnPropertyNames(P)){let d;try{d=Object.getOwnPropertyDescriptor(P,k)}catch(e){}if(d&&typeof d.value==='function'&&!/^(get|create|is|check|read)/.test(k)&&!/link|compile|shaderSource|attach/.test(k)){gl[k]=function(){calls++;}}}
const V=[[-18,17,300],[-12,8.5,262],50];cam(...V);const N=150;const T0=f=>{for(let i=0;i<30;i++)f();const a=performance.now();for(let i=0;i<N;i++)f();return+((performance.now()-a)/N).toFixed(2)};
log.step=T0(()=>S.run(1/60,60));log.stepNoUi=null;log.matrix=T0(()=>S.scene.updateMatrixWorld());R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false;
if(S.shelves.view)S.shelves.view();log.render=T0(()=>R.render(S.scene,S.camera));calls=0;R.render(S.scene,S.camera);log.calls=calls;log.draws=R.info.render.calls;return{log};
