// the frame-rate governor on imagined phones: which steps it takes, how sharp the picture ends up, and at what frame rate
while(document.getElementById("overlay").classList.contains("loading"))await new Promise(r=>setTimeout(r,200));window.__gov=true;const G=S.gov,log={};let now=1e6;
// cost model: milliseconds a frame takes on an imagined phone, by the share of pixels, the c steps and the time; the screen shows whole refreshes
function sim(name,sec,ms,hz=60){const t0=now,end=now+sec*1000,f=[];while(now<end){const p=G.px()*G.px();if(G.idle(now)){now+=1000/hz;continue;}const m=Math.max(1000/hz,ms(p,G.st.c,(now-t0)/1000)*(.96+.08*Math.random()));now+=m;G.frame(now,3);if(end-now<8000)f.push(m);}
 log[name]=[currentQ(),G.steps||'-',G.px().toFixed(2)+'x','cap '+Math.round(G.st.cap),(1000/(f.reduce((a,b)=>a+b,0)/f.length)).toFixed(0)+' fps'].join(', ')+' | '+G.st.log.slice(-7).join('; ');}
const currentQ=()=>(JSON.parse(localStorage.getItem('tokyoStation.prefs')).perf||{}).q||'-',reset=(px)=>{G.reset();G.st.px0=px;G.st.log.length=0;G.apply();};
reset(2.2);sim('fast',30,()=>9);
reset(2.2);sim('gets hot after 20 s, for good',90,(p,c,t)=>(t<20?1:3.4)*(2+p*1.3));
reset(2.2);sim('hot, then cools',240,(p,c,t)=>(t>20&&t<80?3.4:1)*(2+p*1.3));
reset(1.8);sim('slow processor',90,(p,c)=>6+18*Math.pow(.84,c)+p);
reset(1.8);sim('nothing helps',50,()=>26);
reset(1.8);sim('battery saver 30',60,()=>10,30);
reset(1.8);sim('very slow',90,(p,c)=>(10+p*22)*Math.pow(.9,c));
sim('… cool again',160,()=>8);
return{log};
