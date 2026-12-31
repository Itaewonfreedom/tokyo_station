// picture times as an iPhone hands them out: how much simulated time passes per picture, against real time?
while(document.getElementById("overlay").classList.contains("loading"))await new Promise(r=>setTimeout(r,200));
const log={};document.dispatchEvent(new Event("visibilitychange"));window.__noRaf=true;S.run(3,20);let now=performance.now()+5000;const tick=ms=>{now+=ms;const a=S.now;S.animate(now);return S.now-a;};
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const C={'60':()=>16.67,'60 whole ms':i=>[17,16,17][i%3],'30':()=>33.33,'40':i=>[16.67,33.33][i%2],'35':i=>[33.33,33.33,16.67][i%3],'35 uneven':()=>rnd()<.7?33.33:rnd()<.8?16.67:50,'120 Hz':()=>8.33};
for(const k in C){for(let i=0;i<8;i++)tick(C[k](i));const R=[];let sim=0,real=0,held=0;for(let i=0;i<24;i++){const ms=C[k](i);held+=ms;const d=tick(ms);sim+=d*1000;real+=ms;if(d){R.push(+(d*1000/held).toFixed(2));held=0;}}
 log[k]={speed:+(sim/real).toFixed(3),per:R.slice(0,10).join(' ')};}
return{log};
