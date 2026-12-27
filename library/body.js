// Baby, neuron and growing brain wiring: subjects that parenting and science reels kept drawing badly by hand.
const{INK,box,oval,dot,shape,svg,line,seg,halo,ease,def}=lib;

def('who','baby','sitting baby in a diaper, waves its arms',(o,t)=>{
 const skin=o.skin||'#d99a6c',hair='#1d1310',f=o.face||'happy',w=Math.sin(t*3)*14;
 oval(0,4,140,18,'#0003',0);x.translate(0,Math.sin(t*2.4)*3);
 [-1,1].forEach(d=>{oval(d*88,-36,66,34,skin,6,d*.22);dot(d*146,-24,27,skin,6)});
 oval(0,-108,84,94,skin,6);svg('M-84 -84 Q0 -46 84 -84 Q76 -14 0 -10 Q-76 -14 -84 -84 Z',o.color||'#f4f8ff',6);dot(-52,-66,7,'#38bdf8',3);dot(52,-66,7,'#38bdf8',3);
 [-1,1].forEach(d=>{const hy=-112+d*w;line(`M${d*68} -150 Q${d*124} -138 ${d*128} ${hy-8}`,INK,44);line(`M${d*68} -150 Q${d*124} -138 ${d*128} ${hy-8}`,skin,32);dot(d*130,hy-18,24,skin,6)});
 [-1,1].forEach(d=>oval(d*112,-278,20,28,skin,6));dot(0,-284,112,skin,6);
 line('M-12 -396 q-6 -34 26 -30 q22 8 0 24',hair,13);line('M-44 -386 q8 -22 30 -24',hair,10);
 [-42,42].forEach(e=>{if(f==='laugh'||t%3.1<.12)line(`M${e-17} -280 Q${e} -298 ${e+17} -280`,INK,7);else{oval(e,-284,21,f==='wow'?26:22,'#fff',5);dot(e,-281,13,'#24140d',0);dot(e+5,-287,4.5,'#fff',0)}
  line(`M${e-18} -322 Q${e} ${f==='wow'?-338:-330} ${e+18} -322`,'#5a351f',6)});
 [-72,72].forEach(a=>oval(a,-244,22,13,'#f4756b77',0));dot(0,-254,9,'#b9764f',0);
 if(f==='wow')oval(0,-214,15,19,'#4a1712',5);else if(f==='sad')line('M-24 -208 Q0 -230 24 -208','#6e2a1c',8);else svg('M-32 -228 Q0 -186 32 -228 Z','#4a1712',5);
});

def('thing','neuron','nerve cell that grows branches; signals run down its tail (centre); {k:0..1,color}',(o,t)=>{
 const c=o.color||'#a855f7',k=o.k==null?1:ease(o.k),g=.35+.65*k;
 const path=(d,w)=>{line(d,INK,w+10);line(d,c,w)};
 [[-2.9,150],[-2.25,170],[-1.55,140],[-.85,150],[2.2,160],[2.9,135]].forEach(([a,l],i)=>{const ex=Math.cos(a)*l*g,ey=Math.sin(a)*l*g,mx=ex*.55+Math.sin(t*1.6+i)*9,my=ey*.55+Math.cos(t*1.4+i)*9;
  path(`M0 0 Q${mx} ${my} ${ex} ${ey}`,16);[-.5,.5].forEach(s=>{const bx=ex+Math.cos(a+s)*52*k,by=ey+Math.sin(a+s)*52*k;path(`M${ex} ${ey} L${bx} ${by}`,8);dot(bx,by,11*k+2,c,4)})});
 const tx=300*g,ty=110*g,tail=`M0 0 C${tx*.3} ${ty*.9} ${tx*.65} ${ty*.2} ${tx} ${ty}`;path(tail,22);
 [-52,0,52].forEach(d=>path(`M${tx} ${ty} L${tx+54*k} ${ty+d*k}`,8));
 for(let i=0;i<3;i++){const u=(t*.55+i/3)%1,v=1-u,px=3*v*v*u*tx*.3+3*v*u*u*tx*.65+u*u*u*tx,py=3*v*v*u*ty*.9+3*v*u*u*ty*.2+u*u*u*ty;halo(px,py,34,'#fde047cc');dot(px,py,10,'#fff7a8',0)}
 dot(0,0,66,c,8);dot(-4,-4,30,'#f5d0fe',5);dot(-14,-14,8,'#fff',0);
});

def('fx','wiring','network of brain connections that grows with k; weak ones fade with prune; {x,y,radius,k,prune,color}',(o,t)=>{
 const cx=Number.isFinite(o.x)?o.x:540,cy=Number.isFinite(o.y)?o.y:800,r=o.radius||260,k=o.k==null?1:H.clamp(o.k),p=H.clamp(o.prune||0),c=o.color||'#facc15';
 const N=[[0,0]];for(let i=0;i<6;i++){const a=i*PI/3+.3;N.push([Math.cos(a)*r*.5,Math.sin(a)*r*.5])}
 for(let i=0;i<9;i++){const a=i*PI*2/9;N.push([Math.cos(a)*r,Math.sin(a)*r])}
 const E=[];for(let i=1;i<7;i++){E.push([0,i,1],[i,i%6+1,0])}for(let i=0;i<9;i++){const n=1+Math.floor(i*6/9);E.push([n,7+i,i%2],[7+i,7+(i+1)%9,0])}
 x.lineCap='round';
 E.forEach(([a,b,strong],i)=>{const u=H.clamp(k*E.length*1.15-i);if(!u)return;const al=strong?1:1-p;if(al<.03)return;
  const ax=cx+N[a][0],ay=cy+N[a][1],bx=H.lerp(ax,cx+N[b][0],u),by=H.lerp(ay,cy+N[b][1],u);x.save();x.globalAlpha*=al;
  seg(ax,ay,bx,by,INK,strong?14+10*p:11);seg(ax,ay,bx,by,strong?c:'#cbd5e1',strong?8+9*p:5);x.restore()});
 N.forEach(([a,b],i)=>{if(k*N.length*1.2<i)return;dot(cx+a,cy+b,(i?15:24)*(1+.12*Math.sin(t*4+i)),c,5)});
 for(let i=1;i<7;i++){const u=(t*.8+i/6)%1;if(k>i/7){const px=cx+N[i][0]*u,py=cy+N[i][1]*u;halo(px,py,30,'#ffffffcc');dot(px,py,8,'#fff',0)}}
});

def('thing','rocky_planet','planet without rings: Mars, Venus, Mercury (centre); {color}',(o,t)=>{
 dot(0,0,110,o.color||'#d9623b',8);x.save();x.beginPath();x.arc(0,0,105,0,2*PI);x.clip();
 [[-40,-35,30],[38,20,22],[-10,52,16],[55,-45,14],[-78,30,12]].forEach(([a,b,r])=>{dot((a+t*14+110)%220-110,b,r,'#00000033',0)});
 oval(62,44,108,128,'#00000026',0);x.restore();
});
