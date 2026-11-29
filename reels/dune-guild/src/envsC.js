import {THREE,Builder,Glow,rng,E,clamp,lerp,sstep,starDome,planet,tex,setSizes,setPos,smokeMat,hex} from './lib.js';
import {transport,warship,container} from './ships.js';
import {human} from './chars.js';
import {galaxy} from './envsB.js';
import {orbitTime} from './envsA.js';
const PI=Math.PI;
const mesh=(geo,mat,p,par)=>{const m=new THREE.Mesh(geo,mat);m.position.set(p[0],p[1],p[2]);par.add(m);return m;};
const dummy=new THREE.Object3D();

// ===== ENV: Guild infrastructure hub + transport network =====
export function facility(M){
 const g=new THREE.Group(),B=new Builder(),G=new Glow(),R=rng(71);
 B.box([0,-.5,0],[900,1,900],'dark',0x6a655c,{uv:260});
 const sil=[];
 for(let i=0;i<6;i++){const a=i*PI/3,x=Math.cos(a)*45,z=Math.sin(a)*45;sil.push([x,z]);
  B.add(new THREE.CylinderGeometry(10,10,55,24),'hull',{p:[x,27.5,z],c:0xb0a896,uv:8});
  for(let y=6;y<=50;y+=8)B.add(new THREE.TorusGeometry(10.3,.5,6,24),'dark',{p:[x,y,z],r:[PI/2,0,0],c:0x8d8577});
  B.add(new THREE.SphereGeometry(10,20,10,0,PI*2,0,PI/2),'hull',{p:[x,55,z],c:0xb0a896,uv:6});
  B.box([x+10.3,27,z],[.5,50,1],'dark',0x6a665e);
  for(let k=0;k<8;k++){const t=k*PI/4;B.box([x+Math.cos(t)*10.2,52,z+Math.sin(t)*10.2],[.8,.5,.8],'emit',0xff5a3a,{k:2});}
  G.add([x,56,z],0xff5a3a,10);}
 for(let i=0;i<6;i++){const a=sil[i],b=sil[(i+1)%6];B.beam([a[0]*.78,30,a[1]*.78],[b[0]*.78,30,b[1]*.78],1.4,'dark',0x7a766c,{seg:10});}
 for(let i=0;i<6;i++)B.beam([sil[i][0]*.78,0,sil[i][1]*.78],[sil[i][0]*.78,30,sil[i][1]*.78],.5,'dark',0x6a665e);
 // portal cranes
 const cranes=[];
 for(const zc of[-20,0,20]){for(const x of[-58,58])for(const dz of[-4,4])B.box([x,20,zc+dz],[1.4,40,1.4],'hull',0xc8a030);
  for(const dz of[-4,4])B.box([0,40,zc+dz],[118,1.6,1.6],'hull',0xc8a030);B.box([0,40,zc],[118,.4,8],'dark',0x555555);}
 const trolM=M.solid(0x3a3a3a,.6,.5);
 for(const zc of[-20,0,20]){const t=new THREE.Group();mesh(new THREE.BoxGeometry(4,2,5),trolM,[0,39,0],t);mesh(new THREE.CylinderGeometry(.05,.05,18,4),trolM,[0,30,0],t);mesh(new THREE.BoxGeometry(3,2.4,8),M.solid(0xd8701c,.3,.6),[0,21,0],t);t.position.z=zc;g.add(t);cranes.push(t);}
 // rail loop + spice canisters
 const cv=new THREE.CatmullRomCurve3([[85,4,0],[70,5,60],[10,7,95],[-60,9,70],[-95,6,0],[-70,4,-70],[0,8,-100],[70,6,-60]].map(p=>new THREE.Vector3(...p)),true);
 for(let i=0;i<60;i++){const p=cv.getPointAt(i/60);B.beam([p.x,0,p.z],[p.x,p.y-.3,p.z],.2,'dark',0x6a665e);}
 const rail=new THREE.Mesh(new THREE.TubeGeometry(cv,160,.4,6,true),M.solid(0x555a60,.8,.4));g.add(rail);
 const N=48,can=new THREE.InstancedMesh(new THREE.CylinderGeometry(.9,.9,2.6,10),new THREE.MeshStandardMaterial({color:0xd8701c,emissive:0xff7a1a,emissiveIntensity:1.2,roughness:.4}),N);g.add(can);can.frustumCulled=false;
 const cols=[0xc89a50,0x7a3b28,0x5a6a7a];
 for(let x=-190;x<=-120;x+=14)for(let z=70;z<=160;z+=13){if(R()<.2)continue;for(let k=0;k<1+(R()*2|0);k++)container(B,[x,1.3+k*2.65,z],[2.7,2.6,12],cols[(R()*3)|0]);}
 // distant clusters + network
 const nodes=[[350,40,-260],[-420,70,-180],[130,120,-540],[-230,20,420]];
 nodes.forEach(n=>{for(let k=0;k<3;k++){const x=n[0]+(k-1)*18,z=n[2]+(k%2)*14,h=40+R()*50;B.add(new THREE.CylinderGeometry(5,6,h,12),'hull',{p:[x,n[1]+h/2-30,z],c:0xb0a896,uv:4});B.box([x,n[1]+h-30,z],[1.2,1.2,1.2],'emit',0xff5a3a,{k:2.5});G.add([x,n[1]+h-30,z],0xff5a3a,14);}
  B.add(new THREE.CylinderGeometry(30,40,n[1]+10,16),'dark',{p:[n[0],(n[1]-30)/2-10,n[2]],c:0x6a655c,uv:10});});
 B.beam([250,0,150],[250,1400,150],1.2,'hull',0xaaa090);
 const net=nodes.map((n,i)=>{const c2=new THREE.CatmullRomCurve3([new THREE.Vector3(0,36,0),new THREE.Vector3(n[0]*.4,n[1]+60,n[2]*.4),new THREE.Vector3(n[0],n[1]+25,n[2])]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(c2,40,.8,6),new THREE.MeshBasicMaterial({color:i%2?0x66ccff:0xff9a40,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false})));return c2;});
 const pg=new Glow();for(let i=0;i<24;i++)pg.add([0,0,0],i%2?0x9fe0ff:0xffc070,9);const pulses=pg.build();g.add(pulses);
 g.add(B.build(M),G.build());
 return{g,update(c){
  const act=c.scene===5?1-sstep(.3,.8,c.u):1,ot=orbitTime(c);
  for(let i=0;i<N;i++){const f=(i/N+ot*.012)%1,p=cv.getPointAt(f),tg=cv.getTangentAt(f);dummy.position.set(p.x,p.y+1.6,p.z);dummy.lookAt(p.x+tg.x,p.y+1.6+tg.y,p.z+tg.z);dummy.rotateX(PI/2);dummy.updateMatrix();can.setMatrixAt(i,dummy.matrix);}
  can.instanceMatrix.needsUpdate=true;
  cranes.forEach((t,i)=>{t.position.x=Math.sin(ot*.15+i*2)*40;});
  setPos(pulses,i=>net[i%4].getPoint(((ot*.08*(c.scene>=5?0:1)+c.t*0+i*.17+(c.scene>=5?.4:c.t*.08))%1)).toArray());
 }};
}

// ===== ENV: Great House spaceport + commander's room =====
export function port(M){
 const g=new THREE.Group(),B=new Builder(),G=new Glow(),R=rng(81);
 const sky=new THREE.Mesh(new THREE.SphereGeometry(5500,32,16),new THREE.MeshBasicMaterial({map:tex(4,256,(c2,w,h)=>{const gr=c2.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0a0a24');gr.addColorStop(.45,'#3a2a50');gr.addColorStop(.52,'#d8886a');gr.addColorStop(.6,'#8a5a50');gr.addColorStop(1,'#2a2430');c2.fillStyle=gr;c2.fillRect(0,0,w,h);}),side:THREE.BackSide,fog:false}));g.add(sky);
 const mn=planet(500,{seed:3,c:[0x7a6a60,0xb8a890,0x4a403a],atm:0xffc090});mn.position.set(-1800,900,-3800);g.add(mn);
 const gt=tex(256,256,(c2,w,h)=>{c2.fillStyle='#6a5c4c';c2.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=70+R()*60|0;c2.fillStyle=`rgba(${v+20},${v+8},${v-10},.35)`;c2.fillRect(R()*w,R()*h,2+R()*6,2+R()*4);}},[90,90]);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),new THREE.MeshStandardMaterial({map:gt,roughness:1,metalness:0}));ground.rotation.x=-PI/2;ground.position.y=-.05;g.add(ground);
 const pads=[[-90,-60],[40,-90],[-30,-190],[120,-210],[-130,-280],[30,-330]];
 const padL=new THREE.MeshBasicMaterial({color:0xffb050,toneMapped:false}),padG=new THREE.Group();g.add(padG);
 pads.forEach(([x,z],i)=>{B.add(new THREE.CylinderGeometry(30,32,2,40),'hull',{p:[x,1,z],c:0x8a867c,uv:6});
  for(let k=0;k<16;k++){const a=k*PI/8;mesh(new THREE.BoxGeometry(1.2,.4,1.2),padL,[x+Math.cos(a)*29,2.2,z+Math.sin(a)*29],padG);}
  const s=i<4?transport(M,{gs:2.5,seed:i}):warship(M,{gs:1.8,seed:i});s.scale.setScalar(i<4?2.5:1.8);s.position.set(x,i<4?7:9,z);s.rotation.y=R()*6;g.add(s);});
 for(let i=0;i<9;i++){const x=-260+(i%3)*190+R()*30,z=-40-Math.floor(i/3)*120;B.box([x,9,z],[60,18,26],'dark',0x7a766c,{uv:12});for(let k=-3;k<=3;k++)B.box([x+k*9,18.4,z],[.8,.8,26],'hull',0x9a968c);B.box([x,3,z+13.1],[24,6,.3],'emit',0xffd090,{k:.7});G.add([x,8,z+14],0xffc080,12);
  for(let k=0;k<3;k++)container(B,[x+30+k*3.2,1.3,z+8],[2.7,2.6,12],[0x7a3b28,0x3b4a5a,0x8a6d2a][k]);}
 B.beam([200,0,-150],[200,800,-150],1.5,'hull',0xaaa090);B.box([200,1,-150],[14,2,14],'hull',0x8a867c);
 // hill + commander's room (y=18)
 B.box([0,9,70],[70,18,44],'stone',0x6a6054,{uv:14});
 B.box([0,18.3,66],[16,.6,10],'floor',0xffffff,{uv:6});B.box([0,23.5,66],[16,.4,10],'dark',0x2e2a26);
 B.box([-8,21,66],[.4,5,10],'stone',0x6b6258);B.box([8,21,66],[.4,5,10],'stone',0x6b6258);B.box([0,21,71],[16,5,.4],'stone',0x6b6258);
 B.box([-5.5,21,61],[5,5,.5],'stone',0x6b6258);B.box([5.5,21,61],[5,5,.5],'stone',0x6b6258);B.box([0,22.6,61],[6,1.8,.5],'stone',0x6b6258);B.box([0,19.2,61],[6,1.2,.5],'stone',0x6b6258);
 for(const x of[-1.5,1.5])B.box([x,21,60.9],[.15,3,.2],'gold',0xa8863f);
 B.box([-3.5,18.9,68],[2.6,.9,1.6],'stone',0x4a443c);B.box([5,18.9,69],[3,.9,1.2],'dark',0x3a2a1a);
 B.box([0,23.2,66],[.2,.2,10],'gold',0xb89448);G.add([0,22.5,66],0xffd090,8);
 g.add(B.build(M),G.build());
 const gal=galaxy(M,1.1);gal.position.set(-3.5,20,68);g.add(gal);
 const cmd=human(M,{kind:'commander',seed:5});cmd.g.position.set(2.2,18.6,62.4);cmd.g.rotation.y=PI;g.add(cmd.g);
 // vehicles, people
 const trucks=[];const tm=[M.solid(0x8a7a50,.4,.6),M.solid(0x4a5a6a,.4,.6)];
 for(let i=0;i<10;i++){const t=new THREE.Group();mesh(new THREE.BoxGeometry(2.4,2,3),tm[i%2],[0,1.6,2.8],t);mesh(new THREE.BoxGeometry(2.6,1.6,7),tm[(i+1)%2],[0,1.4,-1.5],t);for(const sx of[-1,1])for(const z of[-3,2.5])mesh(new THREE.CylinderGeometry(.7,.7,.5,10),M.solid(0x111111,0,.9),[sx*1.35,.7,z],t).rotation.z=PI/2;
  const lane=-30+(i%5)*55;t.userData={lane,ph:R(),dir:i%2?1:-1};g.add(t);trucks.push(t);}
 const ppl=[];for(let i=0;i<14;i++){const h=human(M,{kind:'civ',seed:i+40,low:true,uni:[0x6a5a3a,0x4a4a6a,0x7a4a3a,0x3a5a4a][i%4],skin:[0xc49478,0x8a5a3c,0xe0b896][i%3]});h.g.position.set(-200+R()*280,0,-30-R()*200);h.g.rotation.y=R()*6;g.add(h.g);ppl.push(h);}
 return{g,update(c){
  const act=c.scene===6?1-sstep(.25,.9,c.u):c.scene>6?0:1;
  dummy.visible;padL.color.setRGB(1*(.15+.85*act),.69*(.15+.85*act),.31*(.15+.85*act));
  trucks.forEach((t,i)=>{const z=-20-((t.userData.ph+(t.userData.dir*c.t*.012*act)+(1-act)*.0)%1+1)%1*340;t.position.set(t.userData.lane,0,z);t.rotation.y=t.userData.dir>0?PI:0;});
  ppl.forEach((h,i)=>h.pose('idle',c.t+i,{}));
  cmd.pose('idle',c.t,{yaw:0});gal.userData.set(c.t,(i,n)=>c.scene===6?1-sstep(.2+gal.userData.rank[i]/n*.5,.28+gal.userData.rank[i]/n*.5,c.u):1);
 }};
}

// ===== ENV: ancient navigation research engine =====
export function lab(M){
 const g=new THREE.Group(),B=new Builder(),G=new Glow(),R=rng(91);
 const br=0x9a7a44;
 B.add(new THREE.CylinderGeometry(34,34,.8,48),'stone',{p:[0,-.4,0],c:0x6a6258,uv:20});
 B.add(new THREE.CylinderGeometry(35,35,50,48,1,true),'innerS',{p:[0,25,0],c:0x4a443c,uv:8});
 for(let i=0;i<12;i++){const a=i*PI/6,x=Math.sin(a)*25,z=Math.cos(a)*25;B.add(new THREE.CylinderGeometry(1.2,1.5,40,12),'stone',{p:[x,20,z],c:0x7a7064,uv:3});B.box([x,.6,z],[3.4,1.2,3.4],'stone',0x6b6258);B.box([x,40.6,z],[3.4,1.2,3.4],'stone',0x6b6258);
  B.beam([x,34,z],[x*.6,38,z*.6],.15,'gold',br);B.add(new THREE.SphereGeometry(.5,10,8),'emit',{p:[x*.6,37.5,z*.6],c:0xffb060,k:2});G.add([x*.6,37.5,z*.6],0xffa050,9);}
 for(let i=0;i<16;i++){const a=i*PI/8;B.box([Math.sin(a)*34.6,14,Math.cos(a)*34.6],[2.4,24,.6],'dark',0x3a342c,{r:[0,a,0]});}
 for(const r of[3,4.4,6])B.add(new THREE.CylinderGeometry(r,r+.4,.8,32),'gold',{p:[0,r*.12,0],c:br});
 B.add(new THREE.CylinderGeometry(1.1,1.4,16,16),'gold',{p:[0,8,0],c:0x7a5a30});
 for(let y=2;y<15;y+=1.6)B.box([0,y,1.2],[.2,.5,.1],'emit',0xffb060,{k:2});
 const rings=[];
 [3,4.6,6.2,7.8,9.4].forEach((r,i)=>{const b=new Builder();b.add(new THREE.TorusGeometry(r,.18,8,56),'gold',{c:br});for(let k=0;k<40;k++){const a=k/40*PI*2;b.box([Math.cos(a)*(r+.3),Math.sin(a)*(r+.3),0],[.3,.3,.5],'gold',0x8a6a38,{r:[0,0,a]});}
  for(let k=0;k<4;k++){const a=k*PI/2;b.beam([Math.cos(a)*r,Math.sin(a)*r,0],[Math.cos(a)*r*.2,Math.sin(a)*r*.2,0],.05,'gold',br);}
  const m=b.build(M);const grp=new THREE.Group();grp.add(m);grp.position.y=9;g.add(grp);rings.push(grp);});
 const gears=[];
 [[-9,4,-4,3.4,1],[-5.4,3,-1,2.2,-1.55],[9,5,-3,3.8,-1],[11.5,2.5,2,2.6,1.4],[0,3,-10,4,1],[3.5,2,-13,2.4,-1.67]].forEach(([x,y,z,r,w],i)=>{const b=new Builder();b.add(new THREE.CylinderGeometry(r,r,.6,32),'gold',{c:0x8a6a38,r:[PI/2,0,0]});
  const n=Math.round(r*7);for(let k=0;k<n;k++){const a=k/n*PI*2;b.box([Math.cos(a)*(r+.25),Math.sin(a)*(r+.25),0],[.5,.5,.6],'gold',0x8a6a38,{r:[0,0,a]});}
  for(let k=0;k<4;k++){const a=k*PI/2;b.beam([Math.cos(a)*r*.9,Math.sin(a)*r*.9,0],[0,0,0],.1,'dark',0x3a2a1a);}
  const grp=new THREE.Group();grp.add(b.build(M));grp.position.set(x,y,z);grp.userData.w=w;grp.rotation.y=i%2?.6:0;g.add(grp);gears.push(grp);});
 const pist=[];for(let i=0;i<8;i++){const a=i*PI/4,m=mesh(new THREE.CylinderGeometry(.3,.3,6,10),M.solid(0xa88a50,1,.35),[Math.cos(a)*2.6,3,Math.sin(a)*2.6],g);pist.push(m);}
 for(let i=0;i<14;i++){const a=R()*PI*2,rr=8+R()*18;B.beam([Math.cos(a)*rr,44,Math.sin(a)*rr],[Math.cos(a)*rr*.9,18+R()*10,Math.sin(a)*rr*.9],.08,'dark',0x3a2a1a);}
 // archive door
 B.add(new THREE.CylinderGeometry(7,7,1.6,40),'dark',{p:[0,7.5,-30],r:[PI/2,0,0],c:0x2e2a26,uv:3});
 B.add(new THREE.TorusGeometry(7,.5,8,40),'gold',{p:[0,7.5,-29.1],c:br});
 for(let k=0;k<6;k++){const a=k*PI/3;B.beam([Math.cos(a)*7,7.5+Math.sin(a)*7,-29],[Math.cos(a+1)*5,7.5+Math.sin(a+1)*5,-24],.12,'dark',0x555555);B.box([Math.cos(a+.5)*3.5,7.5+Math.sin(a+.5)*3.5,-28.9],[1,1,.3],'emit',0xff2a1a,{k:1.8});}
 B.add(new THREE.RingGeometry(1.5,2.2,3),'emit',{p:[0,7.5,-28.8],c:0xff2a1a,k:1.4});G.add([0,7.5,-27],0xff2a1a,26);
 for(let s=0;s<6;s++)B.box([0,s*.4,-24+s*-.6],[16-s,.4,1],'stone',0x5e564d);
 g.add(B.build(M),G.build());
 const core=galaxy(M,4.6);core.position.y=9;g.add(core);
 const scan=new THREE.Mesh(new THREE.CircleGeometry(5.5,40),new THREE.MeshBasicMaterial({color:0xffc070,transparent:true,opacity:.14,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));scan.rotation.x=PI/2;scan.position.y=9;g.add(scan);
 const st=new Glow();for(let i=0;i<60;i++)st.add([0,0,0],0xdddddd,.7);const steam=st.build();g.add(steam);
 return{g,update(c){
  rings.forEach((r,i)=>{r.rotation.x=c.t*(.12+i*.05)*(i%2?-1:1);r.rotation.y=c.t*(.08+i*.03)+i;r.rotation.z=c.t*.04*i;});
  gears.forEach(gr=>{gr.rotation.z=c.t*.25*gr.userData.w;});
  pist.forEach((p,i)=>{p.position.y=3+Math.sin(c.t*1.4+i)*1.5;});
  scan.position.y=9+Math.sin(c.t*.8)*4;core.rotation.y=c.t*.1;core.userData.set(c.t,(i,n)=>sstep(i/n*.7,i/n*.7+.1,c.u));
  setPos(steam,i=>{const a=i*.7,f=((c.t*.3+i/60*3)%1);return[Math.cos(a)*(6+i%5)+Math.sin(i)*f,.5+f*10,Math.sin(a)*(6+i%5)];});
 }};
}

// ===== ENV: Butlerian Jihad - machine city, ruins, army, vault, broken machine =====
export function jihad(M){
 const g=new THREE.Group(),B=new Builder(),G=new Glow(),R=rng(97);
 const sky=new THREE.Mesh(new THREE.SphereGeometry(5500,24,12),new THREE.MeshBasicMaterial({map:tex(4,128,(c2,w,h)=>{const gr=c2.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a2624');gr.addColorStop(.5,'#6a5a50');gr.addColorStop(.6,'#a86a40');gr.addColorStop(1,'#1a1614');c2.fillStyle=gr;c2.fillRect(0,0,w,h);}),side:THREE.BackSide,fog:false}));g.add(sky);
 const gt=tex(256,256,(c2,w,h)=>{c2.fillStyle='#3a3530';c2.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=40+R()*40|0;c2.fillStyle=`rgba(${v},${v-4},${v-8},.5)`;c2.fillRect(R()*w,R()*h,2+R()*8,2+R()*5);}},[80,80]);
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),new THREE.MeshStandardMaterial({map:gt,roughness:1}));gr.rotation.x=-PI/2;g.add(gr);
 // machine city
 for(let i=0;i<24;i++){const x=(R()-.5)*900,z=-220-R()*500,h=90+R()*330,rb=14+R()*20;
  B.add(new THREE.CylinderGeometry(rb*.45,rb,h,6),'dark',{p:[x,h/2,z],c:0x4a4a52,uv:6});
  for(let y=15;y<h-10;y+=22)B.add(new THREE.TorusGeometry(rb*.9*(1-y/h*.55),1.2,5,6),'hull',{p:[x,y,z],r:[PI/2,0,0],c:0x5a5a64});
  for(let k=0;k<Math.floor(h/30);k++){const y=20+k*28,rr=rb*(1-y/h*.55);B.box([x+rr*.9,y,z+rr*.5],[.8,6,.8],'emit',0xff3a20,{k:2});}
  G.add([x,h+6,z],0xff3a20,16);}
 B.add(new THREE.CylinderGeometry(26,60,540,8),'dark',{p:[0,270,-450],c:0x3a3a42,uv:8});
 for(let y=30;y<500;y+=40)B.add(new THREE.TorusGeometry(48-y*.07,2.2,6,8),'hull',{p:[0,y,-450],r:[PI/2,0,0],c:0x5a5a64});
 B.add(new THREE.TorusGeometry(14,3,8,24),'emit',{p:[0,470,-420],c:0xff3020,k:2.4});G.add([0,470,-415],0xff2a10,160);
 for(let i=0;i<30;i++){const a=R()*PI*2,x=Math.cos(a)*(60+R()*300),z=-300-Math.abs(Math.sin(a))*300;B.beam([x,60+R()*120,z],[x+(R()-.5)*160,60+R()*120,z+(R()-.5)*60],1.5,'dark',0x4a4a52);}
 // ruins
 for(let i=0;i<22;i++){const x=(R()-.5)*160,z=-30+R()*130,h=4+R()*14;B.add(new THREE.CylinderGeometry(1.1,1.3,h,10),'stone',{p:[x,h/2,z],c:0x5a554e,uv:2});if(R()<.5)B.box([x+2,h+.2,z],[5,1.2,1.6],'stone',0x5a554e,{r:[0,0,.3*(R()-.5)]});}
 for(let i=0;i<5;i++){const x=-60+i*30;B.add(new THREE.TorusGeometry(9,1.3,8,20,PI),'stone',{p:[x,5,-20-i*8],c:0x5a554e});B.box([x-9,2.5,-20-i*8],[2.2,5,2.2],'stone',0x5a554e);B.box([x+9,2.5,-20-i*8],[2.2,5,2.2],'stone',0x5a554e);}
 for(let i=0;i<260;i++)B.box([(R()-.5)*180,.5,-40+R()*160],[.6+R()*2,.5+R()*1.4,.6+R()*2],'stone',0x4a4640,{r:[R(),R(),R()]});
 // vault interior (x=900)
 const vx=900;B.box([vx,-.5,0],[40,1,70],'stone',0x4a443c,{uv:12});B.box([vx,10,0],[40,1,70],'dark',0x2a2622);
 for(const sx of[-1,1]){B.box([vx+sx*20,5,0],[1,10,70],'stone',0x5a544c,{uv:10});for(let z=-30;z<=30;z+=6){B.box([vx+sx*14,3.5,z],[3,7,2],'dark',0x2a2a30);for(let k=0;k<4;k++)B.box([vx+sx*12.3,1+k*1.5,z],[.5,1,1.4],'emit',k%2?0xff3a20:0x40a0ff,{k:1.6});}}
 for(let z=-30;z<=30;z+=10)for(const sx of[-1,1]){B.add(new THREE.CylinderGeometry(.8,.9,10,10),'stone',{p:[vx+sx*8,5,z],c:0x6a645a,uv:2});}
 G.add([vx,6,-20],0xff4a30,40);G.add([vx-10,5,10],0x4090ff,24);G.add([vx+10,5,25],0xff4a30,24);
 // broken machine (x=1300)
 const bx=1300;B.add(new THREE.CylinderGeometry(3.4,3.4,.8,32),'dark',{p:[bx,2,0],r:[PI/2.4,.2,0],c:0x3a3a42,uv:2});
 for(let k=0;k<18;k++){const a=k/18*PI*2;B.box([bx+Math.cos(a)*3.7,2+Math.sin(a)*3.7*.6,Math.sin(a)*3.7*.5],[.6,.7,.9],'dark',0x3a3a42,{r:[0,0,a]});}
 B.add(new THREE.SphereGeometry(1.6,16,12,0,PI*2,0,PI*.7),'dark',{p:[bx+1,3.2,1],r:[-1.2,0,0],c:0x2e2e36});
 B.add(new THREE.CircleGeometry(.7,16),'emit',{p:[bx+1.1,3.4,2.3],c:0xff2a1a,k:1.2});G.add([bx+1.1,3.4,2.6],0xff2a1a,2.4);
 for(let i=0;i<14;i++)B.beam([bx+(R()-.5)*2,1+R()*2,(R()-.5)*3],[bx+(R()-.5)*7,.2+R()*3,(R()-.5)*7],.06+R()*.06,'dark',0x222222);
 for(let i=0;i<40;i++)B.box([bx+(R()-.5)*9,.2+R()*.5,(R()-.5)*9],[.2+R()*.8,.15+R()*.3,.2+R()*.8],'dark',0x3a3a42,{r:[R(),R(),R()]});
 g.add(B.build(M));
 // collapsing tower
 const tw=[];const twm=M.solid(0x4a4a52,.7,.5);
 for(let k=0;k<10;k++){const m=new THREE.Mesh(new THREE.CylinderGeometry(7-k*.3,7.5-k*.3,26,6),twm);m.position.set(60,13+k*26,-260);m.userData.k=k;g.add(m);tw.push(m);}
 // debris
 const NB=100,deb=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),twm,NB);deb.frustumCulled=false;g.add(deb);const dv=[];for(let i=0;i<NB;i++)dv.push({v:[(R()-.5)*30,5+R()*30,(R()-.5)*20],s:.8+R()*3,o:[R()-.5,R()*200,R()-.5],r:[R()*3,R()*3]});
 // army
 const AB=new Builder();AB.add(new THREE.CapsuleGeometry(.24,.7,3,6),'a',{p:[0,1.0,0]});AB.add(new THREE.SphereGeometry(.13,6,5),'a',{p:[0,1.62,0]});AB.add(new THREE.CapsuleGeometry(.09,.7,3,5),'a',{p:[-.12,.4,0]});AB.add(new THREE.CapsuleGeometry(.09,.7,3,5),'a',{p:[.12,.4,0]});AB.add(new THREE.BoxGeometry(.06,.1,1),'a',{p:[.25,1.1,.35]});
 const NA=170,army=new THREE.InstancedMesh(AB.geometry('a'),new THREE.MeshStandardMaterial({roughness:.8}),NA);army.frustumCulled=false;g.add(army);
 const ab=[],ac=[0x6a6a60,0x5a5448,0x4a4a4a,0x6a5a48];
 for(let i=0;i<NA;i++){ab.push([(R()-.5)*90+(i%3-1)*8,0,60-R()*170,R()*6]);army.setColorAt(i,new THREE.Color(ac[i%4]));}
 // smoke + fire
 const plumes=[[-40,0,-120],[60,0,-250],[-100,0,-200],[20,0,-60]],NS=50;
 const sg=new THREE.BufferGeometry(),sp=new Float32Array(plumes.length*NS*3),sc=new Float32Array(plumes.length*NS*3),sz=new Float32Array(plumes.length*NS),sa=new Float32Array(plumes.length*NS);
 for(let i=0;i<plumes.length*NS;i++){sc[i*3]=sc[i*3+1]=sc[i*3+2]=.16+R()*.08;}
 sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('aCol',new THREE.BufferAttribute(sc,3));sg.setAttribute('aSize',new THREE.BufferAttribute(sz,1));sg.setAttribute('aA',new THREE.BufferAttribute(sa,1));
 const smoke=new THREE.Points(sg,smokeMat);smoke.frustumCulled=false;g.add(smoke);
 const fires=[[-40,1,-120],[60,1,-250],[-100,1,-200],[20,1,-60],[bx,1,0],[vx-10,.5,10]],fg=new Glow();fires.forEach(f=>fg.add(f,0xff7a20,14));const fire=fg.build();g.add(fire);
 const sold=[0,1,2,3,4,5].map(i=>{const h=human(M,{kind:'soldier',seed:i+50,uni:0x3a3a36});h.g.position.set(vx-3+(i%3)*2.2,0,34+Math.floor(i/3)*-2.5);h.g.rotation.y=PI;g.add(h.g);return h;});
 const dl=new THREE.Group(),dm=M.solid(0x3a3a42,.8,.5);for(const s of[-1,1]){const d=mesh(new THREE.BoxGeometry(9,9.5,1.2),dm,[s*4.5,5,0],dl);}dl.position.set(vx,0,-32);g.add(dl);
 const spark=new Glow();for(let i=0;i<20;i++)spark.add([0,0,0],0xffe0a0,.5);const sparks=spark.build();g.add(sparks);
 return{g,update(c){
  const s=c.scene===11?c.u:0;
  // tower collapse
  tw.forEach(m=>{const k=m.userData.k,ts=.28+(9-k)*.02,p=clamp((c.u-ts)/.35),e=p*p;m.position.set(60+e*(18+k*2)*(k%2?1:-.6),13+k*26-e*(k*26*.9),-260+e*10);m.rotation.set(e*.5*(k%2?1:-1),0,e*1.1*(k%2?1:-1)*(k+1)*.12);});
  const tt=Math.max(0,(c.u-.3))*14;
  for(let i=0;i<NB;i++){const d=dv[i];const y=Math.max(.5,100+d.o[1]*.3+d.v[1]*tt-4.9*tt*tt);dummy.position.set(60+d.o[0]*30+d.v[0]*tt,tt>0?y:-50,-260+d.o[2]*20+d.v[2]*tt);dummy.scale.setScalar(d.s);dummy.rotation.set(d.r[0]*tt*.3,d.r[1]*tt*.3,0);dummy.updateMatrix();deb.setMatrixAt(i,dummy.matrix);}
  dummy.scale.setScalar(1);deb.instanceMatrix.needsUpdate=true;
  // army
  for(let i=0;i<NA;i++){const a=ab[i],z=a[2]-c.t*.9%1*0-(c.t-c.S[10])*2.2*(1+((i%5)-2)*.05),w=c.t*5+a[3];dummy.position.set(a[0],Math.abs(Math.sin(w))*.07,z);dummy.rotation.set(0,PI,0);dummy.scale.setScalar(1);dummy.updateMatrix();army.setMatrixAt(i,dummy.matrix);}
  army.instanceMatrix.needsUpdate=true;if(army.instanceColor)army.instanceColor.needsUpdate=true;
  // smoke
  plumes.forEach((pl,q)=>{for(let j=0;j<NS;j++){const i=q*NS+j,f=(j/NS+c.t*.04)%1;sp[i*3]=pl[0]+Math.sin(j*5.3+q)*6*f+f*f*40;sp[i*3+1]=f*90;sp[i*3+2]=pl[2]+Math.cos(j*3.1)*5*f;sz[i]=8+f*55;sa[i]=(f<.1?f*10:1-f)*.55;}});
  sg.attributes.position.needsUpdate=true;sg.attributes.aSize.needsUpdate=true;sg.attributes.aA.needsUpdate=true;
  setSizes(fire,i=>12+8*Math.sin(Math.floor(c.t*12)*7.3+i*3.1));
  c.L.p1.intensity*=.8+.2*Math.sin(Math.floor(c.t*14)*5.1);
  // vault: soldiers enter, door seals
  const e=E.smooth(sstep(0,.7,c.sp));sold.forEach((h,i)=>{h.g.position.z=lerp(34+Math.floor(i/3)*-2.5,-8+Math.floor(i/3)*-2.5,c.scene===11&&c.shot===4?e:0);h.pose('walkRifle',c.t+i,{speed:.7});});
  const seal=c.scene===11&&c.shot===5?E.inOut(c.sp):0;dl.children[0].position.x=lerp(-9,-4.5,seal);dl.children[1].position.x=lerp(9,4.5,seal);
  setPos(sparks,i=>[vx+(Math.sin(i*9+c.t*20)*.8)*(1-seal)*0+Math.sin(i*9+Math.floor(c.t*20))*1.2,5+Math.sin(i*5.3+c.t*15)*.9,-31]);
  sparks.visible=seal>.55&&seal<1;
 }};
}
