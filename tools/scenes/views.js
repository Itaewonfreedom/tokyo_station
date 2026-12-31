// eight fixed views, to lay the pictures of two versions side by side
const img={};S.run(4,20);S.setTod(0);const P=S.PLATFORMS[2],P7=S.PLATFORMS[7],y=10.12;
const V={yard:[[-18,17,300],[-12,8.5,262],50],air:[[-260,150,160],[0,10,0],45],deck:[[S.platX(P,20)+.4,y+3.4,20],[S.platX(P,45),y,45],50],low:[[S.platX(P7,-40)+1,y+1.6,-40],[S.platX(P7,0),y+1,0],55],brick:[[-140,12,30],[-74,12,0],50],track:[[14,11,-190],[8,10,-120],45],tele:[[-10,16,560],[0,10,300],14],east:[[190,30,60],[90,10,0],50]};
for(const k in V){settle(...V[k]);S.updateSunShadow();S.renderer.shadowMap.needsUpdate=true;img[k]=shot(.9);}return{img};
