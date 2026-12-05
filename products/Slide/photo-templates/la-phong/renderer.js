/*
 * Mẫu slide ảnh cưới "Mùa Lá Phong" (la-phong) — bản slide ảnh của màn thông tin cùng tên (đợt 6 "trưng bày ảnh KHỔ LỚN",
 * 2026-11-11). Nền (rừng phong thu đỏ nâu, nắng xiên qua tán, lá rơi, thảm lá) + chuyển cảnh (cơn lốc lá phong xoáy kín màn
 * rồi tản, sắc lá đổi) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Điểm bán: ẢNH TO như phòng trưng bày, khung là ĐỒ GỖ PHONG + GIẤY thủ công (không phát quang, không hình tròn / tim):
 *   tranh-lon  1 ảnh  khung gỗ phong mảnh chỉ vàng, ảnh gần tràn màn (ngang: cao 82% màn), chùm lá đậu hai góc chéo
 *   polaroid   1 ảnh  tấm polaroid cỡ lớn dán hai mẩu băng giấy, nghiêng nhẹ, lá phong ép trên dải giấy đáy
 *   gia-ve     1 ảnh  bức tranh căng trên giá vẽ gỗ ba chân; tấm biển gỗ treo dưới gờ giá khắc tên đôi
 *   bang-ghim  2 ảnh  hai ảnh in viền trắng ghim đinh đồng lên tấm bảng ván gỗ, lá phong ghim giữa (dọc: trên dưới)
 *   khung-doi  2 ảnh  khung đôi gỗ phong nối bằng bản lề đồng, ảnh nằm trong bìa giấy kem (dọc: trên dưới)
 *   so-ep-la   3 ảnh  cuốn sổ ảnh mở đôi: trang trái 1 ảnh lớn, trang phải 2 ảnh, góc dán ảnh + lá phong ép
 *   treo-canh  4 ảnh  bốn khung gỗ treo ruy băng nhung đỏ thả từ tán phong, đung đưa (dọc: lưới 2 × 2)
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định. Mọi tấm có VỆT NẮNG xiên (từ góc trên trái, đúng hướng nắng của
 * nền) trôi chậm qua mặt ảnh.
 *
 * ⚠️ CỠ TỪNG TẤM ẢNH (K.slotScale): mọi tấm — bóng, khung, ảnh, trang trí của tấm đó — vẽ trong boc(), phóng quanh TÂM
 *    khung. Riêng ruy băng treo kéo dài lên tận ngoài màn nên thu nhỏ vẫn không hở đầu dây.
 * ⚠️ Nghiêng / đung đưa = xoay CẢ tấm (khung + ảnh) góc rất nhỏ; ảnh luôn drawCover trong hộp chữ nhật → không méo.
 * ⚠️ Lá phong vẽ sẵn thành ảnh nhỏ (4 sắc) một lần trong setup, mỗi khung chỉ drawImage — vật trang trí chỉ nằm ở mép /
 *    góc ngoài khung, không lấn vào vùng 30–55% chiều cao ảnh (chỗ mặt người).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var NANG = '255, 178, 96';
  var CAM = '226, 96, 44';
  var KEM = '255, 236, 214';
  // sắc lá (lấy từ bảng SAC của màn thông tin): [thân lá, lõi sáng gần cuống, mép tối]
  var SAC_LA = [
    ['#c0161c', '#f06a2a', '#5a0610'],
    ['#e85a14', '#fbb048', '#8a2206'],
    ['#e09a26', '#fbd870', '#7a3a0a'],
    ['#8a0e22', '#d0402a', '#3e0410']
  ];

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* ── Lá phong (ảnh vẽ sẵn) ─────────────────────────────────────────────── */

  function adiff(a, b) {
    var d = (a - b) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return d;
  }

  /** Viền lá phong 5 thuỳ theo toạ độ cực (góc tính từ phương đứng lên, bán kính 1), răng cưa ở sườn thuỳ. */
  function vienLa() {
    var thuy = [[0, 1, 0.5], [0.98, 0.86, 0.46], [-0.98, 0.86, 0.46], [1.95, 0.52, 0.42], [-1.95, 0.52, 0.42]];
    var rs = 0.27;
    var pts = [];
    for (var i = 0; i < 150; i++) {
      var th = i / 150 * TAU;
      var r = rs;
      var gm = 0;
      thuy.forEach(function (l) {
        var d = Math.abs(adiff(th, l[0]));
        if (d < l[2]) {
          var g = Math.pow(1 - d / l[2], 1.3);
          var rr = rs + (l[1] - rs) * g;
          if (rr > r) { r = rr; gm = g; }
        }
      });
      // răng cưa: sóng tam giác nhỏ, chỉ ở sườn thuỳ (không ở mũi, không ở khe)
      if (gm > 0.12 && gm < 0.88) {
        var s = (th * 30 / TAU * 5) % 1;
        r += 0.035 * (s < 0.5 ? s * 2 : 2 - s * 2);
      }
      pts.push(Math.sin(th) * r, -Math.cos(th) * r);
    }
    return { pts: pts, tip: thuy };
  }

  /** Một ảnh lá 128 px: thân gradient (lõi sáng → mép tối), nửa lá gấp theo gân tối hơn, gân chính + cuống. */
  function veLa(sac, hinh) {
    var c = K.makeCanvas(128, 128);
    var g = c.getContext('2d');
    var ox = 64;
    var oy = 60;
    var s = 52;
    var duong = function () {
      g.beginPath();
      for (var i = 0; i < hinh.pts.length; i += 2) {
        var x = ox + hinh.pts[i] * s;
        var y = oy + hinh.pts[i + 1] * s;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.closePath();
    };
    // cuống lá
    g.strokeStyle = sac[2];
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(ox, oy);
    g.quadraticCurveTo(ox + 2, oy + s * 0.4, ox - 3, oy + s * 0.66);
    g.stroke();
    duong();
    var rg = g.createRadialGradient(ox, oy + 4, 2, ox, oy, s * 1.05);
    rg.addColorStop(0, sac[1]);
    rg.addColorStop(0.5, sac[0]);
    rg.addColorStop(1, sac[2]);
    g.fillStyle = rg;
    g.fill();
    // nửa trái gấp theo gân → tối hơn một chút (lá có khối)
    g.save();
    duong();
    g.clip();
    g.fillStyle = 'rgba(30, 4, 0, .2)';
    hinh.tip.forEach(function (l) {
      var x1 = ox + Math.sin(l[0]) * l[1] * s;
      var y1 = oy - Math.cos(l[0]) * l[1] * s;
      var x2 = ox + Math.sin(l[0] - l[2]) * s;
      var y2 = oy - Math.cos(l[0] - l[2]) * s;
      g.beginPath();
      g.moveTo(ox, oy);
      g.lineTo(x1, y1);
      g.lineTo(x2, y2);
      g.closePath();
      g.fill();
    });
    g.restore();
    // gân: từ cuống tới mũi từng thuỳ + gân phụ ngắn
    g.strokeStyle = 'rgba(255, 220, 160, .45)';
    g.lineWidth = 1.3;
    g.beginPath();
    hinh.tip.forEach(function (l) {
      var x1 = ox + Math.sin(l[0]) * l[1] * s * 0.94;
      var y1 = oy - Math.cos(l[0]) * l[1] * s * 0.94;
      g.moveTo(ox, oy);
      g.lineTo(x1, y1);
      for (var k = 0.35; k < 0.8; k += 0.22) {
        var mx = ox + (x1 - ox) * k;
        var my = oy + (y1 - oy) * k;
        var dl = s * 0.13 * (1 - k);
        g.moveTo(mx, my);
        g.lineTo(mx + Math.sin(l[0] + 0.7) * dl, my - Math.cos(l[0] + 0.7) * dl);
        g.moveTo(mx, my);
        g.lineTo(mx + Math.sin(l[0] - 0.7) * dl, my - Math.cos(l[0] - 0.7) * dl);
      }
    });
    g.stroke();
    return c;
  }

  /** Một lá ở (x, y), cỡ d, xoay rot (sắc i % 4). */
  function la(ctx, R, i, x, y, d, rot, alpha) {
    if (alpha <= 0.01) return;
    var c = R.laAnh[((i % 4) + 4) % 4];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.drawImage(c, -d / 2, -d * 0.47, d, d);
    ctx.restore();
  }

  /** Chùm 3 lá đậu ở góc (x, y), toả theo hướng `huong` (rad), đung đưa nhẹ. */
  function chumLa(ctx, R, x, y, d, huong, lt, alpha, seed) {
    for (var i = 0; i < 3; i++) {
      var g = huong + (i - 1) * 0.62;
      var dd = d * (i === 1 ? 1 : 0.78);
      var lac = Math.sin(lt * (0.8 + i * 0.17) + seed + i * 1.9) * 0.06;
      la(ctx, R, seed + i, x + Math.sin(g) * dd * 0.32, y - Math.cos(g) * dd * 0.32, dd, g + lac, alpha);
    }
  }

  /* ── Hàm bọc cỡ từng tấm ──────────────────────────────────────────────── */

  /** Phóng quanh tâm (cx, cy) theo hệ số cỡ của slot, rồi (nếu có) xoay `rot` quanh điểm (qx, qy); gọi ve() bên trong. */
  function boc(ctx, R, slot, cx, cy, rot, qx, qy, ve) {
    var k = K.slotScale ? K.slotScale(R, slot) : 1;
    ctx.save();
    if (k !== 1) { ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy); }
    if (rot) { ctx.translate(qx, qy); ctx.rotate(rot); ctx.translate(-qx, -qy); }
    ve();
    ctx.restore();
  }

  /* ── Ảnh, bóng, nắng ─────────────────────────────────────────────────── */

  /** Bóng đổ mềm dưới một tấm chữ nhật: 4 lớp tối nở dần (rẻ, không cần shadowBlur). */
  function bong(ctx, R, x, y, w, h, alpha) {
    var u = R.u;
    ctx.save();
    ctx.fillStyle = '#0c0302';
    for (var i = 3; i >= 0; i--) {
      var n = u * (0.35 + i * 0.55);
      ctx.globalAlpha = alpha * (0.1 + (3 - i) * 0.05);
      K.roundRectPath(ctx, x - n, y - n + u * 0.9, w + n * 2, h + n * 2, n);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Vệt nắng xiên từ góc trên trái trôi chậm qua hộp (x, y, w, h) — đã nằm trong vùng cắt của ảnh. f: 0..1 vị trí. */
  function nangXien(ctx, x, y, w, h, f, alpha) {
    if (alpha <= 0.01) return;
    var th = 0.62;                                 // tia nắng xuống phải ~35°
    var sn = Math.sin(th);
    var cs = Math.cos(th);
    var dai = w * sn + h * cs;
    var gr = ctx.createLinearGradient(x + w, y, x + w - sn * dai, y + cs * dai);
    var dung = function (k, a) { gr.addColorStop(clamp01(k), 'rgba(' + NANG + ', ' + a.toFixed(3) + ')'); };
    dung(0, 0);
    dung(f - 0.13, 0);
    dung(f - 0.03, 0.2 * alpha);
    dung(f, 0.26 * alpha);
    dung(f + 0.05, 0.12 * alpha);
    dung(f + 0.12, 0);
    dung(f + 0.2, 0);
    dung(f + 0.235, 0.1 * alpha);
    dung(f + 0.27, 0);
    dung(1, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  /** Ảnh của slot trong hộp chữ nhật (x, y, w, h): drawCover + ken burns + vệt nắng + mép trong tối nhẹ (ảnh lún vào khung). */
  function anhIn(ctx, R, slot, x, y, w, h, lt, dur, alpha, lech, boNang) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, x, y, w, h, K.kenBurns(slot.index, lt, dur, 0.05));
    else K.drawBlank(ctx, R, x, y, w, h, slot);
    if (!boNang) nangXien(ctx, x, y, w, h, 0.14 + 0.72 * clamp01(lt / dur) + (lech || 0), alpha);
    ctx.strokeStyle = 'rgba(20, 6, 2, .26)';
    ctx.lineWidth = u * 0.9;
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  /** Vệt nắng phủ CẢ tấm (khung + ảnh) để tia nắng chạy liền từ gỗ sang ảnh — gọi sau khi vẽ khung. */
  function nangHop(ctx, x, y, w, h, lt, dur, alpha, lech) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    nangXien(ctx, x, y, w, h, 0.14 + 0.72 * clamp01(lt / dur) + (lech || 0), alpha);
    ctx.restore();
  }

  /* ── Gỗ phong ────────────────────────────────────────────────────────── */

  function tuGiac(ctx, a) {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(a[2], a[3]);
    ctx.lineTo(a[4], a[5]);
    ctx.lineTo(a[6], a[7]);
    ctx.closePath();
  }

  /**
   * Khung gỗ phong vát góc quanh ô (x, y, w, h), bản rộng b: bốn thanh ghép mộng chéo, thanh trên bắt nắng sáng nhất,
   * thanh dưới tối nhất (đổ khối như gờ gỗ thật), một đường sống gờ sáng, vân gỗ chạy dọc thanh, chỉ vàng sát ảnh.
   * toi: 0 = gỗ phong mật ong, 1 = gỗ óc chó sẫm.
   */
  function khungGo(ctx, R, x, y, w, h, b, alpha, toi) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var X0 = x - b;
    var Y0 = y - b;
    var X1 = x + w + b;
    var Y1 = y + h + b;
    var m = toi ? [[148, 92, 52], [112, 66, 34], [88, 50, 26], [64, 34, 16]] : [[232, 170, 104], [202, 138, 76], [160, 98, 50], [124, 72, 34]];
    var rgb = function (c, k) { return 'rgb(' + Math.round(c[0] * k) + ', ' + Math.round(c[1] * k) + ', ' + Math.round(c[2] * k) + ')'; };
    ctx.save();
    ctx.globalAlpha = alpha;
    var thanh = [
      [[X0, Y0, X1, Y0, x + w, y, x, y], 0, Y0, 0, y, m[0]],              // trên
      [[X0, Y0, x, y, x, y + h, X0, Y1], X0, 0, x, 0, m[1]],              // trái
      [[x + w, y, X1, Y0, X1, Y1, x + w, y + h], x + w, 0, X1, 0, m[2]],  // phải
      [[x, y + h, x + w, y + h, X1, Y1, X0, Y1], 0, y + h, 0, Y1, m[3]]   // dưới
    ];
    thanh.forEach(function (t) {
      tuGiac(ctx, t[0]);
      var gr = ctx.createLinearGradient(t[1], t[2], t[3], t[4]);
      gr.addColorStop(0, rgb(t[5], 0.86));
      gr.addColorStop(0.42, rgb(t[5], 1.08));
      gr.addColorStop(1, rgb(t[5], 0.72));
      ctx.fillStyle = gr;
      ctx.fill();
    });
    ctx.lineJoin = 'miter';
    // vân gỗ: vài đường mảnh chạy dọc các thanh
    ctx.strokeStyle = 'rgba(60, 26, 8, .22)';
    ctx.lineWidth = Math.max(1, u * 0.06);
    ctx.beginPath();
    [0.22, 0.5, 0.78].forEach(function (k) {
      var n = b * k;
      ctx.rect(X0 + n, Y0 + n, w + (b - n) * 2, h + (b - n) * 2);
    });
    ctx.stroke();
    // sống gờ bắt nắng + đường ghép mộng chéo ở bốn góc
    ctx.strokeStyle = 'rgba(255, 224, 170, ' + (toi ? 0.22 : 0.4) + ')';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.strokeRect(X0 + b * 0.36, Y0 + b * 0.36, w + b * 1.28, h + b * 1.28);
    ctx.strokeStyle = 'rgba(40, 16, 4, .45)';
    ctx.lineWidth = Math.max(1, u * 0.07);
    ctx.beginPath();
    ctx.moveTo(X0, Y0); ctx.lineTo(x, y);
    ctx.moveTo(X1, Y0); ctx.lineTo(x + w, y);
    ctx.moveTo(X1, Y1); ctx.lineTo(x + w, y + h);
    ctx.moveTo(X0, Y1); ctx.lineTo(x, y + h);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(30, 10, 2, .7)';
    ctx.strokeRect(X0, Y0, X1 - X0, Y1 - Y0);
    // chỉ vàng sát mép ảnh
    var cv = Math.max(1.5, u * 0.2);
    var gv = ctx.createLinearGradient(x, y, x + w, y + h);
    gv.addColorStop(0, '#fbe3a4');
    gv.addColorStop(0.5, '#c8913e');
    gv.addColorStop(1, '#f4d388');
    ctx.strokeStyle = gv;
    ctx.lineWidth = cv;
    ctx.strokeRect(x - cv / 2, y - cv / 2, w + cv, h + cv);
    ctx.restore();
  }

  /** Bìa giấy kem (passe-partout) bản m quanh ô ảnh, có đường cắt vát sáng ở mép trong. */
  function biaGiay(ctx, R, x, y, w, h, m, alpha) {
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    var gr = ctx.createLinearGradient(x - m, y - m, x + w + m, y + h + m);
    gr.addColorStop(0, '#f6eadb');
    gr.addColorStop(1, '#dcc6a8');
    ctx.fillStyle = gr;
    ctx.fillRect(x - m, y - m, w + m * 2, h + m * 2);
    ctx.strokeStyle = 'rgba(255, 250, 240, .95)';
    ctx.lineWidth = Math.max(1.5, u * 0.22);
    ctx.strokeRect(x - u * 0.11, y - u * 0.11, w + u * 0.22, h + u * 0.22);
    ctx.restore();
  }

  /** Đinh ghim đồng đầu tròn ở (x, y). */
  function ghim(ctx, R, x, y, r, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.5;
    ctx.fillStyle = '#100402';
    ctx.beginPath();
    ctx.arc(x + r * 0.35, y + r * 0.55, r * 1.05, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = alpha;
    var rg = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    rg.addColorStop(0, '#fff0c0');
    rg.addColorStop(0.45, '#d8a248');
    rg.addColorStop(1, '#6a4010');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /** Mẩu băng giấy (washi) dài `dai`, rộng `rong`, tâm (x, y), xoay rot: hai đầu xé răng cưa, kẻ sọc mờ. */
  function bangGiay(ctx, R, x, y, dai, rong, rot, alpha) {
    var rang = 6;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-dai / 2, -rong / 2);
    ctx.lineTo(dai / 2, -rong / 2);
    for (var i = 1; i <= rang; i++) ctx.lineTo(dai / 2 + (i % 2 ? -rong * 0.06 : 0), -rong / 2 + rong * i / rang);
    ctx.lineTo(-dai / 2, rong / 2);
    for (var j = rang - 1; j >= 0; j--) ctx.lineTo(-dai / 2 + (j % 2 ? rong * 0.06 : 0), -rong / 2 + rong * j / rang);
    ctx.closePath();
    ctx.fillStyle = 'rgba(238, 196, 130, .82)';
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = 'rgba(190, 84, 40, .35)';
    ctx.lineWidth = rong * 0.12;
    ctx.beginPath();
    for (var k = -dai / 2; k < dai / 2 + rong; k += rong * 0.55) {
      ctx.moveTo(k, -rong / 2);
      ctx.lineTo(k - rong * 0.5, rong / 2);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** Dải ruy băng nhung đỏ từ (x0, y0) xuống (x1, y1) + nơ ở đầu dưới. */
  function ruyBang(ctx, R, x0, y0, x1, y1, alpha) {
    var u = R.u;
    var r = u * 0.32;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#6a0c10';
    ctx.lineWidth = r * 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(230, 90, 80, .45)';
    ctx.lineWidth = Math.max(1, r * 0.4);
    ctx.beginPath();
    ctx.moveTo(x0 - r * 0.4, y0);
    ctx.lineTo(x1 - r * 0.4, y1);
    ctx.stroke();
    // nơ: hai quai + hai đuôi
    ctx.fillStyle = '#8e1418';
    ctx.strokeStyle = 'rgba(255, 150, 130, .4)';
    ctx.lineWidth = Math.max(1, u * 0.07);
    [-1, 1].forEach(function (s) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(x1 + s * u * 2.2, y1 - u * 1.6, x1 + s * u * 2.6, y1 + u * 0.9, x1, y1);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 + s * u * 1.0, y1 + u * 2.2);
      ctx.lineTo(x1 + s * u * 0.35, y1 + u * 2.0);
      ctx.closePath();
      ctx.fill();
    });
    ctx.fillStyle = '#b42228';
    ctx.beginPath();
    ctx.arc(x1, y1, u * 0.42, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  /** Thanh gỗ tròn (chân giá vẽ) từ (x0, y0) tới (x1, y1), dày d: thân gradient ngang + sống sáng. */
  function thanhGo(ctx, R, x0, y0, x1, y1, d, alpha) {
    var dx = x1 - x0;
    var dy = y1 - y0;
    var L = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / L * d / 2;
    var ny = dx / L * d / 2;
    ctx.save();
    ctx.globalAlpha = alpha;
    tuGiac(ctx, [x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny]);
    var gr = ctx.createLinearGradient(x0 + nx, y0 + ny, x0 - nx, y0 - ny);
    gr.addColorStop(0, '#5a3214');
    gr.addColorStop(0.4, '#b27640');
    gr.addColorStop(1, '#4a280e');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.restore();
  }

  /** Tấm ván gỗ ghép ngang (bảng ghim ảnh) — ván so le sắc độ, khe tối giữa ván, vân gỗ, nẹp viền. */
  function bangVan(ctx, R, x, y, w, h, alpha) {
    var u = R.u;
    var so = Math.max(4, Math.round(h / (u * 6.5)));
    var vh = h / so;
    ctx.save();
    ctx.globalAlpha = alpha;
    K.roundRectPath(ctx, x, y, w, h, u * 0.8);
    ctx.clip();
    for (var i = 0; i < so; i++) {
      var k = 0.85 + 0.2 * K.hash(i * 3.1 + 7);
      var gr = ctx.createLinearGradient(0, y + i * vh, 0, y + (i + 1) * vh);
      gr.addColorStop(0, 'rgb(' + Math.round(150 * k) + ', ' + Math.round(88 * k) + ', ' + Math.round(46 * k) + ')');
      gr.addColorStop(1, 'rgb(' + Math.round(108 * k) + ', ' + Math.round(60 * k) + ', ' + Math.round(30 * k) + ')');
      ctx.fillStyle = gr;
      ctx.fillRect(x, y + i * vh, w, vh);
    }
    ctx.strokeStyle = 'rgba(54, 24, 8, .3)';
    ctx.lineWidth = Math.max(1, u * 0.07);
    ctx.beginPath();
    for (var j = 0; j < so * 3; j++) {
      var yy = y + (Math.floor(j / 3) + 0.2 + 0.6 * K.hash(j * 1.7)) * vh;
      var xa = x + K.hash(j * 2.3) * w * 0.5;
      ctx.moveTo(xa, yy);
      ctx.bezierCurveTo(xa + w * 0.15, yy - u * 0.3, xa + w * 0.3, yy + u * 0.3, xa + w * 0.5, yy);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(30, 10, 2, .75)';
    for (var n = 1; n < so; n++) ctx.fillRect(x, y + n * vh - u * 0.1, w, u * 0.2);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#3a1a08';
    ctx.lineWidth = u * 0.9;
    K.roundRectPath(ctx, x, y, w, h, u * 0.8);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240, 180, 110, .3)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    K.roundRectPath(ctx, x + u * 0.45, y + u * 0.45, w - u * 0.9, h - u * 0.9, u * 0.5);
    ctx.stroke();
    ctx.restore();
  }

  /** Góc dán ảnh kiểu album cũ (tam giác giấy nâu) ở góc (x, y), hướng sx, sy = ±1 (vào trong ảnh). */
  function gocDan(ctx, R, x, y, sx, sy, alpha) {
    var d = R.u * 2.6;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x - sx * d * 0.18, y - sy * d * 0.18);
    ctx.lineTo(x + sx * d, y - sy * d * 0.18);
    ctx.lineTo(x - sx * d * 0.18, y + sy * d);
    ctx.closePath();
    ctx.fillStyle = '#5a2812';
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 190, 130, .45)';
    ctx.lineWidth = Math.max(1, R.u * 0.08);
    ctx.beginPath();
    ctx.moveTo(x + sx * d * 0.92, y - sy * d * 0.1);
    ctx.lineTo(x - sx * d * 0.1, y + sy * d * 0.92);
    ctx.stroke();
    ctx.restore();
  }

  /** Nệm + tấm biển gỗ khắc tên đôi, tâm (x, y), rộng w. Bọc save/restore vì K.put để lại globalAlpha. */
  function bienTen(ctx, R, x, y, w, lt, dur, tre) {
    if (!K.coupleNames(R.data)) return;
    var u = R.u;
    var h = u * 5.6;
    var a = K.enter(lt, tre, 1.1) * K.leave(lt, dur, 0.8);
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = a;
    bong(ctx, R, x - w / 2, y - h / 2, w, h, 0.8);
    var gr = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
    gr.addColorStop(0, '#4a2210');
    gr.addColorStop(1, '#2a1006');
    ctx.globalAlpha = a;
    ctx.fillStyle = gr;
    K.roundRectPath(ctx, x - w / 2, y - h / 2, w, h, u * 0.9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 196, 120, .7)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    K.roundRectPath(ctx, x - w / 2 + u * 0.5, y - h / 2 + u * 0.5, w - u, h - u, u * 0.6);
    ctx.stroke();
    la(ctx, R, 1, x - w / 2 + u * 0.4, y - h / 2 + u * 0.6, u * 3.2, -0.6, a);
    la(ctx, R, 2, x + w / 2 - u * 0.4, y + h / 2 - u * 0.5, u * 2.8, 2.4, a);
    ctx.restore();
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre, R.portrait ? 4.2 : 3.7);
    ctx.restore();
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* TRANH LỚN: ảnh gần tràn màn trong khung gỗ phong mảnh chỉ vàng; chùm lá đậu góc trên trái + góc dưới phải. */
    'tranh-lon': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var a = S.hien(lt, dur);
      var h = P ? W * 0.86 * 1.32 : H * 0.82;
      var w = P ? W * 0.86 : h * 1.45;
      var cx = W / 2;
      var cy = (P ? H * 0.47 : H * 0.5) + (1 - a) * u * 1.5;
      var x = cx - w / 2;
      var y = cy - h / 2;
      var b = u * 1.35;
      boc(ctx, R, slot, cx, cy, 0, 0, 0, function () {
        bong(ctx, R, x - b, y - b, w + b * 2, h + b * 2, a);
        anhIn(ctx, R, slot, x, y, w, h, lt, dur, a, 0, true);
        khungGo(ctx, R, x, y, w, h, b, a, 0);
        nangHop(ctx, x - b, y - b, w + b * 2, h + b * 2, lt, dur, a);
        chumLa(ctx, R, x - b * 0.4, y + h + b * 0.4, u * 6.2, -2.3, lt, a, 1);
        chumLa(ctx, R, x + w + b * 0.4, y + h + b * 0.4, u * 7.6, 2.3, lt, a, 5);
      });
    },

    /* POLAROID: tấm polaroid cỡ lớn nghiêng nhẹ, hai mẩu băng giấy dán góc trên, lá phong ép trên dải giấy đáy. */
    'polaroid': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var a = S.hien(lt, dur);
      var pw = P ? W * 0.8 : H * 0.7 * 1.05;
      var ph = pw / 1.05;
      var b = ph * 0.045;
      var bb = b * 3.4;
      var fw = pw + b * 2;
      var fh = ph + b + bb;
      var cx = W / 2;
      var cy = (P ? H * 0.47 : H * 0.5) + (1 - a) * u * 1.5;
      var X = cx - fw / 2;
      var Y = cy - fh / 2;
      var rot = -0.028 + Math.sin(lt * 0.5 + slot.index) * 0.004;
      boc(ctx, R, slot, cx, cy, rot, cx, cy, function () {
        bong(ctx, R, X, Y, fw, fh, a);
        ctx.save();
        ctx.globalAlpha = a;
        var gr = ctx.createLinearGradient(X, Y, X + fw, Y + fh);
        gr.addColorStop(0, '#fbf4e8');
        gr.addColorStop(1, '#e6d6bc');
        ctx.fillStyle = gr;
        ctx.fillRect(X, Y, fw, fh);
        ctx.restore();
        anhIn(ctx, R, slot, X + b, Y + b, pw, ph, lt, dur, a, 0, true);
        nangHop(ctx, X, Y, fw, fh, lt, dur, a * 0.8);
        // lá phong ép trên dải giấy đáy (hai lá, phẳng, hơi phai)
        la(ctx, R, 0, X + fw - bb * 0.9, Y + fh - bb * 0.5, bb * 0.86, 0.5, a * 0.92);
        la(ctx, R, 2, X + fw - bb * 1.6, Y + fh - bb * 0.42, bb * 0.62, -0.4, a * 0.88);
        bangGiay(ctx, R, X + fw * 0.12, Y + u * 0.2, u * 9, u * 2.4, -0.62, a);
        bangGiay(ctx, R, X + fw * 0.88, Y + u * 0.2, u * 9, u * 2.4, 0.58, a);
        // chùm lá đậu góc dưới trái tấm ảnh
        chumLa(ctx, R, X + u * 0.5, Y + fh - u * 0.5, u * 7, -2.4, lt, a, 9);
      });
    },

    /* GIÁ VẼ: bức tranh căng trên giá vẽ gỗ ba chân đứng trên thảm lá; biển gỗ treo dưới gờ giá khắc tên đôi. */
    'gia-ve': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var a = S.hien(lt, dur);
      var w = P ? W * 0.8 : H * 0.67 * 1.32;
      var h = P ? w * 1.25 : H * 0.67;
      var cx = W / 2;
      var y = (P ? H * 0.1 : H * 0.065) + (1 - a) * u * 1.5;
      var x = cx - w / 2;
      var cy = y + h / 2;
      var san = P ? H * 0.93 : H * 0.985;
      var go = u * 1.3;
      var ten = P ? H * 0.76 : H * 0.875;
      boc(ctx, R, slot, cx, cy, 0, 0, 0, function () {
        // ba chân giá: chân sau giữa, hai chân trước toè ra
        thanhGo(ctx, R, cx, y - u * 3.2, cx, san - u * 2, go * 0.9, a * 0.85);
        thanhGo(ctx, R, cx - w * 0.16, y - u * 2.6, cx - w * 0.44, san, go, a);
        thanhGo(ctx, R, cx + w * 0.16, y - u * 2.6, cx + w * 0.44, san, go, a);
        // dây treo biển tên
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = 'rgba(210, 160, 100, .8)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.17, y + h + go);
        ctx.lineTo(cx - w * 0.17, ten);
        ctx.moveTo(cx + w * 0.17, y + h + go);
        ctx.lineTo(cx + w * 0.17, ten);
        ctx.stroke();
        ctx.restore();
        bong(ctx, R, x, y, w, h, a);
        // mép bên của tấm toan căng (dày, tối) lộ ra phía phải + dưới
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = '#d8c8ae';
        ctx.fillRect(x + u * 0.5, y + u * 0.5, w, h);
        ctx.restore();
        anhIn(ctx, R, slot, x, y, w, h, lt, dur, a);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = 'rgba(255, 244, 226, .55)';
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.strokeRect(x, y, w, h);
        ctx.restore();
        // kẹp trên + gờ đỡ dưới
        thanhGo(ctx, R, cx - u * 2.4, y - u * 0.4, cx + u * 2.4, y - u * 0.4, u * 1.6, a);
        thanhGo(ctx, R, cx - w * 0.56, y + h + go * 0.5, cx + w * 0.56, y + h + go * 0.5, go * 1.25, a);
        chumLa(ctx, R, cx + w * 0.47, y + h + go * 0.2, u * 6, 0.4, lt, a, 3);
      });
      bienTen(ctx, R, cx, ten, P ? W * 0.8 : W * 0.36, lt, dur, 1.4);
    },

    /* BẢNG GHIM: tấm bảng ván gỗ, hai ảnh in viền trắng ghim đinh đồng, nghiêng so le; chiếc lá ghim giữa. Dọc: trên dưới. */
    'bang-ghim': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      if (P) bangVan(ctx, R, W * 0.06, H * 0.1, W * 0.88, H * 0.775, a0);
      else bangVan(ctx, R, W * 0.07, H * 0.1, W * 0.86, H * 0.8, a0);
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.22);
        var w = P ? W * 0.74 : W * 0.38;
        var h = P ? H * 0.33 : H * 0.6;
        var cx = P ? W * (i ? 0.52 : 0.48) : W * (i ? 0.71 : 0.29);
        var cy = (P ? H * (i ? 0.69 : 0.29) : H * (i ? 0.52 : 0.49)) + (1 - a) * u * 1.5;
        var rot = (i ? 0.012 : -0.016) + Math.sin(lt * 0.6 + i * 2) * 0.002;
        var b = u * 0.75;
        var x = cx - w / 2;
        var y = cy - h / 2;
        boc(ctx, R, slot, cx, cy, rot, cx, y, function () {
          bong(ctx, R, x - b, y - b, w + b * 2, h + b * 2, a);
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = '#f8f0e2';
          ctx.fillRect(x - b, y - b, w + b * 2, h + b * 2);
          ctx.restore();
          anhIn(ctx, R, slot, x, y, w, h, lt, dur, a, 0, true);
          nangHop(ctx, x - b, y - b, w + b * 2, h + b * 2, lt, dur, a * 0.85, i * 0.08);
          ghim(ctx, R, cx, y - b * 0.5, u * 0.75, a);
        });
      });
      // lá phong ghim giữa hai ảnh (ngang) / bên phải khe (dọc)
      if (P) {
        la(ctx, R, 0, W * 0.86, H * 0.49, u * 5.4, 0.5, a0);
        ghim(ctx, R, W * 0.86, H * 0.485, u * 0.6, a0);
      } else {
        la(ctx, R, 0, W * 0.5, H * 0.15, u * 5, 0.2, a0);
        ghim(ctx, R, W * 0.5, H * 0.148, u * 0.6, a0);
      }
      chumLa(ctx, R, P ? W * 0.1 : W * 0.08, P ? H * 0.86 : H * 0.88, u * 6.6, -2.6, lt, a0, 11);
    },

    /* KHUNG ĐÔI: hai khung gỗ phong có bìa giấy kem, nối bằng hai bản lề đồng; dọc: xếp trên dưới, bản lề nằm ngang. */
    'khung-doi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.76 : H * 0.68 * 0.74;
      var h = P ? w * 0.8 : H * 0.68;
      var m = u * (P ? 1.6 : 2.2);
      var b = u * (P ? 1.3 : 1.6);
      var khe = u * 0.7;
      var o = (P ? h : w) / 2 + m + b + khe / 2;       // khoảng từ tâm ảnh tới đường bản lề
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.2);
        var dir = i ? 1 : -1;
        var cx = P ? W / 2 : W / 2 + dir * o;
        var cy = (P ? H * 0.48 + dir * o : H * 0.5) + (1 - a) * u * 1.5;
        var x = cx - w / 2;
        var y = cy - h / 2;
        var e = m + b;
        boc(ctx, R, slot, cx, cy, 0, 0, 0, function () {
          bong(ctx, R, x - e, y - e, w + e * 2, h + e * 2, a);
          biaGiay(ctx, R, x, y, w, h, m, a);
          anhIn(ctx, R, slot, x, y, w, h, lt, dur, a, 0, true);
          khungGo(ctx, R, x - m, y - m, w + m * 2, h + m * 2, b, a, 0);
          nangHop(ctx, x - e, y - e, w + e * 2, h + e * 2, lt, dur, a * 0.85, i * 0.1);
          // chùm lá ở góc ngoài: ngang = dưới trái khung trái, dọc = trên phải khung trên
          if (!i) chumLa(ctx, R, P ? x + w + e - b * 0.4 : x - e + b * 0.4, P ? y - e + b * 0.4 : y + h + e - b * 0.4, u * 6.6, P ? 0.7 : -2.4, lt, a, 2);
        });
      });
      // bản lề đồng bắc qua khe (ở 18% và 82% chiều dài cạnh — ngoài vùng mặt người)
      var a1 = S.hien(lt, dur, 0.2);
      ctx.save();
      ctx.globalAlpha = a1;
      [0.18, 0.82].forEach(function (k) {
        var bx = P ? W / 2 - (w / 2 + m + b) + (w + (m + b) * 2) * k : W / 2;
        var by = P ? H * 0.48 : H * 0.5 - (h / 2 + m + b) + (h + (m + b) * 2) * k;
        var lw = P ? u * 3.4 : u * 2.6;
        var lh = P ? u * 2.6 : u * 3.4;
        var gr = ctx.createLinearGradient(bx - lw / 2, by - lh / 2, bx + lw / 2, by + lh / 2);
        gr.addColorStop(0, '#fbe0a0');
        gr.addColorStop(0.5, '#b07a2c');
        gr.addColorStop(1, '#e8c070');
        ctx.fillStyle = gr;
        K.roundRectPath(ctx, bx - lw / 2, by - lh / 2, lw, lh, u * 0.3);
        ctx.fill();
        ctx.fillStyle = '#5a3a10';
        [-1, 1].forEach(function (sg) {
          ctx.beginPath();
          ctx.arc(bx + (P ? sg * lw * 0.28 : 0), by + (P ? 0 : sg * lh * 0.28), u * 0.22, 0, TAU);
          ctx.fill();
        });
      });
      ctx.restore();
    },

    /* SỔ ÉP LÁ: cuốn sổ ảnh bìa da mở đôi; trang trái 1 ảnh lớn, trang phải 2 ảnh, góc dán ảnh, lá phong ép trên trang.
       Dọc: sổ xoay ngang gáy — trang trên 1 ảnh lớn, trang dưới 2 ảnh cạnh nhau. */
    'so-ep-la': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur);
      var bx = P ? W * 0.05 : W * 0.075;
      var by = P ? H * 0.065 : H * 0.075;
      var bw = W - bx * 2;
      var bh = H - by * 2;
      var vien = u * 1.1;
      ctx.save();
      // bìa da nâu
      bong(ctx, R, bx, by, bw, bh, a0);
      ctx.globalAlpha = a0;
      ctx.fillStyle = '#3a1608';
      K.roundRectPath(ctx, bx, by, bw, bh, u * 1.2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(220, 150, 80, .35)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      K.roundRectPath(ctx, bx + u * 0.35, by + u * 0.35, bw - u * 0.7, bh - u * 0.7, u * 0.9);
      ctx.stroke();
      // hai trang giấy, tối dần về phía gáy
      for (var p = 0; p < 2; p++) {
        var px = P ? bx + vien : bx + vien + p * (bw / 2 - vien);
        var py = P ? by + vien + p * (bh / 2 - vien) : by + vien;
        var pw = P ? bw - vien * 2 : bw / 2 - vien;
        var phh = P ? bh / 2 - vien : bh - vien * 2;
        var gr = P
          ? ctx.createLinearGradient(0, p ? py : py + phh, 0, p ? py + phh : py)
          : ctx.createLinearGradient(p ? px : px + pw, 0, p ? px + pw : px, 0);
        gr.addColorStop(0, '#b89a74');
        gr.addColorStop(0.08, '#e4d0b2');
        gr.addColorStop(0.3, '#f2e4cc');
        gr.addColorStop(1, '#eadac0');
        ctx.fillStyle = gr;
        ctx.fillRect(px, py, pw, phh);
      }
      // đường gáy
      ctx.strokeStyle = 'rgba(70, 36, 14, .55)';
      ctx.lineWidth = Math.max(1, u * 0.14);
      ctx.beginPath();
      if (P) { ctx.moveTo(bx + vien, H / 2); ctx.lineTo(W - bx - vien, H / 2); } else { ctx.moveTo(W / 2, by + vien); ctx.lineTo(W / 2, H - by - vien); }
      ctx.stroke();
      ctx.restore();
      // lá phong ép trên trang (ở góc trống, ngoài ảnh)
      if (P) {
        la(ctx, R, 3, bx + vien + u * 2.4, H / 2 - u * 2.4, u * 3.6, -0.5, a0 * 0.9);
        la(ctx, R, 1, W - bx - vien - u * 2.4, H - by - vien - u * 2.2, u * 3.4, 2.6, a0 * 0.9);
      } else {
        la(ctx, R, 3, bx + vien + u * 2.5, H - by - vien - u * 2.3, u * 3.8, -2.4, a0 * 0.9);
        la(ctx, R, 1, W - bx - vien - u * 2.5, by + vien + u * 2.4, u * 3.6, 0.7, a0 * 0.9);
      }
      var o = P
        ? [[W / 2, H * 0.284, W * 0.78, H * 0.36], [W * 0.285, H * 0.715, W * 0.39, H * 0.33], [W * 0.715, H * 0.715, W * 0.39, H * 0.33]]
        : [[W * 0.29, H / 2, W * 0.34, H * 0.66], [W * 0.705, H * 0.305, W * 0.27, H * 0.355], [W * 0.705, H * 0.695, W * 0.27, H * 0.355]];
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, 0.15 + i * 0.18);
        var cx = o[i][0];
        var cy = o[i][1] + (1 - a) * u * 1.2;
        var w = o[i][2];
        var h = o[i][3];
        var x = cx - w / 2;
        var y = cy - h / 2;
        boc(ctx, R, slot, cx, cy, 0, 0, 0, function () {
          ctx.save();
          ctx.globalAlpha = a * 0.45;
          ctx.fillStyle = '#3a1a08';
          ctx.fillRect(x + u * 0.35, y + u * 0.45, w, h);
          ctx.restore();
          anhIn(ctx, R, slot, x, y, w, h, lt, dur, a, i * 0.07);
          gocDan(ctx, R, x, y, 1, 1, a);
          gocDan(ctx, R, x + w, y, -1, 1, a);
          gocDan(ctx, R, x, y + h, 1, -1, a);
          gocDan(ctx, R, x + w, y + h, -1, -1, a);
        });
      });
    },

    /* TREO CÀNH: bốn khung gỗ treo ruy băng nhung thả từ tán phong, đung đưa so le; dọc: lưới 2 × 2 (hàng dưới dây dài
       luồn sau hàng trên). */
    'treo-canh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.39 : W * 0.19;
      var h = P ? H * 0.25 : H * 0.5;
      var b = u * 1.3;
      var o = s.slots.map(function (slot, i) {
        return P
          ? [W * (i % 2 ? 0.735 : 0.265), H * (i < 2 ? 0.3 : 0.7) + (i % 2 ? u * 1.2 : 0)]
          : [W * (0.14 + i * 0.24), H * (i % 2 ? 0.535 : 0.47)];
      });
      // dây: vẽ trước hết để hàng dưới luồn sau hàng trên
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.14);
        var cx = o[i][0];
        var cy = o[i][1] + (1 - a) * u * 2;
        var top = cy - h / 2 - b;
        boc(ctx, R, slot, cx, cy, Math.sin(lt * 0.7 + i * 1.7) * 0.012, cx, -H * 0.1, function () {
          ruyBang(ctx, R, cx, -H * 1.2, cx, top - u * 0.4, a);
        });
      });
      s.slots.forEach(function (slot, i) {
        var a = S.hien(lt, dur, i * 0.14);
        var cx = o[i][0];
        var cy = o[i][1] + (1 - a) * u * 2;
        var x = cx - w / 2;
        var y = cy - h / 2;
        boc(ctx, R, slot, cx, cy, Math.sin(lt * 0.7 + i * 1.7) * 0.012, cx, -H * 0.1, function () {
          bong(ctx, R, x - b, y - b, w + b * 2, h + b * 2, a);
          anhIn(ctx, R, slot, x, y, w, h, lt, dur, a, 0, true);
          khungGo(ctx, R, x, y, w, h, b, a, i % 2);
          nangHop(ctx, x - b, y - b, w + b * 2, h + b * 2, lt, dur, a * 0.85, i * 0.06);
          ruyBang(ctx, R, cx, y - b - u * 1.4, cx, y - b - u * 0.4, a);
          if (i === 0 || i === 3) chumLa(ctx, R, i ? x + w + b * 0.3 : x - b * 0.3, y + h + b * 0.3, u * 5.4, i ? 2.4 : -2.4, lt, a, 13 + i);
        });
      });
    }
  };

  S.dinh('la-phong', {
    effect: 'la-phong',
    mau: [NANG, CAM, KEM],
    nen: ['#1e0606', '#3e0e0c', '#180604'],
    layouts: LAYOUTS,
    setup: function (R) {
      var hinh = vienLa();
      R.laAnh = SAC_LA.map(function (sac) { return veLa(sac, hinh); });
    },
    theme: {
      ink: '#fff2e6',
      inkSoft: '#f0d2bc',
      accent: '#ffb878',
      accentDeep: '#ffd4a0',
      line: '255, 170, 100',
      metal: [[0, '#fff4e0'], [0.32, '#ffd496'], [0.62, '#f0904a'], [1, '#fff0d4']],
      shine: '255, 236, 200',
      textGlow: 'rgba(255, 120, 60, .4)',
      textHalo: 'rgba(20, 8, 6, .92)',
      paper: '#2e1208',
      paperStroke: 'rgba(255, 180, 110, .5)',
      printRadius: 0.3,
      blank: '#3a1a12',
      blankLine: '255, 180, 110',
      blankText: '255, 240, 224',
      blankLabel: '240, 214, 196',
      shadow: 'rgba(14, 4, 2, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'arch',
      vignette: '20, 6, 4',
      wash: '40, 14, 8'
    }
  });
})(window);
