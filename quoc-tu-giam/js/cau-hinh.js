// Hằng số chung. Người ráp giữ file này.
export const TI_LE_RUA=.34;      // đơn vị bản 02 -> mét
export const TAN_DA=1/TI_LE_RUA; // giữ vết loang trên rùa to như bản 02
export const CAO_NGUOI=1.6;
export const GAN_XOA=2.6;        // cách đầu rùa bao nhiêu mét thì xoa được
export const GAN_KY=7;           // cách bao nhiêu mét thì thay bản kỹ
export const TI_LE_CU=.1, CHAC_CHAN=12;
export const NHE=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const MAU={
  // đá rêu, đã chốt
  mai:'#98a282',da:'#b3b595',reu:'#64855a',vet_o:'#5d5847',dia_y:'#ded8ba',bia:'#d9cdb2',vuot:'#e6dcbc',
  // công trình
  ngoi:'#c9623f',ngoi_dam:'#9c4630',go:'#7d4a2b',go_sang:'#a86b3e',son:'#b5392c',vang:'#f0bf4a',tuong:'#f2e3c6',gach:'#e39a72',gach_mach:'#b9694a',da_xanh:'#a9aa98',
  // cảnh
  troi:'#f9e3b8',troi_toi:'#3a2350',co:'#a9c56b',la:['#7fae55','#93bd60','#6b9f58'],nuoc:'#7fc4b0',vien:'#4a2c1d',
  // giao diện
  chu:'#4a2c1d',nen:'#fff6e3',nhan:'#a8322a'};
export const kho={get(k,d){try{return JSON.parse(localStorage.getItem('qtg03.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('qtg03.'+k,JSON.stringify(v))}catch{}}};
