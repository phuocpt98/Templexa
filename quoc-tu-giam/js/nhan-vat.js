// Nhân vật nam, nữ mặc áo dài. Cả người là một SkinnedMesh + một lưới viền, tà áo là lưới riêng: 4 lệnh vẽ (chưa tính bóng).
// Phải của nhân vật là -x (nhìn về +z).
import * as T from 'three';
import {CAO_NGUOI,MAU,NHE} from './cau-hinh.js';
import {toon,vien,veCanvas,hoaBaoTien,dayHoa} from './do-hoa.js';

const KIEU={
  nam:{ao:'#b5392c',aoDam:'#8f2a22',hoa:'#cf5a3e',net:'#e0a04a',quan:'#fbf1dc',giay:'#4f2f22',toc:'#35211b',mat:'#8a4a2b',
    than:[[.58,.142],[.64,.143],[.72,.14],[.82,.146],[.92,.158],[.98,.155],[1.02,.128],[1.05,.088],[1.065,.062]],vai:.158,tayAo:[.056,.05,.053,.066],
    ta:{rx0:.144,rx1:.2,rz0:.108,rz1:.15,day:.205}},
  nu:{ao:'#f3b93f',aoDam:'#d98b2b',hoa:'#e8705a',net:'#b5392c',quan:'#fff6e6',giay:'#b5392c',toc:'#3a211c',mat:'#8a4a2b',
    than:[[.58,.138],[.64,.132],[.72,.108],[.78,.104],[.86,.118],[.93,.13],[.98,.13],[1.02,.108],[1.05,.072],[1.065,.053]],vai:.134,tayAo:[.047,.041,.044,.064],
    ta:{rx0:.133,rx1:.21,rz0:.1,rz1:.155,day:.15}}};
const DA_NGUOI='#f6c9a0',MA='#ef9a80',DEP=.76; // DEP: độ dẹt của thân theo z
const HONG=.61,DUI=.28,CANG=.26,CO_CHAN=.07,CO_TAY1=.19,CO_TAY2=.205,VAI_Y=.985,DAU_Y=1.325;
const {sin,cos,max,min,abs,PI,hypot,exp}=Math,kep=(x,a=0,b=1)=>min(b,max(a,x)),muot=(x,a,b)=>{x=kep((x-a)/(b-a));return x*x*(3-2*x)},tron=(a,b,k)=>a+(b-a)*k;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

/* ---------- Gom hình ---------- */
function thoDung(){const p=[],n=[],m=[],u=[],si=[],sw=[],coVien=[],khongVien=[],mauT=new T.Color(),nm=new T.Matrix3(),v=V();
  // xuong: số, hoặc hàm (điểm)=>[a,b,trọng số b]; uv: null = ô trắng, hoặc hàm (u,v)=>[u,v]
  return{them(hinh,mau,xuong,{mt=null,uv=null,vien=true}={}){const g=hinh.index?hinh:hinh.clone().setIndex([...Array(hinh.attributes.position.count).keys()]),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,goc=p.length/3;
      if(mt)nm.getNormalMatrix(mt);
      for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);if(mt)v.applyMatrix4(mt);p.push(v.x,v.y,v.z);const w=typeof xuong==='function'?xuong(v):[xuong,0,0];si.push(w[0],w[1],0,0);sw.push(1-w[2],w[2],0,0);
        mauT.set(typeof mau==='function'?mau(v,i):mau);m.push(mauT.r,mauT.g,mauT.b);v.fromBufferAttribute(N,i);if(mt)v.applyMatrix3(nm);v.normalize();n.push(v.x,v.y,v.z);const t=uv?uv(U.getX(i),U.getY(i)):[.985,.015];u.push(...t)}
      const I=g.index,ds=vien?coVien:khongVien;for(let i=0;i<I.count;i+=3){const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2);if(dt3(P,a,b,c)>1e-10)ds.push(a+goc,b+goc,c+goc)}
      hinh.dispose();if(g!==hinh)g.dispose()},
    xong(){const g=new T.BufferGeometry(),f=(a,k)=>new T.Float32BufferAttribute(a,k);g.setAttribute('position',f(p,3));g.setAttribute('normal',f(n,3));g.setAttribute('color',f(m,3));g.setAttribute('uv',f(u,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',f(sw,4));
      const gv=new T.BufferGeometry();for(const k of['position','normal','skinIndex','skinWeight'])gv.setAttribute(k,g.attributes[k]);gv.setIndex(coVien);g.setIndex([...coVien,...khongVien]);return{g,gv}}}}
const _a=V(),_b=V(),_c=V();const dt3=(P,a,b,c)=>{_a.fromBufferAttribute(P,a);_b.fromBufferAttribute(P,b).sub(_a);_c.fromBufferAttribute(P,c).sub(_a);return _b.cross(_c).lengthSq()};
const tien=(ds,k)=>new T.LatheGeometry(ds.map(([y,r])=>new T.Vector2(max(r,1e-4),y)),k,PI/2); // ds: [cao, bán kính], từ dưới lên
const cau=(a,b,rx,ry,rz,bien)=>{const g=new T.SphereGeometry(1,a,b),p=g.attributes.position;for(let i=0;i<p.count;i++){const d=V().fromBufferAttribute(p,i),k=bien?bien(d):1;p.setXYZ(i,d.x*rx*k,d.y*ry*k,d.z*rz*k)}g.computeVertexNormals();vaDuong(g,a,b);return g};
// SphereGeometry có đường nối: gộp pháp tuyến hai mép để không lộ vệt
function vaDuong(g,a,b){const n=g.attributes.normal,x=V(),y=V();for(let j=0;j<=b;j++){const i=j*(a+1),k=i+a;x.fromBufferAttribute(n,i).add(y.fromBufferAttribute(n,k)).normalize();n.setXYZ(i,x.x,x.y,x.z);n.setXYZ(k,x.x,x.y,x.z)}}
// như trên, cho LatheGeometry
function vaTien(g,k,n){g.computeVertexNormals();const N=g.attributes.normal,x=V(),y=V();for(let j=0;j<n;j++){const b=k*n+j;x.fromBufferAttribute(N,j).add(y.fromBufferAttribute(N,b)).normalize();N.setXYZ(j,x.x,x.y,x.z);N.setXYZ(b,x.x,x.y,x.z)}}
const mt=(x,y,z,rx=0,ry=0,rz=0,s=1)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),typeof s==='number'?V(s,s,s):s);

/* ---------- Vải ---------- */
// nửa trái: tà áo (hoa mọc từ gấu lên); nửa phải: thân và tay áo; góc phải dưới: ô trắng cho phần không hoa
function vai(k,nu){return veCanvas(1024,1024,(g,w)=>{g.fillStyle=k.ao;g.fillRect(0,0,w,w);
  if(nu){const c='#fff0c9';dayHoa(g,[[90,930],[215,800],[345,900],[440,770]],58,k.hoa,k.net);for(const[x,y,r]of[[130,640,34],[330,610,40],[230,470,26],[400,430,22],[110,330,18],[300,250,16]])hoaBaoTien(g,x,y,r,r>24?k.hoa:c,k.net);
    for(const[x,y]of[[590,560],[700,700],[830,590],[940,720],[620,830],[780,850],[640,400],[800,380],[930,450],[560,250],[720,220],[880,240]])hoaBaoTien(g,x,y,17,c,k.net)}
  else{for(let j=0;j<5;j++)for(let i=0;i<2;i++)hoaBaoTien(g,130+i*230+(j%2?60:0),130+j*185,50,k.hoa,k.net);for(let j=0;j<7;j++)for(let i=0;i<4;i++)hoaBaoTien(g,575+i*122+(j%2?55:0),70+j*140,27,k.hoa,k.net)}
  g.fillStyle=k.net;g.fillRect(0,w-14,w/2,14);g.fillStyle='#fff';g.fillRect(w-48,w-48,48,48)})}

/* ---------- Xương ---------- */
const X={goc:0,hong:1,than:2,nguc:3,dau:4,mat:5,tayP1:6,tayP2:7,banP:8,tayT1:9,tayT2:10,banT:11,chanP1:12,chanP2:13,banChanP:14,chanT1:15,chanT2:16,banChanT:17,toc1:18,toc2:19};
function dungXuong(k){const cha=[-1,0,1,2,3,4,3,6,7,3,9,10,1,12,13,1,15,16,4,18],v=k.vai,vt=[[0,0,0],[0,HONG,0],[0,.68,0],[0,.85,0],[0,1.08,0],[0,DAU_Y,0]];
  for(const s of[-1,1])vt.push([s*v,VAI_Y,0],[s*v,VAI_Y-CO_TAY1,0],[s*v,VAI_Y-CO_TAY1-CO_TAY2+.04,0]);
  for(const s of[-1,1])vt.push([s*.07,HONG,0],[s*.07,HONG-DUI,0],[s*.07,CO_CHAN,0]);
  vt.push([0,1.27,-.19],[0,1.0,-.2]);
  const ds=vt.map(()=>new T.Bone());ds.forEach((b,i)=>{const c=cha[i];b.position.set(...vt[i]);if(c>=0){b.position.sub(V(...vt[c]));ds[c].add(b)}});return{ds,vt}}

/* ---------- Dựng hình ---------- */
function dungNguoi(k,nu){const d=thoDung(),them=d.them;
  const wThan=v=>v.y<.78?[X.hong,X.than,muot(v.y,.63,.74)]:[X.than,X.nguc,muot(v.y,.8,.92)];
  // thân áo: phía dưới eo là cạp quần, nấp sau tà
  them(tien([[.5,0],[.505,.1],[.55,k.than[0][1]-.008],[.63,k.than[1][1]-.008],[.66,k.than[1][1]-.02],[.67,0]],14),k.quan,X.hong,{mt:mt(0,0,0,0,0,0,V(1,1,DEP))});
  them(tien([[.625,k.than[1][1]-.03],[.632,k.than[1][1]-.004],...k.than.slice(1)],20),'#fff',wThan,{mt:mt(0,0,0,0,0,0,V(1,1,DEP)),uv:(u,v)=>[.52+u*.44,.08+v*.55]});
  // cổ, cổ áo đứng, cúc
  them(new T.CylinderGeometry(.045,.05,.12,12,1,true),DA_NGUOI,X.nguc,{mt:mt(0,1.09,0),vien:false});
  const rc=nu?.055:.064;them(tien([[1.03,rc+.016],[1.09,rc],[1.092,rc-.008],[1.06,rc-.01]],16),k.aoDam,X.nguc,{mt:mt(0,0,0,0,0,0,V(1,1,.9))});
  const mat=(x,y)=>{let i=1;while(i<k.than.length-1&&k.than[i+1][0]<y)i++;const a=k.than[i],b=k.than[i+1]||a,r=tron(a[1],b[1],kep((y-a[0])/((b[0]-a[0])||1)));return DEP*Math.sqrt(max(0,r*r-x*x))};
  for(const[x,y]of[[-.008,1.04],[-.045,1.012],[-.085,.975],[nu?-.1:-.118,.9],[nu?-.09:-.118,.81]])them(new T.SphereGeometry(.0095,7,5),MAU.vang,wThan,{mt:mt(x,y,mat(x,y)+.003),vien:false});
  // tay áo + bàn tay
  for(const s of[-1,1]){const P=s<0,a=P?X.tayP1:X.tayT1,b=a+1,c=a+2,x=s*k.vai,[r0,r1,r2,r3]=k.tayAo,ek=VAI_Y-CO_TAY1,ct=ek-CO_TAY2+.045;
    them(tien([[ct+.012,0],[ct+.008,r3-.012],[ct,r3],[ct+.05,tron(r2,r3,.5)],[ek-.06,r2],[ek-.025,r1],[ek,r1],[ek+.025,r1],[ek+.07,tron(r0,r1,.6)],[VAI_Y-.03,r0],[VAI_Y+.01,r0*.95],[VAI_Y+.035,r0*.66],[VAI_Y+.047,0]],10),v=>v.y<ct+.012?k.aoDam:'#fff',v=>[a,b,1-muot(v.y,ek-.03,ek+.03)],{mt:mt(x,0,0),uv:(u,v)=>[.52+u*.3,.06+v*.6]});
    const by=ek-CO_TAY2;them(cau(10,7,.028,.052,.04),DA_NGUOI,c,{mt:mt(x,by+.002,0)});them(cau(6,5,.014,.03,.015),DA_NGUOI,c,{mt:mt(x-s*.012,by+.012,.036,-.55),vien:false})}
  // quần ống rộng + giày
  for(const s of[-1,1]){const a=s<0?X.chanP1:X.chanT1,x=s*.07,g=HONG-DUI,l=nu?.1:.088;
    them(tien([[CO_CHAN+.012,0],[CO_CHAN+.004,l-.014],[CO_CHAN-.02,l],[CO_CHAN+.06,l-.008],[g-.07,.078],[g,.073],[g+.06,.076],[HONG-.06,.078],[HONG+.01,.06],[HONG+.03,0]],12),k.quan,v=>[a,a+1,1-muot(v.y,g-.05,g+.05)],{mt:mt(x,0,0)});
    them(cau(12,8,.05,.045,.098,e=>e.y<-.25?1/max(.25,abs(e.y))*.25*1.02:1),k.giay,a+2,{mt:mt(x,.0126,.035)})}
  // đầu
  const R=[.215,.215,.2],tren=(x,y,o=0)=>{const q=V(x/R[0],y/R[1],0);q.z=Math.sqrt(max(0,1-q.x*q.x-q.y*q.y));const n=V(q.x/R[0],q.y/R[1],q.z/R[2]).normalize();return{p:V(q.x*R[0],q.y*R[1]+DAU_Y,q.z*R[2]).addScaledVector(n,o),n}};
  const dan=(x,y,o,lan=0,sc=1)=>{const{p,n}=tren(x,y,o),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),n).multiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),lan));return new T.Matrix4().compose(p,q,V(sc,sc,sc))};
  them(cau(22,15,...R,e=>1+.03*muot(-e.y,.1,.8)*muot(e.z,-.2,.6)),DA_NGUOI,X.dau,{mt:mt(0,DAU_Y,0)});
  for(const s of[-1,1]){if(!nu)them(cau(10,8,.026,.042,.034),DA_NGUOI,X.dau,{mt:mt(s*.214,DAU_Y-.025,-.005)});
    them(cau(12,8,.0265,.04,.01),'#3a211c',X.mat,{mt:dan(s*.083,-.01,.001),vien:false});
    them(cau(7,5,.0095,.012,.004),'#ffffff',X.mat,{mt:dan(s*.083-.009,.008,.011),vien:false});them(cau(6,5,.005,.006,.003),'#ffe9c9',X.mat,{mt:dan(s*.083+.009,-.028,.0095),vien:false});
    if(nu)for(const[q,z]of[[.021,.55],[.027,.95]])them(new T.CapsuleGeometry(.0042,.016,2,5),'#3a211c',X.mat,{mt:dan(s*(.083+q),.022-(z-.55)*.025,.004,-s*z),vien:false});
    them(cau(9,5,nu?.03:.033,nu?.006:.0095,.006),k.toc,X.dau,{mt:dan(s*.085,nu?.062:.06,.003,s*(nu?-.12:-.05)),vien:false});
    them(cau(10,4,.032,.019,.003),MA,X.dau,{mt:dan(s*.128,-.068,.001),vien:false})}
  them(cau(8,6,.012,.009,.01),'#eeb389',X.dau,{mt:dan(0,-.045,.003),vien:false});
  {const ds=[];for(let i=-4;i<=4;i++){const x=i*.0085;ds.push(tren(x,-.093+x*x*9,.003).p)}them(new T.TubeGeometry(new T.CatmullRomCurve3(ds),8,nu?.0062:.005,5),nu?'#c23b34':'#9a4a33',X.dau,{vien:false})}
  // tóc: chụp từ đỉnh đầu xuống tới chân tóc theo từng hướng, mép cuộn vào trong nên gọn nét
  {const K1=34,K2=9,pos=[],ix=[],han=nu?a=>tron(.84,1.98,muot(a,.12,1.08))+.5*muot(a,1.3,2.2):a=>1.02+.72*muot(a,.72,.95)-.2*muot(a,1.2,1.5)+.62*muot(a,1.75,2.1);
    for(let j=0;j<=K2+1;j++)for(let i=0;i<K1;i++){let a=i/K1*2*PI;a=a-.32*sin(a)-.06*sin(2*a);const g=min(a,2*PI-a),h=han(g),cuoi=j>K2,o=cuoi?h-.03:h*min(1,j/K2),d=cuoi?.94:1.035+.05*sin(min(o,PI/2));pos.push(sin(o)*sin(a)*R[0]*d,cos(o)*R[1]*d,sin(o)*cos(a)*R[2]*(d+.02))}
    for(let j=0;j<=K2;j++)for(let i=0;i<K1;i++){const a=j*K1+i,b=j*K1+(i+1)%K1;ix.push(a,a+K1,b,b,a+K1,b+K1)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();
    const N=g.attributes.normal;for(let i=0;i<K1;i++)N.setXYZ(i,0,1,0);them(g,k.toc,X.dau,{mt:mt(0,DAU_Y+.002,-.004)})}
  if(nu){ // tóc dài buông lưng, buộc nơ đỏ; hai lọn bên má; bông sen cài bên trái
    const g=tien([[.7,0],[.712,.03],[.75,.06],[.82,.085],[.92,.096],[.99,.088],[1.03,.076],[1.07,.09],[1.14,.12],[1.22,.14],[1.3,.11],[1.35,0]],14);
    const lung=y=>-.13-.04*muot(y,1.02,1.18)+.07*muot(y,1.2,1.35);
    const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,p.getZ(i)*.46+lung(y)-.012*sin((y-.7)*13))}vaTien(g,14,12);
    them(g,k.toc,v=>v.y>1.1?[X.dau,X.toc1,1-muot(v.y,1.16,1.3)]:[X.toc1,X.toc2,1-muot(v.y,.86,1.06)]);
    const z=lung(1.03)-.012*sin(.33*13);them(new T.TorusGeometry(.066,.015,6,14),MAU.son,X.toc1,{mt:mt(0,1.03,z,PI/2,0,0,V(1.12,.66,1))});
    for(const s of[-1,1]){them(cau(10,6,.052,.032,.016,e=>.72+.4*abs(e.x)),MAU.son,X.toc1,{mt:mt(s*.05,1.04,z-.05,0,0,s*.3)});them(cau(6,5,.016,.055,.009),MAU.son,X.toc1,{mt:mt(s*.022,.975,z-.052,0,0,s*.28),vien:false})}
    them(new T.SphereGeometry(.017,8,6),MAU.vang,X.toc1,{mt:mt(0,1.035,z-.06),vien:false});
    for(const s of[-1,1])them(tien([[-.13,0],[-.115,.012],[-.06,.024],[0,.03],[.07,.03],[.12,0]],8),k.toc,X.dau,{mt:mt(s*.203,DAU_Y-.07,.045,.06,0,s*.05,V(.8,1,1.15))});
    const hoa=V(.172,DAU_Y+.135,.062),q=new T.Quaternion().setFromUnitVectors(V(0,0,1),V(.75,.5,.42).normalize());
    for(const[n,r,l,m]of[[7,.036,0,'#f08a86'],[5,.02,.3,'#ffc2b4']])for(let i=0;i<n;i++){const a=i/n*PI*2+l,M=new T.Matrix4().compose(hoa,q,V(1,1,1)).multiply(mt(cos(a)*r,sin(a)*r,r<.03?.012:0,0,0,a-PI/2)).multiply(mt(0,0,0,.5));them(cau(6,4,.017,.03,.008),m,X.dau,{mt:M,vien:false})}
    them(new T.SphereGeometry(.014,8,6),MAU.vang,X.dau,{mt:new T.Matrix4().compose(hoa.clone().add(V(.014,.011,.008)),q,V(1,1,1)),vien:false})}
  else{ // khăn đóng: vành nhiều nếp, trước trán gấp chữ nhân
    const ds=[];const nep=4,y0=.055,cao=.185;for(let i=0;i<nep;i++)for(const q of[0,.5])ds.push([y0+(i+q)/nep*cao,.243-.03*(i/nep)+(q?.007:-.004)]);ds.unshift([y0-.002,.19]);ds.push([y0+cao,.205],[y0+cao-.006,.19],[y0+cao-.035,.185],[y0+cao-.04,0]);
    const g=tien(ds,26),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=hypot(x,z);if(r<.15)continue;const a=Math.atan2(x,z);p.setY(i,p.getY(i)+.05*max(0,1-abs(a)/.6)*(1-muot(p.getY(i),y0+cao*.6,y0+cao))-.006*muot(-z,0,.2))}vaTien(g,26,ds.length);
    them(g,(v,i)=>{const j=i%ds.length;return j>0&&j<9&&j%2?'#641a17':k.aoDam},X.dau,{mt:mt(0,DAU_Y+.032,-.006,-.1,0,0,V(1,1,.97))});
    them(cau(12,8,.02,.02,.009),MAU.vang,X.dau,{mt:mt(0,DAU_Y+.172,.232,-.15),vien:true})}
  return d.xong()}

/* ---------- Tà áo ---------- */
const COT=10,HANG=8,MO=1.42;
function dungTa(k){const t=k.ta,n=(COT+1)*(HANG+1),P=new Float32Array(n*4*3),uv=[],idx=[],goc=[];
  for(const s of[1,-1])for(const lop of[0,1]){const g0=goc.length;for(let j=0;j<=HANG;j++)for(let i=0;i<=COT;i++){const u=i/COT*2-1,v=j/HANG,a=u*MO,e=lop*(.002+.006*v),rx=tron(t.rx0,t.rx1,Math.pow(v,.8))-e,rz=tron(t.rz0,t.rz1,Math.pow(v,.8))-e,cong=.012*v*u*u;
      goc.push({x:rx*sin(a),y:.648+(t.day-.648)*v+cong,z:s*rz*cos(a),u,v,s});uv.push(.01+.48*(s>0?i/COT:1-i/COT),.985-.98*v)}
    for(let j=0;j<HANG;j++)for(let i=0;i<COT;i++){const a=g0+j*(COT+1)+i,b=a+1,c=a+COT+1,d=c+1;(s>0)!==(lop===1)?idx.push(a,c,b,b,c,d):idx.push(a,b,c,b,d,c)}
    if(lop){const L=n,noi=(a,b)=>{const c=a-L,d=b-L;s>0?idx.push(a,b,c,b,d,c):idx.push(a,c,b,b,c,d)};
      for(let i=0;i<COT;i++)noi(g0+HANG*(COT+1)+i,g0+HANG*(COT+1)+i+1);for(let j=0;j<HANG;j++){noi(g0+(j+1)*(COT+1)+COT,g0+j*(COT+1)+COT);noi(g0+j*(COT+1),g0+(j+1)*(COT+1))}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.setAttribute('normal',new T.BufferAttribute(new Float32Array(P.length),3).setUsage(T.DynamicDrawUsage));
  return{g,goc}}

/* ---------- Tư thế ---------- */
// tayP/tayT: đích bàn tay trong hệ của ngực (gốc ở xương ngực); cui: gập người; dui/goi: gập thêm ở chân; ngua: ngửa đầu; ban: chắp tay
const tuTheMoi=()=>({tayP:V(),tayT:V(),cucP:V(),cucT:V(),cui:0,nghieng:0,xoay:0,ngua:0,quay:0,dui:0,goi:0,chap:0,nham:0});

export function taoNhanVat(kieu='nam'){const nu=kieu==='nu',k=KIEU[nu?'nu':'nam'],nhom=new T.Group();nhom.name='nhan-vat-'+(nu?'nu':'nam');
  const map=vai(k,nu),mNguoi=toon('#fff',{map,vertexColors:true}),mTa=toon('#fff',{map}),mVien=vien(.0075);
  const{g,gv}=dungNguoi(k,nu),{ds:B,vt}=dungXuong(k);nhom.add(B[0]);B[0].updateMatrixWorld(true);
  const ske=new T.Skeleton(B),nguoi=new T.SkinnedMesh(g,mNguoi),nv=new T.SkinnedMesh(gv,mVien),I=new T.Matrix4();
  for(const o of[nguoi,nv]){o.bind(ske,I);o.frustumCulled=false;nhom.add(o)}nguoi.castShadow=nguoi.receiveShadow=true;nv.userData.vien=1;
  const ta=dungTa(k),taMesh=new T.Mesh(ta.g,mTa),taV=new T.Mesh(ta.g,mVien);for(const o of[taMesh,taV]){o.frustumCulled=false;B[X.hong].add(o);o.position.y=-HONG}taMesh.castShadow=taMesh.receiveShadow=true;taV.userData.vien=1;
  // ép đúng chiều cao chung
  g.computeBoundingBox();const tl=CAO_NGUOI/g.boundingBox.max.y;nhom.scale.setScalar(1);const khung=new T.Group();khung.scale.setScalar(tl);for(const o of[...nhom.children])khung.add(o);nhom.add(khung);

  let tt='dung',pha=0,w={di:0,xoa:0,vai:0},tg={xoa:0,vai:0},chop=2,chay=0;
  const H={dung:tuTheMoi(),di:tuTheMoi(),xoa:tuTheMoi(),vai:tuTheMoi()},K=tuTheMoi();
  const do_=[0,0,0,0].map(()=>new Float32Array(HANG+1)); // lệch tà: trước-phải, trước-trái, sau-phải, sau-trái
  const M=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),d=V(),e=V(),f=V(),x=V(),y=V(),z=V(),s0=V(),tam=V(),qChap={};
  for(const s of[-1,1]){qChap[s]=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(1,0,0),V(0,-1,0),V(0,0,-1))).premultiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),.3))}
  const vaiY=VAI_Y-vt[X.nguc][1];
  // gập khuỷu hai đốt: đưa bàn tay tới đích, khuỷu ngả theo cuc
  function datTay(s,dich,cuc,chap){const a=s<0?X.tayP1:X.tayT1;s0.set(s*k.vai,vaiY,0);d.copy(dich).sub(s0);let L=d.length();d.multiplyScalar(1/(L||1));const L2=CO_TAY2-.04*chap;L=kep(L,.06,CO_TAY1+L2-.002);
    const c=(CO_TAY1*CO_TAY1+L*L-L2*L2)/(2*L),h=Math.sqrt(max(0,CO_TAY1*CO_TAY1-c*c));e.copy(cuc).addScaledVector(d,-cuc.dot(d)).normalize();
    f.copy(d).multiplyScalar(c).addScaledVector(e,h);x.crossVectors(d,e).normalize();
    y.copy(f).normalize().negate();z.crossVectors(x,y);q.setFromRotationMatrix(M.makeBasis(x,y,z));B[a].quaternion.copy(q);
    tam.copy(d).multiplyScalar(L).sub(f);y.copy(tam).normalize().negate();z.crossVectors(x,y);q2.setFromRotationMatrix(M.makeBasis(x,y,z));B[a+1].quaternion.copy(q).invert().multiply(q2);
    B[a+2].quaternion.identity();if(chap>.001)B[a+2].quaternion.slerp(q2.invert().multiply(qChap[s]),chap)}

  function capNhat(dt,t=0,tocDo){dt=kep(dt||0,0,.1);if(tocDo===undefined)tocDo=tt==='di'?2.2:0;const kx=(a,b,r)=>a+(b-a)*(1-exp(-r*dt));
    w.di=kx(w.di,tt==='di'?kep(tocDo/1.1):0,tt==='di'?9:8);w.xoa=kx(w.xoa,tt==='xoa'?1:0,7);w.vai=kx(w.vai,tt==='vai'||tt==='chap'?1:0,5);chay=kx(chay,muot(tocDo,2.4,4.2),6);
    if(tt==='xoa')tg.xoa+=dt;if(tt==='vai')tg.vai+=dt;else if(w.vai<.02)tg.vai=0;
    const bien=tron(.5,.78,chay)*kep(.35+tocDo/3.2,0,1),buocDai=4*(DUI+CANG)*sin(bien);if(w.di>.01)pha=(pha+2*PI*max(tocDo,tt==='di'?.3:0)*dt/max(.3,buocDai*tl*1.12))%(2*PI);
    const S=sin(pha),C=cos(pha),tho=sin(t*1.9);
    // đứng
    let h=H.dung;h.tayP.set(-k.vai-.035,vaiY-.37+tho*.004,.03);h.tayT.set(k.vai+.035,vaiY-.37+tho*.004,.03);h.cucP.set(-.35,0,-1);h.cucT.set(.35,0,-1);h.cui=.01+tho*.008;h.nghieng=NHE?0:sin(t*.55)*.012;h.ngua=-tho*.012;h.quay=NHE?0:sin(t*.37)*.1+sin(t*.23)*.06;h.goi=.02;
    // đi: tay ngược chân
    h=H.di;const ray=(o,c,s,g)=>{const a=g*tron(.5,.75,chay),L=tron(.375,.27,chay);o.set(s*(k.vai+.03-.05*chay*max(0,g)),vaiY-cos(a)*L,sin(a)*L+.02+.07*chay);c.set(s*.3,0,-1)};ray(h.tayP,h.cucP,-1,-S);ray(h.tayT,h.cucT,1,S);h.cui=.035+.13*chay;h.nghieng=NHE?0:-C*.018;h.xoay=S*.09;h.ngua=-.02-.09*chay;h.quay=-S*.03;
    // xoa: tay phải đưa qua lại trên đầu rùa
    h=H.xoa;const nh=tg.xoa*7.2;h.cui=.66+sin(nh)*.02;h.nghieng=.05;h.xoay=.16+sin(nh*.5)*.02;h.dui=.62;h.goi=.92;h.ngua=-.16;h.quay=-.03;h.cucP.set(-.8,.25,-.55);h.cucT.set(.9,.1,-.6);
    // vái: chắp tay trước ngực, cúi chậm rồi ngẩng
    h=H.vai;const vp=(tg.vai%3)/3,cu=muot(vp,.12,.42)*(1-muot(vp,.55,.9));h.cui=.06+.62*cu;h.ngua=.06+.2*cu;h.goi=.04;h.chap=1;h.nham=kep(cu*1.6);h.tayP.set(-.027,vaiY-.085,.235);h.tayT.set(.027,vaiY-.085,.235);h.cucP.set(-.8,-1,-.1);h.cucT.set(.8,-1,-.1);

    // trộn: nền là đứng, rồi đi, xoa, vái chồng lên
    const so=['cui','nghieng','xoay','ngua','quay','dui','goi','chap','nham'],ve=['tayP','tayT','cucP','cucT'];
    const xep=(a,g,bo)=>{for(const n of so)K[n]=tron(K[n],a[n],g);if(!bo)for(const n of ve)K[n].lerp(a[n],g)};
    xep(H.dung,1);xep(H.di,w.di);xep(H.xoa,w.xoa,true);
    // thân trước, để quy đích xoa (đặt theo mặt đất) về hệ ngực
    const duiP=S*bien,duiT=-S*bien,goi=(c,s)=>(.1+max(0,c)*tron(.75,1.25,chay)*kep(.4+tocDo/3)+max(0,-s)*.12);
    const wd=w.di*(1-w.xoa)*(1-w.vai),thanCui=tron(K.cui,H.vai.cui,w.vai),dg=tron(K.dui,0,w.vai),gg=tron(K.goi,H.vai.goi,w.vai);
    const c={P:{a:tron(dg+gg*.25,duiP,wd),b:tron(gg,goi(C,S),wd)},T:{a:tron(dg*.8+gg*.25,duiT,wd),b:tron(gg,goi(-C,-S),wd)}};
    let thap=0;for(const n of['P','T']){const{a,b}=c[n];c[n].g=a-b;c[n].cao=DUI*cos(a)+CANG*cos(a-b);thap=max(thap,c[n].cao)}
    const hong=B[X.hong];hong.position.set(-C*.012*wd,thap+CO_CHAN+wd*abs(C)*.022*(NHE?.4:1+chay),-.34*(DUI*sin(c.P.a)+DUI*sin(c.T.a))*w.xoa);
    hong.rotation.set(0,tron(K.xoay,0,w.vai),0);
    for(const[n,i]of[['P',X.chanP1],['T',X.chanT1]]){const{a,b,g,cao}=c[n];B[i].rotation.set(-a,0,0);B[i+1].rotation.set(b,0,0);const nhac=kep((thap-cao)*9)*wd;B[i+2].rotation.set(g*(1-nhac*.55)+nhac*.25,0,0)}
    B[X.than].rotation.set(thanCui*.6,-K.xoay*1.2*(1-w.vai),tron(K.nghieng,0,w.vai));B[X.nguc].rotation.set(thanCui*.4,-K.xoay*.35*(1-w.vai),0);B[X.nguc].position.y=.17+tho*.0035;
    for(const i of[X.hong,X.than,X.nguc])B[i].updateMatrix();M.multiplyMatrices(B[X.hong].matrix,B[X.than].matrix).multiply(B[X.nguc].matrix).invert();
    h=H.xoa;h.tayP.set(-.06+sin(nh)*.085,.66+abs(cos(nh))*.012,.46+cos(nh*.5)*.03).applyMatrix4(M);h.tayT.set(.155,.56,.2).applyMatrix4(M);
    for(const n of ve)K[n].lerp(h[n],w.xoa);xep(H.vai,w.vai);
    datTay(-1,K.tayP,K.cucP,K.chap);datTay(1,K.tayT,K.cucT,K.chap);
    B[X.dau].rotation.set(K.ngua,K.quay,-K.nghieng*.6);
    // chớp mắt
    chop-=dt;if(chop<-.14)chop=1.8+Math.random()*3.2;const mo=chop<0?max(.08,abs(chop+.07)/.07):1;B[X.mat].scale.y=min(mo,1-.9*K.nham);
    // tóc dài rủ theo trọng lực khi cúi, đưa nhẹ khi đi
    const ngat=-K.ngua*1.1;B[X.toc1].rotation.set(ngat*.55+.07*wd*(.5+chay)+sin(pha*2)*.03*wd,0,-S*.05*wd+(NHE?0:sin(t*1.1)*.01));B[X.toc2].rotation.set(ngat*.3+.16*wd*(.4+chay)+sin(pha*2-.9)*.05*wd,0,-sin(pha-.8)*.09*wd);
    uonTa(dt,t,c,wd)}

  // tà áo: bị chân đẩy, rồi rủ về chậm; đi nhanh thì tà sau bay
  function uonTa(dt,t,c,wd){const day=k.ta.day,ve=1-exp(-7*dt),gio=NHE?.3:1;
    for(let j=0;j<=HANG;j++){const v=j/HANG,s=HONG-(.648+(day-.648)*v);let i=0;for(const phia of[1,-1])for(const n of['P','T']){const{a,b}=c[n],g=DUI*cos(a),e2=kep(a-b,-1.45,1.45),c2=cos(s<g?a:e2),lech=s<=0?0:(s<g?Math.tan(a)*s:sin(a)*DUI+Math.tan(e2)*min(s-g,CANG*cos(e2))),day2=muot(s,-.03,.04)*(.09*(1/max(.45,c2)-1)+.022*muot(abs(a),.3,.8)),ep=(phia*lech>0?phia*lech*1.03+day2:phia*a>.05&&s<.06?day2:0)-max(0,-phia*lech)*.25*v,o=do_[i++];o[j]=ep>o[j]?ep:o[j]+(ep-o[j])*ve}}
    const P=ta.g.attributes.position,A=P.array;for(let i=0;i<ta.goc.length;i++){const o=ta.goc[i],j=Math.round(o.v*HANG),kT=muot(o.x,-.075,.075),h=o.s>0?0:2,lech=tron(do_[h][j],do_[h+1][j],kT),v2=o.v*o.v;
      const bay=(o.s>0?.012:.05+.1*chay)*wd*v2+(sin(pha*2-o.v*2.6+o.u*1.1+(o.s>0?0:1.7))*.016*wd+sin(t*1.5-o.v*2+o.u*1.6+o.s)*.004*gio)*o.v;
      A[i*3]=o.x*(1+.05*wd*v2)+sin(pha-o.v*1.8)*.01*wd*v2;A[i*3+1]=o.y+(lech*lech*.55+bay*.22)*o.v;A[i*3+2]=o.z+o.s*(lech*(.72+.28*cos(o.u*1.2))+bay)}
    P.needsUpdate=true;ta.g.computeVertexNormals()}
  capNhat(0,0,0);
  return{nhom,tay:B[X.tayP1+2],dat(m){tt=m in H||m==='chap'?m:'dung'},capNhat,huy(){nhom.removeFromParent();for(const o of[g,gv,ta.g,mNguoi,mTa,map])o.dispose();ske.dispose()}}}
