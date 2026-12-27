// Groups of different people. A.who(name,centreX,feetY,1,{n,pose,face,v}); every member looks different.
const{INK,box,oval,dot,svg,line,def,write}=lib;
const keep=(limit)=>{const m=x.getTransform(),s=Math.hypot(m.a,m.b);if(s>limit)x.scale(limit/s,limit/s)};   // a group never outgrows the screen
const POSE={mix:['stand','stand','point','think','wave','stand'],cheer:['cheer','cheer','wave','cheer','stand'],kids:['run','cheer','wave','run','walk'],talk:['point','think','stand','wave']};
// members(i) gives {base,look,on,behind} or a ready name; front row is drawn last
const rows=(o,n,members,cfg={})=>{keep(1.15);n=Math.max(2,Math.min(12,Math.round(o.n||n)));const back=n>5?Math.floor(n/2):0,front=n-back;
 for(let i=0;i<n;i++){const isBack=i<back,j=isBack?i:i-back,count=isBack?back:front,gap=Math.min(cfg.gap||210,940/count),
   a=(j-(count-1)/2)*gap+(isBack&&back===front?gap/2:0),b=isBack?-165:0,s=(isBack?.56:.68)*(count<4?1.12:1),m=members(i),set=cfg.poses||POSE.mix;
  const opts={pose:o.pose||set[(i+(o.v||0))%set.length],face:o.face||cfg.face||['happy','happy','think','happy','laugh'][i%5]};
  if(o.pose2){opts.pose2=o.pose2;opts.k=o.k}
  x.save();x.translate(a,b+Math.sin(now()*2.6+i*1.7)*4);x.scale(s,s);
  if(typeof m==='string')A.who(m,0,0,1,opts);else lib.person(m.base,m.look,opts,now(),m.on,m.behind);x.restore()}};
const seed=(o,i)=>(o.v||0)*17+i*3+1;
const group=(name,note,n,members,cfg)=>def('who',name,note,o=>rows(o,n,i=>members(o,i),cfg));
const mix=(kinds)=>(o,i)=>lib.look(seed(o,i),kinds[(i+(o.v||0))%kinds.length]);
const from=list=>(o,i)=>list[(i+(o.v||0))%list.length];
group('crowd','mixed crowd {n}',9,mix(['man','woman','man','boy','woman','dada','girl','dadi']));
group('cheering','happy cheering crowd',9,mix(['man','woman','boy','girl','man','woman']),{poses:POSE.cheer,face:'laugh'});
group('men_group','different men',4,mix(['man','man','dada','man']),{poses:POSE.talk});
group('women_group','different women',4,mix(['woman','woman','dadi','woman']),{poses:POSE.talk});
group('kids','children playing',5,mix(['boy','girl']),{poses:POSE.kids,face:'laugh'});
group('students','students in uniform',6,from(['student','student2','student3','student','student2','student3']),{poses:['stand','read','wave','think','stand']});
group('villagers','village people',6,from(['villager','villager_woman','farmer','mother','dada2','dadi2']));
group('family','three generation family',6,from(['dada','dadi','man','woman','boy','girl']),{poses:['stand','stand','wave','stand','cheer','stand']});
group('friends','young friends',4,from(['college_boy','college_girl','youth','young_woman']),{poses:POSE.talk,face:'laugh'});
group('office_team','office workers',5,from(['sir','young_woman','youth','aunty','uncle']));
// same uniform, different faces: skin, height, moustache, glasses and hair vary
const uniform=(kinds,clothes,on)=>(o,i)=>{const base=kinds[i%kinds.length],p=lib.look(seed(o,i),base),f=base==='woman';
 return{base,look:{skin:p.look.skin,h:p.look.h,hair:f?['bun','braids'][i%2]:['short','tuft','short','bald'][i%4],moustache:!f&&i%2===0,glasses:i%3===1,...clothes},on:on||[],behind:[]}};
group('workers','site workers with helmets',4,uniform(['man','man','woman','man'],{wear:'shirt',color:'#38bdf8',color2:'#334155'},[['vest','#f97316'],['helmet','#facc15']]),{poses:['stand','point','think','carry']});
group('police_team','police squad',4,uniform(['man','woman','man','man'],{wear:'shirt',color:'#b5945b',color2:'#8a6d3b'},[['peak','#8a6d3b'],['badge']]),{poses:['stand','point','stand','walk'],face:'think'});
group('soldiers','marching soldiers',6,(o,i)=>({base:'soldier',look:{skin:lib.look(seed(o,i),'man').look.skin,h:.98+(i%3)*.03,moustache:i%2},on:[],behind:[]}),{poses:['walk'],face:'think'});
group('doctors','medical team',3,uniform(['man','woman','man','woman'],{wear:'coat',color:'#f8fafc',color2:'#38bdf8'}),{poses:['stand','read','think']});
group('scientists','research team',3,(o,i)=>({base:'scientist',look:{skin:lib.look(seed(o,i),'man').look.skin,hair:i%2?'short':'bun',glasses:i%3!==2,h:.95+(i%3)*.04},on:[],behind:[]}),{poses:['read','point','think']});
group('wedding','bride, groom and guests',7,from(['aunty','uncle','dada','bride','groom','mother','young_woman']),{poses:['namaste','stand','cheer','namaste','namaste','stand','wave']});
def('who','queue','people in a line {n}',o=>{keep(1.15);const n=Math.max(3,Math.min(7,o.n||5));for(let i=0;i<n;i++){const p=lib.look(seed(o,i));x.save();x.translate((i-(n-1)/2)*(900/n),0);x.scale(.66,.66);lib.person(p.base,p.look,{pose:o.pose||'stand',face:o.face||['happy','sad','think'][i%3]},now(),p.on,p.behind);x.restore()}});
def('who','protest','crowd with placards {text}',o=>{const m=mix(['man','woman','man']);rows(o,7,i=>m(o,i),{poses:['cheer','stand','cheer','walk']});
 [-300,0,300].forEach((a,i)=>{const y=-470-Math.sin(now()*3+i*2)*16;line(`M${a} ${y+60} L${a} -200`,'#7a4a24',12);box(a-120,y-50,240,110,'#fff7e0',10);write(o.text||'?',a,y+22,54,'#b91c1c')})});
def('who','audience','people watching, seen from behind {n}',o=>{keep(1.15);const n=Math.max(4,Math.min(14,o.n||11));
 for(let i=0;i<n;i++){const p=lib.look(seed(o,i)),up=i%2,a=((i+.5)/n-.5)*1040,b=(up?-70:0)+Math.sin(now()*3+i)*(o.pose==='cheer'?14:3),c=p.look.color,hair=p.base==='dada'||p.base==='dadi'?'#cfcbc4':'#1d1310';
  svg(`M${a-70} ${b+90} Q${a-66} ${b-56} ${a} ${b-60} Q${a+66} ${b-56} ${a+70} ${b+90} Z`,c,4);dot(a,b-102,50,p.look.skin,4);
  if(p.base==='woman'||p.base==='girl'||p.base==='dadi'){oval(a,b-110,54,54,hair,4);dot(a,b-62,24,hair,4)}else if(p.look.turban)oval(a,b-126,60,42,p.look.turban,4);else svg(`M${a-52} ${b-98} Q${a-56} ${b-160} ${a} ${b-158} Q${a+56} ${b-160} ${a+52} ${b-98} Q${a} ${b-78} ${a-52} ${b-98} Z`,hair,4)
  if(o.pose==='cheer'&&i%3===0)line(`M${a+40} ${b-20} L${a+78} ${b-170}`,p.look.skin,20)}});
