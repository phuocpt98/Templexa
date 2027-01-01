// Đồ họa dùng chung: vật liệu hoạt hình, viền, đá loang lổ, họa tiết. Người ráp giữ file này.
import * as T from 'three';
import {MAU,TAN_DA} from './cau-hinh.js';
const buoc=new T.DataTexture(new Uint8Array([150,205,255]),3,1,T.RedFormat);buoc.minFilter=buoc.magFilter=T.NearestFilter;buoc.needsUpdate=true;
/** Vật liệu hoạt hình 3 nấc sáng. */
export const toon=(mau,o={})=>new T.MeshToonMaterial({color:mau,gradientMap:buoc,...o});
const dsVien=new Map();
/** Vật liệu viền, dày tính theo đơn vị của hình (chưa nhân scale). Dùng chung, đừng dispose. */
export function vien(day=.018,mau=MAU.vien){const k=day+mau;if(!dsVien.has(k)){const m=new T.MeshBasicMaterial({color:mau,side:T.BackSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*'+day.toFixed(4)+';')};m.customProgramCacheKey=()=>'vien'+day;dsVien.set(k,m)}return dsVien.get(k)}
/** Thêm một khối vào cha, có bóng; dayVien=0 thì không viền. */
export function khoi(hinh,vatLieu,cha,dayVien=.018){const o=new T.Mesh(hinh,vatLieu);o.castShadow=o.receiveShadow=true;if(dayVien){const v=new T.Mesh(hinh,vien(dayVien));v.userData.vien=1;o.add(v)}cha?.add(o);return o}
export function veCanvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
/** Màu loang dùng chung cho mọi vật bằng đá cổ. */
export const uDa={reu:{value:new T.Color(MAU.reu)},toi:{value:new T.Color(MAU.vet_o)},sang:{value:new T.Color(MAU.dia_y)}};
const NHIEU=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+3.)*.29+n3(p*4.3+9.)*.16;}
vec3 loang(vec3 c,vec3 p,float m){float a=fb(p*1.15+4.),b=fb(p*1.9+21.),d=fb(p*6.5+40.);c=mix(c,uToi,smoothstep(.53,.6,b)*.34*m);c=mix(c,uReu,smoothstep(.53,.59,a)*.62*m);c=mix(c,uSangD,smoothstep(.64,.69,d)*.6*m);return mix(c,uToi,smoothstep(.7,.75,1.-d)*.3*m);}`;
/** Đá cổ loang lổ. muc 0..1; tan = tần số hoa loang trên mét; mai={uSang,uSong,uNet} cho mai rùa phát sáng theo uv. Chạy được với InstancedMesh. */
export function da(mau,{muc=1,tan=TAN_DA,mai=null,...o}={}){const m=toon(mau,o);m.customProgramCacheKey=()=>'da'+muc+'_'+tan+(mai?'mai':'');m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uReu:uDa.reu,uToi:uDa.toi,uSangD:uDa.sang},mai||{});
  s.vertexShader='varying vec3 vP;'+(mai?'varying vec2 vM;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 pTG=vec4(position,1.);\n#ifdef USE_INSTANCING\npTG=instanceMatrix*pTG;\n#endif\nvP=(modelMatrix*pTG).xyz*'+tan.toFixed(3)+';'+(mai?'vM=uv;':''));
  let f=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=loang(diffuseColor.rgb,vP,'+muc.toFixed(2)+');'+(mai?'float net=texture2D(uNet,vM).r;diffuseColor.rgb=mix(diffuseColor.rgb,uToi,net*.3);':''));
  if(mai)f=f.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat vr=length(vM-.5)*2.;float lan=1.-smoothstep(uSong*1.1-.2,uSong*1.1+.03,vr);totalEmissiveRadiance+=vec3(1.,.62,.13)*uSang*lan*(.1+1.5*net);');
  s.fragmentShader='varying vec3 vP;uniform vec3 uReu,uToi,uSangD;'+(mai?'varying vec2 vM;uniform sampler2D uNet;uniform float uSang,uSong;':'')+'\n'+NHIEU+'\n'+f};return m}
/* Họa tiết vẽ trên canvas 2D */
export const canh=(g,x,y,a,r1,r2,w)=>{const c=Math.cos(a),s=Math.sin(a),p=(u,v)=>[x+c*u-s*v,y+s*u+c*v];g.beginPath();g.moveTo(...p(r1,0));g.bezierCurveTo(...p(r1+(r2-r1)*.25,w),...p(r1+(r2-r1)*.75,w*1.1),...p(r2,0));g.bezierCurveTo(...p(r1+(r2-r1)*.75,-w*1.1),...p(r1+(r2-r1)*.25,-w),...p(r1,0));g.closePath()};
export const xoan=(g,x,y,r,d,a0=0,v=10)=>{g.beginPath();for(let t=0;t<v;t+=.18){const k=r*(1-t/(v*1.12));g.lineTo(x+d*Math.cos(t+a0)*k,y+Math.sin(t+a0)*k)}g.stroke()};
export function hoaBaoTien(g,x,y,r,nen,net){g.lineWidth=Math.max(2,r*.055);
  for(const[n,r1,r2,w,l]of[[10,.5,1,.2,0],[8,.3,.76,.19,.3],[5,.1,.48,.2,0]])for(let i=0;i<n;i++){canh(g,x,y,(i+l)/n*Math.PI*2-Math.PI/2,r*r1,r*r2,r*w);g.fillStyle=nen;g.fill();g.strokeStyle=net;g.stroke()}
  g.beginPath();g.arc(x,y,r*.17,0,7);g.fillStyle=nen;g.fill();g.stroke()}
export function dayHoa(g,diem,r,nen,net){ // dây lá uốn qua các điểm, mỗi điểm một bông
  for(let i=0;i<diem.length-1;i++){const[a,b]=diem[i],[c,d]=diem[i+1],mx=(a+c)/2,my=(b+d)/2,L=Math.hypot(c-a,d-b),nx=-(d-b)/L,ny=(c-a)/L,k=i%2?1:-1;g.strokeStyle=net;g.lineWidth=r*.13;g.beginPath();g.moveTo(a,b);g.bezierCurveTo(a+(c-a)*.3+nx*r*k*1.1,b+(d-b)*.3+ny*r*k*1.1,a+(c-a)*.7-nx*r*k*1.1,b+(d-b)*.7-ny*r*k*1.1,c,d);g.stroke();
    const g0=Math.atan2(d-b,c-a);g.lineWidth=r*.05;for(const[e,f]of[[.9,1],[-.9,-1],[2.3,1],[-2.3,-1]]){canh(g,mx,my,g0+e,r*.12,r*.78,r*.17);g.fillStyle=nen;g.fill();g.strokeStyle=net;g.stroke()}}
  for(const[x,y]of diem)hoaBaoTien(g,x,y,r,nen,net)}
/** Ống uốn theo các điểm; thon=true thì nhọn dần (râu, mày). */
export const ong=(ds,r,m,cha,thon=false)=>{const c=new T.CatmullRomCurve3(ds.map(d=>d.isVector3?d:new T.Vector3(...d))),n=36,h=10,g=new T.TubeGeometry(c,n,r,h,false);if(thon){const p=g.attributes.position;for(let i=0;i<=n;i++){const q=c.getPointAt(i/n),t=i/n,k=Math.max(.04,Math.pow(Math.sin(Math.PI*Math.min(1,.12+t*.88)),.6)*(1-t*.35));for(let j=0;j<=h;j++){const e=i*(h+1)+j;p.setXYZ(e,q.x+(p.getX(e)-q.x)*k,q.y+(p.getY(e)-q.y)*k,q.z+(p.getZ(e)-q.z)*k)}}g.computeVertexNormals()}const o=new T.Mesh(g,m);cha.add(o);return o};

/* Khoét: cột, tường, mái đứng chắn giữa camera và vật đang nhìn thì mờ dần thành chấm rồi biến mất trong một vùng bầu dục. */
export const uKhoet={tam:{value:new T.Vector4(0,0,0,0)},ban:{value:new T.Vector2(1,1)}}; // tam: x,y px khung vẽ; z độ sâu (m); w mức 0..1
export function khoet(m,goc=m){const truoc=goc.onBeforeCompile,khoa=goc.customProgramCacheKey.call(goc);m.customProgramCacheKey=()=>khoa+'khoet';
  m.onBeforeCompile=(s,r)=>{truoc.call(goc,s,r);s.uniforms.uKTam=uKhoet.tam;s.uniforms.uKBan=uKhoet.ban;
    s.fragmentShader='uniform vec4 uKTam;uniform vec2 uKBan;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
if(uKTam.w>.001&&1./gl_FragCoord.w<uKTam.z){float rk=length((gl_FragCoord.xy-uKTam.xy)/uKBan),hat=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy*.5),vec2(.06711056,.00583715))));if(smoothstep(.8,1.2,rk)+(1.-uKTam.w)<hat*.98+.01)discard;}`)};return m}
