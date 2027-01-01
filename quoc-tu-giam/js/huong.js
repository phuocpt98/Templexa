// Thắp hương ở lư trước Bái Đường: nén hương trên tay, nén cắm trong lư, tàn đỏ và khói. Kèm thẻ gợi ý riêng.
import * as T from 'three';
import {NHE,kho} from './cau-hinh.js';
import {toon,veCanvas} from './do-hoa.js';
import {tia} from './hieu-ung.js';
import {taoGoiNut} from './goi-nut.js';
const MIENG=1,DAI=.46,SO=NHE?6:16; // miệng lư cao 1 m
const homNay=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
/** lu={x,z}; khiBam() khi bấm nút hoặc phím cách. */
export function taoHuong({lu,khiBam,duocBam}){
  const nhom=new T.Group();nhom.name='huong';
  const khoiAnh=veCanvas(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#ffffffcc');r.addColorStop(.5,'#ffffff55');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,64,64)});
  const tru=new T.CylinderGeometry(.007,.007,1,6),mChan=toon('#c02f6a'),mThan=toon('#c98f3c'),mTan=new T.MeshBasicMaterial({color:'#ff6a2a'}),cau=new T.SphereGeometry(.011,8,6);
  const nen=new T.Group(),a=new T.Mesh(tru,mChan),b=new T.Mesh(tru,mThan),c=new T.Mesh(cau,mTan);a.scale.y=DAI*.3;a.position.y=DAI*.15;b.scale.set(1.25,DAI*.7,1.25);b.position.y=DAI*.65;c.position.y=DAI;
  const quang=new T.Sprite(new T.SpriteMaterial({map:tia,color:'#ff8a3a',transparent:true,blending:T.AdditiveBlending,depthWrite:false}));quang.scale.setScalar(.14);quang.position.y=DAI;nen.add(a,b,c,quang);nen.visible=false;nhom.add(nen);
  const khoi=Array.from({length:SO},(_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:khoiAnh,color:'#f4efe6',transparent:true,depthWrite:false,opacity:0}));nhom.add(s);return{s,t:i/SO}});
  const dich=new T.Vector3(lu.x,MIENG-.04,lu.z),tu=new T.Vector3(),qTu=new T.Quaternion(),q0=new T.Quaternion(),dau=new T.Vector3();
  let so=kho.get('huong',{ngay:'',lan:0,cau:0}),tt=so.ngay===homNay()?'lu':'chua',t1=0,xong=null; // chua | tay | bay | lu
  if(tt==='lu'){nen.visible=true;nen.position.copy(dich)}
  const the=taoGoiNut({id:'goi-huong',nhan:'Lư hương ở gần',khiBam,duocBam});
  return{nhom,get so(){return so},daThap(){return so.ngay===homNay()},
    gan(x,z){return Math.hypot(x-lu.x,z-lu.z)<3},
    hien(co){const r=co&&this.daThap();the.hien(co&&{ten:'Lư hương trước Bái Đường',phu:r?'Nén hương của bạn đang cháy':'Mỗi người chỉ thắp một nén',nut:r?'Đọc lại lời dạy':'Thắp một nén hương'})},
    /** tay: xương bàn tay để nén hương đi theo */
    cam(tay){tt='tay';this.tay=tay;nen.visible=true},
    camVaoLu(){return new Promise(r=>{tu.copy(nen.position);qTu.copy(nen.quaternion);t1=0;tt='bay';xong=r})},
    ghi(cau){so={ngay:homNay(),lan:(so.lan||0)+1,cau};kho.set('huong',so)},
    capNhat(dt,t,viTri){const xa=!viTri||Math.hypot(viTri.x-lu.x,viTri.z-lu.z)>45;nhom.visible=!xa;if(xa)return;
      if(tt==='tay'&&this.tay){this.tay.getWorldPosition(nen.position);nen.position.y-=.1;nen.rotation.set(0,0,0);const dx=lu.x-nen.position.x,dz=lu.z-nen.position.z,l=Math.hypot(dx,dz)||1;nen.rotation.set(dz/l*.35,0,-dx/l*.35)}
      else if(tt==='bay'){t1=Math.min(1,t1+dt/.9);const k=t1*t1*(3-2*t1);nen.position.lerpVectors(tu,dich,k);nen.position.y+=Math.sin(Math.PI*k)*.3;nen.quaternion.slerpQuaternions(qTu,q0,k);if(t1>=1){tt='lu';const f=xong;xong=null;f?.()}}
      const chay=nen.visible;if(chay){dau.set(0,DAI,0).applyQuaternion(nen.quaternion).add(nen.position);quang.material.opacity=.65+Math.sin(t*7)*.2}
      khoi.forEach((k,i)=>{k.t+=dt*.17;if(k.t>=1)k.t%=1;if(k.t<dt*.2||!k.g){k.g=chay&&i%3?dau.clone():new T.Vector3(lu.x+Math.sin(i*2.4)*.28,MIENG+.18,lu.z+Math.cos(i*3.1)*.16);k.m=chay&&i%3?1:.5}
        const q=k.t,cong=q*q;k.s.position.set(k.g.x+Math.sin(q*7+i*.5)*.1*q+.16*cong,k.g.y+q*1.5,k.g.z+Math.cos(q*5+i)*.06*q);k.s.scale.setScalar(.05+q*.34);k.s.material.opacity=.42*k.m*Math.min(1,q*9)*(1-q)**1.3})},
    huy(){nhom.removeFromParent();the.huy()}}}
