// Đọc dữ liệu JSON và tải, gỡ từng khu theo chỗ người chơi đứng.
const GOC=new URL('../du-lieu/',import.meta.url);
const dem=new Map(), cho=ms=>new Promise(r=>setTimeout(r,ms));

async function lay(duong){
  for(let lan=0;;lan++){
    let r,loi;
    try{
      r=await fetch(new URL(duong,GOC),{signal:AbortSignal.timeout(15000)});
      if(r.ok)return await r.json();
      loi=new Error(`${duong}: HTTP ${r.status}`);
    }catch(e){loi=e}
    // thiếu file thì thử lại cũng vô ích
    if(lan===2||r?.status===404)throw loi;
    await cho(300*3**lan);
  }
}
// Nhớ cả lời hứa đang chờ nên nơi khác hỏi cùng file không tải thêm; hỏng thì quên để lần sau tải lại.
function doc(duong){
  let p=dem.get(duong);
  if(!p){p=lay(duong);dem.set(duong,p);p.catch(()=>dem.delete(duong))}
  return p;
}
const ten=ma=>encodeURIComponent(ma);
export const docDanhMuc=()=>doc('danh-muc.json');
export const docTomTat=()=>doc('bia/tom-tat.json');
export const docBia=ma=>doc(`bia/${ten(ma)}.json`);
export const docKhu=ma=>doc(`khu/${ten(ma)}.json`);
export const docLoiChuc=()=>doc('loi-chuc.json');
export const docLoiDay=()=>doc('loi-day.json');
export const docDieuHuong=()=>doc('dieu-huong.json');

// Khoảng cách từ điểm tới hình chữ nhật, 0 nếu đứng bên trong.
const cach=({x:[x0,x1],z:[z0,z1]},x,z)=>Math.hypot(Math.max(x0-x,0,x-x1),Math.max(z0-z,0,z-z1));
const dienTich=({x:[x0,x1],z:[z0,z1]})=>(x1-x0)*(z1-z0);

/* Gọi capNhat(x,z) mỗi khung hình cũng được.
   khiTai(ma,khuJson) chỉ được gọi khi người chơi vẫn còn gần; khiGo(ma) chỉ được gọi cho khu đã khiTai xong.
   khuHienTai là nguyên mục khu trong dieu-huong.json ({ma,ten,...}), null trước lần capNhat đầu tiên. */
export function taoBoTai({dieuHuong,khiTai,khiGo}){
  const ds=dieuHuong.khu, tt=new Map(); // ma -> {xong, xa, loi, den}
  let hienTai=null;

  async function tai(ma,s){
    try{
      const khu=await docKhu(ma);
      if(s.xa){tt.delete(ma);return}
      try{await khiTai(ma,khu)}catch(e){console.error(`Dựng khu ${ma} lỗi:`,e);throw e}
    }catch{
      // mạng hỏng: 2 s, 4 s, ... tối đa 30 s sau mới thử lại
      s.dang=false;s.loi++;s.den=performance.now()+Math.min(30000,1000*2**s.loi);
      return;
    }
    if(s.xa){tt.delete(ma);khiGo(ma)}else{s.dang=false;s.xong=true}
  }

  function capNhat(x,z){
    let gan=null,dGan=Infinity;
    for(const k of ds){
      const d=cach(k.pham_vi,x,z), s=tt.get(k.ma);
      if(d<dGan||(d===dGan&&dienTich(k.pham_vi)<dienTich(gan.pham_vi))){gan=k;dGan=d}
      if(d<=k.tai_khi_cach){
        if(!s){const m={dang:true,xong:false,xa:false,loi:0,den:0};tt.set(k.ma,m);tai(k.ma,m)}
        else if(s.dang)s.xa=false;
        else if(!s.xong&&performance.now()>=s.den){s.dang=true;s.xa=false;tai(k.ma,s)}
      }else if(d>k.go_khi_cach&&s){
        if(s.dang)s.xa=true;
        else{tt.delete(k.ma);if(s.xong)khiGo(k.ma)}
      }
    }
    hienTai=gan;
  }
  return{capNhat,get khuHienTai(){return hienTai}};
}

export function boiChuc(loiChuc,soNho=10){
  const ds=[...new Set(Array.isArray(loiChuc)?loiChuc:loiChuc.chuc)], nho=Math.min(soNho,ds.length-1);
  let gan=[];
  return()=>{
    const con=ds.filter(c=>!gan.includes(c)), c=con[Math.random()*con.length|0];
    gan=nho>0?[...gan,c].slice(-nho):[];
    return c;
  };
}
