// More animals. A.animal(name,x,y,s,{color,flip,move,fly}); (x,y) = feet (flying and swimming ones: centre). About 300px at s=1.
const{INK,box,oval,dot,shape,svg,line,seg,def}=lib;
const N=(n,note,fn)=>def('animal',n,note,fn);
const eye=(a,b,r=8)=>{dot(a,b,r,'#1d1310',0);dot(a+r*.3,b-r*.35,r*.3,'#fff',0)};
const shadow=w=>oval(0,4,w,14,'#0003',0);
const limb=(a,b,c,d,col,w)=>{seg(a,b,c,d,INK,w+9);seg(a,b,c,d,col,w)};
// four-legged animal. w,h body half sizes; leg length; neck rise; r head
const beast=q=>(o,t)=>{const c=o.color||q.c,{w,h,r}=q,y=-q.leg-h*.6,step=o.move?Math.sin(t*9)*20:0,hx=w*.82+q.neck*.35,hy=y-h*.45-q.neck;
 shadow(w+25);line(`M${-w+10} ${y-12} q-48 ${8+Math.sin(t*3)*12} -44 ${q.tail||70}`,q.tc||c,q.tw||16);
 [-.72,-.34,.34,.72].forEach((f,i)=>{const d=i%2?step:-step;limb(f*w,y+h*.2,f*w+d,-12,c,q.lw||28);box(f*w+d-(q.lw||28)/2-2,-16,(q.lw||28)+4,16,q.hoof||'#3a2a22',6,3)});
 if(q.neck>25)limb(w*.55,y-h*.15,hx,hy,c,q.nw||48);
 oval(0,y,w,h,c);
 if(q.hump)svg(`M-60 ${y-h+14} Q0 ${y-h-95} 60 ${y-h+14} Z`,c);
 if(q.belly)oval(0,y+h*.45,w*.66,h*.36,q.belly,0);
 if(q.stripes)for(let i=-2;i<3;i++)svg(`M${i*w*.3-10} ${y-h*.9} L${i*w*.3+16} ${y-h*.88} L${i*w*.3} ${y+h*.2} Z`,q.stripes,0);
 if(q.spots)for(let i=0;i<14;i++)dot((H.R(i+2)-.5)*w*1.6,y+(H.R(i+31)-.5)*h*1.3,7+H.R(i)*7,q.spots,0);
 if(q.mane)dot(hx,hy,r*1.55,q.mane);
 const ear=q.ear||'point';[-1,1].forEach(d=>{const ex=hx+d*r*.62,ey=hy-r*.62;if(ear==='point')shape([[ex-15,ey+8],[ex+d*8,ey-34],[ex+17,ey+8]],c);else if(ear==='round')dot(ex,ey-6,19,c);else oval(ex+d*10,ey-30,13,42,c,5,d*.3)});
 if(q.horns==='antler')[-1,1].forEach(d=>line(`M${hx+d*20} ${hy-r} q${d*10} -50 ${d*44} -70 M${hx+d*30} ${hy-r-38} q${d*-12} -18 ${d*-6} -40 M${hx+d*48} ${hy-r-58} l${d*30} -2`,'#7a5133',11));
 if(q.horns==='curve')[-1,1].forEach(d=>line(`M${hx+d*24} ${hy-r*.8} q${d*80} 0 ${d*66} -62`,q.hc||'#d9d2c0',17));
 oval(hx,hy,r,r*.92,q.face||c);oval(hx+r*.62,hy+r*.32,r*.6,r*.42,q.mz||c);oval(hx+r*.98,hy+r*.2,10,8,INK,0);line(`M${hx+r*.45} ${hy+r*.55} q${r*.25} 9 ${r*.55} -3`,INK,4);
 eye(hx-r*.15,hy-r*.18);eye(hx+r*.42,hy-r*.2);};
const B={leopard:['spotted leopard',{c:'#e3a94b',w:145,h:60,leg:80,neck:28,r:48,ear:'round',spots:'#4a2f16',mz:'#fff1d6',tail:-60}],
 wolf:['grey wolf (predator)',{c:'#8b8f9a',w:125,h:58,leg:95,neck:40,r:48,mz:'#e8e8e8',tw:34,belly:'#d5d7dd'}],
 jackal:['jackal (small predator)',{c:'#c08a4e',w:100,h:48,leg:80,neck:36,r:42,mz:'#f2e2c4',tw:32}],
 deer:['deer with antlers',{c:'#b9763c',w:105,h:54,leg:120,neck:80,r:40,horns:'antler',mz:'#f2e2c4',lw:20,belly:'#f2e2c4',tail:20}],
 buffalo:['water buffalo',{c:'#4a4550',w:160,h:88,leg:80,neck:10,r:62,horns:'curve',mz:'#8a8390',ear:'long'}],
 donkey:['donkey',{c:'#9a94a0',w:120,h:62,leg:95,neck:55,r:46,ear:'long',mz:'#e8e2e6',tc:'#4a4550'}],
 zebra:['zebra',{c:'#f4f4f0',w:135,h:68,leg:110,neck:75,nw:54,r:44,stripes:INK,mz:'#3a3540',tc:INK}],
 giraffe:['giraffe with long neck',{c:'#f0b648',w:105,h:62,leg:120,neck:165,nw:42,r:38,spots:'#8a4b22',mz:'#f7dfae'}],
 bear:['bear',{c:'#6b452f',w:135,h:95,leg:65,neck:15,r:62,ear:'round',mz:'#c9a27c',lw:48,tw:30,tail:10}],
 sheep:['woolly sheep',{c:'#f2efe8',w:110,h:74,leg:70,neck:18,r:40,face:'#4a4048',mz:'#4a4048',ear:'round',lw:20,tail:20,tw:30}],
 pig:['pig',{c:'#f2a9b4',w:125,h:78,leg:50,neck:5,r:52,mz:'#e88a9a',lw:30,tail:-30,tw:9}]};
for(const n in B)N(n,B[n][0],beast(B[n][1]));
// birds; {fly:true} flaps the wings
const bird=q=>(o,t)=>{const c=o.color||q.c,r=q.r,y=-q.leg-r*.65,f=Math.sin(t*10)*r*1.1,d=q.neck,hx=r*.8+d*.25,hy=y-r*.6-d;
 if(!o.fly){shadow(r);[-1,1].forEach(s=>{const a=s*r*.25;line(`M${a} ${y+r*.4} L${a} -4 l18 2`,q.lc||'#c98b2e',q.lw||8)})}
 else svg(`M${-r*.3} ${y} Q${-r*1.4} ${y-f} ${-r*1.9} ${y-f*.6} Q${-r} ${y+r*.3} ${r*.2} ${y+r*.2} Z`,q.wing||c);
 shape([[-r*.7,y-r*.2],[-r*1.65,y-r*(q.up||.3)],[-r*.7,y+r*.35]],q.tail||c);oval(0,y,r,r*.68,c);
 if(d>20){line(`M${r*.6} ${y} C${r*1.5} ${y-d*.3} ${r*.2} ${y-d*.6} ${hx} ${hy}`,INK,r*.32+9);line(`M${r*.6} ${y} C${r*1.5} ${y-d*.3} ${r*.2} ${y-d*.6} ${hx} ${hy}`,c,r*.32)}
 if(q.comb)[0,1,2].forEach(i=>dot(hx-14+i*14,hy-q.h-4,10,'#d7263d',3));
 dot(hx,hy,q.h,c);shape([[hx+q.h*.8,hy-q.h*.3],[hx+q.h*.8+q.bl,hy+q.h*(q.hook?.7:.15)],[hx+q.h*.7,hy+q.h*.45]],q.beak||'#f2a520',4);eye(hx+q.h*.25,hy-q.h*.2,Math.max(5,q.h*.2));
 if(o.fly)svg(`M${r*.2} ${y-r*.1} Q${-r*.6} ${y-f*1.3} ${-r*1.4} ${y-f} Q${-r*.5} ${y+r*.4} ${r*.3} ${y+r*.2} Z`,q.wing||c);else oval(-r*.15,y,r*.58,r*.34,q.wing||c,5,-.2);};
const F={swan:['white swan',{c:'#f7f7f2',r:92,leg:0,neck:90,h:32,bl:40,lc:'#3a3540'}],
 duck:['duck',{c:'#f4f1e8',r:76,leg:30,neck:25,h:40,bl:44,wing:'#d9d4c4'}],
 hen:['hen',{c:'#c0682f',r:74,leg:45,neck:25,h:36,bl:30,comb:1,up:.9,tail:'#8a3f1c'}],
 rooster:['rooster with bright tail',{c:'#d8572a',r:72,leg:65,neck:45,h:34,bl:30,comb:1,up:1.3,tail:'#1f6f5a'}],
 sparrow:['small sparrow',{c:'#a9744a',r:52,leg:30,neck:6,h:34,bl:22,wing:'#6b4226',beak:'#6b4a2a'}]};
for(const n in F)N(n,F[n][0],bird(F[n][1]));
N('penguin','penguin',(o,t)=>{shadow(70);x.rotate(Math.sin(t*5)*.05);svg('M0 -290 C-90 -285 -70 -200 -85 -120 C-100 -20 -50 -8 0 -8 C50 -8 100 -20 85 -120 C70 -200 90 -285 0 -290 Z',o.color||'#26303f');oval(0,-105,55,90,'#f4f8ff',0);[-1,1].forEach(d=>{oval(d*88,-140,17,62,'#26303f',5,-d*.35);oval(d*34,-6,30,12,'#f2a520')});[-24,24].forEach(a=>{dot(a,-228,17,'#fff',0);eye(a,-228,9)});shape([[-18,-205],[18,-205],[0,-178]],'#f2a520')});
const swim=t=>Math.sin(t*6)*22;
N('whale','blue whale with water spout (centre)',(o,t)=>{const c=o.color||'#3f6fa8',w=swim(t);shape([[-180,0],[-265,-75+w],[-225,w*.3],[-270,50+w]],c);svg('M-200 0 C-90 -130 180 -140 210 -10 C230 90 40 110 -60 70 Q-140 40 -200 0 Z',c);svg('M-40 72 C70 100 200 70 208 20 Q100 45 -40 72 Z','#cfe4f4',0);for(let i=0;i<14;i++){const k=(t*.8+i/14)%1;dot(100+Math.sin(i*2.4)*60*k,-110-Math.sin(k*3.14)*110,8*(1-k)+3,'#dbefff',0)}eye(140,-20,12);line('M205 20 Q160 45 110 35',INK,6)});
N('dolphin','leaping dolphin (centre)',(o,t)=>{const c=o.color||'#6aa6cc';x.rotate(Math.sin(t*3)*.18);shape([[-130,20],[-200,-20],[-175,30],[-195,80]],c);shape([[-20,-55],[-45,-125],[35,-55]],c);svg('M-150 30 Q-40 -100 90 -55 Q120 -40 135 -15 L200 0 Q200 18 130 20 Q40 70 -150 30 Z',c);svg('M-90 32 Q30 55 128 18 Q40 75 -90 32 Z','#e8f4fa',0);shape([[20,30],[5,90],[60,32]],c);eye(105,-18,9)});
N('octopus','octopus with waving arms (centre)',(o,t)=>{const c=o.color||'#d9577a';for(let i=0;i<8;i++){const a=-105+i*30,w=Math.sin(t*4+i)*26,d=`M${a*.5} 20 Q${a*.9+w} 90 ${a*1.5-w*.4} ${150+(i%2)*25}`;line(d,INK,34);line(d,c,24)}oval(0,-45,95,100,c);[-32,32].forEach(a=>{dot(a,-25,23,'#fff');eye(a+3,-22,11)});line('M-22 18 q22 18 44 0',INK,6)});
N('jellyfish','glowing jellyfish (centre)',(o,t)=>{const c=o.color||'#c48bff',s=1+Math.sin(t*3)*.08;for(let i=0;i<6;i++){const a=-70+i*28;line(`M${a} 0 q${Math.sin(t*3+i)*34} 70 0 130 t${Math.cos(t*2+i)*18} 80`,c,9)}x.scale(s,1/s);svg('M-105 10 C-105 -150 105 -150 105 10 Q70 -15 35 10 Q0 -15 -35 10 Q-70 -15 -105 10 Z',c+'cc');eye(-28,-48,9);eye(28,-48,9)});
N('crab','crab snapping claws',(o,t)=>{const c=o.color||'#e2533f',s=Math.abs(Math.sin(t*5))*16;shadow(130);[-1,1].forEach(d=>{for(let i=0;i<3;i++)line(`M${d*60} ${-60+i*14} q${d*55} -10 ${d*(70+i*6)} ${48-i*8}`,c,13);line(`M${d*70} -90 q${d*60} -20 ${d*55} -70`,c,18);svg(`M${d*125} -155 q${d*-45} -55 ${d*8} -82 l${d*4} 45 l${d*(18+s)} -35 q${d*32} 55 ${d*-30} 72 Z`,c)});oval(0,-70,105,62,c);[-26,26].forEach(a=>{seg(a,-125,a,-155,c,10);dot(a,-162,17,'#fff');eye(a,-162,8)});line('M-28 -58 q28 18 56 0',INK,6)});
N('ant','ant walking',(o,t)=>{const c=o.color||'#6b2f24',s=Math.sin(t*10)*14;shadow(130);[-1,1].forEach(d=>[-50,0,50].forEach((a,i)=>line(`M${a*.5} -80 q${a*.6} ${-30} ${a*1.5+d*24+(i%2?s:-s)} 78`,INK,9)));oval(-95,-90,68,52,c);oval(0,-84,42,34,c);dot(78,-112,48,c);eye(96,-122,10);line('M80 -155 q8 -55 55 -60 M62 -153 q-10 -52 22 -78',INK,7)});
N('spider','spider on a thread (centre)',(o,t)=>{const c=o.color||'#3a2f45',y=Math.sin(t*2)*30;line(`M0 -400 L0 ${y}`,'#ffffffaa',4);[-1,1].forEach(d=>{for(let i=0;i<4;i++)line(`M${d*30} ${y+i*14-10} q${d*(70+i*8)} ${-70+i*34} ${d*(112-i*6)} ${-10+i*40+Math.sin(t*6+i)*8}`,c,11)});oval(0,y+40,58,66,c);dot(0,y-25,42,c);[-15,15].forEach(a=>{dot(a,y-32,13,'#fff',0);eye(a,y-30,7)});dot(0,y+40,16,'#d7263d',0)});
N('scorpion','scorpion with raised sting',(o,t)=>{const c=o.color||'#b9702c',w=Math.sin(t*3)*14;shadow(160);[-60,-15,30,75].forEach(a=>line(`M${a} -50 l-16 -18 l-18 66`,c,13));line(`M-80 -55 C-190 -60 -200 -220 ${-90+w} -230`,c,30);shape([[-92+w,-245],[-40+w,-205],[-98+w,-210]],INK);oval(5,-55,98,38,c);[-1,1].forEach(d=>{line(`M90 ${-55+d*12} q50 ${d*40} 80 ${d*14-20}`,c,18);svg(`M160 ${-75+d*26} q60 -36 80 2 l-42 4 l30 22 q-52 30 -68 -28 Z`,c)});eye(78,-72,8)});
N('lizard','lizard',(o,t)=>{const c=o.color||'#7bb03f',w=Math.sin(t*4)*20;shadow(150);line(`M-60 -45 C-140 -40 -150 ${-10+w} -235 ${-40+w}`,c,26);[[-50,-45],[60,45]].forEach(([a,d])=>line(`M${a} -48 l${d*.5} 24 l24 22 M${a+14} -48 l${-d*.3} 30 l-20 16`,c,15));oval(10,-52,100,34,c);oval(135,-70,52,34,c);dot(148,-86,17,'#f2e25a');eye(150,-86,8);if(Math.sin(t*5)>.3)line('M182 -66 l30 4 l12 -10 M212 -62 l10 10','#e8434f',5)});
