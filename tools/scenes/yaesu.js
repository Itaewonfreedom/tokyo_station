// ten minutes of the Yaesu rank: do taxis and buses overlap, stop for good, keep circling?
const img={},log={hit:{},laps:0,stuck:0,ex:[]};S.setTod(0);S.rig.manual=true;S.camera.position.set(140,60,80);const c=S.traffic.cars.filter(v=>v.mode==='pool');log.n=c.length;
const box=v=>({x:v.px,z:v.pz,s:Math.sin(v.yaw),c:Math.cos(v.yaw),l:v.K.L/2,w:(v.K.W||(v.kind==='bus'?2.5:1.75))/2});
const sep=(a,b)=>{for(const [ux,uz] of [[a.s,a.c],[a.c,-a.s],[b.s,b.c],[b.c,-b.s]]){const d=Math.abs((a.x-b.x)*ux+(a.z-b.z)*uz),e=q=>q.l*Math.abs(q.s*ux+q.c*uz)+q.w*Math.abs(q.c*ux-q.s*uz);if(d>e(a)+e(b))return true;}return false;};
const still=new Map();let maxStill=0;log.K=Object.keys(c[0].K);
for(let k=0;k<7000;k++){S.traffic.update(.1);if(k%5)continue;for(let i=0;i<c.length;i++){const a=box(c[i]);if(c[i].leaving&&c[i].v<.05){const t=(still.get(c[i])||0)+.5;still.set(c[i],t);maxStill=Math.max(maxStill,t);}else still.delete(c[i]);
for(let j=i+1;j<c.length;j++)if(!sep(a,box(c[j]))){const K=c[i].kind+'+'+c[j].kind;log.hit[K]=(log.hit[K]||0)+1;if(log.ex.length<5)log.ex.push([k,K,c[i].px|0,c[i].pz|0,c[j].px|0,c[j].pz|0,c[i].leaving,c[j].leaving]);}}
c.forEach(v=>{if(v.was&&!v.leaving)log.laps++;v.was=v.leaving;});}
log.maxStill=maxStill;
return{img,log};
