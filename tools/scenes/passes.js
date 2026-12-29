// where the triangles and draw calls of a typical frame go, main pass and shadow pass
const log={};S.setTod(0);S.run(12,15);const P=S.PLATFORMS,y=10.12;const p=P[2],z=p.off+20;settle([S.platX(p,z)-1.2,y+2.6,z],[S.platX(p,z-30)-.6,y+1,z-30],58);S.updateSunShadow();
const R=S.renderer,go=R.renderBufferDirect;const main=new Map(),sh=new Map();const name=o=>{const m=[].concat(o.material)[0];let k=(m.customProgramCacheKey?m.customProgramCacheKey().replace(/\s+/g,' ').slice(0,18):'')+' '+(m.color?m.color.getHexString():'')+(o.isInstancedMesh?' I':'');return k;};
R.renderBufferDirect=function(cam,scene,g,m,o,gr){const b=R.info.render.triangles;go.call(R,cam,scene,g,m,o,gr);const n=R.info.render.triangles-b;const M=m.isMeshDepthMaterial?sh:main;const k=name(o);const e=M.get(k)||[0,0];e[0]+=n;e[1]++;M.set(k,e);};
R.shadowMap.needsUpdate=true;R.render(S.scene,S.camera);R.renderBufferDirect=go;
const top=M=>[...M].sort((a,b)=>b[1][0]-a[1][0]).slice(0,16).map(([k,e])=>[Math.round(e[0]/1000),e[1],k]);const sum=M=>[...M.values()].reduce((s,e)=>[s[0]+e[0],s[1]+e[1]],[0,0]);log.main=sum(main);log.sh=sum(sh);log.mt=top(main);log.st=top(sh);return{log};
