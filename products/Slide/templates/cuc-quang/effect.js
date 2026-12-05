/*
 * Mẫu cưới "Cực quang" (cuc-quang) — user đặt hàng 2026-10-06: muốn một mẫu cùng chất "màn đêm lung
 * linh" với "Màn sao rơi", nhưng phải có nét nhận dạng riêng (họ sao/đêm đã có 11 mẫu).
 *
 * Nét riêng là DẢI CỰC QUANG:
 *   - trời đêm xanh đen, sao li ti rải khắp, vài ngôi lấp lánh;
 *   - ba dải CỰC QUANG buông như tấm rèm: mép dưới sắc và sáng (xanh lục), càng lên càng tan ra,
 *     viền dưới điểm một vệt hồng — đúng cách cực quang thật xếp màu;
 *   - cả dải uốn lượn chậm, trong lòng dải là những TIA DỌC sáng tối so le (nét đặc trưng);
 *   - chân trời là dải đồi tuyết đen có hàng thông, bên dưới là MẶT BĂNG phản chiếu ngược dải sáng;
 *   - giữa khung để trống cho chữ: dải sáng bám nửa trên, phản chiếu bám đáy.
 *
 * Chuyển cảnh: cả dải BỪNG lên và cuộn mạnh một nhịp, kèm một vệt sao băng lướt chéo.
 *
 * ⚠️ Vẽ dải bằng cách lát các TIA DỌC dựng sẵn (sprite) rồi `drawImage`. ĐỪNG tạo gradient trong
 *    vòng lặp mỗi khung — mỗi dải vài trăm cột, tạo gradient từng cột là tụt hẳn khung hình.
 * ⚠️ Dải sáng vẽ theo chế độ CỘNG SÁNG (`lighter`): phải `save/restore` quanh nó, để sót là mọi
 *    thứ vẽ sau đều sáng rực lên.
 * ⚠️ Phản chiếu là chính mấy dải ấy lật ngược, nên phải CẮT (`clip`) vào vùng dưới chân trời —
 *    không cắt thì nó trùm cả lên bầu trời.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải giống màn chiếu.
 * ⚠️ Nền TỐI: chữ trắng kem, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.2;
  var BUNG = 2.8;        // một nhịp cực quang bừng lên kéo dài 2,8 giây
  var BANG = 1.6;        // vệt sao băng lướt hết màn trong 1,6 giây

  var TROI_TREN = '#05091a';
  var TROI_DUOI = '#0a1430';
  var BANG_MAT = '#101d3c';

  // Màu cực quang: lục ngả ngọc → lam → tím, viền dưới điểm hồng
  var MAU = ['90, 230, 170', '70, 190, 210', '150, 120, 230'];
  var HONG = '235, 140, 190';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  // ── Hình vẽ sẵn ───────────────────────────────────────────────────────────

  /**
   * Một TIA DỌC của rèm cực quang: mép dưới sáng và sắc, càng lên càng tan.
   * Dựng sẵn rồi `drawImage` nên vẽ hàng trăm tia vẫn nhẹ.
   */
  function buildRay(H, rgb) {
    var W = 24;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var doc = g.createLinearGradient(0, 0, 0, H);
    doc.addColorStop(0, 'rgba(' + rgb + ', 0)');
    doc.addColorStop(0.42, 'rgba(' + rgb + ', .18)');
    doc.addColorStop(0.82, 'rgba(' + rgb + ', .72)');
    doc.addColorStop(0.97, 'rgba(' + rgb + ', .95)');
    doc.addColorStop(1, 'rgba(' + rgb + ', 0)');
    g.fillStyle = doc;
    g.fillRect(0, 0, W, H);
    // tan dần sang hai mép ngang cho tia không có cạnh cứng
    var ngang = g.createLinearGradient(0, 0, W, 0);
    ngang.addColorStop(0, 'rgba(0, 0, 0, 1)');
    ngang.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
    ngang.addColorStop(1, 'rgba(0, 0, 0, 1)');
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = ngang;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Trời sao: chấm nhỏ rải sẵn thành một lớp tĩnh. */
  function buildStars(w, h, rand, n) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    for (var i = 0; i < n; i++) {
      var x = rand() * w;
      var y = rand() * h;
      var r = (0.4 + rand() * 1.1) * (w / 1280);
      var a = 0.25 + rand() * 0.6;
      g.fillStyle = 'rgba(226, 236, 255, ' + a + ')';
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    return c;
  }

  /**
   * Chân trời: dải đất đen có hàng thông lô nhô.
   * ⚠️ Đất lấp đầy TỪ SỐNG NÚI XUỐNG ĐÁY sprite, nên khi vẽ phải đặt ĐÁY sprite trùng đúng đường
   *    chân trời (`drawImage(hill, 0, ct - hh, w, hh)`). Đặt sai là hàng thông lơ lửng giữa khung —
   *    đã vấp ở lượt dựng đầu.
   */
  function buildHorizon(w, h, rand) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var i;
    var x;

    function songNui(px) {
      return h * (0.62 + Math.sin(px / w * 5.1) * 0.08 + Math.sin(px / w * 13.3) * 0.035);
    }

    // hàng thông đứng TRÊN sống núi — vẽ trước để đất đè lên gốc cây
    g.fillStyle = '#05080f';
    var soCay = Math.max(10, Math.round(w / 64));
    for (i = 0; i < soCay; i++) {
      var cx = (i + 0.5) * (w / soCay) + (rand() - 0.5) * (w / soCay) * 0.7;
      var cao = h * (0.26 + rand() * 0.3);
      var rong = cao * 0.4;
      var day = songNui(cx) + h * 0.02;
      for (var k = 0; k < 3; k++) {
        var ty = day - cao * (0.14 + k * 0.26);
        var tr = rong * (1 - k * 0.24);
        g.beginPath();
        g.moveTo(cx, ty - cao * 0.4);
        g.lineTo(cx + tr, ty);
        g.lineTo(cx - tr, ty);
        g.closePath();
        g.fill();
      }
    }

    g.fillStyle = '#060a16';
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(0, songNui(0));
    for (x = 0; x <= w; x += w / 48) g.lineTo(x, songNui(x));
    g.lineTo(w, h);
    g.closePath();
    g.fill();
    return c;
  }

  E.define('cuc-quang', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.chanTroi = s.portrait ? 0.72 : 0.7;           // chân trời nằm ở đâu (tỉ lệ chiều cao)
      s.stars = buildStars(Math.round(w), Math.round(h * s.chanTroi),
        rand, Math.round((s.portrait ? 260 : 420) * (0.5 + s.density * 0.5)));
      s.hillH = Math.round(h * 0.26);
      s.hill = buildHorizon(Math.round(w), s.hillH, rand);

      // tia của từng dải, dựng sẵn theo màu
      var cao = Math.round(h * 0.52);
      s.rays = [buildRay(cao, MAU[0]), buildRay(cao, MAU[1]), buildRay(cao, MAU[2]), buildRay(cao, HONG)];

      /* Ba dải rèm. `day` = mép DƯỚI của rèm (chỗ sáng nhất), rèm buông lên trên từ đó. */
      s.dai = [
        { day: 0.33, bien: 0.05, tan: 2.1, toc: 0.1, pha: 0.0, mau: 0, cao: 0.34, mo: 0.85 },
        { day: 0.27, bien: 0.07, tan: 1.5, toc: -0.07, pha: 2.2, mau: 1, cao: 0.28, mo: 0.6 },
        { day: 0.21, bien: 0.042, tan: 2.8, toc: 0.13, pha: 4.1, mau: 2, cao: 0.22, mo: 0.45 }
      ];

      // mấy ngôi sao lấp lánh riêng
      var nhay = [];
      for (i = 0; i < (s.portrait ? 14 : 20); i++) {
        nhay.push({ x: rand(), y: rand() * s.chanTroi * 0.92, pha: rand() * TAU, sp: 0.5 + rand() * 1.2 });
      }
      s.nhay = nhay;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var ct = h * s.chanTroi;

      var bung = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / BUNG;
        if (q >= 0 && q < 1) bung = Math.max(bung, 1 - q);
      }

      // ── trời đêm ──
      var troi = ctx.createLinearGradient(0, 0, 0, h);
      troi.addColorStop(0, TROI_TREN);
      troi.addColorStop(0.55, TROI_DUOI);
      troi.addColorStop(s.chanTroi, '#0c1838');
      troi.addColorStop(1, BANG_MAT);
      ctx.fillStyle = troi;
      ctx.fillRect(0, 0, w, h);

      // ── sao ──
      ctx.drawImage(s.stars, 0, 0, w, ct);
      ctx.save();
      for (i = 0; i < s.nhay.length; i++) {
        var nh = s.nhay[i];
        var sang = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * nh.sp + nh.pha), 3);
        var r = u * 0.16 * (0.6 + sang);
        ctx.globalAlpha = sang * 0.9;
        ctx.fillStyle = '#eaf2ff';
        ctx.beginPath();
        ctx.arc(nh.x * w, nh.y * h, r, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      /* ── dải cực quang ──
         Lát các tia dọc dựng sẵn theo một đường uốn lượn. Vẽ CỘNG SÁNG nên phải bọc save/restore. */
      function veDai(mo, lat) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (var b = 0; b < s.dai.length; b++) {
          var d = s.dai[b];
          var ray = s.rays[d.mau];
          var buoc = Math.max(6, w / (s.portrait ? 54 : 78));
          var rong = buoc * 2.4;
          var caoDai = h * d.cao * (1 + bung * 0.18);
          for (var x = -buoc; x <= w + buoc; x += buoc) {
            var k = x / w;
            // đường uốn: hai sóng chồng nhau cho khỏi đều đặn
            var y = h * d.day
              + Math.sin(k * d.tan * TAU + t * d.toc * TAU + d.pha) * h * d.bien
              + Math.sin(k * d.tan * 2.3 * TAU - t * d.toc * 1.7 * TAU + d.pha) * h * d.bien * 0.4;
            // tia sáng tối so le — nét đặc trưng của rèm cực quang
            var n = 0.45 + 0.55 * Math.sin(k * 41 + d.pha * 3 + t * 0.6)
              * Math.sin(k * 17 - t * 0.35 + d.pha);
            var a = d.mo * mo * (0.35 + n * 0.65) * (0.75 + bung * 0.5);
            if (a <= 0.01) continue;
            ctx.globalAlpha = E.clamp01(a);
            var ch = caoDai * (0.62 + n * 0.46);
            ctx.drawImage(ray, x - rong / 2, y - ch, rong, ch);
          }
          // viền hồng mỏng ở mép dưới dải đậm nhất
          if (b === 0) {
            var hongRay = s.rays[3];
            for (var x2 = -buoc; x2 <= w + buoc; x2 += buoc) {
              var k2 = x2 / w;
              var y2 = h * d.day
                + Math.sin(k2 * d.tan * TAU + t * d.toc * TAU + d.pha) * h * d.bien
                + Math.sin(k2 * d.tan * 2.3 * TAU - t * d.toc * 1.7 * TAU + d.pha) * h * d.bien * 0.4;
              var n2 = 0.45 + 0.55 * Math.sin(k2 * 41 + d.pha * 3 + t * 0.6) * Math.sin(k2 * 17 - t * 0.35 + d.pha);
              ctx.globalAlpha = E.clamp01(0.3 * mo * (0.3 + n2 * 0.7) * (0.7 + bung * 0.6));
              ctx.drawImage(hongRay, x2 - rong / 2, y2 - h * 0.05, rong, h * 0.06);
            }
          }
        }
        ctx.globalAlpha = 1;
        ctx.restore();
        void lat;
      }

      veDai(s.quiet ? 0.78 : 1, false);

      /* ── phản chiếu xuống mặt băng ──
         ⚠️ Phải CẮT vào vùng dưới chân trời, không thì ảnh lật trùm lên cả bầu trời. */
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, ct, w, h - ct);
      ctx.clip();
      /* ⚠️ Lật quanh đường chân trời với hệ số nén `nen`: translate(0, ct*(1+nen)) rồi scale(1,-nen).
         Viết `translate(0, ct*2)` là ảnh lật rơi xuống DƯỚI mép màn, không thấy gì mà cũng chẳng
         báo lỗi (đã vấp ở lượt dựng đầu). */
      var nen = 0.32;        // nén mạnh: phản chiếu bám sát bờ, đúng kiểu nhìn chếch mặt nước
      ctx.translate(0, ct * (1 + nen));
      ctx.scale(1, -nen);
      veDai(0.62, true);
      ctx.restore();

      // ── chân trời: ĐÁY sprite trùng đúng đường chân trời ──
      ctx.drawImage(s.hill, 0, ct - s.hillH, w, s.hillH);

      // ── ánh cực quang hắt trên mặt băng ──
      // ⚠️ Nhẹ tay: lớp này phủ lên chính chỗ có phản chiếu, đậm quá là xoá mất nó
      var hat = ctx.createLinearGradient(0, ct, 0, h);
      hat.addColorStop(0, 'rgba(90, 230, 170, ' + (0.08 + bung * 0.07) + ')');
      hat.addColorStop(0.45, 'rgba(70, 150, 200, .03)');
      hat.addColorStop(1, 'rgba(10, 20, 48, 0)');
      ctx.fillStyle = hat;
      ctx.fillRect(0, ct, w, h - ct);
      // mép nước: một vệt sáng mảnh ngay dưới chân trời cho đỡ cắt ngang gắt
      var mep = ctx.createLinearGradient(0, ct - h * 0.012, 0, ct + h * 0.03);
      mep.addColorStop(0, 'rgba(150, 230, 215, 0)');
      mep.addColorStop(0.5, 'rgba(170, 240, 225, .3)');
      mep.addColorStop(1, 'rgba(150, 230, 215, 0)');
      ctx.fillStyle = mep;
      ctx.fillRect(0, ct - h * 0.012, w, h * 0.042);
      // vệt sáng dọc trên mặt băng, rung rất nhẹ
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < (s.portrait ? 5 : 8); i++) {
        var vx = (i + 0.5) * (w / (s.portrait ? 5 : 8)) + Math.sin(t * 0.5 + i) * u * 1.2;
        ctx.globalAlpha = 0.05 + 0.04 * Math.sin(t * 0.8 + i * 1.3) + bung * 0.05;
        ctx.fillStyle = 'rgba(140, 230, 210, 1)';
        ctx.fillRect(vx - u * 0.5, ct, u * 1, (h - ct) * (0.5 + 0.3 * Math.sin(t * 0.4 + i)));
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── sao băng lướt chéo khi chuyển cảnh ──
      if (bung > 0.02) {
        var kb = (1 - bung) * (BUNG / BANG);
        if (kb < 1) {
          var p = easeOut4(kb);
          var x0 = w * 0.12 + p * w * 0.8;
          var y0 = h * 0.08 + p * h * 0.2;
          var dai = u * 9;
          var g2 = ctx.createLinearGradient(x0 - dai, y0 - dai * 0.26, x0, y0);
          g2.addColorStop(0, 'rgba(226, 240, 255, 0)');
          g2.addColorStop(1, 'rgba(226, 240, 255, .9)');
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = Math.sin(kb * Math.PI);
          ctx.strokeStyle = g2;
          ctx.lineWidth = Math.max(1, u * 0.2);
          ctx.beginPath();
          ctx.moveTo(x0 - dai, y0 - dai * 0.26);
          ctx.lineTo(x0, y0);
          ctx.stroke();
          ctx.restore();
          ctx.globalAlpha = 1;
        }
      }

      // ── tối bốn mép cho chữ giữa màn nổi lên ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * 0.22, w / 2, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(2, 5, 14, .66)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
