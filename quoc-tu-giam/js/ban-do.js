// Bản đồ nhỏ, bản đồ lớn (chọn nơi để đi tới) và bảng hướng dẫn. Vẽ từ chính du-lieu/khu/*.json nên luôn khớp cảnh 3D.
import {MAU,kho} from './cau-hinh.js';
const X0=-42,X1=40,Z0=-192,Z1=53; // vùng vẽ, mét; bắc ở trên
const NOI=[ // chỗ đứng khi chọn nơi: x, z, hướng nhìn; nx,nz chỗ ghi tên
  {ten:'Hậu đường',x:-2.2,z:-170.9,h:Math.PI,nx:-2.2,nz:-172.5},{ten:'Tiền đường',x:-1,z:-145.2,h:Math.PI,nx:-1.75,nz:-153.7},{ten:'Lầu chuông',x:-27.3,z:-157.6,h:Math.PI,nx:-27.3,nz:-162.5},{ten:'Lầu trống',x:22.95,z:-157.7,h:Math.PI,nx:22.95,nz:-162.9},{ten:'Sân Thái Học',x:-.9,z:-126,h:Math.PI,nx:-.9,nz:-131},
  {ten:'Điện Đại Thành',x:-.4,z:-94.4,h:Math.PI,nx:-.4,nz:-97.4},{ten:'Bái Đường',x:-.4,z:-79.6,h:Math.PI,nx:-.4,nz:-83.5},{ten:'Sân Đại Bái',x:-.4,z:-71.3,h:Math.PI,nx:-.4,nz:-67.5},
  {ten:'Cổng Đại Thành',x:-1,z:-41,h:Math.PI,nx:-1,nz:-41.5},{ten:'Vườn bia phía tây',x:-21,z:-23.9,h:-Math.PI/2,nx:-28,nz:-1.2},{ten:'Vườn bia phía đông',x:19.3,z:-23.1,h:Math.PI/2,nx:26.5,nz:.8},
  {ten:'Giếng Thiên Quang',x:0,z:-5,h:Math.PI,nx:1,nz:-21},{ten:'Khuê Văn Các',x:0,z:9,h:Math.PI,nx:0,nz:6.6},{ten:'Cổng Đại Trung',x:0,z:41,h:Math.PI,nx:1,nz:42.3}];
const tenCua=q=>q.bia?'Bia khoa '+q.bia.ma:q.noi.ten;
const camUng=()=>matchMedia('(pointer:coarse)').matches;
const h=(the,o={},...con)=>{const e=document.createElement(the);for(const[k,v]of Object.entries(o)){if(k==='chu')e.textContent=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(k,v===true?'':v)}e.append(...con.filter(Boolean));return e};
const svg=(d)=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const[k,v]of Object.entries({viewBox:'0 0 24 24',width:24,height:24,fill:'none',stroke:'currentColor','stroke-width':2.2,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))s.setAttribute(k,v);const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',d);s.append(p);return s};

function veNen(khu,rong,nhan){const k=rong/(X1-X0),c=document.createElement('canvas');c.width=Math.round(rong);c.height=Math.round((Z1-Z0)*k);const g=c.getContext('2d');
  const px=x=>(x-X0)*k,pz=z=>(z-Z0)*k,hop=(o,a,b,mau,vien)=>{g.save();g.translate(px(o.x),pz(o.z));g.rotate(-(o.xoay||0));g.beginPath();g.roundRect(-a*k/2,-b*k/2,a*k,b*k,Math.min(a,b)*k*.12);g.fillStyle=mau;g.fill();if(vien){g.lineWidth=Math.max(1,.35*k);g.strokeStyle=vien;g.stroke()}g.restore()};
  g.fillStyle='#cfdf9a';g.fillRect(0,0,c.width,c.height);
  // lối gạch: trục chính, quanh giếng, sân hai vườn bia
  g.fillStyle='#edb58f';for(const[a,b,d,e]of[[-1.6,1.8,-6,50],[-17,18.5,-38.5,-3.4],[-36,-16,-44,-4],[17,35,-44,-4],[-2.6,.6,-50,-36],[-17.2,16.6,-107.6,-51],[-4.6,4.1,-113,-107],[-17.4,14.2,-147.6,-112.5],[-32,29.6,-147,-142],[-33,30,-167.2,-157],[-22.6,-17.2,-182.4,-142],[14,18,-182.4,-142]])g.fillRect(px(a),pz(d),(b-a)*k,(e-d)*k);
  const moi=f=>{for(const q of khu)for(const o of q.vat)f(o)};
  moi(o=>{if(o.loai==='cay'){g.beginPath();g.arc(px(o.x),pz(o.z),(o.tan||2)*k*.8,0,7);g.fillStyle='#8fb85c';g.fill()}});
  moi(o=>{if(o.loai==='ao'){g.beginPath();g.roundRect(px(o.x0),pz(o.z0),(o.x1-o.x0)*k,(o.z1-o.z0)*k,k*.6);g.fillStyle=MAU.nuoc;g.fill();g.lineWidth=Math.max(1,.6*k);g.strokeStyle='#d9cdb2';g.stroke()}
    else if(o.loai==='tuong')hop(o,o.dai,Math.max(.8,1.4/k),'#a8654a')});
  moi(o=>{const v='#6e2f1e';if(o.loai==='nha_bia')hop(o,o.dai,o.rong,'#dc8a68',v);else if(o.loai==='dien')hop(o,o.rong,o.sau,o.hoi?'#dc8a68':'#c9623f',v);else if(o.loai==='lau')hop(o,o.rong,o.rong,'#c9623f',v);else if(o.loai==='lu_dong'||o.loai==='lu_huong')hop(o,1.5,1.5,MAU.vang,v);else if(o.loai==='dinh_bia')hop(o,o.rong,o.rong,'#c9623f',v);else if(o.loai==='cong_ba_gian')hop(o,o.rong+1.5,o.sau+1,'#c9623f',v);else if(o.loai==='cong_ngach')hop(o,o.rong,1.8,'#c9623f',v);else if(o.loai==='khue_van_cac'){hop(o,o.nen,o.nen,'#b5392c',v);hop(o,o.nen*.5,o.nen*.5,MAU.vang,v)}});
  if(nhan){g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const co=Math.max(11,rong/33);g.font=`700 ${co}px "Be Vietnam Pro","Avenir Next","Segoe UI",system-ui,sans-serif`;for(const n of NOI){g.lineWidth=co*.34;g.strokeStyle='#fff6e3';g.strokeText(n.ten,px(n.nx),pz(n.nz));g.fillStyle=MAU.chu;g.fillText(n.ten,px(n.nx),pz(n.nz))}
    // chỉ hướng bắc
    const a=px(X1)-co*1.5,b=co*2.6;g.beginPath();g.moveTo(a,b-co*1.1);g.lineTo(a+co*.6,b+co*.5);g.lineTo(a,b+co*.15);g.lineTo(a-co*.6,b+co*.5);g.closePath();g.fillStyle=MAU.nhan;g.fill();g.fillStyle=MAU.chu;g.fillText('Bắc',a,b+co*1.35)}
  return{anh:c,k,px,pz}}
const DAI_NHO=107; // mét hiện trên bản đồ nhỏ, khung trượt theo người chơi
function veDong(cv,nen,bia,tt,to){const g=cv.getContext('2d'),{k,px}=nen,cao=to?nen.anh.height:Math.round(DAI_NHO*k),lui=to||!tt.viTri?0:Math.round(Math.min(nen.anh.height-cao,Math.max(0,nen.pz(tt.viTri.z)-cao*.55))),pz=z=>nen.pz(z)-lui;if(cv.width!==nen.anh.width||cv.height!==cao){cv.width=nen.anh.width;cv.height=cao}g.drawImage(nen.anh,0,-lui);
  const r=Math.max(to?3:1.5,.5*k);for(const b of bia){const roi=tt.daTham.has(b.ma);g.beginPath();g.arc(px(b.x),pz(b.z),r,0,7);g.fillStyle=roi?MAU.vang:'#fff6e3';g.fill();if(to){g.lineWidth=1.4;g.strokeStyle='#6e2f1e';g.stroke()}}
  if(tt.duong){g.beginPath();g.moveTo(px(tt.viTri.x),pz(tt.viTri.z));for(const d of tt.duong)g.lineTo(px(d.x),pz(d.z));g.lineJoin=g.lineCap='round';g.lineWidth=to?6:4;g.strokeStyle='#fff6e3';g.stroke();g.lineWidth=to?3:2;g.strokeStyle=MAU.nhan;g.stroke()}
  if(tt.chon){const n=tt.chon.bia||tt.chon.noi;g.beginPath();g.arc(px(n.x),pz(n.z),to?11:7,0,7);g.lineWidth=4;g.strokeStyle='#fff6e3';g.stroke();g.lineWidth=2.5;g.strokeStyle=MAU.nhan;g.stroke()}
  if(!tt.viTri)return;const s=to?Math.max(9,1.5*k):8.5;g.save();g.translate(px(tt.viTri.x),pz(tt.viTri.z));g.beginPath();g.arc(0,0,s*1.5,0,7);g.fillStyle='#a8322a38';g.fill();g.rotate(Math.PI-tt.huong);g.beginPath();g.moveTo(0,-s);g.lineTo(s*.72,s*.75);g.lineTo(0,s*.36);g.lineTo(-s*.72,s*.75);g.closePath();g.fillStyle=MAU.nhan;g.fill();g.lineWidth=2;g.strokeStyle='#fff6e3';g.stroke();g.restore()}

/** layTT() -> {viTri,huong,daTham,duong}; khiDen(dich,chay): dich={noi}|{bia}, chay=true thì tự chạy tới; khiDung(); duocMo() -> bool */
export function taoBanDo({khu,layTT,khiDen,khiDung,duocMo}){
  const goc=document.getElementById('gd')||document.body,bia=khu.flatMap(k=>k.bia||[]),nenNho=veNen(khu,264,false);let nenTo=null;
  const nho=h('canvas',{'aria-hidden':'true'}),nutNho=h('button',{id:'ban-do-nho',type:'button',hidden:true,'aria-label':'Mở bản đồ lớn',title:'Mở bản đồ lớn (phím M)',onclick:()=>moBanDo()},nho,h('span',{chu:'Phóng to'}));goc.prepend(nutNho);
  // nút bản đồ: bật hoặc tắt bản đồ nhỏ; bấm vào bản đồ nhỏ thì mở bản đồ lớn
  const nutMap=h('button',{class:'tron',id:'nut-ban-do',type:'button',onclick:e=>{hienNho(nutNho.hidden);if(e.detail)nutMap.blur()}},svg('M9 4 3 6.5v13L9 17l6 3 6-2.500v-13L15 7 9 4zM9 4v13M15 7v13'));
  const hienNho=co=>{nutNho.hidden=!co;nutMap.setAttribute('aria-pressed',co);nutMap.title=co?'Tắt bản đồ nhỏ':'Bật bản đồ nhỏ';nutMap.setAttribute('aria-label',nutMap.title);kho.set('mapNho',co);if(co)veDong(nho,nenNho,bia,layTT(),false)};hienNho(kho.get('mapNho',true));
  document.getElementById('nut-dau')?.lastElementChild.before(nutMap);
  const dlg=h('dialog',{class:'bang-phu','aria-labelledby':'bp-ten'});goc.append(dlg);let lucDong=null,henVe=0;
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});dlg.addEventListener('close',()=>{clearInterval(henVe);const f=lucDong;lucDong=null;f?.()});
  const mo=(ten,...con)=>{dlg.replaceChildren(h('button',{class:'dong',type:'button','aria-label':'Đóng',onclick:()=>dlg.close()},svg('M6 6l12 12M18 6 6 18')),h('div',{class:'bp-trong'},h('h2',{id:'bp-ten',chu:ten}),...con));if(!dlg.open)dlg.showModal()};
  function moBanDo(){if(dlg.open||!duocMo())return;nenTo??=veNen(khu,900,true);const cv=h('canvas',{class:'ban-to',role:'img','aria-label':'Bản đồ khu Văn Miếu, từ cổng Đại Trung tới nhà Thái Học'}),tt=layTT(),ve=()=>veDong(cv,nenTo,bia,{...layTT(),chon},true);let chon=null;const cuon=h('div',{class:'ban-cuon',tabindex:0,role:'group','aria-label':'Cuộn để xem hết bản đồ'},cv),toi=z=>{cuon.scrollTop=(z-Z0)/(Z1-Z0)*cv.clientHeight-cuon.clientHeight/2};
    const ganNhat=e=>{const q=cv.getBoundingClientRect(),x=X0+(e.clientX-q.left)/q.width*(X1-X0),z=Z0+(e.clientY-q.top)/q.height*(Z1-Z0);let b=null,d=1.8;for(const o of bia){const l=Math.hypot(o.x-x,o.z-z);if(l<d){d=l;b=o}}if(b)return{bia:b};let n=null;d=8;for(const o of NOI){const l=Math.min(Math.hypot(o.nx-x,(o.nz-z)*2),Math.hypot(o.x-x,o.z-z));if(l<d){d=l;n=o}}return n&&{noi:n}};
    const chu=h('p',{class:'bp-chu',role:'status',chu:'Chọn một chấm bia hoặc một nơi để tới đó.'}),di=chay=>{const c=chon;dlg.close();khiDen(c,chay)};
    const hang=h('div',{class:'bp-di',hidden:true},h('button',{class:'nut chinh',type:'button',chu:'Đến ngay',onclick:()=>di(false)}),h('button',{class:'nut',type:'button',chu:'Chỉ đường',title:'Tự chạy theo lối đi tới đó',onclick:()=>di(true)}));
    const dat=(q,cuonToi)=>{chon=q;if(cuonToi)toi(q.noi.z);chu.textContent=tenCua(q)+(q.bia&&layTT().daTham.has(q.bia.ma)?', đã thăm':'');hang.hidden=false;for(const b of dlg.querySelectorAll('.bp-noi button'))b.setAttribute('aria-pressed',b.textContent===q.noi?.ten);ve();hang.parentNode.scrollIntoView({block:'nearest'})};
    cv.addEventListener('pointermove',e=>{const q=ganNhat(e);cv.style.cursor=q?'pointer':'default';if(e.pointerType==='mouse')cv.title=q?tenCua(q):''});
    cv.addEventListener('click',e=>{const q=ganNhat(e);if(q)dat(q)});
    mo('Bản đồ',h('div',{class:'bp-map'},cuon,h('div',{class:'bp-ben'},h('div',{class:'bp-chon'},chu,hang),h('ul',{class:'chu-giai'},h('li',{},h('i',{class:'ban'}),'Bạn đang ở đây'),h('li',{},h('i',{class:'roi'}),`Bia đã thăm (${tt.daTham.size})`),h('li',{},h('i',{class:'chua'}),'Bia chưa thăm')),h('div',{class:'bp-noi'},...NOI.map(n=>h('button',{class:'nut',type:'button',chu:n.ten,onclick:()=>dat({noi:n},true)}))),h('small',{chu:'Thứ tự bia đang xếp tạm theo năm. © OpenStreetMap contributors'}))));ve();toi(layTT().viTri.z);henVe=setInterval(ve,500)}
  function moHuongDan(xong){if(dlg.open||(!xong&&!duocMo()))return;lucDong=xong||null;const phim=(...ds)=>h('span',{class:'phim'},...ds.map(d=>h('kbd',{chu:d}))),dong=(a,b)=>h('li',{},a,h('span',{chu:b}));
    const may=h('ul',{class:'ds-phim'},dong(phim('W','A','S','D'),'Đi lại. Phím mũi tên cũng được'),dong(phim('Shift'),'Giữ cùng phím đi để chạy nhanh'),dong(phim('V'),'Đổi góc nhìn: sau lưng, từ trên cao, cận cảnh'),dong(phim('Kéo chuột'),'Xoay tự do khi muốn ngắm'),dong(phim('Lăn chuột'),'Lại gần hoặc ra xa'),dong(phim('Space'),'Cạnh rùa: giữ để xoa đầu. Cạnh lư hương, chuông, trống: bấm một cái'),dong(phim('M'),'Mở bản đồ, chọn nơi để đến ngay hoặc tự chạy'),dong(phim('C'),'Chụp ảnh kỷ niệm'),dong(phim('H'),'Mở lại bảng này'));
    const tay=h('ul',{class:'ds-phim'},dong(phim('Góc trái dưới'),'Kéo cần tròn để đi. Kéo xa tâm thì đi nhanh hơn'),dong(phim('Cài đặt'),'Đổi góc nhìn, bật tắt âm thanh, chụp ảnh'),dong(phim('Chỗ trống'),'Vuốt để xoay tự do'),dong(phim('Hai ngón'),'Chụm hoặc xòe để ra xa, lại gần'),dong(phim('Đầu rùa'),'Vuốt qua lại, hoặc giữ nút, để xoa'),dong(phim('Nút bản đồ'),'Bật tắt bản đồ nhỏ. Bấm vào bản đồ nhỏ để chọn nơi tới'));
    const nutDi=h('button',{class:'nut chinh',type:'button',chu:xong?'Bắt đầu đi':'Đã hiểu',onclick:()=>dlg.close()});mo('Cách điều khiển',camUng()?tay:may,h('p',{class:'nhac',chu:'Ở Văn Miếu thật, xin đừng chạm vào rùa và bia.'}),nutDi);nutDi.focus()}
  addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName))return;const m=e.code==='KeyM',q=e.code==='KeyH';if(!m&&!q)return;if(dlg.open){if(!lucDong)dlg.close();return}m?moBanDo():moHuongDan()});
  const chayChu=h('span'),chayThe=h('div',{id:'dang-chay',role:'status',hidden:true},chayChu,h('button',{class:'nut',type:'button',chu:'Dừng lại',onclick:()=>khiDung()}));goc.append(chayThe);
  let dem=0;
  return{moHuongDan:()=>moHuongDan(),capNhat(dt){if((dem+=dt)<.12||nutNho.hidden)return;dem=0;veDong(nho,nenNho,bia,layTT(),false)},get dangMo(){return dlg.open},
    dangChay(q){chayThe.hidden=!q;if(q)chayChu.textContent='Đang chạy tới '+(q.bia?'bia '+q.bia.ma:q.noi.ten)},
    lanDau(){return new Promise(r=>{if(kho.get('daHuongDan',false))return r();moHuongDan(()=>{kho.set('daHuongDan',true);r()})})}}}
