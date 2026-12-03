/*
 * Mẫu "Tiệc vườn đêm" (vuon-dem) — ý tưởng tự nghĩ, user đặt hàng 2026-10-02 ("nghĩ ý tưởng và làm").
 *
 * Đây là khung cảnh tiệc cưới ngoài trời mà ai cũng hình dung ra ngay nhưng cả kho mẫu chưa có:
 * một KHU VƯỜN BAN ĐÊM, mấy DÂY ĐÈN VÀNG giăng chéo trên đầu, và một VÒM HOA CƯỚI đứng giữa sân cỏ.
 * Chữ của slide nằm GỌN TRONG LÒNG VÒM HOA — chỗ ấy là nền đêm trống nên chữ kem đọc rất rõ.
 *
 * Trong cảnh có: lùm cây đen hai bên và sau lưng, dải sáng ấm phía chân trời (ánh đèn tiệc hắt lên),
 * ba dây đèn Edison đung đưa (bóng nào cũng có quầng ấm riêng, thỉnh thoảng một bóng chớp),
 * vòm hoa cưới quấn lá với từng cụm hoa kem - hồng phấn, mấy LỌ THUỶ TINH có nến đặt trên cỏ,
 * đom đóm trôi, thiêu thân lượn quanh bóng đèn và cánh hoa rơi.
 *
 * Chuyển cảnh: một ĐỢT SÁNG CHẠY DỌC DÂY ĐÈN từ trái sang phải — bóng nào sóng chạy qua thì bừng lên,
 * vòm hoa sáng theo, cánh hoa cuốn đi và đom đóm xoáy lên.
 *
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính thẳng từ t nên video xuất ra
 * giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.35;      // quãng chuyển cảnh của khung chung
  var SURGE = 3.4;      // đợt sáng chạy dọc dây đèn kéo 3,4 giây

  var LEAF = ['#24402e', '#2d4e36', '#19332479'];
  var BLOOM = ['#f4e8da', '#e9d6c6', '#e2879b', '#f0c3cd'];
  var BULB = '#ffd79a';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  function easeOut4(k) {
    k = E.clamp01(k);
    return 1 - Math.pow(1 - k, 4);
  }

  /** Dây đèn võng xuống: parabol đi qua hai đầu, võng sâu nhất ở giữa */
  function wireY(wire, x, w) {
    var k = E.clamp01(x / w);
    return wire.y0 + (wire.y1 - wire.y0) * k + Math.sin(k * Math.PI) * wire.sag;
  }

  // ── Lùm cây: nhiều cụm tròn chồng nhau thành một khối đen ────────────────
  function bush(g, cx, cy, r, seed, fill) {
    g.fillStyle = fill;
    for (var i = 0; i < 9; i++) {
      var a = (i / 9) * TAU + E.hash2(seed, i) * 0.8;
      var d = r * (0.2 + E.hash2(seed, i + 10) * 0.62);
      g.beginPath();
      g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.62,
        r * (0.36 + E.hash2(seed, i + 20) * 0.34), 0, TAU);
      g.fill();
    }
  }

  // ── Cụm hoa trên vòm: mấy cánh tròn quanh một nhuỵ ───────────────────────
  function bloom(g, cx, cy, r, seed) {
    var tone = BLOOM[Math.floor(E.hash2(seed, 3) * BLOOM.length) % BLOOM.length];
    for (var i = 0; i < 5; i++) {
      var a = (i / 5) * TAU + E.hash2(seed, 7);
      g.beginPath();
      g.arc(cx + Math.cos(a) * r * 0.52, cy + Math.sin(a) * r * 0.52, r * 0.52, 0, TAU);
      g.fillStyle = tone;
      g.fill();
    }
    g.beginPath();
    g.arc(cx, cy, r * 0.34, 0, TAU);
    g.fillStyle = '#e8c87a';
    g.fill();
  }

  /* ── Vòm hoa cưới ─────────────────────────────────────────────────────────
     Hai cột đứng + một cung tròn nối trên đầu, quấn lá rồi điểm hoa. LÒNG VÒM phải để TRỐNG:
     chữ của slide nằm đúng trong đó, nhét hoa vào giữa là chữ không đọc được. */
  function buildArch(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = s.baseCtx;
    var P = s.portrait;
    var left = w * (P ? 0.14 : 0.2);
    var right = w - left;
    /* Đỉnh vòm phải ở TRÊN dòng "LỄ THÀNH HÔN" (quãng 19–22% chiều cao), không thì mấy cụm hoa trên
       đỉnh chen vào sau dòng chữ ấy. Khối chữ nằm ở 28–58% nên vẫn lọt gọn trong lòng vòm. */
    var topY = h * (P ? 0.12 : 0.13);
    var baseY = s.groundY + (h - s.groundY) * 0.26;   // chân vòm cắm vào bãi cỏ, không dừng ở chân trời
    var half = (right - left) / 2;
    var cx = w * 0.5;
    var i;
    /* ⚠️ Cung vòm phải là ELIP, không phải nửa đường tròn. Vòm rộng 0,6 bề ngang khung thì bán kính
       nửa đường tròn lớn hơn cả chiều cao còn lại — chân vòm tụt xuống DƯỚI mặt đất, cả vòm hoá ra một
       cái vòng tròn lơ lửng không có chân. Tách riêng bán kính ngang và bán kính dọc là xong. */
    var springY = s.groundY - h * (P ? 0.3 : 0.34);   // chỗ cung bắt đầu cong, trên mặt cỏ
    var vr = springY - topY;                           // bán kính dọc của cung
    var legK = 0.2;                                    // mỗi chân chiếm 20% tham số

    /** Điểm trên khung vòm theo tham số 0..1 (0 = chân trái, .5 = đỉnh, 1 = chân phải) */
    var pt = function (k) {
      if (k < legK) return [left, baseY + (springY - baseY) * (k / legK)];
      if (k > 1 - legK) return [right, springY + (baseY - springY) * ((k - (1 - legK)) / legK)];
      var a = Math.PI + ((k - legK) / (1 - legK * 2)) * Math.PI;
      return [cx + Math.cos(a) * half, springY + Math.sin(a) * vr];
    };

    // khung gỗ
    g.strokeStyle = '#2a2320';
    g.lineWidth = Math.max(2, u * 0.5);
    g.lineCap = 'round';
    g.beginPath();
    for (i = 0; i <= 100; i++) {
      var p = pt(i / 100);
      if (i === 0) g.moveTo(p[0], p[1]);
      else g.lineTo(p[0], p[1]);
    }
    g.stroke();

    // lá quấn quanh khung
    for (i = 0; i <= 150; i++) {
      var k = i / 150;
      var q = pt(k);
      var n = 2 + Math.round(E.hash2(i, 5) * 2);
      for (var j = 0; j < n; j++) {
        g.save();
        g.translate(q[0] + (E.hash2(i, j + 9) - 0.5) * u * 1.9,
          q[1] + (E.hash2(i, j + 19) - 0.5) * u * 1.9);
        g.rotate(E.hash2(i, j + 29) * TAU);
        g.beginPath();
        g.ellipse(0, 0, u * (0.34 + E.hash2(i, j + 39) * 0.3), u * 0.16, 0, 0, TAU);
        g.fillStyle = LEAF[(i + j) % LEAF.length];
        g.fill();
        g.restore();
      }
    }

    // cụm hoa: dày ở hai vai vòm, thưa dần xuống chân — giữ cho lòng vòm trống
    s.blooms = [];
    /* Khổ dọc chân vòm dài gấp đôi khổ ngang mà vẫn chừng ấy cụm hoa thì hai chân trơ ra chỉ còn dây lá
       — phải lấy nhiều mẫu hơn và để đường thưa-dày thoải hơn. */
    var nB = P ? 60 : 44;
    for (i = 0; i < nB; i++) {
      var bk = i / nB;
      var bp = pt(bk);
      var dense = 0.5 + Math.sin(Math.min(1, Math.max(0, (bk - 0.08) / 0.84)) * Math.PI) * 0.5;
      if (E.hash2(i, 11) > dense) continue;
      var bx = bp[0] + (E.hash2(i, 13) - 0.5) * u * 2.6;
      var by = bp[1] + (E.hash2(i, 17) - 0.5) * u * 2.6;
      var br = u * (0.5 + E.hash2(i, 23) * 0.6);
      bloom(g, bx, by, br, i);
      s.blooms.push([bx, by, br]);
    }
  }

  // ── Lọ thuỷ tinh có nến đặt trên cỏ ─────────────────────────────────────
  function buildJar(size) {
    var w = Math.round(size * 1.3);
    var h = Math.round(size * 1.7);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    // thuỷ tinh
    g.beginPath();
    g.moveTo(w * 0.16, h * 0.32);
    g.lineTo(w * 0.1, h * 0.9);
    g.quadraticCurveTo(w * 0.5, h, w * 0.9, h * 0.9);
    g.lineTo(w * 0.84, h * 0.32);
    g.quadraticCurveTo(w * 0.5, h * 0.22, w * 0.16, h * 0.32);
    g.closePath();
    g.fillStyle = 'rgba(168, 196, 190, .22)';
    g.fill();
    g.strokeStyle = 'rgba(206, 226, 220, .4)';
    g.lineWidth = Math.max(1, size * 0.04);
    g.stroke();
    // nến + lửa
    g.fillStyle = 'rgba(255, 246, 224, .9)';
    g.fillRect(w * 0.36, h * 0.58, w * 0.28, h * 0.3);
    var fl = g.createRadialGradient(w * 0.5, h * 0.54, 0, w * 0.5, h * 0.54, size * 0.5);
    fl.addColorStop(0, 'rgba(255, 240, 198, .95)');
    fl.addColorStop(0.4, 'rgba(255, 196, 112, .6)');
    fl.addColorStop(1, 'rgba(255, 176, 90, 0)');
    g.fillStyle = fl;
    g.fillRect(0, 0, w, h);
    // dây treo quanh cổ lọ
    g.strokeStyle = 'rgba(190, 172, 140, .6)';
    g.lineWidth = Math.max(1, size * 0.05);
    g.beginPath();
    g.moveTo(w * 0.14, h * 0.36);
    g.lineTo(w * 0.86, h * 0.36);
    g.stroke();
    return c;
  }

  // ── Nền tĩnh ─────────────────────────────────────────────────────────────
  function buildBase(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = s.baseCtx;
    var i;

    // trời đêm, ấm dần về phía chân trời (ánh đèn tiệc hắt lên)
    var sky = g.createLinearGradient(0, 0, 0, s.groundY);
    sky.addColorStop(0, '#07161a');
    sky.addColorStop(0.5, '#102428');
    sky.addColorStop(0.85, '#1d3330');
    sky.addColorStop(1, '#2c3b2e');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, s.groundY + 2);

    // vài ngôi sao mờ
    for (i = 0; i < 70; i++) {
      var sx = E.hash2(i, 3) * w;
      var sy = E.hash2(i, 5) * s.groundY * 0.6;
      g.globalAlpha = 0.1 + E.hash2(i, 7) * 0.3;
      g.fillStyle = '#dfeaf2';
      g.beginPath();
      g.arc(sx, sy, u * 0.07, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;

    // quầng sáng ấm phía chân trời
    var warm = g.createRadialGradient(w * 0.5, s.groundY, 0, w * 0.5, s.groundY, w * 0.6);
    warm.addColorStop(0, 'rgba(255, 196, 120, .22)');
    warm.addColorStop(0.5, 'rgba(255, 180, 110, .08)');
    warm.addColorStop(1, 'rgba(255, 170, 100, 0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, w, s.groundY + u * 4);

    /* ⚠️ THẢM CỎ VẼ TRƯỚC, LÙM CÂY VẼ SAU. Làm ngược lại thì hình chữ nhật của thảm cỏ cắt ngang chân
       mấy lùm cây, để lộ một ĐƯỜNG KẺ NGANG chạy suốt bề ngang khung — nhìn ra bức tường chứ không ra
       bãi cỏ. Cây mọc đè lên mép cỏ thì chỗ giáp nhau mới tự nhiên. */
    // thảm cỏ
    var lawn = g.createLinearGradient(0, s.groundY, 0, h);
    lawn.addColorStop(0, '#16302a');
    lawn.addColorStop(0.5, '#102421');
    lawn.addColorStop(1, '#081512');
    g.fillStyle = lawn;
    g.fillRect(0, s.groundY, w, h - s.groundY);
    /* Túm cỏ: mỗi túm vài ngọn ngắn toả ra, càng xuống gần người xem càng to và càng dày.
       Vẽ thành những nét dài nghiêng cùng một chiều thì cả bãi cỏ nhìn ra MƯA RƠI. */
    for (i = 0; i < 260; i++) {
      var gk = E.hash2(i, 17);
      var gx = E.hash2(i, 13) * w;
      var gy = s.groundY + (h - s.groundY) * (0.04 + gk * gk * 0.98);
      var gh = u * (0.22 + gk * 0.72);
      g.strokeStyle = 'rgba(104, 150, 116, ' + (0.05 + gk * 0.13).toFixed(3) + ')';
      g.lineWidth = Math.max(1, u * 0.06);
      for (var b2 = -1; b2 <= 1; b2++) {
        g.beginPath();
        g.moveTo(gx, gy);
        g.quadraticCurveTo(gx + b2 * gh * 0.3, gy - gh * 0.6, gx + b2 * gh * 0.55, gy - gh);
        g.stroke();
      }
    }

    // lùm cây sau lưng rồi tới hai khối cây cao ở hai mép
    for (i = 0; i * u * 5 <= w + u * 5; i++) {
      bush(g, i * u * 5 - u * 2, s.groundY - u * (1 + E.hash2(i, 9) * 2.4), u * (3.2 + E.hash2(i, 11) * 2.4), i, '#0c1f21');
    }
    bush(g, -u * 3, s.groundY - h * 0.17, h * 0.34, 31, '#08171a');
    bush(g, w + u * 3, s.groundY - h * 0.15, h * 0.32, 47, '#08171a');

    buildArch(s);

    // lọ nến đặt rải trên cỏ
    var jar = buildJar(u * (s.portrait ? 2.4 : 2.7));
    s.jars = [];
    var spots = s.portrait
      ? [[0.09, 0.3], [0.88, 0.5], [0.2, 0.76], [0.78, 0.9]]
      : [[0.07, 0.3], [0.93, 0.44], [0.16, 0.78], [0.85, 0.9], [0.5, 0.96]];
    for (i = 0; i < spots.length; i++) {
      var jx = w * spots[i][0];
      var jy = s.groundY + (h - s.groundY) * spots[i][1];
      g.drawImage(jar, jx - jar.width * 0.5, jy - jar.height);
      s.jars.push([jx, jy - jar.height * 0.45, u * (s.portrait ? 2.4 : 2.7)]);
    }

    // viền tối quanh khung cho chữ kem nổi
    var vg = g.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.2, w / 2, h * 0.46, Math.max(w, h) * 0.76);
    vg.addColorStop(0, 'rgba(4, 12, 12, 0)');
    vg.addColorStop(0.6, 'rgba(4, 12, 12, .22)');
    vg.addColorStop(1, 'rgba(3, 9, 9, .66)');
    g.fillStyle = vg;
    g.fillRect(0, 0, w, h);
  }

  E.define('vuon-dem', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var i;
      // Mẫu slide ảnh truyền quiet: giữa khung là ẢNH nên bớt chi tiết ở vùng giữa
      s.quiet = !!(s.opts && s.opts.quiet);
      s.groundY = Math.round(h * (P ? 0.72 : 0.68));

      s.base = E.makeCanvas(w, h);
      s.baseCtx = s.base.getContext('2d');
      buildBase(s);

      /* ── Ba dây đèn giăng chéo trên đầu ──
         Hai đầu mỗi dây ở độ cao khác nhau nên các dây cắt chéo nhau, không thành ba vạch song song. */
      s.wires = [];
      var nw = P ? 2 : 3;
      for (i = 0; i < nw; i++) {
        var flip = i % 2 === 1;
        s.wires.push({
          y0: h * (0.035 + i * 0.055) * (flip ? 1.5 : 1),
          y1: h * (0.035 + i * 0.055) * (flip ? 1 : 1.6),
          sag: h * (0.075 - i * 0.012),
          n: Math.max(6, Math.round((P ? 9 : 14) - i)),
          ph: E.hash2(i, 5) * TAU
        });
      }

      // ── đom đóm ──
      s.flies = [];
      var nf = Math.max(8, Math.round((P ? 20 : 28) * s.density));
      for (i = 0; i < nf; i++) {
        s.flies.push({
          x: s.rand(),
          y: 0.35 + s.rand() * 0.62,
          r: u * (0.12 + s.rand() * 0.18),
          sp: 0.008 + s.rand() * 0.024,
          amp: 0.012 + s.rand() * 0.03,
          ph: s.rand() * TAU,
          blink: 0.5 + s.rand() * 1.5,
          edge: s.rand() < 0.55
        });
      }

      // ── cánh hoa rơi ──
      s.petals = [];
      var np = Math.max(6, Math.round((P ? 16 : 22) * s.density));
      for (i = 0; i < np; i++) {
        s.petals.push({
          x: s.rand(),
          y: s.rand(),
          sp: 0.014 + s.rand() * 0.026,
          sz: u * (0.26 + s.rand() * 0.34),
          sway: 0.4 + s.rand() * 1.4,
          ph: s.rand() * TAU,
          spin: (s.rand() - 0.5) * 2,
          tone: BLOOM[Math.floor(s.rand() * BLOOM.length) % BLOOM.length]
        });
      }

      // ── thiêu thân lượn quanh bóng đèn ──
      s.moths = [];
      for (i = 0; i < Math.max(2, Math.round(5 * s.density)); i++) {
        s.moths.push({ wire: i % Math.max(1, s.wires.length), slot: s.rand(), sp: 0.5 + s.rand() * 0.8, ph: s.rand() * TAU, r: u * (1.2 + s.rand() * 1.4) });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i, j;

      ctx.drawImage(s.base, 0, 0);

      // ── nhịp chuyển cảnh: đợt sáng chạy dọc dây đèn ──
      var surge = 0;
      var surgeAt = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / SURGE;
        if (q >= 0 && q < 1) {
          var pulse = Math.sin(Math.PI * Math.min(1, q * 2.4)) * (1 - q);
          if (pulse > surge) {
            surge = pulse;
            surgeAt = ev.drops[i];
          }
        }
      }
      surge *= s.burst;
      // vị trí đầu sóng sáng đang chạy (0 ở mép trái, 1 ở mép phải)
      var head = surge > 0.01 ? E.clamp01((t - surgeAt) / (SURGE * 0.55)) : -1;

      // ── Vòm hoa sáng lên theo đợt đèn ──
      if (surge > 0.02 && s.blooms) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = surge * 0.5;
        for (i = 0; i < s.blooms.length; i++) {
          var bl = s.blooms[i];
          var bg = ctx.createRadialGradient(bl[0], bl[1], 0, bl[0], bl[1], bl[2] * 3);
          bg.addColorStop(0, 'rgba(255, 226, 188, .55)');
          bg.addColorStop(1, 'rgba(255, 200, 150, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(bl[0], bl[1], bl[2] * 3, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // ── Lọ nến: ngọn lửa lay ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.jars.length; i++) {
        var jr = s.jars[i];
        var fl = 0.5 + 0.22 * Math.sin(t * 3.1 + i * 2.2) + 0.12 * Math.sin(t * 7.7 + i);
        ctx.globalAlpha = E.clamp01(fl) * (0.5 + surge * 0.5);
        var jg = ctx.createRadialGradient(jr[0], jr[1], 0, jr[0], jr[1], jr[2] * 2.6);
        jg.addColorStop(0, 'rgba(255, 224, 170, .8)');
        jg.addColorStop(0.35, 'rgba(255, 186, 110, .3)');
        jg.addColorStop(1, 'rgba(255, 170, 94, 0)');
        ctx.fillStyle = jg;
        ctx.beginPath();
        ctx.arc(jr[0], jr[1], jr[2] * 2.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      /* ── Dây đèn ──
         Vẽ dây trước, rồi tới từng bóng: mỗi bóng đung đưa quanh chỗ mắc, có quầng ấm riêng; thỉnh thoảng
         một bóng chớp. Lúc chuyển cảnh, đầu sóng sáng chạy từ trái sang phải, bóng nào sóng qua thì bừng lên. */
      for (i = 0; i < s.wires.length; i++) {
        var wi = s.wires[i];
        ctx.save();
        ctx.strokeStyle = 'rgba(28, 34, 30, .9)';
        ctx.lineWidth = Math.max(1, u * 0.08);
        ctx.beginPath();
        for (var x = 0; x <= w; x += u) {
          var yy = wireY(wi, x, w);
          if (x === 0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.stroke();
        ctx.restore();

        for (j = 0; j < wi.n; j++) {
          var k = (j + 0.5) / wi.n;
          var bx = k * w;
          var by = wireY(wi, bx, w);
          var swing = Math.sin(t * (0.7 + i * 0.12) + wi.ph + j * 0.6) * (0.05 + surge * 0.14);
          var cord = u * 1.1;
          var r = u * 0.42;
          var ex = bx + Math.sin(swing) * (cord + r);
          var ey = by + Math.cos(swing) * (cord + r);
          // chớp nhẹ ngẫu nhiên + bừng lên khi sóng sáng chạy qua
          var flick = 0.78 + 0.22 * Math.sin(t * (2.3 + E.hash2(i * 31 + j, 3) * 3) + j);
          var wave = head >= 0 ? Math.max(0, 1 - Math.abs(k - head) * 6) : 0;
          var bright = E.clamp01(flick + wave * surge * 1.2);
          // dây treo bóng
          ctx.strokeStyle = 'rgba(28, 34, 30, .9)';
          ctx.lineWidth = Math.max(1, u * 0.06);
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(ex, ey - r);
          ctx.stroke();
          // quầng ấm
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.5 * bright;
          var hg = ctx.createRadialGradient(ex, ey, 0, ex, ey, r * 7);
          hg.addColorStop(0, 'rgba(255, 216, 158, .85)');
          hg.addColorStop(0.25, 'rgba(255, 184, 106, .32)');
          hg.addColorStop(1, 'rgba(255, 170, 90, 0)');
          ctx.fillStyle = hg;
          ctx.beginPath();
          ctx.arc(ex, ey, r * 7, 0, TAU);
          ctx.fill();
          ctx.restore();
          // bóng đèn: quả lê nhỏ + đuôi đồng
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#6b5a3c';
          ctx.fillRect(ex - r * 0.34, ey - r * 1.5, r * 0.68, r * 0.6);
          ctx.beginPath();
          ctx.ellipse(ex, ey, r * 0.78, r, 0, 0, TAU);
          ctx.fillStyle = BULB;
          ctx.globalAlpha = 0.55 + 0.45 * bright;
          ctx.fill();
          ctx.globalAlpha = 1;
          // sợi tóc bóng đèn
          ctx.strokeStyle = 'rgba(255, 246, 214, ' + (0.5 + bright * 0.5).toFixed(3) + ')';
          ctx.lineWidth = Math.max(1, r * 0.14);
          ctx.beginPath();
          ctx.moveTo(ex - r * 0.26, ey + r * 0.2);
          ctx.lineTo(ex, ey - r * 0.3);
          ctx.lineTo(ex + r * 0.26, ey + r * 0.2);
          ctx.stroke();
        }
      }

      // ── Thiêu thân lượn quanh bóng đèn ──
      ctx.save();
      ctx.fillStyle = 'rgba(226, 214, 186, .55)';
      for (i = 0; i < s.moths.length; i++) {
        var mo = s.moths[i];
        var wi2 = s.wires[mo.wire];
        var mk = wrap(mo.slot + t * 0.02, 1);
        var mx = mk * w + Math.cos(t * mo.sp * 2 + mo.ph) * mo.r;
        var my = wireY(wi2, mk * w, w) + u * 1.6 + Math.sin(t * mo.sp * 2.6 + mo.ph) * mo.r * 0.7;
        var fw = Math.abs(Math.sin(t * 9 + i)) * 0.7 + 0.3;
        ctx.beginPath();
        ctx.ellipse(mx, my, u * 0.2 * fw, u * 0.12, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // ── Đom đóm ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.flies.length; i++) {
        var f = s.flies[i];
        var fx = f.x + Math.sin(t * f.sp * 6 + f.ph) * f.amp;
        if (f.edge) fx = fx < 0.5 ? fx * 0.36 : 1 - (1 - fx) * 0.36;
        if (s.quiet && !f.edge) continue;
        var fy = f.y + Math.cos(t * f.sp * 5 + f.ph * 1.7) * f.amp * 0.8;
        var blink = Math.max(0, Math.sin(t * f.blink + f.ph));
        blink = blink * blink * (0.5 + surge * 0.5);
        if (blink < 0.02) continue;
        var gl = ctx.createRadialGradient(fx * w, fy * h, 0, fx * w, fy * h, f.r * 6);
        gl.addColorStop(0, 'rgba(226, 255, 186, ' + (0.85 * blink).toFixed(3) + ')');
        gl.addColorStop(0.3, 'rgba(180, 236, 130, ' + (0.32 * blink).toFixed(3) + ')');
        gl.addColorStop(1, 'rgba(160, 220, 110, 0)');
        ctx.fillStyle = gl;
        ctx.beginPath();
        ctx.arc(fx * w, fy * h, f.r * 6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      // ── Cánh hoa rơi ──
      ctx.save();
      for (i = 0; i < s.petals.length; i++) {
        var p = s.petals[i];
        if (s.quiet && p.x > 0.3 && p.x < 0.7) continue;
        var py = wrap(p.y + t * p.sp, 1.2) - 0.1;
        if (py < -0.06 || py > 1.06) continue;
        var drift = Math.sin(t * 0.8 * p.sway + p.ph) * 0.032 * p.sway;
        var push = surge * easeOut4((t - surgeAt) / SURGE) * 0.24 * (0.4 + p.sway * 0.5);
        var px = wrap(p.x + drift + push, 1.15) * w;
        ctx.save();
        ctx.translate(px, py * h);
        ctx.rotate(p.ph + t * p.spin);
        ctx.scale(Math.max(0.25, Math.abs(Math.cos(t * p.spin * 0.7 + p.ph))), 1);
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = p.tone;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.sz * 1.25, p.sz * 0.62, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }
  });
})();
