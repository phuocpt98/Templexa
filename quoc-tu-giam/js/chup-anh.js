// Ảnh kỷ niệm: chụp cảnh 3D, ghép vào khung tấm bia có tên người chơi. Mọi việc làm trên máy, không gửi ảnh đi đâu.
const R=1080,C=1440,K={x:130,y:120,r:820,c:880}; // khung ảnh, và ô cảnh bên trong (đầu vòm tròn)
export const TI_LE_O=K.r/K.c,O=K;
const vom=(g,x,y,r,c,bo)=>{g.beginPath();g.moveTo(x,y+c);g.lineTo(x,y+bo);g.quadraticCurveTo(x,y,x+bo,y);g.lineTo(x+r-bo,y);g.quadraticCurveTo(x+r,y,x+r,y+bo);g.lineTo(x+r,y+c);g.closePath()};
const ngauDeu=(s=>()=>(s=(s*16807)%2147483647)/2147483647);

/** canh: canvas vừa vẽ xong; tt={ten,noi,so,tong,ngay} -> canvas ảnh hoàn chỉnh */
export function ghepAnh(canh,tt){
  const a=document.createElement('canvas');a.width=R;a.height=C;const g=a.getContext('2d'),chu=getComputedStyle(document.body).fontFamily,ng=ngauDeu(1442);
  g.fillStyle='#f6dfb4';g.fillRect(0,0,R,C);
  // thân bia đá rêu, loang lổ
  g.save();vom(g,56,44,R-112,C-100,300);g.fillStyle='#4a2c1d';g.lineWidth=12;g.strokeStyle='#4a2c1d';g.stroke();g.fillStyle='#d3c8a6';g.fill();g.clip();
  for(let i=0;i<70;i++){const x=ng()*R,y=ng()*C,r=30+ng()*90;g.globalAlpha=.1+ng()*.14;g.fillStyle=['#98a282','#64855a','#ded8ba','#8c8468'][i%4];g.beginPath();g.ellipse(x,y,r,r*(.5+ng()*.4),ng()*3,0,7);g.fill()}
  g.globalAlpha=1;g.restore();
  // ô cảnh
  g.save();vom(g,K.x,K.y,K.r,K.c,230);g.clip();g.drawImage(canh,K.x,K.y,K.r,K.c);g.restore();
  vom(g,K.x,K.y,K.r,K.c,230);g.lineWidth=10;g.strokeStyle='#4a2c1d';g.stroke();vom(g,K.x-20,K.y-20,K.r+40,K.c+40,246);g.lineWidth=4;g.strokeStyle='#857a58';g.stroke();
  // chữ
  g.textAlign='center';g.textBaseline='alphabetic';
  const viet=(s,y,co,mau,dam=500,rong=840)=>{do g.font=`${dam} ${co}px ${chu}`;while(g.measureText(s).width>rong&&--co>18);g.fillStyle=mau;g.fillText(s,R/2,y)};
  viet(tt.ten,1116,68,'#8f2a22',800);
  viet('đã dạo Văn Miếu – Quốc Tử Giám',1172,36,'#4a2c1d',600);
  viet(`${tt.noi} · thăm ${tt.so}/${tt.tong} bia · ${tt.ngay}`,1224,29,'#4a2c1d');
  g.strokeStyle='#857a58';g.lineWidth=3;g.beginPath();g.moveTo(R/2-90,1252);g.lineTo(R/2+90,1252);g.stroke();
  viet('Ảnh kỷ niệm trong khu di tích dựng 3D, không phải bia hay giấy chứng nhận.',1292,23,'#4a2c1d');
  viet('Mặt bằng © OpenStreetMap contributors',1324,21,'#5b4a30');
  return a}
export const thanhTep=anh=>new Promise((r,l)=>anh.toBlob(b=>b?r(new File([b],'van-mieu-ky-niem.jpg',{type:'image/jpeg'})):l(Error('không tạo được ảnh')),'image/jpeg',.9));
