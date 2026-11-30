import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {makeMats,glowMat,smokeMat,E,clamp,lerp} from './lib.js';
import {space,fleet,dock,hold,corridor,control} from './envsA.js';
import {warroom,council,chamber} from './envsB.js';
import {facility,port,lab,jihad} from './envsC.js';

const cfg=await (await fetch('./scenes.json')).json();
const W=window.innerWidth,H=window.innerHeight;
// GitHub runners render WebGL in software: draw at 2/3 resolution, the page scales the canvas to full frame (keeps the render inside the 60 min limit)
const RS=2/3,RW=Math.round(W*RS),RH=Math.round(H*RS);
const renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:false,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(RW,RH,false);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();
scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),0.04).texture;
const cam=new THREE.PerspectiveCamera(40,W/H,0.05,20000);
const L={hemi:new THREE.HemisphereLight(0xffffff,0x222222,1),key:new THREE.DirectionalLight(0xffffff,0),p1:new THREE.PointLight(0xffffff,0,50,2),p2:new THREE.PointLight(0xffffff,0,50,2)};
scene.add(L.hemi,L.key,L.key.target,L.p1,L.p2);
const M=makeMats();M.eyeTex.repeat.set(2,1);M.eyeTex.offset.set(-.5,0);

const builders={space,fleet,dock,hold,corridor,control,warroom,council,chamber,facility,port,lab,jihad};
const envs={};
for(const k in builders){
 try{envs[k]=builders[k](M);}catch(e){console.error('[env '+k+']',e.message,e.stack);envs[k]={g:new THREE.Group(),update(){}};}
 envs[k].g.visible=false;scene.add(envs[k].g);
}

const T=window.__TIMING||null;
const est=s=>.6+s.split(/\s+/).length/2.5;
const D=TXT.map((s,i)=>(T&&T[i])||est(s));
const S=[];{let cs=.5;D.forEach((d,i)=>{S.push({t0:i===0?0:cs,t1:cs+d});cs+=d;});}
const starts=S.map(s=>s.t0);starts.push(S[S.length-1].t1);
const CALM=.5,startsCalm=starts.map(x=>x*CALM);

function look(name){
 const k=cfg.looks[name]||cfg.looks.space;
 scene.background=new THREE.Color(k.bg||0);scene.fog=k.fog?new THREE.FogExp2(k.fog[0],k.fog[1]):null;
 L.hemi.color.set(k.hemi[0]);L.hemi.groundColor.set(k.hemi[1]);L.hemi.intensity=k.hemi[2];
 L.key.color.set(k.key?k.key.c:0xffffff);L.key.intensity=k.key?k.key.i:0;if(k.key)L.key.position.set(...k.key.p);
 ['p1','p2'].forEach(n=>{const o=k[n],p=L[n];if(o){p.color.set(o.c);p.intensity=o.i;p.position.set(...o.p);p.distance=o.d||0;}else p.intensity=0;});
 renderer.toneMappingExposure=k.exp||1;scene.environmentIntensity=k.envI===undefined?.3:k.envI;
}

const v3=a=>new THREE.Vector3(a[0],a[1],a[2]);
const mix=(a,b,e)=>[lerp(a[0],b[0],e),lerp(a[1],b[1],e),lerp(a[2],b[2],e)];
function camAt(sh,sp){
 const e=(E[sh.ease||'smooth']||E.smooth)(sp);let p,tg,f,roll=0;
 if(sh.orbit){const o=sh.orbit,a=lerp(o.a0,o.a1,e)*Math.PI/180,r=lerp(o.r0,o.r1,e);p=[o.c[0]+Math.sin(a)*r,lerp(o.y0,o.y1,e),o.c[2]+Math.cos(a)*r];tg=mix(o.t0,o.t1,e);f=lerp(o.f0,o.f1,e);}
 else if(sh.path){if(!sh._cp){sh._cp=new THREE.CatmullRomCurve3(sh.path.map(v3));sh._cl=new THREE.CatmullRomCurve3(sh.look.map(v3));}p=sh._cp.getPoint(e).toArray();tg=sh._cl.getPoint(e).toArray();f=lerp(sh.f0,sh.f1,e);}
 else{p=mix(sh.from.p,sh.to.p,e);tg=mix(sh.from.t,sh.to.t,e);f=lerp(sh.from.f,sh.to.f,e);roll=lerp(sh.from.roll||0,sh.to.roll||0,e);}
 return{p,tg,f,roll};
}

const $=id=>document.getElementById(id);
const hook=$('hook'),cap=$('cap'),fade=$('fade');
let errOnce=false;
window.render=t=>{
 let si=S.findIndex(s=>t<s.t1);if(si<0)si=S.length-1;
 const sc=cfg.scenes[si],s=S[si],u=clamp((t-s.t0)/(s.t1-s.t0));
 const ws=sc.shots.map(x=>x.w),sum=ws.reduce((a,b)=>a+b,0);
 let acc=0,k=0;for(let j=0;j<ws.length;j++){k=j;if(u*sum<acc+ws[j]||j===ws.length-1)break;acc+=ws[j];}
 const sh=sc.shots[k],sp=clamp((u*sum-acc)/ws[k]);
 const dur=ws[k]/sum*(s.t1-s.t0),t0=s.t0+acc/sum*(s.t1-s.t0),dt=Math.max(0,t-t0);
 const c0=camAt(sh,sp);
 cam.fov=c0.f;cam.updateProjectionMatrix();cam.position.set(...c0.p);
 const r=c0.roll*Math.PI/180;cam.up.set(Math.sin(r),Math.cos(r),0);cam.lookAt(...c0.tg);cam.updateMatrixWorld();
 for(const n in envs)envs[n].g.visible=(n===sh.env);
 look(sh.look||sh.env);
 glowMat.uniforms.uScale.value=smokeMat.uniforms.uScale.value=RH/(2*Math.tan(c0.f*Math.PI/360));
 try{envs[sh.env].update({t:t*CALM,u,sp,dt:dt*CALM,dur,scene:si+1,shot:sh.idx!==undefined?sh.idx:k,cam,L,S:startsCalm});}catch(e){if(!errOnce){console.error('[update '+sh.env+']',e.message,e.stack);errOnce=true;}}
 if(sh.env==='jihad'||sh.env==='hold')look(sh.look||sh.env);
 renderer.render(scene,cam);
 const F=sh.fade||0;let o=0;
 if(F>0&&dt<F)o=1-dt/F;
 const nx=sc.shots[k+1];if(nx&&nx.fade&&dur-dt<nx.fade*.5)o=Math.max(o,1-(dur-dt)/(nx.fade*.5));
 if(sh.fadeOut){const rem=(s.t1-t);if(rem<sh.fadeOut)o=Math.max(o,1-rem/sh.fadeOut);}
 fade.style.background=(F>0&&dt<F?sh.fadeColor:nx&&nx.fade&&dur-dt<nx.fade*.5?nx.fadeColor:null)||'#000';
 fade.style.opacity=o.toFixed(3);
 let txt='',kind='';for(const ov of(sc.overlay||[])){if(u>=ov.a&&u<=ov.b){const a=Math.min(1,(u-ov.a)/.05,(ov.b>=1?1:(ov.b-u)/.05));hook.style.opacity=clamp(a).toFixed(2);txt=ov.text;kind=ov.kind;}}
 if(txt){hook.className=kind;hook.innerHTML=txt.split('|').join('<br>');}else hook.style.opacity=0;
 cap.textContent=TXT[si];
 return null;
};
window.__ready=true;
