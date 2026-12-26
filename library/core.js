// Shared base of the asset library. Loaded first. Every file runs with (x,H,PI,FONT,now,lib).
const A=H.A=globalThis.A={},REG={bg:{},who:{},animal:{},thing:{},fx:{}},INK='#2a2233';
const TIMES={dawn:['#f7a871','#ffe3b8','#ffd59a22'],day:['#62b6e8','#d3f0fc','#0000'],dusk:['#3d2b6e','#f28f62','#5b1f5a2e'],
 night:['#0a0f2e','#2d3a6e','#0a10406e'],monsoon:['#56667a','#a9b8c2','#2a3f5533'],sepia:['#c7a068','#f2ddb1','#7a4a1a33']};
lib.INK=INK;
lib.def=(kind,name,note,fn)=>{REG[kind][name]={note,fn}};
lib.index=()=>Object.fromEntries(Object.entries(REG).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).map(([n,i])=>[n,i.note]))]));
const get=(kind,name)=>{const i=REG[kind][name];if(!i)throw new Error('unknown '+kind+' "'+name+'". Use one of: '+Object.keys(REG[kind]).join(' '));return i.fn};
const paint=(c,o)=>{if(c){x.fillStyle=c;x.fill()}if(o){x.lineWidth=o;x.strokeStyle=INK;x.lineJoin=x.lineCap='round';x.stroke()}};
lib.box=(a,b,w,h,c,r=0,o=5)=>{x.beginPath();x.roundRect(a,b,w,h,r);paint(c,o)};
lib.oval=(a,b,rx,ry,c,o=5,rot=0)=>{x.beginPath();x.ellipse(a,b,Math.abs(rx),Math.abs(ry),rot,0,2*PI);paint(c,o)};
lib.dot=(a,b,r,c,o=5)=>lib.oval(a,b,r,r,c,o);
lib.shape=(pts,c,o=5)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();paint(c,o)};
lib.svg=(d,c,o=5)=>{const s=new Path2D(d);if(c){x.fillStyle=c;x.fill(s)}if(o){x.lineWidth=o;x.strokeStyle=INK;x.lineJoin=x.lineCap='round';x.stroke(s)}};
lib.line=(d,c=INK,w=6)=>{x.lineWidth=w;x.strokeStyle=c;x.lineJoin=x.lineCap='round';x.stroke(new Path2D(d))};
lib.seg=(a,b,c,d,col=INK,w=8)=>{x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.lineWidth=w;x.strokeStyle=col;x.lineCap='round';x.stroke()};
lib.grad=(y0,y1,c0,c1)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c0);g.addColorStop(1,c1);return g};
lib.fill=(c,y=0,h=1920)=>{x.fillStyle=c;x.fillRect(-60,y,1200,h)};
lib.halo=(a,b,r,c)=>{const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)};
lib.write=(s,a,b,size=48,c='#fff')=>{x.fillStyle=c;x.font='800 '+size+'px '+FONT;x.textAlign='center';x.textBaseline='alphabetic';x.fillText(s,a,b,920)};
lib.ease=k=>{k=H.clamp(k);return k*k*(3-2*k)};
lib.pop=k=>{k=H.clamp(k)-1;return 1+2.7*k*k*k+1.7*k*k};
const place=(a,b,s,o,fn)=>{x.save();x.translate(a,b);if(o.rot)x.rotate(o.rot);x.scale(o.flip?-s:s,s);if(o.alpha!=null)x.globalAlpha*=H.clamp(o.alpha);fn();x.restore()};
for(const kind of['who','animal','thing'])A[kind]=(name,a=540,b=1250,s=1,o={})=>{const f=get(kind,name);place(a,b,Math.max(0,s),o,()=>f(o,now()))};
A.bg=(name,o={})=>{const f=get('bg',name),time=TIMES[o.time]?o.time:'day';x.save();x.textAlign='center';
 f({...o,time,night:time==='night',sky:TIMES[time],seed:o.seed||0},now());if(o.tint!==false)lib.fill(TIMES[time][2]);x.restore()};
A.fx=(name,o={})=>{const f=get('fx',name);x.save();f(o,now());x.restore()};
// camera: call it right after A.bg, everything drawn later moves with it
A.cam=(move='push',p=0,amount=1)=>{const k=lib.ease(p),m=amount;let z=1,dx=0,dy=0,r=0;
 if(move==='push')z=1+.16*k*m;else if(move==='pull')z=1+.16*(1-k)*m;else if(move==='left'){z=1.1;dx=(k-.5)*90*m}else if(move==='right'){z=1.1;dx=(.5-k)*90*m}
 else if(move==='up'){z=1.1;dy=(k-.5)*110*m}else if(move==='tilt'){z=1.1;r=(k-.5)*.06*m}else if(move==='shake'){z=1.04;dx=Math.sin(now()*47)*9*m;dy=Math.cos(now()*39)*9*m}
 x.translate(540+dx,815+dy);x.rotate(r);x.scale(z,z);x.translate(-540,-815)};
A.ease=lib.ease;A.pop=lib.pop;A.step=(p,a,b)=>H.clamp((p-a)/Math.max(.001,b-a));
