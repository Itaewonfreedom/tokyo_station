// the governor down to the low preset and back up again: four pictures (before, low, medium again, all steps back)
while(document.getElementById("overlay").classList.contains("loading"))await new Promise(r=>setTimeout(r,200));
window.__gov=true;const G=S.gov,img={},log={};S.setTod(0);S.run(4,20);G.reset();G.begin();const V=[[-150,14,20],[-110,0,10],55];const frame=()=>S.animate(performance.now()+1e4*Math.random());
let now=1e7;const go=(ms,re)=>{const n=G.st.log.length;for(let i=0;i<20000;i++){const m=typeof ms==='function'?ms():ms;if(G.idle(now)){now+=16.7;continue;}now+=m;G.frame(now,3);if(G.st.log.slice(n).some(l=>re.test(l)))break;}log[re]=G.st.log.slice(-1)[0]+' programs '+S.renderer.info.programs.length+' flat '+G.flat;};
settle(...V);frame();cam(...V);img.a=shot(.85);
go(()=>12+14*G.px()*Math.pow(.93,G.st.c),/preset low/);for(let i=0;i<3;i++){frame();cam(...V);}img.b=shot(.85);
go(16.7,/preset up/);for(let i=0;i<3;i++){frame();cam(...V);}img.c=shot(.85);
go(16.7,/ up med  /);for(let i=0;i<3;i++){frame();cam(...V);}img.d=shot(.85);
return{img,log};
