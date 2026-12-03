/*
 * Mẫu slide ảnh "Chữ lồng ảnh" (chu-long-anh) — user yêu cầu 2026-09-23.
 * Phong cách tạp chí cưới: nền giấy ngà, chữ serif khổ lớn, đường kẻ mảnh và nhiều khoảng trắng. Ba điểm đặt hàng:
 *   1. Cảnh MỞ ĐẦU đã có ảnh ngay (một khung ảnh lớn mở ra) kèm NGÀY CƯỚI cỡ lớn ngay dưới tên.
 *   2. Cảnh CÔ DÂU CHÚ RỂ tách đôi: nửa đầu riêng chú rể, nửa sau riêng cô dâu (ảnh đổi bên, chữ đổi bên).
 *   3. CHỮ LỒNG ẢNH: ngày cưới ("20.12"), "LOVE" và lời cảm ơn được lấp đầy bằng chính ảnh cưới.
 * Cách lồng ảnh vào chữ: lấy canvas chữ do photo-kit dựng sẵn (R.text) làm KHUÔN — vẽ ảnh ra canvas tạm rồi
 * ghép 'destination-in' theo khuôn đó. Không dùng ctx.clip() vì canvas không có đường viền chữ.
 * Ảnh dùng để lồng: ảnh của chính cảnh đó, không có thì lấy ảnh đầu tiên của slide (coverKey); không có ảnh nào
 * thì chữ tô màu mực bình thường (lúc khách chưa tải ảnh, khung xem trước vẫn đẹp).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var A = root.SlideAlbum;
  var Wd = root.SlideWedding;
  var enter = K.enter;
  var leave = K.leave;
  var easeInOut = K.easeInOut;
  var easeOut = K.easeOut;
  var clamp01 = K.clamp01;
  var lerp = K.lerp;

  var PAPER = '#faf6ef';
  var INK = '#241f1a';
  var GOLD = 'rgba(176, 134, 74, ';
  var HAIR = 'rgba(36, 31, 26, .22)';

  // ── Tiện ích ─────────────────────────────────────────────────────────────

  /** Khoá ảnh kèm vùng cắt của ô (photo-kit đọc "<file>|x,y,w,h") */
  function slotKey(d, slot, file) {
    var crop = d.crops ? d.crops[slot] : null;
    return A && A.cropKey ? A.cropKey(file, crop) : file || '';
  }

  /** Ảnh đầu tiên có thật trong slide — dùng lấp vào chữ ở những cảnh không có ảnh riêng */
  function coverKey(R) {
    if (R.cover && R.cover.tl === R.tl) return R.cover.key;
    var key = '';
    var scenes = (R.tl && R.tl.scenes) || [];
    for (var i = 0; i < scenes.length && !key; i++) {
      var s = scenes[i];
      if (s.slots) {
        for (var j = 0; j < s.slots.length && !key; j++) {
          if (s.slots[j].photo) key = s.slots[j].file;
        }
      } else if (s.cover) {
        key = s.cover;
      }
    }
    var d = R.data;
    if (!key && d.groomPhoto) key = slotKey(d, 'groomPhoto', d.groomPhoto);
    if (!key && d.bridePhoto) key = slotKey(d, 'bridePhoto', d.bridePhoto);
    R.cover = { tl: R.tl, key: key };
    return key;
  }

  /** Canvas tạm để cắt ảnh theo khuôn chữ (chỉ nở ra, không thu lại) */
  function scratch(R, w, h) {
    var m = R.mask;
    if (!m || m.width < w || m.height < h) {
      m = R.mask = K.makeCanvas(Math.max(w, m ? m.width : 0), Math.max(h, m ? m.height : 0));
    }
    return m;
  }

  /**
   * Chữ lồng ảnh: vẽ layer chữ (mặt nạ trắng) bằng ảnh `key`. Không có ảnh thì trả false để nơi gọi tô màu mực.
   * reveal < 1: chữ hiện dần từ trái sang phải như đang viết.
   */
  function photoText(ctx, R, layer, x, y, key, alpha, kb, reveal) {
    if (alpha <= 0.004) return true;
    var img = key ? R.image(key) : null;
    if (!img) return false;
    var lw = layer.canvas.width;
    var lh = layer.canvas.height;
    var m = scratch(R, lw, lh);
    var g = m.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, lw, lh);
    K.drawCover(g, img, 0, 0, lw, lh, kb);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(layer.canvas, 0, 0);
    g.globalCompositeOperation = 'source-over';
    var dx = Math.round(x - layer.cx);
    var dy = Math.round(y - layer.cy);
    ctx.save();
    if (reveal != null && reveal < 1) {
      ctx.beginPath();
      ctx.rect(dx, dy, lw * clamp01(reveal), lh);
      ctx.clip();
    }
    ctx.globalAlpha = clamp01(alpha);
    ctx.drawImage(m, 0, 0, lw, lh, dx, dy, lw, lh);
    ctx.restore();
    return true;
  }

  /** Một từ khổ lớn: thử lồng ảnh, không có ảnh thì tô màu mực (2 layer khác nhau nên phải dựng cả hai lúc cần) */
  function bigWord(ctx, R, spec, x, y, key, alpha, kb, reveal) {
    var mask = R.text(Object.assign({}, spec, { color: '#ffffff', gradient: false }));
    if (photoText(ctx, R, mask, x, y, key, alpha, kb, reveal)) return mask;
    var solid = R.text(Object.assign({}, spec, { gradient: true }));
    if (reveal != null && reveal < 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - solid.cx, y - solid.cy, solid.canvas.width * clamp01(reveal), solid.canvas.height);
      ctx.clip();
      K.put(ctx, solid, x, y, alpha);
      ctx.restore();
    } else {
      K.put(ctx, solid, x, y, alpha);
    }
    return solid;
  }

  /** Chữ canh trái từ mép x0 */
  function putLeft(ctx, layer, x0, y, alpha, dy) {
    K.put(ctx, layer, x0 + layer.width / 2, y, alpha, dy);
  }

  /** Đường kẻ mảnh chạy ra từ mép trái */
  function rule(ctx, R, x0, y, len, alpha, gold) {
    if (alpha <= 0.004 || len <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.fillStyle = gold ? GOLD + '.85)' : HAIR;
    ctx.fillRect(x0, y, len, Math.max(1, R.u * 0.07));
    ctx.restore();
  }

  /** Khung ảnh chữ nhật kiểu tạp chí: ảnh lộ dần như kéo rèm + chỉ vàng mảnh lệch ra ngoài */
  function panel(ctx, R, x, y, w, h, slot, kb, reveal, from, alpha) {
    if (alpha <= 0.004 || reveal <= 0) return;
    var u = R.u;
    var k = easeInOut(reveal);
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.beginPath();
    if (from === 'left') ctx.rect(x, y, w * k, h);
    else if (from === 'right') ctx.rect(x + w * (1 - k), y, w * k, h);
    else if (from === 'top') ctx.rect(x, y, w, h * k);
    else ctx.rect(x, y + h * (1 - k), w, h * k);
    ctx.clip();
    var img = R.image(slot.file);
    // bóng đổ mềm phía dưới khung ảnh
    ctx.globalAlpha = clamp01(alpha) * 0.5;
    ctx.drawImage(R.shadow, x - w * 0.3, y - h * 0.3 + u * 0.9, w * 1.6, h * 1.6);
    ctx.globalAlpha = clamp01(alpha);
    if (img) K.drawCover(ctx, img, x, y, w, h, kb);
    else K.drawBlank(ctx, R, x, y, w, h, slot);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = clamp01(alpha) * k * 0.5;
    ctx.strokeStyle = GOLD + '.9)';
    ctx.lineWidth = Math.max(1, u * 0.07);
    ctx.strokeRect(x + u * 0.9, y + u * 0.9, w - u * 1.8, h - u * 1.8);
    ctx.restore();
  }

  // ── Nền giấy ─────────────────────────────────────────────────────────────
  function buildPage(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.fillStyle = PAPER;
    g.fillRect(0, 0, W, H);
    var warm = g.createRadialGradient(W * 0.22, H * 0.18, 0, W * 0.22, H * 0.18, Math.hypot(W, H) * 0.85);
    warm.addColorStop(0, 'rgba(255, 252, 245, 1)');
    warm.addColorStop(1, 'rgba(240, 232, 219, 0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, W, H);
    var cool = g.createLinearGradient(W, H, W * 0.45, H * 0.5);
    cool.addColorStop(0, 'rgba(226, 217, 203, .55)');
    cool.addColorStop(1, 'rgba(226, 217, 203, 0)');
    g.fillStyle = cool;
    g.fillRect(0, 0, W, H);
    g.fillStyle = g.createPattern(K.paperNoise(), 'repeat');
    g.fillRect(0, 0, W, H);
    // khung kẻ mảnh của trang (nằm DƯỚI ảnh: ảnh tràn ra thì che đi như trang tạp chí thật)
    var m = u * 2.6;
    g.strokeStyle = HAIR;
    g.lineWidth = Math.max(1, u * 0.06);
    g.strokeRect(m, m, W - m * 2, H - m * 2);
    g.fillStyle = GOLD + '.55)';
    [[m, m], [W - m, m], [m, H - m], [W - m, H - m]].forEach(function (p) {
      g.fillRect(p[0] - u * 0.5, p[1] - u * 0.04, u, Math.max(1, u * 0.08));
      g.fillRect(p[0] - u * 0.04, p[1] - u * 0.5, Math.max(1, u * 0.08), u);
    });
    return c;
  }

  // ── Cảnh riêng ───────────────────────────────────────────────────────────

  /** Mở đầu: ảnh lớn mở ra ngay + tên + NGÀY CƯỚI cỡ lớn (yêu cầu 1) */
  function opening(ctx, R, s, lt, dur) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    var d = R.data;
    var ph = d.placeholder || {};
    var out = leave(lt, dur, 1.1);
    var m = u * 4;
    var key = coverKey(R);
    var slot = { file: key, index: -1, label: 'Ảnh cưới' };

    // Ảnh TRÀN MÉP như trang tạp chí; chữ nằm trọn trong cột giấy còn lại
    var px, py, pw, phh, x0, colW, top, bottom;
    if (P) {
      px = 0;
      py = 0;
      pw = W;
      phh = H * 0.46;
      x0 = m * 1.6;
      colW = W - x0 * 2;
      top = phh + m * 1.4;
      bottom = H - m * 1.6;
    } else {
      px = W * 0.54;
      py = 0;
      pw = W - px;
      phh = H;
      x0 = W * 0.072;
      colW = px - x0 - m * 2.4;
      top = m * 1.6;
      bottom = H - m * 1.6;
    }
    panel(ctx, R, px, py, pw, phh, slot, K.kenBurns(3, lt, dur, 0.1), easeOut(lt / 1.5), P ? 'top' : 'right', out);

    // Đo trước chiều cao cả cột rồi mới vẽ -> khối chữ luôn nằm giữa phần giấy, không lệch lên trên
    var info = Wd && Wd.describeDate(d.date, false);
    var keys = d.brideFirst ? ['bride', 'groom'] : ['groom', 'bride'];
    var nameSize = u * (P ? 6.2 : 6);

    /* Logo lồng chữ cái đầu cô dâu – chú rể (user báo thiếu 2026-10-03).
       ⚠️ Ba vị trí `tt` / `amp` / `dt` nằm TRONG cảnh mở đầu; mẫu này tự vẽ cảnh ấy nên phải tự vẽ logo.
       Cột chữ ở đây là một CHỒNG DÒNG đo chiều cao rồi mới căn giữa, nên logo cũng là MỘT DÒNG trong
       chồng đó — chen vào đúng chỗ là cả cột tự dãn ra, không đè lên dòng nào. */
    var MG = root.SlideMonogram;
    var mono = K.monoOpts(R, u * (d.mono === 'amp' ? 4.2 : 4.6));
    if (mono) mono = K.fitMono(mono, u * 6.2);   // chặn trần: kéo cỡ 200% thì cột chữ tràn khỏi trang giấy
    var monoW = mono ? MG.measure(ctx, mono).w : 0;
    var monoRow = function (gap, delay) {
      return { layer: { width: monoW, height: mono.px * K.MONO_H }, gap: gap, delay: delay, mono: true };
    };

    var rows = [];
    if (mono && d.mono === 'tt') rows.push(monoRow(u * 2.6, 0.15));
    if (d.title) {
      rows.push({ layer: R.text({ text: d.title, font: R.fonts.body, size: u * 1.35, weight: 600, spacing: 0.34, upper: true, color: 'rgba(154, 113, 54, 1)', maxWidth: colW }), gap: u * 3.6, kind: 'kick' });
    }
    rows.push({ layer: R.text({ text: d[keys[0]], font: R.fonts.name, size: nameSize, weight: 600, gradient: true, maxWidth: colW }), gap: u * 1.2, key: keys[0], delay: 0.7 });
    if (mono && d.mono === 'amp') rows.push(monoRow(u * 1.2, 1));
    else rows.push({ layer: R.text({ text: '&', font: R.fonts.name, size: u * 3.6, italic: true, color: GOLD + '1)' }), gap: u * 1.2, delay: 1 });
    rows.push({ layer: R.text({ text: d[keys[1]], font: R.fonts.name, size: nameSize, weight: 600, gradient: true, maxWidth: colW }), gap: u * 4.4, key: keys[1], delay: 1 });
    if (info) {
      rows.push({ layer: R.text({ text: 'Ngày cưới', font: R.fonts.body, size: u * 1.2, weight: 600, spacing: 0.34, upper: true, color: 'rgba(111, 103, 92, 1)' }), gap: u * 2, delay: 1.5 });
      rows.push({ big: { text: info.day + '.' + info.month + '.' + info.year, font: R.fonts.name, size: u * (P ? 7.6 : 8.4), weight: 700, spacing: 0.02, maxWidth: colW }, gap: 0, delay: 1.7 });
    }
    // Đóng ở chân cột, DƯỚI dòng ngày cưới — dòng ngày có `gap: 0` nên phải tự chừa khoảng ở đây
    if (mono && d.mono === 'dt') rows.push({ layer: { width: monoW, height: mono.px * K.MONO_H }, gap: 0, delay: 2, mono: true, lead: u * 3.4 });
    var total = 0;
    rows.forEach(function (r) {
      r.layer = r.layer || R.text(Object.assign({}, r.big, { color: '#ffffff', gradient: false }));
      total += r.layer.height + r.gap + (r.lead || 0);
    });
    var y = Math.max(top, (top + bottom) / 2 - total / 2);
    rows.forEach(function (r) {
      y += (r.lead || 0) + r.layer.height / 2;
      var dim = r.key && ph[r.key] ? 0.45 : 1;
      if (r.mono) {
        // Cả cột căn TRÁI nên logo cũng căn trái: tâm đặt ở x0 + nửa bề ngang logo
        var em = enter(lt, r.delay || 0.3, 1.3);
        MG.draw(ctx, x0 + r.layer.width / 2, y + (1 - em) * u * 1.6, Object.assign({}, mono, { alpha: em * out }));
      } else if (r.big) {
        bigWord(ctx, R, r.big, x0 + r.layer.width / 2, y, key, out * (ph.date ? 0.5 : 1), K.kenBurns(9, lt, dur, 0.07), easeInOut((lt - r.delay) / 1.5));
        rule(ctx, R, x0, y + r.layer.height / 2 + u * 1.6, colW * easeOut((lt - r.delay - 0.7) / 1.4), out * 0.9);
      } else {
        var e = enter(lt, r.delay || 0.3, 1.3);
        putLeft(ctx, r.layer, x0, y, e * out * dim, (1 - e) * u * (r.kind === 'kick' ? 1 : 1.8));
        if (r.kind === 'kick') rule(ctx, R, x0, y + r.layer.height, colW * 0.62 * easeOut((lt - 0.5) / 1.4), e * out, true);
      }
      y += r.layer.height / 2 + r.gap;
    });
  }

  /** Cô dâu chú rể: nửa đầu riêng chú rể, nửa sau riêng cô dâu (yêu cầu 2) */
  function couple(ctx, R, s, lt, dur) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    var d = R.data;
    var ph = d.placeholder || {};
    var half = dur / 2;
    var first = lt < half;
    var plt = first ? lt : lt - half;
    var people = [
      { key: 'groom', role: 'Chú rể', name: d.groom, file: slotKey(d, 'groomPhoto', d.groomPhoto), label: 'Ảnh chú rể' },
      { key: 'bride', role: 'Cô dâu', name: d.bride, file: slotKey(d, 'bridePhoto', d.bridePhoto), label: 'Ảnh cô dâu' }
    ];
    if (d.brideFirst) people.reverse();
    var p = people[first ? 0 : 1];
    var side = first ? 0 : 1;   // 0: ảnh bên trái, 1: ảnh bên phải
    var e = enter(plt, 0.15, 1.1);
    var out = leave(plt, half, 0.75);
    var alpha = e * out;
    var m = u * 4;
    var slot = { file: p.file, index: -1, label: p.label };

    // Ảnh tràn mép giấy (nửa trang), chữ nằm giữa phần giấy còn lại
    var px, py, pw, phh, x0, colW, cy;
    if (P) {
      px = 0;
      pw = W;
      py = 0;
      phh = H * 0.52;
      x0 = m * 1.6;
      colW = W - x0 * 2;
      cy = H * 0.76;
    } else {
      pw = W * 0.46;
      phh = H;
      px = side ? W - pw : 0;
      py = 0;
      x0 = side ? W * 0.072 : px + pw + W * 0.072;
      colW = W - pw - W * 0.072 - m * 2;
      cy = H * 0.5;
    }
    panel(ctx, R, px, py, pw, phh, slot, K.kenBurns(side + 17, plt, half, 0.09), easeOut(plt / 1.3), side ? 'right' : 'left', alpha);

    var no = R.text({ text: first ? '01' : '02', font: R.fonts.name, size: u * 3, weight: 600, color: 'rgba(176, 134, 74, .5)' });
    var role = R.text({ text: p.role, font: R.fonts.body, size: u * 1.35, weight: 600, spacing: 0.36, upper: true, color: 'rgba(154, 113, 54, 1)', maxWidth: colW });
    var name = R.text({ text: p.name, font: R.fonts.name, size: u * (P ? 6.6 : 7), weight: 600, gradient: true, maxWidth: colW });
    var info = Wd && Wd.describeDate(d.date, false);
    var sub = info ? R.text({ text: info.short, font: R.fonts.body, size: u * 1.5, weight: 500, spacing: 0.2, color: 'rgba(111, 103, 92, 1)', maxWidth: colW }) : null;
    var en = enter(plt, 0.75, 1.3);
    var er = enter(plt, 0.5, 1.2);
    var total = no.height + u * 2.4 + role.height + u * 3.2 + name.height + (sub ? u * 3 + sub.height : 0);
    var y = cy - total / 2 + no.height / 2;
    putLeft(ctx, no, x0, y, alpha * 0.9, (1 - er) * u);
    y += no.height / 2 + u * 2.4 + role.height / 2;
    putLeft(ctx, role, x0, y, er * out, (1 - er) * u);
    rule(ctx, R, x0, y + role.height * 0.9, colW * 0.5 * easeOut((plt - 0.7) / 1.2), er * out, true);
    y += role.height / 2 + u * 3.2 + name.height / 2;
    putLeft(ctx, name, x0, y, en * out * (ph[p.key] ? 0.45 : 1), (1 - en) * u * 2);
    if (sub) {
      var ei = enter(plt, 1.15, 1.2);
      putLeft(ctx, sub, x0, y + name.height / 2 + u * 3 + sub.height / 2, ei * out, (1 - ei) * u);
    }
  }

  /** Câu chuyện tình yêu: chữ LOVE lồng ảnh (yêu cầu 3) */
  function storyTitle(ctx, R, s, lt, dur) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    var out = leave(lt, dur, 1);
    var key = coverKey(R);
    var e = enter(lt, 0.15, 1.4);
    var y = H * (P ? 0.42 : 0.44);
    var spec = { text: 'LOVE', font: R.fonts.name, size: u * (P ? 17 : 19), weight: 700, spacing: 0.04, maxWidth: W * 0.82 };
    var layer = bigWord(ctx, R, spec, W / 2, y, key, out, K.kenBurns(23, lt, dur, 0.08), easeInOut(lt / 1.8));
    var e2 = enter(lt, 0.9, 1.2);
    var sub = R.text({ text: 'Câu chuyện tình yêu', font: R.fonts.body, size: u * 1.9, weight: 600, spacing: 0.38, upper: true, color: 'rgba(154, 113, 54, 1)', maxWidth: W * 0.8 });
    K.put(ctx, sub, W / 2, y + layer.height / 2 + u * 3.6, e2 * out, (1 - e2) * u);
    var names = K.coupleNames(R.data);
    if (names) {
      var e3 = enter(lt, 1.3, 1.3);
      var line = R.text({ text: names, font: R.fonts.name, size: u * (P ? 4.4 : 4), weight: 500, gradient: true, maxWidth: W * 0.8 });
      K.put(ctx, line, W / 2, y + layer.height / 2 + u * 8.4, e3 * out, (1 - e3) * u);
    }
    var lw = W * (P ? 0.5 : 0.36) * e;
    rule(ctx, R, W / 2 - lw / 2, y - layer.height / 2 - u * 3.4, lw, e * out, true);
  }

  /** Ngày cưới: "20.12" lồng ảnh khổ lớn + năm, thứ, âm lịch (yêu cầu 3) */
  function dateScene(ctx, R, s, lt, dur) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    var d = R.data;
    var info = Wd && Wd.describeDate(d.date, d.lunar);
    if (!info) return;
    var dim = (d.placeholder || {}).date ? 0.5 : 1;
    var out = leave(lt, dur, 1);
    var key = coverKey(R);
    var e0 = enter(lt, 0.2, 1.2);
    var cap = R.text({ text: 'Hôn lễ được cử hành vào', font: R.fonts.body, size: u * 1.9, italic: true, weight: 500, color: 'rgba(111, 103, 92, 1)', maxWidth: W * 0.8 });
    K.put(ctx, cap, W / 2, H * (P ? 0.26 : 0.2), e0 * out, (1 - e0) * u);

    var y = H * (P ? 0.45 : 0.47);
    var spec = { text: info.day + '.' + info.month, font: R.fonts.name, size: u * (P ? 22 : 24), weight: 700, spacing: 0.01, maxWidth: W * 0.86 };
    var layer = bigWord(ctx, R, spec, W / 2, y, key, out * dim, K.kenBurns(29, lt, dur, 0.08), easeInOut((lt - 0.4) / 1.7));

    var e1 = enter(lt, 1.1, 1.2);
    var side = { font: R.fonts.body, size: u * 1.6, weight: 600, spacing: 0.3, upper: true, color: 'rgba(36, 31, 26, 1)' };
    var wd = R.text(Object.assign({ text: info.weekday }, side));
    var yr = R.text(Object.assign({ text: 'Năm ' + info.year }, side));
    var top = y - layer.height / 2 - u * 2.6;
    var bot = y + layer.height / 2 + u * 3;
    K.put(ctx, wd, W / 2, top, e1 * out * dim, -(1 - e1) * u);
    K.put(ctx, yr, W / 2, bot, e1 * out * dim, (1 - e1) * u);
    var lw = W * (P ? 0.62 : 0.44) * e1;
    rule(ctx, R, W / 2 - lw / 2, bot + u * 2.4, lw, e1 * out, true);
    if (info.lunar) {
      var e2 = enter(lt, 1.6, 1.2);
      var lunar = R.text({ text: info.lunar, font: R.fonts.body, size: u * 1.7, italic: true, weight: 500, color: 'rgba(111, 103, 92, 1)', maxWidth: W * 0.84 });
      K.put(ctx, lunar, W / 2, bot + u * 6, e2 * out * dim, (1 - e2) * u);
    }
  }

  /** Lời cảm ơn: tiêu đề lồng ảnh bìa */
  function thanks(ctx, R, s, lt, dur) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    var d = R.data;
    var out = leave(lt, dur, 1.3);
    var key = s.cover || coverKey(R);
    var y = H * (P ? 0.34 : 0.33);
    var bottom = y;
    if (d.thanksTitle) {
      var spec = { text: d.thanksTitle, font: R.fonts.name, size: u * (P ? 12 : 13), weight: 700, spacing: 0.02, maxWidth: W * 0.84 };
      var layer = bigWord(ctx, R, spec, W / 2, y, key, out, K.kenBurns(41, lt, dur, 0.07), easeInOut((lt - 0.3) / 2));
      bottom = y + layer.height / 2;
    }
    var et = enter(lt, 1.7, 1.4);
    if (d.thanksText) {
      var para = R.paragraph({ text: d.thanksText, font: R.fonts.body, size: u * (P ? 2.2 : 2), weight: 500, color: 'rgba(36, 31, 26, 1)', maxWidth: W * (P ? 0.78 : 0.5), lineHeight: 1.6, maxLines: 5 });
      K.put(ctx, para, W / 2, bottom + u * 4.2 + para.height / 2, et * out, (1 - et) * u * 1.2);
      bottom += u * 4.2 + para.height;
    }
    var ef = enter(lt, 2.2, 1.3);
    var lw = W * (P ? 0.44 : 0.3) * ef;
    rule(ctx, R, W / 2 - lw / 2, bottom + u * 3.2, lw, ef * out, true);
    var names = K.coupleNames(d);
    if (names) {
      var en = enter(lt, 2.5, 1.4);
      var sign = R.text({ text: names, font: R.fonts.name, size: u * (P ? 4.6 : 4.2), weight: 500, gradient: true, maxWidth: W * 0.8 });
      K.put(ctx, sign, W / 2, bottom + u * 7.6, en * out, (1 - en) * u * 1.4);
    }
  }

  // ── Bố cục ảnh riêng ─────────────────────────────────────────────────────

  /** Một ảnh: khung lớn lệch một bên + số thứ tự và tên đôi uyên ương ở cột còn lại */
  function single(ctx, R, s, lt, dur) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var P = R.portrait;
    var slot = s.slots[0];
    var out = leave(lt, dur, 1);
    var m = u * 4;
    var side = s.segment % 2;
    var no = ('0' + (s.segment + 1)).slice(-2);
    var pw, phh, px, py, tx;
    if (P) {
      pw = W;
      phh = H * 0.68;
      px = 0;
      py = 0;
      tx = m * 1.6;
    } else {
      pw = W * 0.6;
      phh = H;
      px = side ? 0 : W - pw;
      py = 0;
      tx = side ? px + pw + W * 0.062 : W * 0.062;
    }
    panel(ctx, R, px, py, pw, phh, slot, K.kenBurns(slot.index, lt, dur, 0.1), easeOut(lt / 1.4), P ? 'top' : (side ? 'left' : 'right'), out);
    var e = enter(lt, 0.6, 1.3);
    var colW = P ? W - tx * 2 : W - pw - W * 0.062 - m * 1.6;
    var nol = R.text({ text: no, font: R.fonts.name, size: u * (P ? 4 : 5.4), weight: 600, color: 'rgba(176, 134, 74, .5)' });
    var names = K.coupleNames(R.data);
    var cy = P ? H * 0.86 : H * 0.44;
    putLeft(ctx, nol, tx, cy, e * out, (1 - e) * u);
    rule(ctx, R, tx, cy + nol.height * 0.8, colW * 0.45 * e, e * out, true);
    if (names) {
      var nm = R.text({ text: names, font: R.fonts.name, size: u * (P ? 3.4 : 3.8), weight: 500, gradient: true, maxWidth: colW });
      putLeft(ctx, nm, tx, cy + nol.height / 2 + u * 3.6, enter(lt, 0.9, 1.3) * out, (1 - e) * u);
    }
  }

  /** Ảnh tràn màn hình: mở ra như kéo rèm, chú thích nhỏ ở góc dưới */
  function full(ctx, R, s, lt, dur) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var slot = s.slots[0];
    var out = leave(lt, dur, 1.1);
    var k = easeInOut(lt / 1.6);
    if (out <= 0.004 || k <= 0) return;
    ctx.save();
    ctx.globalAlpha = out;
    ctx.beginPath();
    ctx.rect(0, H / 2 - (H / 2) * k, W, H * k);
    ctx.clip();
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, 0, 0, W, H, K.kenBurns(slot.index + 5, lt, dur, 0.12));
    else K.drawBlank(ctx, R, 0, 0, W, H, slot);
    ctx.restore();
    var names = K.coupleNames(R.data);
    if (!names) return;
    var e = enter(lt, 1.3, 1.3);
    var m = u * 4;
    var cap = R.text({ text: names, font: R.fonts.body, size: u * 1.5, weight: 600, spacing: 0.34, upper: true, color: '#fdfaf5', maxWidth: W * 0.6 });
    ctx.save();
    ctx.globalAlpha = e * out * 0.35;
    ctx.fillStyle = 'rgba(20, 16, 12, 1)';
    ctx.fillRect(0, H - m * 2.6, W, m * 2.6);
    ctx.restore();
    putLeft(ctx, cap, m * 1.6, H - m * 1.3, e * out, (1 - e) * u);
  }

  // ── Mẫu ──────────────────────────────────────────────────────────────────
  K.define('chu-long-anh', {
    ink: INK,
    inkSoft: '#6f675c',
    accent: 'rgba(176, 134, 74, 1)',
    accentDeep: 'rgba(154, 113, 54, 1)',
    line: '36, 31, 26',
    // chữ tên / tiêu đề: chuyển sắc mực rất nhẹ cho có chiều sâu in ấn
    metal: [[0, '#3a332b'], [0.45, '#1f1b16'], [1, '#4a4136']],
    shine: '255, 250, 240',
    paper: '#fdfaf5',
    paperStroke: 'rgba(36, 31, 26, .14)',
    printRadius: 0,
    blank: '#ebe4d8',
    blankLine: '150, 138, 120',
    blankText: '92, 84, 72',
    blankLabel: '120, 110, 96',
    shadow: 'rgba(72, 58, 38, .42)',
    shadowAlpha: 0.3,
    portraitShadowAlpha: 0.34,
    mark: 'diamond',
    portrait: 'rect',
    vignette: '60, 50, 34',
    wash: '250, 246, 239',

    scenes: {
      opening: opening,
      couple: couple,
      storyTitle: storyTitle,
      date: dateScene,
      thanks: thanks
    },

    layouts: {
      single: single,
      full: full
    },

    layout: function (R) {
      R.page = buildPage(R);
      R.mask = null;
      R.cover = null;
    },

    dispose: function (R) {
      R.page = null;
      R.mask = null;
      R.cover = null;
    },

    background: function (ctx, R) {
      ctx.drawImage(R.page, 0, 0);
    }
  });
})(window);
