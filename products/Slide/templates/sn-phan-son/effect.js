/*
 * Mẫu sinh nhật "Bàn phấn son" (sn-phan-son) — user đặt hàng 2026-10-05: dành cho khách nữ điệu đà.
 *
 * Cả màn là một bàn trang điểm:
 *   - nền hồng đào ấm chuyển kem, ánh nhung mượt;
 *   - GƯƠNG hình vòm lớn giữa khung, viền BÓNG ĐÈN tròn sáng dần theo vòng — chữ nằm TRONG gương;
 *   - mặt bàn ở chân màn bày SON MÔI, CỌ trang điểm, CHAI NƯỚC HOA và HỘP PHẤN;
 *   - kim tuyến hồng ánh kim bay lên lấp lánh.
 *
 * Chuyển cảnh: cả vòng bóng đèn loé sáng chạy một vòng, kim tuyến bung ra, chai nước hoa xịt một làn sương.
 *
 * ⚠️ KHÁC HẲN hai mẫu nữ đã có cùng hạng mục: "Hồng & Vàng ánh nhũ" là bóng bay + bánh kem, "Hộp nhạc
 *    ba lê" là gương ngọc trai + ruy băng. Ở đây nét nhận dạng là VÒNG BÓNG ĐÈN quanh gương và hàng
 *    đồ trang điểm trên mặt bàn — đừng "sửa cho giống" hai mẫu kia.
 * ⚠️ Chữ nằm TRONG gương nên lòng gương phải SÁNG hơn nền; bật `quiet` (slide ảnh) thì làm nhạt lòng
 *    gương đi, không thì ảnh của khách bị hắt hồng.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải giống màn chiếu.
 * ⚠️ Nền SÁNG: chữ nâu hồng, nệm quanh chữ phải SÁNG.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.2;
  var LOE = 2.2;         // vòng bóng đèn chạy hết một vòng trong 2,2 giây
  var BAY = 14;          // một hạt kim tuyến đi hết chiều cao màn trong 14 giây

  var NEN_TREN = '#f6d3cb';
  var NEN_DUOI = '#fdeee8';
  var KIM = '#e0a98a';
  var SON = '#c8445e';
  var BONG = '#fff6e2';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  // ── Hình vẽ sẵn ───────────────────────────────────────────────────────────

  /** Thỏi son mở nắp. */
  function buildSon(S) {
    var c = E.makeCanvas(S * 0.8, S * 2);
    var g = c.getContext('2d');
    var cx = S * 0.4;
    g.fillStyle = KIM;
    g.fillRect(cx - S * 0.22, S * 0.78, S * 0.44, S * 1.18);
    g.fillStyle = 'rgba(255, 255, 255, .35)';
    g.fillRect(cx - S * 0.16, S * 0.86, S * 0.09, S * 1);
    g.fillStyle = '#9d7154';
    g.fillRect(cx - S * 0.24, S * 0.7, S * 0.48, S * 0.12);
    g.fillStyle = SON;
    g.beginPath();
    g.moveTo(cx - S * 0.18, S * 0.72);
    g.lineTo(cx + S * 0.18, S * 0.72);
    g.lineTo(cx + S * 0.18, S * 0.3);
    g.quadraticCurveTo(cx + S * 0.14, S * 0.1, cx - S * 0.1, S * 0.16);
    g.lineTo(cx - S * 0.18, S * 0.4);
    g.closePath();
    g.fill();
    return c;
  }

  /** Cọ trang điểm. */
  function buildCo(S) {
    var c = E.makeCanvas(S * 0.7, S * 2.2);
    var g = c.getContext('2d');
    var cx = S * 0.35;
    g.fillStyle = '#8c5d46';
    g.fillRect(cx - S * 0.08, S * 0.8, S * 0.16, S * 1.36);
    g.fillStyle = KIM;
    g.fillRect(cx - S * 0.12, S * 0.62, S * 0.24, S * 0.24);
    g.fillStyle = '#e7c3b0';
    g.beginPath();
    g.ellipse(cx, S * 0.38, S * 0.2, S * 0.32, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .4)';
    g.beginPath();
    g.ellipse(cx - S * 0.06, S * 0.3, S * 0.06, S * 0.16, 0, 0, TAU);
    g.fill();
    return c;
  }

  /** Chai nước hoa có bầu xịt. */
  function buildNuocHoa(S) {
    var c = E.makeCanvas(S * 1.5, S * 2.1);
    var g = c.getContext('2d');
    var cx = S * 0.6;
    g.fillStyle = 'rgba(226, 142, 160, .55)';
    g.beginPath();
    // ctx.roundRect là API chuẩn của trình duyệt; máy cũ không có thì vẽ chữ nhật thường
    if (g.roundRect) g.roundRect(cx - S * 0.42, S * 0.72, S * 0.84, S * 1.24, S * 0.14);
    else g.rect(cx - S * 0.42, S * 0.72, S * 0.84, S * 1.24);
    g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .4)';
    g.fillRect(cx - S * 0.32, S * 0.84, S * 0.12, S * 1);
    g.fillStyle = KIM;
    g.fillRect(cx - S * 0.14, S * 0.5, S * 0.28, S * 0.26);
    g.fillRect(cx - S * 0.2, S * 0.38, S * 0.4, S * 0.16);
    // bầu bóp
    g.fillStyle = '#d9a0ae';
    g.beginPath();
    g.arc(cx + S * 0.62, S * 0.58, S * 0.24, 0, TAU);
    g.fill();
    g.strokeStyle = '#c98f9e';
    g.lineWidth = Math.max(1, S * 0.05);
    g.beginPath();
    g.moveTo(cx + S * 0.2, S * 0.46);
    g.lineTo(cx + S * 0.4, S * 0.54);
    g.stroke();
    return c;
  }

  /** Hộp phấn mở nắp, có gương tròn. */
  function buildPhan(S) {
    var c = E.makeCanvas(S * 1.8, S * 1.2);
    var g = c.getContext('2d');
    g.fillStyle = KIM;
    g.beginPath();
    g.ellipse(S * 0.55, S * 0.86, S * 0.5, S * 0.22, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#e9c7b4';
    g.beginPath();
    g.ellipse(S * 0.55, S * 0.8, S * 0.38, S * 0.15, 0, 0, TAU);
    g.fill();
    // nắp dựng lên, mặt gương
    g.save();
    g.translate(S * 1.1, S * 0.82);
    g.rotate(-0.5);
    g.fillStyle = KIM;
    g.beginPath();
    g.ellipse(0, -S * 0.3, S * 0.46, S * 0.2, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255, 252, 245, .85)';
    g.beginPath();
    g.ellipse(0, -S * 0.3, S * 0.34, S * 0.13, 0, 0, TAU);
    g.fill();
    g.restore();
    return c;
  }

  /** Hạt kim tuyến hình thoi. */
  function buildKim(S, mau) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    g.fillStyle = mau;
    g.beginPath();
    g.moveTo(S / 2, 0);
    g.lineTo(S * 0.72, S / 2);
    g.lineTo(S / 2, S);
    g.lineTo(S * 0.28, S / 2);
    g.closePath();
    g.fill();
    return c;
  }

  E.define('sn-phan-son', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      var S = Math.round(u * (s.portrait ? 4 : 4.4));
      s.son = buildSon(S);
      s.co = buildCo(S);
      s.nuocHoa = buildNuocHoa(S);
      s.phan = buildPhan(S);
      s.kim = [buildKim(Math.round(u * 0.8), 'rgba(224, 169, 138, .9)'),
        buildKim(Math.round(u * 0.8), 'rgba(242, 180, 196, .9)'),
        buildKim(Math.round(u * 0.8), 'rgba(255, 246, 226, .95)')];

      // khung gương hình vòm: rộng vừa phải để chữ nằm gọn bên trong
      s.guong = s.portrait
        ? { x: w * 0.12, y: h * 0.17, w: w * 0.76, h: h * 0.56 }
        : { x: w * 0.22, y: h * 0.1, w: w * 0.56, h: h * 0.74 };

      // bóng đèn chạy quanh viền gương
      s.den = Math.max(14, Math.round((s.portrait ? 18 : 22) * (0.6 + s.density * 0.4)));

      // hàng đồ trang điểm trên mặt bàn
      s.dohh = s.portrait
        ? [{ k: 'son', x: 0.12 }, { k: 'co', x: 0.24 }, { k: 'phan', x: 0.78 }, { k: 'nuocHoa', x: 0.9 }]
        : [{ k: 'son', x: 0.08 }, { k: 'co', x: 0.15 }, { k: 'phan', x: 0.84 }, { k: 'nuocHoa', x: 0.93 }];

      var n = Math.round((s.portrait ? 20 : 30) * s.density);
      var kt = [];
      for (i = 0; i < n; i++) {
        kt.push({
          x: rand(), pha: rand(), sp: 0.6 + rand() * 1, k: Math.floor(rand() * 3),
          xoay: (rand() - 0.5) * 4, lac: 0.5 + rand() * 1.5, g: rand() * TAU
        });
      }
      s.kimPos = kt;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      var loe = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / LOE;
        if (q >= 0 && q < 1) loe = Math.max(loe, 1 - q);
      }

      // ── nền hồng đào ──
      var nen = ctx.createLinearGradient(0, 0, 0, h);
      nen.addColorStop(0, NEN_TREN);
      nen.addColorStop(0.55, NEN_DUOI);
      nen.addColorStop(1, '#f3d5cc');
      ctx.fillStyle = nen;
      ctx.fillRect(0, 0, w, h);

      var G = s.guong;
      var r = G.w / 2;

      function vomPath() {
        ctx.beginPath();
        ctx.moveTo(G.x, G.y + G.h);
        ctx.lineTo(G.x, G.y + r);
        ctx.arc(G.x + r, G.y + r, r, Math.PI, 0, false);
        ctx.lineTo(G.x + G.w, G.y + G.h);
        ctx.closePath();
      }

      // ── lòng gương: sáng hơn nền cho chữ nổi lên ──
      var trong = ctx.createLinearGradient(0, G.y, 0, G.y + G.h);
      var dam = s.quiet ? 0.42 : 1;       // slide ảnh: làm nhạt kẻo hắt hồng lên ảnh khách
      trong.addColorStop(0, 'rgba(255, 252, 247, ' + 0.92 * dam + ')');
      trong.addColorStop(0.6, 'rgba(255, 246, 238, ' + 0.78 * dam + ')');
      trong.addColorStop(1, 'rgba(250, 230, 224, ' + 0.6 * dam + ')');
      vomPath();
      ctx.fillStyle = trong;
      ctx.fill();

      // viền gương mạ kim
      ctx.save();
      vomPath();
      ctx.strokeStyle = KIM;
      ctx.lineWidth = Math.max(2, u * 0.55);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 246, 226, .75)';
      ctx.lineWidth = Math.max(1, u * 0.16);
      ctx.stroke();
      ctx.restore();

      // ── vòng bóng đèn quanh viền ──
      // đi dọc mép trái, vòng cung trên, rồi mép phải — chia đều theo chiều dài
      var canhDoc = G.h - r;
      var cungTren = Math.PI * r;
      var tong = canhDoc * 2 + cungTren;
      for (i = 0; i < s.den; i++) {
        var d = (i / s.den) * tong;
        var bx;
        var by;
        if (d < canhDoc) {
          bx = G.x;
          by = G.y + G.h - d;
        } else if (d < canhDoc + cungTren) {
          var a = Math.PI - ((d - canhDoc) / cungTren) * Math.PI;
          bx = G.x + r + Math.cos(a) * r;
          by = G.y + r + Math.sin(a) * r * -1;
        } else {
          bx = G.x + G.w;
          by = G.y + G.h - (tong - d);
        }
        // sáng chạy vòng: pha theo vị trí, cộng thêm cú loé lúc chuyển cảnh
        var pha = wrap(t * 0.22 - i / s.den, 1);
        var sang = 0.55 + 0.45 * Math.cos(pha * TAU);
        var vong = loe > 0 ? E.clamp01(1 - Math.abs(wrap(1 - loe - i / s.den, 1) - 0.5) * 4) : 0;
        sang = E.clamp01(sang + vong * 0.8);
        var br = u * (0.52 + sang * 0.16);
        var halo = ctx.createRadialGradient(bx, by, 0, bx, by, br * 3.2);
        halo.addColorStop(0, 'rgba(255, 238, 200, ' + (0.5 * sang) + ')');
        halo.addColorStop(1, 'rgba(255, 238, 200, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(bx, by, br * 3.2, 0, TAU);
        ctx.fill();
        ctx.fillStyle = BONG;
        ctx.globalAlpha = 0.55 + sang * 0.45;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // ── mặt bàn ──
      var banY = h * 0.9;
      ctx.fillStyle = 'rgba(224, 169, 138, .4)';
      ctx.fillRect(0, banY, w, h - banY);
      ctx.fillStyle = 'rgba(255, 252, 246, .5)';
      ctx.fillRect(0, banY, w, Math.max(1, u * 0.18));

      // ── hàng đồ trang điểm ──
      for (i = 0; i < s.dohh.length; i++) {
        var it = s.dohh[i];
        var img = s[it.k];
        ctx.save();
        ctx.translate(it.x * w, banY + u * 0.3);
        ctx.rotate(Math.sin(t * 0.4 + i) * 0.015);
        ctx.drawImage(img, -img.width / 2, -img.height);
        ctx.restore();
      }

      // làn sương nước hoa lúc chuyển cảnh
      if (loe > 0.02) {
        var nh = s.dohh[s.dohh.length - 1];
        var sx = nh.x * w - u * 1.6;
        var sy = banY - s.nuocHoa.height + u * 0.6;
        ctx.save();
        for (i = 0; i < 14; i++) {
          var k = 1 - loe;
          var a2 = -0.6 - (i % 5) * 0.16;
          var bay2 = easeOut4(k) * u * (3 + (i % 6) * 1.8);
          ctx.globalAlpha = E.clamp01(loe * 0.5);
          ctx.fillStyle = 'rgba(255, 246, 238, .9)';
          ctx.beginPath();
          ctx.arc(sx + Math.cos(a2) * bay2 * -1.3, sy + Math.sin(a2) * bay2, u * (0.2 + k * 0.4), 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      }

      // ── kim tuyến bay lên ──
      ctx.save();
      for (i = 0; i < s.kimPos.length; i++) {
        var kt = s.kimPos[i];
        var p = wrap(kt.pha + (t * kt.sp) / BAY, 1);
        var kx = kt.x * w + Math.sin(t * kt.lac + kt.g) * u * 2;
        var ky = h * (1.04 - p * 1.12);
        var giua = kx > G.x && kx < G.x + G.w && ky > G.y + h * 0.08 && ky < G.y + G.h - h * 0.08;
        if (giua && s.quiet) continue;
        var img2 = s.kim[kt.k];
        var ks = img2.width * (1 + loe * 0.5);
        ctx.save();
        ctx.translate(kx, ky);
        ctx.rotate(t * kt.xoay + kt.g);
        ctx.globalAlpha = (0.35 + 0.5 * Math.abs(Math.sin(t * 2 + i))) * (1 - Math.abs(p - 0.5) * 0.5) + loe * 0.2;
        ctx.drawImage(img2, -ks / 2, -ks / 2, ks, ks);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── bốn mép dịu lại ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.3, w / 2, h * 0.46, Math.max(w, h) * 0.76);
      vig.addColorStop(0, 'rgba(255, 250, 244, 0)');
      vig.addColorStop(1, 'rgba(214, 150, 142, .3)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
