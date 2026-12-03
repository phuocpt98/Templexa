/*
 * Mẫu cưới "Pháo hoa đêm hội" (phao-hoa) — user đặt hàng 2026-10-06.
 *
 * Trời đêm bên sông, pháo hoa bung từng đợt rồi rơi thành mưa kim tuyến:
 *   - mỗi quả đi đủ ba nhịp: VỆT BAY LÊN → BUNG ra thành chùm tia → tia rơi xuống và tàn dần;
 *   - ba dáng nổ khác nhau (chùm tròn · vòng nhẫn · liễu rủ) cho đỡ lặp;
 *   - sau mỗi quả còn lại MƯA KIM TUYẾN lấp lánh rơi chậm;
 *   - chân trời là dải phố thấp, mặt sông hắt lại màu pháo hoa thành những vệt rung rinh.
 *
 * Chuyển cảnh: một LOẠT pháo nổ dồn, cả màn sáng bừng lên một nhịp.
 *
 * ⚠️ Mọi quả pháo tính THẲNG từ `t` bằng hàm băm theo chỉ số quả (không nhớ trạng thái giữa các
 *    khung) — nhờ vậy video xuất ra trùng khít màn chiếu, tua đi tua lại vẫn y nguyên.
 * ⚠️ Giữa khung để TRỐNG cho chữ: pháo nổ ở nửa trên và hai bên, mưa kim tuyến né dải giữa.
 *    Bật `quiet` (slide ảnh) thì né rộng hơn.
 * ⚠️ Tia pháo vẽ theo chế độ CỘNG SÁNG (`lighter`): phải `save/restore` quanh nó, để sót là mọi
 *    thứ vẽ sau đều sáng rực lên.
 * ⚠️ Nền TỐI: chữ kem, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.2;
  var LOAT = 2.8;        // nhịp sáng chung lúc chuyển cảnh kéo dài 2,8 giây
  var DOI_LOAT = 4.2;    // mỗi quả của LOẠT DỒN sống 4,2 giây rồi tàn hẳn
  var VONG = 8.5;        // mỗi quả pháo nổ lại sau 8,5 giây
  var SO_PHAO = 8;
  var BAY = 0.17;        // phần đầu vòng đời là vệt bay lên

  // Bảng màu pháo hoa: hồng phấn, vàng kim, lam ngọc, tím lavender, trắng bạc
  var MAU = ['255, 150, 180', '255, 210, 120', '130, 225, 235', '190, 160, 255', '245, 245, 255'];

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  /** Dải phố thấp ở chân trời, vài ô cửa sáng đèn. */
  function buildCity(w, h, rand) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var x = -w * 0.03;
    while (x < w * 1.03) {
      var rong = w * (0.04 + rand() * 0.07);
      var cao = h * (0.35 + rand() * 0.6);
      var dinh = h - cao;
      g.fillStyle = '#060912';
      g.fillRect(x, dinh, rong, cao);
      // mái nghiêng cho ra dáng phố, đừng để trơ một dãy hộp chữ nhật
      if (rand() > 0.45) {
        g.beginPath();
        g.moveTo(x - rong * 0.08, dinh);
        g.lineTo(x + rong * 0.5, dinh - h * (0.06 + rand() * 0.08));
        g.lineTo(x + rong * 1.08, dinh);
        g.closePath();
        g.fill();
      }
      var so = Math.floor(rand() * 4);
      for (var i = 0; i < so; i++) {
        g.fillStyle = 'rgba(255, 196, 120, ' + (0.3 + rand() * 0.5) + ')';
        g.fillRect(x + rong * (0.18 + rand() * 0.6), dinh + cao * (0.14 + rand() * 0.6),
          Math.max(1, w * 0.0035), Math.max(1, h * 0.03));
      }
      x += rong * (1 + rand() * 0.2);
    }
    // quầng đèn ấm hắt lên từ chân phố
    var am = g.createLinearGradient(0, h * 0.45, 0, h);
    am.addColorStop(0, 'rgba(255, 170, 90, 0)');
    am.addColorStop(1, 'rgba(255, 170, 90, .22)');
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = am;
    g.fillRect(0, h * 0.45, w, h * 0.55);
    return c;
  }

  E.define('phao-hoa', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.chanTroi = s.portrait ? 0.8 : 0.78;
      s.city = buildCity(Math.round(w), Math.round(h * 0.14), rand);

      // sao thưa trên nền trời
      var sao = [];
      for (i = 0; i < Math.round((s.portrait ? 60 : 90) * (0.5 + s.density * 0.5)); i++) {
        sao.push({ x: rand(), y: rand() * s.chanTroi * 0.9, r: 0.3 + rand() * 0.8, mo: 0.2 + rand() * 0.5 });
      }
      s.sao = sao;

      /* Mỗi quả pháo: chỗ nổ, cỡ, màu, dáng — chốt sẵn theo chỉ số nên mọi khung hình tính ra
         cùng một kết quả. Chỗ nổ bám nửa TRÊN và hai BÊN, chừa dải giữa cho chữ. */
      var ds = [];
      for (i = 0; i < SO_PHAO; i++) {
        var ben = i % 2 === 0 ? -1 : 1;
        var xa = 0.1 + rand() * 0.26;                 // cách mép bao nhiêu
        ds.push({
          x: ben < 0 ? xa : 1 - xa,
          y: 0.12 + rand() * 0.3,
          r: (s.portrait ? 0.2 : 0.17) * (0.72 + rand() * 0.6),
          mau: Math.floor(rand() * MAU.length),
          dang: i % 3,                                 // 0 chùm tròn · 1 vòng nhẫn · 2 liễu rủ
          tia: 42 + Math.floor(rand() * 26),
          lech: rand() * VONG,
          g: rand() * TAU
        });
      }
      s.phao = ds;

      // mưa kim tuyến rơi chậm sau mỗi đợt
      var kt = [];
      for (i = 0; i < Math.round((s.portrait ? 34 : 54) * s.density); i++) {
        kt.push({ x: rand(), pha: rand(), sp: 0.5 + rand() * 0.8, mau: Math.floor(rand() * MAU.length), lac: 0.4 + rand() });
      }
      s.kim = kt;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var k;
      var ct = h * s.chanTroi;

      var loat = 0;
      var moc = -1;              // mốc chuyển cảnh GẦN NHẤT đã qua — loạt dồn tính tuổi từ đây
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / LOAT;
        if (q >= 0 && q < 1) loat = Math.max(loat, 1 - q);
        if (ev.drops[i] <= t && ev.drops[i] > moc) moc = ev.drops[i];
      }
      var tuoi = moc < 0 ? -1 : t - moc;

      // ── trời đêm ──
      var troi = ctx.createLinearGradient(0, 0, 0, h);
      troi.addColorStop(0, '#05081a');
      troi.addColorStop(0.55, '#0a1026');
      troi.addColorStop(s.chanTroi, '#141b38');
      troi.addColorStop(1, '#070b1a');
      ctx.fillStyle = troi;
      ctx.fillRect(0, 0, w, h);

      // sao
      ctx.save();
      for (i = 0; i < s.sao.length; i++) {
        var st = s.sao[i];
        ctx.globalAlpha = st.mo * (0.6 + 0.4 * Math.sin(t * 0.9 + i));
        ctx.fillStyle = '#e8eeff';
        ctx.beginPath();
        ctx.arc(st.x * w, st.y * h, st.r * (w / 1280) * 1.6, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── dải phố ──
      ctx.drawImage(s.city, 0, ct - s.city.height, w, s.city.height);
      var nuoc = ctx.createLinearGradient(0, ct, 0, h);
      nuoc.addColorStop(0, 'rgba(8, 12, 26, .72)');
      nuoc.addColorStop(1, 'rgba(3, 5, 12, .96)');
      ctx.fillStyle = nuoc;
      ctx.fillRect(0, ct, w, h - ct);

      /* ── PHÁO HOA ──
         Mỗi quả chạy một vòng đời 0..1: bay lên → bung → rơi và TÀN DẦN.
         `kn` 0..1 là nhịp bung-và-tàn. Trả về phần độ sáng quả ấy góp cho cả màn. */
      function veQua(px, py, rTi, rgb, dang, tia, goc, kn, hat) {
        if (kn < 0 || kn >= 1) return 0;
        var ban = easeOut4(Math.min(1, kn * 1.7));          // bán kính giãn ra rồi chậm lại
        var roi = kn * kn * h * (dang === 2 ? 0.5 : 0.3);   // trọng lực kéo xuống
        /* Tàn dần: mờ theo luỹ thừa (đạo hàm về 0 ở cuối nên tắt êm, không "cụp"), và 28%
           cuối vòng đời thì tia ngắn lại thành tàn lửa li ti. */
        var mo = Math.pow(1 - kn, 2);
        var tan = E.clamp01((1 - kn) / 0.28);
        var R = Math.min(w, h) * rTi;
        var kk;
        ctx.lineWidth = Math.max(1.2, u * (dang === 2 ? 0.26 : 0.22));
        // quầng sáng của cả quả pháo hắt ra bầu trời — thiếu nó là pháo trông lờ mờ như vẽ chì
        if (mo > 0.02) {
          var toa = ctx.createRadialGradient(px, py, 0, px, py, R * 2.2);
          toa.addColorStop(0, 'rgba(' + rgb + ', ' + (0.3 * mo) + ')');
          toa.addColorStop(0.4, 'rgba(' + rgb + ', ' + (0.1 * mo) + ')');
          toa.addColorStop(1, 'rgba(' + rgb + ', 0)');
          ctx.fillStyle = toa;
          ctx.beginPath();
          ctx.arc(px, py, R * 2.2, 0, TAU);
          ctx.fill();
        }
        for (kk = 0; kk < tia; kk++) {
          var a = (kk / tia) * TAU + goc;
          // vòng nhẫn: mọi tia cùng bán kính; chùm tròn và liễu rủ thì so le
          var sole = dang === 1 ? 1 : 0.55 + E.hash2(hat * 31 + kk, 7) * 0.72;
          var rr = R * ban * sole;
          var x1 = px + Math.cos(a) * rr;
          var y1 = py + Math.sin(a) * rr * (dang === 2 ? 0.78 : 1) + roi * sole;
          var vet = u * (0.25 + (1 - kn) * 3.2) * sole * (0.35 + tan * 0.65);
          var x0 = px + Math.cos(a) * (rr - vet);
          var y0 = py + Math.sin(a) * (rr - vet) * (dang === 2 ? 0.78 : 1) + roi * sole * 0.86;
          ctx.strokeStyle = 'rgba(' + rgb + ', ' + E.clamp01(mo * (0.78 + 0.5 * sole) * (0.3 + tan * 0.7)) + ')';
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        // lõi sáng ngay lúc vừa bung
        if (kn < 0.3) {
          var loi = ctx.createRadialGradient(px, py, 0, px, py, R * 0.55);
          loi.addColorStop(0, 'rgba(255, 252, 240, ' + (1 - kn / 0.3) + ')');
          loi.addColorStop(1, 'rgba(' + rgb + ', 0)');
          ctx.fillStyle = loi;
          ctx.beginPath();
          ctx.arc(px, py, R * 0.55, 0, TAU);
          ctx.fill();
        }
        return mo * 0.5;
      }

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var sangTong = 0;
      for (i = 0; i < s.phao.length; i++) {
        var P = s.phao[i];
        var p = wrap((t - P.lech) / VONG, 1);
        /* ⚠️ KHÔNG được kéo ngược `p` để "dồn loạt". Trước đây viết `if (pd < p) p = pd` — quả
           đang nở bị giật về đầu vòng đời, tức là BIẾN MẤT TỨC THÌ chứ không tàn dần (user báo
           2026-10-06). Loạt dồn nay là một ĐÀN RIÊNG vẽ ở dưới, đàn nền cứ tàn tự nhiên. */
        var rgb = MAU[P.mau];
        var px = P.x * w;
        var py = P.y * h;

        // nhịp 1: vệt bay lên
        if (p < BAY) {
          var kb = p / BAY;
          var yb = h * 1.02 + (py - h * 1.02) * easeOut4(kb);
          var dai = u * (2.4 + (1 - kb) * 3.4);
          var gb = ctx.createLinearGradient(px, yb + dai, px, yb);
          gb.addColorStop(0, 'rgba(' + rgb + ', 0)');
          gb.addColorStop(1, 'rgba(255, 235, 190, ' + (0.85 * (1 - kb * 0.3)) + ')');
          ctx.strokeStyle = gb;
          ctx.lineWidth = Math.max(1, u * 0.22);
          ctx.beginPath();
          ctx.moveTo(px, yb + dai);
          ctx.lineTo(px, yb);
          ctx.stroke();
          continue;
        }

        sangTong += veQua(px, py, P.r, rgb, P.dang, P.tia, P.g, (p - BAY) / (1 - BAY), i);
      }
      ctx.restore();

      /* ── CHUYỂN CẢNH: một LOẠT riêng nổ dồn, nối nhau từ hai bên vào ──
         ⚠️ Đây là ĐÀN RIÊNG tính tuổi từ mốc chuyển cảnh. Đàn nền ở trên cứ chạy đều và tàn tự
         nhiên — không ai bị kéo ngược vòng đời, nên không có quả nào biến mất đột ngột. */
      if (tuoi >= 0 && tuoi < DOI_LOAT) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var soLoat = s.portrait ? 4 : 6;
        for (i = 0; i < soLoat; i++) {
          var tre = (i % 2 === 0 ? i : i - 1) * 0.22 + (i % 2) * 0.11;   // nối nhau từ hai bên vào
          var kl = (tuoi - tre) / (DOI_LOAT - tre);
          if (kl < 0 || kl > 1) continue;
          var ben = i % 2 === 0 ? -1 : 1;
          var xa = 0.12 + (i / soLoat) * 0.26;
          sangTong += veQua(
            (ben < 0 ? xa : 1 - xa) * w,
            (0.13 + E.hash2(i, 21) * 0.26) * h,
            (s.portrait ? 0.21 : 0.18) * (0.8 + E.hash2(i, 33) * 0.5),
            MAU[(i + 2) % MAU.length],
            i % 3, 46 + Math.floor(E.hash2(i, 45) * 24),
            E.hash2(i, 57) * TAU, kl, 100 + i);
        }
        ctx.restore();
      }

      // ── mưa kim tuyến rơi chậm ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.kim.length; i++) {
        var K = s.kim[i];
        var pk = wrap(K.pha + (t * K.sp) / 16, 1);
        var kx = K.x * w + Math.sin(t * K.lac + i) * u * 1.6;
        var ky = h * (pk * 1.04 - 0.04);
        var giua = kx > w * 0.18 && kx < w * 0.82 && ky > h * 0.3 && ky < h * 0.72;
        if (giua && s.quiet) continue;
        var nhap = 0.3 + 0.7 * Math.abs(Math.sin(t * 2.4 + i * 1.7));
        ctx.globalAlpha = E.clamp01(nhap * (giua ? 0.3 : 0.75) * (1 - pk * 0.5) + loat * 0.2);
        ctx.fillStyle = 'rgba(' + MAU[K.mau] + ', 1)';
        ctx.fillRect(kx, ky, Math.max(1, u * 0.12), u * (0.5 + nhap * 0.7));
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── mặt sông hắt lại màu pháo hoa ──
      var hat = ctx.createLinearGradient(0, ct, 0, h);
      // ⚠️ Chặn trần: lúc nổ dồn `sangTong` vọt lên, không chặn là mặt sông bạc trắng ra
      hat.addColorStop(0, 'rgba(255, 190, 150, ' + Math.min(0.14, 0.05 + sangTong * 0.03 + loat * 0.04) + ')');
      hat.addColorStop(1, 'rgba(255, 190, 150, 0)');
      ctx.fillStyle = hat;
      ctx.fillRect(0, ct, w, h - ct);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < (s.portrait ? 8 : 12); i++) {
        var vx = (i + 0.5) * (w / (s.portrait ? 8 : 12)) + Math.sin(t * 0.6 + i) * u * 0.8;
        var vh = (h - ct) * (0.4 + 0.4 * Math.sin(t * 0.5 + i));
        var gv = ctx.createLinearGradient(0, ct, 0, ct + vh);
        gv.addColorStop(0, 'rgba(255, 214, 170, ' + (0.16 + 0.1 * Math.sin(t * 1.1 + i * 1.3) + sangTong * 0.06) + ')');
        gv.addColorStop(1, 'rgba(255, 214, 170, 0)');
        ctx.fillStyle = gv;
        ctx.fillRect(vx - u * 0.5, ct, u * 1, vh);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── tối bốn mép cho chữ giữa màn nổi lên ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * 0.2, w / 2, h * 0.5, Math.max(w, h) * 0.76);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(3, 5, 14, .7)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
