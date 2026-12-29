// lattice legs and piers against tracks and platforms
const log={bad:[]};const P=S.PLATFORMS;for(const [x,z] of S.legs)for(const l in S.LINES){const [a,b]=S.lineSpan(l);if(z<a||z>b)continue;const y=S.lineY(l,z);if(y>10)continue;const d=Math.abs(S.lineXAt(l,z)-x);if(d<2.0)log.bad.push([l,z,+d.toFixed(2)]);}
for(const [x,z] of S.legs)P.forEach((p,i)=>{if(!p.up&&z>p.z0&&z<p.z1&&Math.abs(x-S.platX(p,z))<2.6*S.platTaper(p,z)+.3)log.bad.push(['P'+i,z]);});
log.n=S.legs.length;return{img:{},log};
