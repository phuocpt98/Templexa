/*
 * Mẫu slide ảnh cưới "Biển Hiệu Neon" (neon-love) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (tường gạch đêm, biển neon tim / vòm / khung đôi hắt màu lên gạch, bụi lơ lửng) + chuyển cảnh (neon chập tắt rồi uốn
 * hình mới, quầng màu tràn tường) là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Bảy bố cục lấy BIỂN HIỆU NEON làm ý chính; tông hồng nóng, cyan, tím, hổ phách trên gạch đỏ sẫm:
 *   tim-neon    1 ảnh  ảnh trong biển neon trái tim (ống hồng ngoài + chỉ cyan trong), bật sáng chập chờn; tên đôi
 *   vong-neon   1 ảnh  ảnh tròn trong vòng neon đôi, một đoạn sáng chạy quanh vòng + hàng bóng đèn chạy; tên đôi
 *   mui-ten     2 ảnh  hai khung neon chữ nhật bo góc (hồng / cyan), giữa là trái tim neon nhỏ bị mũi tên xuyên
 *   ba-thoi     3 ảnh  ba khung neon hình thoi (giữa lớn hơn), viền đôi hai màu (khổ dọc: so le trên dưới)
 *   bang-den    4 ảnh  bảng đèn kiểu rạp hát: hộp kim loại viền bóng đèn chạy, chữ neon "Love" trên đầu, bốn ô ảnh
 *   day-anh     5 ảnh  dây đèn tròn võng ngang, năm ảnh polaroid kẹp gỗ đung đưa (khổ dọc: hai dây 2 + 3)
 *   tuong-tivi  6 ảnh  bức tường sáu tivi cũ chồng nhau, màn bật lên từ một vạch sáng, vạch quét mờ, núm vặn, ăng-ten
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Ống neon = 4 nét chồng cộng sáng (quầng rộng → quầng giữa → lõi màu → lõi trắng), không shadowBlur.
 * ⚠️ Chập chờn lúc bật tính từ hash(floor(lt × 18)) — đứng yên theo thời gian, video giống màn chiếu; sau ~0,9 s sáng hẳn.
 * ⚠️ Polaroid đung đưa = xoay CẢ tấm (ảnh xoay theo) quanh kẹp, góc rất nhỏ. Màn tivi "bật" chỉ là clip co theo chiều cao,
 *    ảnh vẫn drawCover đủ ô nên không méo.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var HONG = '255, 70, 180';                                         // hồng nóng (viền giữa)
  var TIM = '184, 96, 255';                                          // tím (quầng ngoài)
  var TRANG = '255, 236, 250';                                       // lõi trắng hồng
  var CYAN = '70, 228, 255';
  var HO_PHACH = '255, 196, 72';
  var VAO = 0.35;                                                    // ảnh bắt đầu hiện (khớp photo-sao-chung)

  /* ── Ống neon ──────────────────────────────────────────────────────── */

  /** Độ sáng ống lúc bật: chập chờn theo nấc từ `tre` tới tre + 0,9 s, sau đó sáng hẳn (thở rất nhẹ). */
  function bat(lt, tre, seed) {
    var q = lt - VAO - tre;
    if (q <= 0) return 0;
    if (q < 0.9) {
      var n = K.hash(Math.floor(lt * 18) + seed * 13.1);
      return q < 0.12 ? 0.15 : (n < 0.35 ? 0.2 : 0.55 + 0.45 * n) * (0.6 + 0.4 * q / 0.9);
    }
    return 0.94 + 0.06 * Math.sin(lt * 2.3 + seed);
  }

  /** Ống neon theo đường `hinh` màu `mau` ('r, g, b'), độ sáng `sang`, dày `day` (theo R.u). */
  function neon(ctx, R, hinh, mau, sang, day, tat) {
    var u = R.u * (day || 1);
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // ống thuỷ tinh tắt (xám mờ) — thấy được lúc chập chờn
    if (tat > 0.01) {
      ctx.globalAlpha = tat;
      ctx.strokeStyle = 'rgba(120, 100, 120, .45)';
      ctx.lineWidth = u * 0.5;
      ctx.beginPath();
      hinh(ctx);
      ctx.stroke();
    }
    if (sang > 0.01) {
      ctx.globalCompositeOperation = 'lighter';
      [[u * 2.6, 0.08, mau], [u * 1.2, 0.22, mau], [u * 0.5, 0.85, mau], [Math.max(1, u * 0.17), 0.9, TRANG]].forEach(function (l) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(' + l[2] + ', ' + (l[1] * sang).toFixed(3) + ')';
        ctx.lineWidth = l[0];
        ctx.beginPath();
        hinh(ctx);
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  /** Ánh neon hắt lên tường quanh khung (một quầng bầu dục màu, cộng sáng). */
  function hat(ctx, R, cx, cy, rx, ry, mau, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    var r = Math.max(rx, ry);
    var gr = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
    gr.addColorStop(0, 'rgba(' + mau + ', .22)');
    gr.addColorStop(1, 'rgba(' + mau + ', 0)');
    ctx.fillStyle = gr;
    ctx.translate(cx, cy);
    ctx.scale(rx / r, ry / r);
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }

  function boGoc(x, y, w, h, r) {
    return function (g) {
      r = Math.min(r, w / 2, h / 2);
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    };
  }

  function tim(cx, cy, w, h) {
    // K.heartPath tự gọi beginPath — vô hại vì mọi chỗ dùng hàm hình đều beginPath ngay trước đó
    return function (g) { K.heartPath(g, cx, cy, w, h); };
  }

  function thoi(cx, cy, w, h) {
    return S.daGiac([cx, cy - h / 2, cx + w / 2, cy, cx, cy + h / 2, cx - w / 2, cy]);
  }

  /** Ảnh trong hình `hinh` + ống neon đôi (ngoài màu a, trong màu b), sáng theo nhịp bật. */
  function khungNeon(ctx, R, slot, hinhAnh, hinhNgoai, hinhTrong, x, y, w, h, lt, dur, alpha, mauA, mauB, tre, seed) {
    if (alpha <= 0.01) return;
    var sg = bat(lt, tre, seed) * alpha;
    hat(ctx, R, x + w / 2, y + h / 2, w * 0.85, h * 0.85, mauA, sg);
    S.anh(ctx, R, slot, hinhAnh, x, y, w, h, lt, dur, alpha);
    neon(ctx, R, hinhNgoai, mauA, sg, 1, alpha * 0.8);
    if (hinhTrong) neon(ctx, R, hinhTrong, mauB, bat(lt, tre + 0.15, seed + 3) * alpha, 0.55, alpha * 0.6);
  }

  /** Chữ neon (phông tên) tâm (x, y), cỡ `co` px: ba lượt viền cộng sáng + lõi trắng. */
  function chuNeon(ctx, R, text, x, y, co, mau, sang) {
    if (sang <= 0.01) return;
    ctx.save();
    ctx.font = co + 'px ' + R.fonts.name;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter';
    [[co * 0.22, 0.1], [co * 0.1, 0.3], [co * 0.045, 0.9]].forEach(function (l) {
      ctx.strokeStyle = 'rgba(' + mau + ', ' + (l[1] * sang).toFixed(3) + ')';
      ctx.lineWidth = l[0];
      ctx.strokeText(text, x, y);
    });
    ctx.strokeStyle = 'rgba(' + TRANG + ', ' + (0.9 * sang).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, co * 0.015);
    ctx.strokeText(text, x, y);
    ctx.restore();
  }

  /** Hàng bóng đèn chạy (kiểu biển rạp hát) theo chu vi hình chữ nhật bo (x, y, w, h); bóng sáng đuổi nhau theo lt. */
  function bongChay(ctx, R, x, y, w, h, khoang, lt, alpha, mau) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var cv = 2 * (w + h);
    var n = Math.floor(cv / khoang);
    var buoc = cv / n;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < n; i++) {
      var d = i * buoc;
      var px;
      var py;
      if (d < w) { px = x + d; py = y; } else if (d < w + h) { px = x + w; py = y + d - w; } else if (d < 2 * w + h) { px = x + w - (d - w - h); py = y + h; } else { px = x; py = y + h - (d - 2 * w - h); }
      var sang = (Math.floor(lt * 6) + i) % 3 === 0 ? 1 : 0.35;
      S.hat(ctx, R, px, py, u * (0.55 + 0.25 * sang), alpha * sang, false);
      ctx.globalAlpha = alpha * sang * 0.5;
      ctx.fillStyle = 'rgba(' + mau + ', .5)';
      ctx.beginPath();
      ctx.arc(px, py, u * 1.1, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Tên đôi trên nệm tối (tường gạch + ánh neon làm nền rối). */
  function tenNem(ctx, R, x, y, lt, dur, tre) {
    if (!K.coupleNames(R.data)) return;
    var u = R.u;
    var en = K.enter(lt, tre - 0.2, 1.1) * K.leave(lt, dur, 0.8);
    if (en > 0.01) {
      ctx.save();
      ctx.globalAlpha = en;
      var rx = Math.min(R.W * 0.46, u * 28);
      var ry = u * (R.portrait ? 5.4 : 4.8);
      var gr = ctx.createRadialGradient(x, y, 0, x, y, rx);
      gr.addColorStop(0, 'rgba(16, 6, 14, .94)');
      gr.addColorStop(0.55, 'rgba(16, 6, 14, .75)');
      gr.addColorStop(1, 'rgba(16, 6, 14, 0)');
      ctx.fillStyle = gr;
      ctx.translate(x, y);
      ctx.scale(1, ry / rx);
      ctx.translate(-x, -y);
      ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
      ctx.restore();
    }
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre);
    ctx.restore();
  }

  /* ── Polaroid, tivi ────────────────────────────────────────────────── */

  /** Polaroid treo ở kẹp (cx, kep): khung giấy trắng, ảnh vuông lệch trên, đung đưa quanh kẹp. */
  function polaroid(ctx, R, slot, cx, kep, w, lt, dur, alpha, seed) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var le = w * 0.06;
    var aw = w - le * 2;
    var ah = aw * 1.08;
    var h = ah + le + w * 0.22;
    var y = kep + u * 0.8;
    var goc = Math.sin(lt * 0.9 + seed * 1.9) * 0.03;
    ctx.save();
    ctx.translate(cx, kep);
    ctx.rotate(goc);
    ctx.translate(-cx, -kep);
    ctx.globalAlpha = alpha;
    // bóng đổ lên tường + giấy
    ctx.fillStyle = 'rgba(10, 2, 8, .45)';
    ctx.fillRect(cx - w / 2 + u * 0.6, y + u * 0.9, w, h);
    ctx.fillStyle = '#f6f0ee';
    ctx.fillRect(cx - w / 2, y, w, h);
    ctx.restore();
    ctx.save();
    ctx.translate(cx, kep);
    ctx.rotate(goc);
    ctx.translate(-cx, -kep);
    var ax = cx - aw / 2;
    var ay = y + le;
    S.anh(ctx, R, slot, function (g) { g.rect(ax, ay, aw, ah); }, ax, ay, aw, ah, lt, dur, alpha);
    // ánh neon hồng hắt lên giấy
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.12;
    ctx.fillStyle = 'rgb(' + HONG + ')';
    ctx.fillRect(cx - w / 2, y, w, h);
    ctx.globalCompositeOperation = 'source-over';
    // kẹp gỗ
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#c89a64';
    ctx.fillRect(cx - u * 0.6, kep - u * 1.2, u * 1.2, u * 3.4);
    ctx.fillStyle = 'rgba(80, 50, 30, .8)';
    ctx.fillRect(cx - u * 0.6, kep + u * 0.6, u * 1.2, u * 0.25);
    ctx.restore();
  }

  /** Dây võng: y tại x trên parabol nối (x0, y0)–(x1, y0) võng `vong`. */
  function dayY(x, x0, x1, y0, vong) {
    var k = (x - x0) / (x1 - x0);
    return y0 + vong * 4 * k * (1 - k);
  }

  /** Dây đèn tròn: dây đen võng + bóng đèn tròn nhỏ đổi màu xen kẽ. */
  function dayDen(ctx, R, x0, x1, y0, vong, lt, alpha) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(20, 12, 16, .95)';
    ctx.lineWidth = Math.max(1, u * 0.22);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, y0 + vong * 2, x1, y0);
    ctx.stroke();
    ctx.restore();
    var n = Math.round((x1 - x0) / (u * 5.5));
    var mau = [HO_PHACH, HONG, CYAN];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 1; i < n; i++) {
      var x = x0 + (x1 - x0) * i / n;
      var y = dayY(x, x0, x1, y0, vong) + u * 0.9;
      var sang = 0.7 + 0.3 * Math.sin(lt * 2 + i * 1.3);
      ctx.globalAlpha = alpha * sang * 0.45;
      ctx.fillStyle = 'rgba(' + mau[i % 3] + ', .6)';
      ctx.beginPath();
      ctx.arc(x, y, u * 1.5, 0, TAU);
      ctx.fill();
      S.hat(ctx, R, x, y, u * 0.75, alpha * sang, false);
    }
    ctx.restore();
  }

  /** Tivi đời cũ: thân nhựa bo góc màu `than`, màn bo cong có ảnh (bật từ một vạch sáng), vạch quét, núm vặn bên phải. */
  function tivi(ctx, R, slot, x, y, w, h, lt, dur, alpha, than, tre, anten) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var vien = Math.min(w, h) * 0.08;
    var cot = w * 0.2;
    var sx = x + vien;
    var sy = y + vien;
    var sw = w - vien * 2 - cot;
    var sh = h - vien * 2;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (anten) {
      ctx.strokeStyle = 'rgba(200, 200, 210, .8)';
      ctx.lineWidth = Math.max(1, u * 0.18);
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w / 2 - w * 0.22, y - h * 0.28);
      ctx.moveTo(x + w / 2, y);
      ctx.lineTo(x + w / 2 + w * 0.18, y - h * 0.3);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(8, 2, 6, .5)';
    K.roundRectPath(ctx, x + u * 0.6, y + u * 0.9, w, h, vien * 1.2);
    ctx.fill();
    var gr = ctx.createLinearGradient(x, y, x, y + h);
    gr.addColorStop(0, than[0]);
    gr.addColorStop(1, than[1]);
    ctx.fillStyle = gr;
    K.roundRectPath(ctx, x, y, w, h, vien * 1.2);
    ctx.fill();
    // màn tắt (xám đen)
    ctx.fillStyle = '#141018';
    K.roundRectPath(ctx, sx, sy, sw, sh, vien);
    ctx.fill();
    // núm vặn + loa
    var nx = x + w - vien - cot / 2;
    ctx.fillStyle = 'rgba(30, 24, 30, .85)';
    [0.28, 0.52].forEach(function (k) {
      ctx.beginPath();
      ctx.arc(nx, y + h * k, cot * 0.26, 0, TAU);
      ctx.fill();
    });
    ctx.strokeStyle = 'rgba(30, 24, 30, .6)';
    ctx.lineWidth = Math.max(1, u * 0.12);
    ctx.beginPath();
    for (var k = 0; k < 4; k++) {
      ctx.moveTo(nx - cot * 0.28, y + h * (0.7 + k * 0.05));
      ctx.lineTo(nx + cot * 0.28, y + h * (0.7 + k * 0.05));
    }
    ctx.stroke();
    ctx.restore();
    // bật màn: clip co theo chiều cao quanh giữa màn (ảnh vẫn drawCover đủ ô)
    var mo = K.easeOut((lt - VAO - tre) / 0.45);
    if (mo <= 0) return;
    var ch = Math.max(u * 0.3, sh * mo);
    var cy = sy + sh / 2;
    S.anh(ctx, R, slot, function (g) { K.roundRectPath(g, sx, cy - ch / 2, sw, ch, Math.min(vien, ch / 2)); }, sx, sy, sw, sh, lt, dur, alpha);
    ctx.save();
    K.roundRectPath(ctx, sx, sy, sw, sh, vien);
    ctx.clip();
    // vạch quét mờ chạy dọc + loé trắng lúc bật
    ctx.globalCompositeOperation = 'lighter';
    var q = (lt * 0.35 + tre) % 1;
    ctx.globalAlpha = alpha * 0.1;
    ctx.fillStyle = '#fff';
    ctx.fillRect(sx, sy + sh * q - u * 1.5, sw, u * 3);
    if (mo < 1) {
      ctx.globalAlpha = alpha * (1 - mo);
      ctx.fillRect(sx, cy - ch / 2, sw, ch);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = alpha * 0.08;
    ctx.fillStyle = '#000';
    for (var yy = sy; yy < sy + sh; yy += Math.max(3, u * 0.3)) ctx.fillRect(sx, yy, sw, Math.max(1, u * 0.1));
    ctx.restore();
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* TIM NEON: ảnh trong biển neon trái tim — ống hồng ngoài, chỉ cyan trong, bật sáng chập chờn; tên đôi bên dưới. */
    'tim-neon': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = P ? W * 0.84 : H * 0.84;
      var h = w * 0.86;
      var cx = W / 2;
      var cy = P ? H * 0.4 : H * 0.44;
      var vao = u * 1.6;
      khungNeon(ctx, R, s.slots[0], tim(cx, cy, w - vao * 2, h - vao * 2), tim(cx, cy, w, h), tim(cx, cy, w - vao * 1.2, h - vao * 1.2),
        cx - w / 2, cy - h / 2, w, h, lt, dur, a, HONG, CYAN, 0, 1);
      S.saoVien(ctx, R, cx, cy, w * 0.62, h * 0.6, lt, 5, a * 0.7, 6);
      tenNem(ctx, R, W / 2, P ? H * 0.8 : H * 0.93, lt, dur, 1.5);
    },

    /* VÒNG NEON: ảnh tròn trong vòng neon đôi; một đoạn sáng chạy quanh vòng ngoài, hàng bóng đèn nhỏ đuổi nhau; tên đôi. */
    'vong-neon': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var r = P ? W * 0.35 : H * 0.32;
      var cx = W / 2;
      var cy = P ? H * 0.4 : H * 0.44;
      var sg = bat(lt, 0, 7) * a;
      hat(ctx, R, cx, cy, r * 1.5, r * 1.5, TIM, sg);
      S.anh(ctx, R, s.slots[0], S.tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, lt, dur, a);
      neon(ctx, R, S.tron(cx, cy, r + u * 0.9), CYAN, bat(lt, 0.1, 8) * a, 0.6, a * 0.6);
      neon(ctx, R, S.tron(cx, cy, r + u * 2.8), TIM, sg, 1, a * 0.8);
      // đoạn sáng hồng chạy quanh vòng ngoài
      var g = lt * 1.1;
      neon(ctx, R, function (c) { c.arc(cx, cy, r + u * 2.8, g, g + 0.9); }, HONG, sg * 0.9, 1.1, 0);
      // hàng bóng đèn đuổi nhau ở vành ngoài cùng
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var n = 28;
      for (var i = 0; i < n; i++) {
        var gi = i / n * TAU;
        var on = (Math.floor(lt * 5) + i) % 4 === 0 ? 1 : 0.3;
        S.hat(ctx, R, cx + Math.cos(gi) * (r + u * 5), cy + Math.sin(gi) * (r + u * 5), u * (0.5 + 0.3 * on), sg * on, false);
      }
      ctx.restore();
      tenNem(ctx, R, W / 2, P ? H * 0.78 : H * 0.93, lt, dur, 1.6);
    },

    /* MŨI TÊN: hai khung neon chữ nhật bo góc (hồng / cyan), giữa là trái tim neon nhỏ bị mũi tên thần tình yêu xuyên. */
    'mui-ten': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.66 : W * 0.33;
      var h = P ? H * 0.34 : H * 0.7;
      var vao = u * 1.4;
      s.slots.forEach(function (slot, i) {
        var cx = P ? W / 2 : W * (i ? 0.75 : 0.25);
        var cy = P ? H * (i ? 0.74 : 0.26) : H * 0.48;
        var x = cx - w / 2;
        var y = cy - h / 2;
        var mA = i ? CYAN : HONG;
        var mB = i ? HONG : CYAN;
        khungNeon(ctx, R, slot, boGoc(x + vao, y + vao, w - vao * 2, h - vao * 2, u * 2), boGoc(x, y, w, h, u * 3),
          boGoc(x + vao * 0.6, y + vao * 0.6, w - vao * 1.2, h - vao * 1.2, u * 2.4), x, y, w, h, lt, dur, S.hien(lt, dur, i * 0.2), mA, mB, i * 0.25, i + 2);
      });
      // tim nhỏ + mũi tên chéo ở khe giữa
      var a = S.hien(lt, dur, 0.4);
      var sg = bat(lt, 0.5, 11) * a;
      var tx = W / 2;
      var ty = P ? H * 0.5 : H * 0.48;
      var tw = P ? H * 0.085 : W * 0.085;
      var dap = 1 + 0.06 * Math.pow(Math.max(0, Math.sin(lt * 3.2)), 8);
      neon(ctx, R, tim(tx, ty, tw * dap, tw * 0.86 * dap), HONG, sg, 0.8, a * 0.7);
      var d = tw * 0.95;
      neon(ctx, R, function (c) {
        c.moveTo(tx - d, ty + d * 0.6);
        c.lineTo(tx + d, ty - d * 0.6);
        c.moveTo(tx + d, ty - d * 0.6);
        c.lineTo(tx + d - u * 1.6, ty - d * 0.6 - u * 0.1);
        c.moveTo(tx + d, ty - d * 0.6);
        c.lineTo(tx + d - u * 0.7, ty - d * 0.6 + u * 1.4);
        c.moveTo(tx - d, ty + d * 0.6);
        c.lineTo(tx - d - u * 0.4, ty + d * 0.6 - u * 1.3);
        c.moveTo(tx - d, ty + d * 0.6);
        c.lineTo(tx - d + u * 0.9, ty + d * 0.6 + u * 1.0);
      }, HO_PHACH, bat(lt, 0.7, 12) * a, 0.6, a * 0.6);
    },

    /* BA HÌNH THOI: ba khung neon hình thoi, giữa lớn hơn, viền đôi hai màu (khổ dọc: so le trên dưới). */
    'ba-thoi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var mau = [[TIM, HO_PHACH], [HONG, CYAN], [CYAN, HONG]];
      s.slots.forEach(function (slot, i) {
        var giua = i === 1;
        // khổ dọc: ba hình thoi lát khít so le chéo (trái – phải – trái), thu 6 % quanh tâm để chừa khe
        var w = P ? W * 0.6 * 0.94 : W * (giua ? 0.3 : 0.26);
        var h = P ? H * 0.34 * 0.94 : H * (giua ? 0.84 : 0.7);
        var cx = P ? W * (giua ? 0.5 + 0.15 : 0.5 - 0.15) : W * (0.2 + i * 0.3);
        var cy = P ? H * (0.33 + i * 0.17) : H * 0.48;
        var vao = u * 1.5;
        var k = 1 - vao * 2.4 / h;
        khungNeon(ctx, R, slot, thoi(cx, cy, w * k, h * k), thoi(cx, cy, w, h), thoi(cx, cy, w * (1 - vao * 1.3 / h), h * (1 - vao * 1.3 / h)),
          cx - w / 2, cy - h / 2, w, h, lt, dur, S.hien(lt, dur, i * 0.15), mau[i][0], mau[i][1], i * 0.2, i + 5);
      });
    },

    /* BẢNG ĐÈN: hộp kim loại kiểu bảng rạp hát, viền bóng đèn chạy, chữ neon "Love" trên đầu, bốn ô ảnh. */
    'bang-den': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var bw = P ? W * 0.9 : W * 0.88;
      var bh = P ? H * 0.68 : H * 0.66;
      var bx = W / 2 - bw / 2;
      var by = P ? H * 0.2 : H * 0.22;
      var le = u * 2.6;
      // hộp kim loại tối
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(8, 2, 6, .5)';
      K.roundRectPath(ctx, bx + u, by + u * 1.4, bw, bh, u * 2);
      ctx.fill();
      var gr = ctx.createLinearGradient(0, by, 0, by + bh);
      gr.addColorStop(0, '#3a2a36');
      gr.addColorStop(1, '#1c1218');
      ctx.fillStyle = gr;
      K.roundRectPath(ctx, bx, by, bw, bh, u * 2);
      ctx.fill();
      ctx.restore();
      bongChay(ctx, R, bx + le * 0.5, by + le * 0.5, bw - le, bh - le, u * 3.4, lt, a, HO_PHACH);
      var o = le * 1.4;
      var gx = u * 1.6;
      var cot = P ? 2 : 4;
      var hang = P ? 2 : 1;
      var ow = (bw - o * 2 - gx * (cot - 1)) / cot;
      var oh = (bh - o * 2 - gx * (hang - 1)) / hang;
      s.slots.forEach(function (slot, i) {
        var x = bx + o + (i % cot) * (ow + gx);
        var y = by + o + Math.floor(i / cot) * (oh + gx);
        var ai = S.hien(lt, dur, i * 0.12);
        S.anh(ctx, R, slot, function (g) { g.rect(x, y, ow, oh); }, x, y, ow, oh, lt, dur, ai);
        neon(ctx, R, function (g) { g.rect(x, y, ow, oh); }, i % 2 ? CYAN : HONG, bat(lt, i * 0.12, i + 20) * ai, 0.45, 0);
      });
      // chữ neon "Love" trên đầu bảng
      var co = P ? u * 7 : u * 6.4;
      var sg = bat(lt, 0.3, 30) * a;
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = 'rgba(16, 6, 14, .85)';
      K.roundRectPath(ctx, W / 2 - co * 1.45, by - co * 1.2, co * 2.9, co * 1.1, co * 0.3);
      ctx.fill();
      ctx.restore();
      hat(ctx, R, W / 2, by - co * 0.55, co * 2.2, co * 0.9, HONG, sg);
      chuNeon(ctx, R, 'Love', W / 2, by - co * 0.62, co, HONG, sg);
    },

    /* DÂY ẢNH: dây đèn tròn võng ngang, năm polaroid kẹp gỗ đung đưa (khổ dọc: hai dây 2 + 3). */
    'day-anh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      function hangDay(slots, y0, vong, w, tre0, le) {
        var x0 = -W * 0.04;
        var x1 = W * 1.04;
        dayDen(ctx, R, x0, x1, y0, vong, lt, S.hien(lt, dur, tre0));
        var n = slots.length;
        slots.forEach(function (slot, i) {
          var cx = W * (le + (1 - le * 2) * i / Math.max(1, n - 1));
          polaroid(ctx, R, slot, cx, dayY(cx, x0, x1, y0, vong), w, lt, dur, S.hien(lt, dur, tre0 + 0.1 + i * 0.12), slot.index + i);
        });
      }
      if (P) {
        hangDay(s.slots.slice(0, 2), H * 0.07, H * 0.03, W * 0.4, 0, 0.25);
        hangDay(s.slots.slice(2), H * 0.5, H * 0.035, W * 0.28, 0.25, 0.18);
        return;
      }
      hangDay(s.slots, H * 0.15, H * 0.12, W * 0.168, 0, 0.11);
    },

    /* TƯỜNG TIVI: sáu tivi cũ chồng thành bức tường, màn bật lên từ một vạch sáng lần lượt, ăng-ten trên hàng đầu. */
    'tuong-tivi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      var THAN = [['#5fb8b0', '#2e6c68'], ['#e8dcc4', '#a89880'], ['#d0505a', '#7a2430'], ['#f0b850', '#a07020'], ['#8a70c8', '#4a3880'], ['#4a4a52', '#22222a']];
      s.slots.forEach(function (slot, i) {
        var cot = P ? i % 2 : i % 3;
        var hang = P ? Math.floor(i / 2) : Math.floor(i / 3);
        var w = P ? W * 0.45 : W * 0.28;
        var h = P ? H * 0.235 : H * 0.38;
        var cx = P ? W * (cot ? 0.735 : 0.265) : W * (0.2 + cot * 0.3);
        var y = P ? H * (0.12 + hang * 0.28) : H * (0.14 + hang * 0.42);
        // hàng trên lệch nhẹ như tivi chồng tay
        cx += (hang % 2 ? 1 : -1) * R.u * (cot - (P ? 0.5 : 1)) * 0.8;
        tivi(ctx, R, slot, cx - w / 2, y, w, h, lt, dur, S.hien(lt, dur, i * 0.08), THAN[(slot.index + i) % THAN.length], 0.2 + i * 0.18, hang === 0);
      });
    }
  };

  S.dinh('neon-love', {
    effect: 'neon-love',
    mau: [HONG, TIM, TRANG],
    nen: ['#1a0c14', '#2a1018', '#3a1418'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fff4fb',
      inkSoft: '#f6d4ec',
      accent: '#ff7ad6',
      accentDeep: '#ffb0e8',
      line: '255, 70, 180',
      metal: [[0, '#fff0fa'], [0.32, '#ffb0e4'], [0.62, '#ff58c0'], [1, '#ffe4f6']],
      shine: '255, 236, 250',
      textGlow: 'rgba(255, 70, 180, .55)',
      textHalo: 'rgba(16, 6, 14, .9)',
      paper: '#24121e',
      paperStroke: 'rgba(255, 70, 180, .5)',
      printRadius: 0.5,
      blank: '#2a1424',
      blankLine: '255, 70, 180',
      blankText: '255, 236, 250',
      blankLabel: '246, 212, 236',
      shadow: 'rgba(10, 2, 8, .8)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'heart',
      vignette: '12, 4, 10',
      wash: '30, 10, 24'
    }
  });
})(window);
