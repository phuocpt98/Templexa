// Toàn bộ giao diện phủ trên cảnh 3D. Chữ từ người dùng và dữ liệu luôn đi qua textContent.
import {kho,NHE} from './cau-hinh.js';

const TEN_DAI=20,UOC_DAI=120,CHU_VI=327;
const NS='http://www.w3.org/2000/svg';
function h(the,thuoc={},...con){
  const e=document.createElement(the);
  for(const[k,v]of Object.entries(thuoc)){
    if(v==null||v===false)continue;
    if(k==='chu')e.textContent=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v);
  }
  e.append(...con.filter(c=>c!=null));return e;
}
function svg(khung,net,lop){
  const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',khung);s.setAttribute('aria-hidden','true');if(lop)s.setAttribute('class',lop);
  for(const[the,tt]of net){const p=document.createElementNS(NS,the);for(const k in tt)p.setAttribute(k,tt[k]);s.append(p)}
  return s;
}
const net=d=>['path',{d}];
const HINH={
  so:()=>svg('0 0 24 24',[net('M5 4.5h11.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2z'),net('M5 18a2 2 0 0 1 2-2h11.5'),net('M9 8.5h5.5')],'net'),
  chup:()=>svg('0 0 24 24',[net('M4 8h3.2l1.6-2.500h6.400L16.800 8H20v11H4z'),['circle',{cx:12,cy:13,r:3.4}]],'net'),
  cai:()=>svg('0 0 24 24',[net('M10.4 5.6L10.5 2.8L13.5 2.8L13.6 5.6L15.4 6.3L17.5 4.5L19.5 6.5L17.7 8.6L18.4 10.4L21.2 10.5L21.2 13.5L18.4 13.6L17.7 15.4L19.5 17.5L17.5 19.5L15.4 17.7L13.6 18.4L13.5 21.2L10.5 21.2L10.4 18.4L8.6 17.7L6.5 19.5L4.5 17.5L6.3 15.4L5.6 13.6L2.8 13.5L2.8 10.5L5.6 10.4L6.3 8.6L4.5 6.5L6.5 4.5L8.6 6.3Z'),['circle',{cx:12,cy:12,r:3}]],'net'),
  hoi:()=>svg('0 0 24 24',[net('M9 9a3 3 0 1 1 4.200 2.750c-.9.400-1.200 1-1.200 2.050M12 17.500v.1')],'net'),
  dong:()=>svg('0 0 24 24',[net('M6 6l12 12M18 6L6 18')],'net'),
  tich:()=>svg('0 0 24 24',[net('M5 12.5l4.5 4.5L19 7.5')],'net'),
  nam:()=>svg('0 0 64 64',[['path',{d:'M14 62c1-16 7-23 18-23s17 7 18 23z',fill:'#3f6f78'}],['circle',{cx:32,cy:26,r:12,fill:'#f4cfa4'}],['path',{d:'M19 22c0-9 5-14 13-14s13 5 13 14c-4-3-8-4-13-4s-9 1-13 4z',fill:'#2f2430'}],['path',{d:'M19.500 19c8-4 17-4 25 0',fill:'none',stroke:'#55404f','stroke-width':2}],['path',{d:'M32 39v23',stroke:'#2c525a','stroke-width':2}],['path',{d:'M27 27v1M37 27v1M29 32c2 1.500 4 1.500 6 0',fill:'none',stroke:'#4a2c1d','stroke-width':2,'stroke-linecap':'round'}]]),
  nu:()=>svg('0 0 64 64',[['path',{d:'M21 22c-3 12-3 20-1 27h24c2-7 2-15-1-27z',fill:'#2f2430'}],['path',{d:'M15 62c1-16 7-22 17-22s16 6 17 22z',fill:'#c9515a'}],['circle',{cx:32,cy:28,r:11.500,fill:'#f4cfa4'}],['path',{d:'M8 24L32 6l24 18c-15 4-33 4-48 0z',fill:'#e8c987',stroke:'#b88f4b','stroke-width':1.500}],['path',{d:'M27 30v1M37 30v1M29 34.500c2 1.500 4 1.500 6 0',fill:'none',stroke:'#4a2c1d','stroke-width':2,'stroke-linecap':'round'}]])
};
const cat=(s,n)=>[...String(s??'').normalize('NFC').replace(/\s+/g,' ').trim()].slice(0,n).join('').trim();
const khongDau=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase();
const coChu=s=>typeof s==='string'&&s.trim()!=='';
const lienKet=u=>{try{const a=new URL(u);return/^https?:$/.test(a.protocol)?a:null}catch{return null}};
function dongNguon(s){
  const a=lienKet(s);if(!a)return h('span',{chu:s});
  let duong=a.pathname;try{duong=decodeURIComponent(duong)}catch{}
  duong=duong.replace(/_/g,' ').replace(/\/$/,'');
  return h('a',{href:a.href,target:'_blank',rel:'noopener noreferrer',chu:a.hostname+(duong.length>60?duong.slice(0,60)+'…':duong)});
}
let soMa=0;

export function taoGiaoDien({khiNut=()=>{}}={}){
  window.__coGiaoDien=true;
  document.getElementById('cho')?.remove();
  let hopLoi=document.getElementById('loi');if(hopLoi)hopLoi.hidden=true;
  const goc=h('div',{id:'gd'});document.body.append(goc);
  const phat=ten=>khiNut(ten);

  /* ---------- Thanh trên ---------- */
  const tenKhu=h('h1',{'aria-live':'polite'}),soBia=h('p');
  const nutSo=h('button',{class:'tron',type:'button','aria-label':'Mở sổ thăm bia',title:'Sổ thăm bia',onclick:()=>phat('so')},HINH.so());
  let coTieng=kho.get('tieng',true)!==false;
  function datTieng(co){coTieng=!!co}
  const nutCai=h('button',{class:'tron',type:'button','aria-label':'Mở cài đặt',title:'Cài đặt',onclick:()=>phat('cai-dat')},HINH.cai());
  const dau=h('header',{id:'dau',hidden:true},h('div',{id:'noi'},tenKhu,soBia),h('div',{id:'nut-dau'},nutSo,nutCai));

  /* ---------- Gợi ý khi lại gần bia ---------- */
  const gyTen=h('h2'),gyPhu=h('p');
  const nutXoa=h('button',{class:'nut chinh',type:'button',id:'xoa',chu:'Giữ để xoa đầu rùa'});
  const nutDoc=h('button',{class:'nut',type:'button',onclick:()=>phat('doc')});
  const nutGoi=h('button',{class:'nut phu',type:'button',chu:'Thử gọi Cụ Rùa',onclick:()=>phat('goi-cu')});
  const gy=h('section',{id:'goi-y',hidden:true,'aria-label':'Bia ở gần'},h('div',{class:'ten','aria-live':'polite'},gyTen,gyPhu),h('div',{class:'hang'},nutXoa,nutDoc,nutGoi));
  let dangGiu=false,phimGiu=null,khoaGy='';
  function xuong(){if(dangGiu||gy.hidden||dangMo())return;dangGiu=true;nutXoa.classList.add('giu');phat('xoa-xuong')}
  function len(){if(!dangGiu)return;dangGiu=false;nutXoa.classList.remove('giu');phat('xoa-len')}
  nutXoa.addEventListener('pointerdown',e=>{if(e.button)return;try{nutXoa.setPointerCapture(e.pointerId)}catch{}xuong()});
  for(const s of['pointerup','pointercancel','lostpointercapture'])nutXoa.addEventListener(s,len);
  nutXoa.addEventListener('contextmenu',e=>e.preventDefault());
  const laPhimXoa=e=>e.key===' '||e.key==='Enter';
  // Đang đi bằng phím (tiêu điểm ở cảnh) cũng giữ Space/Enter để xoa được.
  document.addEventListener('keydown',e=>{
    if(phimGiu===e.key&&e.repeat){e.preventDefault();return} // phím còn đè thì không gõ lọt vào ô ước vừa mở
    if(!laPhimXoa(e)||e.repeat||gy.hidden||dangMo()||e.ctrlKey||e.metaKey||e.altKey)return;
    const t=e.target;if(t!==nutXoa&&t!==document.body&&t.tagName!=='CANVAS')return;
    e.preventDefault();phimGiu=e.key;xuong();
  });
  document.addEventListener('keyup',e=>{if(e.key===phimGiu){phimGiu=null;if(e.target===nutXoa)e.preventDefault();len()}});
  addEventListener('blur',()=>{phimGiu=null;len()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)len()});

  /* ---------- Vòng tiến độ, lời chúc, chuyện, thông báo ---------- */
  const tt={cx:60,cy:60,r:52};
  const vong=svg('0 0 120 120',[['circle',{...tt,stroke:'#fff6e3aa'}],['circle',{...tt,stroke:'#ffb52e','stroke-linecap':'round','stroke-dasharray':CHU_VI,'stroke-dashoffset':CHU_VI,transform:'rotate(-90 60 60)'}]]);
  vong.id='vong';const vongDay=vong.lastChild;
  const khungChuc=h('div',{id:'chuc','aria-live':'polite'});
  const chTen=h('h2'),chNoi=h('p');let henChuyen=0;
  const dongChuyen=()=>{the.hidden=true;clearTimeout(henChuyen)};
  const the=h('section',{id:'chuyen',class:'the',hidden:true,role:'status'},h('button',{class:'dong',type:'button','aria-label':'Đóng chuyện',onclick:dongChuyen},HINH.dong()),chTen,chNoi);
  const mau=h('div',{id:'bao',role:'status'});let henBao=0;

  /* ---------- Cụ Rùa ---------- */
  const cuChu=h('p',{id:'cu-chu'}),cuTiep=h('button',{class:'nut',type:'button',chu:'Tiếp'});
  const oUoc=h('textarea',{rows:2,maxlength:UOC_DAI,placeholder:'Con ước…',id:'o-uoc','aria-describedby':'uoc-rieng',oninput:()=>demUoc()});
  const dem=h('span',{'aria-hidden':'true'}),demUoc=()=>dem.textContent=oUoc.value.length+'/'+UOC_DAI;
  const nutSau=h('button',{class:'nut phu',type:'button',chu:'Để lần sau'});
  const mauUoc=h('form',{},h('label',{for:'o-uoc',class:'an',chu:'Điều ước của bạn'}),oUoc,h('div',{class:'ghi'},h('small',{id:'uoc-rieng',chu:'Điều ước chỉ lưu trên máy của bạn.'}),dem),h('div',{class:'hang phai'},nutSau,h('button',{class:'nut chinh',type:'submit',chu:'Gửi điều ước'})));
  const cuHang=h('div',{class:'hang phai'},cuTiep);
  const cu=h('section',{id:'cu',class:'the',hidden:true,role:'dialog','aria-labelledby':'cu-ten','aria-describedby':'cu-chu',tabindex:-1},h('h2',{id:'cu-ten',chu:'Cụ Rùa'}),cuChu,cuHang,mauUoc);
  let xongCu=null,truocCu=null;
  // kq: giá trị trả cho lời hứa đang chờ. Bảng này không phủ cảnh nên vẫn kéo camera được.
  function moCu(chu,laUoc){
    xongCu?.();len();dongChuyen();dongBang();
    if(!truocCu)truocCu=document.activeElement;
    cuChu.textContent=chu;mauUoc.hidden=!laUoc;cuHang.hidden=laUoc;cu.hidden=false;nutSo.disabled=true;
    (laUoc?oUoc:cuTiep).focus({preventScroll:true});
  }
  function dongCu(){
    xongCu=null;cu.hidden=true;nutSo.disabled=false;const t=truocCu;truocCu=null;
    // Chờ một nhịp: nếu Cụ nói tiếp ngay thì giữ nguyên, không giật tiêu điểm.
    queueMicrotask(()=>setTimeout(()=>{if(cu.hidden&&!bang.open&&t?.isConnected&&document.activeElement===document.body)t.focus?.({preventScroll:true})}));
  }
  cu.addEventListener('keydown',e=>{
    if(e.key!=='Tab')return;
    const ds=[...cu.querySelectorAll('button,textarea')].filter(x=>x.offsetParent),i=ds.indexOf(document.activeElement);
    if(e.shiftKey?i<=0:i===ds.length-1){e.preventDefault();ds[e.shiftKey?ds.length-1:0].focus()}
  });
  document.addEventListener('keydown',e=>{
    if(cu.hidden)return;
    if(e.key==='Escape'&&!e.isComposing){e.preventDefault();(mauUoc.hidden?cuTiep:nutSau).click()}
    else if(e.key==='Tab'&&!cu.contains(e.target)){e.preventDefault();(mauUoc.hidden?cuTiep:oUoc).focus()}
  });
  oUoc.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();mauUoc.requestSubmit()}});

  /* ---------- Bảng lớn: mở đầu, đọc bia, sổ ---------- */
  const bang=h('dialog',{id:'bang'});let batBuoc=false;
  bang.addEventListener('cancel',e=>{if(batBuoc&&e.target===bang)e.preventDefault()});
  bang.addEventListener('close',()=>{if(batBuoc&&bang.isConnected&&!bang.open)bang.showModal()});
  bang.addEventListener('pointerdown',e=>{if(e.target===bang&&!batBuoc){const r=bang.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){e.preventDefault();dongBang()}}});
  function moBang(lop,con){
    len();dongChuyen();bang.className=lop;bang.setAttribute('aria-labelledby','bang-ten');bang.replaceChildren(...con);
    if(!bang.open)bang.showModal();
  }
  function dongBang(){if(bang.open&&!batBuoc)bang.close()}
  const nutDong=()=>h('button',{class:'dong',type:'button','aria-label':'Đóng',onclick:dongBang},HINH.dong());
  const dangMo=()=>bang.open||!cu.hidden||!!(hopLoi&&!hopLoi.hidden);

  // Thẻ tab theo mẫu ARIA: mũi tên trái phải để đổi.
  function taoTab(ds,chon,nhan){
    const ma='tab'+(++soMa),thanh=h('div',{class:'tab',role:'tablist','aria-label':nhan}),than=h('div',{class:'than'});
    const o=ds.map((d,i)=>{
      const n=h('button',{type:'button',role:'tab',id:`${ma}-${i}`,'aria-controls':`${ma}-p${i}`,chu:d.ten,onclick:()=>mo(i)});
      const p=h('div',{role:'tabpanel',id:`${ma}-p${i}`,'aria-labelledby':`${ma}-${i}`,tabindex:0},d.noi);thanh.append(n);than.append(p);return{n,p};
    });
    function mo(i,neo=true){
      const cuon=thanh.closest('.cuon'),tren=cuon&&neo&&cuon.scrollTop>thanh.offsetTop?thanh.offsetTop:null;
      o.forEach((x,k)=>{x.n.setAttribute('aria-selected',k===i);x.n.tabIndex=k===i?0:-1;x.p.hidden=k!==i});
      if(tren!=null)cuon.scrollTop=tren;
    }
    thanh.addEventListener('keydown',e=>{
      const i=o.findIndex(x=>x.n===document.activeElement),n=o.length,k={ArrowRight:(i+1)%n,ArrowLeft:(i-1+n)%n,Home:0,End:n-1}[e.key];
      if(i<0||k==null)return;e.preventDefault();mo(k);o[k].n.focus();
    });
    mo(Math.max(0,chon),false);return[thanh,than];
  }

  /* --- Mở đầu --- */
  let taiXong=false,khiTaiXong=null;
  function moDau(cu0){
    const nho=cu0??kho.get('nguoi',{})??{},ten0=nho.ten==='bạn'?'':cat(nho.ten,TEN_DAI),kieu0=nho.kieu==='nu'?'nu':'nam';
    return new Promise(xong=>{
      const oTen=h('input',{id:'o-ten',type:'text',maxlength:TEN_DAI,autocomplete:'off',spellcheck:'false',placeholder:'bạn',enterkeyhint:'done','aria-describedby':'ten-rieng'});oTen.value=ten0;
      const chon=(k,chu)=>{const i=h('input',{type:'radio',name:'kieu',value:k});i.checked=k===kieu0;return h('label',{class:'kieu'},i,HINH[k](),h('span',{chu}))};
      const vao=h('button',{class:'nut chinh to',type:'submit'}),tinh=h('p',{class:'tinh',role:'status'});
      const hen=setTimeout(()=>{if(!taiXong)tinh.textContent='Mạng hơi chậm. Bạn chờ thêm chút, hoặc tải lại trang.'},25000);
      khiTaiXong=()=>{vao.disabled=!taiXong;vao.textContent=taiXong?'Vào vườn bia':'Đang dựng vườn bia…';tinh.textContent=taiXong?'Vườn bia đã sẵn sàng.':'Đang tải cảnh 3D, chờ một chút nhé.'};khiTaiXong();
      const form=h('form',{},
        h('div',{class:'o'},h('label',{for:'o-ten',chu:'Tên của bạn'}),oTen,h('small',{id:'ten-rieng',chu:'Để trống cũng được. Tên chỉ lưu trên máy này.'})),
        h('fieldset',{},h('legend',{chu:'Chọn nhân vật'}),chon('nam','Nam'),chon('nu','Nữ')),vao,tinh);
      form.addEventListener('submit',e=>{
        e.preventDefault();if(!taiXong)return;
        const ten=cat(oTen.value,TEN_DAI),kieu=form.elements.kieu.value==='nu'?'nu':'nam';
        clearTimeout(hen);khiTaiXong=null;kho.set('nguoi',{ten,kieu});batBuoc=false;dongBang();dau.hidden=false;
        document.querySelector('canvas')?.focus?.({preventScroll:true});
        xong({ten:ten||'bạn',kieu});
      });
      moBang('mo-dau',[h('div',{class:'cuon'},
        h('div',{class:'gioi'},h('h1',{id:'bang-ten',chu:'Vườn bia Văn Miếu'}),h('p',{chu:'Dạo quanh 82 tấm bia tiến sĩ ở Quốc Tử Giám, đọc chuyện người xưa, xoa đầu rùa lấy may và thắp một nén hương.'})),form,
        h('small',{class:'ban-quyen'},'Mặt bằng: ',h('a',{href:'https://www.openstreetmap.org/copyright',target:'_blank',rel:'noopener noreferrer',chu:'© OpenStreetMap contributors'})))]);
      batBuoc=true;
      // Không tự bật bàn phím ảo trên điện thoại.
      if(matchMedia('(pointer:fine)').matches)oTen.focus();else{const d=bang.querySelector('h1');d.tabIndex=-1;d.focus()}
    });
  }

  /* --- Đọc bia --- */
  const NHAP='Bản dịch nháp, chưa có người hiệu đính';
  function doanChu(ds,khoa){
    const khung=h('div',{class:'bai '+khoa,lang:khoa==='han'?'zh-Hant':'vi'});let nhom=null,truoc=null;
    for(const d of ds){
      if(!coChu(d?.[khoa]))continue;
      const nhap=khoa!=='han'&&d.trang_thai==='nhap_ai';
      if(!nhom||nhap!==truoc){nhom=h('div',nhap?{class:'nhap'}:{},nhap?h('p',{class:'nhan',chu:khoa==='am'?NHAP.replace('dịch','phiên âm'):NHAP}):null);khung.append(nhom);truoc=nhap}
      nhom.append(h('p',{chu:d[khoa]}));
    }
    return khung;
  }
  const GIAP={1:'Đệ nhất giáp',2:'Đệ nhị giáp',3:'Đệ tam giáp'};
  function nguoiDo(ds){
    const khung=h('div',{class:'nguoi'});
    if(ds.some(n=>!coChu(n.viet)))khung.append(h('p',{class:'nhan',chu:'Người chưa tra được tên Việt thì tạm ghi bằng chữ Hán.'}));
    let hang={},ul=null;
    for(const n of ds){
      if(n.hang!==hang||!ul){hang=n.hang;if(GIAP[hang])khung.append(h('h3',{chu:GIAP[hang]}));ul=h('ul');khung.append(ul)}
      ul.append(h('li',{},coChu(n.viet)?h('span',{chu:n.viet}):null,coChu(n.han)?h('span',{lang:'zh-Hant',class:'han'+(coChu(n.viet)?' nho':''),chu:n.han}):null));
    }
    return khung;
  }
  const danhNguon=(ds,ten='Nguồn')=>{const s=(Array.isArray(ds)?ds:[ds]).filter(coChu);return s.length?h('div',{class:'nguon'},h('strong',{chu:ten}),h('ul',{},...s.map(x=>h('li',{},dongNguon(x))))):null};
  // tuSo={toi(chay),ve()}: mở từ sổ thì có thêm nút tới chỗ bia và về sổ
  function moBia(t,bai,tuSo){
    t??={};const b=bai??{},doan=b.doan??[],nguoi=(b.nguoi_do??[]).filter(n=>coChu(n?.viet)||coChu(n?.han)),chuyen=(b.chuyen??[]).filter(c=>coChu(c?.noi_dung));
    const tt=(ten,v)=>v==null||v===''?null:h('div',{},h('dt',{chu:ten}),h('dd',{chu:v}));
    const k=t.tam_khoi??{};
    const dauBang=h('div',{class:'dau-bang'},
      h('h2',{id:'bang-ten',chu:['Khoa thi',t.can_chi,t.nam_thi??t.ma].filter(x=>x!=null&&x!=='').join(' ')}),
      coChu(b.tieu_de_han)?h('p',{lang:'zh-Hant',class:'tieu-han',chu:b.tieu_de_han}):null,
      h('dl',{},tt('Niên hiệu',t.nien_hieu),tt('Triều đại',t.trieu_dai),tt('Dựng bia',t.nam_dung!=null?'năm '+t.nam_dung:null),tt('Số người đỗ',t.so_do),
        tt('Trạng nguyên',k.trang_nguyen),tt('Bảng nhãn',k.bang_nhan),tt('Thám hoa',k.tham_hoa),tt('Người nổi bật',(t.noi_bat??[]).filter(coChu).join(', '))));
    const tabs=[];
    for(const[ma,ten]of[['han','Chữ Hán'],['am','Âm Hán Việt'],['nghia','Tiếng Việt']])if(doan.some(d=>coChu(d?.[ma])))tabs.push({ma,ten,noi:doanChu(doan,ma)});
    if(nguoi.length)tabs.push({ma:'nguoi',ten:'Người đỗ',noi:nguoiDo(nguoi)});
    if(chuyen.length)tabs.push({ma:'chuyen',ten:'Chuyện',noi:h('div',{class:'cac-chuyen'},...chuyen.map(c=>h('article',{},coChu(c.tieu_de)?h('h3',{chu:c.tieu_de}):null,h('p',{chu:c.noi_dung}),danhNguon(c.nguon??[]))))});
    const uuTien=['nghia','chuyen','nguoi','am','han'].map(m=>tabs.findIndex(x=>x.ma===m)).find(i=>i>=0);
    const hangSo=tuSo?h('div',{class:'hang tu-so'},h('button',{class:'nut chinh',type:'button',chu:'Đến ngay',onclick:()=>{dongBang();tuSo.toi(false)}}),h('button',{class:'nut',type:'button',chu:'Chỉ đường',onclick:()=>{dongBang();tuSo.toi(true)}}),h('button',{class:'nut',type:'button',chu:'Về sổ',onclick:()=>tuSo.ve()})):null;
    const cuon=h('div',{class:'cuon'},dauBang,hangSo,
      ...(doan.some(d=>coChu(d?.han)||coChu(d?.nghia))?[]:[h('p',{class:'trong',chu:'Nội dung bài ký của tấm bia này chưa được đưa lên.'})]),
      ...(tabs.length?taoTab(tabs,uuTien??0,'Nội dung bia'):[]),
      coChu(b.ghi_chu)?h('div',{class:'ghi-chu'},h('strong',{chu:'Ghi chú'}),h('p',{chu:b.ghi_chu})):null,danhNguon(b.nguon??[]));
    moBang('bia',[nutDong(),cuon]);cuon.scrollTop=0;
    (bang.querySelector('[role=tab][aria-selected=true]')??bang.querySelector('.dong')).focus({preventScroll:true});
  }

  /* --- Sổ thăm bia --- */
  let nhoSo=null; // chỗ đang xem dở trong sổ, để quay lại đúng chỗ
  function moSo({ds=[],daTham=new Set(),uoc=[],huong=0,quayLai=false}={},khiChon=()=>{}){
    const nho=quayLai?nhoSo:null;nhoSo=null;
    const tham=daTham instanceof Set?daTham:new Set(daTham);
    const sap=[...ds].sort((a,b)=>a.nam_thi-b.nam_thi),soTham=sap.filter(t=>tham.has(t.ma)).length;
    const o=sap.map(t=>{
      const roi=tham.has(t.ma),k=t.tam_khoi??{};
      const n=h('button',{type:'button',class:'o-bia'+(roi?' roi':''),onclick:()=>{nhoSo={tim:tim.value,loc,cuon:cuon.scrollTop,ma:t.ma};khiChon(t.ma)}},h('b',{chu:t.nam_thi}),h('span',{chu:t.can_chi??''}),roi?HINH.tich():null,h('span',{class:'an',chu:roi?', đã thăm':', chưa thăm'}));
      return{li:h('li',{},n),roi,tim:khongDau([t.nam_thi,t.can_chi,t.nien_hieu,k.trang_nguyen,k.bang_nhan,k.tham_hoa,...(t.noi_bat??[])].filter(Boolean).join(' | '))};
    });
    let loc=nho?.loc??'het';
    const tim=h('input',{type:'search',id:'o-tim',placeholder:'Năm thi hoặc tên người',autocomplete:'off','aria-label':'Tìm theo năm thi hoặc tên người',oninput:()=>lam()});
    const kq=h('p',{class:'kq',role:'status'}),luoi=h('ul',{class:'luoi'},...o.map(x=>x.li));
    const nutLoc=[['het','Tất cả'],['roi','Đã thăm'],['chua','Chưa thăm']].map(([m,chu])=>h('button',{type:'button',chu,'data-loc':m,onclick:()=>{loc=m;lam()}}));
    function lam(){
      const q=khongDau(tim.value).trim().replace(/\s+/g,' ');let n=0;
      for(const x of o){const co=(loc==='het'||(loc==='roi')===x.roi)&&x.tim.includes(q);x.li.hidden=!co;n+=co}
      nutLoc.forEach(b=>b.setAttribute('aria-pressed',b.dataset.loc===loc));
      kq.textContent=n?`${n} tấm bia`:q?'Không thấy bia nào. Sổ tìm được theo năm thi, can chi và tên vài người tiêu biểu.':loc==='roi'?'Bạn chưa thăm bia nào. Lại gần một tấm bia để bắt đầu nhé.':'Bạn đã thăm hết các bia rồi.';
    }
    if(nho)tim.value=nho.tim;lam();
    const dsUoc=uoc.map(u=>typeof u==='string'?{chu:u}:{chu:u?.chu??u?.t,luc:u?.luc}).filter(u=>coChu(u.chu)).sort((a,b)=>String(b.luc??'').localeCompare(String(a.luc??''))); // mới nhất lên đầu
    const ngay=l=>{const d=new Date(l);return l&&!isNaN(d)?d.toLocaleDateString('vi-VN'):null};
    const phanUoc=h('div',{class:'cac-uoc'},dsUoc.length?h('ul',{},...dsUoc.map(u=>h('li',{},h('p',{chu:u.chu}),ngay(u.luc)?h('small',{chu:ngay(u.luc)}):null))):h('p',{class:'trong',chu:'Chưa có điều ước nào. Xoa đầu rùa, biết đâu gặp được Cụ Rùa.'}),h('small',{chu:'Điều ước chỉ lưu trên máy của bạn.'}));
    const cuon=h('div',{class:'cuon'},h('div',{class:'dau-bang'},h('h2',{id:'bang-ten',chu:'Sổ thăm bia'}),h('p',{chu:`Bạn đã thăm ${soTham}/${sap.length} bia${huong?`, thắp ${huong} nén hương`:''}.`})),
      ...taoTab([{ten:'Các tấm bia',noi:h('div',{},h('div',{class:'loc'},tim,h('div',{class:'hang',role:'group','aria-label':'Lọc bia'},...nutLoc)),kq,luoi)},{ten:`Điều ước (${dsUoc.length})`,noi:phanUoc}],0,'Sổ thăm bia'));
    moBang('so',[nutDong(),cuon]);cuon.scrollTop=nho?.cuon??0;
    (nho&&o[sap.findIndex(t=>t.ma===nho.ma)]?.li.firstChild||bang.querySelector('[role=tab][aria-selected=true]')).focus({preventScroll:true});
  }

  /* --- Cài đặt --- */
  // gocNhin: {ds:[{ma,ten}],nay}. Đổi là thấy ngay phía sau bảng.
  function moCaiDat({gocNhin}){
    const gat=(chu,co,khi)=>{let b=!!co;const n=h('button',{class:'gat',type:'button',role:'switch','aria-checked':String(b),onclick:()=>{b=!b;n.setAttribute('aria-checked',b);khi(b)}},h('span',{chu}),h('i',{'aria-hidden':'true'}));return n};
    const goc=gocNhin.ds.map(g=>h('button',{class:'nut',type:'button',chu:g.ten,'aria-pressed':String(g.ma===gocNhin.nay),onclick:()=>{goc.forEach((b,i)=>b.setAttribute('aria-pressed',gocNhin.ds[i].ma===g.ma));phat('goc:'+g.ma)}}));
    const di=(chu,ten,hinh)=>h('button',{class:'nut dong-nut',type:'button',onclick:()=>{dongBang();phat(ten)}},hinh,h('span',{chu}));
    moBang('cai-dat',[nutDong(),h('div',{class:'cuon'},h('h2',{id:'bang-ten',chu:'Cài đặt'}),
      h('div',{class:'muc',role:'group','aria-label':'Góc nhìn'},h('h3',{chu:'Góc nhìn'}),h('div',{class:'kieu-dung'},...goc)),
      gat('Âm thanh',coTieng,b=>{datTieng(b);phat('tieng')}),
      di('Chụp ảnh kỷ niệm','chup',HINH.chup()),di('Cách điều khiển','huong-dan',HINH.hoi()))]);
    goc[Math.max(0,gocNhin.ds.findIndex(g=>g.ma===gocNhin.nay))].focus({preventScroll:true})}

  /* --- Ảnh kỷ niệm: chup(kieu) trả về File. Xong khi đóng bảng. --- */
  async function moAnh(chup){
    let tep=null,url='',lan=0;const img=h('img',{alt:'Ảnh kỷ niệm của bạn ở Văn Miếu – Quốc Tử Giám'}),tin=h('small',{role:'status'});
    const luu=h('button',{class:'nut chinh',type:'button',chu:'Lưu ảnh',onclick:()=>{const a=h('a',{href:url,download:tep.name});bang.append(a);a.click();a.remove();tin.textContent='Đã gửi ảnh tới mục tải xuống. Trên điện thoại, bạn cũng có thể giữ vào ảnh để lưu.'}});
    const chiaSe=h('button',{class:'nut',type:'button',hidden:true,chu:'Chia sẻ',onclick:()=>navigator.share({files:[tep]}).catch(e=>{if(e.name!=='AbortError')tin.textContent='Máy này không chia sẻ được ảnh. Bạn bấm Lưu ảnh nhé.'})});
    const kieu=[['dung','Đứng'],['chap','Chắp tay']].map(([k,chu])=>h('button',{class:'nut',type:'button',chu,'data-k':k,onclick:()=>lam(k)}));
    async function lam(k){const n=++lan;kieu.forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));luu.disabled=chiaSe.disabled=true;
      try{const t=await chup(k);if(n!==lan)return;const cu0=url;tep=t;url=URL.createObjectURL(t);img.src=url;if(cu0)URL.revokeObjectURL(cu0);luu.disabled=chiaSe.disabled=false;chiaSe.hidden=!navigator.canShare?.({files:[t]})}catch(e){console.error(e);if(n===lan)tin.textContent='Chưa chụp được ảnh. Bạn đóng bảng rồi thử lại nhé.'}}
    await lam('dung');if(!tep)throw Error('không có ảnh');
    moBang('anh',[nutDong(),h('div',{class:'cuon'},h('div',{class:'anh-trong'},img,h('div',{class:'anh-ben'},h('h2',{id:'bang-ten',chu:'Ảnh kỷ niệm'}),h('div',{class:'kieu-dung',role:'group','aria-label':'Dáng đứng'},...kieu),luu,chiaSe,h('small',{chu:'Ảnh chỉ nằm trên máy của bạn.'}),tin)))]);luu.focus({preventScroll:true});
    await new Promise(r=>bang.addEventListener('close',r,{once:true}));lan++;URL.revokeObjectURL(url)}

  goc.append(khungChuc,vong,dau,the,gy,cu,mau,bang);
  // Gõ chữ trong bảng thì nhân vật không chạy theo. Không chặn keyup để phím đang đè vẫn được nhả.
  for(const e0 of[bang,mauUoc])e0.addEventListener('keydown',e=>{if(!['Escape','Tab'].includes(e.key)&&!(e.repeat&&e.key===phimGiu))e.stopPropagation()});
  // Đẩy thẻ Cụ Rùa lên trên bàn phím ảo.
  const vv=window.visualViewport,doBanPhim=()=>goc.style.setProperty('--ban-phim',Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop))+'px');
  if(vv){vv.addEventListener('resize',doBanPhim);vv.addEventListener('scroll',doBanPhim)}

  return{
    moDau,
    datTaiXong(){taiXong=true;khiTaiXong?.()},
    datKhu(ten){if(tenKhu.textContent!==(ten??''))tenKhu.textContent=ten??''},
    datSo(x,tong){const s=`Đã thăm ${x}/${tong} bia`;if(soBia.textContent!==s)soBia.textContent=s},
    goiY(g){
      const k=g?JSON.stringify([g.tieu_de,g.phu,!!g.coBai]):'';if(k===khoaGy)return;khoaGy=k;
      if(!g){len();gy.hidden=true;return}
      gyTen.textContent=g.tieu_de??'';gyPhu.textContent=g.phu??'';gyPhu.hidden=!coChu(g.phu);nutDoc.textContent=g.coBai?'Đọc bia':'Xem thông tin';gy.hidden=false;
    },
    datVong(day,px,py){
      const d=Math.max(0,Math.min(1,day||0));vong.style.opacity=d>.02?1:0;if(d<=.02)return;
      vong.style.transform=`translate(${px}px,${py}px)`;vongDay.style.strokeDashoffset=CHU_VI*(1-d);
    },
    loiChuc(chu){
      const e=h('div',{class:'loi'+(NHE?' nhe':''),chu}),dung=[...khungChuc.children].map(x=>+x.dataset.y),y=[42,28,56].find(v=>!dung.includes(v))??42;
      e.dataset.y=y;e.style.top=y+'%';khungChuc.append(e);setTimeout(()=>e.remove(),4700);
    },
    chuyen(c){
      if(!c||dangMo())return;
      chTen.textContent=c.tieu_de??'';chNoi.textContent=c.noi_dung??'';the.hidden=false;clearTimeout(henChuyen);henChuyen=setTimeout(dongChuyen,Math.max(11000,(c.noi_dung??'').length*75));
    },
    hoiUoc(){
      return new Promise(xong=>{
        moCu('Con hãy ước một điều.',true);oUoc.value='';demUoc();
        const tra=t=>{if(xongCu!==bo)return;oUoc.blur();dongCu();xong(t)},bo=()=>tra('');xongCu=bo;
        mauUoc.onsubmit=e=>{e.preventDefault();tra(cat(oUoc.value,UOC_DAI))};nutSau.onclick=bo;
      });
    },
    cuNoi(chu){
      return new Promise(xong=>{
        moCu(chu,false);
        const tra=()=>{if(xongCu!==tra)return;clearTimeout(hen);cuTiep.blur();dongCu();xong()};xongCu=tra;
        const hen=setTimeout(tra,Math.max(3600,String(chu).length*80));cuTiep.onclick=tra;
      });
    },
    moBia,moSo,moAnh,moCaiDat,
    bao(chu){(bang.open?bang:goc).append(mau);mau.textContent=chu;mau.classList.add('hien');clearTimeout(henBao);henBao=setTimeout(()=>mau.classList.remove('hien'),Math.max(3500,String(chu).length*70))},
    datToi(co){document.body.classList.toggle('toi',!!co)},
    loi(chu){
      if(!hopLoi){hopLoi=h('div',{id:'loi',role:'alert'},h('div',{},h('h1',{chu:'Chưa mở được vườn bia'}),h('p'),h('button',{class:'nut chinh',type:'button',chu:'Tải lại trang',onclick:()=>location.reload()})));document.body.append(hopLoi)}
      batBuoc=false;dongBang();len();hopLoi.querySelector('p').textContent=chu;hopLoi.hidden=false;hopLoi.querySelector('button').focus();
    },
    datTieng, // thêm ngoài hợp đồng: chỉ cần khi bật/tắt tiếng bằng cách khác ngoài nút
    get dangMo(){return dangMo()}
  };
}
