while(document.getElementById("overlay").classList.contains("loading"))await new Promise(r=>setTimeout(r,200));
const log={};S.setTod(0);S.run(4,20);const R=S.renderer,gl=R.getContext();const P=S.PLATFORMS[2];let now=performance.now()+1e5;
const V={yard:[[-18,17,300],[-12,8.5,262],50],plat:[[S.platX(P,20)+.4,13.5,20],[S.platX(P,45),10.1,45],50],street:[[-137,14,120],[-80,6,10],55],air:[[-260,150,160],[0,10,0],45]};
let cur=null,D=[];for(const f of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=gl[f].bind(gl);gl[f]=(...a)=>{const d=gl.getParameter(gl.VIEWPORT);D.push([f.startsWith('drawE')?a[1]:a[2],f.includes('Inst')?a[a.length-1]:1,d[2]]);return o(...a)}}
let bytes=0;const bs=gl.bufferSubData.bind(gl);gl.bufferSubData=(...a)=>{bytes+=(a[4]||a[2].length)*(a[2].BYTES_PER_ELEMENT||1);return bs(...a)};
for(const k in V){settle(...V[k]);for(let i=0;i<4;i++){now+=17;S.rig.lastTouch=S.now;S.animate(now);}D=[];bytes=0;const f0=S.shadowPass.full;for(let i=0;i<4;i++){now+=17;S.rig.lastTouch=S.now;S.animate(now);}const W=S.sun.shadow.map?S.sun.shadow.map.width:0;const sh=D.filter(d=>d[2]===W||d[2]===W-2),mn=D.filter(d=>!(d[2]===W||d[2]===W-2));
log[k]={map:W,full:S.shadowPass.full-f0,shadowDraws:sh.length/4,shadowIdxK:sh.reduce((s,d)=>s+d[0]*d[1],0)/4000|0,mainDraws:mn.length/4,mainIdxK:mn.reduce((s,d)=>s+d[0]*d[1],0)/4000|0,big:sh.map(d=>d[0]*d[1]).sort((a,b)=>b-a).slice(0,6).join(' '),kb:bytes/4096|0};}
return{log};
