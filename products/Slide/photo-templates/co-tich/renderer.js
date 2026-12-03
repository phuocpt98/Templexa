/*
 * Mẫu slide ảnh "Cổ tích" (user đặt hàng 2026-09-30) — phong cách truyện thần tiên:
 * trời đêm xanh tím, lâu đài xa xa có cửa sổ sáng đèn, đom đóm và bụi tiên bay khắp màn, chữ vàng kim.
 *
 * Ba hiệu ứng trình chiếu ảnh khách chọn — chưa mẫu nào trong bộ có:
 *   bui-tien   Hàng trăm hạt sáng bay tới rồi TỤ LẠI thành bức ảnh; hết cảnh thì ảnh tan ra thành bụi bay đi.
 *   guong-than Ảnh hiện trong khung gương bầu dục, mặt gương GỢN SÓNG rồi lắng dần.
 *   bong-bong  Ảnh trôi trong bong bóng xà phòng có viền ngũ sắc; den-long là bản đèn lồng của cùng ý đó.
 * Ba bố cục còn lại (doi-canh / vuon-sao / dai-sao) để đủ mọi số ảnh 1…6 — trang chiếu thiếu ảnh thì
 * đổi sang bố cục vừa số ảnh còn lại TRONG CHÍNH MẪU NÀY (album-data.js layoutForCount).
 *
 * Mọi chuyển động tính thẳng từ thời gian nên trang chiếu, khung xem trước và video tải về giống hệt nhau.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;
  var hash = K.hash;
  var enter = K.enter;
  var leave = K.leave;
  var lerp = K.lerp;
  var clamp01 = K.clamp01;
  var easeOut = K.easeOut;
  var easeInOut = K.easeInOut;
  var smooth = K.smooth;

  var GOLD = [[0, '#fff3cf'], [0.4, '#ffd98a'], [0.62, '#fff8e2'], [1, '#e8b45c']];

  function goldGrad(ctx, x0, y0, x1, y1) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    GOLD.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    return g;
  }

  /** Ảnh vào một khung chữ nhật; ô chưa có ảnh thì vẽ khung đánh số của bộ kit */
  function photoIn(ctx, R, slot, x, y, w, h, kb) {
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, x, y, w, h, kb);
    else K.drawBlank(ctx, R, x, y, w, h, slot);
  }

  /** Đường viền lấp lánh chạy quanh một hình đã tạo sẵn trong path hiện tại */
  function sparkleRim(ctx, R, cx, cy, rx, ry, count, t, alpha) {
    var u = R.u;
    for (var i = 0; i < count; i++) {
      var a = (i / count) * TAU + t * 0.35 + hash(i * 3.7) * 0.4;
      var tw = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(t * 1.7 + i * 1.9)), 3);
      var s = u * (0.45 + 0.5 * hash(i * 5.1)) * tw;
      ctx.globalAlpha = alpha * tw;
      ctx.drawImage(R.dust, cx + Math.cos(a) * rx - s, cy + Math.sin(a) * ry - s, s * 2, s * 2);
    }
    ctx.globalAlpha = 1;
  }

  // ── Nền dựng sẵn ────────────────────────────────────────────────────────
  /**
   * Bóng lâu đài phía chân trời: một cụm có thân chính ở giữa, hai tháp hai bên và mấy chóp nhọn.
   * Vẽ THEO CỤM chứ không rải đều — rải đều thì ra dãy nhà phố chứ không ra lâu đài.
   */
  function drawCastle(g, cx, baseY, w, h) {
    var towers = [
      // [lệch ngang so với tâm, chiều cao, bề ngang]
      [-0.42, 0.52, 0.1], [-0.24, 0.78, 0.12], [0, 1, 0.17], [0.24, 0.82, 0.12], [0.42, 0.56, 0.1]
    ];
    g.fillStyle = '#150b30';
    // thân thành nối các tháp
    g.fillRect(cx - w * 0.48, baseY - h * 0.34, w * 0.96, h * 0.34);
    towers.forEach(function (t) {
      var tx = cx + w * t[0];
      var th = h * t[1];
      var tw = w * t[2];
      g.fillRect(tx - tw / 2, baseY - th, tw, th);
      // chóp nhọn
      g.beginPath();
      g.moveTo(tx - tw * 0.72, baseY - th);
      g.lineTo(tx, baseY - th - h * 0.3);
      g.lineTo(tx + tw * 0.72, baseY - th);
      g.closePath();
      g.fill();
    });
    // cổng vòm giữa thành
    g.globalCompositeOperation = 'destination-out';
    var gw = w * 0.075;
    g.beginPath();
    g.moveTo(cx - gw, baseY);
    g.lineTo(cx - gw, baseY - h * 0.16);
    g.arc(cx, baseY - h * 0.16, gw, Math.PI, 0);
    g.lineTo(cx + gw, baseY);
    g.closePath();
    g.fill();
    g.globalCompositeOperation = 'source-over';
    // cửa sổ sáng đèn rải trên các tháp + thân thành
    for (var i = 0; i < 26; i++) {
      var t2 = towers[i % towers.length];
      var wx = cx + w * t2[0] + (hash(i * 2.3) - 0.5) * w * t2[2] * 0.7;
      var wy = baseY - h * (0.06 + 0.72 * t2[1] * hash(i * 4.7));
      var ww = Math.max(1, w * 0.012);
      g.globalAlpha = 0.45 + 0.55 * hash(i * 6.1);
      g.fillStyle = '#ffd98a';
      g.fillRect(wx, wy, ww, ww * 1.7);
    }
    // ánh đèn hắt ra từ cổng
    g.globalAlpha = 0.5;
    g.fillStyle = '#ffc97a';
    g.fillRect(cx - gw * 0.8, baseY - h * 0.15, gw * 1.6, h * 0.15);
    g.globalAlpha = 1;
  }

  function buildSky(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#080520');
    sky.addColorStop(0.42, '#1b1040');
    sky.addColorStop(0.72, '#3a1a5e');
    sky.addColorStop(1, '#5a2463');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // sao trời — dày ở trên, thưa dần xuống chân trời
    var stars = R.count(R.preview ? 320 : 640);
    for (var i = 0; i < stars; i++) {
      var sy = Math.pow(hash(i * 5.3), 1.5) * H * 0.82;
      g.globalAlpha = 0.25 + 0.75 * hash(i * 7.9);
      g.fillStyle = hash(i * 11.3) < 0.18 ? '#ffe9b8' : '#eef0ff';
      g.beginPath();
      g.arc(hash(i * 3.1) * W, sy, Math.max(0.5, R.u * 0.095 * (0.4 + hash(i * 9.1))), 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;

    /* Vầng trăng lưỡi liềm + quầng sáng.
       ⚠️ Khoét lưỡi liềm bằng destination-out phải làm trên CANVAS RIÊNG rồi mới ghép vào trời:
       khoét thẳng trên canvas trời thì thủng luôn cả nền, ra một lỗ ĐEN giữa bầu trời. */
    var mx = W * (R.portrait ? 0.74 : 0.8);
    var my = H * (R.portrait ? 0.16 : 0.2);
    var mr = R.u * (R.portrait ? 4.6 : 4);
    var halo = K.radialSprite(256, [[0, 'rgba(255, 240, 200, .5)'], [0.35, 'rgba(255, 226, 168, .16)'], [1, 'rgba(255, 226, 168, 0)']]);
    g.drawImage(halo, mx - mr * 6, my - mr * 6, mr * 12, mr * 12);
    var mc = K.makeCanvas(mr * 2.4, mr * 2.4);
    var mg = mc.getContext('2d');
    mg.fillStyle = '#fff3d2';
    mg.beginPath();
    mg.arc(mr * 1.2, mr * 1.2, mr, 0, TAU);
    mg.fill();
    mg.globalCompositeOperation = 'destination-out';
    mg.beginPath();
    mg.arc(mr * 1.2 + mr * 0.44, mr * 1.2 - mr * 0.3, mr * 0.92, 0, TAU);
    mg.fill();
    g.drawImage(mc, mx - mr * 1.2, my - mr * 1.2);

    /* Chân trời: lâu đài đứng trên một dải đồi THẤP. Dải đồi cao quá thì khối đen chiếm mất
       một phần ba khung hình và ảnh đặt ở giữa trông như bị đè. */
    var hy = H * (R.portrait ? 0.85 : 0.84);
    drawCastle(g, W * (R.portrait ? 0.3 : 0.24), hy, W * (R.portrait ? 0.4 : 0.22), H * 0.2);
    var hillGrad = g.createLinearGradient(0, hy - H * 0.03, 0, H);
    hillGrad.addColorStop(0, '#1a0f38');
    hillGrad.addColorStop(1, '#0a0618');
    g.fillStyle = hillGrad;
    g.beginPath();
    g.moveTo(0, H);
    g.lineTo(0, hy);
    for (var x = 0; x <= W; x += W / 40) {
      g.lineTo(x, hy - Math.sin(x / W * 5.2) * H * 0.014 - hash(x) * H * 0.008);
    }
    g.lineTo(W, H);
    g.closePath();
    g.fill();
    return c;
  }

  /** Dải sáng mềm vắt ngang trời (cực quang) — dựng 1 lần, khi vẽ thì trượt ngang + đổi độ mờ */
  function buildAurora(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, Math.max(2, Math.round(H * 0.45)));
    var g = c.getContext('2d');
    var grad = g.createLinearGradient(0, 0, 0, c.height);
    grad.addColorStop(0, 'rgba(120, 90, 220, 0)');
    grad.addColorStop(0.45, 'rgba(150, 110, 235, .2)');
    grad.addColorStop(0.7, 'rgba(90, 190, 220, .14)');
    grad.addColorStop(1, 'rgba(90, 190, 220, 0)');
    g.fillStyle = grad;
    for (var i = 0; i < 26; i++) {
      var bx = (i / 26) * W;
      g.globalAlpha = 0.45 + 0.55 * hash(i * 3.3);
      g.fillRect(bx, 0, W / 26 + 1, c.height);
    }
    return c;
  }

  /** easeIn có trễ riêng cho từng hạt — dùng lúc bụi tiên tan ra ở cuối cảnh */
  function easeIn01(k, delay) {
    var v = clamp01((k - delay * 0.4) / (1 - delay * 0.4));
    return v * v;
  }

  // ── Bố cục ảnh ──────────────────────────────────────────────────────────
  var LAYOUTS = {
    /* BỤI TIÊN: hạt sáng bay tới tụ thành ảnh, hết cảnh lại tan ra bay đi */
    'bui-tien': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var box = K.fit(K.aspectFor(slot.photo, P ? 0.82 : 1.5), W * (P ? 0.78 : 0.56), H * (P ? 0.5 : 0.62));
      var cx = W / 2;
      var cy = H * (P ? 0.44 : 0.45);
      // Ảnh chỉ hiện SAU khi bụi đã tụ về gần đủ, không thì chưa kịp thấy hạt bay ảnh đã hiện xong
      var e = easeOut(clamp01((lt - 0.55) / 1.5));
      var out = leave(lt, dur, 1.2);
      var gone = 1 - out;                                 // hạt tan ra
      var x0 = cx - box.w / 2;
      var y0 = cy - box.h / 2;

      // ảnh hiện dần từ giữa ra, đúng nhịp hạt tụ lại
      var show = smooth(clamp01((e - 0.08) / 0.9)) * out;
      if (show > 0.004) {
        ctx.save();
        ctx.globalAlpha = show;
        K.roundRectPath(ctx, x0, y0, box.w, box.h, u * 1.2);
        ctx.save();
        ctx.clip();
        photoIn(ctx, R, slot, x0, y0, box.w, box.h, K.kenBurns(slot.index, lt, dur, 0.09));
        ctx.restore();
        ctx.strokeStyle = goldGrad(ctx, x0, y0, x0 + box.w, y0 + box.h);
        ctx.lineWidth = Math.max(1.2, u * 0.22);
        ctx.stroke();
        ctx.restore();
      }

      /* Hạt bụi tiên: mỗi hạt một đích riêng trên mặt ảnh.
         ⚠️ Điểm xuất phát phải nằm TRONG khung hình — trước đây đặt cách đích tới 0,75 lần cạnh dài
         nên suốt nửa giây đầu hạt còn ở ngoài màn, khách chỉ thấy một khung hình trống. */
      var n = R.count(R.preview ? 110 : 240);
      var reach = Math.min(W, H);
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < n; i++) {
        var tx = x0 + hash(i * 1.7) * box.w;
        var ty = y0 + hash(i * 2.9) * box.h;
        var ang = hash(i * 4.1) * TAU;
        var far = reach * (0.2 + 0.32 * hash(i * 6.3));
        var delay = hash(i * 8.7) * 0.5;
        var k = easeOut(clamp01((lt - 0.05 - delay) / 1.35));
        // lúc rời cảnh: bay ngược ra xa
        var kOut = easeIn01(gone, hash(i * 10.1));
        var px = lerp(tx + Math.cos(ang) * far, tx, k) + Math.cos(ang) * far * kOut;
        var py = lerp(ty + Math.sin(ang) * far, ty, k) + Math.sin(ang) * far * kOut;
        var tw = 0.4 + 0.6 * Math.pow(Math.max(0, Math.sin(lt * 5 + i * 1.7)), 2);
        // hạt sáng nhất lúc đang bay, mờ đi khi ảnh đã hiện rõ
        var a = Math.min(1, k * 2.4) * (1 - show * 0.94) * tw * out;
        if (a <= 0.01) continue;
        var sz = u * (0.5 + 0.9 * hash(i * 12.7)) * (1 + (1 - k) * 0.9);
        ctx.globalAlpha = a;
        ctx.drawImage(R.dust, px - sz, py - sz, sz * 2, sz * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.6, 1.2) * out;
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 4.6 : 4.2), gradient: true, maxWidth: W * 0.8 });
        K.put(ctx, cap, cx, cy + box.h / 2 + u * (P ? 5.4 : 5), en, (1 - en) * u * 1.2);
      }
    },

    /* GƯƠNG THẦN: ảnh trong khung gương bầu dục, mặt gương gợn sóng rồi lắng */
    'guong-than': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var rx = Math.min(W * (P ? 0.36 : 0.21), H * (P ? 0.25 : 0.35) / 1.22);
      var ry = rx * 1.22;
      var cx = W / 2;
      var cy = H * (P ? 0.43 : 0.45);
      var e = enter(lt, 0.15, 1.2);
      var out = leave(lt, dur, 1.1);
      var alpha = Math.min(1, e * 1.4) * out;
      if (alpha <= 0.01) return;

      // độ gợn tắt dần trong ~1,8 giây đầu, gợn nhẹ lại lúc rời cảnh
      var ripple = Math.pow(1 - clamp01((lt - 0.1) / 1.8), 2) + (1 - out) * 0.35;
      var kb = K.kenBurns(slot.index + 3, lt, dur, 0.08);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);
      ctx.scale(lerp(0.9, 1, e), lerp(0.9, 1, e));
      ctx.translate(-cx, -cy);

      // quầng sáng sau gương
      var gw = rx * 5;
      ctx.globalAlpha = alpha * (0.5 + 0.5 * ripple);
      ctx.drawImage(R.glow, cx - gw / 2, cy - gw / 2, gw, gw);
      ctx.globalAlpha = alpha;

      ctx.save();
      K.ellipsePath(ctx, cx, cy, rx * 2, ry * 2);
      ctx.clip();
      ctx.fillStyle = R.T.blank;
      ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      // vẽ ảnh thành từng dải ngang, mỗi dải lệch ngang theo sóng sin -> mặt gương gợn
      var img = R.image(slot.file);
      if (img) {
        var rows = R.count(R.preview ? 26 : 54);
        var rh = (ry * 2) / rows;
        for (var i = 0; i < rows; i++) {
          var sy = cy - ry + i * rh;
          var ph = (i / rows) * 9 - lt * 5.5;
          var dx = Math.sin(ph) * rx * 0.075 * ripple;
          ctx.save();
          ctx.beginPath();
          ctx.rect(cx - rx - u, sy, rx * 2 + u * 2, rh + 1);
          ctx.clip();
          ctx.translate(dx, 0);
          K.drawCover(ctx, img, cx - rx, cy - ry, rx * 2, ry * 2, kb);
          ctx.restore();
        }
      } else {
        K.drawBlank(ctx, R, cx - rx, cy - ry, rx * 2, ry * 2, slot);
      }
      // vệt sáng lướt trên mặt kính
      var shineX = cx - rx + ((lt * 0.28) % 1.6) * rx * 2;
      var sg = ctx.createLinearGradient(shineX - rx * 0.5, cy - ry, shineX + rx * 0.5, cy + ry);
      sg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      sg.addColorStop(0.5, 'rgba(255, 246, 220, .16)');
      sg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
      ctx.restore();

      // vòng sóng lan trên mặt gương lúc ảnh vừa hiện
      if (ripple > 0.03) {
        ctx.save();
        K.ellipsePath(ctx, cx, cy, rx * 2, ry * 2);
        ctx.clip();
        for (var r = 0; r < 3; r++) {
          var rp = ((lt * 0.75 + r * 0.33) % 1);
          ctx.globalAlpha = alpha * ripple * (1 - rp) * 0.5;
          ctx.strokeStyle = '#ffeec2';
          ctx.lineWidth = Math.max(1, u * 0.22);
          K.ellipsePath(ctx, cx, cy, rx * 2 * rp, ry * 2 * rp);
          ctx.stroke();
        }
        ctx.restore();
        ctx.globalAlpha = alpha;
      }

      // khung gương: viền vàng đôi + hạt ngọc + chỏm trên
      ctx.strokeStyle = goldGrad(ctx, cx - rx, cy - ry, cx + rx, cy + ry);
      ctx.lineWidth = Math.max(2, u * 0.62);
      K.ellipsePath(ctx, cx, cy, rx * 2, ry * 2);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, u * 0.18);
      K.ellipsePath(ctx, cx, cy, rx * 2 + u * 1.5, ry * 2 + u * 1.5);
      ctx.stroke();
      sparkleRim(ctx, R, cx, cy, rx + u * 0.75, ry + u * 0.75, R.count(R.preview ? 18 : 34), lt, alpha * 0.9);
      // chỏm hình ngôi sao trên đỉnh gương
      ctx.globalAlpha = alpha;
      var topY = cy - ry - u * 2.4;
      K.markShape(ctx, 'star', cx, topY, u * 1.5, goldGrad(ctx, cx - u * 1.5, topY - u * 1.5, cx + u * 1.5, topY + u * 1.5));
      ctx.restore();

      var names = K.coupleNames(R.data);
      if (names) {
        var en = enter(lt, 1.3, 1.2) * out;
        var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 4.4 : 4), gradient: true, maxWidth: W * 0.78 });
        K.put(ctx, cap, cx, cy + ry + u * (P ? 5.6 : 5.2), en, (1 - en) * u * 1.2);
      }
    },

    /* ĐÔI CÁNH CỬA: hai ảnh trong hai khung vòm, mở ra như hai cánh cửa phép */
    'doi-canh': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.1);
      var bw = P ? W * 0.56 : W * 0.27;
      var bh = P ? H * 0.27 : H * 0.56;
      s.slots.forEach(function (slot, i) {
        var e = enter(lt, 0.12 + i * 0.22, 1.25);
        var cx = P ? W / 2 : W * (i ? 0.7 : 0.3);
        var cy = P ? H * (i ? 0.68 : 0.32) : H * 0.47;
        var a = Math.min(1, e * 1.4) * out;
        if (a <= 0.01) return;
        var dir = i ? 1 : -1;
        ctx.save();
        ctx.globalAlpha = a;
        // mở ra từ mép ngoài: ép ngang rồi giãn về đủ khổ
        ctx.translate(cx + dir * bw * 0.5, cy);
        ctx.scale(lerp(0.18, 1, easeOut(e)), lerp(0.94, 1, e));
        ctx.translate(-(cx + dir * bw * 0.5), -cy);
        ctx.save();
        K.archPath(ctx, cx, cy, bw, bh);
        ctx.clip();
        photoIn(ctx, R, slot, cx - bw / 2, cy - bh / 2, bw, bh, K.kenBurns(slot.index + i, lt, dur, 0.08));
        ctx.restore();
        ctx.strokeStyle = goldGrad(ctx, cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2);
        ctx.lineWidth = Math.max(1.6, u * 0.36);
        K.archPath(ctx, cx, cy, bw, bh);
        ctx.stroke();
        ctx.restore();
        sparkleRim(ctx, R, cx, cy, bw / 2 + u * 0.6, bh / 2 + u * 0.6, R.count(R.preview ? 12 : 22), lt + i, a * 0.75);
      });
    },

    /* ĐÈN LỒNG TRÔI: ba ảnh trong ba chiếc đèn lồng bay lên, đung đưa nhẹ */
    'den-long': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.1);
      var lw = P ? W * 0.36 : W * 0.185;
      var lh = lw * 1.18;
      var spots = P ? [[0.3, 0.28], [0.7, 0.5], [0.34, 0.72]] : [[0.22, 0.42], [0.5, 0.56], [0.78, 0.4]];
      s.slots.forEach(function (slot, i) {
        var sp = spots[i] || spots[0];
        var e = enter(lt, 0.1 + i * 0.2, 1.3);
        var rise = (1 - easeOut(e)) * H * 0.16 - lt * u * 0.32;    // bay lên chầm chậm
        var sway = Math.sin(lt * 0.9 + i * 2.1) * u * 1.1;
        var cx = W * sp[0] + sway;
        var cy = H * sp[1] + rise;
        var a = Math.min(1, e * 1.4) * out;
        if (a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(cx, cy);
        ctx.rotate(Math.sin(lt * 0.9 + i * 2.1) * 0.035);
        // quầng lửa trong đèn
        var gw = lw * 2.6;
        ctx.globalAlpha = a * (0.55 + 0.2 * Math.sin(lt * 3 + i));
        ctx.drawImage(R.glow, -gw / 2, -gw / 2, gw, gw);
        ctx.globalAlpha = a;
        // thân đèn
        ctx.save();
        K.roundRectPath(ctx, -lw / 2, -lh / 2, lw, lh, u * 1.6);
        ctx.clip();
        photoIn(ctx, R, slot, -lw / 2, -lh / 2, lw, lh, K.kenBurns(slot.index + i * 2, lt, dur, 0.07));
        ctx.fillStyle = 'rgba(255, 190, 110, .13)';
        ctx.fillRect(-lw / 2, -lh / 2, lw, lh);
        ctx.restore();
        ctx.strokeStyle = goldGrad(ctx, -lw / 2, -lh / 2, lw / 2, lh / 2);
        ctx.lineWidth = Math.max(1.4, u * 0.3);
        K.roundRectPath(ctx, -lw / 2, -lh / 2, lw, lh, u * 1.6);
        ctx.stroke();
        // chóp hình thang + đáy + tua rua: có mấy nét này mới ra dáng đèn lồng, không thì chỉ là ô vuông bo góc
        var gold = goldGrad(ctx, -lw * 0.4, -lh / 2 - u * 2, lw * 0.4, lh / 2 + u * 2);
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.moveTo(-lw * 0.2, -lh / 2 - u * 1.9);
        ctx.lineTo(lw * 0.2, -lh / 2 - u * 1.9);
        ctx.lineTo(lw * 0.36, -lh / 2 - u * 0.2);
        ctx.lineTo(-lw * 0.36, -lh / 2 - u * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-lw * 0.3, lh / 2 + u * 0.2);
        ctx.lineTo(lw * 0.3, lh / 2 + u * 0.2);
        ctx.lineTo(lw * 0.18, lh / 2 + u * 1.3);
        ctx.lineTo(-lw * 0.18, lh / 2 + u * 1.3);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 217, 138, .6)';
        ctx.lineWidth = Math.max(1, u * 0.13);
        ctx.beginPath();
        ctx.moveTo(0, -lh / 2 - u * 1.9);
        ctx.lineTo(0, -lh / 2 - u * 4.2);
        ctx.stroke();
        for (var q = -1; q <= 1; q++) {
          ctx.beginPath();
          ctx.moveTo(q * lw * 0.11, lh / 2 + u * 1.3);
          ctx.lineTo(q * lw * 0.11 + Math.sin(lt * 1.6 + q) * u * 0.3, lh / 2 + u * 2.9);
          ctx.stroke();
        }
        ctx.restore();
      });
    },

    /* BONG BÓNG: bốn ảnh trôi trong bong bóng xà phòng, viền ngũ sắc + đốm sáng */
    'bong-bong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.1);
      var spots = P
        ? [[0.31, 0.26, 1], [0.69, 0.44, 0.84], [0.29, 0.62, 0.9], [0.67, 0.78, 0.74]]
        : [[0.22, 0.38, 0.86], [0.44, 0.58, 1], [0.66, 0.36, 0.92], [0.83, 0.62, 0.74]];
      s.slots.forEach(function (slot, i) {
        var sp = spots[i] || spots[0];
        var rad = Math.min(W, H) * (P ? 0.14 : 0.16) * sp[2];
        var e = enter(lt, 0.1 + i * 0.18, 1.35);
        var float = Math.sin(lt * 0.8 + i * 1.7) * u * 1.4 - lt * u * 0.22;
        var cx = W * sp[0] + Math.cos(lt * 0.55 + i * 2.3) * u * 1.2;
        var cy = H * sp[1] + float + (1 - easeOut(e)) * H * 0.1;
        var a = Math.min(1, e * 1.35) * out;
        if (a <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, TAU);
        ctx.clip();
        photoIn(ctx, R, slot, cx - rad, cy - rad, rad * 2, rad * 2, K.kenBurns(slot.index + i * 3, lt, dur, 0.07));
        ctx.restore();
        // màng xà phòng: vành ngũ sắc + vệt sáng lệch tâm
        var rim = ctx.createLinearGradient(cx - rad, cy - rad, cx + rad, cy + rad);
        rim.addColorStop(0, 'rgba(255, 190, 240, .85)');
        rim.addColorStop(0.35, 'rgba(160, 230, 255, .8)');
        rim.addColorStop(0.62, 'rgba(255, 246, 190, .85)');
        rim.addColorStop(1, 'rgba(190, 170, 255, .8)');
        ctx.strokeStyle = rim;
        ctx.lineWidth = Math.max(2, u * 0.6);
        ctx.beginPath();
        ctx.arc(cx, cy, rad - u * 0.2, 0, TAU);
        ctx.stroke();
        // màng xà phòng hắt sáng vào trong: sáng ở mép trên trái, tối dần vào giữa
        var film = ctx.createRadialGradient(cx - rad * 0.35, cy - rad * 0.4, rad * 0.1, cx, cy, rad);
        film.addColorStop(0, 'rgba(255, 255, 255, .22)');
        film.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
        film.addColorStop(0.88, 'rgba(180, 210, 255, .18)');
        film.addColorStop(1, 'rgba(255, 220, 255, .38)');
        ctx.fillStyle = film;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, TAU);
        ctx.fill();
        // đốm sáng phản chiếu
        ctx.globalAlpha = a * 0.75;
        ctx.strokeStyle = 'rgba(255, 255, 255, .95)';
        ctx.lineWidth = Math.max(1.2, u * 0.26);
        ctx.beginPath();
        ctx.arc(cx, cy, rad * 0.8, Math.PI * 1.06, Math.PI * 1.42);
        ctx.stroke();
        ctx.restore();
      });
    },

    /* VƯỜN SAO: năm ảnh treo trên một cung sao, có sợi sáng nối */
    'vuon-sao': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.1);
      var n = s.slots.length;
      var bw = P ? W * 0.27 : W * 0.142;
      var bh = bw * 1.12;
      var pts = s.slots.map(function (slot, i) {
        var k = n > 1 ? i / (n - 1) : 0.5;
        return P
          ? { x: W * (0.29 + 0.42 * (i % 2)), y: H * (0.18 + 0.64 * k) }
          : { x: W * (0.115 + 0.77 * k), y: H * (0.47 + Math.sin(k * Math.PI) * -0.17 + (i % 2 ? 0.05 : -0.02)) };
      });
      // sợi sáng nối các ảnh
      var line = enter(lt, 0.1, 1.1) * out;
      if (line > 0.01) {
        ctx.globalAlpha = line * 0.55;
        ctx.strokeStyle = 'rgba(255, 226, 168, .8)';
        ctx.lineWidth = Math.max(1, u * 0.14);
        ctx.beginPath();
        pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      s.slots.forEach(function (slot, i) {
        var p = pts[i];
        var e = enter(lt, 0.25 + i * 0.13, 1.1);
        var bob = Math.sin(lt * 1.1 + i * 1.6) * u * 0.8;
        var a = Math.min(1, e * 1.4) * out;
        if (a <= 0.01) return;
        K.drawPrint(ctx, R, {
          cx: p.x, cy: p.y + bob + (1 - easeOut(e)) * u * 3,
          w: bw, h: bh,
          rot: (hash(slot.index + i) - 0.5) * 0.12,
          scale: lerp(0.8, 1, easeOut(e)),
          alpha: a, slot: slot, kb: K.kenBurns(slot.index + i * 4, lt, dur, 0.06)
        });
        // ngôi sao nhỏ trên mỗi ảnh
        ctx.globalAlpha = a * (0.5 + 0.5 * Math.pow(Math.max(0, Math.sin(lt * 2 + i * 1.3)), 3));
        K.markShape(ctx, 'star', p.x, p.y + bob - bh / 2 - u * 1.8, u * 0.95, '#ffeec2');
        ctx.globalAlpha = 1;
      });
    },

    /* DẢI SAO: sáu ảnh trôi ngang thành một dải, kéo theo vệt bụi tiên */
    'dai-sao': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var out = leave(lt, dur, 1.1);
      var n = s.slots.length;
      var bw = P ? W * 0.27 : W * 0.132;
      var bh = bw * 1.1;
      var gap = bw * 1.24;
      var span = gap * n;
      var drift = ((lt * u * 0.6) % span);
      var baseY = H * (P ? 0.48 : 0.47);
      s.slots.forEach(function (slot, i) {
        var e = enter(lt, 0.1 + i * 0.1, 1.1);
        var x = W * 0.5 - span / 2 + i * gap + gap / 2 - drift * 0.14;
        var wave = Math.sin((x / W) * 4 + lt * 0.7) * H * 0.045;
        var a = Math.min(1, e * 1.4) * out;
        if (a <= 0.01) return;
        K.drawPrint(ctx, R, {
          cx: x, cy: baseY + wave,
          w: bw, h: bh,
          rot: Math.sin((x / W) * 4 + lt * 0.7) * 0.09,
          scale: lerp(0.84, 1, easeOut(e)),
          alpha: a, slot: slot, kb: K.kenBurns(slot.index + i * 5, lt, dur, 0.06)
        });
      });
      // vệt bụi tiên chạy dọc dải ảnh
      ctx.globalCompositeOperation = 'lighter';
      var m = R.count(R.preview ? 26 : 56);
      for (var i2 = 0; i2 < m; i2++) {
        var t2 = (lt * 0.3 + hash(i2 * 4.3)) % 1;
        var px = lerp(W * 0.06, W * 0.94, t2);
        var py = baseY + Math.sin((px / W) * 4 + lt * 0.7) * H * 0.045 + (hash(i2 * 7.1) - 0.5) * bh * 1.5;
        var sz = u * (0.35 + 0.5 * hash(i2 * 9.7));
        ctx.globalAlpha = out * (0.25 + 0.55 * Math.sin(t2 * Math.PI));
        ctx.drawImage(R.dust, px - sz, py - sz, sz * 2, sz * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
  };

  K.define('co-tich', {
    ink: '#fdf6ff',
    inkSoft: '#d9c8f4',
    accent: '#ffd98a',
    accentDeep: '#ffc45f',
    line: '226, 200, 255',
    metal: GOLD,
    shine: '255, 240, 200',
    textGlow: 'rgba(255, 200, 110, .5)',
    textHalo: 'rgba(12, 6, 30, .88)',
    paper: '#fdf7ec',
    paperStroke: 'rgba(255, 226, 168, .5)',
    printRadius: 1.1,
    blank: '#1d1140',
    blankLine: '190, 165, 240',
    blankText: '236, 224, 255',
    blankLabel: '198, 178, 236',
    shadow: 'rgba(120, 70, 200, .6)',
    shadowAlpha: 0.5,
    portraitShadowAlpha: 0.55,
    mark: 'star',
    portrait: 'arch',          // ảnh cô dâu / chú rể trong khung vòm như cửa sổ lâu đài
    vignette: '8, 4, 24',
    wash: '14, 7, 34',

    layouts: LAYOUTS,

    setup: function (R) {
      R.dust = K.radialSprite(48, [[0, 'rgba(255, 246, 214, 1)'], [0.32, 'rgba(255, 214, 132, .75)'], [1, 'rgba(255, 200, 110, 0)']]);
      R.glow = K.radialSprite(256, [[0, 'rgba(255, 220, 150, .55)'], [0.4, 'rgba(255, 196, 110, .17)'], [1, 'rgba(255, 196, 110, 0)']]);
      R.fly = K.radialSprite(64, [[0, 'rgba(214, 255, 190, 1)'], [0.35, 'rgba(170, 245, 150, .55)'], [1, 'rgba(150, 240, 140, 0)']]);
    },

    layout: function (R) {
      R.sky = buildSky(R);
      R.aurora = buildAurora(R);
    },

    background: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      ctx.drawImage(R.sky, 0, 0);

      // cực quang trượt ngang, hơi thở theo thời gian
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.35 + 0.15 * Math.sin(wall * 0.22);
      var ax = -((wall * u * 0.45) % (W * 0.5));
      ctx.drawImage(R.aurora, ax, H * 0.06);
      ctx.drawImage(R.aurora, ax + W * 0.5, H * 0.06);
      ctx.restore();

      // sao lấp lánh thêm trên nền sao tĩnh
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var stars = R.count(R.preview ? 16 : 30);
      for (var i = 0; i < stars; i++) {
        var tw = Math.pow(Math.max(0, Math.sin(wall * (0.7 + hash(i * 2.1) * 1.3) + i * 2.7)), 12);
        if (tw < 0.02) continue;
        var sx = hash(i * 3.3) * W;
        var sy = Math.pow(hash(i * 5.9), 1.5) * H * 0.7;
        var sz = u * (1 + 1.6 * hash(i * 8.3)) * tw;
        ctx.globalAlpha = tw;
        ctx.drawImage(R.dust, sx - sz, sy - sz, sz * 2, sz * 2);
      }

      // bụi tiên trôi khắp màn
      var motes = R.count(R.preview ? 38 : 80);
      for (var j = 0; j < motes; j++) {
        var sp = 0.3 + hash(j * 4.7) * 0.7;
        var my = H * 1.05 - ((wall * u * sp * 1.6 + hash(j * 6.1) * H * 1.3) % (H * 1.3));
        var mx = hash(j * 2.9) * W + Math.sin(wall * 0.5 + j * 1.4) * u * 2.4;
        var ms = u * (0.25 + 0.5 * hash(j * 9.3));
        ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(wall * 1.3 + j));
        ctx.drawImage(R.dust, mx - ms, my - ms, ms * 2, ms * 2);
      }

      // đom đóm: bay chậm theo quỹ đạo riêng, sáng tắt như thở
      var flies = R.count(R.preview ? 5 : 11);
      for (var f = 0; f < flies; f++) {
        var pulse = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(wall * (0.8 + hash(f * 3.7) * 0.7) + f * 1.9)), 2);
        var fx = W * (0.08 + 0.84 * hash(f * 5.1)) + Math.sin(wall * (0.35 + hash(f * 7.3) * 0.3) + f) * W * 0.07;
        var fy = H * (0.25 + 0.6 * hash(f * 11.7)) + Math.cos(wall * (0.28 + hash(f * 13.1) * 0.25) + f * 2.2) * H * 0.09;
        var fs = u * (1.1 + 0.9 * hash(f * 15.3)) * pulse;
        ctx.globalAlpha = pulse * 0.85;
        ctx.drawImage(R.fly, fx - fs * 2, fy - fs * 2, fs * 4, fs * 4);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    },

    frame: function (ctx, R, wall) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      ctx.drawImage(R.vignette, 0, 0);
      // bốn góc: nhánh dây leo vàng + một ngôi sao thở nhẹ
      var m = u * 3.4;
      var len = u * (R.portrait ? 9 : 11);
      [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(function (c, i) {
        ctx.save();
        ctx.translate(c[0], c[1]);
        ctx.scale(c[2], c[3]);
        ctx.strokeStyle = goldGrad(ctx, 0, 0, len, len);
        ctx.lineWidth = Math.max(1, u * 0.2);
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(0, len);
        ctx.quadraticCurveTo(0, 0, len, 0);
        ctx.stroke();
        // ba lá nhỏ trên nhánh
        for (var k = 1; k <= 3; k++) {
          var t = k / 4;
          var lx = len * t * t;
          var ly = len * (1 - t) * (1 - t);
          ctx.beginPath();
          ctx.ellipse(lx, ly, u * 0.7, u * 0.32, -0.8 + t, 0, TAU);
          ctx.fillStyle = 'rgba(255, 217, 138, .5)';
          ctx.fill();
        }
        var tw = 0.45 + 0.55 * Math.pow(Math.max(0, Math.sin(wall * 0.9 + i * 1.6)), 3);
        ctx.globalAlpha = tw;
        K.markShape(ctx, 'star', len * 0.62, len * 0.62, u * 0.85, '#ffeec2');
        ctx.restore();
      });
      ctx.globalAlpha = 1;
    },

    /** Cảnh mở đầu: một ngôi sao băng vụt qua trời */
    decorate: {
      opening: function (ctx, R, s, lt) {
        var W = R.W;
        var H = R.H;
        var u = R.u;
        var k = clamp01((lt - 1.2) / 1.5);
        if (k <= 0 || k >= 1) return;
        var x = lerp(W * 0.12, W * 0.68, easeInOut(k));
        var y = lerp(H * 0.08, H * 0.3, easeInOut(k));
        var fade = Math.sin(k * Math.PI);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        var tail = ctx.createLinearGradient(x - u * 14, y - u * 7, x, y);
        tail.addColorStop(0, 'rgba(255, 226, 168, 0)');
        tail.addColorStop(1, 'rgba(255, 246, 214, .8)');
        ctx.strokeStyle = tail;
        ctx.lineWidth = Math.max(1.4, u * 0.3);
        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.moveTo(x - u * 14, y - u * 7);
        ctx.lineTo(x, y);
        ctx.stroke();
        var hs = u * 1.6 * fade;
        ctx.drawImage(R.dust, x - hs, y - hs, hs * 2, hs * 2);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    }
  });
})(window);
