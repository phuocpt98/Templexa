/*
 * Mẫu "Lụa mềm mại" — nền lụa sáng có hoa gấm chìm, những dải lụa hồng phấn / champagne / hồng tím / ngà uốn lượn
 * và xoắn nhẹ, ánh satin chạy dọc thớ lụa, bóng sáng bokeh trôi, kim tuyến lấp lánh.
 * Mỗi lần đổi cảnh: một làn gió lướt qua — lụa gợn mạnh hơn rồi lắng lại, vệt sáng quét dọc từng dải lụa.
 *
 * Mỗi dải lụa là một băng dài trong hệ toạ độ xoay riêng: đường giữa là tổng hai sóng sin chạy ngược chiều, bề rộng
 * co giãn theo cos (chỗ hẹp trông như lụa xoắn lật mặt). Độ sáng từng thớ tính từ độ dốc đường giữa + độ biến thiên
 * bề rộng rồi đổ vào một linear-gradient dọc chiều dài — vẽ một lần mỗi dải, nhẹ máy.
 * Canvas 2D trên khung chung assets/js/effect-2d.js — mọi chuyển động tính từ t nên xuất video được.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var DROP = 1.3;
  var TAU = Math.PI * 2;
  var N = 84;
  var XS = new Float32Array(N + 1);
  var CS = new Float32Array(N + 1);
  var HW = new Float32Array(N + 1);
  var TW = new Float32Array(N + 1);

  var PALETTES = {
    rose: { dark: [156, 88, 104], base: [230, 178, 178], light: [255, 246, 242] },
    champagne: { dark: [168, 122, 90], base: [238, 206, 170], light: [255, 250, 238] },
    mauve: { dark: [126, 72, 96], base: [206, 150, 168], light: [255, 238, 244] },
    ivory: { dark: [178, 148, 138], base: [247, 234, 226], light: [255, 255, 252] }
  };

  // x, y: tâm (tỉ lệ khung); a: góc; len: chiều dài (× cạnh dài); th, amp: nửa bề rộng, biên độ sóng (× u)
  // k1, k2: số sóng dọc dải; k3: số lần xoắn; sp: tốc độ; back: lớp sau (vẽ trước bokeh, mờ hơn)
  var LANDSCAPE = [
    { x: 0.55, y: -0.05, a: 0.04, len: 1.25, th: 4.4, amp: 2.2, k1: 0.75, k2: 1.5, k3: 0.65, sp: 0.29, ph: 3.3, pal: 'ivory', al: 0.85, back: true },
    { x: 0.2, y: 0.09, a: -0.22, len: 1.1, th: 6.6, amp: 3.2, k1: 0.9, k2: 1.7, k3: 0.75, sp: 0.32, ph: 0.3, pal: 'champagne', al: 0.82, back: true },
    { x: 0.86, y: 0.93, a: -0.2, len: 1.1, th: 6.8, amp: 3.0, k1: 0.8, k2: 1.6, k3: 0.7, sp: 0.3, ph: 2.7, pal: 'mauve', al: 0.8, back: true },
    { x: 0.12, y: 0.25, a: -0.42, len: 0.9, th: 4.6, amp: 3.6, k1: 1.1, k2: 2.1, k3: 0.9, sp: 0.41, ph: 1.9, pal: 'rose', al: 0.94 },
    { x: 0.9, y: 0.76, a: -0.45, len: 0.9, th: 4.4, amp: 3.8, k1: 1.2, k2: 2.3, k3: 0.85, sp: 0.44, ph: 4.2, pal: 'rose', al: 0.94 },
    { x: 0.45, y: 1.05, a: 0.06, len: 1.25, th: 5.2, amp: 2.4, k1: 0.7, k2: 1.4, k3: 0.6, sp: 0.27, ph: 5.1, pal: 'ivory', al: 0.92 }
  ];
  var PORTRAIT = [
    { x: 0.5, y: 0.03, a: -0.28, len: 0.75, th: 7.0, amp: 3.4, k1: 0.8, k2: 1.6, k3: 0.7, sp: 0.3, ph: 0.3, pal: 'champagne', al: 0.82, back: true },
    { x: 0.5, y: 0.97, a: -0.26, len: 0.75, th: 7.0, amp: 3.4, k1: 0.8, k2: 1.6, k3: 0.7, sp: 0.3, ph: 2.7, pal: 'mauve', al: 0.8, back: true },
    { x: 0.3, y: 0.13, a: -0.62, len: 0.6, th: 5.0, amp: 4.0, k1: 1.0, k2: 2.0, k3: 0.8, sp: 0.41, ph: 1.9, pal: 'rose', al: 0.94 },
    { x: 0.72, y: 0.86, a: -0.62, len: 0.6, th: 5.0, amp: 4.0, k1: 1.1, k2: 2.2, k3: 0.85, sp: 0.44, ph: 4.2, pal: 'rose', al: 0.94 },
    { x: 0.4, y: 1.01, a: 0.14, len: 0.75, th: 5.2, amp: 2.6, k1: 0.7, k2: 1.4, k3: 0.6, sp: 0.27, ph: 5.1, pal: 'ivory', al: 0.9 }
  ];

  function lerp(a, b, k) { return a + (b - a) * k; }

  function tone(p, v) {
    var target = v < 0 ? p.dark : p.light;
    var k = Math.min(1, Math.abs(v));
    return 'rgb(' + Math.round(lerp(p.base[0], target[0], k)) + ', ' + Math.round(lerp(p.base[1], target[1], k)) + ', ' +
      Math.round(lerp(p.base[2], target[2], k)) + ')';
  }

  /** Cường độ gió sau các lần đổi cảnh: dâng lên nhanh, lắng dần */
  function gust(t, drops) {
    var g = 0;
    for (var i = 0; i < drops.length; i++) {
      var dt = t - drops[i];
      if (dt < 0 || dt > 5) continue;
      g += (1 - Math.exp(-dt * 3.5)) * Math.exp(-dt * 0.8);
    }
    return Math.min(1.2, g);
  }

  function edge(ctx, sign, offset) {
    for (var i = 0; i <= N; i++) {
      var y = CS[i] + sign * HW[i] + offset;
      if (i) ctx.lineTo(XS[i], y);
      else ctx.moveTo(XS[i], y);
    }
  }

  function outline(ctx, offset) {
    ctx.beginPath();
    edge(ctx, -1, offset);
    for (var i = N; i >= 0; i--) ctx.lineTo(XS[i], CS[i] + HW[i] + offset);
    ctx.closePath();
  }

  function drawSheet(ctx, s, sh, t, wind, sweeps) {
    var L = sh.len / 2;
    var ph = t * sh.sp * (1 + 0.35 * wind) + sh.ph;
    var amp = sh.amp * (1 + 0.75 * wind);
    var i;
    var u;
    for (i = 0; i <= N; i++) {
      u = i / N;
      XS[i] = -L + 2 * L * u;
      CS[i] = amp * (Math.sin(TAU * sh.k1 * u + ph) + 0.45 * Math.sin(TAU * sh.k2 * u - ph * 1.37 + sh.ph * 2));
      TW[i] = Math.cos(TAU * sh.k3 * u + ph * 0.61 + sh.ph * 3 + wind * 0.9);
      HW[i] = sh.th * (0.14 + 0.86 * Math.abs(TW[i]));
    }

    ctx.save();
    ctx.translate(sh.px, sh.py);
    ctx.rotate(sh.a);

    // bóng đổ mềm phía dưới dải lụa
    outline(ctx, sh.th * 0.45);
    ctx.globalAlpha = sh.al * 0.1;
    ctx.fillStyle = 'rgb(110, 50, 66)';
    ctx.fill();

    // thân lụa: độ sáng từng thớ đổ vào gradient dọc chiều dài
    var grad = ctx.createLinearGradient(-L, 0, L, 0);
    var idle = ((t * 0.05 + sh.ph * 0.37) % 1.4) - 0.2;
    for (i = 0; i <= N; i++) {
      u = i / N;
      var i0 = Math.max(0, i - 1);
      var i1 = Math.min(N, i + 1);
      var dx = XS[i1] - XS[i0];
      var slope = (CS[i1] - CS[i0]) / dx;
      var dhw = (HW[i1] - HW[i0]) / dx;
      var v = 0.85 * Math.tanh(slope * 2.4) + 1.2 * dhw + (TW[i] < 0 ? -0.28 : 0.08);
      v += 0.4 * Math.exp(-Math.pow((u - idle) / 0.05, 2));
      for (var j = 0; j < sweeps.length; j++) {
        var hp = -0.15 + 1.3 * sweeps[j];
        v += 1.1 * Math.sin(Math.PI * sweeps[j]) * Math.exp(-Math.pow((u - hp) / 0.07, 2));
      }
      grad.addColorStop(u, tone(sh.palette, Math.max(-1, Math.min(1, v))));
    }
    outline(ctx, 0);
    ctx.globalAlpha = sh.al;
    ctx.fillStyle = grad;
    ctx.fill();

    // vệt satin dọc thớ + mép sáng / mép tối
    ctx.beginPath();
    for (i = 0; i <= N; i++) {
      var y = CS[i] - HW[i] * 0.45;
      if (i) ctx.lineTo(XS[i], y);
      else ctx.moveTo(XS[i], y);
    }
    ctx.globalAlpha = sh.al * 0.16;
    ctx.strokeStyle = 'rgb(255, 255, 255)';
    ctx.lineWidth = sh.th * 0.1;
    ctx.stroke();
    ctx.beginPath();
    edge(ctx, -1, 0);
    ctx.globalAlpha = sh.al * 0.55;
    ctx.lineWidth = 1.4 * s.k;
    ctx.stroke();
    ctx.beginPath();
    edge(ctx, 1, 0);
    ctx.globalAlpha = sh.al * 0.3;
    ctx.strokeStyle = 'rgb(128, 64, 80)';
    ctx.lineWidth = 1.2 * s.k;
    ctx.stroke();
    ctx.restore();
  }

  function buildBackground(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var c = E.makeCanvas(w, h);
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#f3d6d4');
    g.addColorStop(0.5, '#fbefeb');
    g.addColorStop(1, '#e9c4c8');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);

    var r = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.55);
    r.addColorStop(0, 'rgba(255, 252, 249, 0.85)');
    r.addColorStop(1, 'rgba(255, 252, 249, 0)');
    x.fillStyle = r;
    x.fillRect(0, 0, w, h);

    // hoa gấm chìm: hoa bốn cánh xếp so le
    var step = u * 8;
    x.strokeStyle = 'rgba(184, 120, 132, 0.09)';
    x.lineWidth = 0.1 * u;
    for (var row = 0, y = 0; y < h + step; row++, y += step * 0.8) {
      for (var px = row % 2 ? step / 2 : 0; px < w + step; px += step) {
        x.beginPath();
        for (var p = 0; p < 4; p++) {
          var a = (p / 4) * TAU + Math.PI / 4;
          x.moveTo(px, y);
          x.quadraticCurveTo(px + Math.cos(a - 0.5) * u * 1.3, y + Math.sin(a - 0.5) * u * 1.3, px + Math.cos(a) * u * 1.6, y + Math.sin(a) * u * 1.6);
          x.quadraticCurveTo(px + Math.cos(a + 0.5) * u * 1.3, y + Math.sin(a + 0.5) * u * 1.3, px, y);
        }
        x.stroke();
      }
    }

    var v = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.8);
    v.addColorStop(0, 'rgba(150, 84, 100, 0)');
    v.addColorStop(1, 'rgba(150, 84, 100, 0.22)');
    x.fillStyle = v;
    x.fillRect(0, 0, w, h);
    return c;
  }

  E.define('lua-mem', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var longSide = Math.max(w, h);
      s.k = u / 19.2;
      s.bg = buildBackground(s);
      s.sheets = (s.portrait ? PORTRAIT : LANDSCAPE).map(function (spec) {
        var sh = {};
        for (var key in spec) sh[key] = spec[key];
        sh.px = spec.x * w;
        sh.py = spec.y * h;
        sh.len = spec.len * longSide;
        sh.th = spec.th * u;
        sh.amp = spec.amp * u;
        sh.palette = PALETTES[spec.pal];
        return sh;
      });
      s.bokehSprite = E.glow(64, [[0, 'rgba(255, 255, 255, 0.55)'], [0.6, 'rgba(255, 246, 242, 0.35)'], [0.85, 'rgba(255, 240, 236, 0.12)'], [1, 'rgba(255, 240, 236, 0)']]);
      s.glint = E.glow(12, [[0, 'rgba(255, 255, 255, 1)'], [0.2, 'rgba(255, 244, 226, 0.85)'], [0.55, 'rgba(240, 196, 150, 0.25)'], [1, 'rgba(240, 190, 140, 0)']]);

      s.bokeh = [];
      var i;
      for (i = 0; i < 16; i++) {
        s.bokeh.push({ x: rand() * w, y: rand() * h, r: u * (2 + rand() * 5), vx: u * (0.2 + rand() * 0.5), vy: -u * (0.1 + rand() * 0.3), ph: rand() * TAU, a: 0.25 + rand() * 0.4 });
      }
      s.glints = [];
      var n = Math.round((s.portrait ? 50 : 70) * Math.sqrt((w * h) / (1920 * 1080)));
      for (i = 0; i < n; i++) {
        s.glints.push({ x: rand() * w, y: rand() * h, r: u * (0.35 + rand() * 0.7), sp: 0.7 + rand() * 2.2, ph: rand() * TAU, dy: u * (0.15 + rand() * 0.4) });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var i;
      ctx.drawImage(s.bg, 0, 0);

      var wind = gust(t, ev.drops);
      var sweeps = [];
      for (i = 0; i < ev.drops.length; i++) {
        var p = (t - ev.drops[i]) / (DROP * 1.6);
        if (p >= 0 && p < 1) sweeps.push(p);
      }

      for (i = 0; i < s.sheets.length; i++) {
        if (s.sheets[i].back) drawSheet(ctx, s, s.sheets[i], t, wind, sweeps);
      }
      ctx.globalAlpha = 1;

      // bóng sáng bokeh trôi chậm
      for (i = 0; i < s.bokeh.length; i++) {
        var b = s.bokeh[i];
        var bx = ((b.x + t * b.vx) % (w + b.r * 4) + (w + b.r * 4)) % (w + b.r * 4) - b.r * 2;
        var by = ((b.y + t * b.vy) % (h + b.r * 4) + (h + b.r * 4)) % (h + b.r * 4) - b.r * 2;
        ctx.globalAlpha = b.a * (0.7 + 0.3 * Math.sin(t * 0.5 + b.ph));
        ctx.drawImage(s.bokehSprite, bx - b.r, by - b.r, b.r * 2, b.r * 2);
      }
      ctx.globalAlpha = 1;

      for (i = 0; i < s.sheets.length; i++) {
        if (!s.sheets[i].back) drawSheet(ctx, s, s.sheets[i], t, wind, sweeps);
      }
      ctx.globalAlpha = 1;

      // kim tuyến lấp lánh, lơ lửng
      var count = Math.round(s.glints.length * ev.detail);
      for (i = 0; i < count; i++) {
        var g = s.glints[i];
        var a = Math.pow(0.5 + 0.5 * Math.sin(t * g.sp + g.ph), 4) * (1 + 0.6 * wind);
        if (a < 0.04) continue;
        var sz = g.r * 4;
        ctx.globalAlpha = Math.min(1, a);
        ctx.drawImage(s.glint, g.x - sz / 2, g.y + Math.sin(t * 0.4 + g.ph) * g.dy - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
    }
  });
})();
