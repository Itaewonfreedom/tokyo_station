// what jumps at the moment a grade of detail changes? The camera glides. At every stop the same picture is drawn twice: with the
// grades as chosen at the stop before, and as chosen here. Whatever differs has popped.   globalThis.ONLY = one of the glides
const log={},R=S.renderer,gl=R.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,N=globalThis.N||17;S.setTod(0);S.run(2,20);R.shadowMap.autoUpdate=false;
const V={avenue:[[-330,9,0],[2.5,0,0],[-75,14,0],52],plaza:[[-200,30,60],[1.6,-.2,-.4],[-75,6,0],50],yard:[[-10,17,520],[0,0,-3],[4,9,0],44],air:[[-300,110,260],[2,0,-2],[0,8,0],46],plat:[[2,12.2,150],[0,0,-3.2],[4,11,40],50],train:[[-24,13,-230],[.6,0,3],[8,10,-120],46],street:[[-137,4,400],[0,0,-3],[-137,8,-200],50]};
const rd=()=>{R.render(S.scene,S.camera);const b=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b);return b;};
for(const k in V){if(globalThis.ONLY&&ONLY!==k)continue;const[P,D,Q,f]=V[k];let tot=0,worst=0,at=0,pops=0;S.rig.free=true;S.rig.manual=true;const row=[];
 for(let i=0;i<N;i++){const p=P.map((v,j)=>v+D[j]*i),q=Q.map((v,j)=>v+D[j]*i*.2);if(!i){cam(p,q,f);S.run(.1,20);cam(p,q,f);S.run(1e-4,1e4);cam(p,q,f);rd();S.camera.updateMatrixWorld();S.shelves.view();continue;}
  cam(p,q,f);S.camera.updateMatrixWorld();S.updateSunShadow();R.shadowMap.needsUpdate=true;const a=rd();S.shelves.open();cam(p,q,f);S.run(1e-4,1e4);cam(p,q,f);S.camera.updateMatrixWorld();S.shelves.view();R.shadowMap.needsUpdate=true;const b=rd();let n=0;for(let o=0;o<a.length;o+=4)if(Math.abs(a[o]-b[o])+Math.abs(a[o+1]-b[o+1])+Math.abs(a[o+2]-b[o+2])>60)n++;row.push(n);tot+=n;if(n>40)pops++;if(n>worst){worst=n;at=i;}}
 log[k]={sum:tot,pops,worst,at,row:row.join(' ')};}
return{log};
