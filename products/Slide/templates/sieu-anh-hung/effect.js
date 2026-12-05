/*
 * Mẫu cưới "Siêu anh hùng" (sieu-anh-hung) — user đặt hàng 2026-10-07 ("phong cách Marvel").
 *
 * ⚠️ KHÔNG DÙNG NHÃN HIỆU. "Marvel" là nhãn hiệu của Disney/Marvel — không lấy tên, logo, nhân vật
 *    hay khung hiệu riêng của họ. Mẫu này dựng theo NGÔN NGỮ CHUNG CỦA TRUYỆN TRANH siêu anh hùng:
 *    chấm bi halftone, vệt tốc độ toả từ tâm, mảng nổ răng cưa, viền khung mực dày, tia chớp,
 *    bộ ba màu đỏ – vàng – xanh. Khách bán được mà không vướng bản quyền.
 *
 * Nét riêng: nền xanh mực in, vệt tốc độ toả tròn từ giữa khung, lớp CHẤM BI in lệch tông đỏ/vàng,
 * mảng nổ răng cưa vàng nằm sau chữ, viền khung truyện mực đen nét tay, hai tia chớp ở góc.
 * Chuyển cảnh: mảng nổ bung ra một nhịp + cả khung loé sáng + vệt tốc độ quay nhanh một quãng.
 *
 * ⚠️ Mảng nổ nằm SAU CHỮ nên phải nhạt. Đậm lên là chữ chìm nghỉm vào mớ răng cưa.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải khớp màn chiếu.
 * ⚠️ Nền TỐI: chữ trắng/vàng, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var NO = 2.4;            // một nhịp "nổ" khi chuyển cảnh: 2,4 giây

  var MUC = '#0e1738';
  var MUC_SAU = '#060a22';
  var DO = '#d8322e';
  var VANG = '#f5c518';

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /**
   * Lớp CHẤM BI kiểu in offset lệch bản: lưới chấm đều, chấm to dần ra rìa.
   * ⚠️ Dựng đúng bằng khung hình. Lát một ô vuông nhỏ là lộ đường ghép thành ô bàn cờ.
   */
  function buildDots(w, h, buoc, mau, lech) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var cx = w / 2;
    var cy = h / 2;
    var cheo = Math.sqrt(cx * cx + cy * cy);
    g.fillStyle = mau;
    for (var y = 0; y < h + buoc; y += buoc) {
      for (var x = 0; x < w + buoc; x += buoc) {
        // hàng lẻ dịch nửa bước -> lưới chấm so le như bản in thật
        var xx = x + (Math.round(y / buoc) % 2 ? buoc / 2 : 0) + lech;
        var d = Math.sqrt((xx - cx) * (xx - cx) + (y - cy) * (y - cy)) / cheo;
        var r = buoc * 0.1 + buoc * 0.3 * Math.pow(d, 1.4);
        g.globalAlpha = 0.1 + 0.42 * Math.pow(d, 1.2);
        g.beginPath();
        g.arc(xx, y, r, 0, TAU);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    return c;
  }

  /** Viền khung truyện: nét mực dày, mép hơi run như kẻ tay. */
  function buildPanel(w, h, rand) {
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var le = Math.min(w, h) * 0.035;
    var day = Math.min(w, h) * 0.016;
    var i;
    g.strokeStyle = '#05081c';
    g.lineJoin = 'round';
    g.lineWidth = day;
    g.beginPath();
    var goc = [[le, le], [w - le, le], [w - le, h - le], [le, h - le]];
    for (i = 0; i < 4; i++) {
      var a = goc[i];
      var b = goc[(i + 1) % 4];
      if (i === 0) g.moveTo(a[0], a[1]);
      for (var k = 1; k <= 8; k++) {
        var kk = k / 8;
        var jx = (rand() - 0.5) * day * 0.5;
        var jy = (rand() - 0.5) * day * 0.5;
        g.lineTo(a[0] + (b[0] - a[0]) * kk + jx, a[1] + (b[1] - a[1]) * kk + jy);
      }
    }
    g.closePath();
    g.stroke();
    // nét mảnh bên trong cho khung dày dặn kiểu truyện in
    g.lineWidth = day * 0.28;
    g.strokeRect(le + day * 1.2, le + day * 1.2, w - (le + day * 1.2) * 2, h - (le + day * 1.2) * 2);
    return c;
  }

  /**
   * Tia chớp kiểu truyện tranh: hình TÔ KÍN có mũi nhọn, viền mực dày.
   * ⚠️ Kẻ bằng nét zigzag thì ra đường nguệch ngoạc chứ không ra tia chớp — tia chớp là một KHỐI
   *    bè ở trên, gãy khúc ở giữa, nhọn hoắt ở dưới.
   */
  function buildBolt(px) {
    var w = px;
    var h = px * 2.1;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    // dáng cờ sét: xuống - gãy ngang - xuống - mũi nhọn
    var p = [
      [0.56, 0.0], [0.2, 0.52], [0.46, 0.52], [0.16, 1.0],
      [0.92, 0.42], [0.58, 0.42], [0.95, 0.0]
    ];
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(p[0][0] * w, p[0][1] * h);
    for (var i = 1; i < p.length; i++) g.lineTo(p[i][0] * w, p[i][1] * h);
    g.closePath();
    g.strokeStyle = '#05081c';
    g.lineWidth = px * 0.13;
    g.stroke();
    var gr = g.createLinearGradient(0, 0, w * 0.6, h);
    gr.addColorStop(0, '#fff3b0');
    gr.addColorStop(0.5, VANG);
    gr.addColorStop(1, '#e09c12');
    g.fillStyle = gr;
    g.fill();
    return c;
  }

  E.define('sieu-anh-hung', {
    dropDuration: 1.2,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      var buoc = Math.max(6, Math.round(Math.min(w, h) / (s.portrait ? 44 : 38)));
      s.domDo = buildDots(Math.round(w), Math.round(h), buoc, DO, 0);
      s.domVang = buildDots(Math.round(w), Math.round(h), buoc, VANG, buoc * 0.34);
      s.khung = buildPanel(Math.round(w), Math.round(h), rand);
      s.chop = buildBolt(Math.round(Math.min(w, h) * 0.085));

      // vệt tốc độ: mỗi vệt một góc + một bề rộng
      var tia = [];
      var soTia = Math.round((s.portrait ? 30 : 42) * (0.5 + s.density * 0.5));
      for (i = 0; i < soTia; i++) {
        tia.push({ goc: (i / soTia) * TAU + rand() * 0.06, rong: 0.012 + rand() * 0.05, mo: 0.2 + rand() * 0.45 });
      }
      s.tia = tia;

      // răng cưa của mảng nổ, cố định để nó không "sôi" từng khung
      var rang = [];
      for (i = 0; i < 26; i++) rang.push(0.72 + rand() * 0.5);
      s.rang = rang;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var cx = w / 2;
      var cy = h * 0.47;

      var no = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / NO;
        if (q >= 0 && q < 1) no = Math.max(no, Math.sin(q * Math.PI));
      }

      // ── nền mực in ──
      var nen = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.78);
      nen.addColorStop(0, '#1b2a62');
      nen.addColorStop(0.45, MUC);
      nen.addColorStop(1, MUC_SAU);
      ctx.fillStyle = nen;
      ctx.fillRect(0, 0, w, h);

      // ── chấm bi in lệch bản: hai lớp đỏ / vàng, trôi ngược nhau rất chậm ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var dx = Math.sin(t * 0.08) * u * 0.6;
      ctx.globalAlpha = (s.quiet ? 0.26 : 0.46);
      ctx.drawImage(s.domDo, dx, Math.cos(t * 0.07) * u * 0.4);
      ctx.globalAlpha = (s.quiet ? 0.18 : 0.32);
      ctx.drawImage(s.domVang, -dx, -Math.cos(t * 0.06) * u * 0.4);
      ctx.globalAlpha = 1;
      ctx.restore();

      /* ── vệt tốc độ toả từ tâm ──
         ⚠️ ĐỪNG cộng `no` vào GÓC QUAY. `no` lên rồi xuống, nên cộng vào góc là vệt tốc độ quay
            tới rồi QUAY NGƯỢC LẠI — đúng cái bẫy "đụng vào pha" đã vấp ở den-troi / phao-hoa.
            Muốn nhấn nhịp thì chỉ đổi thứ LIÊN TỤC: độ sáng, bề rộng, cỡ mảng nổ. */
      var xoay = t * 0.035;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(xoay);
      var dai = Math.max(w, h) * 1.1;
      for (i = 0; i < s.tia.length; i++) {
        var ti = s.tia[i];
        var a = ti.mo * (s.quiet ? 0.5 : 1) * (0.7 + no * 1.1);
        ctx.globalAlpha = clamp01(a);
        var tg = ctx.createLinearGradient(0, 0, Math.cos(ti.goc) * dai, Math.sin(ti.goc) * dai);
        tg.addColorStop(0, 'rgba(255, 255, 255, 0)');
        tg.addColorStop(0.45, 'rgba(206, 224, 255, .16)');
        tg.addColorStop(1, 'rgba(236, 244, 255, .78)');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ti.goc - ti.rong) * dai, Math.sin(ti.goc - ti.rong) * dai);
        ctx.lineTo(Math.cos(ti.goc + ti.rong) * dai, Math.sin(ti.goc + ti.rong) * dai);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      /* ── mảng nổ răng cưa sau chữ ──
         ⚠️ Nhạt thôi: chữ nằm đè lên đây. */
      var ban = Math.min(w, h) * (s.portrait ? 0.42 : 0.38) * (1 + no * 0.12);
      /* ⚠️ Hai lượt đều ra XÁM, vì hai lí do khác nhau:
           - tô THƯỜNG ở độ mờ thấp (0,3) thì nền xanh mực ăn hết sắc vàng;
           - tô CỘNG SÁNG thì vàng cộng vào nền xanh đậm ra đúng màu xám xanh.
         Cách đúng: tô THƯỜNG nhưng ĐỦ ĐẬM, và chặng trong cùng là vàng kem chứ đừng gần trắng. */
      var moNo = (s.quiet ? 0.24 : 0.56) * (0.85 + no * 0.4);
      ctx.save();
      ctx.globalAlpha = moNo;
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(t * 0.12) * 0.03);
      var ng = ctx.createRadialGradient(0, 0, 0, 0, 0, ban);
      ng.addColorStop(0, 'rgba(255, 238, 160, .98)');
      ng.addColorStop(0.42, 'rgba(245, 197, 24, .92)');
      ng.addColorStop(0.76, 'rgba(224, 88, 42, .6)');
      ng.addColorStop(1, 'rgba(216, 50, 46, 0)');
      ctx.fillStyle = ng;
      ctx.beginPath();
      for (i = 0; i < s.rang.length; i++) {
        var gg = (i / s.rang.length) * TAU;
        var rr = ban * s.rang[i] * (i % 2 ? 0.66 : 1);
        if (i === 0) ctx.moveTo(Math.cos(gg) * rr, Math.sin(gg) * rr);
        else ctx.lineTo(Math.cos(gg) * rr, Math.sin(gg) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── hai tia chớp ở góc ──
      var bp = s.chop.width;
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.translate(w * 0.1, h * 0.06);
      ctx.rotate(0.3 + Math.sin(t * 0.5) * 0.04);
      ctx.drawImage(s.chop, -bp / 2, 0, bp, bp * 2.1);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.translate(w * 0.9, h * 0.94);
      ctx.rotate(Math.PI + 0.3 - Math.sin(t * 0.5) * 0.04);
      ctx.drawImage(s.chop, -bp / 2, 0, bp, bp * 2.1);
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── loé sáng cả khung lúc chuyển cảnh ──
      if (no > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(255, 246, 206, ' + (no * no * 0.16) + ')';
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // ── viền khung truyện ──
      ctx.drawImage(s.khung, 0, 0, w, h);

      // ── tối bốn mép ──
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.2, cx, cy, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(4, 7, 22, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
