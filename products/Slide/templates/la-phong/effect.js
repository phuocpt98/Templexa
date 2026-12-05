/*
 * Mẫu cưới "Mùa Lá Phong" (la-phong) — đợt 6 (2026-11-11), chủ đề tự chọn.
 *
 * Tông: RỪNG PHONG THU — đỏ nâu trầm, nắng xiên vàng hổ phách; chữ kem hồng (template.css).
 *
 * Nền lúc yên (dựng sẵn một lần trong layout, 3 bản theo 3 sắc lá):
 *   trời sau tán sáng ấm ở góc trên trái (mặt trời khuất sau tán) → thân phong xa mờ trong sương ấm → thân gần
 *   tối có ánh viền nắng ở hai mép → TÁN LÁ PHONG dày phủ mép trên (lá xa tối, lá gần sáng, lá sát nắng ánh vàng)
 *   → THẢM LÁ dưới đất (lá nằm nghiêng theo phối cảnh, đốm nắng loang). Giữa màn để thoáng (cho chữ / ảnh).
 *   Mỗi khung: hai bộ TIA NẮNG xiên từ góc trên trái thở so le, bụi vàng lơ lửng trong nắng, đốm nắng chập chờn
 *   trên tán, và lá phong RƠI CHẬM (đung đưa, lật mặt — mặt trái lá nhạt hơn), dồn về hai bên, qua giữa thì mờ bớt.
 *   Lá vẽ thật: 5 thuỳ nhọn có răng cưa, gân chính + gân phụ, mặt gấp theo gân (một nửa thuỳ tối), cuống lá.
 *
 * CHUYỂN CẢNH = CƠN LỐC LÁ PHONG: hàng trăm lá đỏ cam vàng xoáy từ ngoài khung vào thành một cơn lốc nghiêng (đĩa
 * xoáy nhìn chếch — lá phía trước to, sáng, lá phía sau nhỏ, mờ; vài lá rất to lướt sát "ống kính"), kèm vệt gió
 * cong và bụi vàng; xoáy kín màn ở ~0.3–0.9 s (nhịp gốc), rồi bị đẩy toả ra ngoài, giữa màn sạch trước ~1.0 s.
 * Trong lúc lốc che màn: SẮC LÁ ĐỔI (đỏ thắm → cam hổ phách → vàng nắng, xoay theo dropsGone + i + 1) — tán, thảm
 * lá và sương đổi qua lớp nền hoà dần; lá rơi lúc yên lặng đi rồi hiện lại với sắc mới.
 * Nhịp viết theo gốc 1.4 s, CHAM = 1.5 (effect-2d dời mốc).
 * ⚠️ Mốc sát nhau: mỗi mốc tự vẽ cơn lốc của nó (chồng lên nhau, mỗi cơn có hệ số bao riêng về 0); nền hoà theo
 *    chuỗi như hoang-hon-sao (sắc trước mốc sớm nhất còn đang hoà → lần lượt từng mốc) — không nhảy hình.
 * ⚠️ Lá rơi lúc yên đổi sắc ĐÚNG lúc độ che = 1 (q = DOI_SAC), nên không thấy đổi cái rụp.
 * ⚠️ `t` khung đầu có thể hơi âm — mọi chỉ số / phép mod đều ép về dương.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;          // chuyển cảnh chậm lại 1.5 lần
  var NEN_HOA0 = 0.3;      // nền sắc mới bắt đầu hoà (nhịp gốc, giây sau mốc)
  var NEN_HOA = 0.55;      // ... hoà trong chừng ấy giây
  var DOI_SAC = 0.6;       // lá rơi lúc yên đổi sắc ở giây này (độ che = 1)
  var LOC_HET = 2.0;       // cơn lốc tắt hẳn ở giây này
  var DAY_RA = 0.68;       // lốc bắt đầu bị đẩy toả ra

  /* Ba sắc lá: mỗi ô màu = [thân lá, lõi sáng (gần cuống), mép tối] */
  var SAC = [
    { // đỏ thắm
      la: [['#c0161c', '#f06a2a', '#5a0610'], ['#dc3018', '#f7a03a', '#7a1008'], ['#8a0e22', '#d0402a', '#3e0410'], ['#e2581a', '#f8b850', '#8a2408']],
      troi: ['#1e0606', '#3e0e0c', '#32100a', '#180604'], nang: '255, 140, 80', suong: '128, 30, 22', dat: '#2a0806'
    },
    { // cam hổ phách
      la: [['#e85a14', '#fbb048', '#8a2206'], ['#f2801c', '#fdcc60', '#9a3608'], ['#c8301a', '#f4883a', '#5e0e08'], ['#e09a26', '#fbd870', '#7a3a0a']],
      troi: ['#220a06', '#4a1a0c', '#3a140a', '#1c0a04'], nang: '255, 170, 88', suong: '146, 56, 22', dat: '#2e1006'
    },
    { // vàng nắng
      la: [['#eab424', '#fde890', '#8a5a08'], ['#f2cc3a', '#fff0a8', '#9a6a10'], ['#e08a1e', '#fcc860', '#843a08'], ['#c84a1c', '#f69a48', '#601808']],
      troi: ['#200c06', '#4a240e', '#3a1a0a', '#1c0c04'], nang: '255, 204, 112', suong: '146, 82, 26', dat: '#2e1606'
    }
  ];

  function adiff(a, b) {
    var d = (a - b) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return d;
  }

  function mod(v, n) {
    return ((v % n) + n) % n;
  }

  /* ── Hình lá phong: đường viền theo toạ độ cực quanh điểm gặp gân (bán kính 1) ──
     Mỗi thuỳ là một "đỉnh nhọn" g = (1 − |Δθ|/w)^1.25 (có gãy ở đỉnh → mũi nhọn), giữa hai thuỳ là khe tròn bán kính
     rs; răng cưa là sóng tam giác nhỏ chỉ có ở sườn thuỳ. kind 0 = thuỳ sâu thon, kind 1 = thuỳ bầu. */
  function hinhLa(kind) {
    var rs = kind ? 0.4 : 0.27;
    var lob = kind
      ? [[0, 1, 0.74], [1.04, 0.92, 0.68], [-1.04, 0.92, 0.68], [2.1, 0.55, 0.55], [-2.1, 0.55, 0.55]]
      : [[0, 1, 0.6], [1.1, 0.88, 0.56], [-1.1, 0.88, 0.56], [2.2, 0.52, 0.5], [-2.2, 0.52, 0.5]];
    var pts = [];
    var N = 260;
    for (var i = 0; i < N; i++) {
      var th = i / N * TAU;
      var r = rs;
      var gm = 0;
      var Lm = 0;
      for (var k = 0; k < lob.length; k++) {
        var phi = -Math.PI / 2 + lob[k][0];
        var g = Math.max(0, 1 - Math.abs(adiff(th, phi)) / lob[k][2]);
        var v = rs + (lob[k][1] - rs) * Math.pow(g, 1.25);
        if (v > r) { r = v; gm = g; Lm = lob[k][1]; }
      }
      // răng cưa ở sườn thuỳ (không ở mũi, không ở khe)
      var f = th / 0.105;
      var tri = 1 - 2 * Math.abs(f - Math.floor(f) - 0.5);
      r += Math.pow(tri, 3) * 0.075 * Lm * Math.sin(Math.PI * Math.min(1, gm * 1.15)) * (gm > 0.06 ? 1 : 0);
      pts.push([Math.cos(th) * r, Math.sin(th) * r]);
    }
    var tips = lob.map(function (l) {
      var phi = -Math.PI / 2 + l[0];
      return [Math.cos(phi) * l[1], Math.sin(phi) * l[1], phi, l[1]];
    });
    return { pts: pts, tips: tips };
  }

  function duongVien(g, pts) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
  }

  function hexRgb(c) {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }

  function tron(c1, c2, k) {
    var a = hexRgb(c1);
    var b = hexRgb(c2);
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * k) + ', ' + Math.round(a[1] + (b[1] - a[1]) * k) + ', ' +
      Math.round(a[2] + (b[2] - a[2]) * k) + ')';
  }

  /** Sprite một lá phong (S×S, điểm gặp gân ở (0.5S, 0.56S)). mau = [thân, lõi, mép]; trai = mặt trái lá (nhạt, gân nổi). */
  function veLa(S, hinh, mau, trai, rand) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var R = S * 0.43;
    var than = trai ? tron(mau[0], '#f0b890', 0.2) : mau[0];
    var loi = trai ? tron(mau[1], '#fbd8b0', 0.18) : mau[1];
    var mep = trai ? tron(mau[2], mau[0], 0.45) : mau[2];
    g.translate(S * 0.5, S * 0.56);
    g.scale(R, R);
    // cuống lá
    g.strokeStyle = tron(mau[2], '#3a1a08', 0.3);
    g.lineCap = 'round';
    g.lineWidth = 0.045;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(0.02, 0.32, 0.1, 0.56);
    g.stroke();

    duongVien(g, hinh.pts);
    var gr = g.createRadialGradient(0, 0.02, 0, 0, 0, 1);
    gr.addColorStop(0, loi);
    gr.addColorStop(0.42, than);
    gr.addColorStop(1, mep);
    g.fillStyle = gr;
    g.fill();

    g.save();
    duongVien(g, hinh.pts);
    g.clip();
    // mặt gấp theo gân: mỗi thuỳ một nửa tối, nửa kia hơi sáng → lá có khối
    for (var k = 0; k < hinh.tips.length; k++) {
      var tp = hinh.tips[k];
      var phi = tp[2];
      g.fillStyle = trai ? 'rgba(60, 20, 0, .08)' : 'rgba(40, 0, 0, .16)';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(tp[0] * 1.1, tp[1] * 1.1);
      g.lineTo(Math.cos(phi + 0.55) * 1.3, Math.sin(phi + 0.55) * 1.3);
      g.closePath();
      g.fill();
      g.fillStyle = trai ? 'rgba(255, 240, 210, .08)' : 'rgba(255, 220, 150, .07)';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(tp[0] * 1.1, tp[1] * 1.1);
      g.lineTo(Math.cos(phi - 0.55) * 1.3, Math.sin(phi - 0.55) * 1.3);
      g.closePath();
      g.fill();
    }
    // đốm nâu thu (vài lá)
    var so = Math.floor(rand() * 3);
    for (k = 0; k < so; k++) {
      var a = rand() * TAU;
      var rr = 0.3 + rand() * 0.4;
      var sp = g.createRadialGradient(Math.cos(a) * rr, Math.sin(a) * rr, 0, Math.cos(a) * rr, Math.sin(a) * rr, 0.08 + rand() * 0.08);
      sp.addColorStop(0, 'rgba(70, 24, 6, .4)');
      sp.addColorStop(1, 'rgba(70, 24, 6, 0)');
      g.fillStyle = sp;
      g.fillRect(-1.2, -1.2, 2.4, 2.4);
    }
    // mép tối dày phía trong viền
    duongVien(g, hinh.pts);
    g.strokeStyle = trai ? 'rgba(90, 30, 10, .22)' : 'rgba(50, 4, 4, .38)';
    g.lineWidth = 0.1;
    g.stroke();
    // gân chính + gân phụ
    var gan = trai ? 'rgba(255, 238, 205, .75)' : 'rgba(255, 214, 150, .5)';
    var ganToi = trai ? 'rgba(120, 50, 20, .35)' : 'rgba(60, 6, 4, .3)';
    g.lineCap = 'round';
    for (k = 0; k < hinh.tips.length; k++) {
      tp = hinh.tips[k];
      // bóng gân (lệch nhẹ) rồi gân sáng → gân nổi
      g.strokeStyle = ganToi;
      g.lineWidth = 0.035;
      g.beginPath();
      g.moveTo(0.012, 0.012);
      g.lineTo(tp[0] * 0.93 + 0.012, tp[1] * 0.93 + 0.012);
      g.stroke();
      g.strokeStyle = gan;
      g.lineWidth = 0.022;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(tp[0] * 0.93, tp[1] * 0.93);
      g.stroke();
      g.lineWidth = 0.011;
      for (var b = 0; b < 3; b++) {
        var tt = 0.28 + b * 0.22;
        var bx = tp[0] * tt;
        var by = tp[1] * tt;
        var dl = tp[3] * (0.3 - b * 0.05);
        for (var sd = -1; sd <= 1; sd += 2) {
          var ga = tp[2] + sd * 0.62;
          g.beginPath();
          g.moveTo(bx, by);
          g.quadraticCurveTo(bx + Math.cos(tp[2]) * dl * 0.4, by + Math.sin(tp[2]) * dl * 0.4,
            bx + Math.cos(ga) * dl, by + Math.sin(ga) * dl);
          g.stroke();
        }
      }
    }
    g.restore();
    // viền mảnh
    duongVien(g, hinh.pts);
    g.strokeStyle = trai ? 'rgba(110, 40, 14, .4)' : 'rgba(40, 2, 2, .55)';
    g.lineWidth = 0.014;
    g.stroke();
    return c;
  }

  /** Vẽ một sprite lá với xoay + lật (lat = cos góc lật: < 0 là mặt trái). */
  function datLa(ctx, sp, x, y, size, rot, lat) {
    var c = Math.cos(rot);
    var s = Math.sin(rot);
    var k = size / sp.width;
    var sx = Math.max(0.06, Math.abs(lat)) * k;
    ctx.setTransform(c * sx, s * sx, -s * k, c * k, x, y);
    ctx.drawImage(sp, -sp.width * 0.5, -sp.height * 0.56);
  }

  /* ── Thân cây ── */
  function veThan(g, x, y0, y1, w0, w1, cong, mau, vien, rand, H) {
    var n = 24;
    var trai = [];
    var phai = [];
    for (var i = 0; i <= n; i++) {
      var k = i / n;
      var y = y0 + (y1 - y0) * k;
      var ww = w0 + (w1 - w0) * k;
      ww *= 1 + Math.pow(Math.max(0, k - 0.86) / 0.14, 2) * 0.45;   // gốc loe
      var cx = x + Math.sin(k * 2.4 + cong) * w1 * 0.25 * cong;
      trai.push([cx - ww / 2, y]);
      phai.push([cx + ww / 2, y]);
    }
    g.save();
    g.beginPath();
    g.moveTo(trai[0][0], trai[0][1]);
    for (i = 1; i <= n; i++) g.lineTo(trai[i][0], trai[i][1]);
    for (i = n; i >= 0; i--) g.lineTo(phai[i][0], phai[i][1]);
    g.closePath();
    var lg = g.createLinearGradient(x - w1 * 0.6, 0, x + w1 * 0.6, 0);
    lg.addColorStop(0, mau[0]);
    lg.addColorStop(0.3, mau[1]);
    lg.addColorStop(0.75, mau[0]);
    lg.addColorStop(1, mau[2]);
    g.fillStyle = lg;
    g.fill();
    if (vien) {
      // vỏ cây: vạch dọc ngắn so le
      g.clip();
      for (i = 0; i < 90; i++) {
        var by = y0 + rand() * (y1 - y0);
        var bx = x + (rand() - 0.5) * w1;
        g.strokeStyle = rand() < 0.6 ? 'rgba(0, 0, 0, .28)' : 'rgba(255, 190, 140, .07)';
        g.lineWidth = Math.max(1, w1 * (0.015 + rand() * 0.03));
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(bx + (rand() - 0.5) * w1 * 0.05, by + H * (0.02 + rand() * 0.06));
        g.stroke();
      }
      g.restore();
      // ánh viền nắng ở mép trái
      g.save();
      g.strokeStyle = vien;
      g.lineWidth = Math.max(1.5, w1 * 0.045);
      g.beginPath();
      g.moveTo(trai[0][0] + w1 * 0.03, trai[0][1]);
      for (i = 1; i <= n; i++) g.lineTo(trai[i][0] + w1 * 0.03, trai[i][1]);
      g.stroke();
      g.restore();
    } else {
      g.restore();
    }
  }

  /* Cành: đường cong thon dần từ (x0,y0) tới (x1,y1) */
  function veCanh(g, x0, y0, x1, y1, mx, my, w, mau) {
    g.strokeStyle = mau;
    g.lineCap = 'round';
    var n = 14;
    for (var i = 0; i < n; i++) {
      var a = i / n;
      var b = (i + 1) / n;
      g.lineWidth = Math.max(1, w * (1 - a * 0.85));
      g.beginPath();
      g.moveTo((1 - a) * (1 - a) * x0 + 2 * a * (1 - a) * mx + a * a * x1, (1 - a) * (1 - a) * y0 + 2 * a * (1 - a) * my + a * a * y1);
      g.lineTo((1 - b) * (1 - b) * x0 + 2 * b * (1 - b) * mx + b * b * x1, (1 - b) * (1 - b) * y0 + 2 * b * (1 - b) * my + b * b * y1);
      g.stroke();
    }
  }

  /* Tia nắng xiên từ nguồn (sx, sy) toả xuống phải */
  function buildTia(W, H, sx, sy, rand, so, portrait) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var D = Math.sqrt(W * W + H * H) * 1.1;
    g.globalCompositeOperation = 'lighter';
    var g0 = portrait ? 0.95 : 0.42;
    var g1 = portrait ? 1.45 : 1.05;
    for (var i = 0; i < so; i++) {
      var a = g0 + rand() * (g1 - g0);
      var rong = 0.012 + rand() * 0.035;
      var lg = g.createLinearGradient(sx, sy, sx + Math.cos(a) * D, sy + Math.sin(a) * D);
      var al = 0.1 + rand() * 0.16;
      lg.addColorStop(0, 'rgba(255, 226, 160, ' + al.toFixed(3) + ')');
      lg.addColorStop(0.45, 'rgba(255, 200, 120, ' + (al * 0.55).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(255, 180, 100, 0)');
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx + Math.cos(a - rong) * D, sy + Math.sin(a - rong) * D);
      g.lineTo(sx + Math.cos(a + rong) * D, sy + Math.sin(a + rong) * D);
      g.closePath();
      g.fill();
    }
    // tia nhạt bớt ở giữa màn (chỗ chữ)
    g.globalCompositeOperation = 'destination-out';
    g.save();
    g.translate(W / 2, H / 2);
    g.scale(portrait ? 1 : 1.5, portrait ? 0.8 : 1);
    var rg = g.createRadialGradient(0, 0, 0, 0, 0, Math.min(W, H) * 0.5);
    rg.addColorStop(0, 'rgba(0, 0, 0, .7)');
    rg.addColorStop(0.6, 'rgba(0, 0, 0, .35)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = rg;
    g.fillRect(-W, -H, W * 2, H * 2);
    g.restore();
    return c;
  }

  E.define('la-phong', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var P = s.portrait;
      var W = Math.round(w);
      var H = Math.round(h);
      var day = 0.55 + s.density * 0.75;
      var i;
      var k;

      /* ── sprite lá: 3 sắc × 4 màu × 2 dáng × 2 mặt ── */
      var S = Math.max(64, Math.min(200, Math.round(u * 16)));
      var hinh = [hinhLa(0), hinhLa(1)];
      s.la = SAC.map(function (sac) {
        return sac.la.map(function (mau) {
          return [0, 1].map(function (kind) {
            return [veLa(S, hinh[kind], mau, false, rand), veLa(S, hinh[kind], mau, true, rand)];
          });
        });
      });

      /* ── hình học cố định của nền (dùng chung 3 sắc) ── */
      var GY = Math.round(h * (P ? 0.855 : 0.83));     // mép trên thảm lá
      s.GY = GY;
      var SUNX = -0.06 * w;
      var SUNY = -0.08 * h;
      var thanXa = [];
      var soXa = P ? 9 : 16;
      for (i = 0; i < soXa; i++) {
        thanXa.push({ x: (i + rand()) / soXa * w, w: u * (0.5 + Math.pow(rand(), 2) * 1.8), c: rand() * 2 - 1, a: 0.25 + rand() * 0.35 });
      }
      var thanGiua = P
        ? [[0.17, 2.4], [0.84, 2.1], [0.3, 1.5], [0.7, 1.6]]
        : [[0.17, 2.6], [0.27, 1.7], [0.74, 2.2], [0.84, 3]];
      var thanGan = P ? [[0.03, 7.5], [0.975, 6.5]] : [[0.035, 7.5], [0.965, 6.6]];
      // cụm lá tán: dày ở mép trên, rủ xuống ở hai bên, giữa trên thưa
      var tan = [];
      var soTan = Math.round((P ? 1100 : 1300) * (0.7 + 0.3 * s.density));
      var day0 = P ? 0.17 : 0.2;
      for (i = 0; i < soTan; i++) {
        var x = rand();
        var bien = Math.min(x, 1 - x);                  // gần mép trái / phải thì rủ thấp hơn
        var sau = day0 * (0.55 + 0.9 * Math.pow(1 - Math.min(1, bien / 0.35), 1.6));
        if (!P && bien > 0.3) sau *= 0.75;
        var y = Math.pow(rand(), 1.7) * sau - 0.03;
        // vài nhánh rủ ở hai bên
        if (rand() < 0.12 && bien < 0.22) y = rand() * (P ? 0.27 : 0.42);
        tan.push({ x: x * w, y: y * h, r: rand() * TAU, z: rand(), m: Math.floor(rand() * 4), d: rand() < 0.5 ? 1 : 0,
          sz: u * (1.6 + rand() * 2.4), lat: 0.45 + rand() * 0.55 });
      }
      tan.sort(function (a, b) { return a.z - b.z; });
      var tham = [];
      var soTham = Math.round((P ? 1300 : 1700) * (0.7 + 0.3 * s.density));
      for (i = 0; i < soTham; i++) {
        var yy = GY + Math.pow(rand(), 0.8) * (h - GY + u * 5) - u * 3.5;
        var sa = Math.max(0, (yy - GY) / (h - GY));
        tham.push({ x: rand() * w, y: yy, r: rand() * TAU, m: Math.floor(rand() * 4), d: rand() < 0.5 ? 1 : 0,
          sz: u * (0.9 + sa * 2.4) * (0.7 + rand() * 0.6), lat: 0.4 + rand() * 0.25, sang: rand() });
      }
      tham.sort(function (a, b) { return a.y - b.y; });
      var canh = [];
      for (i = 0; i < (P ? 6 : 9); i++) {
        var ben = i % 2;
        var gx = thanGan[ben][0] * w;
        var gy = h * (P ? 0.12 + rand() * 0.1 : 0.16 + rand() * 0.2);
        var dx = (ben ? -1 : 1) * w * (0.1 + rand() * (P ? 0.2 : 0.22));
        var ey = h * (rand() * 0.06 - 0.02);
        canh.push([gx, gy, gx + dx, ey, gx + dx * 0.25, ey + (gy - ey) * 0.15, u * (0.9 + rand() * 0.9)]);
      }
      var dom = [];
      for (i = 0; i < 26; i++) dom.push([rand() * w, GY + rand() * (h - GY), u * (4 + rand() * 9), rand()]);
      var randVo = E.hash2;   // vỏ cây dùng cùng một dãy số cho 3 sắc
      var nguon = function (seed) {
        var n = 0;
        return function () { return randVo(seed, n++); };
      };

      s.nen = SAC.map(function (sac, si) {
        var c = E.makeCanvas(W, H);
        var g = c.getContext('2d');
        var lg = g.createLinearGradient(0, 0, 0, h);
        lg.addColorStop(0, sac.troi[0]);
        lg.addColorStop(0.38, sac.troi[1]);
        lg.addColorStop(0.75, sac.troi[2]);
        lg.addColorStop(1, sac.troi[3]);
        g.fillStyle = lg;
        g.fillRect(0, 0, W, H);
        // nắng sau tán ở góc trên trái
        var rg = g.createRadialGradient(SUNX, SUNY, 0, SUNX, SUNY, Math.max(w, h) * 0.95);
        rg.addColorStop(0, 'rgba(' + sac.nang + ', .8)');
        rg.addColorStop(0.22, 'rgba(' + sac.nang + ', .28)');
        rg.addColorStop(0.55, 'rgba(' + sac.nang + ', .05)');
        rg.addColorStop(1, 'rgba(' + sac.nang + ', 0)');
        g.fillStyle = rg;
        g.fillRect(0, 0, W, H);
        // ánh sâu trong rừng (sau hàng cây xa)
        g.save();
        g.translate(w * 0.55, h * 0.62);
        g.scale(1.6, 0.7);
        var dg = g.createRadialGradient(0, 0, 0, 0, 0, Math.min(w, h) * 0.55);
        dg.addColorStop(0, 'rgba(' + sac.suong + ', .5)');
        dg.addColorStop(1, 'rgba(' + sac.suong + ', 0)');
        g.fillStyle = dg;
        g.fillRect(-w, -h, w * 2, h * 2);
        g.restore();
        var r1 = nguon(101);
        // thân xa: mờ trong sương, gần màu trời
        var ms = sac.suong.split(',').map(Number);
        var mx = 'rgba(' + Math.round(ms[0] * 0.45) + ', ' + Math.round(ms[1] * 0.4) + ', ' + Math.round(ms[2] * 0.4) + ', .5)';
        for (i = 0; i < thanXa.length; i++) {
          var tx = thanXa[i];
          g.globalAlpha = tx.a / 0.5;
          veThan(g, tx.x, -h * 0.05, GY + u, tx.w * 0.7, tx.w, tx.c, [mx, mx, mx], null, r1, h);
          g.globalAlpha = 1;
        }
        // sương ấm phủ chân rừng
        var sg = g.createLinearGradient(0, h * 0.35, 0, GY + u * 2);
        sg.addColorStop(0, 'rgba(' + sac.suong + ', 0)');
        sg.addColorStop(1, 'rgba(' + sac.suong + ', .38)');
        g.fillStyle = sg;
        g.fillRect(0, h * 0.35, W, GY - h * 0.35 + u * 2);
        // thân giữa
        for (i = 0; i < thanGiua.length; i++) {
          veThan(g, thanGiua[i][0] * w, -h * 0.05, GY + u * 1.5, thanGiua[i][1] * u * 0.75, thanGiua[i][1] * u, 0.6,
            ['#1e0a06', '#3a1a10', '#140604'], 'rgba(' + sac.nang + ', .22)', r1, h);
        }
        var sg2 = g.createLinearGradient(0, h * 0.55, 0, GY + u * 2);
        sg2.addColorStop(0, 'rgba(' + sac.suong + ', 0)');
        sg2.addColorStop(1, 'rgba(' + sac.suong + ', .22)');
        g.fillStyle = sg2;
        g.fillRect(0, h * 0.55, W, GY - h * 0.55 + u * 2);

        // ── thảm lá ──
        var dat = g.createLinearGradient(0, GY - u * 4, 0, h);
        var dk = (u * 4) / (h - GY + u * 4);
        dat.addColorStop(0, 'rgba(40, 10, 6, 0)');
        dat.addColorStop(dk, sac.dat);
        dat.addColorStop(1, '#120402');
        g.fillStyle = dat;
        g.fillRect(0, GY - u * 4, W, H - GY + u * 4);
        var lt = E.makeCanvas(W, H);
        var gl = lt.getContext('2d');
        var bo = s.la[si];
        for (i = 0; i < tham.length; i++) {
          var lf = tham[i];
          var sp = bo[lf.m][lf.d][lf.sang < 0.25 ? 1 : 0];
          gl.save();
          gl.translate(lf.x, lf.y);
          gl.scale(1, lf.lat);
          gl.rotate(lf.r);
          gl.drawImage(sp, -lf.sz / 2, -lf.sz * 0.56, lf.sz, lf.sz);
          gl.restore();
        }
        // lá xa (gần mép trên thảm) tối + hoà vào sương; lá gần tối dần về đáy
        gl.globalCompositeOperation = 'source-atop';
        var tg = gl.createLinearGradient(0, GY - u, 0, h);
        tg.addColorStop(0, 'rgba(' + sac.suong + ', .5)');
        tg.addColorStop(0.25, 'rgba(50, 8, 4, .25)');
        tg.addColorStop(0.7, 'rgba(20, 4, 2, .3)');
        tg.addColorStop(1, 'rgba(10, 2, 0, .62)');
        gl.fillStyle = tg;
        gl.fillRect(0, GY - u * 5, W, H);
        g.drawImage(lt, 0, 0);
        // đốm nắng loang trên thảm
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (i = 0; i < dom.length; i++) {
          var dm = dom[i];
          var xa = Math.max(0, 1 - Math.abs(dm[0] / w - 0.25) / 0.6);
          g.save();
          g.translate(dm[0], dm[1]);
          g.scale(1, 0.32);
          var dmg = g.createRadialGradient(0, 0, 0, 0, 0, dm[2]);
          dmg.addColorStop(0, 'rgba(' + sac.nang + ', ' + (0.14 + 0.16 * xa * dm[3]).toFixed(3) + ')');
          dmg.addColorStop(1, 'rgba(' + sac.nang + ', 0)');
          g.fillStyle = dmg;
          g.fillRect(-dm[2], -dm[2], dm[2] * 2, dm[2] * 2);
          g.restore();
        }
        g.restore();

        // ── thân gần + cành ──
        var r2 = nguon(202);
        for (i = 0; i < thanGan.length; i++) {
          veThan(g, thanGan[i][0] * w, -h * 0.05, h + u * 2, thanGan[i][1] * u * 0.8, thanGan[i][1] * u, 0.4,
            ['#140604', '#2e140c', '#0c0302'], 'rgba(' + sac.nang + ', .4)', r2, h);
        }
        for (i = 0; i < canh.length; i++) {
          var cb = canh[i];
          veCanh(g, cb[0], cb[1], cb[2], cb[3], cb[4], cb[5], cb[6], '#1a0806');
        }

        // ── tán lá: lớp xa tối → lớp giữa → lớp gần sáng, lá gần nắng ánh vàng ──
        var tc = E.makeCanvas(W, H);
        var gt = tc.getContext('2d');
        var moc = [0.38, 0.72, 1.01];
        var toi = ['rgba(52, 6, 4, .58)', 'rgba(52, 8, 4, .28)', null];
        var j0 = 0;
        for (k = 0; k < 3; k++) {
          for (; j0 < tan.length && tan[j0].z < moc[k]; j0++) {
            var tl = tan[j0];
            datLa(gt, bo[tl.m][tl.d][tl.z < 0.15 ? 1 : 0], tl.x, tl.y, tl.sz * (0.75 + tl.z * 0.5), tl.r, tl.lat);
          }
          gt.setTransform(1, 0, 0, 1, 0, 0);
          if (toi[k]) {
            gt.globalCompositeOperation = 'source-atop';
            gt.fillStyle = toi[k];
            gt.fillRect(0, 0, W, H);
            gt.globalCompositeOperation = 'source-over';
          }
        }
        gt.globalCompositeOperation = 'source-atop';
        var ng = gt.createRadialGradient(SUNX, SUNY, 0, SUNX, SUNY, Math.max(w, h) * 0.6);
        ng.addColorStop(0, 'rgba(' + sac.nang + ', .36)');
        ng.addColorStop(0.5, 'rgba(' + sac.nang + ', .08)');
        ng.addColorStop(1, 'rgba(' + sac.nang + ', 0)');
        gt.fillStyle = ng;
        gt.fillRect(0, 0, W, H);
        // tán xa phía phải / giữa chìm tối hơn chút cho có chiều sâu
        var ng2 = gt.createLinearGradient(0, 0, w, 0);
        ng2.addColorStop(0, 'rgba(20, 4, 2, 0)');
        ng2.addColorStop(1, 'rgba(20, 4, 2, .3)');
        gt.fillStyle = ng2;
        gt.fillRect(0, 0, W, H);
        // bóng tán đổ nhẹ xuống
        g.save();
        g.globalAlpha = 0.5;
        g.filter = 'blur(' + Math.round(u * 0.8) + 'px) brightness(0)';
        g.drawImage(tc, u * 0.4, u * 0.9);
        g.restore();
        g.drawImage(tc, 0, 0);
        return c;
      });

      s.tia = [buildTia(W, H, SUNX, SUNY, rand, P ? 9 : 11, P), buildTia(W, H, SUNX + w * 0.04, SUNY, rand, P ? 8 : 10, P)];

      /* ── bụi vàng trong nắng ── */
      s.bui = E.glow(Math.max(4, u * 0.7), [[0, 'rgba(255, 244, 210, 1)'], [0.25, 'rgba(255, 214, 140, .55)'], [1, 'rgba(255, 190, 110, 0)']]);
      s.quang = E.glow(Math.max(8, u * 3), [[0, 'rgba(255, 230, 170, .55)'], [0.4, 'rgba(255, 190, 110, .18)'], [1, 'rgba(255, 170, 90, 0)']]);
      s.bloom = E.glow(Math.max(20, Math.min(w, h) * 0.55), [[0, 'rgba(255, 196, 110, .5)'], [0.35, 'rgba(255, 150, 70, .2)'], [1, 'rgba(255, 120, 50, 0)']]);
      var bui = [];
      for (i = 0; i < Math.round((P ? 46 : 60) * day); i++) {
        // dọc theo các tia (từ góc trên trái xuống), tránh giữa
        var bt = Math.pow(rand(), 0.8);
        var ba = (P ? 0.95 : 0.42) + rand() * (P ? 0.5 : 0.63);
        var Dd = Math.sqrt(w * w + h * h) * bt;
        var bx2 = SUNX + Math.cos(ba) * Dd;
        var by2 = SUNY + Math.sin(ba) * Dd;
        if (bx2 < 0 || bx2 > w || by2 < 0 || by2 > GY) { i--; continue; }
        bui.push({ x: bx2, y: by2, ph: rand() * TAU, sp: 0.15 + rand() * 0.3, A: u * (1 + rand() * 3), tw: 0.8 + rand() * 1.8, r: 0.5 + rand() * 0.9 });
      }
      s.buiDs = bui;
      var quang = [];
      for (i = 0; i < 22; i++) {
        var qx = Math.pow(rand(), 1.4) * w * 0.8;
        quang.push({ x: qx, y: h * (0.01 + rand() * (P ? 0.13 : 0.18)), ph: rand() * TAU, sp: 0.4 + rand() * 0.9, r: 0.5 + rand() * 0.9 });
      }
      s.quangDs = quang;

      /* ── lá rơi lúc yên: dồn về hai bên ── */
      var roi = [];
      var soRoi = Math.round((P ? 24 : 32) * day);
      for (i = 0; i < soRoi; i++) {
        var lx = rand();
        if (rand() < 0.7) lx = lx < 0.5 ? lx * 0.6 : 0.4 + lx * 0.6;   // đẩy ra hai bên
        var gan2 = rand() < 0.12;
        roi.push({ x: lx * w, y0: rand(), v: u * (2.6 + rand() * 3.4) * (gan2 ? 1.5 : 1), A: u * (2 + rand() * 4), f: 0.35 + rand() * 0.5,
          ph: rand() * TAU, r0: rand() * TAU, rs: (rand() - 0.5) * 0.8, fs: 0.6 + rand() * 1.2, ph2: rand() * TAU,
          sz: u * (gan2 ? 5 + rand() * 2.5 : 2 + rand() * 2.4), m: Math.floor(rand() * 4), d: rand() < 0.5 ? 1 : 0, vx: (rand() - 0.3) * u * 1.2 });
      }
      s.roi = roi;

      /* ── cơn lốc ── */
      var loc = [];
      var soLoc = Math.round(480 * day);
      for (i = 0; i < soLoc; i++) {
        var gan3 = rand() < 0.07;
        loc.push({ rn: Math.sqrt(rand()), a0: rand() * TAU, yn: rand() < 0.5 ? rand() * 2 - 1 : (rand() + rand() - 1), dl: rand() * 0.22,
          sz: gan3 ? 3.4 + rand() * 2.4 : Math.pow(rand(), 1.4) * 1.8, r0: rand() * TAU, rs: (rand() - 0.5) * 9,
          fs: 3 + rand() * 6, ph: rand() * TAU, m: Math.floor(rand() * 4), d: rand() < 0.5 ? 1 : 0, cu: rand() < 0.5 ? 0 : (rand() < 0.5 ? 1 : 2) });
      }
      s.loc = loc;
      var hatLoc = [];
      for (i = 0; i < Math.round(90 * day); i++) {
        hatLoc.push({ rn: Math.sqrt(rand()), a0: rand() * TAU, yn: rand() * 2 - 1, tw: 4 + rand() * 8, ph: rand() * TAU, r: 0.4 + rand() * 0.9 });
      }
      s.hatLoc = hatLoc;
      var gio = [];
      for (i = 0; i < 12; i++) gio.push({ rn: 0.25 + rand() * 0.75, a0: rand() * TAU, yn: (rand() - 0.5) * 0.9, dai: 0.7 + rand() * 0.9 });
      s.gio = gio;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.portrait;
      var i;
      var cx = w / 2;
      var cy = h / 2;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var burst = Math.min(1, s.burst);
      var BW = P ? 0.42 * w : 0.3 * w;
      var BH = P ? 0.22 * h : 0.28 * h;

      /* ── nền: sắc trước mốc sớm nhất còn đang hoà, rồi hoà lần lượt sắc của từng mốc ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < NEN_HOA0 + NEN_HOA) { dau = i; break; }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(s.nen[mod(goc + dau, 3)], 0, 0);
      for (i = dau; i < drops.length; i++) {
        var qa = t - drops[i];
        var ka = E.smooth((qa - NEN_HOA0) / NEN_HOA);
        if (ka <= 0) continue;
        ctx.globalAlpha = ka;
        ctx.drawImage(s.nen[mod(goc + i + 1, 3)], 0, 0);
      }
      ctx.globalAlpha = 1;

      // độ che của lốc (lá rơi lúc yên lặng đi) + số mốc đã qua lúc đổi sắc
      var che = 0;
      var daDoi = 0;
      for (i = 0; i < drops.length; i++) {
        var qc = t - drops[i];
        if (qc <= 0) continue;
        if (qc >= DOI_SAC) daDoi++;
        che = Math.max(che, E.smooth((qc - 0.1) / 0.45) * (1 - E.smooth((qc - 0.9) / 0.5)));
      }
      var sacNay = mod(goc + daDoi, 3);

      /* ── tia nắng thở so le + đốm nắng trên tán + bụi vàng ── */
      ctx.globalCompositeOperation = 'lighter';
      var th1 = 0.55 + 0.3 * Math.sin(t * 0.31) + 0.1 * Math.sin(t * 0.83 + 1);
      var th2 = 0.5 + 0.3 * Math.sin(t * 0.27 + 2.4) + 0.1 * Math.sin(t * 0.71 + 4);
      ctx.globalAlpha = Math.max(0, th1);
      ctx.drawImage(s.tia[0], 0, 0);
      ctx.globalAlpha = Math.max(0, th2);
      ctx.drawImage(s.tia[1], 0, 0);
      var Rq = s.quang.width / 2;
      for (i = 0; i < s.quangDs.length; i++) {
        var qg = s.quangDs[i];
        var nh = 0.5 + 0.5 * Math.sin(t * qg.sp + qg.ph);
        nh = nh * nh * (0.6 + 0.4 * Math.sin(t * qg.sp * 2.3 + qg.ph * 3));
        if (nh < 0.02) continue;
        ctx.globalAlpha = Math.min(1, nh);
        var rq = Rq * qg.r * (0.7 + 0.5 * nh);
        ctx.drawImage(s.quang, qg.x - rq, qg.y - rq, rq * 2, rq * 2);
      }
      var Rb = s.bui.width / 2;
      for (i = 0; i < s.buiDs.length; i++) {
        var b = s.buiDs[i];
        var bx = b.x + Math.sin(t * b.sp + b.ph) * b.A;
        var by = b.y + Math.sin(t * b.sp * 0.7 + b.ph * 2) * b.A * 0.6 - mod(t * u * 0.3 + b.ph * 10, u * 6) + u * 3;
        var lap = 0.5 + 0.5 * Math.sin(t * b.tw + b.ph);
        var dx = Math.abs(bx - cx) / BW;
        var dy = Math.abs(by - cy) / BH;
        var giua = (1 - E.smooth((dx - 0.6) / 0.5)) * (1 - E.smooth((dy - 0.6) / 0.5));
        var ab = (0.25 + 0.75 * lap * lap) * (1 - 0.75 * giua);
        if (ab < 0.03) continue;
        ctx.globalAlpha = ab;
        var rb = Rb * b.r * (0.7 + 0.4 * lap);
        ctx.drawImage(s.bui, bx - rb, by - rb, rb * 2, rb * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      /* ── lá phong rơi chậm ── */
      var boNay = s.la[sacNay];
      var anRoi = 1 - che;
      if (anRoi > 0.01) {
        var span = h + u * 16;
        for (i = 0; i < s.roi.length; i++) {
          var lf = s.roi[i];
          var ly = mod(lf.y0 * span + t * lf.v, span) - u * 8;
          var lx = mod(lf.x + Math.sin(t * lf.f + lf.ph) * lf.A + t * lf.vx + u * 8, w + u * 16) - u * 8;
          var lat = Math.cos(t * lf.fs + lf.ph2);
          var rot = lf.r0 + Math.sin(t * lf.f * 1.3 + lf.ph) * 0.8 + t * lf.rs;
          var ddx = Math.abs(lx - cx) / BW;
          var ddy = Math.abs(ly - cy) / BH;
          var gg = (1 - E.smooth((ddx - 0.65) / 0.45)) * (1 - E.smooth((ddy - 0.65) / 0.45));
          ctx.globalAlpha = anRoi * (1 - 0.5 * gg);
          datLa(ctx, boNay[lf.m][lf.d][lat < 0 ? 1 : 0], lx, ly, lf.sz, rot, lat);
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
      }

      /* ── cơn lốc lá phong của từng mốc ── */
      var RX = w * (P ? 0.78 : 0.6);
      var HY = h * (P ? 0.4 : 0.5);
      var KN = P ? 0.42 : 0.42;    // độ nghiêng đĩa xoáy (elip dẹt)
      for (var di = 0; di < drops.length; di++) {
        var q = t - drops[di];
        if (q <= 0 || q >= LOC_HET) continue;
        var bao = (1 - E.smooth((q - 1.45) / (LOC_HET - 1.45))) * burst;
        if (bao < 0.005) continue;
        var chi = goc + di + 1;
        var boLoc = [s.la[mod(chi, 3)], s.la[mod(chi + 1, 3)], s.la[mod(chi + 2, 3)]];
        var chieu = chi % 2 ? 1 : -1;
        var day = 0.55 * E.smooth((q - DAY_RA) / 0.4) + Math.pow(Math.max(0, q - 0.8) / 0.7, 2) * 1.5;
        var quay = 4.6 * (q - 0.22 * q * q);         // góc quay tích luỹ (tốc độ giảm dần khi tản)
        var xc = cx;
        var yc = cy * (P ? 0.98 : 1.02);
        var sachGiua = E.smooth((q - 0.78) / 0.26);  // mờ lá nằm trong khối chữ khi tản

        // quầng ấm giữa xoáy
        var dinh = E.smooth(q / 0.4) * (1 - E.smooth((q - 0.55) / 0.45));
        if (dinh > 0.01) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = dinh * 0.55 * bao;
          var RB = s.bloom.width / 2 * (1 + q * 0.6);
          ctx.drawImage(s.bloom, xc - RB * (P ? 1 : 1.4), yc - RB, RB * 2 * (P ? 1 : 1.4), RB * 2);
          ctx.globalCompositeOperation = 'source-over';
        }

        // vệt gió cong (vẽ phía sau lá)
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        for (i = 0; i < s.gio.length; i++) {
          var gi = s.gio[i];
          var vao = 1 + 1.0 * (1 - E.smooth(q / 0.55));
          var rr = ((0.12 + 0.88 * gi.rn) * vao + day) * RX;
          var ag = gi.a0 + chieu * quay * (0.9 / (0.3 + gi.rn));
          var ae = E.smooth(q / 0.25) * (1 - E.smooth((q - 0.55) / 0.6)) * bao;
          if (ae < 0.01) continue;
          var gy0 = yc + gi.yn * HY;
          ctx.lineWidth = Math.max(1, u * 0.28);
          for (var sg = 0; sg < 6; sg++) {
            var a1 = ag - chieu * gi.dai * (sg / 6);
            var a2 = ag - chieu * gi.dai * ((sg + 1) / 6);
            ctx.strokeStyle = 'rgba(255, 206, 140, ' + (0.24 * ae * (1 - sg / 6)).toFixed(3) + ')';
            ctx.beginPath();
            ctx.ellipse(xc, gy0, rr, rr * KN, 0, Math.min(a1, a2), Math.max(a1, a2));
            ctx.stroke();
          }
        }
        ctx.globalCompositeOperation = 'source-over';

        // lá: tính vị trí, xếp sau → trước
        var ds = [];
        for (i = 0; i < s.loc.length; i++) {
          var L = s.loc[i];
          var qe = q - L.dl;
          if (qe <= 0) continue;
          var vao2 = 1 + 1.15 * (1 - E.smooth(qe / 0.55));
          var r = ((0.1 + 0.9 * L.rn) * vao2 + day * (1 + 0.3 * L.sz)) * RX;
          var a = L.a0 + chieu * quay * (0.95 / (0.3 + L.rn));
          var sa = Math.sin(a);
          var x = xc + Math.cos(a) * r;
          var y = yc + L.yn * HY * (1 + 0.5 * day) + sa * r * KN;
          var gan = 1 + 0.38 * sa * Math.min(1, r / RX);
          var size = u * (2.2 + 2.8 * L.sz) * gan * (1 + 0.15 * day);
          if (x < -size || x > w + size || y < -size || y > h + size) continue;
          var al = E.smooth(qe / 0.18) * bao * (L.sz > 3 ? 0.97 : 0.66 + 0.34 * (sa * 0.5 + 0.5));
          if (sachGiua > 0) {
            var ex = Math.abs(x - cx) / BW;
            var ey = Math.abs(y - cy) / BH;
            var tr = (1 - E.smooth((ex - 0.75) / 0.4)) * (1 - E.smooth((ey - 0.75) / 0.4));
            al *= 1 - sachGiua * tr;
          }
          if (al < 0.01) continue;
          ds.push([sa + L.sz * 0.6, x, y, size, i, al]);
        }
        ds.sort(function (A, B) { return A[0] - B[0]; });
        for (i = 0; i < ds.length; i++) {
          var D = ds[i];
          var L2 = s.loc[D[4]];
          var lat2 = Math.cos(q * L2.fs + L2.ph);
          var rot2 = L2.r0 + q * L2.rs;
          ctx.globalAlpha = Math.min(1, D[5]);
          datLa(ctx, boLoc[L2.cu][L2.m][L2.d][lat2 < 0 ? 1 : 0], D[1], D[2], D[3], rot2, lat2);
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        // bụi vàng xoáy theo
        ctx.globalCompositeOperation = 'lighter';
        var Rh = s.bui.width / 2;
        for (i = 0; i < s.hatLoc.length; i++) {
          var hl = s.hatLoc[i];
          var rh = ((0.1 + 0.9 * hl.rn) * (1 + 1.1 * (1 - E.smooth(q / 0.55))) + day * 1.2) * RX;
          var ah = hl.a0 + chieu * quay * (1.05 / (0.3 + hl.rn));
          var hx = xc + Math.cos(ah) * rh;
          var hy = yc + hl.yn * HY + Math.sin(ah) * rh * KN;
          if (hx < 0 || hx > w || hy < 0 || hy > h) continue;
          var lp = 0.5 + 0.5 * Math.sin(q * hl.tw + hl.ph);
          var ah2 = E.smooth(q / 0.25) * bao * (0.3 + 0.7 * lp * lp) * (1 - sachGiua * 0.85);
          if (ah2 < 0.02) continue;
          ctx.globalAlpha = Math.min(1, ah2);
          var rh2 = Rh * hl.r * (0.8 + 0.8 * lp);
          ctx.drawImage(s.bui, hx - rh2, hy - rh2, rh2 * 2, rh2 * 2);
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }

      /* ── nệm tối nhẹ sau chữ + tối bốn góc ── */
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(P ? 1 : 1.5, P ? 0.7 : 1);
      var nem = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.min(w, h) * (P ? 0.55 : 0.42));
      nem.addColorStop(0, 'rgba(20, 8, 6, .3)');
      nem.addColorStop(0.6, 'rgba(20, 8, 6, .12)');
      nem.addColorStop(1, 'rgba(20, 8, 6, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(-w, -h, w * 2, h * 2);
      ctx.restore();
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.38, cx, cy, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(10, 3, 2, 0)');
      vig.addColorStop(1, 'rgba(10, 3, 2, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
