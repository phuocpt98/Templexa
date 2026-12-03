/*
 * Mẫu "Thánh giá ánh sáng" — dành cho đôi uyên ương Công giáo: thánh giá trắng ngà phát sáng lơ lửng trên đường chân
 * trời rực vàng, bụi sáng li ti bay lên từ chân trời, mặt sàn tối phản chiếu thành những vệt sáng dọc, bóng thánh giá in
 * xuống sàn.
 * Mở màn: chân trời sáng dần từ chân thánh giá ra hai bên, một luồng sáng dâng lên vẽ thân thánh giá rồi tới hai cánh tay.
 * Mỗi lần đổi cảnh: thánh giá bừng sáng, VẦNG SÁNG LAN TOẢ thành vòng rộng dần ra khắp màn, sóng sáng chạy dọc chân trời
 * về hai phía, bụi sáng toả ra từ thánh giá.
 * Thánh giá đứng ở chỗ không có chữ — geom() phải khớp template.css: khung ngang thánh giá bên trái (chữ ở nửa phải),
 * khung dọc thánh giá phía trên (chữ giữa màn lệch xuống 7u, khối chữ cao nhất — cảnh gia đình — cao ~35u).
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính từ t nên xuất video được.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var DROP = 1.4;   // giây; chữ cảnh mới hiện ở 72% quãng này
  var TAU = Math.PI * 2;
  var RING = 3;     // giây vầng sáng lan hết màn
  var WAVE = 1.9;   // giây sóng sáng chạy dọc chân trời
  var BURST = 2.2;  // giây bụi sáng toả ra từ thánh giá

  function easeOut(k) {
    k = E.clamp01(k);
    return 1 - (1 - k) * (1 - k) * (1 - k);
  }

  /** Vị trí thánh giá, chân trời và vùng chữ (để làm dịu bụi sáng sau chữ) */
  function geom(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var g = {};
    if (s.portrait) {
      g.horizon = h * 0.84;
      g.cx = w / 2;
      g.top = Math.max(u * 5, h * 0.055);
      // mẫu slide ảnh (photo-templates/thanh-gia) truyền opts.crossBottom để thu ngắn thánh giá, chừa chỗ cho ảnh
      g.bottom = (s.opts && s.opts.crossBottom) ? h * s.opts.crossBottom : h / 2 - u * 18; // mép trên khối chữ cao nhất: h/2 + 7u − 17,5u -> chừa 7,5u cho quầng sáng
      g.tx = w / 2;
      g.ty = h / 2 + u * 7;
      g.trx = w * 0.56;
      g.tRy = u * 22;
      g.spots = [0.1, 0.9];
    } else {
      g.horizon = h * 0.8;
      g.cx = w * 0.25;
      g.top = h * 0.13;
      g.bottom = h * 0.62;
      g.tx = w * 0.69;
      g.ty = h * 0.47;
      g.trx = w * 0.29;
      g.tRy = h * 0.37;
      g.spots = [0.04, 0.62, 0.93];
    }
    g.len = g.bottom - g.top;
    g.thick = g.len * 0.085;
    g.armY = g.top + g.len * 0.27;
    g.arm = g.len * 0.31; // nửa sải tay ngang
    g.cy = g.armY;        // tâm toả sáng: giao điểm hai thanh
    return g;
  }

  /** 1 ở giữa vùng chữ, 0 ngoài vùng */
  function textMask(g, x, y) {
    var dx = (x - g.tx) / g.trx;
    var dy = (y - g.ty) / g.tRy;
    var d = dx * dx + dy * dy;
    return d >= 1 ? 0 : 1 - d;
  }

  function buildBase(s, g) {
    var w = s.w;
    var h = s.h;
    var H0 = g.horizon;
    var c = E.makeCanvas(w, h);
    var x = c.getContext('2d');
    var sky = x.createLinearGradient(0, 0, 0, H0);
    sky.addColorStop(0, '#040303');
    sky.addColorStop(0.55, '#0b0705');
    sky.addColorStop(1, '#1d140b');
    x.fillStyle = sky;
    x.fillRect(0, 0, w, H0);
    var floor = x.createLinearGradient(0, H0, 0, h);
    floor.addColorStop(0, '#150e07');
    floor.addColorStop(1, '#030202');
    x.fillStyle = floor;
    x.fillRect(0, H0, w, h - H0);
    // quầng ấm tĩnh quanh thánh giá và dọc chân trời
    var r = x.createRadialGradient(g.cx, g.cy, 0, g.cx, g.cy, g.len * 1.5);
    r.addColorStop(0, 'rgba(130, 92, 44, 0.32)');
    r.addColorStop(0.5, 'rgba(100, 68, 30, 0.12)');
    r.addColorStop(1, 'rgba(90, 60, 26, 0)');
    x.fillStyle = r;
    x.fillRect(0, 0, w, h);
    var band = x.createLinearGradient(0, H0 - h * 0.22, 0, H0 + h * 0.08);
    band.addColorStop(0, 'rgba(150, 100, 44, 0)');
    band.addColorStop(0.72, 'rgba(150, 100, 44, 0.16)');
    band.addColorStop(1, 'rgba(150, 100, 44, 0)');
    x.fillStyle = band;
    x.fillRect(0, H0 - h * 0.22, w, h * 0.3);
    var vig = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.hypot(w, h) * 0.62);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(0, 0, 0, 0.66)');
    x.fillStyle = vig;
    x.fillRect(0, 0, w, h);
    return c;
  }

  /** Thanh sáng (thân hoặc tay thánh giá): lõi trắng ngà + viền sáng ấm hẹp. Quầng rộng vẽ riêng (buildGlow). */
  function buildBar(bw, bh, pad) {
    var c = E.makeCanvas(bw + pad * 2, bh + pad * 2);
    var x = c.getContext('2d');
    x.fillStyle = 'rgba(255, 214, 150, 0.9)';
    x.shadowColor = 'rgba(255, 190, 104, 1)';
    [pad * 0.7, pad * 0.3].forEach(function (b) {
      x.shadowBlur = b;
      x.fillRect(pad, pad, bw, bh);
    });
    x.shadowBlur = 0;
    x.fillStyle = '#fffaf0';
    x.fillRect(pad, pad, bw, bh);
    return c;
  }

  /** Quầng rộng hình thánh giá (mờ, không có lõi) */
  function buildGlow(g, pad) {
    var c = E.makeCanvas(g.arm * 2 + pad * 2, g.len + pad * 2);
    var x = c.getContext('2d');
    var ox = c.width / 2;
    x.fillStyle = 'rgba(255, 206, 128, 0.55)';
    x.shadowColor = 'rgba(255, 186, 96, 1)';
    [pad * 0.9, pad * 0.45].forEach(function (b) {
      x.shadowBlur = b;
      x.beginPath();
      x.rect(ox - g.thick / 2, pad, g.thick, g.len);
      x.rect(ox - g.arm, pad + (g.armY - g.top) - g.thick / 2, g.arm * 2, g.thick);
      x.fill();
    });
    return c;
  }

  /** Tia sáng mảnh toả quanh thánh giá (vẽ sẵn, mỗi khung chỉ xoay rất chậm) */
  function buildRays(R, rand) {
    var S = Math.ceil(R * 2);
    var c = E.makeCanvas(S, S);
    var x = c.getContext('2d');
    var m = S / 2;
    x.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 30; i++) {
      var a = rand() * TAU;
      var half = 0.01 + rand() * 0.028;
      var len = R * (0.45 + rand() * 0.55);
      var gr = x.createRadialGradient(m, m, 0, m, m, len);
      gr.addColorStop(0, 'rgba(255, 228, 176, 0.26)');
      gr.addColorStop(0.4, 'rgba(255, 210, 140, 0.1)');
      gr.addColorStop(1, 'rgba(255, 196, 120, 0)');
      x.fillStyle = gr;
      x.beginPath();
      x.moveTo(m, m);
      x.arc(m, m, len, a - half, a + half);
      x.closePath();
      x.fill();
    }
    return c;
  }

  /** Vệt sáng thuôn: ngang (anamorphic, chân trời) hoặc dọc (bóng phản chiếu) */
  function buildStreak(vertical) {
    var L = 256;
    var T = 24;
    var c = vertical ? E.makeCanvas(T, L) : E.makeCanvas(L, T);
    var x = c.getContext('2d');
    var along = vertical ? x.createLinearGradient(0, 0, 0, L) : x.createLinearGradient(0, 0, L, 0);
    along.addColorStop(0, 'rgba(255, 210, 140, 0)');
    along.addColorStop(0.5, 'rgba(255, 246, 224, 1)');
    along.addColorStop(1, 'rgba(255, 210, 140, 0)');
    x.fillStyle = along;
    x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in';
    var across = vertical ? x.createLinearGradient(0, 0, T, 0) : x.createLinearGradient(0, 0, 0, T);
    across.addColorStop(0, 'rgba(0, 0, 0, 0)');
    across.addColorStop(0.5, 'rgba(0, 0, 0, 1)');
    across.addColorStop(1, 'rgba(0, 0, 0, 0)');
    x.fillStyle = across;
    x.fillRect(0, 0, c.width, c.height);
    return c;
  }

  /** Cột sáng mềm hai mép; profile = [[vị trí dọc 0..1, độ sáng], ...] */
  function buildColumn(profile) {
    var W = 32;
    var H = 256;
    var c = E.makeCanvas(W, H);
    var x = c.getContext('2d');
    var v = x.createLinearGradient(0, 0, 0, H);
    profile.forEach(function (p) { v.addColorStop(p[0], 'rgba(255, 238, 206, ' + p[1] + ')'); });
    x.fillStyle = v;
    x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-in';
    var across = x.createLinearGradient(0, 0, W, 0);
    across.addColorStop(0, 'rgba(0, 0, 0, 0)');
    across.addColorStop(0.5, 'rgba(0, 0, 0, 1)');
    across.addColorStop(1, 'rgba(0, 0, 0, 0)');
    x.fillStyle = across;
    x.fillRect(0, 0, W, H);
    return c;
  }

  /** Vòng sáng mảnh cho vầng sáng lan toả */
  function buildRing(size) {
    var c = E.makeCanvas(size, size);
    var x = c.getContext('2d');
    var m = size / 2;
    var gr = x.createRadialGradient(m, m, 0, m, m, m);
    gr.addColorStop(0, 'rgba(255, 214, 150, 0)');
    gr.addColorStop(0.55, 'rgba(255, 214, 150, 0.05)');
    gr.addColorStop(0.86, 'rgba(255, 226, 172, 0.42)');
    gr.addColorStop(0.93, 'rgba(255, 244, 218, 0.9)');
    gr.addColorStop(1, 'rgba(255, 214, 150, 0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, size, size);
    return c;
  }

  /** Ngôi sao 4 cánh (hạt sáng lớn + đầu luồng sáng) */
  function buildStar(size) {
    var S = Math.max(8, Math.round(size));
    var m = S / 2;
    var c = E.makeCanvas(S, S);
    var x = c.getContext('2d');
    var gr = x.createRadialGradient(m, m, 0, m, m, m * 0.5);
    gr.addColorStop(0, 'rgba(255, 252, 240, 1)');
    gr.addColorStop(0.3, 'rgba(255, 226, 168, 0.7)');
    gr.addColorStop(1, 'rgba(240, 180, 90, 0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, S, S);
    x.fillStyle = 'rgba(255, 244, 214, 0.95)';
    [[1, 0.05], [0.05, 1]].forEach(function (k) {
      x.beginPath();
      x.moveTo(m - m * k[0], m);
      x.lineTo(m, m - m * k[1]);
      x.lineTo(m + m * k[0], m);
      x.lineTo(m, m + m * k[1]);
      x.closePath();
      x.fill();
    });
    return c;
  }

  // ── Các lớp vẽ ─────────────────────────────────────────────────────────────

  function drawHalo(ctx, s, t, light, flare) {
    var g = s.g;
    var hr = g.len * (s.portrait ? 1.05 : 1.35) * (1 + 0.15 * flare);
    ctx.globalAlpha = Math.min(1, 0.5 * light);
    ctx.drawImage(s.halo, g.cx - hr, g.cy - hr, hr * 2, hr * 2);
    var rr = s.rays.width / 2;
    ctx.save();
    ctx.translate(g.cx, g.cy);
    ctx.rotate(t * 0.018);
    ctx.globalAlpha = Math.min(1, 0.6 * light);
    ctx.drawImage(s.rays, -rr, -rr);
    ctx.rotate(-t * 0.045 + 1.3);
    ctx.scale(0.78, 0.78);
    ctx.globalAlpha = Math.min(1, 0.34 * light);
    ctx.drawImage(s.rays, -rr, -rr);
    ctx.restore();
  }

  function drawParticles(ctx, s, t, k, flare, detail) {
    if (k <= 0) return;
    var g = s.g;
    var u = s.u;
    var H0 = g.horizon;
    var floorH = s.h - H0;
    var n = Math.round(s.parts.length * detail);
    var near = g.len * 0.95;
    for (var i = 0; i < n; i++) {
      var p = s.parts[i];
      var q = ((p.off + t * p.v) % p.span) / p.span; // 0 = vừa bay lên từ chân trời, 1 = tới đỉnh quãng của hạt
      var y = H0 - u * 0.5 - q * p.span;
      var x = p.x + Math.sin(t * p.sw + p.ph) * p.dr;
      var tw = Math.pow(0.5 + 0.5 * Math.sin(t * p.sp + p.ph), 2);
      var hk = Math.max(0, y / H0);
      var a = (0.3 + 0.7 * tw) * (0.3 + 0.7 * hk * hk) * E.smooth(q / 0.05) * E.smooth((1 - q) / 0.3);
      a *= 1 - 0.72 * textMask(g, x, y);
      var dx = (x - g.cx) / near;
      var dy = (y - g.cy) / near;
      a *= 1 + (0.9 + flare) * Math.max(0, 1 - dx * dx - dy * dy);
      a *= k * (1 + 0.45 * flare);
      if (a < 0.02) continue;
      var sz = p.r * (2.2 + 1.6 * tw) * (p.big ? 3.2 : 1);
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(p.big ? s.star : s.dot, x - sz / 2, y - sz / 2, sz, sz);
      // bóng dưới sàn: hạt gần chân trời, nén theo phối cảnh, kéo dài thành vệt dọc
      if (p.refl) {
        var ry = H0 + (H0 - y) * 0.7;
        if (ry < s.h) {
          var fade = 1 - (ry - H0) / floorH;
          ctx.globalAlpha = Math.min(1, a * 0.42 * fade);
          var rw = sz * 0.55;
          var rh = sz * 3.4;
          ctx.drawImage(s.streakV, x - rw / 2, ry - rh / 2, rw, rh);
        }
      }
    }
  }

  function drawHorizon(ctx, s, t, k, flare, drops) {
    if (k <= 0) return;
    var g = s.g;
    var u = s.u;
    var w = s.w;
    var H0 = g.horizon;
    var half = k * w * 1.1;
    var x0 = Math.max(0, g.cx - half);
    var x1 = Math.min(w, g.cx + half);
    // vạch chân trời mảnh chạy hết bề ngang (lúc mở màn lan ra từ chân thánh giá)
    if (!s.lineGrad || s.lineCtx !== ctx) {
      var lg = ctx.createLinearGradient(0, 0, w, 0);
      lg.addColorStop(0, 'rgba(255, 226, 170, 0)');
      lg.addColorStop(0.06, 'rgba(255, 232, 186, 0.75)');
      lg.addColorStop(E.clamp01(g.cx / w), 'rgba(255, 250, 236, 1)');
      lg.addColorStop(0.94, 'rgba(255, 232, 186, 0.75)');
      lg.addColorStop(1, 'rgba(255, 226, 170, 0)');
      s.lineGrad = lg;
      s.lineCtx = ctx;
    }
    ctx.globalAlpha = Math.min(1, 0.8 * (1 + 0.3 * flare));
    ctx.fillStyle = s.lineGrad;
    ctx.fillRect(x0, H0 - Math.max(0.5, u * 0.06), x1 - x0, Math.max(1, u * 0.12));
    // dải sáng mềm, đậm nhất ở chân thánh giá
    ctx.globalAlpha = Math.min(1, 0.3 * k * (1 + 0.8 * flare));
    ctx.drawImage(s.streakH, g.cx - half, H0 - u * 4.5, half * 2, u * 9);
    ctx.globalAlpha = Math.min(1, 0.85 * k * (1 + 0.5 * flare));
    ctx.drawImage(s.streakH, g.cx - half * 0.8, H0 - u * 0.8, half * 1.6, u * 1.6);
    // các điểm loé trên chân trời (lấp lánh nhẹ), chỉ hiện khi chân trời đã lan tới
    g.spots.forEach(function (fx, i) {
      var sx = s.w * fx;
      var vis = E.smooth((half - Math.abs(sx - g.cx)) / (u * 8));
      if (vis <= 0) return;
      var fl = (0.7 + 0.3 * Math.sin(t * (1.3 + i * 0.4) + i * 2.1)) * vis;
      var r = u * 5.5;
      ctx.globalAlpha = 0.5 * fl;
      ctx.drawImage(s.halo, sx - r, H0 - r, r * 2, r * 2);
      ctx.globalAlpha = 0.7 * fl;
      ctx.drawImage(s.streakH, sx - u * 22, H0 - u * 0.6, u * 44, u * 1.2);
    });
    // điểm loé lớn ở chân thánh giá
    var main = k * (0.85 + 0.15 * Math.sin(t * 1.1) + 0.8 * flare);
    var mr = u * 9;
    ctx.globalAlpha = Math.min(1, 0.6 * main);
    ctx.drawImage(s.halo, g.cx - mr, H0 - mr, mr * 2, mr * 2);
    ctx.globalAlpha = Math.min(1, 0.9 * main);
    ctx.drawImage(s.dot, g.cx - u * 2.2, H0 - u * 2.2, u * 4.4, u * 4.4);
    ctx.drawImage(s.streakH, g.cx - u * 34, H0 - u * 0.8, u * 68, u * 1.6);
    // sóng sáng chạy dọc chân trời mỗi lần đổi cảnh
    for (var i = 0; i < drops.length; i++) {
      var p = (t - drops[i]) / WAVE;
      if (p <= 0 || p >= 1) continue;
      var off = easeOut(p) * w * 1.05;
      var wa = Math.pow(1 - p, 1.2);
      [-1, 1].forEach(function (dir) {
        var wx = g.cx + dir * off;
        if (wx < -u * 20 || wx > w + u * 20) return;
        ctx.globalAlpha = 0.55 * wa;
        ctx.drawImage(s.halo, wx - u * 8, H0 - u * 8, u * 16, u * 16);
        ctx.globalAlpha = 0.9 * wa;
        ctx.drawImage(s.streakH, wx - u * 30, H0 - u * 0.7, u * 60, u * 1.4);
      });
    }
  }

  /** Cột sáng dưới thánh giá xuống chân trời + bóng thánh giá trên sàn */
  function drawColumn(ctx, s, t, k, light) {
    if (k <= 0) return;
    var g = s.g;
    var H0 = g.horizon;
    var cw = g.thick * 2.2;
    ctx.globalAlpha = Math.min(1, 0.7 * k * light);
    ctx.drawImage(s.column, g.cx - cw / 2, g.bottom - g.thick * 0.5, cw, H0 - g.bottom + g.thick * 0.5);
    // bóng thánh giá: vệt sáng dọc trên sàn, gợn nhẹ
    var rh = (s.h - H0) * 0.95;
    var wob = Math.sin(t * 1.6) * g.thick * 0.12;
    ctx.globalAlpha = Math.min(1, 0.55 * k * light);
    ctx.drawImage(s.reflect, g.cx - cw * 0.55 + wob, H0, cw * 1.1, rh);
    ctx.globalAlpha = Math.min(1, 0.35 * k * light);
    ctx.drawImage(s.reflect, g.cx - cw * 0.3 - wob, H0, cw * 0.6, rh * 0.8);
  }

  function drawCross(ctx, s, t, beamK, vertK, armK, light, flare) {
    var g = s.g;
    var u = s.u;
    var pad = s.barPad;
    // luồng sáng dâng lên từ chân trời vẽ nên thân thánh giá (mở màn)
    if (beamK > 0 && beamK < 1.6) {
      var topY = E.lerp(g.horizon, g.top, easeOut(Math.min(1, beamK)));
      var fade = beamK < 1 ? 1 : 1 - (beamK - 1) / 0.6;
      ctx.globalAlpha = 0.75 * fade;
      ctx.drawImage(s.streakV, g.cx - g.thick * 0.7, topY, g.thick * 1.4, g.horizon - topY);
      var ts = u * 7;
      ctx.globalAlpha = fade;
      ctx.drawImage(s.star, g.cx - ts / 2, topY - ts / 2, ts, ts);
    }
    // quầng rộng hình thánh giá: hiện theo phần đã vẽ xong, "thở" nhẹ, bừng lên khi đổi cảnh
    var formed = Math.min(vertK, armK);
    if (formed > 0) {
      var G = s.crossGlow;
      ctx.globalAlpha = Math.min(1, formed * 0.85 * light);
      ctx.drawImage(G, g.cx - G.width / 2, g.top - s.glowPad);
    }
    var V = s.crossV;
    var A = s.crossA;
    ctx.globalAlpha = 1;
    if (vertK > 0) {
      // thân: hiện dần từ dưới lên
      var sy = vertK >= 1 ? 0 : pad + g.len * (1 - vertK);
      ctx.drawImage(V, 0, sy, V.width, V.height - sy, g.cx - V.width / 2, g.top - pad + sy, V.width, V.height - sy);
      if (vertK < 1) spark(ctx, s, g.cx, g.top + g.len * (1 - vertK), u * 8);
    }
    if (armK > 0) {
      // hai cánh tay: toả từ giữa ra
      var hv = armK >= 1 ? A.width / 2 : armK * (g.arm + pad);
      ctx.drawImage(A, A.width / 2 - hv, 0, hv * 2, A.height, g.cx - hv, g.armY - A.height / 2, hv * 2, A.height);
      if (armK < 1) {
        spark(ctx, s, g.cx - armK * g.arm, g.armY, u * 6);
        spark(ctx, s, g.cx + armK * g.arm, g.armY, u * 6);
      }
    }
    // lõi bừng sáng khi đổi cảnh
    if (flare > 0.02 && formed > 0) {
      var fr = g.len * 0.5 * (1 + 0.4 * flare);
      ctx.globalAlpha = 0.5 * flare * formed;
      ctx.drawImage(s.halo, g.cx - fr, g.cy - fr, fr * 2, fr * 2);
      ctx.globalAlpha = 0.6 * flare * formed;
      ctx.drawImage(s.streakH, g.cx - g.arm * 3, g.armY - g.thick, g.arm * 6, g.thick * 2);
    }
  }

  function spark(ctx, s, x, y, size) {
    ctx.globalAlpha = 1;
    ctx.drawImage(s.star, x - size / 2, y - size / 2, size, size);
    ctx.globalAlpha = 0.6;
    ctx.drawImage(s.halo, x - size, y - size, size * 2, size * 2);
  }

  /** Vầng sáng lan toả + bụi sáng toả ra từ thánh giá mỗi lần đổi cảnh */
  function drawSpread(ctx, s, t, drops) {
    var g = s.g;
    var u = s.u;
    var maxR = Math.hypot(Math.max(g.cx, s.w - g.cx), Math.max(g.cy, s.h - g.cy)) * 1.05;
    for (var i = 0; i < drops.length; i++) {
      var dt = t - drops[i];
      if (dt <= 0 || dt > RING + 0.5) continue;
      for (var r = 0; r < 2; r++) {
        var p = (dt - r * 0.45) / RING;
        if (p <= 0 || p >= 1) continue;
        var rad = E.lerp(g.len * 0.25, maxR, easeOut(p));
        ctx.globalAlpha = (r ? 0.32 : 0.55) * Math.pow(1 - p, 1.5) * E.smooth(p / 0.14);
        ctx.drawImage(s.ring, g.cx - rad, g.cy - rad, rad * 2, rad * 2);
      }
      var ph = dt / 1.8;
      if (ph < 1) {
        var hr = g.len * (0.5 + 1.5 * easeOut(ph));
        ctx.globalAlpha = 0.4 * Math.pow(1 - ph, 2);
        ctx.drawImage(s.halo, g.cx - hr, g.cy - hr, hr * 2, hr * 2);
      }
      var pb = dt / BURST;
      if (pb < 1) {
        var seed = Math.round(drops[i] * 100);
        for (var k = 0; k < 28; k++) {
          var ang = (k / 28) * TAU + E.hash2(seed, k) * 0.4;
          var dist = easeOut(pb) * u * (10 + 30 * E.hash2(seed + 5, k));
          var ss = u * (0.9 + 1.6 * E.hash2(seed + 9, k)) * (1 - pb * 0.5);
          ctx.globalAlpha = Math.pow(1 - pb, 1.3) * (0.6 + 0.4 * Math.sin(dt * 9 + k));
          ctx.drawImage(s.star, g.cx + Math.cos(ang) * dist - ss / 2, g.cy + Math.sin(ang) * dist - ss / 2, ss, ss);
        }
      }
    }
  }

  E.define('thanh-gia', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var g = s.g = geom(s);
      var i;
      s.base = buildBase(s, g);
      s.barPad = Math.round(g.thick * 0.9);
      s.crossV = buildBar(g.thick, g.len, s.barPad);
      s.crossA = buildBar(g.arm * 2, g.thick, s.barPad);
      s.glowPad = Math.round(g.len * 0.3);
      s.crossGlow = buildGlow(g, s.glowPad);
      s.rays = buildRays(g.len * (s.portrait ? 1.0 : 1.25), rand);
      s.halo = E.glow(128, [[0, 'rgba(255, 238, 200, 0.9)'], [0.25, 'rgba(255, 206, 130, 0.4)'], [1, 'rgba(240, 170, 80, 0)']]);
      s.dot = E.glow(16, [[0, 'rgba(255, 253, 244, 1)'], [0.2, 'rgba(255, 240, 206, 0.9)'], [0.45, 'rgba(255, 214, 150, 0.25)'], [1, 'rgba(255, 200, 120, 0)']]);
      s.star = buildStar(u * 8);
      s.ring = buildRing(512);
      s.streakH = buildStreak(false);
      s.streakV = buildStreak(true);
      // cột sáng dưới thánh giá; khung dọc cột đi ngang vùng chữ nên tắt dần sớm rồi chỉ sáng lại sát chân trời
      s.column = buildColumn(s.portrait
        ? [[0, 0.55], [0.12, 0.12], [0.2, 0], [0.86, 0], [1, 0.4]]
        : [[0, 0.6], [0.45, 0.2], [1, 0.5]]);
      s.reflect = buildColumn([[0, 0.8], [0.25, 0.4], [1, 0]]);
      s.lineGrad = null; // gradient vạch chân trời — tạo bằng chính ctx đang vẽ (drawHorizon)

      // bụi sáng: mỗi hạt bay lên trong một quãng riêng tính từ chân trời — quãng ngắn nhiều hơn nên bụi dày sát chân trời
      s.parts = [];
      var H0 = g.horizon;
      var n = Math.round((s.portrait ? 1300 : 1700) * Math.sqrt((w * h) / (1920 * 1080)) * (s.density || 1));
      for (i = 0; i < n; i++) {
        var depth = rand();
        var span = (H0 - u) * (0.12 + 0.88 * Math.pow(rand(), 1.7));
        s.parts.push({
          x: rand() * w,
          span: span,
          off: rand() * span,
          v: u * (0.35 + 1.4 * rand()) * (0.5 + depth),
          r: u * (0.06 + 0.16 * depth * depth),
          sp: 0.6 + rand() * 2.4,
          ph: rand() * TAU,
          sw: 0.2 + rand() * 0.5,
          dr: u * (0.2 + rand() * 1.2),
          big: rand() < 0.045,
          refl: span < H0 * 0.35 && rand() < 0.7
        });
      }
    },

    draw: function (ctx, s, t, ev) {
      var i;
      ctx.drawImage(s.base, 0, 0);

      // mở màn: chân trời sáng từ chân thánh giá ra hai bên, luồng sáng dâng lên vẽ thân rồi hai cánh tay
      var lineK = easeOut((t - 0.2) / 1.5);
      var beamK = (t - 0.45) / 1.0;
      var vertK = easeOut((t - 0.75) / 0.9);
      var armK = easeOut((t - 1.4) / 0.7);
      var glowK = E.smooth((t - 1.0) / 1.6);
      var partK = E.smooth((t - 0.1) / 2.4);

      var flare = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var dt = t - ev.drops[i];
        if (dt >= 0 && dt < 2) flare = Math.max(flare, Math.exp(-Math.pow((dt - 0.3) / 0.38, 2)));
      }
      var pulse = 0.86 + 0.1 * Math.sin(t * 0.9) + 0.04 * Math.sin(t * 2.3 + 1);
      var light = pulse + 0.8 * flare;

      ctx.globalCompositeOperation = 'lighter';
      drawHalo(ctx, s, t, glowK * light, flare);
      drawParticles(ctx, s, t, partK, flare, ev.detail);
      drawHorizon(ctx, s, t, lineK, flare, ev.drops);
      drawColumn(ctx, s, t, Math.min(vertK, lineK), glowK * light);
      drawCross(ctx, s, t, beamK, vertK, armK, light, flare);
      drawSpread(ctx, s, t, ev.drops);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
  });
})();
