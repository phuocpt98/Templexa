// Hạt sáng và đèn ước. Kích thước theo mét.
import * as T from 'three';
import {NHE} from './cau-hinh.js';
import {veCanvas} from './do-hoa.js';
/** Đốm sáng mềm, dùng chung cho hạt, đèn, hào quang. Đừng dispose. */
export const tia=veCanvas(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.3,'#ffe9a0');r.addColorStop(1,'#ffb02000');g.fillStyle=r;g.fillRect(0,0,64,64)});
const NH=260,TL=.4; // TL: quy quãng bay của bản 02 về mét
/** -> {nhom, ban(n, v3, luc), denUoc(v3), capNhat(dt,t), huy()} */
export function taoHieuUng(){const nhom=new T.Group(),vt=new Float32Array(NH*3),co=new Float32Array(NH),bay=Array.from({length:NH},()=>({x:0,y:0,z:0,s:0}));let ke=0,con=0;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(vt,3));g.setAttribute('aS',new T.BufferAttribute(co,1));
  const m=new T.PointsMaterial({map:tia,size:.34*TL,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:'#ffcf5a'});
  m.onBeforeCompile=s=>{s.vertexShader='attribute float aS;\n'+s.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size*aS;')};
  const hat=new T.Points(g,m);hat.frustumCulled=false;hat.visible=false;nhom.add(hat);
  const den=new T.Sprite(new T.SpriteMaterial({map:tia,color:'#ffdf8a',transparent:true,blending:T.AdditiveBlending,depthWrite:false}));den.visible=false;nhom.add(den);
  const goc=new T.Vector3();let tDen=0;
  return{nhom,
    ban(n,p,luc=1){if(NHE)n=Math.ceil(n/4);for(let k=0;k<n;k++){const i=ke++%NH,a=Math.random()*6.283,r=Math.random();vt[i*3]=p.x+Math.cos(a)*r*.5*TL;vt[i*3+1]=p.y;vt[i*3+2]=p.z+Math.sin(a)*r*.5*TL;const l=luc*TL*(NHE?.4:1);bay[i]={x:Math.cos(a)*r*1.5*l,y:(1+Math.random()*2.4)*l,z:Math.sin(a)*r*1.5*l,s:1.3+Math.random()*1.3}}con=2.7;hat.visible=true},
    denUoc(p){goc.copy(p);tDen=0;den.position.copy(p);den.material.opacity=1;den.visible=true},
    capNhat(dt){
      if(hat.visible){con-=dt;for(let i=0;i<NH;i++){const q=bay[i];if(q.s>0){q.s-=dt;q.y-=dt*.9*TL;vt[i*3]+=q.x*dt;vt[i*3+1]+=q.y*dt;vt[i*3+2]+=q.z*dt;co[i]=Math.max(0,Math.min(1,q.s))}else co[i]=0}g.attributes.position.needsUpdate=g.attributes.aS.needsUpdate=true;if(con<=0)hat.visible=false}
      if(den.visible){tDen+=dt;const t=tDen,w=NHE?0:1;den.position.set(goc.x+Math.sin(t*1.4)*.2*w,goc.y+t*.75,goc.z);den.scale.setScalar(.4+Math.sin(t*9)*.03*w);den.material.opacity=Math.max(0,1-Math.max(0,t-3)/1.5);if(t>4.6)den.visible=false}},
    huy(){nhom.removeFromParent();g.dispose();m.dispose();den.material.dispose()}}}
