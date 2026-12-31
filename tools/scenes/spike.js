// the slowest pictures of a few minutes of play: JavaScript time of each, what was sent to the graphics chip then, and what the film crew was doing
while(document.getElementById("overlay").classList.contains("loading"))await new Promise(r=>setTimeout(r,200));
const log={};S.setTod(0);const R=S.renderer,gl=R.getContext(),P=WebGL2RenderingContext.prototype;let tex=0,texK=0,buf=0,prog=0;
for(const k of ['texSubImage2D','texImage2D','texSubImage3D']){const o=P[k];P[k]=function(...a){tex++;const s=a[a.length-1];if(s&&s.width)texK+=s.width*s.height/1024|0;return o.apply(this,a)}}
for(const k of ['bufferData','bufferSubData']){const o=P[k];P[k]=function(...a){const d=a[k==='bufferData'?1:2];buf+=(a[4]?a[4]*(d.BYTES_PER_ELEMENT||1):d&&d.byteLength||0);return o.apply(this,a)}}
{const o=P.linkProgram;P.linkProgram=function(...a){prog++;return o.apply(this,a)}}
// nothing is really drawn: only the page's own time counts
for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','clear','blitFramebuffer'])gl[k]=()=>{};
let now=performance.now()+1e5;const F=[];S.rig.manual=false;const T0=performance.now();let i=0;for(;i<6000&&performance.now()-T0<42000;i++){tex=texK=buf=prog=0;now+=33.4;const s0=S.now,t=performance.now();S.animate(now);const ms=performance.now()-t;F.push([ms,i,tex,texK,buf>>10,prog,S.rig.cur+'/'+(S.cine.take?S.cine.take.kind:'')]);}
const q=F.slice(60).map(f=>f[0]).sort((a,b)=>a-b),at=p=>+q[q.length*p|0].toFixed(1);log.frames=i;log.ms={p50:at(.5),p90:at(.9),p99:at(.99),p999:at(.999),max:+q[q.length-1].toFixed(1)};
log.worst=F.slice(60).sort((a,b)=>b[0]-a[0]).slice(0,22).map(f=>f[0].toFixed(1)+' ms #'+f[1]+' tex '+f[2]+' ('+f[3]+'k) buf '+f[4]+'KB prog '+f[5]+' '+f[6]);log.avgBuf=(F.reduce((s,f)=>s+f[4],0)/F.length)|0;log.texFrames=F.filter(f=>f[2]).length;return{log};
