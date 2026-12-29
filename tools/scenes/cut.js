// after a cut to the far end of the line: is the first frame complete?
const img={},log={d:[]};S.setTod(0);S.run(26,15);S.rig.manual=true;
const px=()=>{const c=S.renderer.domElement,k=document.createElement('canvas');k.width=160;k.height=90;const g=k.getContext('2d');S.present(0);g.drawImage(c,0,0,160,90);return g.getImageData(0,0,160,90).data;};
for(const [c,t,f] of [[[0,12,640],[0,9,560],55],[[20,12,-700],[10,9,-600],55],[[-20,11,20],[-24,11,-60],50]]){cam(c,t,f);S.run(.034,30);cam(c,t,f);S.updateSunShadow();const a=px();const w=[];for(let i=0;i<20;i++){S.run(.001,1000);cam(c,t,f);}const b=px();let s=0,m=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);s+=d;if(d>40)m++;}log.d.push([+(s/a.length).toFixed(2),m]);}
return{img,log};
