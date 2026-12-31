// what the graphics chip is given per picture: vertices worked out (main pass and shadow pass), triangles, draws, bytes read; and by what.
// A phone's chip sorts all of it into tiles first, so vertices cost it more than a PC's.   globalThis.TOP: how many lines per view
const log={};S.setTod(0);S.run(8,20);const R=S.renderer,gl=R.getContext();
const V=globalThis.VIEWS||{yard:[[-20,24,330],[0,9,200],50],platform:[[S.platX(S.PLATFORMS[2],40)+1.2,11.7,40],[S.platX(S.PLATFORMS[2],0),11.2,0],60],plaza:[[-137,14,120],[-80,6,10],55],air:[[-260,150,160],[0,10,0],50],nose:[[14,12,-140],[6,10,-60],45]};
let rec=null,cur=null;const P=WebGL2RenderingContext.prototype;const wrap=(k,f)=>{const o=P[k];P[k]=function(...a){if(rec)f(a);return o.apply(this,a)}};
wrap('drawArrays',a=>rec.push([cur,a[2],a[2],1]));wrap('drawElements',a=>rec.push([cur,a[1],a[1],1,1]));wrap('drawArraysInstanced',a=>rec.push([cur,a[2],a[2]*a[3],a[3]]));wrap('drawElementsInstanced',a=>rec.push([cur,a[1],a[1]*a[4],a[4],1]));
const rb=R.renderBufferDirect;R.renderBufferDirect=function(c,s,g,m,o,gr){cur=[o,g,m,c];return rb.call(this,c,s,g,m,o,gr)};
const uniq=new Map(),un=g=>{if(!g.index)return 1;let u=uniq.get(g);if(u===undefined){const A=g.index.array;u=A&&A.length?new Set(A).size/g.index.count:g.attributes.position.count/g.index.count;uniq.set(g,u);}return u;};
const stride=g=>{let n=0;for(const k in g.attributes){const a=g.attributes[k];if(!a.isInstancedBufferAttribute)n+=(a.itemSize||0)*((a.array||a.data&&a.data.array||{BYTES_PER_ELEMENT:4}).BYTES_PER_ELEMENT||4);}return n;};
for(const k in V){settle(...V[k]);S.updateSunShadow();R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true;rec=[];R.render(S.scene,S.camera);const r=rec;rec=null;
 const by={};let mv=0,sv=0,mt=0,st=0,mb=0,md=0,sd=0;for(const [[o,g,m,c],n,tot,inst,idx] of r){const sh=/Depth/.test(m.type),v=tot*un(g);if(sh){sv+=v;st+=tot/3;sd++}else{mv+=v;mt+=tot/3;md++;mb+=v*stride(g)}
  const key=(sh?'SH ':'   ')+(o.isInstancedMesh?'I ':'M ')+(o.name||(sh?'':(m.customProgramCacheKey()+'').slice(0,14).replace(/\s+/g,' ')))+' #'+(o.material.color?o.material.color.getHexString():'')+(idx?' idx':'')+' g'+g.attributes.position.count;(by[key]=by[key]||[0,0]);by[key][0]+=v;by[key][1]++;}
 log[k]={verts:Math.round(mv/1e3)+'k + shadow '+Math.round(sv/1e3)+'k',tris:Math.round(mt/1e3)+'k + '+Math.round(st/1e3)+'k',draws:md+' + '+sd,MB:+(mb/1e6).toFixed(0),top:Object.entries(by).sort((a,b)=>b[1][0]-a[1][0]).slice(0,globalThis.TOP||22).map(([a,b])=>Math.round(b[0]/1e3)+'k x'+b[1]+' '+a)};}
if(S.shelves)log.shelves=[S.shelves.n,S.shelves.ms,Math.round(S.shelves.before/1e3)+'k > '+Math.round(S.shelves.after/1e3)+'k'];return{log};
