// Âm thanh tạo hoàn toàn bằng WebAudio, không có file nhạc.
import {kho} from './cau-hinh.js';

export function taoAmThanh(){
  let ac=null,tong=null,nhieu=null,bat=kho.get('tieng',true)!==false,chan=1;

  // Chỉ gọi trong thao tác của người dùng (bấm, chạm, gõ phím).
  function mo(){
    if(!bat)return;
    if(!ac){
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      ac=new AC();tong=ac.createGain();tong.gain.value=.8;
      const nen=ac.createDynamicsCompressor();nen.threshold.value=-16;nen.ratio.value=5;
      tong.connect(nen).connect(ac.destination);
      nhieu=ac.createBuffer(1,ac.sampleRate*.25|0,ac.sampleRate);
      const d=nhieu.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    }
    if(ac.state!=='running')ac.resume().catch(()=>{});
  }
  const san=()=>bat&&ac&&ac.state==='running';

  // Một tiếng chuông: âm gốc và vài âm bồi, âm càng cao tắt càng nhanh.
  const BOI=[[1,1],[2.01,.45],[2.98,.22],[4.1,.1]],BOI_DONG=[[.5,.5],[1,1],[1.19,.34],[2,.4],[2.74,.2],[4.07,.08]];
  function not(f,dai=2.5,to=.12,tre=0,boi=BOI){
    if(!san())return;
    const s=ac.currentTime+tre;
    for(const[k,a]of boi){
      const o=ac.createOscillator(),g=ac.createGain(),het=s+dai/Math.sqrt(k);
      o.frequency.value=f*k;
      g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(to*a,s+.012);g.gain.exponentialRampToValueAtTime(.0001,het);
      o.connect(g).connect(tong);o.start(s);o.stop(het);
    }
  }
  function sot(tan,dai,to,q=.8){
    if(!san())return;
    const s=ac.currentTime,n=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();
    n.buffer=nhieu;l.type='bandpass';l.frequency.value=tan;l.Q.value=q;
    g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(to,s+.01);g.gain.exponentialRampToValueAtTime(.0001,s+dai);
    n.connect(l).connect(g).connect(tong);n.start(s,Math.random()*.05);n.stop(s+dai);
  }
  document.addEventListener('visibilitychange',()=>{if(!ac)return;document.hidden?ac.suspend().catch(()=>{}):bat&&ac.resume().catch(()=>{})});

  return{
    mo,
    bat(co){bat=!!co;kho.set('tieng',bat);if(bat)mo();if(tong)tong.gain.setTargetAtTime(bat?.8:0,ac.currentTime,.03)},
    get dangBat(){return bat},
    xoa(buoc){const i=Math.max(1,Math.min(6,Math.round(buoc)||1));not([262,294,330,392,440,523][i-1],1.2,.07);sot(900+i*120,.16,.03)},
    chuc(){not(196,4.5,.2);not(294,3.5,.1,.14);not(392,3,.08,.28)},
    hienLinh(){[131,196,262,392,523].forEach((f,i)=>not(f,5,.15,i*.28))},
    uoc(){[392,523,659,784].forEach((f,i)=>not(f,3,.1,i*.2))},
    buocChan(){chan=-chan;sot(chan>0?300:360,.09,.24*(.8+Math.random()*.4),1.1)},
    chuong(){not(147,6,.2,0,BOI_DONG)},
    chuongLon(){not(104,8,.26,0,BOI_DONG)},
    trong(){if(!san())return;const s=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(118,s);o.frequency.exponentialRampToValueAtTime(62,s+.16);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.6,s+.006);g.gain.exponentialRampToValueAtTime(.0001,s+1.5);o.connect(g).connect(tong);o.start(s);o.stop(s+1.5);sot(240,.14,.3,.7)},
    chup(){sot(2600,.05,.16,1.2);setTimeout(()=>sot(1700,.06,.12,1.2),90)}
  };
}
