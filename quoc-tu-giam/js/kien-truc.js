// Kiến trúc và cảnh nền. Dữ liệu từng khu: du-lieu/khu/*.json, sinh bằng cong-cu/tao-khu.py.
// Mỗi khu gộp mọi khối theo vật liệu nên chỉ tốn vài lệnh vẽ.
import * as T from 'three';
import {MAU,NHE} from './cau-hinh.js';
import {toon,vien,veCanvas,da,dayHoa,khoet} from './do-hoa.js';

const PI=Math.PI,mau=new T.Color(),sang=(c,k)=>'#'+mau.set(c).multiplyScalar(k).getHexString();
const M={trang:'#f4ead6',da:'#cfcab6',da_toi:'#a5a08c',go:MAU.go,go_toi:'#5f3722',son:MAU.son,son_toi:'#8c2c25',vang:MAU.vang,bo:'#d8cdb4',than:'#7a5a3e',dat:'#b98a5c'};

/* ---------- Vật liệu dùng chung, tạo một lần, không dispose ---------- */
let VL=null;
function vatLieu(){if(VL)return VL;
  const lap=(t,x=1,y=x)=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(x,y);return t},R=(n=>()=>(n=(n*16807)%2147483647)/2147483647)(82);
  const gach=lap(veCanvas(512,512,(g,w)=>{g.fillStyle=MAU.gach_mach;g.fillRect(0,0,w,w);const n=6,a=w/n,m=['#e39a72','#dc8f69','#e8a57d','#d98a66'];for(let i=0;i<n;i++)for(let j=0;j<n;j++){g.fillStyle=m[(i*7+j*5+i*j)%4];g.beginPath();g.roundRect(i*a+2.5,j*a+2.5,a-5,a-5,8);g.fill()}}));
  const ngoi=lap(veCanvas(512,512,(g,w)=>{g.fillStyle=MAU.ngoi_dam;g.fillRect(0,0,w,w);const n=8,a=w/n,m=[MAU.ngoi,'#d06c48','#bf5836','#d9784f','#c5603f'];
    // vẽ từ nóc xuống mép để lớp dưới gối lên lớp trên; mỗi viên một mũi tròn
    for(let j=-1;j<=n;j++)for(let i=-1;i<=n;i++){const x=i*a+(j&1?a/2:0),y=j*a;const k=m[(((i+n)%n)*3+((j+n)%n)*5+((i+n)%n)*((j+n)%n))%5];g.beginPath();g.moveTo(x+3,y-a*.2);g.lineTo(x+3,y+a*.55);g.quadraticCurveTo(x+5,y+a*.98,x+a/2,y+a*1.06);g.quadraticCurveTo(x+a-5,y+a*.98,x+a-3,y+a*.55);g.lineTo(x+a-3,y-a*.2);g.closePath();g.fillStyle=k;g.fill();g.lineWidth=4;g.strokeStyle=MAU.ngoi_dam;g.stroke()}}));
  const vo=lap(veCanvas(512,512,(g,w)=>{g.fillStyle='#a8654a';g.fillRect(0,0,w,w);const n=8,a=w/n,b=w/4,m=['#cf8360','#c27654','#d8926d','#b86d4e','#c98a63','#a9785a'];for(let j=0;j<n;j++)for(let i=-1;i<4;i++){const i2=(i+4)%4;g.fillStyle=m[(i2*5+j*7+i2*j*3)%6];g.beginPath();g.roundRect(i*b+(j&1?b/2:0)+4,j*a+4,b-8,a-8,10);g.fill()}for(let k=0;k<26;k++){g.fillStyle='#7f9a5a55';g.beginPath();g.ellipse(R()*w,R()*w,10+R()*34,6+R()*12,0,0,7);g.fill()}}));
  const nuoc=lap(veCanvas(512,512,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.lineCap='round';for(let k=0;k<34;k++){const x=R()*w,y=R()*w,l=24+R()*60,c=k%3?'#e4f3ee':'#cfe6dc';for(const d of[-w,0,w])for(const e of[-w,0,w]){g.strokeStyle=c;g.lineWidth=5+R()*3;g.beginPath();g.moveTo(x+d-l,y+e);g.quadraticCurveTo(x+d,y+e-13,x+d+l,y+e);g.stroke()}}}));
  const co=lap(veCanvas(512,512,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);for(let k=0;k<46;k++){const x=R()*w,y=R()*w,a=18+R()*46,b=a*(.4+R()*.3);g.fillStyle=k%2?'#eef4dc':'#e2edc8';for(const d of[-w,0,w])for(const e of[-w,0,w]){g.beginPath();g.ellipse(x+d,y+e,a,b,0,0,7);g.fill()}}g.strokeStyle='#cfe0a8';g.lineWidth=4;g.lineCap='round';for(let k=0;k<70;k++){const x=10+R()*(w-20),y=20+R()*(w-30);for(const d of[-6,0,6]){g.beginPath();g.moveTo(x+d*.4,y);g.lineTo(x+d,y-11);g.stroke()}}}));
  const cham=veCanvas(256,1024,(g,w,h)=>{g.fillStyle='#b5b09b';g.fillRect(0,0,w,h);g.strokeStyle='#8f8a76';g.lineWidth=9;g.strokeRect(12,12,w-24,h-24);dayHoa(g,[[128,930],[104,730],[152,530],[104,330],[128,120]],76,'#e9e3cf','#8f8a76')});
  const mauVL=khoet(toon('#fff',{vertexColors:true}));const chu=veCanvas(1024,348,(g,w,h)=>{g.fillStyle='#7d2420';g.fillRect(0,0,w,h);g.strokeStyle='#f0bf4a';g.lineWidth=26;g.strokeRect(13,13,w-26,h-26);g.strokeStyle='#a5631f';g.lineWidth=4;for(let i=0;i<40;i++){const x=20+i*25.2;for(const y of[13,h-13]){g.beginPath();g.arc(x,y,7,0,7);g.stroke()}}g.fillStyle='#ffd873';g.textAlign='center';g.textBaseline='middle';g.font='700 190px "Kaiti TC","Kaiti SC","STKaiti","KaiTi","Songti TC","Noto Serif TC",serif';[...'表師世萬'].forEach((c,i)=>g.fillText(c,158+i*236,h/2+8))});
  return VL={chu:khoet(toon('#fff',{map:chu})),mau:mauVL,phu:mauVL,cham:toon('#fff',{map:cham}),da:khoet(da('#fff',{vertexColors:true,muc:.5,tan:.75})),mai:khoet(toon('#fff',{map:ngoi})),san:toon('#fff',{map:gach,vertexColors:true}),vo:khoet(toon('#fff',{map:vo})),
    nuoc:toon(MAU.nuoc,{map:nuoc}),co:toon(MAU.co,{map:co,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:60}),la:toon('#fff'),den:khoet(toon('#d8432f',{emissive:'#ff8a3a',emissiveIntensity:.12})),may:new T.MeshBasicMaterial({color:'#fffaf0',fog:false}),vien:khoet(vien(.022).clone(),vien(.022))}}
const BONG={mau:1,da:1,vo:1,la:1}; // mái đổ bóng bằng mặt rui bên dưới (lớp mau)

/* ---------- Gộp hình ---------- */
const HOP=new T.BoxGeometry(1,1,1),TRU=new T.CylinderGeometry(1,1,1,8),CAU=new T.SphereGeometry(1,11,6),CAU_NHO=new T.SphereGeometry(1,8,5),m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3();
class Gop{
  constructor(){this.lop={};this.goc=new T.Matrix4();this.la=[]}
  dat(x,z,xoay=0){this.goc.makeRotationY(xoay).setPosition(x,0,z);return this}
  /** Thêm hình g vào lớp; cuc = ma trận riêng; net: true có viền, false không viền, 0 không viền và không đổ bóng. */
  them(lop,g,c='#fff',cuc=null,net=true){if(net===0&&lop==='mau')lop='phu';
    const L=this.lop[lop]??={p:[],n:[],u:[],c:[],i:[]},P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,k=L.p.length/3,mt=cuc?m4.multiplyMatrices(this.goc,cuc):m4.copy(this.goc),nm=new T.Matrix3().getNormalMatrix(mt);mau.set(c);const{r,g:gg,b}=mau;
    const W=net?(this.lop.vien??={p:[],n:[],i:[]}):null,w=W?W.p.length/3:0;
    for(let i=0;i<P.count;i++){v1.fromBufferAttribute(P,i).applyMatrix4(mt);v2.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();L.p.push(v1.x,v1.y,v1.z);L.n.push(v2.x,v2.y,v2.z);
      if(lop==='san')L.u.push(v1.x/2.4,-v1.z/2.4);else L.u.push(U?U.getX(i):0,U?U.getY(i):0);L.c.push(r,gg,b);if(W){W.p.push(v1.x,v1.y,v1.z);W.n.push(v2.x,v2.y,v2.z)}}
    const I=g.index;for(let i=0,n=I?I.count:P.count;i<n;i++){const j=I?I.getX(i):i;L.i.push(k+j);if(W)W.i.push(w+j)}return this}
  /** Hộp tâm (x,y,z), cỡ (a,b,c), xoay quanh y rồi nghiêng. */
  hop(lop,c,x,y,z,a,b,d,xoay=0,net=true,rx=0,rz=0){return this.them(lop,HOP,c,new T.Matrix4().compose(v3.set(x,y,z),q4.setFromEuler(e3.set(rx,xoay,rz,'YXZ')),v1.set(a,b,d)).clone(),net)}
  tru(lop,c,x,y0,z,r,cao,net=true,g=TRU){return this.them(lop,g,c,new T.Matrix4().makeScale(r,cao,r).setPosition(x,y0+cao/2,z),net)}
  cau(lop,c,x,y,z,a,b=a,d=a,net=true){return this.them(lop,CAU_NHO,c,new T.Matrix4().makeScale(a,b,d).setPosition(x,y,z),net)}
  /** Thanh vuông chạy theo đường gấp khúc; thon = hệ số co ở cuối. */
  thanh(lop,c,ds,rong,cao,thon=1,net=true){const p=[],n=ds.length,mc=[];
    for(let i=0;i<n;i++){const a=ds[Math.max(0,i-1)],b=ds[Math.min(n-1,i+1)],t=v1.subVectors(b,a).normalize().clone();let ng=new T.Vector3(-t.z,0,t.x);if(ng.lengthSq()<1e-4)ng=mc.length?mc.at(-1).ng.clone():new T.Vector3(1,0,0);ng.normalize();if(mc.length&&ng.dot(mc.at(-1).ng)<0)ng.negate();
      const len=new T.Vector3().crossVectors(t,ng).normalize();if(mc.length?len.dot(mc.at(-1).len)<0:len.y<0)len.negate();
      const k=1+(thon-1)*i/(n-1),A=ng.clone().multiplyScalar(rong*k/2),B=len.clone().multiplyScalar(cao*k);mc.push({ng,len,d:[ds[i].clone().sub(A),ds[i].clone().add(A),ds[i].clone().add(A).add(B),ds[i].clone().sub(A).add(B)]})}
    const tu=(a,b,c,d)=>{for(const q of[a,b,c,a,c,d])p.push(q.x,q.y,q.z)};
    const s0=v1.crossVectors(v2.subVectors(mc[0].d[1],mc[0].d[0]),v3.subVectors(mc[0].d[3],mc[0].d[0])).dot(new T.Vector3().subVectors(ds[1],ds[0]))>0; // chiều mặt cắt so với hướng đi
    for(let i=0;i<n-1;i++)for(let j=0;j<4;j++){const a=mc[i].d[j],b=mc[i].d[(j+1)%4],c=mc[i+1].d[(j+1)%4],d=mc[i+1].d[j];s0?tu(a,b,c,d):tu(a,d,c,b)}
    const D=mc[0].d,E=mc[n-1].d;s0?(tu(D[0],D[3],D[2],D[1]),tu(E[0],E[1],E[2],E[3])):(tu(D[0],D[1],D[2],D[3]),tu(E[0],E[3],E[2],E[1]));
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return this.them(lop,g,c,null,net)}
  /** Lưới nu x nv từ hàm f(u,v)->[x,y,z,uvx,uvy]; nguoc = lật mặt. */
  luoi(lop,c,nu,nv,f,nguoc=false,net=false){const p=[],u=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);u.push(q[3]??0,q[4]??0)}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d=a+nu+1,e=d+1;nguoc?ix.push(a,d,b,b,d,e):ix.push(a,b,d,b,e,d)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return this.them(lop,g,c,null,net)}
  /** Ô phẳng nằm ngang [x0,x1]x[z0,z1]. */
  o(lop,c,x0,x1,z0,z1,y){return this.luoi(lop,c,1,1,(u,v)=>[x0+(x1-x0)*u,y,z1+(z0-z1)*v,(x0+(x1-x0)*u)/5,(z1+(z0-z1)*v)/5])}
  /** Một cụm lá (gộp sau bằng InstancedMesh). */
  tan(x,y,z,a,b,d,k,xoay=0){const t=new T.Matrix4().compose(v1.set(x,y,z),q4.setFromEuler(e3.set(0,xoay,0)),v2.set(a,b,d));this.la.push([t.premultiply(this.goc).clone(),k]);return this}
  xong(nhom){const V=vatLieu(),hinh=[];
    for(const[k,L]of Object.entries(this.lop)){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(L.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(L.n,3));if(V[k].map)g.setAttribute('uv',new T.Float32BufferAttribute(L.u,2));if(V[k].vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(L.c,3));g.setIndex(L.i);
      const o=new T.Mesh(g,V[k]);o.name=k;o.castShadow=!!BONG[k];o.receiveShadow=k!=='vien';if(k==='vien')o.userData.vien=1;o.matrixAutoUpdate=false;nhom.add(o);hinh.push(g)}
    if(this.la.length){const o=new T.InstancedMesh(CAU,V.la,this.la.length);this.la.forEach(([t,c],i)=>{o.setMatrixAt(i,t);o.setColorAt(i,mau.set(c))});o.castShadow=o.receiveShadow=true;o.name='la';nhom.add(o);o.computeBoundingSphere();hinh.push(o)}
    return hinh}
}
const V=(x,y,z)=>new T.Vector3(x,y,z);

/* ---------- Mái ngói cong ---------- */
// hx,hz: nửa cỡ ở mép; tx,tz: nửa cỡ ở đỉnh; y0 mép, y1 đỉnh; cong: góc hất lên; hoi: mái hai dốc, không dốc đầu hồi
function mai(G,{hx,hz,tx,tz,y0,y1,cong=.5,hoi=false,day=.13,rui=M.go_toi,bo=M.bo,net=.14,dao=1}){
  const ben=(huong,len)=>{ // huong 0:+z 1:+x 2:-z 3:-x
    const doc=huong%2===0,W=doc?[hx,tx]:[hz,tz],D=doc?[hz,tz]:[hx,tx],dai=Math.hypot(D[0]-D[1],y1-y0),g=huong*PI/2,c=Math.cos(g),s=Math.sin(g);
    return(u,t,ha=0)=>{const e=u*2-1,goc=Math.abs(e)**(hoi?5:3.6)*cong,w=W[0]+(W[1]-W[0])*t+(hoi?0:cong*.12*(1-t)),d=D[0]+(D[1]-D[0])*t+(hoi?0:cong*.12*(1-t)),y=y0+(y1-y0)*(t*.72+.28*t*t)+goc*(hoi?.55+.45*t:(1-t)**2)-ha,x=e*w;return[x*c+d*s,y,-x*s+d*c,x/1.9,t*dai/1.9]}};
  const ds=hoi?[0,2]:[0,1,2,3],nu=hoi?10:14;
  for(const h of ds){const f=ben(h);G.luoi('mai','#fff',nu,4,(u,t)=>f(u,t));G.luoi('mau',rui,nu,2,(u,t)=>f(u,t,day),true);G.luoi('mau',sang(MAU.ngoi_dam,.9),nu,1,(u,v)=>f(u,0,day*(1-v)));
    if(hoi)for(const e of[0,1])G.luoi('mau',bo,5,1,(t,v)=>{const q=f(e,t,day*1.5*(1-v));return q},(e===0))}
  // bờ dải theo góc, bờ nóc và đầu đao uốn cong
  const f0=ben(0),f2=ben(2);
  if(hoi){for(const f of[f0,f2])for(const e of[0,1])G.thanh('mau',bo,[0,.2,.4,.6,.8,1].map(t=>V(...f(e,t,.03).slice(0,3))),net*1.5,net*1.2)}
  else for(const[f,e]of[[f0,0],[f0,1],[f2,0],[f2,1]]){const d=[1,.8,.6,.4,.25,.12,0].map(t=>V(...f(e,t,.03).slice(0,3))),c=d.at(-1),r=V(c.x,0,c.z).normalize(),k=dao*net*2.3;
    for(const[x,y]of[[.45,.3],[.85,.85],[.9,1.4],[.6,1.8],[.2,1.75],[.1,1.45]])d.push(c.clone().addScaledVector(r,k*x).add(V(0,k*y,0)));G.thanh('mau',bo,d,net*1.5,net*1.3,.55)}
  const noc=Array.from({length:9},(_,i)=>V(...f0(i/8,1,.05).slice(0,3)).setZ(0));if(tz<.01){if(tx>.05)G.thanh('mau',bo,noc,net*1.9,net*2)}
  return{noc:y1}}
/** Đầu kìm uốn ở hai đầu nóc và đĩa lửa ở giữa (giản lược). */
function trangNoc(G,x,y,k=1,giua=true){for(const s of[-1,1]){const a=[[0,0],[.1,.25],[.02,.5],[-.2,.62],[-.38,.5],[-.34,.3]];G.thanh('mau',M.bo,a.map(p=>V(s*(x+p[0]*k),y+p[1]*k,0)),.17*k,.13*k,.5)}
  if(giua){const g=new T.TorusGeometry(.17*k,.065*k,6,14);G.them('mau',g,M.bo,new T.Matrix4().makeTranslation(0,y+.3*k,0));const n=new T.ConeGeometry(.07*k,.3*k,5);for(const[a,h]of[[0,1.25],[.6,1],[-.6,1],[1.25,.85],[-1.25,.85]])G.them('mau',n,M.bo,new T.Matrix4().makeTranslation(Math.sin(-a)*.34*k,y+.3*k+Math.cos(a)*.34*k,0).multiply(new T.Matrix4().makeRotationZ(a)).multiply(new T.Matrix4().makeScale(1,h,1)));g.dispose();n.dispose()}}

/* ---------- Từng loại vật ---------- */
const vc=(ds,o,lx,lz,rx,rz)=>{const c=Math.cos(o.xoay||0),s=Math.sin(o.xoay||0);ds.push({kieu:'hop',x:o.x+lx*c+lz*s,z:o.z-lx*s+lz*c,rx,rz,xoay:o.xoay||0})};
const vt=(ds,o,lx,lz,r)=>{const c=Math.cos(o.xoay||0),s=Math.sin(o.xoay||0);ds.push({kieu:'tron',x:o.x+lx*c+lz*s,z:o.z-lx*s+lz*c,r})};
const cot=(G,c,x,z,r,cao,y=0)=>{G.hop('mau',M.da,x,y+.07,z,r*3.1,.14,r*3.1);G.tru('mau',c,x,y+.14,z,r,cao-.14)};
const longDen=(G,x,y,z)=>{G.hop('mau',M.go_toi,x,y+.3,z,.02,.3,.02,0,0);G.cau('den','#fff',x,y,z,.17,.15,.17,0);G.tru('mau',M.vang,x,y+.12,z,.08,.05,0);G.tru('mau',M.vang,x,y-.3,z,.03,.16,0)};
const congVom=(rong,cao,mo,vom)=>{const h=new T.Shape();h.moveTo(-rong/2,0);h.lineTo(-mo/2,0);h.lineTo(-mo/2,vom);h.absarc(0,vom,mo/2,PI,0,true);h.lineTo(mo/2,0);h.lineTo(rong/2,0);h.lineTo(rong/2,cao);h.lineTo(-rong/2,cao);h.closePath();return h};
const LOAI={
  tuong(G,o,d){const c=o.cao;
    if(o.kieu==='trang'){G.hop('mau',M.trang,0,c*.3,0,o.dai,c*.6,o.day);G.hop('mau',M.bo,0,c-.07,0,o.dai,.14,o.day+.16);const n=Math.max(1,Math.round(o.dai/.42));for(let i=0;i<n;i++)G.hop('mau',M.trang,(i+.5)/n*o.dai-o.dai/2,c*.78,0,.13,c*.34,.16,0,0)}
    else{const a=o.dai/2,b=o.day/2;for(const s of[1,-1])G.luoi('vo','#fff',1,1,(u,v)=>[s*(u*2-1)*a,v*c,s*b,(u*o.dai+(s>0?0:7))/2.2,v*c/1.6]);for(const s of[1,-1])G.luoi('vo','#fff',1,1,(u,v)=>[s*a,v*c,-s*(u*2-1)*b,u*o.day/2.2,v*c/1.6]);G.hop('da',M.da,0,c+.06,0,o.dai+.1,.16,o.day+.18)}
    vc(d,o,0,0,o.dai/2,o.day/2)},
  cong_ngach(G,o,d){const{rong,mo,cao}=o,day=Math.min(o.day,.9),vom=cao*.5,g=new T.ExtrudeGeometry(congVom(rong,cao*.8,mo,vom),{depth:day,bevelEnabled:false,curveSegments:10});G.them('mau',g,M.trang,new T.Matrix4().makeTranslation(0,0,-day/2));g.dispose();
    const r=new T.TorusGeometry(mo/2+.1,.06,5,14,PI);for(const s of[1,-1])G.them('mau',r,M.bo,new T.Matrix4().makeTranslation(0,vom,s*day/2),0);r.dispose();
    G.hop('mau',M.bo,0,cao*.8+.06,0,rong+.24,.12,day+.3);mai(G,{hx:rong/2+.22,hz:day/2+.3,tx:rong/2-.25,tz:0,y0:cao*.8+.14,y1:cao,cong:.2,net:.09,day:.07});
    const k=(rong-mo)/4;for(const s of[1,-1])vc(d,o,s*(mo/2+k),0,k,day/2);G.o('san','#f6e6d2',-rong/2-.2,rong/2+.2,-1.3,1.3,.022)},
  hang_cay(G,o,d){const a=o.dai/2,b=o.rong/2,h=o.cao,mc=[[-b,0],[-b*1.06,h*.7],[-b*.7,h*.97],[0,h*1.05],[b*.7,h*.97],[b*1.06,h*.7],[b,0]],n=Math.max(2,Math.round(o.dai/1.6)); // hàng cây xén, lượn nhẹ
    G.luoi('mau',MAU.la[0],n,6,(u,v)=>{const q=mc[Math.round(v*6)],k=1+.09*Math.sin(u*n*2.1+o.x);return[(u*2-1)*a,q[1]*k,-q[0]*k]});for(const s of[1,-1])G.luoi('mau',MAU.la[2],1,3,(u,v)=>{const q=mc[Math.round(v*3)],k=1+.09*Math.sin((s>0?n:0)*2.1+o.x);return[s*a,q[1]*k,(u?-1:1)*s*-q[0]*k]});
    vc(d,o,0,0,a,b)},
  cay(G,o,d){const h=o.cao,r=o.tan,k=o.x*3.7+o.z*1.3,g=new T.CylinderGeometry(.6,1,1,8);G.them('mau',g,M.than,new T.Matrix4().makeScale(.26,h*.62,.26).setPosition(0,h*.31,0));g.dispose();
    for(const[a,l]of[[k,.9],[k+2.3,.8]])G.thanh('mau',M.than,[V(0,h*.4,0),V(Math.cos(a)*r*.3,h*.52,Math.sin(a)*r*.3),V(Math.cos(a)*r*.55*l,h*.66,Math.sin(a)*r*.55*l)],.17,.17,.6);
    G.tan(0,h*.86,0,r*.72,r*.56,r*.72,MAU.la[1]);for(let i=0;i<5;i++){const a=k+i*PI*.4;G.tan(Math.cos(a)*r*.58,h*(.68+(i%2)*.07),Math.sin(a)*r*.58,r*.55,r*.42,r*.55,MAU.la[i%3],a)}
    vt(d,o,0,0,.34)},
  cay_the(G,o,d){const k=o.co;G.hop('mau',M.da,0,.09*k,0,.62*k,.18*k,.62*k);const g=new T.CylinderGeometry(1,.72,1,12);G.them('mau',g,'#5f8a8f',new T.Matrix4().makeScale(.38*k,.42*k,.38*k).setPosition(0,.39*k,0));g.dispose();G.tru('mau',M.vang,0,.56*k,0,.41*k,.07*k,0);
    G.thanh('mau',M.than,[V(0,.55*k,0),V(.12*k,.85*k,.03),V(-.06*k,1.15*k,0),V(.05*k,1.6*k,0)],.09*k,.09*k,.7);
    G.tan(.26*k,.98*k,.05,.34*k,.13*k,.3*k,MAU.la[2]);G.tan(-.24*k,1.26*k,-.04,.32*k,.13*k,.28*k,MAU.la[0]);G.tan(.05*k,1.66*k,0,.3*k,.17*k,.28*k,MAU.la[1]);vt(d,o,0,0,.42*k)},
  ao(G,o,d){const{x0,x1,z0,z1,lan_can:h}=o,w=x1-x0,l=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;G.dat(0,0);
    G.o('nuoc','#fff',x0,x1,z0,z1,-.5);
    // vài cụm sen, súng nép gần bờ, phần lớn mặt nước để thoáng
    (o.sen||[]).forEach(([sx,sz,kieu],k)=>{const sung=kieu==='sung';for(let i=0;i<(sung?5:6);i++){const a=i*2.4+k,r=.2+.42*Math.sqrt(i),x=sx+Math.cos(a)*r,z=sz+Math.sin(a)*r,c=(sung?.25:.34)*(1-(i%3)*.16),y=-.475+(sung?0:(i%3)*.05);
        const g=new T.CircleGeometry(c,14,a,PI*1.86);g.rotateX(-PI/2);G.them('mau',g,sung?['#6f9c52','#7fae55','#5f8d4c'][i%3]:['#7cab63','#8fbd6c','#6b9f58'][i%3],new T.Matrix4().makeTranslation(x,y,z),0);g.dispose()}
      const bong=(x,z,y,s,mau1,mau2)=>{for(const[n,ng,l]of[[7,.95,1],[5,.5,.9]])for(let i=0;i<n;i++){const a=i/n*PI*2+ng,q=new T.Matrix4().makeRotationY(a).multiply(new T.Matrix4().makeRotationX(ng)).multiply(new T.Matrix4().makeTranslation(0,s*.62*l,0)).multiply(new T.Matrix4().makeScale(s*.27,s*.66*l,s*.12));G.them('mau',CAU_NHO,ng>.6?mau1:mau2,q.premultiply(new T.Matrix4().makeTranslation(x,y,z)),0)}G.cau('mau','#f2c14a',x,y+s*.35,z,s*.2,s*.22,s*.2,0)};
      if(sung)bong(sx+.3,sz+.12,-.44,.17,'#c9a3dc','#e6d2ee');else{G.hop('mau','#6b9f58',sx+.1,-.3,sz,.025,.4,.025,0,0);bong(sx+.1,sz,-.1,.22,'#ee9db4','#f8c9d4');if(k%2===0){G.hop('mau','#6b9f58',sx-.42,-.32,sz+.3,.022,.36,.022,0,0);G.cau('mau','#ee9db4',sx-.42,-.06,sz+.3,.07,.13,.07,0)}}});
    // bờ kè nhìn từ trong lòng ao
    for(const[a,b]of[[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]])G.luoi('vo','#fff',1,1,(u,v)=>{const k=Math.hypot(b[0]-a[0],b[1]-a[1]);return[a[0]+(b[0]-a[0])*u,-.8+.84*v,a[1]+(b[1]-a[1])*u,u*k/2.2,v*.5]});
    const canh=[[cx,z0,w,0],[cx,z1,w,0],[x0,cz,l,PI/2],[x1,cz,l,PI/2]];
    for(const[x,z,dai,g]of canh){const c=Math.cos(g),s=Math.sin(g);
      if(!h){G.hop('da',M.da,x,.06,z,dai+.5,.22,.5,g);continue}
      // lan can đá: chân, tay vịn, trụ, tấm giữa; chừa ô cửa ở giữa mỗi cạnh
      const mo=1.15,doan=(dai/2-mo),nc=4;G.hop('da',M.da,x,.1,z,dai+.3,.24,.42,g);
      for(const e of[-1,1]){const m=e*(mo+doan/2);G.hop('da',M.da,x+m*c,h-.08,z-m*s,doan,.16,.3,g);G.hop('da',M.da,x+m*c,h*.72,z-m*s,doan,.07,.16,g,0);
        for(let i=0;i<=nc;i++){const p=e*(mo+doan*i/nc);if(i<nc||g===0){G.hop('da',M.da,x+p*c,h/2+.08,z-p*s,.34,h+.1,.34,g);G.hop('da',M.bo,x+p*c,h+.16,z-p*s,.44,.09,.44,g);if(i===0||i===nc)G.hop('da',M.bo,x+p*c,h+.25,z-p*s,.28,.12,.28,g)}
          if(i<nc){const q=e*(mo+doan*(i+.5)/nc),a=doan/nc-.34;for(const k of[-.34,0,.34])G.hop('da',M.da,x+(q+k*a)*c,h*.47,z-(q+k*a)*s,a*.09,h*.5,.14,g,0)}}}
      // cửa sắt giữa cạnh
      for(let k=-3;k<=3;k++)G.hop('mau','#4f7d63',x+k*.3*c,.52,z-k*.3*s,.045,.72,.045,g,0);for(const y of[.24,.56,.86])G.hop('mau','#4f7d63',x,y,z,2,.05,.05,g,0)}
    d.push({kieu:'hop',x:cx,z:cz,rx:w/2+.25,rz:l/2+.25,xoay:0})},
  cong_ba_gian(G,o,d){const{rong,sau,hien,noc,hang_cot:hc}=o,a=rong/2,b=sau/2,xc=rong*.165;
    G.hop('san','#f8dcc0',0,.008,0,rong+.5,.05,sau+.5,0,0);for(const s of[1,-1]){G.hop('da',M.da,0,.01,s*(b+.3),rong+.7,.07,.3,0,0);G.hop('da',M.da,0,.005,s*(b+.75),2.3,.05,.36,0,0)}
    for(const s of[1,-1]){ // tường hồi trắng và trụ góc
      G.hop('mau',M.trang,s*(a-.13),hien*.5,0,.26,hien,sau-.3);const t=new T.Shape();t.moveTo(-b,hien);t.lineTo(b,hien);t.lineTo(0,noc-.12);t.closePath();const g=new T.ExtrudeGeometry(t,{depth:.24,bevelEnabled:false});G.them('mau',g,M.trang,new T.Matrix4().makeRotationY(PI/2).setPosition(s*(a-.13)-.12,0,0));g.dispose();
      for(const e of[1,-1]){const z=e*(b-.05);G.hop('mau',M.trang,s*(a+.02),(hien+.5)/2,z,.44,hien+.5,.44);G.hop('mau',M.bo,s*(a+.02),hien+.5,z,.6,.12,.6);G.hop('mau',M.bo,s*(a+.02),hien+.64,z,.4,.18,.4);G.cau('mau',M.bo,s*(a+.02),hien+.86,z,.17);vc(d,o,s*(a+.02),z,.24,.24)}
      vc(d,o,s*(a-.13),0,.16,b)}
    const cao=z=>hien+(noc-.35-hien)*(1-Math.abs(z)/b);
    for(const z of hc){for(const s of[1,-1]){cot(G,M.son,s*xc,z,.15,cao(z)-.1);vt(d,o,s*xc,z,.17)}G.hop('mau',M.son_toi,0,Math.min(cao(z),hien+.9)-.18,z,rong-.3,.2,.16)}
    for(const s of[1,-1]){for(let i=0;i<hc.length-1;i++){const z0=hc[i],z1=hc[i+1],y0=cao(z0)-.12,y1=cao(z1)-.12;G.thanh('mau',M.son_toi,[V(s*xc,y0,z0),V(s*xc,y1,z1)],.14,.16)}}
    mai(G,{hx:a+.12,hz:b+.55,tx:a+.12,tz:0,y0:hien-.12,y1:noc,cong:.22,hoi:true,rui:M.go_toi});trangNoc(G,a-.1,noc+.3,1.05);
    if(o.cua)for(const s of[1,-1]){ // cánh gỗ: hai gian bên đóng, gian giữa mở áp vào cột
      const w=a-.26-xc;G.hop('mau',M.son,s*(xc+w/2),1.4,0,w-.2,2.3,.1);for(const y of[.75,2])G.hop('mau',M.vang,s*(xc+w/2),y,0,w-.7,.07,.13,0,0);vc(d,o,s*(xc+w/2),0,w/2,.1);if(o.dong){G.hop('mau',M.son,s*xc*.47,1.4,0,xc*.9,2.3,.1);for(const y of[.75,2])G.hop('mau',M.vang,s*xc*.47,y,.06,xc*.6,.07,.03,0,0);vc(d,o,s*xc*.5,0,xc*.5,.1)}else G.hop('mau',M.son,s*(xc-.1),1.4,-.62,.07,2.3,.95)}
    for(const s of[1,-1])longDen(G,s*(xc+1),hien-.5,b-.1)},
  khue_van_cac(G,o,d){const c=o.cao_tru,t=o.tru,p=o.nen/2-.35-t/2,yS=c+.42;
    G.hop('san','#efe3cf',0,.006,0,o.nen+1.1,.05,o.nen+1.1,0,0);for(const[x,z,a,b]of[[0,1,o.nen+1.3,.26],[0,-1,o.nen+1.3,.26],[1,0,.26,o.nen+1.3],[-1,0,.26,o.nen+1.3]])G.hop('da',M.da,x*(o.nen/2+.55),.01,z*(o.nen/2+.55),a,.08,b,0,0);
    // bốn trụ gạch vuông, hơi thon, mặt có khung nổi
    const tr=new T.CylinderGeometry(t*.5*Math.SQRT2*.94,t*.5*Math.SQRT2*1.04,c,4,1).toNonIndexed();tr.rotateY(PI/4);tr.computeVertexNormals();
    for(const sx of[1,-1])for(const sz of[1,-1]){const x=sx*p,z=sz*p;G.them('da',tr,M.da,new T.Matrix4().makeTranslation(x,c/2,z));G.hop('da',M.bo,x,.12,z,t*1.24,.24,t*1.24);G.hop('da',M.bo,x,c-.06,z,t*1.12,.14,t*1.12);
      for(const[ax,az]of[[0,1],[0,-1],[1,0],[-1,0]]){const r=t*.5+.03,w=t*.35; // mặt trụ chạm dây hoa cách điệu
        G.hop('da','#e6e0cc',x+ax*t*.495,c*.52,z+az*t*.495,t*.78,c*.79,.05,Math.atan2(ax,az),0);G.luoi('cham','#fff',1,1,(u,v)=>{const e=(u*2-1)*w;return[x+ax*r+az*e,c*(.145+.75*v),z+az*r-ax*e,u,v]})}
      vc(d,o,x,z,t*.56,t*.56)}tr.dispose();
    // sàn gác, diềm chạm, trần đỏ
    const s=p+t/2+.18;for(const e of[1,-1]){G.hop('mau',M.son_toi,0,c+.12,e*p,s*2-.3,.24,.3);G.hop('mau',M.son_toi,e*p,c+.12,0,.3,.24,s*2-.3)}for(let i=-2;i<=2;i++)G.hop('mau',M.son,i*.85,c+.13,0,.13,.15,p*2,0,0);
    G.hop('mau',M.son,0,c+.32,0,s*2,.2,s*2);G.hop('mau',M.go_toi,0,c+.215,0,s*2-.1,.02,s*2-.1,0,0);
    for(let h=0;h<4;h++){const g=h*PI/2,C=Math.cos(g),S=Math.sin(g),L=(x,z)=>[x*C+z*S,-x*S+z*C],h0=(col,x,y,z,a,b,e,n=true)=>{const q=L(x,z);G.hop('mau',col,q[0],y,q[1],a,b,e,g,n)};
      h0(M.son_toi,0,c+.3,s+.03,s*2+.06,.36,.07);for(let i=0;i<7;i++)h0(M.vang,(i-3)*s*.28,c+.3,s+.07,s*.2,.06,.04,0);
      // lan can con tiện, cao 0,75
      for(const y of[.14,.56])h0(M.son,0,yS+y,s-.08,s*2,.07,.09);for(const x of[-1,-.38,.38,1])h0(M.son,x*(s-.08),yS+.36,s-.08,.14,.74,.14);for(let i=0;i<22;i++){const x=(i+.5)/22*2-1;const q=L(x*(s-.1),s-.08);G.hop('mau',MAU.go_sang,q[0],yS+.35,q[1],.075,.4,.075,g,0)}
      // vách gác có cửa tròn
      const B=2.05,H=2.25,R=.86,vach=new T.Shape();vach.moveTo(-B,0);vach.lineTo(B,0);vach.lineTo(B,H);vach.lineTo(-B,H);vach.closePath();const lo=new T.Path();lo.absarc(0,1.24,R,0,PI*2,true);vach.holes.push(lo);
      const gv=new T.ExtrudeGeometry(vach,{depth:.1,bevelEnabled:false,curveSegments:14}),q=L(0,B-.1),mt=new T.Matrix4().makeRotationY(g).setPosition(q[0],yS,q[1]);G.them('mau',gv,M.son,mt);gv.dispose();
      const vong=(r,ong,col,z,n=true)=>{const k=new T.TorusGeometry(r,ong,5,24),w=L(0,z);G.them('mau',k,col,new T.Matrix4().makeRotationY(g).setPosition(w[0],yS+1.24,w[1]),n);k.dispose()};vong(R,.085,M.vang,B+.01);vong(R*.52,.055,M.vang,B-.02);
      // các tia toả từ vòng trong ra khung
      for(let i=0;i<12;i++){const a=i*PI/6,r0=R*.52,r1=R,w=L(Math.cos(a)*(r0+r1)/2,B-.02);G.them('mau',HOP,M.vang,new T.Matrix4().makeRotationY(g).setPosition(w[0],yS+1.24+Math.sin(a)*(r0+r1)/2,w[1]).multiply(new T.Matrix4().makeRotationZ(a)).multiply(new T.Matrix4().makeScale(r1-r0,.075,.07)),0)}
      for(const x of[-1,1]){h0(M.son_toi,x*B,yS+H/2,B,.2,H,.2);h0(M.son_toi,x*B*.72,yS+H/2,B+.03,.07,H,.05,0);h0(M.vang,x*B*.86,yS+1.15,B+.02,.14,1.1,.05,0)}h0(M.son_toi,0,yS+H-.06,B+.02,B*2+.3,.2,.16);h0(M.son_toi,0,yS+.07,B+.02,B*2+.1,.14,.12);
      // bẩy đỡ mái
      for(const x of[-1,1]){const a=L(x*B,B),b=L(x*(B+1.35),B+1.35);G.thanh('mau',M.son_toi,[V(a[0],yS+1.35,a[1]),V(b[0],yS+H+.02,b[1])],.13,.16)}}
    const y=yS+2.22;mai(G,{hx:3.95,hz:3.95,tx:2.15,tz:2.15,y0:y,y1:y+.95,cong:.72,dao:1.25});
    G.hop('mau',M.son,0,y+1.02,0,4.1,.36,4.1);mai(G,{hx:2.95,hz:2.95,tx:1.55,tz:0,y0:y+1.1,y1:y+2.05,cong:.55,dao:1.15});trangNoc(G,1.5,y+2.28,.95);longDen(G,0,yS+1.05,0);G.hop('mau',M.go_toi,0,yS+1.9,0,.02,1.2,.02,0,0)},
  // Nhà lớn khu Đại Thành: cot_x, cot_z là lưới cột; cua: dãy cửa ở hàng cột hiên trong; mo: số gian giữa mở; lung: có tường lưng; hoi: mái hai dốc
  dien(G,o,d){const{rong,sau,hien,noc,cot_x:cx,cot_z:cz}=o,a=rong/2,b=sau/2,n=cx.length,den='#3b302c',S1=o.go?M.go:M.son,S2=o.go?M.go_toi:M.son_toi,S3=o.go?MAU.go_sang:M.vang,T1=o.go?'#c9906c':M.trang,cao=z=>hien+(noc-.75-hien)*(1-Math.abs(z)/b)*.86;
    G.hop('san','#ead9c4',0,.006,0,rong,.05,sau,0,0);for(const s of[1,-1]){G.hop('da',M.da,0,.012,s*(b+.1),rong+.5,.09,.32,0,0);G.hop('da',M.da,s*(a+.1),.012,0,.32,.09,sau,0,0)}G.hop('da',M.da,0,.008,b+.55,rong*.66,.06,.4,0,0);
    for(const x of cx)for(const z of cz){const r=Math.abs(z)>b-1?.15:.19;cot(G,S1,x,z,r,cao(z));if(!o.go)G.tru('mau',den,x,.14,z,r*1.04,.34,0);vt(d,o,x,z,r+.03)}
    for(const z of cz)G.hop('mau',S2,0,cao(z)-.14,z,rong-.3,.24,.17);
    for(let i=0;i<n;i++)for(let j=1;j<cz.length;j++)G.thanh('mau',S1,[V(cx[i],cao(cz[j-1])-.3,cz[j-1]),V(cx[i],cao(cz[j])-.3,cz[j])],.15,.19,1,0);
    if(!o.ho)for(const s of[1,-1]){if(o.go)for(const k of[1,-1])G.luoi('vo','#fff',1,1,(u,v)=>[s*(a-.12)+k*.12,v*hien,-k*(u*2-1)*(b-.1),u*sau/2.2,v*hien/1.6]);else G.hop('mau',T1,s*(a-.12),hien/2,0,.24,hien,sau-.2);vc(d,o,s*(a-.12),0,.14,b-.05);
      if(o.hoi){const t=new T.Shape();t.moveTo(-b+.1,hien);t.lineTo(b-.1,hien);t.lineTo(0,noc-.15);t.closePath();const g=new T.ExtrudeGeometry(t,{depth:.24,bevelEnabled:false});G.them('mau',g,T1,new T.Matrix4().makeRotationY(PI/2).setPosition(s*(a-.12)-.12,0,0));g.dispose()}}
    if(o.lung){const z=cz[0]-.12;G.hop('mau',T1,0,hien/2,z,rong-.3,hien,.2);vc(d,o,0,z,a,.13)}
    // vách: gian đầu hồi bịt song gỗ (Bái Đường), hoặc cả dãy cửa son
    const vach=(i,z,cua)=>{const x=(cx[i]+cx[i+1])/2,w=cx[i+1]-cx[i]-.34,H=Math.min(hien,cao(z))-.3;
      if(cua){G.hop('mau',T1,x,.2,z,w,.3,.16);for(const s of[-1,1]){const q=x+s*w/4;G.hop('mau',S1,q,(H+.35)/2,z,w/2-.05,H-.35,.09);G.hop('mau',S2,q,H*.68,z+.05,w/2-.3,H*.42,.03,0,0);for(const k of[-1,0,1])G.hop('mau',S3,q+k*w*.1,H*.68,z+.075,.03,H*.38,.02,0,0);G.hop('mau',S3,q,H*.34,z+.055,w/2-.42,.32,.02,0,0)}}
      else{G.hop('mau',T1,x,.32,z,w,.6,.2);G.hop('mau',S2,x,.78,z,w,.34,.14);G.hop('mau',S1,x,H+.02,z,w,.14,.14);for(let k=0;k<11;k++)G.hop('mau',S1,x+(k-5)*w/11,(.95+H)/2,z,.07,H-.95,.07,0,0)}
      G.hop('mau',S1,x,H+.18,z,w,.24,.12,0,0);vc(d,o,x,z,w/2+.1,.14)};
    if(o.bit_dau)for(const i of[0,n-2])for(const z of[cz[0],cz.at(-1)])vach(i,z,false);
    if(o.cua){const z=cz.at(-2),g0=(n-1-o.mo)/2;for(let i=0;i<n-1;i++)if(i<g0||i>=g0+o.mo)vach(i,z,true);else for(const[x,s]of[[cx[i],1],[cx[i+1],-1]])G.hop('mau',S1,x+s*.25,1.35,z-.5,.07,2.35,.9)}
    if(o.cua_sau){const g0=(n-1-o.mo)/2;for(let i=0;i<n-1;i++)if(i<g0||i>=g0+o.mo)vach(i,cz[0],true)}
    if(o.hoi){mai(G,{hx:a+.15,hz:b+.55,tx:a+.15,tz:0,y0:hien-.05,y1:noc,cong:.2,hoi:true});trangNoc(G,a-.1,noc+.25,.9,false)}
    else if(o.gac){const g=o.gac,ga=g.rong/2,gb=g.sau/2,cao2=g.hien-noc+.2,y=noc-.2+cao2/2;mai(G,{hx:a+.75,hz:b+.75,tx:ga+.15,tz:gb+.15,y0:hien,y1:noc,cong:.55,dao:1.25});
      G.hop('mau',S2,0,noc-.55,0,g.rong,.12,g.sau,0,0);G.hop('mau',S1,0,y,0,g.rong-1.6,cao2,g.sau-1.6);
      for(const s of[1,-1]){for(let i=0;i<=5;i++)G.tru('mau',S1,(i/5*2-1)*(ga-.3),noc-.2,s*(gb-.3),.17,cao2);for(let i=0;i<=3;i++)G.tru('mau',S1,s*(ga-.3),noc-.2,(i/3*2-1)*(gb-.3),.17,cao2,i%3>0);
        for(const[w,x,z,r]of[[g.rong,0,s*(gb-.05),0],[g.sau,s*(ga-.05),0,PI/2]]){const C=Math.cos(r),Z=Math.sin(r);for(const k of[.12,.72])G.hop('mau',M.bo,x,noc+k,z,w,.08,.1,r);const m=Math.round(w/.34);for(let i=0;i<m;i++){const e=((i+.5)/m-.5)*w;G.hop('mau',M.bo,x+e*C,noc+.42,z-e*Z,.07,.56,.07,r,0)}}
        for(let i=0;i<5;i++){const x=(i-2)*(g.rong-2)/5;G.hop('mau',S2,x,y+.1,s*(gb-.78),2.3,cao2*.6,.06,0,0);for(let k=0;k<9;k++)G.hop('mau',S3,x+(k-4)*.24,y+.1,s*(gb-.74),.06,cao2*.56,.04,0,0)}}
      mai(G,{hx:ga+1,hz:gb+1,tx:ga-2,tz:0,y0:g.hien,y1:g.noc,cong:.6,dao:1.25});trangNoc(G,ga-2.1,g.noc+.28,1.2,false)}
    else{mai(G,{hx:a+.75,hz:b+.75,tx:a-2.4,tz:0,y0:hien,y1:noc,cong:.55,dao:1.25});trangNoc(G,a-2.5,noc+.28,1.25,!o.go);
      if(o.rong_noc)for(const s of[1,-1]){const ds=[];for(let k=0;k<=14;k++)ds.push(V(s*(5.6-k*.33),noc+.5+Math.sin(k*1.05)*.2+k*.022,0));G.thanh('mau',M.bo,ds.reverse(),.2,.19,.35);G.cau('mau',M.bo,s*.95,noc+1,0,.24,.2,.17);for(const[x,y]of[[1.05,1.3],[1.25,1.22],[1.4,1.08]])G.hop('mau',M.bo,s*x,noc+y,0,.06,.3,.05,0,0,0,-s*.5)}}
    if(!o.hoi&&!o.go)for(let i=1;i<n-2;i+=2)longDen(G,(cx[i]+cx[i+1])/2,hien-.42,b-.9)},
  // bàn học thấp kê chiếu, sách và ống bút: trang trí cho gian nhà học
  ban_hoc(G,o,d){G.hop('mau','#d9c48c',0,.05,.55,1.7,.03,2.1,0,0);G.hop('mau',M.go,0,.42,0,1.3,.07,.62);for(const x of[-.55,.55])for(const z of[-.22,.22])G.hop('mau',M.go_toi,x,.2,z,.07,.38,.07);
    G.hop('mau','#f3e7c9',-.1,.475,.05,.46,.03,.32,.05);G.hop('mau','#3f6f78',.42,.49,-.1,.22,.07,.3,.2);G.hop('mau','#a8322a',.42,.55,-.1,.2,.05,.28,-.1);G.tru('mau','#dfe6ea',-.48,.455,-.14,.055,.15);for(const k of[-.1,.12])G.hop('mau',M.go_toi,-.48+k*.3,.66,-.14,.014,.26,.014,0,0,0,-k*2);G.cau('mau',M.son,0,.1,.75,.26,.07,.26);vc(d,o,0,0,.68,.34)},
  lau(G,o,d){const{rong,hien,noc}=o,b=rong/2,c=b-1.25,lat=(ds,m,mt,n=18)=>{const g=new T.LatheGeometry(ds.map(p=>new T.Vector2(p[0],p[1])),n);G.them('mau',g,m,mt);g.dispose()};
    G.hop('san','#f3d3b4',0,.006,0,rong,.06,rong,0,0);for(const s of[1,-1]){G.hop('da',M.da,0,.012,s*rong/2,rong+.3,.1,.3,0,0);G.hop('da',M.da,s*rong/2,.012,0,.3,.1,rong,0,0)}
    for(const x of[-1,1])for(const z of[-1,1]){G.tru('da',M.da,x*(c+.12),0,z*(c+.12),.38,.14);G.thanh('mau',M.go,[V(x*(c+.12),.1,z*(c+.12)),V(x*c,hien,z*c)],.44,.44,.85);vt(d,o,x*(c+.12),z*(c+.12),.3)}
    for(const s of[1,-1]){G.hop('mau',M.go,0,hien-1.3,s*c,c*2+1.5,.26,.26);G.hop('mau',M.go,s*c,hien-1.3,0,.26,.26,c*2+1.5);for(const[x,z,r]of[[0,s*c,0],[s*c,0,PI/2]]){G.hop('mau',M.go_toi,x,hien-.55,z,c*2-.2,1.15,.1,r);const C=Math.cos(r),Z=Math.sin(r),f=r?s*.07:0,q=r?0:s*.07;for(let i=0;i<9;i++){const e=(i-4)*.16;G.hop('mau',MAU.go_sang,x+e*C+f,hien-.55,z-e*Z+q,.06,.7,.05,r,0)}for(const e of[-1.25,1.25])G.hop('mau',M.go,x+e*C+f,hien-.55,z-e*Z+q,.7,.7,.05,r,0)}}
    mai(G,{hx:b+.35,hz:b+.35,tx:1.3,tz:0,y0:hien+.05,y1:noc,cong:.75,dao:1.3});trangNoc(G,1.25,noc+.2,.8,false);
    if(o.trong){const mt=new T.Matrix4().makeRotationZ(PI/2).setPosition(0,2.05,0);lat([[.8,-1.12],[.93,-.6],[.98,0],[.93,.6],[.8,1.12]],'#8f2f28',mt,22);for(const s of[1,-1]){lat([[0,s*1.13],[.8,s*1.13]].sort((p,q)=>s>0?q[0]-p[0]:p[0]-q[0]),'#ecd9b0',mt,22);lat([[.81,s*1.12-.07],[.86,s*1.12],[.81,s*1.12+.07]],M.vang,mt,22)}for(const y of[-.45,.45])lat([[.95,y-.06],[.985,y],[.95,y+.06]],'#3b302c',mt,22);
      for(const x of[-.72,.72]){for(const z of[-.95,.95]){G.hop('mau',M.son,x,1,z,.16,2,.16);G.cau('mau',M.son,x,.2,z,.14,.2,.24)}G.hop('mau',M.son,x,.95,0,.14,.16,1.9);G.hop('mau',M.son,x,.4,0,.14,.16,1.9)}for(const z of[-.95,.95])G.hop('mau',M.son,0,.62,z,1.44,.12,.12);vc(d,o,0,0,1.15,1.1)}
    else{const y=.85;lat([[.72,y],[.66,y+.1],[.62,y+.5],[.57,y+1.2],[.48,y+1.55],[.25,y+1.72],[0,y+1.75]],'#6f7a5c',null,20);lat([[.66,y],[.72,y]],'#55604a',null,20);for(const k of[.3,.85,1.3])lat([[.63-k*.06,y+k-.03],[.67-k*.06,y+k],[.63-k*.06,y+k+.03]],'#8f9a78',null,20);for(let i=0;i<4;i++){const g=i*PI/2+PI/4;G.cau('mau','#8f9a78',Math.sin(g)*.62,y+.58,Math.cos(g)*.62,.09,.09,.09,0)}
      G.thanh('mau','#55604a',[V(-.18,y+1.7,0),V(-.16,y+1.95,0),V(0,y+2.05,0),V(.16,y+1.95,0),V(.18,y+1.7,0)],.1,.1,1);G.hop('mau',M.go_toi,0,hien-1.35,0,c*2,.2,.2);vt(d,o,0,0,.85)}},
  lu_dong(G,o,d){const c='#8b6b45',t='#6b5034',S='#b08a58',lat=(ds,m,n=14)=>{const g=new T.LatheGeometry(ds.map(p=>new T.Vector2(p[0],p[1])),n);G.them('mau',g,m);g.dispose()};
    lat([[0,0],[.66,0],[.7,.1],[.58,.18],[.62,.26],[.6,.34],[0,.34]],t,18);for(let i=0;i<3;i++){const g=i*PI*2/3+PI/2,x=Math.cos(g),z=Math.sin(g);G.thanh('mau',t,[V(x*.44,.34,z*.44),V(x*.36,.5,z*.36),V(x*.42,.74,z*.42)],.16,.14)}
    lat([[0,.66],[.3,.68],[.56,.8],[.62,.95],[.5,1.08],[.48,1.14],[.56,1.18],[.56,1.23],[0,1.23]],c,18);lat([[.5,1.23],[.47,1.4],[.34,1.56],[.14,1.64],[0,1.65]],c,16);lat([[.625,.93],[.64,.96],[.625,.99]],S,18);
    for(const s of[1,-1]){G.thanh('mau',t,[V(s*.5,.92,0),V(s*.74,.86,0),V(s*.86,1.04,0),V(s*.78,1.26,0),V(s*.88,1.46,0),V(s*.8,1.6,0)],.13,.11,.6);for(const k of[-.1,0,.1])G.hop('mau',t,s*.8+k,1.72,0,.035,.22,.035,0,0,0,-k*3);G.cau('mau',c,s*.13,1.74,0,.12,.1,.1);G.hop('mau',c,s*.2,1.88,0,.04,.2,.04,0,0,0,-s*.4)}vt(d,o,0,0,.72)},
  lu_huong(G,o,d){const c='#a19a80',t='#7d765f',hop4=(y0,y1,a0,a1,b0,b1,m)=>{const g=new T.CylinderGeometry(Math.SQRT1_2,Math.SQRT1_2,1,4,1).toNonIndexed();g.rotateY(PI/4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getY(i)>0;p.setXYZ(i,p.getX(i)*(u?a1:a0)*1,u?y1:y0,p.getZ(i)*(u?b1:b0)*1)}g.computeVertexNormals();G.them('da',g,m);g.dispose()};
    hop4(0,.12,.9,.9,.66,.66,t);hop4(.12,.2,.78,.7,.54,.48,c);hop4(.2,.68,.56,.66,.38,.46,t);hop4(.68,.78,.66,.86,.46,.6,c);hop4(.78,.86,.86,.86,.6,.6,t);hop4(.86,1,.82,.98,.56,.7,c);G.hop('mau','#cdbfa4',0,.985,0,.88,.04,.6,0,0);
    G.hop('mau',M.son,0,.6,.235,.34,.1,.02,0,0);for(const s of[1,-1])G.hop('mau',M.vang,0,.44,s*.215,.3,.16,.02,0,0);
    for(let i=0;i<46;i++){const x=(((i*.618)%1)-.5)*.78,z=(((i*.381+.2)%1)-.5)*.5,l=.1+((i*7)%5)*.02;if(Math.hypot(x,z)<.07)continue;G.hop('mau','#c02f6a',x,1+l/2,z,.011,l,.011,0,0,((i*3)%5-2)*.05,((i*5)%7-3)*.05);if(i%3===0)G.thanh('mau','#e2d6b8',[V(x,1+l,z),V(x+.03,1.09+l,z+.02),V(x+.1,1.07+l,z+.04)],.012,.012,.8,0)}
    for(const s of[1,-1]){G.thanh('mau',t,[V(s*.36,.3,0),V(s*.54,.5,0),V(s*.56,.74,0),V(s*.66,.96,0),V(s*.68,1.16,0),V(s*.58,1.28,0)],.1,.1,.9);G.cau('mau',c,s*.52,1.3,0,.12,.09,.085);for(const[x,y,g]of[[.62,1.4,.5],[.68,1.34,.9],[.55,1.42,.1]])G.hop('mau',t,s*x,y,0,.03,.16,.03,0,0,0,-s*g)}vt(d,o,0,0,.56)},
  hac(G,o,d){const c='#7f7350',t='#5f5640';G.cau('mau',t,0,.16,0,.34,.17,.42);G.cau('mau',c,0,.2,.46,.11,.09,.14);for(const[x,z]of[[.28,.26],[-.28,.26],[.28,-.26],[-.28,-.26]])G.cau('mau',c,x,.07,z,.12,.07,.12);
    for(const s of[1,-1])G.tru('mau',t,s*.08,.3,0,.032,.8);G.cau('mau',c,0,1.28,-.04,.19,.24,.32);G.thanh('mau',t,[V(0,1.22,-.28),V(0,1.06,-.5),V(0,.94,-.56)],.24,.08,.5);G.thanh('mau',c,[V(0,1.38,.16),V(0,1.6,.27),V(0,1.9,.2),V(0,2.14,.24)],.1,.1,.75);G.cau('mau',c,0,2.2,.27,.085,.085,.11);G.thanh('mau',t,[V(0,2.18,.34),V(0,2.14,.66)],.045,.045,.3);vt(d,o,0,0,.46)},
  huong_an(G,o,d){G.hop('mau',M.son_toi,0,.6,0,1.9,.92,.72);G.hop('mau',M.son,0,1.1,0,2.1,.1,.86);G.hop('mau',M.vang,0,1.03,.37,1.96,.05,.05,0,0);for(const x of[-.64,0,.64])for(const s of[1,-1]){G.hop('mau',M.vang,x,.66,s*.365,.5,.42,.02,0,0);G.hop('mau',M.son,x,.66,s*.376,.4,.32,.02,0,0);G.cau('mau',M.vang,x,.66,s*.385,.1,.1,.02,0)}for(const x of[-.9,.9])for(const z of[-.3,.3])G.hop('mau',M.son_toi,x,.08,z,.1,.16,.1);
    G.tru('mau','#6c6a62',0,1.15,0,.17,.2);for(const s of[1,-1]){G.tru('mau',M.son_toi,s*.86,1.15,.1,.05,.3);G.tru('mau','#e8665a',s*.86,1.45,.1,.032,.2);G.cau('den','#fff',s*.86,1.7,.1,.03,.055,.03,0);G.tru('mau','#dfe6ea',s*.52,1.15,-.05,.09,.22);for(let i=0;i<5;i++)G.cau('mau',i%2?'#f2c14a':'#e0566a',s*.52+Math.cos(i*1.26)*.12,1.5+(i%2)*.08,-.05+Math.sin(i*1.26)*.1,.085,.08,.085,0)}vc(d,o,0,0,1.08,.46)},
  // bốn chữ 萬世師表 (Vạn thế sư biểu) theo ảnh chụp hoành phi ở Bái Đường
  hoanh_phi(G,o){const a=o.rong/2,h=o.rong*.34;G.hop('mau',M.son_toi,0,o.y+h/2,-.05,a*2+.06,h+.06,.08,0,true,.16);G.luoi('chu','#fff',1,1,(u,v)=>[(u*2-1)*a,o.y+v*h,-.07+v*h*.16+.1-h*.08,u,v])},
  tuong_khong_tu(G,o,d){const qc=(c,x,y,z,a,b,e,n=true)=>G.them('mau',CAU,c,new T.Matrix4().makeScale(a,b,e).setPosition(x,y,z),n),B=o.dong,s1=B?'#8a6a3c':'#a92a26',da=B?'#a5834f':'#e9c79a',VG=B?'#b8965a':M.vang,toc=B?'#5b4526':'#3a2a22';
    G.hop('mau',M.son_toi,0,.45,0,3.5,.9,2.1);G.hop('mau',M.vang,0,.84,1.06,3.4,.08,.03,0,0);for(const x of[-1.1,0,1.1]){G.hop('mau',M.vang,x,.45,1.06,.9,.5,.02,0,0);G.hop('mau',M.son,x,.45,1.07,.78,.38,.02,0,0)}
    // ngai và khám
    G.hop('mau',M.son,0,1.75,-.62,1.7,1.75,.1);G.hop('mau',M.vang,0,2.66,-.58,1.9,.16,.14);for(const s of[1,-1]){G.hop('mau',M.son,s*1.42,2.1,-.3,.16,2.4,.16);G.hop('mau',M.vang,s*1.42,2.1,-.21,.07,2.1,.02,0,0);G.hop('mau',M.vang,s*.62,1.9,-.56,.3,1.1,.03,0,0);G.hop('mau',M.son,s*.76,1.3,-.1,.1,.1,.9);G.cau('mau',M.vang,s*.76,1.34,.38,.09)}
    G.hop('mau',M.son,0,3.36,-.25,3.2,.34,.3);G.hop('mau',M.vang,0,3.36,-.09,2.9,.14,.03,0,0);for(const s of[1,-1])G.thanh('mau',M.vang,[V(s*1.3,3.2,-.1),V(s*.8,3.08,-.1),V(s*.4,3.16,-.1)],.06,.1,.5,0);
    // tượng ngồi: áo đỏ, bổ tử vàng, chắp tay, râu dài, mũ miện
    qc(s1,0,1.22,.12,.72,.36,.56);for(const s of[1,-1]){qc(s1,s*.36,1.2,.42,.27,.26,.36);qc(s1,s*.46,1.72,.02,.22,.34,.26);G.thanh('mau',s1,[V(s*.5,1.85,.02),V(s*.48,1.58,.24),V(s*.14,1.62,.42)],.22,.24,.9);G.cau('mau',VG,s*.44,1.96,.1,.12,.05,.1,0)}
    qc(s1,0,1.72,0,.42,.5,.32);G.hop('mau',VG,0,1.36,.66,.34,.36,.03,0,0);qc(da,0,1.68,.46,.13,.08,.1);qc(da,0,2.34,.06,.215,.27,.215);for(const s of[1,-1]){G.cau('mau',da,s*.22,2.3,.04,.04,.1,.06);G.cau('mau',toc,s*.08,2.37,.262,.028,.016,.012,0);G.thanh('mau',toc,[V(s*.03,2.245,.27),V(s*.1,2.22,.25)],.02,.02,.5,0)}G.cau('mau',B?'#6f5430':'#b2483c',0,2.205,.262,.04,.014,.012,0);G.thanh('mau',toc,[V(0,2.13,.24),V(0,1.98,.3),V(0,1.8,.33)],.1,.05,.35,0);
    if(B){G.cau('mau','#6f5430',0,2.53,.02,.235,.14,.235);G.tru('mau','#6f5430',0,2.6,-.02,.15,.16)}else{G.tru('mau','#2e2440',0,2.5,.05,.225,.07);G.tru('mau',VG,0,2.57,.05,.235,.24);G.hop('mau',M.son,0,2.69,.29,.16,.12,.02,0,0);G.cau('mau',VG,0,2.84,.05,.2,.07,.2);}
    vc(d,o,0,0,1.8,1.12)},
  nha_bia(G,o,d){const{dai,rong,hien,noc}=o,a=dai/2,b=rong/2;
    G.hop('san','#f3d3b4',0,.005,0,dai+.1,.05,rong,0,0);for(const s of[1,-1]){G.hop('da',M.da,0,.008,s*(b+.02),dai+.3,.07,.2,0,0);G.hop('da',M.da,s*(a+.05),.008,0,.2,.07,rong,0,0)}
    const tr=o.cot.filter(c=>c[1]>0),sa=o.cot.filter(c=>c[1]<0),zt=tr[0][1],zs=sa[0][1];
    for(const[x,z]of o.cot){cot(G,M.go,x,z,.125,hien+.05);vt(d,o,x,z,.15)}
    for(const z of[zt,zs])G.hop('mau',M.go_toi,0,hien+.08,z,dai-.1,.2,.17);
    for(const[x]of tr){const y=hien+.2,gi=(zt+zs)/2;G.thanh('mau',M.go_toi,[V(x,y,zs),V(x,y,zt)],.13,.16);if(Math.abs(x)<a-2)G.tru('mau',M.go,x,y+.1,gi,.09,noc-hien-.75,0)}
    G.hop('mau',M.go_toi,0,noc-.35,0,dai-3,.16,.16,0,0);
    mai(G,{hx:a+.35,hz:Math.max(b,Math.abs(zs))+.35,tx:a-1.5,tz:0,y0:hien+.02,y1:noc,cong:.42});
    for(let i=1;i<tr.length-1;i+=2)longDen(G,tr[i][0],hien-.38,zt+.28)},
  dinh_bia(G,o,d){const{rong,hien,noc}=o,b=rong/2-.45,w=.3,mo=1.35;
    G.hop('san','#f3d3b4',0,.006,0,rong,.06,rong,0,0);for(const s of[1,-1]){G.hop('da',M.da,0,.012,s*rong/2,rong+.2,.08,.2,0,0);G.hop('da',M.da,s*rong/2,.012,0,.2,.08,rong,0,0)}
    for(let h=0;h<4;h++){const g=h*PI/2,C=Math.cos(g),S=Math.sin(g),m=(mo+b)/2,l=b-mo;
      for(const s of[1,-1]){const x=s*m*C+b*S,z=-s*m*S+b*C;G.hop('mau',M.trang,x,hien/2,z,l+w,hien,w,g);const f=s*(mo+.02),x2=f*C+(b+.03)*S,z2=-f*S+(b+.03)*C;G.hop('mau',M.bo,x2,hien*.45,z2,.42,hien*.86,w+.1,g);G.hop('mau',M.bo,x2,hien*.9,z2,.54,.14,w+.2,g,0);
        // biển gỗ son, để trơn (không bịa chữ)
        const k=s*(m+.28),x3=k*C+(b+.17)*S,z3=-k*S+(b+.17)*C;G.hop('mau',M.son_toi,x3,1.55,z3,l*.52,1.25,.05,g,0);
        const c=Math.cos(o.xoay),q=Math.sin(o.xoay);d.push({kieu:'hop',x:o.x+x*c+z*q,z:o.z-x*q+z*c,rx:(l+w)/2+.05,rz:w/2+.06,xoay:o.xoay+g})}
      G.hop('mau',M.go_toi,b*S,hien+.06,b*C,b*2+.5,.24,.34,g)}
    for(const x of[-1,1])for(const z of[-1,1])G.thanh('mau',M.go_toi,[V(x*b,hien,z*b),V(x*.5,noc-.5,z*.1)],.14,.14);
    mai(G,{hx:rong/2+.5,hz:rong/2+.5,tx:1.45,tz:0,y0:hien+.05,y1:noc,cong:.62,dao:1.15});for(const s of[1,-1])G.thanh('mau',M.bo,[V(s*1.35,noc+.2,0),V(s*1.5,noc+.5,0),V(s*1.75,noc+.62,0)],.2,.14,.7)},
};

/** Chỉ lấy vật cản của một khu, không dựng hình (để tìm đường qua khu chưa tải). */
export function vatCanCua(khu){const d=[],gia=new Proxy({},{get:()=>()=>gia});for(const o of khu.vat)LOAI[o.loai]?.(gia,o,d);for(const b of khu.bia||[])d.push({kieu:'hop',x:b.x,z:b.z,rx:.74,rz:.95,xoay:b.xoay,cao:1.25});return d}
/** Dựng một khu từ JSON. Không dựng rùa và bia, chỉ chừa chỗ và trả vật cản của chúng. */
/** Mái nhà dạng khối gọn cho camera: nửa rộng, nửa sâu, cao mép hiên và nóc. */
export const maiCua=khu=>khu.vat.flatMap(o=>{const b=(rx,rz,hien=o.hien,noc=o.noc)=>[{x:o.x,z:o.z,xoay:o.xoay||0,rx,rz,hien,noc}];
  switch(o.loai){case'dien':return[...b(o.rong/2+.75,o.sau/2+.75),...(o.gac?b(o.gac.rong/2+1,o.gac.sau/2+1,o.noc,o.gac.noc):[])];case'lau':return b(o.rong/2+.35,o.rong/2+.35);case'dinh_bia':return b(o.rong/2+.5,o.rong/2+.5);
    case'nha_bia':return b(o.dai/2+.35,o.rong/2+.5);case'cong_ba_gian':return b(o.rong/2+.15,o.sau/2+.55);case'khue_van_cac':return b(o.nen/2+.3,o.nen/2+.3,o.cao_tru,o.cao_tru+.1);default:return[]}});
export function dungKhu(khu){const nhom=new T.Group(),vatCan=[],G=new Gop();nhom.name=khu.ma;
  for(const o of khu.vat){const f=LOAI[o.loai];if(!f)continue;G.dat(o.x||0,o.z||0,o.xoay||0);f(G,o,vatCan)}
  for(const b of khu.bia||[])vatCan.push({kieu:'hop',x:b.x,z:b.z,rx:.74,rz:.95,xoay:b.xoay,cao:1.25}); // rùa và bia do phần khác dựng
  const hinh=G.xong(nhom);
  return{nhom,vatCan,mai:maiCua(khu),capNhat(){},huy(){nhom.removeFromParent();hinh.forEach(h=>h.dispose());nhom.clear()}}}

/* ---------- Nền: đất, cỏ, trời, mây, đèn ---------- */
export function dungNen(){
  const nhom=new T.Group(),Vl=vatLieu(),G=new Gop();nhom.name='nen';G.dat(0,0);
  const AO=[[20.5,31.4,12.9,35.4],[-26.6,-15.6,12.35,34.9],[-12.45,14.3,-33.75,-8.25]]; // lỗ cho ao và giếng, khớp du-lieu/khu
  const phang=(lop,c,y,ngoai,lo)=>{const s=new T.Shape(ngoai.map(p=>new T.Vector2(p[0],-p[1])));for(const[a,b,e,f]of lo)s.holes.push(new T.Path([[a,e],[a,f],[b,f],[b,e]].map(p=>new T.Vector2(p[0],-p[1]))));const g=new T.ShapeGeometry(s);g.rotateX(-PI/2);if(lop==='co'){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/7,u.getY(i)/7)}G.them(lop,g,c,null,false);g.dispose()};
  const o4=(a,b,e,f)=>[[a,e],[b,e],[b,f],[a,f]];
  phang('co','#fff',0,o4(-190,190,-330,190),AO);for(const[a,b,e,f]of AO)G.o('co','#fff',a-.3,b+.3,e-.3,f+.3,-.85);
  // lối gạch: sân quanh giếng (chừa dải cỏ), lối chính, hai lối bên, lối ngang
  phang('san','#fff',.01,o4(-34.3,32,-45.4,-2.6),[[-16,17.8,-35.9,-6.3]]);
  for(const[a,b,e,f]of[[-2.3,3.7,-8.2,-6.3],[-3.5,3.1,-35.9,-33.7],[-16,-12.4,-21.9,-19.4],[14.2,17.8,-21.6,-18.8],[-4.4,2.2,-52,-45.3],[-17.2,16.6,-107.6,-51.6],[-4.6,4.1,-113,-107],[-17.4,14.2,-147.6,-112.5],[-32,29.6,-147,-142],[-33,30,-167.2,-157],[-22.6,-17.2,-182.4,-141.8],[14,18,-182.4,-141.8],[-28.4,24.2,-182.4,-180.4]])G.o('san','#fff',a,b,e,f,.01);
  phang('san','#fff',.01,[[-1.75,3.4],[1.75,3.4],[3.05,45.2],[3.05,70],[-.6,70],[-.6,45.2]],[]);
  phang('san','#fff',.01,[[-15,4.5],[-15,-2.7],[-16.9,-2.7],[-16.9,4.5]].reverse(),[]);phang('san','#fff',.01,[[16.3,4.5],[16.3,-2.7],[18.2,-2.7],[18.2,4.5]],[]);
  phang('san','#fff',.01,[[-16.9,4.5],[-15,4.5],[-13.8,11],[-13.8,52],[-15.3,52],[-15.3,11]],[]);phang('san','#fff',.01,[[16.3,4.5],[18.2,4.5],[18.9,11],[18.9,52],[17.1,52],[17.1,11]],[]);
  for(const[z,k]of[[8.3,.8],[39.3,.8]]){G.o('san','#fff',-15.2,-1.5,z-k,z+k,.014);G.o('san','#fff',1.9,17.6,z-k,z+k,.014)}
  // cây xa bao quanh, không đổ bóng
  const la=[];{const R=(n=>()=>(n=(n*16807)%2147483647)/2147483647)(1484),them=(x,z,k)=>{const h=(5+R()*3.5)*k,g=new T.CylinderGeometry(.6,1,1,6);G.them('mau',g,M.than,new T.Matrix4().makeScale(.32,h*.6,.32).setPosition(x,h*.3,z),false);g.dispose();for(let i=0;i<3;i++){const a=i*2.6+R()*1.2,r=(1.7+R()*.9)*k;la.push([x+(i?Math.cos(a)*r*.75:0),h*(i?.62+R()*.16:.86),z+(i?Math.sin(a)*r*.75:0),r,r*.78,MAU.la[(R()*3)|0]])}};
    for(let z=-198;z<100;z+=6.4)for(const s of[-1,1])them(s*(z<0?44.5:38.5)+R()*4*s,z+R()*4,1+R()*.3);for(let x=-34;x<36;x+=7.5){if(Math.abs(x)>6)them(x,60+R()*8,1.1);them(x,-199-R()*5,1.5);them(x,92+R()*6,1.5)}}
  const hinh=G.xong(nhom);nhom.children.forEach(o=>{o.castShadow=false});
  const mLa=[0,1,2,3,4,5].map(k=>{const ds=la.filter(q=>(q[0]>0?3:0)+(q[2]<-34?0:q[2]<30?1:2)===k),o=new T.InstancedMesh(CAU_NHO,Vl.la,ds.length);ds.forEach(([x,y,z,r,h,c],i)=>{o.setMatrixAt(i,m4.makeScale(r,h,r).setPosition(x,y,z));o.setColorAt(i,mau.set(c))});o.name='la-xa';nhom.add(o);return o}); // chia sáu cụm để khuất là bỏ vẽ
  // trời
  const NGAY=new T.Color(MAU.troi),TOI=new T.Color(MAU.troi_toi),uT={uChan:{value:NGAY.clone()},uDinh:{value:new T.Color('#f3c58a')}},DN=new T.Color('#f5cd94'),DT=new T.Color('#1d1438');
  const vom=new T.Mesh(new T.SphereGeometry(300,24,14),new T.ShaderMaterial({uniforms:uT,side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying float vY;void main(){vY=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float vY;uniform vec3 uChan,uDinh;void main(){gl_FragColor=vec4(mix(uChan,uDinh,smoothstep(.02,.75,vY)),1.);\n#include <colorspace_fragment>\n}'}));vom.frustumCulled=false;vom.renderOrder=-2;nhom.add(vom);
  const mayM=new T.InstancedMesh(new T.SphereGeometry(1,10,6),Vl.may,44);let im=0;for(let i=0;i<11;i++){const a=i/11*PI*2+.3*(i%3),r=150+(i*53%50),y=42+(i*37%40),k=6+(i*29%5);for(let j=0;j<4;j++){const d=(j-1.6)*k*1.1;mayM.setMatrixAt(im++,m4.makeScale(k*(1.25-Math.abs(j-1.6)*.28),k*(.72-Math.abs(j-1.6)*.16),k*.8).setPosition(Math.cos(a)*r-Math.sin(a)*d,y+(j%2)*k*.2,Math.sin(a)*r+Math.cos(a)*d))}}mayM.frustumCulled=false;nhom.add(mayM);
  const gs=new T.BufferGeometry(),ps=[];for(let i=0;i<220;i++){const a=i*2.39996,y=.12+.86*((i*.618)%1),q=Math.sqrt(1-y*y);ps.push(Math.cos(a)*q*280,y*280,Math.sin(a)*q*280)}gs.setAttribute('position',new T.Float32BufferAttribute(ps,3));
  const sao=new T.Points(gs,new T.PointsMaterial({color:'#ffe9b0',size:2.4,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));sao.visible=false;sao.frustumCulled=false;nhom.add(sao);
  // đèn: nắng có bóng, vùng bóng đi theo camera
  const troi=new T.HemisphereLight('#fff6e0','#d99b6a',1.9),nang=new T.DirectionalLight('#fff0cf',2.5),NUA=21,CO=2048,huong=V(5,9,7).normalize();nang.castShadow=true;nang.shadow.mapSize.set(CO,CO);nang.shadow.radius=3;nang.shadow.bias=-.0012;nang.shadow.normalBias=.09;Object.assign(nang.shadow.camera,{left:-NUA,right:NUA,top:NUA,bottom:-NUA,near:1,far:90});nhom.add(troi,nang,nang.target);
  const suong=new T.Fog(NGAY.clone(),38,135),px=V(0,0,0).crossVectors(V(0,1,0),huong).normalize(),py=V(0,0,0).crossVectors(huong,px),tam=V(0,0,0),nhin=V(0,0,0);let cam=null,canh=null;
  vom.onBeforeRender=(r,s,c)=>{if(!c.isOrthographicCamera)cam=c};
  nhom.addEventListener('added',()=>{if(nhom.parent?.isScene){canh=nhom.parent;canh.fog=suong;canh.background=suong.color}});
  nhom.addEventListener('removed',()=>{if(canh?.fog===suong){canh.fog=null;canh.background=null}canh=null});
  const datDen=()=>{if(cam){cam.getWorldDirection(nhin);nhin.y=0;if(nhin.lengthSq()>1e-4)nhin.normalize();tam.setFromMatrixPosition(cam.matrixWorld).addScaledVector(nhin,NUA*.62);tam.y=0}
    const o=NUA*2/CO*8,a=Math.round(tam.dot(px)/o)*o,b=Math.round(tam.dot(py)/o)*o,c=tam.dot(huong);nang.target.position.copy(px).multiplyScalar(a).addScaledVector(py,b).addScaledVector(huong,c);nang.position.copy(nang.target.position).addScaledVector(huong,45)};datDen();
  let kCu=-1;
  const datToi=k=>{k=Math.min(1,Math.max(0,k));if(Math.abs(k-kCu)<.001)return;kCu=k;suong.color.lerpColors(NGAY,TOI,k);uT.uChan.value.copy(suong.color);uT.uDinh.value.lerpColors(DN,DT,k);troi.intensity=1.9-1.25*k;nang.intensity=2.5-1.9*k;Vl.may.color.set('#fffaf0').lerp(mau.set('#5a4470'),k);Vl.den.emissiveIntensity=.12+1.5*k;sao.visible=k>.02;sao.material.opacity=k};datToi(0);
  return{nhom,vatCan:[],capNhat(dt,t){datDen();if(!NHE){mayM.rotation.y=t*.004;Vl.nuoc.map.offset.set(t*.012,Math.sin(t*.4)*.02)}},datToi,
    huy(){nhom.removeFromParent();hinh.forEach(h=>h.dispose());for(const o of[vom,mayM,sao])o.geometry.dispose();mLa.forEach(o=>o.dispose());mayM.dispose();vom.material.dispose();sao.material.dispose();nang.dispose()}}}
