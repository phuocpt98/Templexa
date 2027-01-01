// Thẻ gợi ý có một nút, hiện khi lại gần một vật. Phím cách hoặc Enter cũng bấm được.
export function taoGoiNut({id,nhan,khiBam,duocBam}){
  const tao=(t,lop)=>{const e=document.createElement(t);if(lop)e.className=lop;return e},the=tao('section','goi-nut'),ten=tao('div','ten'),h2=tao('h2'),p=tao('p'),hang=tao('div','hang'),nut=tao('button','nut chinh');
  the.id=id;the.hidden=true;the.setAttribute('aria-label',nhan);ten.setAttribute('aria-live','polite');nut.type='button';nut.addEventListener('click',()=>khiBam());ten.append(h2,p);hang.append(nut);the.append(ten,hang);(document.getElementById('gd')||document.body).append(the);
  addEventListener('keydown',e=>{if(the.hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey||(e.key!==' '&&e.key!=='Enter')||!duocBam())return;if(e.target!==document.body&&e.target.tagName!=='CANVAS')return;e.preventDefault();khiBam()});
  return{hien(chu){if(!chu){the.hidden=true;return}if(h2.textContent!==chu.ten)h2.textContent=chu.ten;if(p.textContent!==chu.phu)p.textContent=chu.phu;if(nut.textContent!==chu.nut)nut.textContent=chu.nut;the.hidden=false},huy(){the.remove()}}}
