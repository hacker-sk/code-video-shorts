// Posable Indian characters. A.who(type,x,feetY,s,{pose,pose2,k,face,wear,color,color2,skin,turban,glasses,moustache,beard,flip})
const{INK,box,oval,dot,shape,svg,line,seg,ease,def}=lib;
const POSES={stand:[100,95,80,85,96,90,84,90],walk:[90,95,90,85,90,95,90,95],run:[118,35,62,145,100,100,80,80],point:[100,95,-12,-8,96,90,84,90],
 think:[100,95,50,-105,96,90,84,90],cheer:[-130,-108,-50,-72,105,95,75,85],shock:[160,-135,20,-45,112,95,68,85],sit:[75,20,105,160,15,90,30,90],
 namaste:[76,-55,104,-125,96,90,84,90],wave:[100,95,-25,-95,96,90,84,90],carry:[35,-15,145,195,96,90,84,90],read:[65,-5,115,185,96,90,84,90]};
const TYPES={man:{h:1,wear:'kurta',hair:'short',color:'#e8762c',color2:'#f4efe2'},woman:{h:.97,wear:'saree',hair:'bun',color:'#c0265a',color2:'#f4b93c',bindi:1},
 boy:{h:.74,wear:'shirt',hair:'tuft',color:'#2f7fd1',color2:'#3b3f5c'},girl:{h:.72,wear:'salwar',hair:'braids',color:'#1f9e89',color2:'#f4b93c',bindi:1},
 dada:{h:.95,wear:'dhoti',hair:'bald',color:'#f4efe2',color2:'#b4532a',moustache:1,grey:1},dadi:{h:.88,wear:'saree',hair:'bun',color:'#ede6d6',color2:'#8a3b6b',bindi:1,glasses:1,grey:1},
 king:{h:1.05,wear:'king',hair:'long',color:'#7b2d8b',color2:'#f2b62d',moustache:1},farmer:{h:.99,wear:'dhoti',hair:'short',color:'#d9d2c0',color2:'#c8462f',moustache:1,turban:'#e4572e'},
 doctor:{h:.99,wear:'coat',hair:'short',color:'#f8fafc',color2:'#38bdf8',steth:1},scientist:{h:.98,wear:'coat',hair:'bun',color:'#f8fafc',color2:'#7c3aed',glasses:1},
 soldier:{h:1.02,wear:'shirt',hair:'short',color:'#5c6b3a',color2:'#3f4a28',cap:'#3f4a28'},sadhu:{h:.96,wear:'dhoti',hair:'long',color:'#f08a24',color2:'#c2410c',beard:1,moustache:1,grey:1},
 student:{h:.8,wear:'school',hair:'short',color:'#e2e8f0',color2:'#2b3a67'},merchant:{h:.97,wear:'kurta',hair:'short',color:'#1f6f78',color2:'#f4efe2',moustache:1,turban:'#f2b62d'}};
const person=(type,o,t)=>{const c={...TYPES[type],...o},w=Math.sin(t*9),skin=c.skin||'#c4875a',hair=c.grey?'#cfcbc4':(c.hair_color||'#1d1310'),top=c.color,two=c.color2,wear=c.wear;
 const swing=n=>n==='walk'?[w*28,w*28,-w*28,-w*28,-w*24,-w*14,w*24,w*14]:n==='run'?[w*42,w*42,w*42,w*42,-w*30,w*8,-w*30,w*8]:n==='wave'?[0,0,0,Math.sin(t*11)*28,0,0,0,0]:[0,0,0,0,0,0,0,0];
 const P=n=>(POSES[n]||POSES.stand).map((v,i)=>v+swing(n)[i]),a=P(c.pose),b=c.pose2?P(c.pose2):a,k=ease(c.k||0),J=a.map((v,i)=>H.lerp(v,b[i],k)*PI/180);
 const sit=(c.k>.5?c.pose2:c.pose)==='sit',drop=sit?72:0;
 const joint=(px,py,g1,g2,l1,l2)=>{const mx=px+Math.cos(g1)*l1,my=py+Math.sin(g1)*l1;return[px,py,mx,my,mx+Math.cos(g2)*l2,my+Math.sin(g2)*l2]};
 const limb=(p,c1,c2,wd)=>{seg(p[0],p[1],p[2],p[3],INK,wd+12);seg(p[2],p[3],p[4],p[5],INK,wd+10);seg(p[0],p[1],p[2],p[3],c1,wd);seg(p[2],p[3],p[4],p[5],c2,wd-2)};
 x.scale(c.h,c.h);oval(0,2,96,17,'#0003',0);x.translate(0,drop+Math.sin(t*2.6)*3);
 const legs=[joint(-26,-172,J[4],J[5],86,82),joint(26,-172,J[6],J[7],86,82)],arms=[joint(-50,-282,J[0],J[1],72,66),joint(50,-282,J[2],J[3],72,66)];
 const legc=wear==='shirt'||wear==='school'||wear==='coat'?two:wear==='salwar'?two:wear==='king'?'#f4efe2':'#efe8d8';
 if(wear!=='saree')legs.forEach(l=>{limb(l,legc,legc,34);oval(l[4]+8,l[5]+4,27,13,wear==='shirt'?'#2b2530':'#8a4b2a',4)});
 const front=arms[0][4]>-34&&arms[0][5]<-150,left=()=>{limb(arms[0],top,skin,28);dot(arms[0][4],arms[0][5],17,skin,4)};
 if(!front)left();
 box(-17,-318,34,36,skin,8,4);
 if(wear==='saree'){const sw=Math.sin(t*(c.pose==='walk'?9:1.6))*(c.pose==='walk'?14:4),hem=sit?-75:-6;
   svg(`M-48 -196 C-60 -140 -92 ${hem-50} ${-88+sw} ${hem} Q0 ${hem+16} ${88+sw} ${hem} C92 ${hem-50} 60 -140 48 -196 Z`,top);
   line(`M${-84+sw} ${hem-15} Q0 ${hem} ${84+sw} ${hem-15}`,two,14);line(`M-6 -180 L${-18+sw} ${hem-6} M16 -180 L${20+sw} ${hem-6}`,'#0003',4);
   box(-48,-292,96,104,top,30);svg('M-50 -198 C-10 -230 18 -270 34 -294 L58 -276 C40 -234 8 -196 -26 -172 Z',two,4);
 }else{const long=wear==='coat'||wear==='kurta'||wear==='salwar'||wear==='king',end=long?-105:-164,f=long?70:52;
   svg(`M-50 -270 Q-52 -296 -20 -298 L20 -298 Q52 -296 50 -270 L${f} ${end} Q0 ${end+16} ${-f} ${end} Z`,top);
   if(long)line(`M0 -296 L0 -212`,two,7);
   if(wear==='shirt'||wear==='school'){shape([[-20,-298],[0,-272],[20,-298]],'#fff',4);[-250,-220,-190].forEach(y=>dot(0,y,4,INK,0))}
   if(wear==='school'){shape([[-8,-274],[8,-274],[13,-210],[0,-196],[-13,-210]],'#b3263a',3)}
   if(wear==='coat'){shape([[-22,-298],[0,-232],[22,-298]],two,4);line('M0 -232 L0 -108',INK,4);box(16,-196,28,30,'#e2e8f0',5,3)}
   if(c.steth){line('M-30 -292 Q-34 -226 0 -222 Q34 -226 30 -292','#334155',8);dot(0,-212,13,'#94a3b8',4)}
   if(wear==='dhoti'){line('M-18 -150 Q0 -108 22 -146 M-38 -162 Q-20 -112 -34 -70',two,9);if(type==='farmer'||c.gamcha){svg('M-42 -294 L-18 -298 L6 -200 L-20 -192 Z',two,4)}}
   if(wear==='salwar')line('M-46 -292 Q0 -238 46 -292',two,20);
   if(wear==='king'){box(-64,-176,128,22,two,8,4);line('M-34 -290 Q0 -214 34 -290',two,9);dot(0,-236,11,'#d7263d',3)}}
 if(front)left();
 limb(arms[1],top,skin,28);dot(arms[1][4],arms[1][5],17,skin,4);
 // head
 const bk=hair;if(c.hair==='bun')dot(48,-412,31,bk);
 if(c.hair==='braids')[-1,1].forEach(d=>{for(let i=0;i<4;i++)oval(d*(66+i*6),-350+i*30,17-i,21,bk,4);dot(d*90,-232,9,'#e8434f',3)});
 if(c.hair==='long')svg('M-70 -385 Q-95 -300 -58 -292 L58 -292 Q95 -300 70 -385 Z',bk);
 [-1,1].forEach(d=>{oval(d*66,-360,13,18,skin,4);if(c.bindi||c.wear==='king')dot(d*69,-343,6,'#f2b62d',2)});
 svg('M-66 -376 C-68 -450 68 -450 66 -376 C66 -325 38 -296 0 -294 C-38 -296 -66 -325 -66 -376 Z',skin);
 if(c.hair==='bald')[-1,1].forEach(d=>oval(d*61,-372,8,19,hair,0));
 else svg(c.hair==='tuft'?'M-68 -372 C-82 -440 -30 -462 -12 -444 Q6 -478 30 -446 C68 -450 80 -410 68 -372 Q50 -416 14 -412 Q-34 -400 -52 -410 Z'
   :c.hair==='short'?'M-68 -370 C-80 -448 -34 -456 4 -452 C56 -456 82 -424 68 -370 Q58 -414 34 -418 Q-20 -402 -50 -416 Q-66 -400 -68 -370 Z'
   :'M-68 -366 C-80 -458 80 -458 68 -366 Q58 -422 4 -430 Q-54 -422 -68 -366 Z',hair);
 if(c.hair==='bun'||c.hair==='braids')line('M1 -438 L2 -424',c.bindi&&type!=='girl'?'#d7263d':skin,5);
 if(c.turban){svg('M-72 -396 C-84 -470 -20 -488 8 -478 C60 -486 88 -440 72 -396 Q0 -426 -72 -396 Z',c.turban);line('M-62 -418 Q0 -462 60 -446 M-40 -448 Q10 -440 66 -414','#0004',6)}
 if(c.cap){svg('M-70 -398 Q-66 -468 4 -466 Q72 -464 70 -398 Z',c.cap);box(-78,-408,156,20,c.cap,8,4);dot(0,-434,11,'#f2b62d',3)}
 if(type==='king'){shape([[-56,-420],[-62,-490],[-28,-456],[0,-505],[28,-456],[62,-490],[56,-420]],'#f2b62d');dot(0,-446,10,'#d7263d',3)}
 const f=c.face||'happy',blink=(t*1.1+c.h*3)%3.2<.13,lift=f==='wow'?-7:0;
 [-27,27].forEach(e=>{const d=Math.sign(e);if(blink||f==='laugh')line(f==='laugh'?`M${e-13} -360 Q${e} -376 ${e+13} -360`:`M${e-13} -364 L${e+13} -364`,INK,6);
   else{oval(e,-364,14,f==='wow'?17:12,'#fff',3);dot(e+(f==='think'?5:2),f==='think'?-368:-363,7.5,'#24140d',0);dot(e+4,-366,2.5,'#fff',0)}
   line(`M${e-16} ${-387+lift+(f==='angry'?-d*7:f==='sad'?d*7:0)} Q${e} ${-396+lift} ${e+16} ${-387+lift+(f==='angry'?d*7:f==='sad'?-d*7:0)}`,c.grey?'#8d877f':'#1d1310',7)});
 line('M3 -356 Q12 -336 -2 -334','#8a5232',5);
 if(c.beard)svg('M-56 -344 Q-60 -268 0 -262 Q60 -268 56 -344 Q30 -312 0 -316 Q-30 -312 -56 -344 Z',hair,4);
 if(f==='wow')oval(0,-312,13,16,'#4a1712',4);else if(f==='laugh'){svg('M-27 -322 Q0 -282 27 -322 Z','#4a1712',4);line('M-18 -318 L18 -318','#fff',5)}
 else line(f==='sad'||f==='angry'?'M-20 -308 Q0 -326 20 -308':f==='think'?'M-12 -314 L18 -318':'M-24 -320 Q0 -298 24 -320','#6e2a1c',7);
 if(c.moustache)svg('M0 -328 C-16 -340 -36 -332 -46 -314 C-24 -320 -12 -316 0 -320 C12 -316 24 -320 46 -314 C36 -332 16 -340 0 -328 Z',c.grey?'#e4e0d8':hair,3);
 if(c.bindi)dot(0,-399,6,'#c1121f',0);
 if(c.glasses){[-27,27].forEach(e=>dot(e,-364,21,null,5));line('M-6 -366 Q0 -372 6 -366',INK,4)}
 if(c.veil)svg('M-66 -300 C-104 -470 104 -470 66 -300 C84 -420 40 -434 0 -436 C-40 -434 -84 -420 -66 -300 Z',two,4);
};
const NOTES={man:'adult man in kurta',woman:'woman in saree with bindi',boy:'boy in shirt',girl:'girl with braids, salwar',dada:'grandfather in dhoti, grey moustache',
 dadi:'grandmother in saree, glasses',king:'king with crown (history)',farmer:'farmer with pagdi and dhoti',
 doctor:'doctor in white coat',scientist:'scientist in lab coat, glasses',soldier:'soldier in uniform and cap',sadhu:'sadhu in saffron, long beard',student:'school student',merchant:'merchant in kurta and pagdi'};
for(const n in TYPES)def('who',n,NOTES[n],(o,t)=>person(n,o,t));
