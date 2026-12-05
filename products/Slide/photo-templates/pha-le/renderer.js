/*
 * Mẫu slide ảnh cưới "Kim Cương Pha Lê" (pha-le) — bản slide ảnh của màn thông tin cùng tên. Nền (tím than, kim cương giác
 * cắt 3D trôi xoay, bụi bạc, vệt tán sắc) + chuyển cảnh (đá gom thành viên kim cương khổng lồ, xoay rồi nổ chùm tia cầu vồng)
 * là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Mẫu NỀN TỐI: viền khung phát quang bạc lilac. Bảy bố cục lấy ĐÁ QUÝ GIÁC CẮT làm ý chính — ảnh là mặt đá, quanh mép ảnh
 * là vành mặt giác (tam giác / bậc) nhấp nháy bắt sáng từng mặt, đỉnh giác loé tia bốn cánh, vệt sáng lướt chéo qua mặt đá:
 *   mat-kim-cuong  1 ảnh  kim cương tròn nhìn từ trên: ảnh là mặt bàn bát giác, quanh là 32 mặt giác vương miện; tên đôi dưới
 *   nhan-cuoi      1 ảnh  nhẫn cưới: ảnh là viên đá tròn ngậm sáu chấu, đai bạch kim ôm phía dưới, viền tán sắc xoay chậm
 *   doi-giot       2 ảnh  đôi hoa tai giọt lệ (đầu tròn trên, mũi nhọn dưới) treo móc bạc, đung đưa rất khẽ
 *   lang-tru       3 ảnh  ba viên giác bậc (emerald cut) xếp hàng, tia sáng trắng xuyên qua rồi xoè quạt cầu vồng
 *   bon-asscher    4 ảnh  bốn viên vuông giác bậc (asscher) xếp so le lên xuống (khổ dọc: lưới 2 × 2 so le)
 *   chuoi-da       5 ảnh  chuỗi vòng cổ: năm viên bầu dục viền bạc treo dọc dây chữ V (khổ dọc: dây đôi 3 + 2)
 *   tinh-the       6 ảnh  sáu tinh thể lục giác xếp tổ ong, ánh cầu vồng chạy dọc cạnh
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Mặt giác chỉ nằm ở VÀNH MÉP ảnh (dải hẹp sát cạnh) — không kẻ đường giác cắt ngang mặt người.
 * ⚠️ Đung đưa = xoay CẢ món trang sức (ảnh xoay theo) quanh móc treo, góc rất nhỏ; ảnh vẫn drawCover nên không méo.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var LILAC = '214, 196, 255';
  var TIM = '140, 110, 235';
  var BAC = '250, 246, 255';
  // bảy sắc tán (hồng → tím), nhạt kiểu pastel như chùm tia lúc nổ của màn thông tin
  var CAU_VONG = ['255, 110, 150', '255, 170, 90', '255, 236, 120', '130, 240, 160', '110, 200, 255', '120, 140, 255', '200, 120, 255'];

  /* ───────────── hình học ───────────── */

  /** Độ bắt sáng của một mặt giác: nhấp nháy nhọn (mũ 4) theo thời gian, mỗi mặt một nhịp riêng. */
  function nhap(lt, seed) {
    return Math.pow(0.5 + 0.5 * Math.sin(lt * (0.8 + K.hash(seed) * 0.9) + K.hash(seed + 0.5) * TAU), 4);
  }

  /** Bát giác chữ nhật (viên giác bậc): hộp (x, y, w, h), vạt góc c. Trả mảng điểm [x, y, ...] theo chiều kim đồng hồ. */
  function bat(x, y, w, h, c) {
    return [x + c, y, x + w - c, y, x + w, y + c, x + w, y + h - c, x + w - c, y + h, x + c, y + h, x, y + h - c, x, y + c];
  }

  /** Đa giác đều `n` cạnh tâm (cx, cy), bán kính r, đỉnh đầu ở góc a0. */
  function deu(cx, cy, r, n, a0) {
    var p = [];
    for (var i = 0; i < n; i++) p.push(cx + Math.cos(a0 + i * TAU / n) * r, cy + Math.sin(a0 + i * TAU / n) * r);
    return p;
  }

  /** Bầu dục thành đa giác `n` điểm. */
  function bauDuc(cx, cy, rx, ry, n) {
    var p = [];
    for (var i = 0; i < n; i++) p.push(cx + Math.cos(i * TAU / n) * rx, cy + Math.sin(i * TAU / n) * ry);
    return p;
  }

  /** Co đa giác về điểm (cx, cy) theo hệ số k (vòng trong của vành giác). */
  function co(p, cx, cy, k) {
    var q = [];
    for (var i = 0; i < p.length; i += 2) q.push(cx + (p[i] - cx) * k, cy + (p[i + 1] - cy) * k);
    return q;
  }

  /**
   * Vành mặt giác giữa các vòng đa giác cùng số đỉnh (vòng ngoài trước): mỗi cạnh mỗi bậc thành một tứ giác — kiểu giác
   * bậc. `cheo` = true thì tách tứ giác thành hai tam giác (kiểu giác tròn lấp lánh hơn). `buoc` gộp mấy đỉnh thành một mặt.
   */
  function vanh(vong, cheo, buoc) {
    var out = [];
    buoc = buoc || 1;
    for (var b = 0; b + 1 < vong.length; b++) {
      var A = vong[b];
      var B = vong[b + 1];
      var n = A.length / 2;
      for (var i = 0; i < n; i += buoc) {
        var j = (i + buoc) % n;
        var q = [A[i * 2], A[i * 2 + 1], A[j * 2], A[j * 2 + 1], B[j * 2], B[j * 2 + 1], B[i * 2], B[i * 2 + 1]];
        if (cheo) {
          out.push([q[0], q[1], q[2], q[3], q[4], q[5]]);
          out.push([q[0], q[1], q[4], q[5], q[6], q[7]]);
        } else out.push(q);
      }
    }
    return out;
  }

  /* ───────────── ánh sáng ───────────── */

  /**
   * Tô các mặt giác: mỗi mặt một lớp tím / bạc cộng sáng nhấp nháy riêng, rồi cả mạng cạnh vẽ một nét bạc mảnh.
   * `manh` nhân vào độ sáng mặt (vành đè lên ảnh thì nhẹ tay hơn để ảnh không bạc màu).
   */
  function matGiac(ctx, R, polys, alpha, lt, seed, manh) {
    if (alpha <= 0.01) return;
    var i;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    for (i = 0; i < polys.length; i++) {
      var n = nhap(lt, seed + i * 1.37);
      ctx.beginPath();
      S.daGiac(polys[i])(ctx);
      ctx.fillStyle = 'rgba(' + (i % 3 ? LILAC : BAC) + ', ' + (alpha * (manh || 1) * (0.03 + 0.22 * n)).toFixed(3) + ')';
      ctx.fill();
    }
    ctx.beginPath();
    for (i = 0; i < polys.length; i++) S.daGiac(polys[i])(ctx);
    ctx.lineWidth = Math.max(1, R.u * 0.07);
    ctx.strokeStyle = 'rgba(' + BAC + ', ' + (0.42 * alpha).toFixed(3) + ')';
    ctx.stroke();
    ctx.restore();
  }

  /** Tia loé bốn cánh ở các đỉnh giác (đỉnh i loé theo nhịp riêng). */
  function loeDinh(ctx, R, p, alpha, lt, seed, buoc, co) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < p.length; i += 2 * (buoc || 1)) {
      var n = Math.pow(0.5 + 0.5 * Math.sin(lt * (1.1 + K.hash(seed + i) * 1.3) + K.hash(seed + i * 2.3) * TAU), 6);
      if (n > 0.05) S.hat(ctx, R, p[i], p[i + 1], R.u * (co || 0.9) * (0.4 + n), alpha * n, true);
    }
    ctx.restore();
  }

  /** Vệt sáng trắng lướt chéo qua mặt đá (trong hình cắt), chu kỳ `ck` giây; lúc vệt ở ngoài hộp thì bỏ qua. */
  function quet(ctx, R, veHinh, x, y, w, h, lt, alpha, ck, pha) {
    var k = ((lt + (pha || 0)) / (ck || 4.5)) % 1;
    var px = x - w * 0.6 + k * w * 2.2;
    if (alpha <= 0.01 || px < x - w * 0.4 || px > x + w * 1.4) return;
    ctx.save();
    ctx.beginPath();
    veHinh(ctx);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    var d = Math.max(w, h) * 0.18;
    var gr = ctx.createLinearGradient(px - d, y, px + d, y + h * 0.35);
    gr.addColorStop(0, 'rgba(' + BAC + ', 0)');
    gr.addColorStop(0.5, 'rgba(' + BAC + ', ' + (0.16 * alpha).toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(' + BAC + ', 0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  /** Viền tán sắc: bảy cung màu nối nhau chạy quanh một vòng tròn, xoay chậm theo thời gian. */
  function vongTanSac(ctx, R, cx, cy, r, alpha, lt, day) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = Math.max(1.5, R.u * (day || 0.35));
    var g0 = lt * 0.25;
    for (var i = 0; i < 14; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, g0 + i * TAU / 14, g0 + (i + 1) * TAU / 14);
      ctx.strokeStyle = 'rgba(' + CAU_VONG[i % 7] + ', ' + (0.4 * alpha).toFixed(3) + ')';
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Nền tối mờ dưới tên đôi: nền kim cương trôi dày, chữ bạc cần một đệm để đọc được. */
  function tenDem(ctx, R, x, y, lt, dur, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var en = K.enter(lt, tre - 0.2, 1.1) * K.leave(lt, dur, 0.8);
    if (en > 0.01) {
      var w = R.portrait ? R.W * 0.9 : R.W * 0.6;
      ctx.save();
      ctx.globalAlpha = en * 0.75;
      ctx.translate(x, y);
      ctx.scale(1, 0.2);
      ctx.drawImage(R.dem, -w / 2, -w / 2, w, w);
      ctx.restore();
    }
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre);
    ctx.restore();
  }

  /** Lối vào của một món đá: 0 → 1 trong 1,1 giây (đá co nhẹ rồi nở đúng cỡ). */
  function vao(lt, tre) {
    return K.easeOut((lt - 0.2 - (tre || 0)) / 1.1);
  }

  /**
   * Một viên đá có vành giác: quầng → ảnh trong `p` → vành mặt giác (vòng p → p co lại `k`) → viền phát quang → tia loé đỉnh
   * → vệt quét. Hộp ảnh (x, y, w, h) là hộp bao của p.
   */
  function vienDa(ctx, R, slot, p, cx, cy, x, y, w, h, lt, dur, a, opt) {
    if (a <= 0.01) return;
    var hinh = S.daGiac(p);
    S.quang(ctx, R, cx, cy, Math.max(w, h) * 1.1, a * 0.8);
    S.anh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
    var vong = [p];
    (opt.bac || [0.88]).forEach(function (k) { vong.push(co(p, cx, cy, k)); });
    matGiac(ctx, R, vanh(vong, opt.cheo, opt.buoc), a, lt, slot.index * 5.3 + 1, 0.6);
    S.vien(ctx, R, hinh, a, opt.day || 0.6);
    loeDinh(ctx, R, p, a, lt, slot.index * 3.1, opt.buocLoe || 1, opt.coLoe);
    quet(ctx, R, hinh, x, y, w, h, lt, a, 5, slot.index * 1.7);
  }

  /* ───────────── bố cục ───────────── */

  var LAYOUTS = {
    /* MẶT KIM CƯƠNG: kim cương tròn nhìn từ trên — ảnh là mặt bàn bát giác, quanh là sao, diều, giác đai (32 mặt). */
    'mat-kim-cuong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var slot = s.slots[0];
      var cx = W / 2;
      var cy = P ? H * 0.4 : H * 0.43;
      var rG = P ? W * 0.45 : H * 0.4;
      var rT = rG * 0.7;
      var rS = rT + (rG - rT) * 0.48;
      var a = S.hien(lt, dur);
      var v = vao(lt, 0);
      var i;
      // đỉnh mặt bàn (cạnh trên nằm ngang), đỉnh sao (giữa mỗi cạnh bàn), điểm đai
      var T = [];
      var Sa = [];
      var G = [];
      for (i = 0; i < 8; i++) {
        var g = -PI / 2 + PI / 8 + i * PI / 4;
        T.push([cx + Math.cos(g) * rT, cy + Math.sin(g) * rT]);
        Sa.push([cx + Math.cos(g + PI / 8) * rS, cy + Math.sin(g + PI / 8) * rS]);
        G.push([cx + Math.cos(g) * rG, cy + Math.sin(g) * rG], [cx + Math.cos(g + PI / 8) * rG, cy + Math.sin(g + PI / 8) * rG]);
      }
      var mat = [];
      for (i = 0; i < 8; i++) {
        var j = (i + 1) % 8;
        var t0 = T[i];
        var t1 = T[j];
        var s0 = Sa[i];
        var sp = Sa[(i + 7) % 8];
        var gA = G[i * 2];
        var gM = G[i * 2 + 1];
        var gB = G[j * 2];
        mat.push([t0[0], t0[1], t1[0], t1[1], s0[0], s0[1]]);                       // sao
        mat.push([t0[0], t0[1], sp[0], sp[1], gA[0], gA[1], s0[0], s0[1]]);         // diều
        mat.push([s0[0], s0[1], gA[0], gA[1], gM[0], gM[1]]);                       // giác đai trái
        mat.push([s0[0], s0[1], gM[0], gM[1], gB[0], gB[1]]);                       // giác đai phải
      }
      var ban = [];
      var dai = [];
      for (i = 0; i < 8; i++) ban.push(T[i][0], T[i][1]);
      for (i = 0; i < 16; i++) dai.push(G[i][0], G[i][1]);
      var bx = cx - rT;
      var by = cy - rT;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(0.93 + 0.07 * v, 0.93 + 0.07 * v);
      ctx.translate(-cx, -cy);
      S.quang(ctx, R, cx, cy, rG * 2.2, a);
      matGiac(ctx, R, mat, a, lt, slot.index * 7 + 2, 1);
      S.anh(ctx, R, slot, S.daGiac(ban), bx, by, rT * 2, rT * 2, lt, dur, a);
      S.vien(ctx, R, S.daGiac(ban), a, 0.5);
      S.vien(ctx, R, S.daGiac(dai), a, 0.8);
      quet(ctx, R, S.daGiac(ban), bx, by, rT * 2, rT * 2, lt, a, 5.5, 1);
      loeDinh(ctx, R, dai, a, lt, slot.index * 2 + 9, 1, 1.1);
      ctx.restore();
      S.saoVien(ctx, R, cx, cy, rG * 1.12, rG * 1.08, lt, slot.index * 4 + 1, a * 0.8, 6);
      tenDem(ctx, R, W / 2, P ? H * 0.72 : H * 0.925, lt, dur, 1.4);
    },

    /* NHẪN CƯỚI: ảnh là viên đá tròn ngậm sáu chấu trên đai bạch kim; viền tán sắc xoay chậm quanh mép đá. */
    'nhan-cuoi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var r = P ? W * 0.38 : H * 0.3;
      var cx = W / 2;
      var v = vao(lt, 0);
      var cy = (P ? H * 0.36 : H * 0.365) - (1 - v) * u * 3;
      var by = cy + r * 1.25;
      var rx = r * 0.82;
      var ry = r * 0.5;
      var day = r * 0.13;
      var a = S.hien(lt, dur);
      if (a <= 0.01) return;
      var kim = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
      kim.addColorStop(0, '#6f6696');
      kim.addColorStop(0.22, '#f4f0ff');
      kim.addColorStop(0.45, '#a79fca');
      kim.addColorStop(0.62, '#ffffff');
      kim.addColorStop(0.85, '#8a80b4');
      kim.addColorStop(1, '#5c537f');
      S.quang(ctx, R, cx, cy + r * 0.3, r * 3, a);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.lineCap = 'round';
      // nửa sau của đai (khuất sau đá) — tối hơn
      ctx.strokeStyle = kim;
      ctx.lineWidth = day * 0.8;
      ctx.beginPath();
      ctx.ellipse(cx, by, rx, ry, 0, PI, TAU);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(20, 12, 44, .45)';
      ctx.stroke();
      // ổ đỡ đá: hình thang bạc nối đáy đá với đỉnh đai
      ctx.fillStyle = kim;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.55, cy + r * 0.8);
      ctx.lineTo(cx + r * 0.55, cy + r * 0.8);
      ctx.lineTo(cx + r * 0.24, by - ry + day * 0.3);
      ctx.lineTo(cx - r * 0.24, by - ry + day * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // viên đá
      S.anh(ctx, R, slot, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
      matGiac(ctx, R, vanh([bauDuc(cx, cy, r, r, 32), bauDuc(cx, cy, r * 0.9, r * 0.9, 32)], true, 2), a, lt, slot.index * 3 + 4, 0.55);
      vongTanSac(ctx, R, cx, cy, r * 1.015, a, lt, 0.4);
      S.vien(ctx, R, S.tron(cx, cy, r * 1.03), a, 0.7);
      quet(ctx, R, S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, a, 5, 2.3);
      // nửa trước của đai + sáu chấu
      ctx.save();
      ctx.globalAlpha = a;
      ctx.lineCap = 'round';
      ctx.strokeStyle = kim;
      ctx.lineWidth = day;
      ctx.beginPath();
      ctx.ellipse(cx, by, rx, ry, 0, 0.04, PI - 0.04);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, .55)';
      ctx.lineWidth = Math.max(1, day * 0.18);
      ctx.beginPath();
      ctx.ellipse(cx, by - day * 0.22, rx, ry, 0, 0.35, PI * 0.62);
      ctx.stroke();
      ctx.fillStyle = kim;
      ctx.strokeStyle = 'rgba(60, 50, 100, .6)';
      ctx.lineWidth = Math.max(1, u * 0.08);
      for (var i = 0; i < 6; i++) {
        var g = -PI / 2 + PI / 6 + i * PI / 3;
        var nx = Math.cos(g);
        var ny = Math.sin(g);
        ctx.beginPath();
        ctx.moveTo(cx + nx * r * 1.07 - ny * u * 0.9, cy + ny * r * 1.07 + nx * u * 0.9);
        ctx.quadraticCurveTo(cx + nx * r * 0.99, cy + ny * r * 0.99, cx + nx * r * 0.93, cy + ny * r * 0.93);
        ctx.quadraticCurveTo(cx + nx * r * 0.99, cy + ny * r * 0.99, cx + nx * r * 1.07 + ny * u * 0.9, cy + ny * r * 1.07 - nx * u * 0.9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var j = 0; j < 6; j++) {
        var gg = -PI / 2 + PI / 6 + j * PI / 3;
        var n = nhap(lt * 1.6, slot.index + j * 2.1);
        S.hat(ctx, R, cx + Math.cos(gg) * r * 1.02, cy + Math.sin(gg) * r * 1.02, u * (0.5 + 0.9 * n), a * n, true);
      }
      S.hat(ctx, R, cx + rx * 0.35, by + ry * 0.94, u * 1.2, a * nhap(lt, slot.index + 40), true);
      ctx.restore();
      S.saoVien(ctx, R, cx, cy, r * 1.3, r * 1.25, lt, slot.index * 4 + 3, a * 0.7, 5);
    },

    /* ĐÔI GIỌT LỆ: đôi hoa tai giọt lệ treo móc bạc, đầu tròn ở trên (chỗ mặt người), mũi nhọn dưới; đung đưa rất khẽ. */
    'doi-giot': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.27, 0.1, 0.45], [0.73, 0.44, 0.45]]                   // [cx, đỉnh giọt (phần H), bề rộng (phần W)]
        : [[0.31, 0.14, 0.27], [0.69, 0.14, 0.27]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var w = c[2] * W;
        var h = w * 1.5;
        var cx = c[0] * W;
        var y = c[1] * H;
        var tre = i * 0.15;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var v = vao(lt, tre);
        var mocY = y - u * 4.6;
        ctx.save();
        // đung đưa quanh móc
        ctx.translate(cx, mocY);
        ctx.rotate(Math.sin(lt * 0.9 + i * 2.4) * 0.018 * v);
        ctx.translate(-cx, -mocY + (1 - v) * u * 3);
        // móc tai + hạt đá nhỏ + quai
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = '#e8e2fa';
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(1.5, u * 0.22);
        ctx.beginPath();
        ctx.moveTo(cx, mocY - u * 0.4);
        ctx.arc(cx - u * 1.6, mocY - u * 0.4, u * 1.6, 0, -PI * 0.95, true);
        ctx.stroke();
        ctx.lineWidth = Math.max(1.5, u * 0.3);
        ctx.beginPath();
        ctx.moveTo(cx, mocY + u * 1.3);
        ctx.lineTo(cx, y + u * 0.3);
        ctx.stroke();
        ctx.fillStyle = '#f6f2ff';
        ctx.beginPath();
        ctx.arc(cx, mocY + u * 0.5, u * 1.05, 0, TAU);
        ctx.fill();
        ctx.restore();
        var p = giot(cx, y, w, h, 14);
        vienDa(ctx, R, slot, p, cx, y + h * 0.42, cx - w / 2, y, w, h, lt, dur, a, { bac: [0.9], cheo: true, buoc: 2, buocLoe: 4 });
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        S.hat(ctx, R, cx, mocY + u * 0.5, u * 1.3, a * (0.4 + 0.6 * nhap(lt * 1.4, i + 11)), true);
        ctx.restore();
        ctx.restore();
      });
    },

    /* LĂNG TRỤ: ba viên giác bậc (emerald cut) xếp hàng; tia sáng trắng xuyên qua rồi xoè quạt bảy sắc ra mép phải. */
    'lang-tru': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.5, 0.29, 0.62, 0.41], [0.28, 0.715, 0.4, 0.29], [0.72, 0.715, 0.4, 0.29]]   // [cx, cy, w (phần W), h (phần H)]
        : [[0.5, 0.5, 0.25, 0.74], [0.2, 0.5, 0.2, 0.6], [0.8, 0.5, 0.2, 0.6]];
      var aChung = S.hien(lt, dur, 0.3);
      // tia sáng: vào từ mép trái theo hàng dưới (khổ dọc) / hàng giữa (khổ ngang), ra mép phải thành quạt cầu vồng
      var ty = (P ? 0.715 : 0.5) * H;
      var xT = (P ? 0.28 : 0.2) * W;
      var xP = (P ? 0.72 : 0.8) * W;
      tiaSang(ctx, R, 0, ty, xT, xP, W, lt, aChung * K.smooth((lt - 0.8) / 1));
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var w = c[2] * W;
        var h = c[3] * H;
        var x = c[0] * W - w / 2;
        var y = c[1] * H - h / 2;
        var tre = i ? 0.15 + i * 0.1 : 0;
        var a = S.hien(lt, dur, tre);
        var v = vao(lt, tre);
        y -= (1 - v) * u * 2.5;
        var cut = Math.min(w, h) * 0.13;
        var b1 = u * 1.3;
        var b2 = u * 2.6;
        var p = bat(x, y, w, h, cut);
        if (a <= 0.01) return;
        var hinh = S.daGiac(p);
        S.quang(ctx, R, x + w / 2, y + h / 2, Math.max(w, h) * 1.1, a * 0.8);
        S.anh(ctx, R, slot, hinh, x, y, w, h, lt, dur, a);
        matGiac(ctx, R, vanh([p, bat(x + b1, y + b1, w - b1 * 2, h - b1 * 2, cut - b1 * 0.41), bat(x + b2, y + b2, w - b2 * 2, h - b2 * 2, cut - b2 * 0.41)]),
          a, lt, slot.index * 5 + 3, 0.6);
        S.vien(ctx, R, hinh, a, 0.7);
        loeDinh(ctx, R, p, a, lt, slot.index * 3 + 1, 1);
        quet(ctx, R, hinh, x, y, w, h, lt, a, 4.5, i * 0.6);
      });
    },

    /* BỐN ASSCHER: bốn viên vuông giác bậc (vạt góc lớn, ba bậc) xếp so le lên xuống; khổ dọc lưới 2 × 2 so le. */
    'bon-asscher': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var o = P
        ? [[0.27, 0.25], [0.73, 0.37], [0.27, 0.63], [0.73, 0.75]]
        : [[0.14, 0.4], [0.38, 0.6], [0.62, 0.4], [0.86, 0.6]];
      var c0 = P ? W * 0.42 : W * 0.215;
      s.slots.forEach(function (slot, i) {
        var tre = i * 0.12;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var v = vao(lt, tre);
        var bob = Math.sin(lt * 0.8 + i * 1.7) * u * 0.35;
        var cx = o[i][0] * W;
        var cy = o[i][1] * H + bob - (1 - v) * u * 2.5;
        var x = cx - c0 / 2;
        var y = cy - c0 / 2;
        var cut = c0 * 0.2;
        var p = bat(x, y, c0, c0, cut);
        var hinh = S.daGiac(p);
        S.quang(ctx, R, cx, cy, c0 * 1.1, a * 0.8);
        S.anh(ctx, R, slot, hinh, x, y, c0, c0, lt, dur, a);
        var vong = [p];
        [1.1, 2.2, 3.3].forEach(function (k) {
          var d = u * k;
          vong.push(bat(x + d, y + d, c0 - d * 2, c0 - d * 2, cut - d * 0.41));
        });
        matGiac(ctx, R, vanh(vong), a, lt, slot.index * 5 + 7, 0.55);
        S.vien(ctx, R, hinh, a, 0.65);
        loeDinh(ctx, R, p, a, lt, slot.index * 3 + 5, 2);
        quet(ctx, R, hinh, x, y, c0, c0, lt, a, 5, i * 1.2);
      });
    },

    /* CHUỖI ĐÁ: vòng cổ — năm viên bầu dục viền bạc treo dọc dây chữ V; khổ dọc dây đôi (trên 3 viên, dưới 2 viên to). */
    'chuoi-da': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var aD = S.hien(lt, dur) * K.smooth((lt - 0.1) / 0.6);
      // dây: parabol từ (0.04W, y0) qua đáy yb ở giữa
      var day = P
        ? [[0.06, 0.05, 0.165], [0.03, 0.05, 0.47]]                    // [x mép (phần W), y hai đầu, y đáy (phần H)]
        : [[0.04, 0.08, 0.31]];
      function yDay(d, xk) {
        var q = (xk - 0.5) / (0.5 - d[0]);
        return (d[1] + (d[2] - d[1]) * (1 - q * q)) * H;
      }
      day.forEach(function (d) {
        if (aD <= 0.01) return;
        ctx.save();
        ctx.beginPath();
        for (var k = 0; k <= 40; k++) {
          var xk = d[0] + (1 - d[0] * 2) * k / 40;
          if (k) ctx.lineTo(xk * W, yDay(d, xk));
          else ctx.moveTo(xk * W, yDay(d, xk));
        }
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(200, 190, 235, ' + (0.85 * aD).toFixed(3) + ')';
        ctx.lineWidth = Math.max(2, u * 0.34);
        ctx.setLineDash([u * 0.55, u * 0.3]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(' + BAC + ', ' + (0.35 * aD).toFixed(3) + ')';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.stroke();
        ctx.restore();
      });
      // [dây, x tâm (phần W), cao (phần H), rộng/cao]
      var o = P
        ? [[1, 0.28, 0.3, 0.75], [0, 0.22, 0.19, 0.74], [0, 0.5, 0.19, 0.74], [0, 0.78, 0.19, 0.74], [1, 0.72, 0.3, 0.75]]
        : [[0, 0.5, 0.5, 0.72], [0, 0.295, 0.42, 0.72], [0, 0.705, 0.42, 0.72], [0, 0.105, 0.34, 0.72], [0, 0.895, 0.34, 0.72]];
      s.slots.forEach(function (slot, i) {
        var c = o[i];
        var tre = i * 0.12;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var v = vao(lt, tre);
        var cx = c[1] * W;
        var moc = yDay(day[c[0]], c[1]);
        var h = c[2] * H;
        var w = h * c[3];
        var y = moc + u * 1.6;
        ctx.save();
        ctx.translate(cx, moc);
        ctx.rotate(Math.sin(lt * 0.8 + i * 1.9) * 0.015 * v);
        ctx.translate(-cx, -moc + (1 - v) * u * 2.5);
        // khoen nối dây với ổ đá
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = '#ece6ff';
        ctx.lineWidth = Math.max(1.5, u * 0.26);
        ctx.beginPath();
        ctx.ellipse(cx, moc + u * 0.75, u * 0.55, u * 0.9, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
        var cy = y + h / 2;
        var p = bauDuc(cx, cy, w / 2, h / 2, 36);
        // ổ bạc ôm viên đá
        ctx.save();
        ctx.globalAlpha = a;
        ctx.strokeStyle = '#cfc6ee';
        ctx.lineWidth = u * 0.7;
        ctx.beginPath();
        ctx.ellipse(cx, cy, w / 2 + u * 0.3, h / 2 + u * 0.3, 0, 0, TAU);
        ctx.stroke();
        ctx.restore();
        vienDa(ctx, R, slot, p, cx, cy, cx - w / 2, y, w, h, lt, dur, a, { bac: [0.9], cheo: true, buoc: 3, buocLoe: 6, day: 0.55 });
        ctx.restore();
      });
    },

    /* TINH THỂ: sáu tinh thể lục giác xếp tổ ong (hai hàng so le, khổ dọc ba hàng), ánh cầu vồng chạy dọc cạnh. */
    'tinh-the': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var cot = P ? 2 : 3;
      var hang = P ? 3 : 2;
      var gap = u * 1.4;
      var sq3 = Math.sqrt(3);
      // lục giác đỉnh nhọn trên: rộng √3·r, cao 2r; hàng lẻ dời nửa ô sang phải
      var r = Math.min((W * 0.92 - gap * cot) / ((cot + 0.5) * sq3), (H * 0.9 - gap * hang) / (2 + 1.5 * (hang - 1)));
      var bw = sq3 * r + gap;
      var bh = 1.5 * r + gap * 0.87;
      var x0 = W / 2 - (bw * (cot + 0.5) - gap) / 2 + sq3 * r / 2;
      var y0 = H / 2 - (2 * r + bh * (hang - 1)) / 2 + r;
      s.slots.forEach(function (slot, i) {
        var c = i % cot;
        var rr = Math.floor(i / cot);
        var cx = x0 + c * bw + (rr % 2 ? bw / 2 : 0);
        var tre = i * 0.08;
        var a = S.hien(lt, dur, tre);
        if (a <= 0.01) return;
        var v = vao(lt, tre);
        var cy = y0 + rr * bh - (1 - v) * u * 2;
        var p = deu(cx, cy, r, 6, -PI / 2);
        var hinh = S.daGiac(p);
        S.quang(ctx, R, cx, cy, r * 2, a * 0.7);
        S.anh(ctx, R, slot, hinh, cx - sq3 * r / 2, cy - r, sq3 * r, r * 2, lt, dur, a);
        matGiac(ctx, R, vanh([p, deu(cx, cy, r - u * 1.2, 6, -PI / 2), deu(cx, cy, r - u * 2.4, 6, -PI / 2)], true), a, lt, slot.index * 5 + 2, 0.5);
        S.vien(ctx, R, hinh, a, 0.6);
        // đốm cầu vồng chạy dọc chu vi
        var k = (lt * 0.12 + K.hash(slot.index + 3)) % 1 * 6;
        var e = Math.floor(k);
        var f = k - e;
        var e2 = (e + 1) % 6;
        var px = p[e * 2] + (p[e2 * 2] - p[e * 2]) * f;
        var py = p[e * 2 + 1] + (p[e2 * 2 + 1] - p[e * 2 + 1]) * f;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * 0.5;
        ctx.fillStyle = 'rgb(' + CAU_VONG[(e + slot.index) % 7] + ')';
        ctx.beginPath();
        ctx.arc(px, py, u * 0.9, 0, TAU);
        ctx.fill();
        S.hat(ctx, R, px, py, u * 1.1, a, true);
        ctx.restore();
        quet(ctx, R, hinh, cx - r, cy - r, r * 2, r * 2, lt, a, 6, i * 0.9);
      });
    }
  };

  /**
   * Hình giọt lệ (đầu tròn trên, mũi nhọn dưới) trong hộp (cx − w/2, y, w, h) thành đa giác: nửa phải bezier từ mũi lên
   * tiếp tuyến với cung tròn, cung tròn qua đỉnh, nửa trái đối xứng. `n` điểm mỗi đoạn.
   */
  function giot(cx, y, w, h, n) {
    var r = w / 2;
    var cy = y + r;
    var a0 = 0.5;
    var L = (h - r) * 0.38;
    var xr = cx + Math.cos(a0) * r;
    var yr = cy + Math.sin(a0) * r;
    var p = [];
    var i;
    var t;
    // mũi → cung phải: B(t) bậc ba, điểm điều khiển thứ hai lùi theo tiếp tuyến của cung
    var P0 = [cx, y + h];
    var P1 = [cx + r * 0.22, y + h - (h - r) * 0.22];
    var P2 = [xr - Math.sin(a0) * L, yr + Math.cos(a0) * L];
    var P3 = [xr, yr];
    function bz(a, b, c, d, k) {
      var m = 1 - k;
      return m * m * m * a + 3 * m * m * k * b + 3 * m * k * k * c + k * k * k * d;
    }
    for (i = 0; i < n; i++) {
      t = i / n;
      p.push(bz(P0[0], P1[0], P2[0], P3[0], t), bz(P0[1], P1[1], P2[1], P3[1], t));
    }
    for (i = 0; i < n * 2; i++) {
      // từ a0 lùi dần qua đỉnh (−π/2) tới π − a0 (tức a0 − π − 2·a0)
      var g = a0 - (i / (n * 2)) * (2 * a0 + PI);
      p.push(cx + Math.cos(g) * r, cy + Math.sin(g) * r);
    }
    for (i = n; i > 0; i--) {
      t = i / n;
      p.push(2 * cx - bz(P0[0], P1[0], P2[0], P3[0], t), bz(P0[1], P1[1], P2[1], P3[1], t));
    }
    return p;
  }

  /** Tia sáng: vệt trắng từ (x0, y) qua các viên tới xP, rồi xoè bảy sắc ra tới mép phải (xMep). Cộng sáng. */
  function tiaSang(ctx, R, x0, y, xT, xP, xMep, lt, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    var gr = ctx.createLinearGradient(x0, 0, xT, 0);
    gr.addColorStop(0, 'rgba(' + BAC + ', 0)');
    gr.addColorStop(1, 'rgba(' + BAC + ', ' + (0.55 * alpha).toFixed(3) + ')');
    [[u * 2.2, 0.3], [u * 0.5, 1]].forEach(function (l) {
      ctx.globalAlpha = l[1];
      ctx.strokeStyle = gr;
      ctx.lineWidth = l[0];
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(xP, y);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    var xoe = R.H * (0.05 + 0.012 * Math.sin(lt * 0.7));
    for (var i = 0; i < 7; i++) {
      var dy = (i - 3) * xoe;
      [[u * 2.4, 0.1], [u * 0.7, 0.32]].forEach(function (l) {
        ctx.strokeStyle = 'rgba(' + CAU_VONG[i] + ', ' + (l[1] * alpha).toFixed(3) + ')';
        ctx.lineWidth = l[0];
        ctx.beginPath();
        ctx.moveTo(xP, y);
        ctx.lineTo(xMep, y + dy);
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  S.dinh('pha-le', {
    effect: 'pha-le',
    mau: [LILAC, TIM, BAC],
    nen: ['#0e0820', '#1c1240', '#120a2c'],
    setup: function (R) {
      R.dem = K.radialSprite(128, [[0, 'rgba(12, 6, 32, .85)'], [0.55, 'rgba(12, 6, 32, .55)'], [1, 'rgba(12, 6, 32, 0)']]);
    },
    layouts: LAYOUTS,
    theme: {
      ink: '#faf8ff',
      inkSoft: '#e2ddf2',
      accent: '#d6c4ff',
      accentDeep: '#f4eeff',
      line: '214, 196, 255',
      metal: [[0, '#ffffff'], [0.35, '#e2d4ff'], [0.65, '#b9a6f0'], [1, '#f4eeff']],
      shine: '250, 246, 255',
      textGlow: 'rgba(170, 140, 255, .45)',
      textHalo: 'rgba(14, 8, 34, .92)',
      paper: '#1c1238',
      paperStroke: 'rgba(214, 196, 255, .5)',
      printRadius: 0.4,
      blank: '#221640',
      blankLine: '214, 196, 255',
      blankText: '244, 238, 255',
      blankLabel: '226, 221, 242',
      shadow: 'rgba(6, 2, 18, .82)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'diamond',
      portrait: 'circle',
      vignette: '10, 6, 26',
      wash: '24, 16, 52'
    }
  });
})(window);
