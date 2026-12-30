// the frame-rate governor on imagined phones: which steps it takes, how sharp the picture ends up, and at what frame rate
while(document.getElementById("overlay").classList.contains("loading"))await new Promise(r=>setTimeout(r,200));window.__gov=true;const G=S.gov,log={};let now=1e6;
// cost model: milliseconds a frame takes on an imagined phone, by the share of pixels and the c steps; the screen shows whole refreshes
function sim(name,sec,ms,hz=60,quick=false){G.quick=quick;const end=now+sec*1000,f=[];while(now<end&&!(quick&&G.st.done)){const p=G.px()*G.px();if(G.idle(now)){now+=1000/hz;continue;}const m=Math.max(1000/hz,ms(p,G.st.c)*(.96+.08*Math.random()));now+=m;G.frame(now,ms(0,G.st.c)*.8);if(end-now<5000||quick)f.push(m);}
 log[name]=[G.steps||'-',G.px().toFixed(2)+'x','cap '+Math.round(G.st.cap),(1000/(f.reduce((a,b)=>a+b,0)/f.length)).toFixed(0)+' fps',quick?'took '+((sec*1000-(end-now))/1000).toFixed(1)+' s':''].join(', ');}
const reset=()=>{G.reset();G.begin();G.st.done=false;G.st.log.length=0;G.apply();};
reset();sim('fast, loading',9,()=>8,60,true);
reset();{let k=0;sim('fast, but hitching at first, loading',12,()=>k++<70?20+60*Math.random():8,60,true);}log.l4=G.st.log.slice(-6);
reset();sim('fast up to 2.0x, loading',9,p=>4+p*3,60,true);
reset();sim('slow pixels, loading',9,p=>6+p*8,60,true);log.l0=G.st.log.slice(-9);
reset();sim('slow pixels',60,p=>6+p*8);
reset();sim('slow processor',90,(p,c)=>6+18*Math.pow(.84,c)+p);log.l1=G.st.log.slice(-9);
sim('then recovers',90,()=>9);
reset();sim('nothing helps (heat)',50,()=>26);log.l2=G.st.log.slice(-9);
reset();sim('battery saver 30',60,()=>10,30);
reset();sim('very slow',90,(p,c)=>(10+p*22)*Math.pow(.9,c));log.l3=G.st.log.slice(-9);
sim('very slow, then cool again',260,()=>8);log.l5=G.st.log.slice(-9);log.q=JSON.parse(localStorage.getItem('tokyoStation.prefs')).perf.q;
return{log};
