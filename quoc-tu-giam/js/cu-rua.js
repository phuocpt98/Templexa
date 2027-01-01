// Cụ Rùa: linh hồn vàng, đứng hai chân, lưng còng, mày râu bạc, khăn vấn, gậy trúc treo đèn.
import * as T from 'three';
import {NHE} from './cau-hinh.js';
import {toon} from './do-hoa.js';
import {kh,ongN,gop,hinhMai,hinhCo,dungDau,timMat,tren,mem,coDen} from './rua-bia.js';
import {tia} from './hieu-ung.js';
const CAO_CU=2.2, PI=Math.PI;
/** -> {nhom, dangHien, hien(v3), tan(), capNhat(dt,t,camera), huy()}. dangHien còn true tới khi tan hẳn. */
export function taoCuRua(){const nhom=new T.Group(),goc=new T.Group();nhom.visible=false;
  const t=(c,e,k=.28)=>toon(c,{emissive:e,emissiveIntensity:k,transparent:true}),phang=(c,o={})=>new T.MeshBasicMaterial({color:c,transparent:true,...o}),dom=(c,o)=>new T.SpriteMaterial({map:tia,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false});
  const M={da:t('#f6c945','#c97a00'),bung:t('#fbe9a6','#c98a10'),mai:t('#e39a24','#a85c00'),mep:t('#ffe08a','#d09010'),rau:t('#fffdf2','#d8c8a0',.35),khan:t('#a5382c','#701c10'),vang:t('#ffd75a','#d08a00',.5),truc:t('#c98a3e','#7a4408'),long:t('#ffb24a','#ff8a10',1),
    nhan:phang('#b06a14'),muc:phang('#33231a'),trang:phang('#fffdf4'),vien:phang('#8a4a10',{side:T.BackSide}),hong:phang('#f0784a',{depthWrite:false}),sangDen:dom('#ffa640',1)},MO={hong:.5,sangDen:.75};
  // đèn vàng rọi riêng Cụ (bản 02 là đèn điểm trong cảnh)
  const uDen={uDenCho:{value:new T.Vector3()},uDenMau:{value:new T.Color('#ffc247')},uDenLuc:{value:0},uDenTiLe:{value:1}};for(const k in M)if(M[k].isMeshToonMaterial)coDen(M[k],uDen,'cu');
  const dong=(ten,cha,x,y,z)=>{const g=new T.Group();g.name=ten;g.userData.dong=true;g.position.set(x,y,z);cha.add(g);return g};
  const th=new T.Group(),cong=.2;goc.add(th);
  const than=kh(new T.SphereGeometry(1,32,22),M.da,th);than.scale.set(.82,1,.66);than.position.y=1.38;than.rotation.x=cong;
  const gb=new T.SphereGeometry(1,28,48),p=gb.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=1+.045*Math.pow(Math.abs(Math.sin(y*7.5)),.35)-.045;p.setXYZ(i,p.getX(i)*k,y,p.getZ(i)*(k+(k-1)*1.5))}gb.computeVertexNormals();
  const bung=kh(gb,M.bung,th);bung.scale.set(.66,.88,.42);bung.position.set(0,1.34,.33);bung.rotation.x=cong;
  const mai=kh(hinhMai(32,64),M.mai,th);mai.rotation.x=-PI/2+cong+.06;mai.scale.set(.53,.62,.53);mai.position.set(0,1.45,-.28);
  const vanh=kh(new T.TorusGeometry(1,.06,8,52),M.mep,th,false);vanh.scale.set(1.13,1.22,1);vanh.position.set(0,1.45,-.3);vanh.rotation.x=cong+.06;
  for(const s of[-1,1]){const c=new T.Group();c.position.set(s*.4,.62,.04);th.add(c);kh(new T.CapsuleGeometry(.27,.3,6,18),M.da,c).position.y=-.14;const b=kh(new T.SphereGeometry(1,22,14),M.da,c);b.scale.set(.34,.17,.48);b.position.set(s*.05,-.47,.17);for(let i=-1;i<2;i++)kh(new T.SphereGeometry(.07,10,8),M.bung,c,false).position.set(s*.05+i*.18,-.49,.61-Math.abs(i)*.06)}
  // tay phải chống gậy, tay trái xòe ban phúc
  ongN([[-.62,1.86,.1],[-1,1.62,.3],[-1.08,1.5,.62]],.17,M.da,th,{h:12,vien:true});kh(new T.SphereGeometry(.2,18,14),M.da,th).position.set(-1.08,1.5,.66);
  const tt=dong('tay',th,.64,1.86,.1);ongN([[0,0,0],[.36,-.2,.2],[.55,.08,.5]],.165,M.da,tt,{h:12,vien:true});const ban=kh(new T.SphereGeometry(1,18,14),M.da,tt);ban.scale.set(.2,.24,.11);ban.position.set(.57,.24,.56);ban.rotation.set(-.5,.1,-.25);
  for(let i=-1;i<2;i++){const n=kh(new T.CapsuleGeometry(.05,.13,4,10),M.da,tt);n.position.set(.62+i*.12,.47-Math.abs(i)*.04,.5);n.rotation.set(-.4,0,-.25-i*.3)}
  const gay=new T.Group();gay.position.set(-1.1,0,.72);th.add(gay);kh(new T.CylinderGeometry(.05,.06,3.3,10),M.truc,gay).position.y=1.65;for(let i=0;i<7;i++){const n=kh(new T.TorusGeometry(.058,.022,6,14),M.vang,gay,false);n.rotation.x=PI/2;n.position.y=.3+i*.47}
  ongN([[0,3.28,0],[-.05,3.5,0],[-.3,3.56,.02],[-.46,3.42,.04]],.035,M.truc,gay);
  const ld=dong('den',gay,-.46,3.4,.04),lg=kh(new T.SphereGeometry(.21,18,14),M.long,ld);lg.scale.y=1.12;lg.position.y=-.34;for(const y of[-.12,-.57])kh(new T.CylinderGeometry(.1,.1,.06,14),M.khan,ld,false).position.y=y;ongN([[0,0,0],[0,-.06,0],[0,-.1,0]],.012,M.truc,ld,{n:3,h:5});ongN([[0,-.6,0],[.02,-.72,0],[0,-.85,0]],.02,M.khan,ld,{n:6,h:5});
  const sd=new T.Sprite(M.sangDen);sd.scale.set(1.7,1.7,1);sd.position.y=-.34;ld.add(sd);
  const co=kh(hinhCo(.37,.08,.018,26,.85,24,24),M.da,th);co.position.set(0,2.02,.04);co.rotation.x=.62;
  const dau=dungDau(M,th,{dau:[36,24]},false);dau.position.set(0,2.86,.72);dau.scale.set(.9,1.02,.72);
  for(const s of[-1,1]){ongN([tren(s*.3,.9,1.02),tren(s*.62,.94,1.06),tren(s*.98,.78,1.1),tren(s*1.24,.4,1.17),tren(s*1.32,-.08,1.2)],.085,M.rau,dau,{thon:true,n:22,h:8});
    ongN([[s*.06,-.05,1.13],[s*.24,-.02,1.14],[s*.42,-.16,1.02],[s*.5,-.46,.96],[s*.46,-.82,1]],.075,M.rau,dau,{thon:true,n:22,h:8});
    for(const k of[0,1])ongN([-.26,-.12,.02,.16,.28].map((d,i)=>tren(s*(.78+d),.2-k*.1-.07*Math.cos((i-2)*.75),1.003)),.009,M.nhan,dau,{n:10,h:4});for(const k of[-1,0,1])ongN([tren(s*1.16,.4+k*.05,1.003),tren(s*1.3,.4+k*.15,1.003)],.009,M.nhan,dau,{n:4,h:4})}
  const rau=dong('rau',dau,0,-.22,.78);for(const[x,l,r]of[[0,1.5,.17],[-.14,1.2,.13],[.14,1.2,.13],[-.25,.85,.1],[.25,.85,.1]])ongN([[x*.7,.04,0],[x,-l*.3,.16],[x*.95,-l*.65,.14],[x*.35,-l,.2]],r,M.rau,rau,{thon:true,n:24,h:9});
  for(let i=0;i<3;i++){const k=kh(new T.TorusGeometry(.5-i*.02,.085,10,36),M.khan,dau,i<1);k.rotation.x=PI/2+.22;k.scale.set(1.16-i*.12,1.2-i*.12,1.15);k.position.set(0,.47+i*.13,-.16-i*.04)}
  const ng=kh(new T.SphereGeometry(.07,12,10),M.vang,dau,false);ng.scale.z=.5;ng.position.set(0,.37,.52);
  // gộp, hạ gót chạm đất, chỉnh đúng chiều cao tới đỉnh khăn
  const cu=gop(goc,M.vien),hop=new T.Box3(),hopM=new T.Box3();cu.updateMatrixWorld(true);cu.traverse(o=>{if(o.isMesh&&o.material!==M.truc&&o.material!==M.vien){o.geometry.computeBoundingBox();hop.union(hopM.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld))}});
  const tiLe=CAO_CU/(hop.max.y-hop.min.y);cu.position.y=-hop.min.y;uDen.uDenTiLe.value=tiLe;nhom.add(cu);
  const q={dau:cu.getObjectByName('dau'),rau:cu.getObjectByName('rau'),tay:cu.getObjectByName('tay'),den:cu.getObjectByName('den')},mat=timMat(q.dau);mat(.72);
  const quang=new T.Sprite(dom('#ff9d1e',.5));quang.material.depthTest=false;quang.renderOrder=-1; // không bị mặt đất cắt ngang
  quang.scale.set(8.5,8.5,1);quang.position.set(0,1.9,-1.6);nhom.add(quang);
  const may=[];for(let i=0;i<9;i++){const s=new T.Sprite(new T.SpriteMaterial({map:tia,color:'#fff0c4',transparent:true,opacity:.4,depthWrite:false}));s.scale.set(1.9,.7,1);nhom.add(s);may.push(s)}
  let tt_='nghi',dem=0,tanTu=1,moHien=0;const cho=new T.Vector3();
  return{nhom,get dangHien(){return tt_!=='nghi'},
    hien(v){cho.copy(v);tt_='hien';dem=0;nhom.visible=true;nhom.scale.setScalar(.001)},
    tan(){if(tt_==='hien'){tt_='tan';dem=0;tanTu=moHien}},
    capNhat(dt,tg,camera){if(tt_==='nghi')return;dem+=dt;let s,y=0,xoay,o;
      if(tt_==='hien'){const a=mem(dem/(NHE?.6:3.8));s=.2+.8*a;y=NHE?0:Math.sin(PI*a)*.45;xoay=NHE?0:(1-a)*PI*-4;o=Math.min(1,dem*(NHE?2:.9))}
      else{const a=mem(dem/(NHE?.6:2));s=NHE?1:1-a*.8;y=NHE?0:a*.5;xoay=NHE?0:a*4;o=(1-a)*tanTu;if(a>=1){tt_='nghi';nhom.visible=false;return}}
      moHien=o;const song=NHE?0:1;nhom.position.set(cho.x,cho.y+y,cho.z);nhom.scale.setScalar(s*tiLe);const mat_=camera?Math.atan2(camera.position.x-cho.x,camera.position.z-cho.z):0;nhom.rotation.y=xoay+mat_;uDen.uDenCho.value.set(1.6,2.1,2.3).multiplyScalar(tiLe).applyAxisAngle(nhom.up,mat_).add(nhom.position);uDen.uDenLuc.value=9.5*o;
      for(const k in M)M[k].opacity=o*(MO[k]??1);quang.material.opacity=o*(.34+.06*Math.sin(tg*2)*song);
      q.dau.rotation.set(-.02+Math.sin(tg*1.2)*.05*song,Math.sin(tg*.7)*.08*song,Math.sin(tg*.9)*.04*song);q.rau.rotation.set(Math.sin(tg*1.7)*.06*song,0,Math.sin(tg*1.3)*.07*song);q.tay.rotation.z=Math.sin(tg*1.8)*.09*song;q.den.rotation.z=Math.sin(tg*1.5)*.16*song;mat((tg%3.7)>3.5?.1:.72);
      may.forEach((m,i)=>{const a=i/9*PI*2+tg*.35*song;m.position.set(Math.cos(a)*.95,.34+Math.sin(tg*1.3+i)*.05*song,Math.sin(a)*.75);m.material.opacity=o*.36})},
    huy(){nhom.removeFromParent();cu.traverse(o=>{if(o.isMesh)o.geometry.dispose()});for(const k in M)M[k].dispose();quang.material.dispose();for(const m of may)m.material.dispose()}}}
