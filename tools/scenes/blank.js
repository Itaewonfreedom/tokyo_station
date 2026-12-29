// the film, hundreds of tiny frames: the ones with the least detail in them, to look at (a lens inside or right up against something ends up here; no fixed limit works: known bad pictures score as low as many good ones)
const img={},log={n:0,flat:[]};const SD=globalThis.SEED||5,TD=globalThis.TOD||0;S.setTod(TD);S.rig.manual=false;S.run(SD,8);const gl=S.renderer.getContext();
const W=S.renderer.domElement.width,H=S.renderer.domElement.height,p=new Uint8Array(W*H*4);const t0=performance.now();
while(performance.now()-t0<(globalThis.MS||95000)){S.run(2.6,15);S.updateSunShadow();S.present(0);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,p);log.n++;
let d=0,N=0;const B=16;for(let y=0;y+B<=H;y+=B)for(let x=0;x+B<=W;x+=B){let lo=255,hi=0;for(let j=0;j<B;j+=2)for(let i=0;i<B;i+=2){const v=p[((y+j)*W+x+i)*4+1];lo=Math.min(lo,v);hi=Math.max(hi,v);}N++;d+=Math.min(hi-lo,40);}
const q=S.cine.S.take,e={d:+(d/N).toFixed(1),k:q&&q.kind+'/'+q.where,t:+S.cine.S.k.toFixed(1),at:S.camera.position.toArray().map(v=>+v.toFixed(1))};const w=log.flat;if(w.length<9||e.d<w[w.length-1].d){e.pic=shot(.85);w.push(e);w.sort((a,b)=>a.d-b.d);if(w.length>9)w.pop();}}
log.flat.forEach((e,i)=>{img['b'+TD+'_'+SD+'_'+i]=e.pic;delete e.pic;});
return{img,log};
