// Điều khiển người đi, camera góc thứ ba, cần ảo trên điện thoại, va chạm trên mặt đất.
// Chỉ đặt vị trí và hướng cho nhanVat.nhom; dáng (dat, capNhat) do nơi gọi lo.
import * as T from 'three';
import {NHE} from './cau-hinh.js';
const BK=.3,DI=2.3,CHAY=4.3,BUOC=.08,MAT=1.35; // bán kính người, tốc độ m/s, bước va chạm, cao điểm nhìn
const {sin,cos,max,min,abs,PI,hypot,exp,sqrt}=Math,kep=(x,a=0,b=1)=>min(b,max(a,x)),goc=a=>a-2*PI*Math.round(a/(2*PI)),em=x=>x*x*(3-2*x);

/* ---------- Va chạm ---------- */
const ra={d:0,nx:0,nz:0};
/** Khoảng cách có dấu từ điểm tới mép vật, kèm hướng đẩy ra. */
function cach(v,px,pz){const dx=px-v.x,dz=pz-v.z;
  if(v.kieu==='tron'){const l=hypot(dx,dz);ra.d=l-v.r;ra.nx=l>1e-6?dx/l:1;ra.nz=l>1e-6?dz/l:0;return ra}
  const c=cos(v.xoay||0),s=sin(v.xoay||0),x=dx*c-dz*s,z=dx*s+dz*c,ex=abs(x)-v.rx,ez=abs(z)-v.rz,sx=x<0?-1:1,sz=z<0?-1:1;let nx,nz;
  if(ex>0&&ez>0){const l=hypot(ex,ez);ra.d=l;nx=sx*ex/l;nz=sz*ez/l}else if(ex>ez){ra.d=ex;nx=sx;nz=0}else{ra.d=ez;nx=0;nz=sz}
  ra.nx=nx*c+nz*s;ra.nz=-nx*s+nz*c;return ra}
const tam=v=>v.kieu==='tron'?v.r:hypot(v.rx,v.rz);
const lan=(ds,x,z)=>{let m=0;for(const v of ds)m=max(m,BK-cach(v,x,z).d);return m};
/** Đẩy điểm ra khỏi vật, mỗi lượt gỡ vật lún sâu nhất nên trượt được theo cạnh và góc. */
function day(ds,p,bien,luot){for(let i=0;i<luot;i++){let sau=1e-5,nx=0,nz=0;for(const v of ds){cach(v,p.x,p.z);const l=BK-ra.d;if(l>sau){sau=l;nx=ra.nx;nz=ra.nz}}
  if(!nx&&!nz)break;p.x+=nx*(sau+1e-5);p.z+=nz*(sau+1e-5);giu(p,bien)}}
const giu=(p,b)=>{if(b){p.x=kep(p.x,b.x0,b.x1);p.z=kep(p.z,b.z0,b.z1)}};
function di(ds,p,dx,dz,bien){const n=max(1,Math.ceil(hypot(dx,dz)/BUOC));for(let i=0;i<n;i++){const x=p.x,z=p.z,truoc=lan(ds,x,z);p.x+=dx/n;p.z+=dz/n;giu(p,bien);day(ds,p,bien,8);
  const sau=lan(ds,p.x,p.z);if(sau>.002&&sau>=truoc){p.x=x;p.z=z;break}}} // kẹt giữa hai vật thì đứng lại chỗ cũ
/** Tỉ lệ 0..1 trên đoạn a->b mà tia còn thông. Vật có thể khai thêm `cao`; không có thì đoán theo cỡ. */
function thong(ds,a,b,phinh){const L=hypot(b.x-a.x,b.z-a.z);if(L<.01)return 1;const n=Math.ceil(L/.12);let bo=null;
  for(let i=0;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t;for(const v of ds){if(y>(v.cao??(tam(v)<1.5?1.9:4)))continue;const d=cach(v,x,z).d;if(d<phinh){if(!i){(bo??=new Set).add(v);continue}if(bo?.has(v)&&d>=cach(v,a.x,a.z).d-.001)continue;return max(0,(i-1)/n)}}}return 1}

/* ---------- Mái nhà chắn camera ---------- */
/** Độ cao mái tại một điểm, hoặc -1 nếu điểm nằm ngoài mái. */
const caoMai=(m,px,pz,le=0)=>{const dx=px-m.x,dz=pz-m.z,c=cos(m.xoay),s=sin(m.xoay),ex=m.rx+le-abs(dx*c-dz*s),ez=m.rz+le-abs(dx*s+dz*c);return ex<0||ez<0?-1:m.hien+(m.noc-m.hien)*min(1,ex/m.rz,ez/m.rz)};
/** Tỉ lệ 0..1 trên đoạn a->b tới chỗ tia xuyên qua mái. */
function thongMai(ds,a,b){const n=Math.ceil(hypot(b.x-a.x,b.y-a.y,b.z-a.z)/.15);let t1=1;for(const m of ds){let truoc=0;for(let i=0;i<=n&&i/n<t1;i++){const t=i/n,h=caoMai(m,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t);if(h<0){truoc=0;continue}const phia=a.y+(b.y-a.y)*t>h-.2?1:-1;if(truoc&&phia!==truoc){t1=max(0,(i-1)/n);break}truoc=phia}}return t1}

/* ---------- Góc nhìn có sẵn ---------- */
export const GOC_NHIN=[{ma:'sau',ten:'Sau lưng',xa:4.7,ngang:.3,vong:1},{ma:'cao',ten:'Từ trên cao',xa:9.5,ngang:.68,vong:.6},{ma:'can',ten:'Cận cảnh',xa:2.5,ngang:.14,vong:1}];

/* ---------- Cần ảo ---------- */
function taoCan(){const nen=document.createElement('div'),num=document.createElement('div');nen.setAttribute('aria-hidden','true');nen.dataset.canAo='';
  Object.assign(nen.style,{position:'fixed',left:0,top:0,width:'116px',height:'116px',margin:'-58px 0 0 -58px',borderRadius:'50%',background:'rgba(255,246,227,.34)',border:'3px solid rgba(255,246,227,.85)',boxShadow:'0 0 0 2px rgba(74,44,29,.28)',boxSizing:'border-box',pointerEvents:'none',zIndex:0,opacity:0,transition:'opacity .15s',touchAction:'none'});
  Object.assign(num.style,{position:'absolute',left:'50%',top:'50%',width:'50px',height:'50px',margin:'-25px 0 0 -25px',borderRadius:'50%',background:'#a8322a',border:'3px solid #fff6e3',boxSizing:'border-box'});
  nen.append(num);document.body.append(nen);const R=46;let khoa=false;const nghi=()=>{const cam=matchMedia('(pointer:coarse)').matches;nen.style.left='calc(84px + env(safe-area-inset-left))';nen.style.top='calc(100% - 92px - env(safe-area-inset-bottom))';num.style.transform='';nen.style.opacity=cam&&!khoa?.62:0};addEventListener('resize',nghi);nghi();
  return{x:0,y:0,x0:0,y0:0,mo(x,y){this.x0=x;this.y0=y;nen.style.left=x+'px';nen.style.top=y+'px';nen.style.opacity=1;this.keo(x,y)},
    keo(x,y){let dx=x-this.x0,dy=y-this.y0;const l=hypot(dx,dy),k=l>R?R/l:1;dx*=k;dy*=k;num.style.transform=`translate(${dx}px,${dy}px)`;const m=min(l/R,1),o=m<.14?0:(m-.14)/.86;this.x=l?dx/(l*k)*o:0;this.y=l?dy/(l*k)*o:0},
    dong(){this.x=this.y=0;nghi()},khoa(k){khoa=k;nghi()},huy(){removeEventListener('resize',nghi);nen.remove()}}}

const PHIM={KeyW:'t',ArrowUp:'t',KeyS:'s',ArrowDown:'s',KeyA:'a',ArrowLeft:'a',KeyD:'d',ArrowRight:'d',ShiftLeft:'n',ShiftRight:'n'};
const oChu=e=>{const o=e?.target;return!!o&&o.nodeType===1&&(o.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(o.tagName))};

export function taoDieuKhien({camera,canvas,nhanVat,layVatCan=()=>[],layMai=()=>[],gocNhin='sau',bien=null,boQua=()=>false}){
  const viTri=nhanVat.nhom.position.clone().setY(0),phim=new Set(),tro=new Map(),can=taoCan();let idCan=null;
  let huong=nhanVat.nhom.rotation.y,huongMuon=huong,toc=0,tocThat=0,khoaLai=false,daDat=false;
  let G=GOC_NHIN.find(g=>g.ma===gocNhin)||GOC_NHIN[0];
  const C={yaw:huong,yawM:huong,ngang:G.ngang,ngangM:G.ngang,xa:G.xa,xaM:G.xa,thong:1,duoi:0,tran:3,nghi:9,tam:viTri.clone().setY(MAT)};
  const N={co:false,pha:0,dich:new T.Vector3(),mat:new T.Vector3(),tu:new T.Vector3(),goc:0,cach:3,cao:1.2};
  const a=new T.Vector3(),b=new T.Vector3(),nhinToi=new T.Vector3(),gan=[];
  const boTay=()=>{phim.clear();tro.clear();idCan=null;can.dong()};
  const locGan=(x,z,r)=>{gan.length=0;for(const v of layVatCan()||[])if(hypot(v.x-x,v.z-z)<tam(v)+r)gan.push(v);return gan};

  /* phím */
  const xuong=e=>{if(e.key==='Meta'){phim.clear();return}const p=PHIM[e.code];if(!p||oChu(e)||e.ctrlKey||e.metaKey||e.altKey||khoaLai)return;if(p!=='n')e.preventDefault();if(!e.repeat)phim.add(e.code)};
  const len=e=>{if(e.key==='Meta')phim.clear();phim.delete(e.code)};
  const vaoO=e=>{if(oChu(e))phim.clear()},an=()=>{if(document.hidden)boTay()};
  const co=p=>{for(const c of phim)if(PHIM[c]===p)return 1;return 0};
  /* chuột, chạm */
  const cham=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(khoaLai||boQua(e))return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    if(e.pointerType!=='mouse'&&idCan===null&&x<.46&&y>.45){idCan=e.pointerId;can.mo(e.clientX,e.clientY)}else tro.set(e.pointerId,{x:e.clientX,y:e.clientY});
    try{canvas.setPointerCapture(e.pointerId)}catch{}};
  const keo=e=>{if(e.pointerId===idCan){can.keo(e.clientX,e.clientY);return}const p=tro.get(e.pointerId);if(!p)return;
    if(tro.size>=2){const[i,j]=[...tro.values()],l0=hypot(i.x-j.x,i.y-j.y);p.x=e.clientX;p.y=e.clientY;const l1=hypot(i.x-j.x,i.y-j.y);if(l0>8&&l1>8)zoom(l0/l1);return}
    const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(N.co)return;const k=e.pointerType==='mouse'?.0052:.0072;C.yawM-=dx*k;C.ngangM=kep(C.ngangM+dy*k*.75,-.12,1.2);C.nghi=0};
  const tha=e=>{if(e.pointerId===idCan){idCan=null;can.dong()}tro.delete(e.pointerId)};
  const zoom=k=>{C.xaM=kep(C.xaM*k,1.9,11)};
  const lanChuot=e=>{e.preventDefault();if(khoaLai)return;zoom(exp(kep(e.deltaY*(e.deltaMode===1?16:1),-120,120)*(e.ctrlKey?.008:.0014)))};
  const nghe=[[window,'keydown',xuong],[window,'keyup',len],[window,'blur',boTay],[document,'focusin',vaoO],[document,'visibilitychange',an],[canvas,'pointerdown',cham],[window,'pointermove',keo],[window,'pointerup',tha],[window,'pointercancel',tha],[canvas,'wheel',lanChuot,{passive:false}]];
  for(const[o,t,f,c]of nghe)o.addEventListener(t,f,c);const taCu=canvas.style.touchAction;canvas.style.touchAction='none';

  function datNguoi(){nhanVat.nhom.position.set(viTri.x,viTri.y,viTri.z);nhanVat.nhom.rotation.y=huong}
  function datViTri(x,z,h=huong){const xa=!daDat||hypot(x-viTri.x,z-viTri.z)>1.5;viTri.set(x,0,z);giu(viTri,bien);day(locGan(x,z,3),viTri,bien,40);huong=huongMuon=goc(h);toc=tocThat=0;datNguoi();
    if(xa){daDat=true;C.yaw=C.yawM=huong;C.ngangM=C.ngang=G.ngang;C.tam.copy(viTri).setY(MAT);C.thong=1;if(!N.co)N.pha=0;quay(0,true)}}

  /* chỗ đặt camera khi nhìn một vật: chếch một bên để người không che, tránh chỗ có vật cản */
  function chonGoc(){const toi=Math.atan2(viTri.x-N.dich.x,viTri.z-N.dich.z),nay=Math.atan2(camera.position.x-N.dich.x,camera.position.z-N.dich.z),ds=locGan(N.dich.x,N.dich.z,N.cach+1);let tot=1e9;
    const lon=ds.filter(v=>(v.cao??9)>N.dich.y+N.cao),e1=new T.Vector3(),e2=new T.Vector3();for(let i=2;i<=18;i++){const l=(i%2?-1:1)*(i>>1)*.18;const g=toi+l;b.set(N.dich.x+sin(g)*N.cach,N.dich.y+N.cao,N.dich.z+cos(g)*N.cach);let d=abs(goc(g-nay))*.35+abs(abs(l)-.7)*.5;if(lan(lon,b.x,b.z)>.02)d+=4;for(const k of[-1,0,1]){const r=N.rong*k,cx=cos(g),sz=-sin(g);e1.set(N.dich.x+cx*r,N.dich.y,N.dich.z+sz*r);e2.set(b.x+cx*r*.12,b.y,b.z+sz*r*.12);if(thong(ds,e1,e2,.03)<1)d+=k?.9:1.6}if(d<tot){tot=d;N.goc=g}}}
  function nhin(v,{cach=3,cao=1.2,rong=.4}={}){N.rong=rong;if(!v){N.co=false;return}const moi=!N.co||hypot(v.x-N.dich.x,v.z-N.dich.z)>1||abs(N.cach-cach)>.5;N.dich.copy(v);N.cach=cach;N.cao=cao;if(moi)chonGoc();
    if(!N.co&&N.pha<.01)N.tu.copy(N.dich);if(!N.co&&N.pha<.01)datMat(N.mat);N.co=true}
  const datMat=o=>o.set(N.dich.x+sin(N.goc)*N.cach,max(.35,N.dich.y+N.cao),N.dich.z+cos(N.goc)*N.cach);

  function quay(dt,ngay=false){const k=r=>ngay||NHE?1:1-exp(-r*dt);
    C.yaw+=(C.yawM-C.yaw)*k(20);C.ngang+=(C.ngangM-C.ngang)*k(20);C.xa+=(C.xaM-C.xa)*k(9);
    a.copy(viTri).setY(MAT);if(a.distanceTo(C.tam)>3)C.tam.copy(a);else C.tam.lerp(a,k(13));
    // đứng dưới mái thì hạ camera xuống dưới hiên, không để mái che mất người
    const dsMai=layMai()||[];let h0=99;for(const m of dsMai)if(caoMai(m,viTri.x,viTri.z,1.8)>0)h0=min(h0,m.hien);if(h0<99)C.tran=h0;C.duoi+=((h0<99?1:0)-C.duoi)*k(6);
    const xa=C.xa+(min(C.xa,5)-C.xa)*C.duoi,ng=C.ngang+(min(C.ngang,Math.asin(kep((C.tran-.3-MAT)/xa)))-C.ngang)*C.duoi;
    const c=cos(ng),sy=sin(C.yaw),cy=cos(C.yaw);b.set(C.tam.x-sy*c*xa,max(.35,C.tam.y+sin(ng)*xa),C.tam.z-cy*c*xa);
    const t=min(thong(locGan(C.tam.x,C.tam.z,xa+.5),C.tam,b,.2),thongMai(dsMai,C.tam,b));C.thong+=(t-C.thong)*(ngay?1:1-exp(-(t<C.thong?22:3)*dt));
    const q=kep(C.thong,.06,1),gan=em(1-q);b.lerpVectors(C.tam,b,q);b.y=max(.35,b.y+gan*1.7);nhinToi.copy(C.tam);nhinToi.x+=sy*gan*.75;nhinToi.z+=cy*gan*.75;
    N.pha=NHE?+N.co:kep(N.pha+(N.co?dt:-dt)/.95);if(N.pha>0){if(N.co){datMat(a);N.mat.lerp(a,k(5));N.tu.lerp(N.dich,k(5))}const p=em(N.pha);b.lerp(N.mat,p);nhinToi.lerp(N.tu,p)}
    b.y=max(.35,b.y);camera.position.copy(b);camera.lookAt(nhinToi)}

  /* tự chạy theo các điểm; người chơi bấm đi là dừng. xong(toiNoi) */
  let duong=null,buocDuong=0,ket=0,xongDuong=null;
  function tuDi(ds,xong){const f=xongDuong;duong=null;xongDuong=null;f?.(false);if(!ds?.length)return;duong=ds;buocDuong=0;ket=0;xongDuong=xong}
  const hetDuong=toiNoi=>{const f=xongDuong;duong=null;xongDuong=null;f?.(toiNoi)};
  function capNhat(dt){dt=kep(dt||0,0,.5);let px=0,pz=0,nhanh=0;
    if(!khoaLai){px=co('d')-co('a')+can.x;pz=co('t')-co('s')-can.y;nhanh=co('n')}
    const l=hypot(px,pz),m=min(l,1);let muon=0;
    if(l>.02){const s=sin(C.yaw),c=cos(C.yaw);px/=l;pz/=l;huongMuon=Math.atan2(s*pz-c*px,c*pz+s*px);const tay=idCan!==null&&!phim.size;muon=nhanh?CHAY:tay?(m<.8?m/.8*DI:DI+(m-.8)/.2*(3.5-DI)):DI*m}
    if(duong&&l>.02)hetDuong(false);
    if(duong&&!khoaLai){while(buocDuong<duong.length-1&&hypot(duong[buocDuong].x-viTri.x,duong[buocDuong].z-viTri.z)<.35)buocDuong++;
      const d=duong[buocDuong],cuoi=buocDuong===duong.length-1,e=hypot(d.x-viTri.x,d.z-viTri.z);if(cuoi&&e<.14)hetDuong(true);else{huongMuon=Math.atan2(d.x-viTri.x,d.z-viTri.z);muon=cuoi?min(CHAY,max(.7,e*3.2)):CHAY*max(.45,cos(goc(huongMuon-huong)));if(!tro.size)C.yawM+=goc(huong-C.yawM)*min(1,2.2*dt);ket=tocThat<.25?ket+dt:0;if(ket>1.6)hetDuong(false)}}
    toc+=(muon-toc)*(1-exp(-(muon>toc?9:14)*dt));if(toc<.02&&!muon)toc=0;if(khoaLai)toc=0;
    huong=goc(huong+goc(huongMuon-huong)*(1-exp(-12*dt)));
    const x=viTri.x,z=viTri.z;if(toc>0){di(locGan(x,z,toc*dt+1.2),viTri,sin(huongMuon)*toc*dt,cos(huongMuon)*toc*dt,bien)}
    if(dt>0){const that=hypot(viTri.x-x,viTri.z-z)/dt;tocThat+=(that-tocThat)*(1-exp(-16*dt));if(tocThat<.03)tocThat=0}
    C.nghi+=dt;if(!NHE&&!N.co&&tocThat>.6&&C.nghi>1.4&&!tro.size){const q=min(1,C.nghi-1.4);C.yawM+=sin(goc(huong-C.yawM))*q*G.vong*dt;C.ngangM+=(G.ngang-C.ngangM)*q*min(1,1.2*dt)} // vừa đi vừa từ từ về đúng góc nhìn đã chọn
    datNguoi();quay(dt)}

  function datGoc(ma){G=GOC_NHIN.find(g=>g.ma===ma)||GOC_NHIN[0];C.xaM=G.xa;C.ngangM=G.ngang;C.yawM=C.yaw+goc(huong-C.yaw);C.nghi=9}
  /** quãng trống từ người ra theo hướng g, tối đa xa mét: để đặt máy ảnh */
  const quangTrong=(g,xa)=>{a.copy(viTri).setY(1.2);b.set(viTri.x+sin(g)*xa,1.2,viTri.z+cos(g)*xa);return xa*thong(locGan(viTri.x,viTri.z,xa+.5),a,b,.15)};
  datNguoi();
  return{viTri,datGoc,quangTrong,get gocNhin(){return G.ma},get huong(){return huong},set huong(h){huongMuon=h},get tocDo(){return tocThat},tuDi,get dangTuDi(){return!!duong},datViTri,khoa(k){khoaLai=!!k;can.khoa(khoaLai);if(khoaLai){if(duong)hetDuong(false);boTay();toc=tocThat=0}},nhin,capNhat,
    huy(){boTay();for(const[o,t,f,c]of nghe)o.removeEventListener(t,f,c);canvas.style.touchAction=taCu;can.huy()}}}
