import {THREE,Builder,Glow,rng,E,clamp,lerp,sstep,starDome,planet,tex,setSizes,setPos,ghostMat,ghostify} from './lib.js';
import {heighliner,transport,warship} from './ships.js';
import {human,navigator} from './chars.js';
const PI=Math.PI;
const mesh=(geo,mat,p,par)=>{const m=new THREE.Mesh(geo,mat);m.position.set(p[0],p[1],p[2]);par.add(m);return m;};
const gradT=()=>tex(4,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.35,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
const shaftMat=(c,o)=>new THREE.MeshBasicMaterial({map:gradT(),color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});

// 3D galactic projection with routes (userData.set(t,act(i,n)), userData.rank)
export function galaxy(M,R=3){
 const g=new THREE.Group(),r=rng(77),G=new Glow(),B=new Builder();
 for(let i=0;i<2400;i++){const arm=(i%3)*PI*2/3,rad=Math.pow(r(),.65)*R,th=arm+rad/R*4+(r()-.5)*.6,k=rad/R,y=(r()-.5)*.3*(1-k)*R*.5;G.add([Math.cos(th)*rad,y,Math.sin(th)*rad],new THREE.Color().setRGB(1-.5*k,.65-.1*k,.35+.65*k),R*.012*(1+r()*2));}
 const nodes=[];
 for(let i=0;i<14;i++){const a=r()*PI*2,rad=(.15+r()*.75)*R;nodes.push(new THREE.Vector3(Math.cos(a)*rad,(r()-.5)*.15*R,Math.sin(a)*rad));
  B.add(new THREE.SphereGeometry(R*.035,10,8),'emit',{p:nodes[i].toArray(),c:i%3?0xffc070:0x8fd0ff,k:1.8});G.add(nodes[i].toArray(),i%3?0xffb060:0x80c8ff,R*.12);}
 g.add(B.build(M),G.build());
 const routes=[],seen=new Set();
 nodes.forEach((a,i)=>{const d=nodes.map((b,j)=>[a.distanceTo(b),j]).filter(x=>x[1]!==i).sort((x,y)=>x[0]-y[0]);
  for(let k=0;k<2;k++){const j=d[k][1],key=Math.min(i,j)+'-'+Math.max(i,j);if(seen.has(key))continue;seen.add(key);
   const m=a.clone().add(nodes[j]).multiplyScalar(.5);m.y+=R*.18;const cv=new THREE.QuadraticBezierCurve3(a,m,nodes[j]);
   const mat=new THREE.LineBasicMaterial({color:0xffc060,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});
   g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(cv.getPoints(28)),mat));routes.push({cv,mat,ph:r()});}});
 const PG=new Glow();routes.forEach(()=>{PG.add([0,0,0],0xfff0c0,R*.1);PG.add([0,0,0],0xfff0c0,R*.1);});
 const pulses=PG.build();g.add(pulses);
 const ord=routes.map((_,i)=>i).sort(()=>r()-.5);
 g.userData.rank=routes.map((_,i)=>ord.indexOf(i));
 g.userData.set=(t,act)=>{const at=pulses.geometry.attributes.position;
  routes.forEach((o,i)=>{const a=act(i,routes.length);o.mat.opacity=.1+.8*a;o.mat.color.setRGB(1,.55+.15*a,.3+.2*a);
   for(let q=0;q<2;q++){const p=o.cv.getPoint((t*.12+o.ph+q*.5)%1);at.setXYZ(i*2+q,p.x,p.y,p.z);}});
  at.needsUpdate=true;setSizes(pulses,i=>act(Math.floor(i/2),routes.length)>.5?R*.1:0);};
 return g;
}

// ===== ENV: imperial war room =====
export function warroom(M){
 const g=new THREE.Group(),B=new Builder(),G=new Glow(),R=rng(41);
 B.box([0,-.5,0],[40,1,70],'floor',0xffffff,{uv:20});
 for(const sx of[-1,1]){
  B.box([sx*20.5,12,0],[1,24,70],'stone',0x6b6258,{uv:12});
  for(let z=-32;z<=32;z+=4){B.box([sx*19.4,11,z],[1.2,22,1.6],'stone',0x7a7064);B.box([sx*18.8,11,z+2],[.2,22,.3],'gold',0xb89448);}
  B.box([sx*17.2,10,0],[6,.6,70],'stone',0x5e564d);B.box([sx*14.4,10.9,0],[.15,1.2,70],'gold',0xb89448);
  for(let z=-34;z<=34;z+=1.4)B.box([sx*14.4,10.5,z],[.12,.9,.12],'gold',0xa8863f);
  for(let z=-28;z<=28;z+=8){const x=sx*11;
   B.box([x,.5,z],[2.6,1,2.6],'stone',0x6b6258);B.add(new THREE.CylinderGeometry(.85,1,20,16),'stone',{p:[x,11,z],c:0x7a7064,uv:3});
   B.box([x,21.6,z],[2.8,1.2,2.8],'stone',0x6b6258);B.add(new THREE.TorusGeometry(.95,.08,6,20),'gold',{p:[x,2.4,z],r:[PI/2,0,0],c:0xb89448});B.add(new THREE.TorusGeometry(.9,.08,6,20),'gold',{p:[x,20.4,z],r:[PI/2,0,0],c:0xb89448});
   B.add(new THREE.SphereGeometry(.35,10,8),'emit',{p:[sx*7.5,18,z],c:0xffc070,k:2});G.add([sx*7.5,18,z],0xffb060,9);}}
 for(let z=-30;z<=30;z+=6)B.box([0,22.6,z],[40,1.6,1.6],'stone',0x5e564d);
 B.box([0,23.8,0],[40,.8,70],'dark',0x2e2a26);
 for(const sx of[-1,1])B.box([sx*13.25,12,-34],[13.5,24,2],'stone',0x6b6258,{uv:10});
 B.box([0,21,-34],[13,6,2],'stone',0x6b6258);B.box([0,1.5,-34],[13,3,2],'stone',0x6b6258);
 for(const x of[-4.3,0,4.3])B.box([x,10.5,-34],[.4,15,.5],'gold',0xa8863f);B.box([0,9,-34],[13,.35,.5],'gold',0xa8863f);
 g.add(B.build(M),G.build());
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(60,40),new THREE.MeshBasicMaterial({map:tex(4,128,(c2,w,h)=>{const gr=c2.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1a1228');gr.addColorStop(.55,'#8a5a40');gr.addColorStop(1,'#e8a860');c2.fillStyle=gr;c2.fillRect(0,0,w,h);}),fog:false}));sky.position.set(0,12,-300);sky.scale.setScalar(10);g.add(sky);
 const pl=planet(90,{seed:12,c:[0x6a4a3a,0xb08a60,0x3a2a24],atm:0xffb070});pl.position.set(-8,26,-240);g.add(pl);
 const coal=new THREE.Group();g.add(coal);
 for(let i=0;i<14;i++){const s=i%3?transport(M,{gs:3,seed:i}):warship(M,{gs:3,seed:i});s.scale.setScalar(3);s.position.set((R()-.5)*260,8+R()*60,-350-R()*500);s.userData.b=s.position.clone();s.lookAt(0,20,300);coal.add(s);}
 const sh=[[-5,.5],[0,.6],[5,.5]];sh.forEach(([x,o])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.6,2.4,34,14,1,true),shaftMat(0xffc070,o*.35));m.position.set(x,11,-20);m.rotation.x=-.91;g.add(m);});
 const tb=new THREE.Group();tb.position.set(0,0,-6);g.add(tb);
 mesh(new THREE.CylinderGeometry(5.2,5.6,.8,40),M.solid(0x5e564d,.1,.85),[0,.4,0],tb);
 mesh(new THREE.TorusGeometry(5,.1,6,48),M.goldS,[0,.82,0],tb).rotation.x=PI/2;
 mesh(new THREE.TorusGeometry(3.7,.07,6,48),new THREE.MeshBasicMaterial({color:0xffb050}),[0,.9,0],tb).rotation.x=PI/2;
 mesh(new THREE.CylinderGeometry(3.6,3.4,2.4,24,1,true),shaftMat(0xffb050,.12),[0,2.1,0],tb);
 const gal=galaxy(M,3.2);gal.position.set(0,3.4,0);tb.add(gal);
 const cmd=human(M,{kind:'commander',seed:5});cmd.g.position.set(-4.2,0,2.4);cmd.g.rotation.y=Math.atan2(4.2,-8.4);g.add(cmd.g);
 const guards=[];for(let i=0;i<6;i++){const sx=i%2?1:-1,h=human(M,{kind:'soldier',seed:20+i,low:true});h.g.position.set(sx*14.6,0,-24+Math.floor(i/2)*22);h.g.rotation.y=sx>0?-PI/2:PI/2;g.add(h.g);guards.push(h);}
 return{g,update(c){
  const mode=c.scene===12?(c.shot===2?'cancel':'study'):'idle';
  cmd.pose(mode,c.t,{g:c.sp,yaw:0});
  guards.forEach((h,i)=>h.pose('idle',c.t+i,{}));
  gal.rotation.y=c.t*.05;gal.userData.set(c.t,()=>1);
  coal.visible=c.scene===7;if(coal.visible)coal.children.forEach(s=>s.position.set(s.userData.b.x,s.userData.b.y,s.userData.b.z+c.u*120));
 }};
}

// ===== ENV: imperial council chamber =====
export function council(M){
 const g=new THREE.Group(),B=new Builder(),G=new Glow(),R=rng(52);
 const el=(a,b,th)=>[Math.sin(th)*a,Math.cos(th)*b];
 B.add(new THREE.CylinderGeometry(33,33,.8,64),'floor',{p:[0,-.4,0],uv:30});
 for(const [a,b] of[[9,9.3],[14,14.2],[24,24.25]])B.add(new THREE.RingGeometry(a,b,64),'gold',{r:[-PI/2,0,0],p:[0,.03,0],c:0xb89448});
 for(let k=0;k<3;k++){const a=20+3.2*k,b=15.5+3*k,h=3.1*(k+1),n=56;
  for(let i=0;i<n;i++){const t1=i/n*PI*2,t2=(i+1)/n*PI*2,p1=el(a,b,t1),p2=el(a,b,t2),dx=p2[0]-p1[0],dz=p2[1]-p1[1],len=Math.hypot(dx,dz),al=Math.atan2(-dz,dx);
   B.box([(p1[0]+p2[0])/2,h-.35,(p1[1]+p2[1])/2],[len+.1,.7,3.4],'stone',0x6b6258,{r:[0,al,0],uv:1});
   const q1=el(a-1.7,b-1.7,t1),q2=el(a-1.7,b-1.7,t2);
   B.box([q1[0],h+.5,q1[1]],[.1,1,.1],'gold',0xb89448);B.beam([q1[0],h+1,q1[1]],[q2[0],h+1,q2[1]],.04,'gold',0xb89448);}}
 for(let i=0;i<18;i++){const th=i/18*PI*2,p=el(28,22.5,th);
  B.box([p[0],.6,p[1]],[3,1.2,3],'stone',0x6b6258);B.add(new THREE.CylinderGeometry(1,1.25,24,12),'stone',{p:[p[0],12,p[1]],c:0x7a7064,uv:3});B.box([p[0],24.6,p[1]],[3,1.2,3],'stone',0x6b6258);B.add(new THREE.TorusGeometry(1.1,.1,6,16),'gold',{p:[p[0],3,p[1]],r:[PI/2,0,0],c:0xb89448});}
 B.add(new THREE.CylinderGeometry(34,34,30,64,1,true),'innerS',{p:[0,15,0],c:0x4a443c,uv:6});
 for(let i=0;i<36;i++){const th=i/36*PI*2;B.box([Math.sin(th)*33.3,14,Math.cos(th)*33.3],[.8,26,1.2],'stone',0x6b6258,{r:[0,th,0]});}
 B.box([0,8,-33],[10,16,.8],'dark',0x2e2a26);B.box([0,8,-32.5],[11,.3,.3],'gold',0xb89448);
 B.add(new THREE.RingGeometry(9,34,64),'inner',{r:[PI/2,0,0],p:[0,26,0],c:0x2e2a26});
 for(let i=0;i<12;i++){const a=i*PI/6;B.beam([Math.cos(a)*9,25.7,Math.sin(a)*9],[Math.cos(a)*34,25.7,Math.sin(a)*34],.4,'stone',0x6b6258);}
 B.add(new THREE.RingGeometry(3.4,7.2,48),'dark',{r:[-PI/2,0,0],p:[0,.95,0],c:0x3a281b,uv:4});
 B.add(new THREE.CylinderGeometry(6.8,4.5,.9,40),'stone',{p:[0,.45,0],c:0x4a443c,uv:4});B.add(new THREE.CylinderGeometry(3.4,3.4,.95,32),'dark',{p:[0,.45,0],c:0x2a2724});
 B.add(new THREE.TorusGeometry(7.2,.1,6,56),'gold',{p:[0,.95,0],r:[PI/2,0,0],c:0xb89448});
 const seats=[],cols=[0x6b1f1f,0x1f3b5b,0x2b4a2f,0x5b4a1f,0x4a2b5b,0x1f4a4a,0x5b2f1f,0x2f2f4f,0x3f3f3f],skins=[0xc49478,0x8a5a3c,0xe0b896,0x6b432b],hairs=[0x1a120d,0x6a6a6a,0x8a5a2a,0x101010];
 for(let i=0;i<9;i++){const th=i*2*PI/9+.2,al=th+PI,x=Math.sin(th)*8.6,z=Math.cos(th)*8.6;
  B.box([x,.45,z],[1,.1,1],'dark',0x3a2a1a,{r:[0,al,0]});B.box([x-Math.sin(al)*.55,1.4,z-Math.cos(al)*.55],[1,2.1,.12],'dark',0x3a2a1a,{r:[0,al,0]});B.box([x-Math.sin(al)*.6,2.5,z-Math.cos(al)*.6],[1.1,.12,.16],'gold',0xb89448,{r:[0,al,0]});
  const h=human(M,{kind:'leader',seed:i+1,robe:cols[i],skin:skins[i%4],hair:hairs[(i+1)%4]});h.g.position.set(x,0,z);h.g.rotation.y=al;g.add(h.g);seats.push({h,i});}
 const stand=[];for(let i=0;i<8;i++){const th=i*2*PI/8+.5,p=el(20.5,16,th),h=human(M,{kind:'leader',seed:i+30,low:true,robe:cols[(i+3)%9],skin:skins[(i+2)%4],hair:hairs[i%4]});h.g.position.set(p[0],3.1,p[1]);h.g.rotation.y=th+PI;g.add(h.g);stand.push(h);}
 g.add(B.build(M),G.build());
 const banner=(c,i)=>tex(128,320,(c2,w,h)=>{c2.fillStyle=c;c2.fillRect(0,0,w,h);c2.fillStyle='#d8b868';c2.beginPath();if(i%3===0){c2.arc(64,110,36,0,7);}else if(i%3===1){c2.moveTo(64,70);c2.lineTo(100,150);c2.lineTo(28,150);}else{c2.moveTo(64,66);c2.lineTo(104,110);c2.lineTo(64,154);c2.lineTo(24,110);}c2.fill();c2.fillRect(20,230,88,6);c2.fillRect(20,246,88,6);});
 for(let i=0;i<10;i++){const th=i/10*PI*2+.3,p=el(27.2,21.4,th),b=new THREE.Mesh(new THREE.PlaneGeometry(2.6,7),new THREE.MeshStandardMaterial({map:banner('#'+new THREE.Color(cols[i%9]).getHexString(),i),roughness:.9,side:THREE.DoubleSide}));b.position.set(p[0],15,p[1]);b.rotation.y=th+PI;g.add(b);}
 const ox=new THREE.Mesh(new THREE.CylinderGeometry(9,7,26,32,1,true),shaftMat(0xffd49a,.22));ox.position.y=13;g.add(ox);
 const pj=new THREE.Group();pj.position.set(0,3.6,0);g.add(pj);
 mesh(new THREE.SphereGeometry(1.7,24,16),new THREE.MeshBasicMaterial({color:0x9fd8ff,wireframe:true,transparent:true,opacity:.4,blending:THREE.AdditiveBlending,depthWrite:false}),[0,0,0],pj);
 mesh(new THREE.SphereGeometry(1.65,20,14),new THREE.MeshBasicMaterial({color:0x4a90ff,transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false}),[0,0,0],pj);
 const rings=[0,1,2].map(i=>{const r=mesh(new THREE.TorusGeometry(2.3+i*.4,.012,6,64),new THREE.MeshBasicMaterial({color:0xffc070}),[0,0,0],pj);r.rotation.set(i*.9,i*.5,0);return r;});
 pj.add(new Glow().add([0,0,0],0x80b8ff,6).build());
 mesh(new THREE.CylinderGeometry(3.3,1.7,2.7,24,1,true),shaftMat(0x80b8ff,.1),[0,-1.5,0],pj);
 return{g,update(c){
  pj.rotation.y=c.t*.2;rings.forEach((r,i)=>{r.rotation.z=c.t*(.3+i*.15);});
  seats.forEach(({h,i})=>h.pose('sit',c.t,{yaw:Math.sin(i)*.3,talk:i===2&&c.u>.2}));
  stand.forEach((h,i)=>h.pose('idle',c.t+i,{}));
 }};
}

// ===== ENV: Navigator chamber (also: visions of possible futures) =====
export function chamber(M){
 const g=new THREE.Group(),B=new Builder(),G=new Glow(),R=rng(61);
 B.add(new THREE.CylinderGeometry(16,16,.8,64),'grate',{p:[0,-.4,0],uv:10});
 for(let a=0;a<24;a++){const an=a*PI/12;B.box([Math.cos(an)*9,.02,Math.sin(an)*9],[10,.03,.15],'emit',0xff8a2a,{k:1.5,r:[0,-an,0]});}
 B.add(new THREE.CylinderGeometry(6,6.3,.4,40),'hull',{p:[0,.2,0],c:0x8e8a80,uv:4});B.add(new THREE.CylinderGeometry(3.6,4,1,32),'hull',{p:[0,.9,0],c:0x8e8a80,uv:3});
 for(let a=0;a<8;a++){const an=a*PI/4;B.beam([Math.cos(an)*3.6,.8,Math.sin(an)*3.6],[Math.cos(an)*11,.4,Math.sin(an)*11],.35,'dark',0x77736a,{seg:8});
  B.box([Math.cos(an+.4)*8,.8,Math.sin(an+.4)*8],[2.2,1.6,1.4],'dark',0x4a4742,{r:[0,-an-.4,0]});B.box([Math.cos(an+.4)*7.2,1.2,Math.sin(an+.4)*7.2],[.1,.6,1],'emit',0xff8a2a,{k:2,r:[0,-an-.4,0]});}
 B.add(new THREE.CylinderGeometry(3,3,9.6,40,1,true),'glass',{p:[0,5.6,0],c:0xffa050});
 B.add(new THREE.CylinderGeometry(3.5,3.5,1.2,32),'hull',{p:[0,11,0],c:0x8e8a80,uv:3});
 for(const y of[.9,10.4])B.add(new THREE.TorusGeometry(3.1,.14,6,40),'hull',{p:[0,y,0],r:[PI/2,0,0],c:0x9a968c});
 for(let a=0;a<8;a++){const an=a*PI/4;B.beam([Math.cos(an)*3.15,.9,Math.sin(an)*3.15],[Math.cos(an)*3.15,10.4,Math.sin(an)*3.15],.08,'hull',0x9a968c);}
 for(const [r,y] of[[6,12.5],[9,13.2]]){B.add(new THREE.TorusGeometry(r,.25,8,48),'hull',{p:[0,y,0],r:[PI/2,0,0],c:0x8e8a80});for(let a=0;a<8;a++){const an=a*PI/4;B.beam([Math.cos(an)*r,y,Math.sin(an)*r],[Math.cos(an)*3.5,11.2,Math.sin(an)*3.5],.12,'dark',0x77736a);}}
 for(let i=0;i<12;i++){const an=i*PI/6+.2;B.beam([Math.cos(an)*6,12.3,Math.sin(an)*6],[Math.cos(an)*3.2,9.2,Math.sin(an)*3.2],.04,'dark',0x333333);}
 for(let i=0;i<12;i++){const an=i*PI/6;B.box([Math.cos(an)*15,13,Math.sin(an)*15],[1.4,26,1.4],'hull',0x77736a,{r:[0,-an,0]});B.box([Math.cos(an)*14.3,12,Math.sin(an)*14.3],[.1,18,.14],'emit',0xff8a2a,{k:1.6,r:[0,-an,0]});}
 B.add(new THREE.CylinderGeometry(25,25,30,64,1,true),'inner',{p:[0,15,0],c:0x3a3632,uv:6});
 for(let i=0;i<32;i++){const th=i/32*PI*2;B.box([Math.sin(th)*24.6,14,Math.cos(th)*24.6],[.6,28,1.2],'hull',0x5a564e,{r:[0,th,0]});if(i%2)B.box([Math.sin(th)*24.3,9,Math.cos(th)*24.3],[.15,10,.4],'emit',0xff7a20,{k:1.4,r:[0,th,0]});}
 B.add(new THREE.RingGeometry(18,24.4,64),'grate',{r:[-PI/2,0,0],p:[0,7,0],c:0x777a80,uv:6});
 B.add(new THREE.TorusGeometry(18.2,.05,6,64),'gold',{p:[0,8.1,0],r:[PI/2,0,0],c:0xb89448});
 for(let i=0;i<4;i++){const s=i%2?1:-1;B.beam([s*.15,4.9,-.25],[s*2.9,7+i*.4,-.9-i*.3],.025,'glass',0xffa050,{seg:5});}
 G.add([0,5.6,0],0xff8a2a,9);G.add([0,1,0],0xff7a20,5);G.add([0,11,0],0x80b8ff,5);
 g.add(B.build(M),G.build());
 const haze=new THREE.Mesh(new THREE.CylinderGeometry(2.95,2.95,9.6,32,1,true),shaftMat(0xff8a2a,.22));haze.position.y=5.6;g.add(haze);
 const nav=navigator(M);nav.position.set(0,3.9,0);g.add(nav);
 // spice
 const N=1700,pr=[];for(let i=0;i<N;i++)pr.push({a:R()*PI*2,w:(R()-.5)*.5,r:(i<1300?Math.sqrt(R())*2.9:3.5+R()*9),y:R()*9.4,v:.1+R()*.35,out:i>=1300});
 const sg=new Glow();pr.forEach(p=>sg.add([0,0,0],new THREE.Color().setRGB(1,.4+R()*.3,.1+R()*.15),.012+R()*.03));
 const spice=sg.build();g.add(spice);
 const gal=galaxy(M,11);gal.position.set(0,17,0);gal.rotation.x=.2;gal.visible=false;g.add(gal);
 // visions
 const Hg=heighliner(M);
 const strip=o=>{const del=[];o.traverse(x=>{if(x.isPoints)del.push(x);});del.forEach(x=>x.parent.remove(x));return o;};
 const vis=[];
 const mkV=(pos,fn)=>{const grp=new THREE.Group(),gm=ghostMat(0x6fb8ff);fn(grp,gm);grp.position.set(...pos);g.add(grp);grp.visible=false;vis.push({grp,gm});return grp;};
 mkV([-6,6.5,-8],(grp,gm)=>{const h=strip(Hg.clone());h.scale.setScalar(.006);ghostify(h,gm);grp.add(h);const w=ghostify(warship(M,{gs:.01}),gm);strip(w);w.scale.setScalar(.04);w.position.set(2.2,.3,-3);w.lookAt(0,0,0);grp.add(w);grp.userData.w=w;});
 mkV([6,5.5,-8],(grp,gm)=>{const cb=new Builder();for(let z=0;z<14;z++){cb.box([0,2.5,z*1.1],[3,.12,.1],'hull',0xffffff);for(const s of[-1,1])cb.box([s*1.5,1.25,z*1.1],[.1,2.5,.1],'hull',0xffffff);}const m=cb.build(M);ghostify(m,gm);grp.add(m);
  const hs=[0,1,2].map(i=>{const h=human(M,{kind:'soldier',seed:i+1,low:true});ghostify(h.g,gm);h.g.position.set((i-1)*.7,0,i*1.4);grp.add(h.g);return h;});grp.userData.hs=hs;grp.scale.setScalar(.9);});
 mkV([0,10,-12],(grp,gm)=>{ghostify(mesh(new THREE.SphereGeometry(1.5,24,18),gm,[0,0,0],grp),gm);for(let i=0;i<3;i++){const r=mesh(new THREE.TorusGeometry(1.8+i*.5,.03,6,40),gm,[0,0,0],grp);r.rotation.x=PI/2;grp.userData['r'+i]=r;}grp.add(new Glow().add([.8,.6,1.4],0xff7030,2.2).add([-.9,-.3,1.3],0xff5020,1.6).build());});
 mkV([-3,3.5,-13],(grp,gm)=>{const cm=human(M,{kind:'commander',seed:5});ghostify(cm.g,gm);grp.add(cm.g);grp.userData.cm=cm;const ga=galaxy(M,1.1);ghostify(ga,gm);ga.position.set(0,1.3,-1.3);grp.add(ga);
  ga.traverse(x=>{if(x.isPoints||x.isLine)x.visible=false;});});
 mkV([4,8,-14],(grp,gm)=>{for(let i=0;i<5;i++){const w=strip(ghostify(warship(M,{gs:.01,seed:i}),gm));w.scale.setScalar(.05);w.position.set((i-2)*1.3,(i%2)*.5,i*.9);w.rotation.y=PI+.4*(i-2)*.3;grp.add(w);}});
 // branches
 const O=[0,6,-.2],ends=[[-6,6.5,-8],[6,5.5,-8],[0,10,-12],[4,8,-14]];
 const curves=ends.map((e,i)=>new THREE.CatmullRomCurve3([new THREE.Vector3(...O),new THREE.Vector3(e[0]*.2,O[1]+1+i*.3,-2),new THREE.Vector3(e[0]*.6,(O[1]+e[1])/2+1,e[2]*.5),new THREE.Vector3(...e)]));
 const tubeM=curves.map((cv,i)=>{const m=new THREE.MeshBasicMaterial({color:[0xffa050,0x80c8ff,0xc0a0ff,0x80ffd0][i],transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false});const t=new THREE.Mesh(new THREE.TubeGeometry(cv,48,.03,6),m);t.visible=false;g.add(t);return t;});
 const fl=new Glow();for(let i=0;i<40;i++)fl.add([0,0,0],[0xffa050,0x80c8ff,0xc0a0ff,0x80ffd0][i%4],.1);const flow=fl.build();flow.visible=false;g.add(flow);
 g.userData.branchCurves=curves;
 return{g,update(c){
  const s=c.scene;
  const eyeK=s===8?.2+.8*sstep(0,.4,c.u):s===9?.8:s===12?1:s===5?.15:.25;
  nav.userData.update(c.t,eyeK);
  setPos(spice,i=>{const p=pr[i],a=p.a+p.w*c.t;return[Math.cos(a)*p.r+(p.out?Math.sin(c.t*.3+i)*.3:0),p.out?((p.y+p.v*c.t*.5)%14):(p.y+p.v*c.t)%9.4+.9,Math.sin(a)*p.r];});
  gal.visible=s===5;if(gal.visible){gal.scale.setScalar(lerp(.6,1,sstep(0,.25,c.u)));gal.rotation.y=c.t*.04;gal.userData.set(c.t,(i,n)=>{const k=gal.userData.rank[i]/n*.7+.12;return 1-sstep(k,k+.07,c.u);});}
  // darkening for prescience scenes
  if(s===8||s===9){c.L.hemi.intensity*=lerp(1,.35,s===9?1:sstep(0,.5,c.u));c.L.p2.intensity*=.4;}
  const v8=s===8,v9=s===9;
  vis.forEach((v,i)=>{let a=0;if(v8)a=sstep(.12+i*.16,.26+i*.16,c.u)*(i<4?1:0);if(v9)a=i===1?1-sstep(.5,.75,c.u):i===0?(.5+.5*Math.sin(c.t*6))*(1-sstep(.7,.9,c.u))+.3*(1-sstep(.7,.9,c.u)):1;
   v.grp.visible=a>.02;v.gm.uniforms.uA.value=a;});
  const v0=vis[0].grp;if(v0.visible)v0.userData.w.position.set(2.2-(c.t*.15%1.5),.3,-3+(c.t*.15%1.5)*.6);
  vis[1].grp.userData.hs.forEach((h,k)=>h.pose('walkRifle',c.t+k,{speed:.8}));vis[3].grp.userData.cm.pose('study',c.t,{});
  vis[2].grp.rotation.y=c.t*.2;
  tubeM.forEach((t,i)=>{t.visible=v9;});flow.visible=v9;
  if(v9)setPos(flow,i=>{const cv=curves[i%4];return cv.getPoint(((c.t*.25+i*.113)%1)).toArray();});
 }};
}
