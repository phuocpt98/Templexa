// Ráp mọi phần thành web. Người ráp giữ file này.
import * as T from 'three';
import {GAN_XOA,GAN_KY,TI_LE_CU,CHAC_CHAN,NHE,kho} from './cau-hinh.js';
import {uKhoet} from './do-hoa.js';
import {docTomTat,docBia,docKhu,docLoiChuc,docDieuHuong,docLoiDay,taoBoTai,boiChuc} from './du-lieu.js';
import {taoVuonBia,taoRuaBia} from './rua-bia.js';
import {taoCuRua} from './cu-rua.js';
import {taoHieuUng} from './hieu-ung.js';
import {taoTimDuong} from './tim-duong.js';
import {dungNen,dungKhu,vatCanCua} from './kien-truc.js';
import {taoNhanVat} from './nhan-vat.js';
import {taoDieuKhien,GOC_NHIN} from './dieu-khien.js';
import {taoGiaoDien} from './giao-dien.js';
import {taoHuong} from './huong.js';
import {taoBanDo} from './ban-do.js';
import {taoGoiNut} from './goi-nut.js';
import {ghepAnh,thanhTep,O} from './chup-anh.js';
import {taoAmThanh} from './am-thanh.js';

const canvas=document.getElementById('canh'),am=taoAmThanh();
const ui=taoGiaoDien({khiNut:ten=>nut(ten)});
const ve=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
ve.shadowMap.enabled=true;ve.shadowMap.type=T.PCFShadowMap;
let tiLe=Math.min(devicePixelRatio||1,2);ve.setPixelRatio(tiLe);
const S=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.1,400),tia=new T.Raycaster(),v=new T.Vector3(),v2=new T.Vector3();
const cho=ms=>new Promise(r=>setTimeout(r,ms)),ngau=ds=>ds[Math.random()*ds.length|0],mem=(a,b,dt,t=6)=>a+(b-a)*(1-Math.exp(-t*dt));

let banDo=null;const dangCoBang=()=>ui.dangMo||!!banDo?.dangMo;
let nen,cu,hu,nv,dk,boTai,tomTat=[],chuc,loi,san=false;
const theoMa=new Map(),khu=new Map();      // khu: ma -> {dung, bia, vuon}
const daTham=new Set(kho.get('tham',[]));let uoc=kho.get('uoc',[]),lan=kho.get('lan',0),iChuyen=0;
let ky=null,kyMa=null,dangDoiKy=false;     // bia kỹ duy nhất đang hiện
let gan=null,tt='di',day=0,lech=0,giuNut=false,chamTro=null,truoc=null,bacCu=0,toi=0,toiMuon=0,tenKhu='';
const choCu=new T.Vector3();
// tt: di | chuc | cu | huong | chup

function coMan(){const w=innerWidth,h=innerHeight;ve.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?62:50;cam.updateProjectionMatrix()}
addEventListener('resize',coMan);coMan();

/* ---------- Khu: dựng khi lại gần, gỡ khi đi xa ---------- */
async function khiTai(ma,json){if(khu.has(ma))return;const dung=dungKhu(json);let vuon=null;
  const bia=(json.bia||[]).map(b=>({...b,khu:ma,nam_thi:theoMa.get(b.ma)?.nam_thi??+b.ma}));try{if(bia.length)vuon=taoVuonBia(bia)}catch(e){dung.huy();throw e}S.add(dung.nhom);if(vuon)S.add(vuon.nhom);khu.set(ma,{dung,bia,vuon})}
function khiGo(ma){const k=khu.get(ma);if(!k)return;if(ky&&k.bia.some(b=>b.ma===kyMa))boKy();S.remove(k.dung.nhom);k.dung.huy();if(k.vuon){S.remove(k.vuon.nhom);k.vuon.huy()}khu.delete(ma)}
const vatCan=()=>{const d=[...(nen.vatCan||[])];for(const k of khu.values())d.push(...k.dung.vatCan);return d};
const dsMai=()=>{const d=[];for(const k of khu.values())d.push(...k.dung.mai);return d};
const moiBia=function*(){for(const k of khu.values())yield*k.bia};

function boKy(){if(!ky)return;for(const k of khu.values())if(k.vuon&&k.bia.some(b=>b.ma===kyMa))k.vuon.hien(kyMa);S.remove(ky.nhom);ky.huy();ky=null;kyMa=null}
async function doiKy(b){if(dangDoiKy||kyMa===b.ma)return;dangDoiKy=true;
  try{const bai=await docBia(b.ma).catch(()=>null);if(!khu.has(b.khu)||tt!=='di'||day>.02)return;boKy();ky=taoRuaBia(b,bai);ky.bai=bai;kyMa=b.ma;S.add(ky.nhom);khu.get(b.khu).vuon.an(b.ma)}finally{dangDoiKy=false}}

/* ---------- Tìm bia gần ---------- */
const dauCua=(b,o)=>o.set(b.x+Math.sin(b.xoay)*1.1,.35,b.z+Math.cos(b.xoay)*1.1);
let uuTien=null;
function timGan(){let g=null,d=1e9;for(const b of moiBia()){dauCua(b,v);const dx=v.x-dk.viTri.x,dz=v.z-dk.viTri.z,l=Math.hypot(dx,dz);let e=l+.5*(1-(dx*Math.sin(dk.huong)+dz*Math.cos(dk.huong))/Math.max(l,.3));if(b.ma===uuTien)e=l>3.2?(uuTien=null,e):0;if(e<d){d=e;g=b}}
  if(g&&d<GAN_KY&&tt==='di'&&day<.02){const k=kyMa&&[...moiBia()].find(b=>b.ma===kyMa);let dk0=1e9;if(k){dauCua(k,v);dk0=Math.hypot(v.x-dk.viTri.x,v.z-dk.viTri.z)+(kyMa===g.ma||uuTien!==g.ma?0:99)}if(!k||d<dk0-.35)doiKy(g)}else if(ky&&d>GAN_KY+2&&tt==='di')boKy();
  const m=g&&d<GAN_XOA&&kyMa===g.ma?g:null;
  if(m?.ma!==gan?.ma){gan=m;hienGoiY()}}
function hienGoiY(){if(!gan||tt!=='di'||dangCoBang())return ui.goiY(null);const t=theoMa.get(gan.ma);ui.goiY({tieu_de:'Bia khoa '+t.can_chi+' '+t.nam_thi,phu:[t.so_do&&t.so_do+' người đỗ',t.nam_dung&&'dựng năm '+t.nam_dung].filter(Boolean).join(', '),coBai:t.co_bai})}

/* ---------- Đứng lại gần rùa: camera nhìn rùa, người quay mặt, bước sát khi xoa ---------- */
let yen=0,dangNhin=null,tuXoay=false,keo=null;const pDau=new T.Vector3();
addEventListener('pointerdown',e=>{if(e.target===canvas)keo=[e.pointerId,e.clientX,e.clientY]});
addEventListener('pointermove',e=>{if(keo&&keo[0]===e.pointerId&&e.pointerId!==chamTro&&Math.hypot(e.clientX-keo[1],e.clientY-keo[2])>16){tuXoay=true;if(dangNhin){dangNhin=null;dk.nhin(null)}}});
for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{keo=null});
function gocNhin(dt,xoa){if(tt!=='di')return;yen=dk.tocDo>.15?0:yen+dt;if(yen===0)tuXoay=false;
  const nen0=gan&&ky&&!dangCoBang()&&(xoa||yen>.35&&!tuXoay);
  if(nen0&&dangNhin!==gan.ma){dangNhin=gan.ma;ky.viTriDau(pDau);const doc=innerWidth<innerHeight;dk.nhin(v.copy(pDau).setY(pDau.y+(doc?0:.12)),{cach:doc?3.3:2.5,cao:doc?1.3:1.05,rong:.55})}
  else if(!nen0&&dangNhin&&!dangCoBang()){dangNhin=null;dk.nhin(null)}
  if(xoa&&yen>0){ky.viTriDau(pDau);const fx=Math.sin(gan.xoay),fz=Math.cos(gan.xoay),x=pDau.x+fx*.62,z=pDau.z+fz*.62,dx=x-dk.viTri.x,dz=z-dk.viTri.z,d=Math.hypot(dx,dz),b=Math.min(d,dt*2.4);if(d>.03)dk.datViTri(dk.viTri.x+dx/d*b,dk.viTri.z+dz/d*b,Math.atan2(pDau.x-dk.viTri.x,pDau.z-dk.viTri.z));else dk.huong=Math.atan2(pDau.x-dk.viTri.x,pDau.z-dk.viTri.z)}}

/* ---------- Xoa đầu rùa ---------- */
function trung(e){if(!ky||!gan||tt!=='di'||dangCoBang())return false;v2.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,0);tia.setFromCamera(v2,cam);return tia.intersectObject(ky.chamDau,false).length>0}
function boQua(e){if(!trung(e))return false;if(chamTro==null){chamTro=e.pointerId;truoc=[e.clientX,e.clientY];am.mo()}return true}
addEventListener('pointermove',e=>{if(e.pointerId!==chamTro||tt!=='di')return;const d=Math.hypot(e.clientX-truoc[0],e.clientY-truoc[1]);lech=T.MathUtils.clamp(lech+(e.clientX-truoc[0])*.02,-1,1);truoc=[e.clientX,e.clientY];if(trung(e))day+=d/900});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId===chamTro)chamTro=null});
addEventListener('blur',()=>{chamTro=null;giuNut=false});

async function xongXoa(){const b=gan;chamTro=null;giuNut=false;day=1;tt='chuc';toiMuon=.42;ui.goiY(null);ui.datVong(0,0,0);dk.khoa(true);
  ghiTham(b.ma);lan++;const gap=lan>=CHAC_CHAN||Math.random()<TI_LE_CU;if(gap)lan=0;kho.set('lan',lan);
  ky.chuc();am.chuc();ky.viTriDau(v);hu.ban(90,v,1);
  for(let i=0;i<3;i++)setTimeout(()=>ui.loiChuc(chuc()),300+i*650);
  const ds=ky.bai?.chuyen||[];if(ds.length&&!gap)setTimeout(()=>ui.chuyen(ds[iChuyen++%ds.length]),900);
  try{await cho(gap?2600:3200);if(gap)await gapCu(b)}catch(e){console.error(e)}finally{ketThuc()}}
function ketThuc(){tt='di';day=0;toiMuon=0;ui.datToi(false);dangNhin=null;dk.nhin(null);dk.khoa(false);nv.dat('dung');hienGoiY()}
async function gapCu(b){tt='cu';toiMuon=1;ui.datToi(true);am.hienLinh();nv.dat('vai');
  // Cụ hiện lên ngay trên mai rùa, trước tấm bia
  const fx=Math.sin(b.xoay),fz=Math.cos(b.xoay),p=new T.Vector3(b.x+fx*.38,.27,b.z+fz*.38);choCu.copy(p);cu.hien(p);
  dk.huong=Math.atan2(p.x-dk.viTri.x,p.z-dk.viTri.z);dk.nhin(v.copy(p).setY(innerWidth<innerHeight?.75:1),{cach:innerWidth<innerHeight?4.6:3.7,cao:.75,rong:.6});
  await cho(NHE?900:3600);await ui.cuNoi(ngau(loi.chao));const c=(await ui.hoiUoc()||'').trim();
  if(c){uoc=[{chu:c,ma:b.ma,luc:new Date().toISOString()},...uoc].slice(0,100);kho.set('uoc',uoc);ky?.viTriDau(v);hu.denUoc(v.clone());am.uoc();await ui.cuNoi(ngau(loi.dap));await cho(1400)}else await ui.cuNoi(ngau(loi.bo_qua));
  cu.tan();toiMuon=0;ui.datToi(false);await cho(1900)}
function ghiTham(ma){if(daTham.has(ma))return;daTham.add(ma);kho.set('tham',[...daTham]);ui.datSo(daTham.size,tomTat.length)}

/* ---------- Sổ: bấm bia là đọc luôn, muốn thì mới đi tới ---------- */
const moSo=quayLai=>ui.moSo({ds:tomTat,daTham,uoc,huong:huong?.so.lan||0,quayLai},xemTuSo);
async function xemTuSo(ma){const bai=await docBia(ma).catch(()=>null);if(!ui.dangMo)return;
  ui.moBia(theoMa.get(ma),bai,{toi:chay=>{const b=choBia.get(ma);if(b)khiDen({bia:b},chay);else denBia(ma)},ve:()=>moSo(true)})}
/* ---------- Nút ---------- */
async function nut(ten){if(ten==='tieng'){am.bat(!am.dangBat);return}if(!san)return;am.mo();
  if(ten==='xoa-xuong'){if(gan&&tt==='di')giuNut=true}
  else if(ten==='xoa-len')giuNut=false;
  else if(ten==='doc'&&gan&&tt==='di'){const b=gan;ghiTham(b.ma);ui.moBia(theoMa.get(b.ma),ky?.bai||await docBia(b.ma).catch(()=>null))}
  else if(ten==='so'&&tt==='di')moSo();
  else if(ten==='chup')chupAnh();
  else if(ten==='cai-dat'){if(tt==='di'&&!dangCoBang())ui.moCaiDat({gocNhin:{ds:GOC_NHIN,nay:dk.gocNhin}})}
  else if(ten==='huong-dan')banDo?.moHuongDan();
  else if(ten.startsWith('goc:'))doiGoc(ten.slice(4));
  else if(ten==='goc'&&tt==='di'&&!dangCoBang()){const g=GOC_NHIN[(GOC_NHIN.findIndex(g=>g.ma===dk.gocNhin)+1)%GOC_NHIN.length];doiGoc(g.ma);ui.bao('Góc nhìn: '+g.ten)}
  else if(ten==='goi-cu'&&gan&&tt==='di'){tt='chuc';ui.goiY(null);dk.khoa(true);gapCu(gan).catch(console.error).finally(ketThuc)}}
function doiGoc(ma){if(tt!=='di')return;dk.datGoc(ma);kho.set('goc',dk.gocNhin);if(dangNhin){dangNhin=null;dk.nhin(null)}tuXoay=true}
/* ---------- Thắp hương ---------- */
let huong=null,luHuong=null;
const hienHuong=()=>huong?.hien(tt==='di'&&!gan&&!dangCoBang()&&!dk.dangTuDi&&huong.gan(dk.viTri.x,dk.viTri.z));
const docLoi=c=>c&&ui.chuyen({tieu_de:c.am,noi_dung:c.nghia+' ('+c.nguon+')'});
async function thapHuong(){if(!huong||tt!=='di'||dangCoBang())return;am.mo();const ld=await docLoiDay().catch(()=>null),cau=ld?.cau||[];if(tt!=='di')return;
  if(huong.daThap()){docLoi(cau[huong.so.cau%(cau.length||1)]);return}
  tt='huong';huong.hien(false);dk.khoa(true);
  try{const dx0=dk.viTri.x-luHuong.x,dz0=dk.viTri.z-luHuong.z,l=Math.hypot(dx0,dz0)||1,dx=dx0/l,dz=dz0/l,mat=Math.atan2(-dx,-dz),doc=innerWidth<innerHeight;nv.dat('di');
    for(let k=l;Math.abs(k-1.2)>.02;){const b=Math.min(.04,Math.abs(k-1.2));k+=k>1.2?-b:b;dk.datViTri(luHuong.x+dx*k,luHuong.z+dz*k,mat);await cho(16)}
    nv.dat('vai');huong.cam(nv.tay);dk.nhin(v.set(luHuong.x+dx*.5,doc?1:1.1,luHuong.z+dz*.5),{cach:doc?3.9:3.1,cao:.75,rong:.75});
    await cho(NHE?1600:3000);await huong.camVaoLu();nv.dat('dung');am.chuong();v.set(luHuong.x,1.4,luHuong.z);hu.ban(26,v,.5);
    let i=Math.random()*(cau.length||1)|0;if(i===huong.so.cau&&cau.length>1)i=(i+1)%cau.length;huong.ghi(i);await cho(1300);docLoi(cau[i]);await cho(1200)}catch(e){console.error(e)}finally{ketThuc()}}
/* ---------- Lầu chuông, lầu trống ---------- */
let goiLau=null,dsLau=[],lauGan=null,lucGo=-1e9;
function hienLau(){lauGan=tt==='di'&&!gan&&!dangCoBang()&&!dk.dangTuDi?dsLau.find(o=>Math.hypot(o.x-dk.viTri.x,o.z-dk.viTri.z)<5.8)||null:null;
  goiLau?.hien(lauGan&&{ten:lauGan.trong?'Lầu trống':'Lầu chuông',phu:'Ở Thái Học thật, bạn đừng tự ý đánh nhé',nut:lauGan.trong?'Đánh trống':'Thỉnh chuông'})}
function goLau(){if(!lauGan||tt!=='di'||performance.now()-lucGo<350)return;lucGo=performance.now();am.mo();lauGan.trong?am.trong():am.chuongLon();v.set(lauGan.x,lauGan.trong?2.05:1.7,lauGan.z);hu.ban(14,v,.6)}
/* ---------- Ảnh kỷ niệm: người quay lại nhìn máy, chụp bằng máy ảnh riêng ---------- */
const mayAnh=new T.PerspectiveCamera(46,O.r/O.c,.1,400);
function chupKhung(){// cùng hướng với máy quay đang xem, hạ ngang ngực để thấy đủ người, mái nhà và trời
  const dx=cam.position.x-dk.viTri.x,dz=cam.position.z-dk.viTri.z,l=Math.hypot(dx,dz)||1,xa=Math.max(1.6,dk.quangTrong(Math.atan2(dx,dz),4));mayAnh.position.set(dk.viTri.x+dx/l*xa,1.15,dk.viTri.z+dz/l*xa);mayAnh.lookAt(dk.viTri.x,1.55,dk.viTri.z);mayAnh.updateMatrixWorld();
  const w=uKhoet.tam.value.w;uKhoet.tam.value.w=0;ve.setPixelRatio(1);ve.setSize(O.r,O.c,false);ve.render(S,mayAnh);
  // phải ghép ngay trong nhịp này, qua nhịp sau khung hình WebGL bị xóa
  const anh=ghepAnh(canvas,{ten:kho.get('nguoi',{}).ten||'Khách thăm',noi:tenKhu||'Văn Miếu',so:daTham.size,tong:tomTat.length,ngay:new Date().toLocaleDateString('vi-VN')});
  uKhoet.tam.value.w=w;ve.setPixelRatio(tiLe);coMan();ve.render(S,cam);return anh}
async function chupAnh(){if(!san||tt!=='di'||dangCoBang())return;dk.tuDi(null);tt='chup';giuNut=false;ui.goiY(null);hienHuong();hienLau();dk.khoa(true);const huongCu=dk.huong;let dang='dung';
  try{dangNhin=null;dk.nhin(null);nv.dat('dung');await cho(NHE?60:1000);
    await ui.moAnh(async k=>{if(k!==dang){dang=k;nv.dat(k);await cho(NHE?300:900)}dk.huong=Math.atan2(cam.position.x-dk.viTri.x,cam.position.z-dk.viTri.z);await cho(600);am.chup();return thanhTep(chupKhung())})
  }catch(e){console.error(e);ui.bao('Chưa chụp được ảnh. Bạn thử lại nhé.')}finally{dk.huong=huongCu;ketThuc()}}
addEventListener('keydown',e=>{if(e.code!=='KeyC'&&e.code!=='KeyV'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName))return;nut(e.code==='KeyC'?'chup':'goc')});
// Chọn nơi trên bản đồ: đến ngay, hoặc tự chạy theo đường tìm được
let dsKhuDu=null,bienDi=null,timDuong=null,duongDi=null,dichDi=null;
const choDung=b=>({x:b.x+Math.sin(b.xoay)*2.55,z:b.z+Math.cos(b.xoay)*2.55,h:b.xoay+Math.PI});
function khiDen(q,chay){const d=q.bia?choDung(q.bia):q.noi;dk.tuDi(null);
  if(!chay){if(q.bia)return denBia(q.bia.ma);dangNhin=null;tuXoay=false;uuTien=null;dk.nhin(null);dk.datViTri(d.x,d.z,d.h);boTai.capNhat(d.x,d.z);return}
  timDuong??=taoTimDuong(dsKhuDu.flatMap(vatCanCua),bienDi);const ds=timDuong(dk.viTri,d);if(!ds){ui.bao('Không tìm được lối đi tới đó.');return}
  dk.khoa(false);dangNhin=null;tuXoay=false;dk.nhin(null);gan=null;ui.goiY(null);uuTien=null;duongDi=ds;dichDi=q;banDo.dangChay(q);
  dk.tuDi(ds,toiNoi=>{duongDi=dichDi=null;banDo.dangChay(null);if(toiNoi){dk.huong=d.h;if(q.bia)uuTien=q.bia.ma}})}
// Chọn bia trong sổ thì đưa tới trước bia đó
let choBia=new Map();
function denBia(ma){dk?.tuDi(null);dangNhin=null;tuXoay=false;dk?.nhin(null);const b=choBia.get(ma);if(!b){ui.bao('Chưa tìm được chỗ đứng của bia này.');return}
  uuTien=ma;const k=2.55;dk.datViTri(b.x+Math.sin(b.xoay)*k,b.z+Math.cos(b.xoay)*k,b.xoay+Math.PI);boTai.capNhat(dk.viTri.x,dk.viTri.z)}

/* ---------- Khoét cột chắn tầm nhìn ---------- */
let mucKhoet=0;const pKhoet=new T.Vector3(),cKhoet=new T.Vector2();
function datKhoet(dt){const xem=cu.dangHien&&tt==='cu',co=xem||!!dangNhin;mucKhoet=mem(mucKhoet,co?1:0,dt,5);uKhoet.tam.value.w=mucKhoet<.02?0:mucKhoet;if(!uKhoet.tam.value.w)return;
  if(xem)pKhoet.copy(choCu).setY(1.35);else if(dangNhin)pKhoet.copy(pDau);
  cam.updateMatrixWorld();v2.copy(pKhoet).applyMatrix4(cam.matrixWorldInverse);const sau=Math.max(.3,-v2.z);v2.copy(pKhoet).project(cam);ve.getDrawingBufferSize(cKhoet);
  const px=cKhoet.y/2/(sau*Math.tan(cam.fov*Math.PI/360));uKhoet.tam.value.set((v2.x+1)/2*cKhoet.x,(v2.y+1)/2*cKhoet.y,sau-(xem?.8:.6),uKhoet.tam.value.w);uKhoet.ban.value.set(px*(xem?1.25:1.15),px*(xem?1.55:.95))}

/* ---------- Vòng lặp ---------- */
let t0=performance.now(),dong=0,demTim=0,buoc=0,chamKhung=0,demKhung=0,demBong=0,dangMoCu=false;
function khung(now){const dtThat=Math.min((now-t0)/1000,.25),dt=Math.min(dtThat,.05);t0=now;dong+=dt;
  if(san){const mo=dangCoBang();if(mo!==dangMoCu){dangMoCu=mo;if(tt==='di'){dk.khoa(mo);hienGoiY();hienHuong();hienLau()}}
    dk.capNhat(dtThat);
    if((demTim+=dt)>.12){demTim=0;boTai.capNhat(dk.viTri.x,dk.viTri.z);if(!dk.dangTuDi)timGan();hienHuong();hienLau();const k=boTai.khuHienTai,ten=typeof k==='string'?tenTheoKhu.get(k):k?.ten;if(ten&&ten!==tenKhu){tenKhu=ten;ui.datKhu(ten)}}
    const xoa=tt==='di'&&gan&&ky&&(giuNut||chamTro!=null);gocNhin(dt,xoa);
    if(tt==='di'){if(giuNut&&gan){day+=dt/2.1;lech=Math.sin(dong*7)*.7}else if(chamTro==null)day=Math.max(0,day-dt*.35);
      nv.dat(xoa?'xoa':dk.tocDo>.15?'di':'dung');
      if(ky&&gan){ky.datXoa(Math.min(day,1),lech,!!xoa);if(day>.01){ky.viTriDau(v);if(xoa&&Math.random()<dt*24)hu.ban(1,v,.4);v.y+=.1;v.project(cam);ui.datVong(Math.min(day,1),(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight)}else ui.datVong(0,0,0)}
      else{if(ky&&day>0)ky.datXoa(0,0,false);if(!gan&&day>0){day=0;ui.datVong(0,0,0)}}
      const bac=Math.floor(Math.min(day,1)*6);if(bac>bacCu)am.xoa(bac);bacCu=bac;if(day>=1&&gan&&ky)xongXoa();
      if(dk.tocDo>.3&&(buoc+=dt*dk.tocDo)>1.15){buoc=0;am.buocChan()}}
    nv.capNhat(dt,dong,dk.tocDo);banDo?.capNhat(dt)}
  toi=mem(toi,toiMuon,dt,2.5);nen.datToi(toi);ky?.datToi(toi);ky?.capNhat(dt,dong);nen.capNhat(dt,dong);for(const k of khu.values())k.dung.capNhat(dt,dong);cu.capNhat(dt,dong,cam);huong?.capNhat(dt,dong,dk?.viTri);if(cu.dangHien&&Math.random()<dt*20){v.copy(choCu);v.x+=Math.random()-.5;v.y+=.15;v.z+=Math.random()-.5;hu.ban(1,v,.35)}hu.capNhat(dt,dong);
  datKhoet(dt);
  if(!ve.shadowMap.autoUpdate&&(demBong+=dt)>.35){demBong=0;ve.shadowMap.needsUpdate=true}
  ve.render(S,cam);
  // máy yếu thì hạ độ nét dần
  if(san&&!document.hidden){chamKhung+=dtThat;if(++demKhung>=90){const tb=chamKhung/demKhung;if(tb>.03&&tiLe>1){tiLe=Math.max(1,tiLe-.35);ve.setPixelRatio(tiLe);coMan()}else if(tb>.04&&ve.shadowMap.autoUpdate){ve.shadowMap.autoUpdate=false}chamKhung=demKhung=0}}}

const tenTheoKhu=new Map();
async function batDau(){
  const cuNguoi=kho.get('nguoi',{ten:'',kieu:'nam'}),hoi=ui.moDau(cuNguoi);
  const [dh,tt82,lc]=await Promise.all([docDieuHuong(),docTomTat(),docLoiChuc()]);
  tomTat=tt82;tomTat.forEach(b=>theoMa.set(b.ma,b));chuc=boiChuc(lc.chuc);loi=lc.cu_rua;dh.khu.forEach(k=>tenTheoKhu.set(k.ma,k.ten));
  nen=dungNen();S.add(nen.nhom);cu=taoCuRua();S.add(cu.nhom);hu=taoHieuUng();S.add(hu.nhom);
  boTai=taoBoTai({dieuHuong:dh,khiTai,khiGo});
  const bd=dh.bat_dau;cam.position.set(bd.x+5,2.6,26);cam.lookAt(bd.x-1,4.2,0);boTai.capNhat(bd.x,bd.z);
  // biên dịch sẵn vật liệu của bia kỹ và Cụ Rùa để lúc lại gần không khựng
  const mau=taoRuaBia({ma:'1442',x:0,z:0,xoay:0,nam_thi:1442},null),hienCu=cu.nhom.visible;S.add(mau.nhom);cu.nhom.visible=true;ve.compile(S,cam);cu.nhom.visible=hienCu;S.remove(mau.nhom); // giữ lại, hủy thì shader vừa biên dịch cũng mất
  ve.setAnimationLoop(khung);ui.datSo(daTham.size,tomTat.length);
  // chỗ đứng từng bia và hình bản đồ: đọc đủ các file khu, mỗi file vài KB
  const dsKhu=Promise.all(dh.khu.map(k=>docKhu(k.ma))).then(ds=>{ds.forEach(k=>(k.bia||[]).forEach(b=>choBia.set(b.ma,b)));return ds}).catch(()=>null);
  ui.datTaiXong();const nguoi=await hoi;am.mo();kho.set('nguoi',nguoi);
  nv=taoNhanVat(nguoi.kieu);S.add(nv.nhom);dk=taoDieuKhien({camera:cam,canvas,nhanVat:nv,layVatCan:vatCan,layMai:dsMai,gocNhin:kho.get('goc','sau'),bien:dh.bien,boQua});dk.datViTri(bd.x,bd.z,bd.huong);san=true;
  const ds=await dsKhu;if(ds)banDo=taoBanDo({khu:ds,duocMo:()=>san&&tt==='di'&&!ui.dangMo,layTT:()=>({viTri:dk.viTri,huong:dk.huong,daTham,duong:duongDi,chon:dichDi}),khiDen,khiDung:()=>dk.tuDi(null)});dsKhuDu=ds;bienDi=dh.bien;
  luHuong=ds?.flatMap(k=>k.vat).find(o=>o.loai==='lu_huong');if(luHuong){huong=taoHuong({lu:luHuong,khiBam:thapHuong,duocBam:()=>tt==='di'&&!dangCoBang()});S.add(huong.nhom)}
  dsLau=ds?.flatMap(k=>k.vat).filter(o=>o.loai==='lau')||[];goiLau=taoGoiNut({id:'goi-lau',nhan:'Lầu chuông, lầu trống ở gần',khiBam:goLau,duocBam:()=>tt==='di'&&!dangCoBang()});
  await banDo?.lanDau();
  ui.bao('Chào '+(nguoi.ten||'bạn')+'. Đi thẳng qua Khuê Văn Các là tới vườn bia.')}
batDau().catch(e=>{console.error(e);ui.loi('Không tải được khu di tích. Bạn thử tải lại trang nhé.')});
// để chạy thử tự động
window.__qtg={T,S,cam,ve,khung,get dk(){return dk},get khu(){return khu},get ky(){return ky},get gan(){return gan},get tt(){return tt},get day(){return day},get lan(){return lan},get banDo(){return banDo},denBia,nut,thapHuong,khiDen,get dsKhu(){return dsKhuDu},get bien(){return bienDi},get huong(){return huong},choBia:()=>choBia,cu:()=>cu};
