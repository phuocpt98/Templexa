/*
 * Mẫu slide ảnh cưới "Sơn Mài Việt" (son-mai) — bản slide ảnh của màn thông tin cùng tên. Nền (ba bức tranh sơn mài đen
 * bóng: hạc và trăng, sen và chuồn chuồn, cá chép và sóng — vàng lá, bạc dát, cẩn vỏ trứng) + chuyển cảnh (lá vàng rơi phủ
 * kín màn rồi vệt mài lướt chéo lộ bức mới) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Mẫu NỀN TỐI: viền khung phát quang vàng ấm. Bảy bố cục lấy ĐỒ SƠN MÀI làm ý chính — khay, hộp, bình phong, tranh treo,
 * tủ; chất liệu son đỏ, đen bóng, VÀNG LÁ (lá vuông có đường nối, mỗi lá một sắc) và CẨN VỎ TRỨNG (mảnh ngà vỡ, khe đen).
 * Mỗi món có VỆT BÓNG SƠN rộng trượt chéo chậm qua mặt như lúc nghiêng tranh dưới đèn.
 *   khay-son    1 ảnh  ảnh nằm trong lòng khay sơn son (vành đỏ, chỉ vàng, bốn góc cẩn vỏ trứng, thành khay đổ bóng); tên đôi
 *                      trên tấm biển sơn đen viền vàng
 *   dia-vang    1 ảnh  khung tròn dát lá vàng: vành lá vàng vuông, chỉ son trong, vài lá vàng rời bay quanh
 *   doi-tranh   2 ảnh  đôi tranh sơn mài treo đinh (dây chữ V), khung đen viền son, triện đỏ ở góc (khổ dọc: so le trên dưới)
 *   hop-son     3 ảnh  hộp sơn mài nắp mở: ảnh lớn trong lòng nắp, hai ảnh trong hai ô thân hộp, bản lề vàng, khoá đồng
 *   binh-phong  4 ảnh  bình phong bốn tấm (khổ dọc: hai bình phong hai tấm), tấm chẵn lẻ sáng tối như đang gấp khúc
 *   vo-trung    5 ảnh  một ô tròn lớn giữa + bốn ô vuông góc, viền là dải cẩn vỏ trứng giữa hai chỉ vàng
 *   tu-son      6 ảnh  tủ sơn đen sáu ô cửa son (3 × 2, khổ dọc 2 × 3), nắp tủ dát vàng, núm đồng dưới mỗi ảnh
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Vàng lá + vỏ trứng là HAI MẪU LẶP (pattern) vẽ sẵn một lần theo R.u; mỗi khung chỉ fill — rẻ dù diện tích lớn.
 * ⚠️ Mẫu lặp vỏ trứng phải nối khít bốn mép (độ lệch đỉnh lưới tính theo chỉ số MODULO số ô) — không thì lộ đường nối ô.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var VANG = '236, 184, 90';
  var CAM = '200, 96, 40';
  var KEM = '255, 236, 196';
  var SON = '#9e1a16';
  var SON_SANG = '#c83a26';
  var DEN = '#140806';

  /* ───────────── chất liệu vẽ sẵn ───────────── */

  /** Mẫu lặp VÀNG LÁ: lưới 8 × 8 lá vuông, mỗi lá một sắc vàng, đường nối sẫm, vài nếp nhăn sáng tối. */
  function maVang(ctx, R) {
    var k = Math.round(R.u * 10);
    if (R.maVang && R.maVang.k === k) return R.maVang.p;
    var o = Math.max(12, Math.round(R.u * 2.4));
    var T = o * 8;
    var c = K.makeCanvas(T, T);
    var g = c.getContext('2d');
    for (var i = 0; i < 8; i++) {
      for (var j = 0; j < 8; j++) {
        var h = K.hash(i * 13.1 + j * 7.7 + 1);
        var x = i * o;
        var y = j * o;
        var gr = g.createLinearGradient(x, y, x + o, y + o);
        gr.addColorStop(0, 'hsl(' + (38 + h * 6) + ', ' + (62 + h * 14) + '%, ' + (54 + h * 14) + '%)');
        gr.addColorStop(1, 'hsl(' + (36 + h * 5) + ', 60%, ' + (42 + h * 10) + '%)');
        g.fillStyle = gr;
        g.fillRect(x, y, o, o);
        // nếp nhăn: hai nét chéo ngắn, một sáng một sẫm
        g.lineWidth = Math.max(1, o * 0.04);
        g.strokeStyle = 'rgba(255, 240, 190, .45)';
        g.beginPath();
        g.moveTo(x + o * (0.15 + h * 0.3), y + o * 0.2);
        g.lineTo(x + o * (0.5 + h * 0.3), y + o * (0.55 + K.hash(h + 3) * 0.3));
        g.stroke();
        g.strokeStyle = 'rgba(110, 66, 16, .35)';
        g.beginPath();
        g.moveTo(x + o * 0.2, y + o * (0.7 + h * 0.2));
        g.lineTo(x + o * (0.6 + K.hash(h + 5) * 0.3), y + o * 0.45);
        g.stroke();
      }
    }
    g.strokeStyle = 'rgba(96, 56, 14, .55)';
    g.lineWidth = Math.max(1, o * 0.05);
    g.beginPath();
    for (var n = 0; n <= 8; n++) {
      g.moveTo(n * o, 0); g.lineTo(n * o, T);
      g.moveTo(0, n * o); g.lineTo(T, n * o);
    }
    g.stroke();
    R.maVang = { k: k, p: ctx.createPattern(c, 'repeat') };
    return R.maVang.p;
  }

  /** Mẫu lặp CẨN VỎ TRỨNG: lưới 12 × 12 đỉnh lệch (lệch tính theo chỉ số modulo → nối khít), mảnh ngà co lại chừa khe đen. */
  function maVo(ctx, R) {
    var k = Math.round(R.u * 10);
    if (R.maVo && R.maVo.k === k) return R.maVo.p;
    var n = 12;
    var o = Math.max(6, Math.round(R.u * 0.85));
    var T = o * n;
    var c = K.makeCanvas(T, T);
    var g = c.getContext('2d');
    g.fillStyle = '#1a0a06';
    g.fillRect(0, 0, T, T);
    function dinh(i, j) {
      var a = ((i % n) + n) % n;
      var b = ((j % n) + n) % n;
      return [i * o + (K.hash(a * 3.1 + b * 17.3) - 0.5) * o * 0.75, j * o + (K.hash(a * 9.7 + b * 5.9 + 2) - 0.5) * o * 0.75];
    }
    for (var i = 0; i < n; i++) {
      for (var j = 0; j < n; j++) {
        var p = [dinh(i, j), dinh(i + 1, j), dinh(i + 1, j + 1), dinh(i, j + 1)];
        var cx = (p[0][0] + p[1][0] + p[2][0] + p[3][0]) / 4;
        var cy = (p[0][1] + p[1][1] + p[2][1] + p[3][1]) / 4;
        var h = K.hash(i * 5.3 + j * 11.9);
        g.fillStyle = 'hsl(' + (38 + h * 8) + ', ' + (30 + h * 20) + '%, ' + (80 + h * 10) + '%)';
        g.beginPath();
        p.forEach(function (q, m) {
          var x = cx + (q[0] - cx) * 0.84;
          var y = cy + (q[1] - cy) * 0.84;
          if (m) g.lineTo(x, y);
          else g.moveTo(x, y);
        });
        g.closePath();
        g.fill();
      }
    }
    R.maVo = { k: k, p: ctx.createPattern(c, 'repeat') };
    return R.maVo.p;
  }

  /* ───────────── vật liệu & khung ───────────── */

  function hcn(x, y, w, h, r) {
    return function (g) {
      if (r) {
        r = Math.min(r, w / 2, h / 2);
        g.moveTo(x + r, y);
        g.arcTo(x + w, y, x + w, y + h, r);
        g.arcTo(x + w, y + h, x, y + h, r);
        g.arcTo(x, y + h, x, y, r);
        g.arcTo(x, y, x + w, y, r);
        g.closePath();
      } else g.rect(x, y, w, h);
    };
  }

  /** Mặt sơn: son đỏ ('son') hoặc đen bóng ('den') — gradient chéo có ánh nâu đỏ, mép sẫm. */
  function matSon(ctx, x, y, w, h, kieu) {
    var gr = ctx.createLinearGradient(x, y, x + w * 0.6, y + h);
    if (kieu === 'son') {
      gr.addColorStop(0, SON_SANG);
      gr.addColorStop(0.45, SON);
      gr.addColorStop(1, '#5e0c0a');
    } else {
      gr.addColorStop(0, '#2c1410');
      gr.addColorStop(0.5, DEN);
      gr.addColorStop(1, '#241008');
    }
    return gr;
  }

  /** Chỉ vàng mảnh (nét vàng + chỉ sáng) theo hình `ve`. */
  function chiVang(ctx, R, ve, alpha, day) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ve(ctx);
    ctx.lineWidth = Math.max(1.5, R.u * (day || 0.22));
    ctx.strokeStyle = '#d9a447';
    ctx.stroke();
    ctx.lineWidth = Math.max(1, R.u * (day || 0.22) * 0.35);
    ctx.strokeStyle = 'rgba(255, 236, 180, .8)';
    ctx.stroke();
    ctx.restore();
  }

  /** Vệt bóng sơn: dải sáng ấm rộng trượt chéo chậm trong hình `ve`, chu kỳ `ck` giây. */
  function bongSon(ctx, R, ve, x, y, w, h, lt, alpha, ck, pha, manh) {
    var k = ((lt + (pha || 0)) / (ck || 7)) % 1;
    var px = x - w * 0.5 + k * w * 2;
    if (alpha <= 0.01 || px < x - w * 0.45 || px > x + w * 1.45) return;
    ctx.save();
    ctx.beginPath();
    ve(ctx);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    var d = Math.max(w, h) * 0.25;
    var gr = ctx.createLinearGradient(px - d, y, px + d, y + h * 0.5);
    gr.addColorStop(0, 'rgba(255, 220, 150, 0)');
    gr.addColorStop(0.5, 'rgba(255, 220, 150, ' + ((manh || 0.12) * alpha).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(255, 220, 150, 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  /**
   * Một tấm sơn mài có ảnh: bóng đổ → khung (mặt 'son' / 'den' / 'vang' / 'vo', dày `v`) → chỉ vàng hai mép → ảnh → viền
   * phát quang mảnh → vệt bóng sơn. (x, y, w, h) là ô ảnh; khung bọc ra ngoài `v`.
   */
  function tam(ctx, R, slot, x, y, w, h, v, kieu, lt, dur, a, opt) {
    if (a <= 0.01) return;
    opt = opt || {};
    var u = R.u;
    var bo = opt.bo || u * 0.5;
    var ngoai = hcn(x - v, y - v, w + v * 2, h + v * 2, bo + v * 0.4);
    var trong = hcn(x, y, w, h, bo);
    S.quang(ctx, R, x + w / 2, y + h / 2, Math.max(w, h) * 1.15, a * 0.55);
    ctx.save();
    ctx.globalAlpha = a;
    // bóng đổ xuống dưới (thành khay / bề dày tấm)
    ctx.fillStyle = 'rgba(0, 0, 0, .55)';
    ctx.beginPath();
    hcn(x - v + u * 0.4, y - v + u * 1.1, w + v * 2, h + v * 2, bo + v * 0.4)(ctx);
    ctx.fill();
    ctx.beginPath();
    ngoai(ctx);
    if (kieu === 'vang') ctx.fillStyle = maVang(ctx, R);
    else if (kieu === 'vo') ctx.fillStyle = maVo(ctx, R);
    else ctx.fillStyle = matSon(ctx, x - v, y - v, w + v * 2, h + v * 2, kieu);
    ctx.fill();
    ctx.restore();
    if (opt.goc) gocVo(ctx, R, x - v, y - v, w + v * 2, h + v * 2, v, a);
    chiVang(ctx, R, ngoai, a, 0.2);
    chiVang(ctx, R, hcn(x - u * 0.45, y - u * 0.45, w + u * 0.9, h + u * 0.9, bo + u * 0.3), a, 0.18);
    S.anh(ctx, R, slot, trong, x, y, w, h, lt, dur, a);
    S.vien(ctx, R, trong, a, 0.4);
    bongSon(ctx, R, ngoai, x - v, y - v, w + v * 2, h + v * 2, lt, a, opt.ck || 7, slot.index * 1.3);
  }

  /** Bốn góc cẩn vỏ trứng trên vành khung: hình vuông vỏ trứng viền chỉ vàng, có quả trám son ở giữa. */
  function gocVo(ctx, R, x, y, w, h, v, a) {
    var u = R.u;
    var s = v * 0.62;
    var m = (v - s) / 2;
    [[x + m, y + m], [x + w - m - s, y + m], [x + m, y + h - m - s], [x + w - m - s, y + h - m - s]].forEach(function (c) {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = maVo(ctx, R);
      ctx.fillRect(c[0], c[1], s, s);
      ctx.fillStyle = SON_SANG;
      ctx.beginPath();
      ctx.moveTo(c[0] + s / 2, c[1] + s * 0.22);
      ctx.lineTo(c[0] + s * 0.78, c[1] + s / 2);
      ctx.lineTo(c[0] + s / 2, c[1] + s * 0.78);
      ctx.lineTo(c[0] + s * 0.22, c[1] + s / 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      chiVang(ctx, R, hcn(c[0], c[1], s, s, 0), a, 0.14);
    });
    void u;
  }

  /** Lá vàng rời bay lượn: lá vuông nhỏ lật (co ngang theo cos), trôi vòng quanh tâm (cx, cy) bán kính rx × ry. */
  function laBay(ctx, R, cx, cy, rx, ry, lt, alpha, so, seed) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    var p = maVang(ctx, R);
    for (var i = 0; i < so; i++) {
      var h = K.hash(seed + i * 3.3);
      var g = h * TAU + lt * (0.06 + h * 0.05) * (i % 2 ? 1 : -1);
      var x = cx + Math.cos(g) * rx * (1 + 0.08 * Math.sin(lt * 0.5 + i));
      var y = cy + Math.sin(g) * ry * (1 + 0.08 * Math.cos(lt * 0.4 + i)) + Math.sin(lt * 0.9 + i * 2) * u;
      var s = u * (0.9 + h * 0.9);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(lt * 0.4 + h * 6);
      ctx.scale(Math.cos(lt * (1 + h) + i), 1);
      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = p;
      ctx.fillRect(-s / 2, -s / 2, s, s);
      ctx.restore();
    }
    ctx.restore();
  }

  /** Tên đôi trên tấm biển sơn đen viền chỉ vàng hai lớp (nền tranh có hoa văn vàng, chữ cần mặt phẳng tối để nổi). */
  function tenBien(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var u = R.u;
    var cap = R.text({ text: names, font: R.fonts.name, size: u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    var en = K.enter(lt, tre - 0.25, 1.1) * K.leave(lt, dur, 0.8);
    if (en <= 0.01) return;
    var w = Math.min(cap.width, R.W * 0.82) + u * 7;
    var h = cap.height + u * 2.4;
    ctx.save();
    ctx.globalAlpha = en;
    ctx.beginPath();
    hcn(x - w / 2, y - h / 2, w, h, u * 0.8)(ctx);
    ctx.fillStyle = matSon(ctx, x - w / 2, y - h / 2, w, h, 'den');
    ctx.fill();
    ctx.restore();
    chiVang(ctx, R, hcn(x - w / 2, y - h / 2, w, h, u * 0.8), en, 0.2);
    chiVang(ctx, R, hcn(x - w / 2 + u * 0.6, y - h / 2 + u * 0.6, w - u * 1.2, h - u * 1.2, u * 0.4), en, 0.1);
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre);
    ctx.restore();
  }

  /** Lối vào: món đồ hạ xuống `u·2.5` trong 1,1 giây. */
  function ha(R, lt, tre) {
    return (1 - K.easeOut((lt - 0.2 - (tre || 0)) / 1.1)) * R.u * 2.5;
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* KHAY SƠN: ảnh trong lòng khay sơn son, vành đỏ chỉ vàng, bốn góc cẩn vỏ trứng; tên đôi trên biển sơn đen. */
    'khay-son': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var v = u * 4;
      var w = P ? W * 0.7 : W * 0.54;
      var h = P ? w * 1.22 : H * 0.6;
      var x = W / 2 - w / 2;
      var y = (P ? H * 0.1 : H * 0.1) + v - ha(R, lt, 0);
      var a = S.hien(lt, dur);
      // thành khay: một dải son sẫm dày dưới đáy cho ra bề dày
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = '#4a0a08';
      ctx.beginPath();
      hcn(x - v, y - v + u * 1.4, w + v * 2, h + v * 2, u * 2.2)(ctx);
      ctx.fill();
      ctx.restore();
      tam(ctx, R, slot, x, y, w, h, v, 'son', lt, dur, a, { goc: true, bo: u * 0.6, ck: 6 });
      tenBien(ctx, R, W / 2, P ? y + h + v + H * 0.07 : H * 0.905, lt, dur, 1.4);
    },

    /* KHUNG TRÒN DÁT VÀNG: ảnh tròn trong vành lá vàng, chỉ son bên trong, lá vàng rời bay quanh. */
    'dia-vang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var r = P ? W * 0.37 : H * 0.36;
      var v = u * 4.2;
      var cx = W / 2;
      var cy = (P ? H * 0.45 : H * 0.5) - ha(R, lt, 0);
      var a = S.hien(lt, dur);
      if (a <= 0.01) return;
      S.quang(ctx, R, cx, cy, (r + v) * 2.3, a * 0.8);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(0, 0, 0, .55)';
      ctx.beginPath();
      ctx.arc(cx + u * 0.4, cy + u * 1.2, r + v, 0, TAU);
      ctx.fill();
      ctx.fillStyle = maVang(ctx, R);
      ctx.beginPath();
      ctx.arc(cx, cy, r + v, 0, TAU);
      ctx.fill();
      // chỉ son ôm lòng
      ctx.strokeStyle = SON_SANG;
      ctx.lineWidth = u * 0.7;
      ctx.beginPath();
      ctx.arc(cx, cy, r + u * 0.55, 0, TAU);
      ctx.stroke();
      ctx.restore();
      chiVang(ctx, R, S.tron(cx, cy, r + v), a, 0.2);
      S.anh(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
      S.vien(ctx, R, S.tron(cx, cy, r), a, 0.4);
      // ánh vàng chạy vòng: một cung sáng rộng trượt quanh vành
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var g0 = lt * 0.45;
      ctx.lineWidth = v * 0.8;
      ctx.lineCap = 'round';
      for (var i = 0; i < 4; i++) {
        ctx.strokeStyle = 'rgba(255, 226, 150, ' + (0.06 * a * (4 - i)).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(cx, cy, r + v * 0.5, g0 - 0.12 * (i + 1), g0 + 0.12 * (i + 1));
        ctx.stroke();
      }
      ctx.restore();
      bongSon(ctx, R, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, a, 7, 1, 0.08);
      laBay(ctx, R, cx, cy, (r + v) * 1.22, (r + v) * 1.12, lt, a * K.smooth((lt - 0.8) / 1), 9, slot.index * 3 + 1);
    },

    /* ĐÔI TRANH TREO: hai tranh sơn mài treo đinh bằng dây chữ V, khung đen viền son, triện đỏ ở góc dưới phải. */
    'doi-tranh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.39, 0.07, 0.68, 0.34], [0.61, 0.53, 0.68, 0.34]]                  // [cx, đỉnh khung, w (phần W), h (phần H)]
        : [[0.29, 0.15, 0.3, 0.68], [0.71, 0.15, 0.3, 0.68]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var tre = i * 0.18;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var v = u * 2.6;
        var cx = c[0] * W;
        var w = c[2] * W - v * 2;
        var h = c[3] * H - v * 2;
        var dinh = c[1] * H - u * 4.5;
        var y = c[1] * H + v;
        var x = cx - w / 2;
        ctx.save();
        ctx.translate(cx, dinh);
        ctx.rotate(Math.sin(lt * 0.7 + i * 2.2) * 0.008);
        ctx.translate(-cx, -dinh - ha(R, lt, tre));
        // dây treo chữ V + đinh đồng
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = '#b0803a';
        ctx.lineWidth = Math.max(1.5, u * 0.2);
        ctx.beginPath();
        ctx.moveTo(x + w * 0.18, y - v + u * 0.4);
        ctx.lineTo(cx, dinh);
        ctx.lineTo(x + w * 0.82, y - v + u * 0.4);
        ctx.stroke();
        ctx.fillStyle = '#e8b050';
        ctx.beginPath();
        ctx.arc(cx, dinh, u * 0.6, 0, TAU);
        ctx.fill();
        ctx.restore();
        tam(ctx, R, slot, x, y, w, h, v, 'den', lt, dur, a, { bo: u * 0.3, ck: 8 });
        // dải son trong khung đen
        chiVang(ctx, R, hcn(x - v * 0.55, y - v * 0.55, w + v * 1.1, h + v * 1.1, u * 0.4), a, 0.12);
        // triện đỏ vuông góc dưới phải, nằm trên khung
        var ts = v * 0.7;
        ctx.save();
        ctx.globalAlpha = a * 0.95;
        ctx.fillStyle = '#b8261c';
        ctx.fillRect(x + w - ts * 1.2, y + h + (v - ts) / 2, ts, ts);
        ctx.strokeStyle = 'rgba(255, 220, 190, .7)';
        ctx.lineWidth = Math.max(1, u * 0.08);
        ctx.strokeRect(x + w - ts * 1.2 + ts * 0.18, y + h + (v - ts) / 2 + ts * 0.18, ts * 0.64, ts * 0.64);
        ctx.restore();
        ctx.restore();
      });
    },

    /* HỘP SƠN MÀI NẮP MỞ: ảnh lớn trong lòng nắp dựng đứng, hai ảnh trong hai ô thân hộp; bản lề vàng, khoá đồng, chân hộp. */
    'hop-son': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var bw = P ? W * 0.88 : W * 0.5;                                  // bề ngang hộp
      var nh = P ? H * 0.36 : H * 0.47;                                  // cao nắp
      var th = P ? H * 0.3 : H * 0.36;                                   // cao thân
      var gap = u * 1.2;
      var x0 = W / 2 - bw / 2;
      var y0 = (H - nh - th - gap - u * 2) / 2;
      var aH = S.hien(lt, dur) * K.smooth((lt - 0.1) / 0.5);
      var v = u * 3;
      // nắp: khung đen viền vỏ trứng, ảnh 1 trong lòng
      var a0 = S.hien(lt, dur);
      var dy = ha(R, lt, 0);
      ctx.save();
      ctx.translate(0, -dy);
      tam(ctx, R, s.slots[0], x0 + v, y0 + v, bw - v * 2, nh - v * 2, v, 'vo', lt, dur, a0, { bo: u * 0.4, ck: 7 });
      chiVang(ctx, R, hcn(x0 + v * 0.45, y0 + v * 0.45, bw - v * 0.9, nh - v * 0.9, u * 0.5), a0, 0.12);
      ctx.restore();
      // bản lề: dải vàng lá giữa nắp và thân
      var yb = y0 + nh;
      ctx.save();
      ctx.globalAlpha = aH;
      ctx.fillStyle = maVang(ctx, R);
      ctx.fillRect(x0 - u * 0.6, yb, bw + u * 1.2, gap + u * 0.6);
      ctx.restore();
      // thân hộp: mặt son, hai ô ảnh
      var ty = yb + gap + u * 0.6;
      ctx.save();
      ctx.globalAlpha = aH;
      ctx.fillStyle = 'rgba(0, 0, 0, .55)';
      ctx.fillRect(x0 + u * 0.4, ty + u * 1.1, bw, th);
      ctx.fillStyle = matSon(ctx, x0, ty, bw, th, 'son');
      ctx.fillRect(x0, ty, bw, th);
      // chân hộp
      ctx.fillStyle = '#2a1008';
      ctx.fillRect(x0 + u * 1.2, ty + th, u * 3.2, u * 1.6);
      ctx.fillRect(x0 + bw - u * 4.4, ty + th, u * 3.2, u * 1.6);
      ctx.restore();
      chiVang(ctx, R, hcn(x0, ty, bw, th, 0), aH, 0.2);
      var m = u * 2.2;
      var cw = (bw - m * 3) / 2;
      var ch = th - m * 2;
      [1, 2].forEach(function (k, j) {
        var tre = 0.15 + j * 0.12;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var x = x0 + m + j * (cw + m);
        var y = ty + m;
        var tr = hcn(x, y, cw, ch, u * 0.4);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = 'rgba(0, 0, 0, .5)';
        ctx.beginPath();
        hcn(x - u * 0.3, y - u * 0.3, cw + u * 0.6, ch + u * 0.6, u * 0.5)(ctx);
        ctx.fill();
        ctx.restore();
        S.anh(ctx, R, s.slots[k], tr, x, y, cw, ch, lt, dur, a);
        chiVang(ctx, R, hcn(x - u * 0.3, y - u * 0.3, cw + u * 0.6, ch + u * 0.6, u * 0.5), a, 0.16);
        S.vien(ctx, R, tr, a, 0.35);
      });
      // khoá đồng giữa bản lề
      ctx.save();
      ctx.globalAlpha = aH;
      var kx = W / 2;
      var ky = yb + gap / 2 + u * 0.3;
      var gr = ctx.createRadialGradient(kx - u * 0.5, ky - u * 0.5, 0, kx, ky, u * 2);
      gr.addColorStop(0, '#fff0c0');
      gr.addColorStop(0.4, '#e0a848');
      gr.addColorStop(1, '#7a4a14');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.ellipse(kx, ky, u * 2, u * 1.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#3a1a08';
      ctx.beginPath();
      ctx.arc(kx, ky - u * 0.2, u * 0.35, 0, TAU);
      ctx.fill();
      ctx.fillRect(kx - u * 0.15, ky - u * 0.2, u * 0.3, u * 0.8);
      ctx.restore();
      bongSon(ctx, R, hcn(x0, ty, bw, th, 0), x0, ty, bw, th, lt, aH, 7, 3, 0.1);
    },

    /* BÌNH PHONG: bốn tấm sơn mài đứng cạnh nhau, chẵn lẻ sáng tối như đang gấp khúc; khổ dọc hai bình phong hai tấm. */
    'binh-phong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var gap = u * 0.5;
      var day = P ? 2 : 1;                                              // số dãy bình phong
      var moi = 4 / day;                                                 // tấm mỗi dãy
      var tw = P ? W * 0.43 : W * 0.205;
      var th = P ? H * 0.38 : H * 0.74;
      var v = u * 2.2;
      var chan = u * 2.4;
      var ytop = P ? [H * 0.07, H * 0.52] : [H * 0.09];
      s.slots.forEach(function (slot, i) {
        var d = Math.floor(i / moi);
        var k = i % moi;
        var tre = i * 0.14;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var x = W / 2 - (tw * moi + gap * (moi - 1)) / 2 + k * (tw + gap);
        var y = ytop[d] - ha(R, lt, tre);
        // đỉnh tấm: diềm vàng lá cong; chân tấm: hai chân gỗ đen
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = '#1e0a06';
        ctx.fillRect(x + u * 0.8, y + th, u * 2, chan);
        ctx.fillRect(x + tw - u * 2.8, y + th, u * 2, chan);
        ctx.restore();
        tam(ctx, R, slot, x + v, y + v, tw - v * 2, th - v * 2, v, i % 2 ? 'den' : 'son', lt, dur, a, { bo: u * 0.2, ck: 9 });
        // gấp khúc: tấm lẻ hơi tối, tấm chẵn sáng mép trái (phủ cả tấm)
        ctx.save();
        var gr = ctx.createLinearGradient(x, 0, x + tw, 0);
        if (k % 2) {
          gr.addColorStop(0, 'rgba(0, 0, 0, ' + (0.32 * a).toFixed(3) + ')');
          gr.addColorStop(1, 'rgba(0, 0, 0, ' + (0.08 * a).toFixed(3) + ')');
        } else {
          gr.addColorStop(0, 'rgba(255, 220, 160, ' + (0.06 * a).toFixed(3) + ')');
          gr.addColorStop(1, 'rgba(0, 0, 0, ' + (0.16 * a).toFixed(3) + ')');
        }
        ctx.fillStyle = gr;
        ctx.fillRect(x, y, tw, th);
        // bản lề vàng giữa hai tấm
        if (k) {
          ctx.globalAlpha = a;
          ctx.fillStyle = '#e0a848';
          [0.18, 0.82].forEach(function (f) { ctx.fillRect(x - gap - u * 0.25, y + th * f - u * 0.9, gap + u * 0.5, u * 1.8); });
        }
        ctx.restore();
        // diềm vàng lá trên đỉnh
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = maVang(ctx, R);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + tw / 2, y - u * 2.4, x + tw, y);
        ctx.lineTo(x + tw, y + u * 0.6);
        ctx.lineTo(x, y + u * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });
    },

    /* NĂM Ô CẨN VỎ TRỨNG: ô tròn lớn giữa + bốn ô vuông ở bốn góc, viền là dải vỏ trứng giữa hai chỉ vàng. */
    'vo-trung': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var v = u * 2.4;
      var o = P
        ? [[0.255, 0.14], [0.745, 0.14], [0.255, 0.86], [0.745, 0.86]]
        : [[0.15, 0.26], [0.85, 0.26], [0.15, 0.74], [0.85, 0.74]];
      var gw = P ? W * 0.33 : W * 0.19;
      var gh = P ? H * 0.17 : H * 0.3;
      s.slots.forEach(function (slot, i) {
        var tre = i ? 0.15 + i * 0.1 : 0;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var dy = ha(R, lt, tre);
        if (i === 0) {
          var r = P ? W * 0.35 : H * 0.31;
          var cx = W / 2;
          var cy = H / 2 - dy;
          S.quang(ctx, R, cx, cy, (r + v) * 2.2, a * 0.7);
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = 'rgba(0, 0, 0, .55)';
          ctx.beginPath();
          ctx.arc(cx + u * 0.4, cy + u * 1.1, r + v, 0, TAU);
          ctx.fill();
          ctx.fillStyle = maVo(ctx, R);
          ctx.beginPath();
          ctx.arc(cx, cy, r + v, 0, TAU);
          ctx.fill();
          ctx.restore();
          chiVang(ctx, R, S.tron(cx, cy, r + v), a, 0.24);
          chiVang(ctx, R, S.tron(cx, cy, r + u * 0.3), a, 0.2);
          S.anh(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
          S.vien(ctx, R, S.tron(cx, cy, r), a, 0.4);
          bongSon(ctx, R, S.tron(cx, cy, r + v), cx - r - v, cy - r - v, (r + v) * 2, (r + v) * 2, lt, a, 7, 0, 0.08);
          return;
        }
        var c = o[i - 1];
        tam(ctx, R, slot, c[0] * W - gw / 2, c[1] * H - gh / 2 - dy, gw, gh, v, 'vo', lt, dur, a, { bo: u * 0.4, ck: 8 });
      });
    },

    /* TỦ SƠN: tủ sơn đen sáu ô cửa son (3 × 2, khổ dọc 2 × 3), nắp tủ dát vàng, núm đồng dưới mỗi ảnh. */
    'tu-son': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cot = P ? 2 : 3;
      var hang = P ? 3 : 2;
      var tw = P ? W * 0.88 : W * 0.8;
      var th = P ? H * 0.78 : H * 0.8;
      var x0 = W / 2 - tw / 2;
      var y0 = H / 2 - th / 2 + (P ? 0 : u * 0.8);
      var aT = S.hien(lt, dur) * K.smooth((lt - 0.1) / 0.5);
      var m = u * 2;
      // thân tủ đen + nắp vàng lá + chân
      if (aT > 0.01) {
        S.quang(ctx, R, W / 2, H / 2, Math.max(tw, th) * 1.05, aT * 0.6);
        ctx.save();
        ctx.globalAlpha = aT;
        ctx.fillStyle = 'rgba(0, 0, 0, .55)';
        ctx.fillRect(x0 + u * 0.5, y0 + u * 1.2, tw, th);
        ctx.fillStyle = matSon(ctx, x0, y0, tw, th, 'den');
        ctx.fillRect(x0, y0, tw, th);
        ctx.fillStyle = maVang(ctx, R);
        ctx.fillRect(x0 - u * 1.2, y0 - u * 2.2, tw + u * 2.4, u * 2.2);
        ctx.fillStyle = '#1e0a06';
        ctx.fillRect(x0 + u * 1.5, y0 + th, u * 3, u * 1.8);
        ctx.fillRect(x0 + tw - u * 4.5, y0 + th, u * 3, u * 1.8);
        ctx.restore();
        chiVang(ctx, R, hcn(x0, y0, tw, th, 0), aT, 0.22);
        chiVang(ctx, R, hcn(x0 + m * 0.45, y0 + m * 0.45, tw - m * 0.9, th - m * 0.9, 0), aT, 0.1);
      }
      var cw = (tw - m * (cot + 1)) / cot;
      var chh = (th - m * (hang + 1)) / hang;
      s.slots.forEach(function (slot, i) {
        var c = i % cot;
        var r = Math.floor(i / cot);
        var tre = 0.15 + i * 0.08;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var x = x0 + m + c * (cw + m);
        var y = y0 + m + r * (chh + m);
        var v = u * 1.1;
        var nut = u * 2.4;                                               // chừa chỗ núm dưới ảnh
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = matSon(ctx, x, y, cw, chh, 'son');
        ctx.fillRect(x, y, cw, chh);
        ctx.restore();
        chiVang(ctx, R, hcn(x, y, cw, chh, 0), a, 0.14);
        var tr = hcn(x + v, y + v, cw - v * 2, chh - v * 2 - nut, u * 0.3);
        S.anh(ctx, R, slot, tr, x + v, y + v, cw - v * 2, chh - v * 2 - nut, lt, dur, a);
        chiVang(ctx, R, tr, a, 0.12);
        // núm đồng
        ctx.save();
        ctx.globalAlpha = a;
        var nx = x + cw / 2;
        var ny = y + chh - v - nut / 2;
        var gr = ctx.createRadialGradient(nx - u * 0.3, ny - u * 0.3, 0, nx, ny, u * 0.9);
        gr.addColorStop(0, '#fff0c0');
        gr.addColorStop(0.5, '#d89a40');
        gr.addColorStop(1, '#6a3a10');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(nx, ny, u * 0.85, 0, TAU);
        ctx.fill();
        ctx.restore();
        bongSon(ctx, R, hcn(x, y, cw, chh, 0), x, y, cw, chh, lt, a, 8, i * 0.4, 0.1);
      });
    }
  };

  S.dinh('son-mai', {
    effect: 'son-mai',
    mau: [VANG, CAM, KEM],
    nen: ['#140806', '#1c0c08', '#100604'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fff3dc',
      inkSoft: '#ecd2a6',
      accent: '#e8b050',
      accentDeep: '#f0c070',
      line: '220, 170, 80',
      metal: [[0, '#fff0c8'], [0.35, '#f0c070'], [0.65, '#c88a34'], [1, '#fff3dc']],
      shine: '255, 236, 196',
      textGlow: 'rgba(232, 176, 80, .4)',
      textHalo: 'rgba(16, 6, 4, .92)',
      paper: '#1c0c08',
      paperStroke: 'rgba(232, 176, 80, .5)',
      printRadius: 0.3,
      blank: '#24100a',
      blankLine: '232, 176, 80',
      blankText: '255, 243, 220',
      blankLabel: '236, 210, 166',
      shadow: 'rgba(4, 2, 0, .85)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'diamond',
      portrait: 'circle',
      vignette: '8, 4, 2',
      wash: '28, 12, 8'
    }
  });
})(window);
