// Many distinct Indian characters, built on people.js (looks plus accessories). A.who(name,x,feetY,s,{pose,face,...})
const{INK,box,oval,dot,shape,svg,line,seg,def}=lib;
const SKIN=['#c4875a','#a86b45','#d9a074','#8d5a3b','#b87a50'];
const TALL={man:1,woman:.97,boy:.74,girl:.72,dada:.95,dadi:.88,student:.8};
// accessories, in the coordinates of people.js: head centre (0,-362), shoulders -295, feet 0
const ADD={
 topi:c=>{svg('M-64 -408 L-44 -458 Q0 -440 44 -458 L64 -408 Q0 -426 -64 -408 Z',c||'#f8f6ee',4)},
 cap:c=>{svg('M-68 -400 Q-60 -466 4 -464 Q68 -462 68 -400 Z',c,4);box(-20,-410,112,18,c,9,4)},
 peak:c=>{svg('M-72 -402 Q-70 -470 0 -470 Q70 -470 72 -402 Z',c,4);box(-80,-412,160,22,'#1f2430',8,4);dot(0,-442,12,'#f2b62d',3)},
 helmet:c=>{svg('M-82 -386 Q-84 -486 0 -486 Q84 -486 82 -386 Z',c,5);box(-92,-398,184,18,c,9,4);line('M0 -484 L0 -400','#0003',10)},
 chef:()=>{[-34,0,34].forEach(d=>dot(d,-492,32,'#fff',4));box(-52,-478,104,62,'#fff',8,4)},
 hat:c=>{box(-52,-480,104,70,c,16,4);box(-100,-418,200,18,c,9,4);box(-52,-436,104,14,'#c0392b',0,0)},
 phones:c=>{line('M-72 -366 Q-80 -470 0 -468 Q80 -470 72 -366',c,12);[-72,72].forEach(d=>box(d-14,-386,28,48,c,12,4))},
 shades:()=>{[-27,27].forEach(e=>box(e-22,-378,44,28,'#111827',9,3));line('M-5 -368 L5 -368',INK,5)},
 tilak:()=>{line('M0 -418 L0 -392','#c1121f',9)},
 mask:()=>{box(-38,-340,76,50,'#9fd8e8',14,4);line('M-38 -328 L-66 -362 M38 -328 L66 -362','#94a3b8',4)},
 curls:c=>{for(let i=0;i<9;i++){const a=PI+i*PI/8;dot(Math.cos(a)*60,-392+Math.sin(a)*52,23,c||'#1d1310',3)}},
 ribbons:()=>{[-86,86].forEach(d=>{shape([[d,-300],[d-20,-316],[d-20,-284]],'#e8434f',3);shape([[d,-300],[d+20,-316],[d+20,-284]],'#e8434f',3)})},
 mala:c=>{for(let i=0;i<=12;i++){const a=i/12*PI;dot(-48*Math.cos(a),-286+Math.sin(a)*112,11,i%2?c||'#ff9f1c':'#fff3b0',2)}},
 jewels:()=>{line('M-30 -294 Q0 -250 30 -294','#f2b62d',9);dot(0,-258,9,'#c1121f',2);[-66,66].forEach(d=>dot(d,-336,9,'#f2b62d',2));line('M0 -436 L0 -404','#f2b62d',5);dot(0,-400,9,'#f2b62d',2)},
 sehra:()=>{box(-72,-432,144,20,'#f2b62d',8,4);dot(0,-458,20,'#c1121f',4);for(let i=-3;i<=3;i++)if(Math.abs(i)>1)line(`M${i*24} -412 L${i*24} -338`,'#f2b62d',5)},
 tie:c=>{shape([[-22,-298],[0,-270],[22,-298]],'#fff',4);shape([[-9,-272],[9,-272],[15,-196],[0,-178],[-15,-196]],c||'#b3263a',3)},
 apron:c=>{box(-44,-236,88,132,c||'#f4efe2',10,4);line('M-34 -236 L-20 -294 M34 -236 L20 -294',INK,5);box(-22,-176,44,30,'#0002',6,0)},
 vest:c=>{[-1,1].forEach(d=>shape([[d*12,-296],[d*52,-288],[d*54,-164],[d*14,-164]],c,4));line('M-52 -206 L-14 -206 M14 -206 L52 -206','#fff',10)},
 dupatta:c=>{line('M-48 -290 Q-6 -200 -58 -96',c,26);line('M48 -290 Q6 -250 -44 -292',c,22)},
 badge:()=>{dot(24,-250,12,'#f2b62d',3);box(-52,-170,104,16,'#3b2a1a',4,3);box(-10,-172,20,20,'#f2b62d',3,3)},
 mic:()=>{seg(70,-200,96,-262,INK,18);dot(100,-274,20,'#64748b',5)},
 cane:()=>{line('M96 0 L96 -190 Q98 -214 74 -208','#7a4a24',15)},
 back:c=>{box(-96,-300,192,160,c,40,5);line('M-60 -296 L-60 -200 M60 -296 L60 -200',INK,8)},
 tail:c=>{svg('M30 -418 Q128 -420 98 -282 Q96 -340 52 -360 Z',c||'#1d1310',4)},
 suit:()=>{line('M-70 -344 Q-90 -470 0 -472 Q90 -470 70 -344','#e2e8f0',20);oval(0,-366,92,100,'#bfe3ff44',7);box(-34,-258,68,46,'#94a3b8',8,4);dot(-14,-236,7,'#ef4444',0);dot(14,-236,7,'#22c55e',0)}
};
// one character: base type of people.js, its look, then accessories (behind first)
const draw=(base,look,o,t,on=[],behind=[])=>{const c={...look,...o,flip:false,rot:0,alpha:null},h=c.h||TALL[base]||1,sit=(c.k>.5?c.pose2:c.pose)==='sit';
 const layer=list=>{if(!list.length)return;x.save();x.scale(h,h);x.translate(0,(sit?72:0)+Math.sin(t*2.6)*3);list.forEach(a=>ADD[a[0]](a[1]));x.restore()};
 layer(behind);A.who(base,0,0,1,{...c,h});layer(on)};
lib.person=draw;
const CAST={
 student2:['girl',{wear:'school',hair:'braids',color:'#f8fafc',color2:'#7b2d3b',h:.8},[['ribbons'],['tie','#2b3a67']],[['back','#e4572e']]],
 student3:['student',{glasses:1,hair:'tuft',skin:SKIN[1],h:.78},[],[['back','#2f7fd1']]],
 college_girl:['girl',{wear:'salwar',hair:'long',color:'#7c3aed',color2:'#fbbf24',h:.93},[['dupatta','#fbbf24']],[['tail']]],
 college_boy:['man',{wear:'shirt',hair:'tuft',color:'#ef4444',color2:'#1e3a5f',h:.95},[['phones','#111827']],[['back','#475569']]],
 youth:['man',{wear:'shirt',hair:'short',color:'#14b8a6',color2:'#3b3f5c',skin:SKIN[3]},[['curls']]],
 uncle:['man',{wear:'shirt',color:'#a16207',color2:'#44403c',moustache:1,glasses:1,hair:'bald',skin:SKIN[2]}],
 aunty:['woman',{color:'#15803d',color2:'#facc15',glasses:1,skin:SKIN[2],h:.93},[['jewels']]],
 mother:['woman',{color:'#ea580c',color2:'#7f1d1d',veil:1}],
 villager_woman:['woman',{color:'#be123c',color2:'#f59e0b',veil:1,skin:SKIN[1],h:.95},[['jewels']]],
 young_woman:['woman',{wear:'salwar',hair:'long',color:'#0ea5e9',color2:'#f472b6'},[['dupatta','#f472b6']]],
 villager:['man',{wear:'dhoti',color:'#fde68a',color2:'#166534',moustache:1,turban:'#dc2626',skin:SKIN[3]}],
 sardar:['man',{turban:'#1d4ed8',beard:1,moustache:1,color:'#f1f5f9',color2:'#1d4ed8'}],
 kid:['boy',{color:'#facc15',color2:'#1e40af',h:.6,skin:SKIN[2]},[['cap','#dc2626']]],
 little_girl:['girl',{color:'#f472b6',color2:'#a21caf',h:.58},[['ribbons']]],
 dada2:['dada',{turban:'#f8fafc',color:'#e7d8b1',color2:'#7c2d12',glasses:1,skin:SKIN[3]},[['cane']]],
 dadi2:['dadi',{color:'#dbeafe',color2:'#1e3a8a',veil:1,skin:SKIN[1]},[['cane']]],
 teacher:['woman',{color:'#1e40af',color2:'#e0e7ff',glasses:1}],
 sir:['man',{wear:'shirt',color:'#dbeafe',color2:'#334155',glasses:1,moustache:1},[['tie']]],
 police:['man',{wear:'shirt',color:'#b5945b',color2:'#8a6d3b',moustache:1},[['peak','#8a6d3b'],['badge']]],
 police_woman:['woman',{wear:'shirt',color:'#b5945b',color2:'#8a6d3b',hair:'bun'},[['peak','#8a6d3b'],['badge']]],
 nurse:['woman',{wear:'coat',color:'#f8fafc',color2:'#0ea5e9',hair:'bun'},[['cap','#f8fafc']]],
 chef:['man',{wear:'coat',color:'#ffffff',color2:'#374151',moustache:1},[['chef']]],
 engineer:['man',{wear:'shirt',color:'#38bdf8',color2:'#334155'},[['vest','#f97316'],['helmet','#facc15']]],
 chaiwala:['man',{wear:'shirt',color:'#64748b',color2:'#3f3f46',moustache:1,skin:SKIN[1]},[['apron','#e7d8b1']]],
 shopkeeper:['man',{color:'#f8fafc',color2:'#94a3b8',glasses:1,moustache:1,skin:SKIN[2]},[['topi']]],
 driver:['man',{wear:'shirt',color:'#a8905f',color2:'#57534e',skin:SKIN[3]},[['cap','#57534e']]],
 postman:['man',{wear:'shirt',color:'#b45309',color2:'#78350f'},[['cap','#78350f']],[['back','#a8a29e']]],
 priest:['man',{wear:'dhoti',color:'#fdba74',color2:'#c2410c',hair:'bald'},[['mala'],['tilak']]],
 lawyer:['man',{wear:'coat',color:'#1f2430',color2:'#475569',glasses:1},[['tie','#f8fafc']]],
 cricketer:['man',{wear:'shirt',color:'#1d4ed8',color2:'#1e3a8a'},[['cap','#1d4ed8']]],
 delivery:['man',{wear:'shirt',color:'#f97316',color2:'#1f2937'},[['helmet','#dc2626']],[['back','#dc2626']]],
 pilot:['man',{wear:'shirt',color:'#f8fafc',color2:'#1e293b'},[['peak','#1e293b'],['tie','#1e293b']]],
 astronaut:['man',{wear:'coat',color:'#f1f5f9',color2:'#cbd5e1'},[['suit']]],
 bride:['woman',{color:'#dc2626',color2:'#facc15',veil:1},[['jewels'],['mala','#dc2626']]],
 groom:['man',{color:'#fef3c7',color2:'#b91c1c',moustache:1},[['mala','#dc2626'],['sehra']]],
 host:['man',{wear:'coat',color:'#4c1d95',color2:'#1f2937',hair:'tuft'},[['tie','#facc15'],['mic']]],
 detective:['man',{wear:'coat',color:'#8b6f47',color2:'#44403c',moustache:1},[['hat','#6b4f2a']]],
 thief:['man',{wear:'shirt',color:'#374151',color2:'#111827',face:'angry'},[['cap','#111827'],['mask']],[['back','#a16207']]]
};
for(const n in CAST){const[base,look,on,behind]=CAST[n];def('who',n,n.replace('_',' '),(o,t)=>draw(base,look,o,t,on,behind))}
// endless different people: every value of v is another individual
const R=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const CLOTH=['#e8762c','#2f7fd1','#1f9e89','#c0265a','#7b2d8b','#d9a520','#4d7c0f','#c8462f','#3b5bb5','#0f766e','#be185d','#e7ddc4'];
const TRIM=['#f4efe2','#f4b93c','#7f1d1d','#1e3a8a','#166534','#fde68a'];
const PANTS=['#31456a','#3f3f46','#57534e','#1f2937','#6b4f3a'];
lib.look=(v,kind)=>{const r=k=>R(v*31+k),pick=(a,k)=>a[Math.floor(r(k)*a.length)];
 const base=kind||pick(['man','woman','man','woman','boy','girl','dada','dadi'],1);
 const look={skin:pick(SKIN,2),color:pick(CLOTH,3),color2:pick(TRIM,4),h:(TALL[base]||1)*(.93+r(5)*.13)},on=[],behind=[];
 if(base==='man'){look.wear=pick(['kurta','shirt','kurta','shirt','dhoti'],6);look.hair=pick(['short','short','tuft','short','bald'],7);if(look.wear==='shirt')look.color2=pick(PANTS,8);
  if(r(9)>.55)look.moustache=1;if(r(10)>.78)look.glasses=1;if(r(11)>.85)on.push(['topi']);else if(r(12)>.86)look.turban=pick(CLOTH,13);else if(r(14)>.85)look.beard=1}
 else if(base==='woman'){look.wear=pick(['saree','salwar','saree'],6);look.hair=pick(['bun','braids','long','bun'],7);look.bindi=r(9)>.3?1:0;if(r(10)>.8)look.glasses=1;
  if(r(11)>.84)look.veil=1;if(look.wear==='salwar'&&r(12)>.4)on.push(['dupatta',look.color2])}
 else if(base==='boy'){look.color2=pick(PANTS,8);look.hair=pick(['tuft','short'],7);if(r(10)>.8)on.push(['cap',pick(CLOTH,13)])}
 else if(base==='girl'){look.wear=pick(['salwar','school'],6);look.hair=pick(['braids','bun','long'],7);if(r(10)>.6)on.push(['ribbons'])}
 else{look.color=pick(['#f4efe2','#e7ddc4','#dbeafe','#fde7d0'],3);if(base==='dada'&&r(10)>.5)look.turban=pick(CLOTH,13);if(r(11)>.5)on.push(['cane'])}
 return{base,look,on,behind}};
def('who','person','a different person for each {v}',(o,t)=>{const p=lib.look(o.v||1,o.type);draw(p.base,p.look,o,t,p.on,p.behind)});
