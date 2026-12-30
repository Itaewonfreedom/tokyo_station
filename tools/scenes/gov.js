// the frame-rate governor on imagined phones: which steps it takes, and the frame rate it ends at
while(document.getElementById("overlay").classList.contains("loading"))await new Promise(r=>setTimeout(r,200));window.__gov=true;const G=S.gov,log={};let now=1e6;
// cost model: milliseconds a frame takes on an imagined phone, by what is switched off; the screen shows whole refreshes
function sim(name,sec,ms,hz=60){let n=0,t0=now;const f=[];const end=now+sec*1000;while(now<end){const g=G.st.g,c=G.st.c,q=S.quality?S.quality():'';let m=ms(g,c);if(G.idle(now)){now+=1000/hz;continue;}m=Math.max(1000/hz,m);now+=m;G.frame(now,m*.4);if(end-now<5000)f.push(m);}
 log[name]={steps:G.steps,cap:Math.round(G.st.cap),q:S.gov.px?+G.px().toFixed(2):0,endFps:+(1000/(f.reduce((a,b)=>a+b,0)/f.length)).toFixed(0)};}
const reset=()=>{G.reset();G.apply();};
reset();sim('fast phone',30,()=>10);
reset();sim('gpu slow 38fps',60,(g,c)=>26*Math.pow(.8,g)*Math.pow(.95,c));
reset();sim('cpu slow 40fps',60,(g,c)=>25*Math.pow(.97,g)*Math.pow(.84,c));
log.l1=G.st.log.slice(-8);
sim('then recovers',90,()=>9);
reset();sim('screen capped at 30 (battery saver)',60,()=>10,30);
reset();sim('very slow 15fps',90,(g,c)=>66*Math.pow(.8,g)*Math.pow(.92,c)*(S.sun&&S.sun.castShadow?1:.6));
log.l2=G.st.log.slice(-10);log.prefs=JSON.parse(localStorage.getItem('tokyoStation.prefs'));
return{log,img:{end:shot()}};
