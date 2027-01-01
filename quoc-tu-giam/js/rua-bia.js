// Rùa đội bia: bản kỹ (một con, gần) và bản nhẹ (cả vườn, vẽ gộp). Hai bản dựng từ cùng một bộ hình
// nên đổi chỗ không lệch. Hình dựng theo đơn vị bản 02, nhân TI_LE_RUA khi đặt vào cảnh.
import * as T from 'three';
import {MAU,TI_LE_RUA,NHE} from './cau-hinh.js';
import {toon,da,veCanvas,canh,xoan,dayHoa} from './do-hoa.js';

const PI=Math.PI, DAY_VIEN=.018;
export const mem=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
/* ---------- Dựng khối và gộp ---------- */
/** Thêm khối vào cha; coVien=true thì gop() sinh thêm viền. */
export const kh=(hinh,vl,cha,coVien=true)=>{const o=new T.Mesh(hinh,vl);o.userData.vien=coVien;cha.add(o);return o};
/** Ống uốn như trong do-hoa.js nhưng chọn được số đoạn. */
export function ongN(ds,r,vl,cha,{thon=false,n=14,h=7,vien=false}={}){const c=new T.CatmullRomCurve3(ds.map(d=>d.isVector3?d:new T.Vector3(...d))),g=new T.TubeGeometry(c,n,r,h,false);
  if(thon){const p=g.attributes.position;for(let i=0;i<=n;i++){const t=i/n,q=c.getPointAt(t),k=Math.max(.04,Math.pow(Math.sin(PI*Math.min(1,.12+t*.88)),.6)*(1-t*.35));for(let j=0;j<=h;j++){const e=i*(h+1)+j;p.setXYZ(e,q.x+(p.getX(e)-q.x)*k,q.y+(p.getY(e)-q.y)*k,q.z+(p.getZ(e)-q.z)*k)}}g.computeVertexNormals()}
  return kh(g,vl,cha,vien)}
const _v=new T.Vector3(),_m3=new T.Matrix3();
function noi(ds){ // [[hình, ma trận, độ phình]] -> một hình
  let nv=0,ni=0;for(const[g]of ds){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),U=new Float32Array(nv*2),C=new Float32Array(nv*3).fill(1),I=new(nv>65535?Uint32Array:Uint16Array)(ni);let v=0,k=0;
  for(const[g,m,ph]of ds){const{position:p,normal:n,uv:u,color:c}=g.attributes;_m3.getNormalMatrix(m);
    for(let i=0;i<p.count;i++){_v.fromBufferAttribute(p,i);if(ph)_v.addScaledVector({x:n.getX(i),y:n.getY(i),z:n.getZ(i)},ph);_v.applyMatrix4(m).toArray(P,(v+i)*3);_v.fromBufferAttribute(n,i).applyMatrix3(_m3).normalize().toArray(N,(v+i)*3);if(u){U[(v+i)*2]=u.getX(i);U[(v+i)*2+1]=u.getY(i)}if(c)for(let j=0;j<3;j++)C[(v+i)*3+j]=c.getComponent(i,j)}
    const q=g.index?g.index.count:p.count;for(let i=0;i<q;i++)I[k+i]=v+(g.index?g.index.getX(i):i);v+=p.count;k+=q}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('color',new T.BufferAttribute(C,3));g.setIndex(new T.BufferAttribute(I,1));return g}
/** Gộp mọi khối cùng vật liệu trong nhóm. Nhóm con có userData.dong (cử động riêng) và sprite được giữ lại. */
export function gop(goc,vlVien){const moi=new T.Group(),xo=new Map(),bo=(vl,x)=>{xo.has(vl)||xo.set(vl,[]);xo.get(vl).push(x)};
  moi.name=goc.name;moi.position.copy(goc.position);moi.quaternion.copy(goc.quaternion);moi.scale.copy(goc.scale);
  const di=(o,m)=>{for(const c of[...o.children]){c.updateMatrix();const mc=m.clone().multiply(c.matrix);
    if(c.isSprite||c.userData.dong){const n=c.isSprite?c:gop(c,vlVien);mc.decompose(n.position,n.quaternion,n.scale);moi.add(n)}
    else{if(c.isMesh){bo(c.material,[c.geometry,mc,0]);if(c.userData.vien)bo(vlVien,[c.geometry,mc,DAY_VIEN])}di(c,mc)}}};
  di(goc,new T.Matrix4());for(const[vl,ds]of xo)moi.add(new T.Mesh(noi(ds),vl));return moi}
const nhomDong=(ten,cha)=>{const g=new T.Group();g.name=ten;g.userData.dong=true;cha.add(g);return g};

/* ---------- Hình rùa ---------- */
const A=2.12,B=2.3;
export function hinhMai(nr=44,na=84){const cv=new T.CatmullRomCurve3([[0,.82],[.22,.8],[.45,.71],[.65,.55],[.8,.36],[.9,.24],[.97,.2],[1.015,.165],[1.02,.1],[.97,.04],[.8,0],[.4,-.02],[0,-.02]].map(p=>new T.Vector3(p[0],p[1],0))),p=[],uv=[],ix=[];
  for(let i=0;i<=nr;i++){const q=cv.getPoint(i/nr),r0=Math.max(0,q.x);for(let j=0;j<=na;j++){const t=j/na*PI*2,song=1+r0*r0*(.018*Math.sin(t*9+1)+.02*Math.cos(t*2)),r=r0*song,x=Math.cos(t),z=Math.sin(t);
    const song2=i<nr*.6?.05*Math.exp(-Math.pow(r0*x/.11,2))*(1-r0):0,go=.02*Math.sin(t*9+1)*r0**6;
    p.push(A*r*x*(1-.05*z*r0),q.y+song2+go,B*r*z);uv.push(.5+.5*r0*x*.98,.5+.5*r0*z*.98)}}
  for(let i=0;i<nr;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;if(i)ix.push(a,a+1,b);if(i<nr-1)ix.push(b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const n=g.attributes.normal,v=new T.Vector3();for(let i=0;i<=nr;i++){const a=i*(na+1),b=a+na;v.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}
  for(let j=0;j<=na;j++){n.setXYZ(j,0,1,0);n.setXYZ(nr*(na+1)+j,0,-1,0)}return g}
function maiNhe(canh_){ // lấy bớt điểm từ hình dày: đúng dáng, đúng pháp tuyến
  const na=canh_*5,nr=72,d=hinhMai(nr,na),hang=[0,12,23,33,48],{position:P,normal:N,uv:U}=d.attributes,p=[],n=[],u=[],ix=[],w=canh_+1;
  for(const i of hang)for(let j=0;j<w;j++){const e=i*(na+1)+j*5;p.push(P.getX(e),P.getY(e),P.getZ(e));n.push(N.getX(e),N.getY(e),N.getZ(e));u.push(U.getX(e),U.getY(e))}
  for(let i=0;i<hang.length-1;i++)for(let j=0;j<canh_;j++){const a=i*w+j,b=a+w;if(i)ix.push(a,a+1,b);ix.push(b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);return g}
const nan=(x,y,z)=>{const k=Math.pow(Math.max(z,0),1.4);return new T.Vector3(.74*x*(1-.42*k),(y>0?.56:.46)*y*(1-.34*k)+.05*k,1.06*z)};
/** Điểm trên mặt đầu theo góc ngang, dọc. */
export const tren=(a,b,nhich=1)=>nan(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(nhich);
function hinhDau(a,b){const g=new T.SphereGeometry(1,a,b),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const v=nan(p.getX(i),p.getY(i),p.getZ(i)),k=1-.42*mem((p.getY(i)-.3)/.55)*(1-.5*mem((-p.getZ(i)-.2)/.6));c.push(k,k,k*.97);p.setXYZ(i,v.x,v.y,v.z)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g} // đỉnh đầu sẫm vì được xoa nhiều
/** Đầu rùa. Nhóm mắt tên mo-1, mo1, nham-1, nham1 để chớp. V={da,hong,muc,trang}. */
export function dungDau(V,cha,k,coMay=true){const dau=nhomDong('dau',cha),n=k.nhe;
  const so=kh(hinhDau(...k.dau),V.da,dau);if(n)so.scale.setScalar(1.025);
  const mui=kh(new T.CylinderGeometry(.105,.17,.24,n?6:16,1,n),V.da,dau);mui.rotation.x=PI/2-.1;mui.position.set(0,.075,1.1);
  const chop=kh(n?new T.CircleGeometry(.108,6):new T.SphereGeometry(.108,14,10),V.da,dau,false);chop.position.set(0,.088,n?1.23:1.215);if(!n)chop.scale.z=.45;
  if(!n)for(const s of[-1,1]){const l=kh(new T.SphereGeometry(.03,8,6),V.muc,dau,false);l.scale.z=.5;l.position.set(s*.045,.1,1.255)}
  const mieng=[];for(let i=-10;i<=10;i++)mieng.push(tren(i/10*1.12,-.3+.3*Math.pow(Math.abs(i/10),2.2),n?1.03:1.004));ongN(mieng,n?.02:.015,V.muc,dau,{n:n?5:28,h:n?3:6});
  for(const s of[-1,1]){const p=tren(s*.78,.46,1),e=new T.Group();e.position.copy(p);e.lookAt(p.clone().add(new T.Vector3(s*.62,.3,.85)));dau.add(e);
    if(!n){const o=nhomDong('mo'+s,e),c=kh(new T.SphereGeometry(.145,18,12),V.muc,o,false);c.scale.set(.9,1,.45);kh(new T.SphereGeometry(.045,10,8),V.trang,o,false).position.set(-.035,.06,.055);kh(new T.SphereGeometry(.021,8,6),V.trang,o,false).position.set(.045,-.045,.058)}
    ongN([[-.12,.03,.01],[-.06,-.035,.05],[0,-.055,.06],[.06,-.035,.05],[.12,.03,.01]],n?.022:.015,V.muc,n?e:nhomDong('nham'+s,e),{n:n?4:12,h:n?3:6});
    if(n){kh(new T.CircleGeometry(.032,4),V.muc,dau,false).position.set(s*.045,.1,1.25);continue};
    if(coMay){const b=kh(new T.SphereGeometry(1,16,10),V.da,dau,false);b.position.copy(tren(s*.74,.8,.97));b.scale.set(.2,.06,.17);b.rotation.set(.2,s*.6,-s*.45)}
    const h=kh(new T.SphereGeometry(1,14,8),V.hong,dau,false);h.position.copy(tren(s*1.02,.02,.975));h.scale.set(.045,.075,.11);h.rotation.y=s*.15}
  return dau}
/** Mở mắt v 0..1 trên nhóm đầu đã gộp. */
export function timMat(dau){const mo=[-1,1].map(s=>dau.getObjectByName('mo'+s)),nham=[-1,1].map(s=>dau.getObjectByName('nham'+s));return v=>{for(const o of mo){o.scale.y=Math.max(v,.001);o.visible=v>.08}for(const o of nham)o.visible=v<=.25}}
/** Cổ tròn có nếp da. */
export const hinhCo=(r,thu,nep,tan,cao,hang,canh_,giam=0)=>{const d=[];for(let i=0;i<=hang;i++){const t=i/hang;d.push(new T.Vector2(r-thu*t+nep*Math.sin(t*tan)*(1-t*giam),t*cao))}return new T.LatheGeometry(d,canh_)};

/* ---------- Hình bia ---------- */
const W=1.2,CAO=2.28,VO=.66,PX=.27,PY0=.24,PY1=2.02,HH=CAO+W*VO;
const vom=(w,h,v=VO)=>{const s=new T.Shape();s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h);s.absellipse(0,h,w*.94,w*v,0,PI,false);s.lineTo(-w,h);s.lineTo(-w,0);return s};
const coLo=s=>{const l=new T.Path();l.moveTo(-W+PX,PY0);l.lineTo(-W+PX,PY1);l.lineTo(W-PX,PY1);l.lineTo(W-PX,PY0);l.lineTo(-W+PX,PY0);s.holes.push(l);return s};
const uvBia=g=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+W)/(2*W),p.getY(i)/HH);return g};
const tamKhung=c=>uvBia(new T.ShapeGeometry(coLo(vom(W,CAO)),c)),tamChu=()=>new T.PlaneGeometry(2*(W-PX),PY1-PY0).translate(0,(PY0+PY1)/2,0);

/** Dựng cả con ở tư thế nghỉ. V là bảng vật liệu theo vai. */
function dungRua(V,k){const g=new T.Group(),n=k.nhe;
  const mai=kh(n?maiNhe(k.mai):hinhMai(...k.mai),V.mai,g);mai.position.y=.44;
  const bung=kh(n?new T.SphereGeometry(1,10,2,0,PI*2,PI*.42,PI*.36):new T.SphereGeometry(1,28,12),V.da,g,false);bung.scale.set(A*.84,.3,B*.84);bung.position.y=.4;
  for(const[x,z,r,s]of[[-1.72,1.62,-.72,1.12],[1.72,1.62,.72,1.12],[-1.62,-1.72,-2.35,.95],[1.62,-1.72,2.35,.95]]){const c=new T.Group();
    const d=kh(n?new T.SphereGeometry(1.03,7,3,0,PI*2,0,PI*.74):new T.SphereGeometry(1,22,14),V.da,c);d.scale.set(.48,.34,.82);d.position.y=.06;
    const m=kh(n?new T.SphereGeometry(1.03,8,2,0,PI*2,0,PI*.58):new T.SphereGeometry(1,22,10),V.da,c,!n||z>0);m.scale.set(.62,.13,.48);m.position.set(0,-.13,.62);
    for(let i=-2;i<3;i++){const a=i*.36,v=kh(new T.ConeGeometry(.072,.3,n?3:8,1,n),V.vuot,c,false);v.position.set(Math.sin(a)*.62,-.14,.6+Math.cos(a)*.5);v.rotation.set(PI/2,0,-a)}
    c.position.set(x,.26*s,z);c.rotation.y=r;c.scale.setScalar(s);g.add(c)}
  const duoi=nhomDong('duoi',g);duoi.position.set(0,.3,-2.5);duoi.rotation.x=-PI/2-.15;kh(new T.ConeGeometry(.24,.8,n?5:14,1,n),V.da,duoi);
  const co=nhomDong('co',g);co.position.set(0,.5,1.62);co.rotation.x=1.2;co.scale.z=.86;kh(hinhCo(.62,.13,n?0:.035,34,1.35,n?1:30,n?8:28,.5),V.da,co);
  const dau=dungDau(V,g,k);dau.position.set(0,1.1,3.08);dau.rotation.x=-.06;
  const bia=new T.Group();bia.position.set(0,1.12,-.55);bia.scale.setScalar(1.13);g.add(bia);
  kh(new T.BoxGeometry(2.86,.3,1),V.bia,bia).position.y=.1;kh(new T.BoxGeometry(2.66,.16,.86),V.bia,bia).position.y=.32;
  if(n){ // thân và khung nổi trong một vỏ, mặt lõm là tấm riêng
    const s=vom(W+.04,CAO+.01),e=new T.ExtrudeGeometry(s,{depth:.535,bevelEnabled:false,curveSegments:8}),cv=new T.Group();cv.position.set(0,.4,-.25);bia.add(cv);
    const nx=e.groups.find(q=>q.materialIndex===1),ben=new T.BufferGeometry();for(const t of['position','normal','uv']){const a=e.attributes[t];ben.setAttribute(t,new T.BufferAttribute(a.array.slice(nx.start*a.itemSize,(nx.start+nx.count)*a.itemSize),a.itemSize))}
    kh(ben,V.bia,cv);const lung=kh(new T.ShapeGeometry(s,8),V.bia,cv);lung.rotation.y=PI;
    const truoc=new T.ShapeGeometry(coLo(vom(W+.04,CAO+.01)),8);kh(truoc,V.bia,cv,false).position.z=.535;
    const nap=new T.Mesh(new T.ShapeGeometry(s,8),V.vienRieng);nap.position.z=.535+DAY_VIEN;cv.add(nap);
    const lom=(w,h,x,y,ry,rx)=>{const o=kh(new T.PlaneGeometry(w,h),V.bia,cv,false);o.position.set(x,y,.4875);o.rotation.set(rx,ry,0)};const cy=(PY0+PY1)/2,hh=PY1-PY0,ww=2*(W-PX);
    lom(.095,hh,-W+PX,cy,PI/2,0);lom(.095,hh,W-PX,cy,-PI/2,0);lom(ww,.095,0,PY0,0,-PI/2);lom(ww,.095,0,PY1,0,PI/2);
    kh(new T.PlaneGeometry(ww,hh),V.bia,cv,false).position.set(0,cy,.44);
    const mk=kh(tamKhung(8),V.mat,bia,false);mk.position.set(0,.4,.289);const mc=kh(uvBia(tamChu()),V.mat,bia,false);mc.position.set(0,.4,.194)}
  else{const ex=(s,d,b,sg)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:sg,curveSegments:32});
    kh(ex(vom(W,CAO),.34,.05,3),V.bia,bia).position.set(0,.4,-.2);kh(ex(coLo(vom(W,CAO)),.06,.025,2),V.bia,bia,false).position.set(0,.4,.2);
    for(const[h,vl,z]of[[tamKhung(32),V.khung,.289],[tamChu(),V.chu,.194],[tamKhung(32),V.khungSang,.292],[tamChu(),V.chuSang,.197]])kh(h,vl,bia,false).position.set(0,.4,z)}
  return g}
const VAI=['da','mai','vuot','bia','vien','vienRieng','muc','trang','hong','khung','chu','khungSang','chuSang','mat'];
const MUC_KY={dau:[40,26],mai:[44,88]},MUC_NHE={nhe:true,dau:[12,7],mai:18};
const moc=()=>Object.fromEntries(VAI.map(v=>[v,{vai:v}]));
let _ky,_nhe;
/** Khuôn bản kỹ, dựng một lần rồi dùng chung. */
function khuonKy(){if(!_ky){const V=moc();_ky=gop(dungRua(V,MUC_KY),V.vien);_ky.traverse(o=>{if(o.isMesh)o.name=o.material.vai})}return _ky}
/** Hình bản nhẹ theo vai: {da,mai,bia,vien,mat,...}. */
function khuonNhe(){if(!_nhe){const V=moc();V.vienRieng=V.vien;const g=dungRua(V,MUC_NHE);g.traverse(o=>{o.userData.dong=false});
  _nhe={};for(const m of gop(g,V.vien).children)_nhe[m.material.vai]=m.geometry}return _nhe}

/* ---------- Họa tiết, chữ ---------- */
let _tx={};const motLan=(k,f)=>_tx[k]??=f();
const netMai=()=>motLan('mai',()=>{const t=veCanvas(1024,1024,(g,w)=>{g.fillStyle='#000';g.fillRect(0,0,w,w);g.strokeStyle='#fff';g.lineCap='round';const c=w/2;
  for(const[r,l]of[[452,5],[436,3]]){g.lineWidth=l;g.beginPath();g.arc(c,c,r,0,7);g.stroke()}
  for(let i=0;i<14;i++){const a=i/14*PI*2,x=c+Math.cos(a)*372,y=c+Math.sin(a)*372;g.lineWidth=6;xoan(g,x,y,44,i%2?1:-1,a,9);g.beginPath();g.arc(c,c,412,a-.15,a+.15);g.stroke()}
  for(const d of[-1,1]){g.lineWidth=7;xoan(g,c+d*120,c+190,76,d,0,13);xoan(g,c+d*250,c+120,50,-d,1,11);xoan(g,c+d*225,c-60,66,d,2,12);xoan(g,c+d*120,c-230,54,-d,0,11)}});t.colorSpace=T.NoColorSpace;return t});
const TW=1200,TH=Math.round(TW*HH/(2*W)),px=x=>(x+W)/(2*W)*TW,py=y=>TH-y/HH*TH;
function veKhung(g,nen,net){const r=px(-W+PX)/2*.8,x0=px(-W+PX/2),x1=px(W-PX/2);
  const cot=x=>{const d=[];for(let i=0;i<8;i++)d.push([x,py(PY0)-i*(py(PY0)-py(PY1))/7]);return d};dayHoa(g,cot(x0),r,nen,net);dayHoa(g,cot(x1),r,nen,net);
  const d=[];for(let i=0;i<9;i++)d.push([px(-W+PX*1.9)+i*(px(W-PX*1.9)-px(-W+PX*1.9))/8,py(PY0*.46)]);dayHoa(g,d,r*.7,nen,net);
  g.strokeStyle=g.fillStyle=net;g.lineWidth=6;g.strokeRect(px(-W+PX)-9,py(PY1)-9,px(W-PX)-px(-W+PX)+18,py(PY0)-py(PY1)+18);
  const cx=TW/2,cy=py(CAO+.24);g.lineWidth=7;g.beginPath();g.arc(cx,cy,58,0,7);g.stroke();g.beginPath();g.arc(cx,cy,36,0,7);g.fill();
  for(let i=0;i<14;i++){const a=i/14*PI*2;canh(g,cx,cy,a,66,i%2?100:122,11);g.fill()}
  for(const s of[-1,1]){g.lineWidth=9;xoan(g,cx+s*190,cy+18,56,s,0,11);xoan(g,cx+s*305,cy+66,46,-s,1,10);xoan(g,cx+s*410,cy+118,36,s,0,9);g.beginPath();g.moveTo(cx+s*130,cy+62);g.bezierCurveTo(cx+s*220,cy+130,cx+s*330,cy+60,cx+s*480,cy+168);g.stroke();g.lineWidth=5;g.beginPath();g.moveTo(cx+s*150,cy+92);g.bezierCurveTo(cx+s*240,cy+150,cx+s*330,cy+96,cx+s*455,cy+178);g.stroke()}}
const S_CHU='#6b5238',S_NEN='#c4b18c',S_SANG='rgba(255,246,220,.75)';
const khungChim=g=>{g.lineCap='round';g.save();g.translate(3,3);veKhung(g,S_SANG,S_SANG);g.restore();veKhung(g,S_NEN,S_CHU)};
const anhKhung=()=>motLan('khung',()=>veCanvas(TW,TH,khungChim));
const anhKhungSang=()=>motLan('khungSang',()=>veCanvas(TW/2,TH/2,g=>{g.scale(.5,.5);g.lineCap='round';g.globalAlpha=.8;veKhung(g,'rgba(0,0,0,0)','#fff')}));
// Mặt chữ: canvas riêng cho ô lõm, chỉ lưu nét trắng; bóng sáng tối do shader.
const CW=1280,CH=Math.round(CW*(PY1-PY0)/(2*(W-PX))),PHONG='"Songti TC","Noto Serif TC","Noto Serif CJK TC","PMingLiU",serif';
const boSo=s=>{let a=7;for(const c of String(s))a=Math.imul(a^c.charCodeAt(0),16777619)>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/** Một vết chữ mòn: vài nét gãy rời, không thành chữ. */
function netMon(g,x,y,c,rd,dam=1){g.lineWidth=c*.1;const n=6+rd()*4|0;for(let i=0;i<n;i++){g.globalAlpha=dam*(.25+rd()*.45);const a=x+(rd()-.5)*c*.6,b=y+(rd()-.5)*c*.68,d=c*(.04+rd()*.18),h=.35+rd()*.85+(rd()<.5?PI/2:0),u=Math.cos(h)*d,v=Math.sin(h)*d;g.beginPath();g.moveTo(a-u,b-v);g.quadraticCurveTo(a+v*.5,b-u*.5,a+u,b+v);g.stroke()}g.globalAlpha=1}
function oMon(g,x0,y0,x1,y1,c,rd,dam){const cot=Math.floor((x1-x0)/c),hang=Math.floor((y1-y0)/c),bx=(x1-x0)/cot,by=(y1-y0)/hang;for(let i=0;i<cot;i++){const het=rd()<.12?hang*(.4+rd()*.5):hang;for(let j=0;j<het;j++)if(rd()>.05)netMon(g,x0+bx*(i+.5),y0+by*(j+.5),c,rd,dam)}}
const chiHan=s=>String(s??'').match(/[\p{Script=Han}□]/gu)??[];
const LE=18,TREN=128,COT_MIN=30; // ô chữ nhỏ nhất, nhỏ hơn thì cắt bớt
function veMatChu(g,bai,ma,dam=1){const rd=boSo(ma),x0=LE,x1=CW-LE,w=x1-x0,y1=CH-LE;g.fillStyle=g.strokeStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.lineCap='round';
  const td=chiHan(bai?.tieu_de_han).slice(0,40);
  if(td.length){const b=Math.min(w/td.length,w/9),c=Math.min(b*.9,86),l=CW/2+b*td.length/2;g.font=`bold ${c|0}px ${PHONG}`;td.forEach((t,i)=>g.fillText(t,l-b*(i+.5),TREN/2))}
  else{const b=w/13;for(let i=0;i<13;i++)netMon(g,x0+b*(i+.5),TREN/2,b*.84,rd,dam)}
  g.lineWidth=5;g.beginPath();g.moveTo(x0,TREN-4);g.lineTo(x1,TREN-4);g.stroke();
  const y0=TREN+14,H=y1-y0,doan=(bai?.doan??[]).map(d=>chiHan(d?.han)).filter(d=>d.length),ten=(bai?.nguoi_do??[]).map(d=>chiHan(d?.han)).filter(d=>d.length),dai=Math.max(0,...ten.map(t=>t.length));
  // chỗ cho danh sách tên: mỗi tên một cột ngắn, xếp từ phải sang, hết hàng thì xuống
  const xepTen=c=>{const n=Math.floor(w/(c*1.3)),hg=Math.ceil(ten.length/n);return{c,n,hg,cao:hg*(dai+.7)*c+c*.6}};
  const cotCan=(c,h)=>doan.reduce((s,d)=>s+Math.ceil(d.length/h),0);
  const thu=coTen=>{for(let c=118;c>=COT_MIN;c--){const t=coTen?xepTen(Math.min(54,Math.max(24,c*.84))):null,h=Math.floor((H-(t?.cao??0))/c);if(h>=6&&cotCan(c,h)*c<=w)return{c,h,t}}return null};
  let t=null,day=y1,co=64;
  if(!doan.length){if(ten.length){const q=[54,46,40,34,28,24].map(xepTen).find(q=>q.cao<H*.7);if(q)t=q}if(t)day=y1-t.cao;oMon(g,x0,y0,x1,day,64,rd,dam)}
  else{const k=(ten.length&&thu(true))||thu(false)||{c:COT_MIN,h:Math.floor(H/COT_MIN)};t=k.t;co=k.c;if(t)day=y1-t.cao;const so=cotCan(k.c,k.h),bx=Math.min(w/Math.max(1,so),k.c*1.3),by=(day-y0)/k.h;g.font=`bold ${k.c*.86|0}px ${PHONG}`;let i=0;
    for(const d of doan){for(let j=0;j<d.length;j+=k.h,i++){const x=x1-bx*(i+.5);if(x<x0+k.c*.3)break;for(let m=0;m<k.h&&j+m<d.length;m++)g.fillText(d[j+m],x,y0+by*(m+.5))}}}
  if(t){g.lineWidth=3;g.beginPath();g.moveTo(x0,day+t.c*.2);g.lineTo(x1,day+t.c*.2);g.stroke();g.font=`bold ${t.c*.88|0}px ${PHONG}`;const b=w/t.n;ten.forEach((d,i)=>{const x=x1-b*(i%t.n+.5),y=day+t.c*.6+Math.floor(i/t.n)*(dai+.7)*t.c;d.forEach((c,j)=>g.fillText(c,x,y+t.c*(j+.5)))})}
  return co}
// Mặt bản nhẹ: cả khung lẫn nét chữ mờ trên một ảnh nhỏ.
const anhNhe=()=>motLan('nhe',()=>veCanvas(TW/2,TH/2,g=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;const q=c.getContext('2d');veMatChu(q,null,'vuon',1.15);
  const to=(mau)=>{const d=document.createElement('canvas');d.width=CW;d.height=CH;const e=d.getContext('2d');e.drawImage(c,0,0);e.globalCompositeOperation='source-in';e.fillStyle=mau;e.fillRect(0,0,CW,CH);return d};
  g.scale(.5,.5);khungChim(g);const x=px(-W+PX),y=py(PY1),w=px(W-PX)-x,h=py(PY0)-y;g.drawImage(to('rgba(255,246,220,.75)'),x+2.5,y+2.5,w,h);g.drawImage(to(S_CHU),x,y,w,h)}));

/* ---------- Biến tấu theo mã: hai bản cùng mã thì giống nhau ---------- */
function bienTau(ma){const r=boSo('rua'+ma),k=.97+r()*.07,am=(r()-.5)*.07,s=.93+r()*.09;return{tiLe:new T.Vector3(k*(.97+r()*.06),k*(.96+r()*.07),k).multiplyScalar(TI_LE_RUA),mau:new T.Color().setRGB(s*(1+am),s,s*(1-am*1.3))}}
const choDung=({x,z,xoay=0,ma},b=bienTau(ma))=>new T.Matrix4().compose(new T.Vector3(x,0,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),xoay),b.tiLe);

/* ---------- Bản nhẹ ---------- */
/** ds: [{ma,x,z,xoay,nam_thi}] -> {nhom, an(ma), hien(ma), huy()} */
export function taoVuonBia(ds){const nhom=new T.Group(),H=khuonNhe(),cho=new Map(),n=ds.length,khong=new T.Matrix4().makeScale(0,0,0);
  const V={da:da(MAU.da,{muc:.85,vertexColors:true}),mai:da(MAU.mai,{mai:{uSang:{value:0},uSong:{value:0},uNet:{value:netMai()}}}),bia:da(MAU.bia),vuot:toon(MAU.vuot),vien:new T.MeshBasicMaterial({color:MAU.vien,side:T.BackSide}),muc:new T.MeshBasicMaterial({color:'#33231a'}),
    mat:toon('#fff',{map:anhNhe(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})};
  for(const k of['da','mai','bia'])V[k].shadowSide=T.FrontSide; // khỏi vằn bóng ở mặt khuất nắng
  const luoi=Object.entries(H).map(([k,g])=>{const o=new T.InstancedMesh(g,V[k],n);o.name='nhe-'+k;o.castShadow=k==='da'||k==='mai'||k==='bia';o.receiveShadow=k!=='vien'&&k!=='muc';nhom.add(o);return o});
  ds.forEach((d,i)=>{const b=bienTau(d.ma),m=choDung(d,b);cho.set(String(d.ma),{i,m});for(const o of luoi){o.setMatrixAt(i,m);if(o.castShadow)o.setColorAt(i,b.mau)}});
  for(const o of luoi)o.computeBoundingSphere();
  const dat=(ma,an)=>{const c=cho.get(String(ma));if(c)for(const o of luoi){o.setMatrixAt(c.i,an?khong:c.m);o.instanceMatrix.needsUpdate=true}};
  return{nhom,an:ma=>dat(ma,true),hien:ma=>dat(ma,false),huy(){nhom.removeFromParent();for(const o of luoi)o.dispose();for(const m of Object.values(V))m.dispose()}}}

/* ---------- Bản kỹ ---------- */
/* Đèn vàng riêng của con rùa, tính thẳng trong vật liệu: cùng công thức PointLight của bản 02 mà không thêm đèn vào cảnh
   (thêm bớt đèn sẽ bắt mọi vật liệu trong cảnh biên dịch lại, giật hình). */
export function coDen(m,u,khoa){const cu=m.onBeforeCompile,k0=khoa??m.customProgramCacheKey();m.customProgramCacheKey=()=>k0+'+den';m.onBeforeCompile=(s,r)=>{cu.call(m,s,r);Object.assign(s.uniforms,u);
  s.fragmentShader='uniform vec3 uDenCho,uDenMau;uniform float uDenLuc,uDenTiLe;\n'+s.fragmentShader.replace('#include <lights_fragment_begin>','#include <lights_fragment_begin>\n{vec3 dL=(viewMatrix*vec4(uDenCho,1.)).xyz-geometryPosition;float dd=max(length(dL)/uDenTiLe,.1),cat=clamp(1.-pow(dd/14.,4.),0.,1.);directLight.color=uDenMau*uDenLuc*pow(dd,-1.4)*cat*cat;directLight.direction=normalize(dL);directLight.visible=true;RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}')};return m}
const cMuc=new T.MeshBasicMaterial({color:'#33231a'}),cTrang=new T.MeshBasicMaterial({color:'#fffdf4'}),cHong=new T.MeshBasicMaterial({color:'#d9785c',transparent:true,opacity:.35,depthWrite:false}),cVien=new T.MeshBasicMaterial({color:MAU.vien,side:T.BackSide}),cAn=new T.MeshBasicMaterial({visible:false}),gCham=new T.SphereGeometry(1,16,12);
/** cho: {ma,x,z,xoay,nam_thi}; bai: nội dung du-lieu/bia/<ma>.json hoặc null. */
export function taoRuaBia(cho,bai){const bt=bienTau(cho.ma),nhom=khuonKy().clone(true);choDung(cho,bt).decompose(nhom.position,nhom.quaternion,nhom.scale);nhom.updateMatrix();
  let coChu=64;const anhChu=veCanvas(CW,CH,g=>{coChu=veMatChu(g,bai,cho.ma,1.8)}),lechBong=Math.min(3.2,Math.max(1.3,coChu*.05)),uMai={uSang:{value:0},uSong:{value:0},uNet:{value:netMai()}};
  const uDen={uDenCho:{value:new T.Vector3(0,2,2.6).applyMatrix4(nhom.matrix)},uDenMau:{value:new T.Color('#ffc247')},uDenLuc:{value:0},uDenTiLe:{value:TI_LE_RUA}};
  const chu=toon('#fff',{map:anhChu,transparent:true});chu.onBeforeCompile=s=>{s.uniforms.uLech={value:new T.Vector2(-lechBong/CW,lechBong/CH)};s.uniforms.uToiChu={value:new T.Color(S_CHU)};s.uniforms.uSangChu={value:new T.Color('#fff6dc')};
    s.fragmentShader='uniform vec3 uToiChu,uSangChu;uniform vec2 uLech;\n'+s.fragmentShader.replace('#include <map_fragment>','float cA=texture2D(map,vMapUv).a,cB=texture2D(map,vMapUv+uLech).a*.75;diffuseColor=vec4(mix(uSangChu,uToiChu,cA),max(cA,cB));')};
  const cong=(map)=>new T.MeshBasicMaterial({map,color:'#ffae25',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
  const V={da:coDen(da(MAU.da,{muc:.85,vertexColors:true}),uDen),mai:coDen(da(MAU.mai,{mai:uMai}),uDen),bia:coDen(da(MAU.bia),uDen),vuot:coDen(toon(MAU.vuot),uDen,'vuot'),khung:coDen(toon('#fff',{map:anhKhung(),transparent:true}),uDen,'khung'),chu:coDen(chu,uDen,'chu'),khungSang:cong(anhKhungSang()),chuSang:cong(anhChu)};
  for(const k of['da','mai','bia']){V[k].color.multiply(bt.mau);V[k].shadowSide=T.FrontSide}
  const chung={muc:cMuc,trang:cTrang,hong:cHong,vien:cVien},tam=[];
  nhom.traverse(o=>{if(!o.isMesh)return;const k=o.name;o.material=V[k]??chung[k];o.castShadow=k==='da'||k==='mai'||k==='bia';o.receiveShadow=!!V[k]&&!k.endsWith('Sang');if(k.endsWith('Sang')){o.renderOrder=1;tam.push(o)}});
  const dau=nhom.getObjectByName('dau'),co=nhom.getObjectByName('co'),duoi=nhom.getObjectByName('duoi'),mat=timMat(dau);mat(0);
  const chamDau=new T.Mesh(gCham,cAn);chamDau.scale.set(.95,.78,1.3);dau.add(chamDau);
  let day=0,lech=0,dangXoa=false,tChuc=-1,toi=0,sang=0,song=0,mo=0;
  const capNhat=(dt,t)=>{const k=1-Math.exp(-dt*6);let dS=day*.55,dSong=.25+day*.5,dM=dangXoa?0:day>.3?.7:0;
    if(tChuc>=0){tChuc+=dt;dS=tChuc<3?1.25:1.25*Math.max(0,1-(tChuc-3)/1.6);dSong=Math.min(1.25,tChuc*1.1);dM=tChuc<4?1:0;if(tChuc>4.7)tChuc=-1}
    dS=Math.max(dS,1.3*toi);dSong=Math.max(dSong,1.3*toi);if(toi>.5)dM=1;
    sang+=(dS-sang)*k;song+=(dSong-song)*k;mo+=(dM-mo)*Math.min(1,k*1.6);
    uMai.uSang.value=sang;uMai.uSong.value=song;uDen.uDenLuc.value=sang*5+toi*3;mat(Math.min(1,mo)*((t%4.3)>4.17?.1:1));
    const cs=Math.max(tChuc>=0?sang*.35:0,toi*.95);V.khungSang.opacity=V.chuSang.opacity=cs;for(const o of tam)o.visible=cs>.004;
    const tho=NHE?0:Math.sin(t*1.6),rung=NHE?0:1;dau.position.y=1.1+tho*.025+day*.1;dau.rotation.set(-.06-day*.22+(dangXoa?Math.sin(t*14)*.025*rung:0),lech*.12,lech*.2);co.rotation.x=1.2+tho*.015;duoi.rotation.z=(dangXoa||tChuc>=0?Math.sin(t*13)*.35:Math.sin(t*1.3)*.08)*rung};
  return{ma:cho.ma,nhom,chamDau,viTriDau:v=>dau.getWorldPosition(v),datXoa(d,l=0,x=false){day=T.MathUtils.clamp(d,0,1);lech=T.MathUtils.clamp(l,-1,1);dangXoa=x},chuc(){tChuc=0},datToi(k){toi=T.MathUtils.clamp(k,0,1)},capNhat,
    huy(){nhom.removeFromParent();for(const m of Object.values(V))m.dispose();anhChu.dispose()}}}
