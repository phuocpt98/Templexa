/*
 * Mẫu slide ảnh "Lãng mạn" — nền hồng phấn mơ màng, vệt sáng mềm trôi, tim lớn mờ và tim nhỏ bay lên, cánh hồng rơi,
 * lấp lánh; khung viền bo tròn có tim nhỏ. Ảnh bo góc mềm, khung trái tim cho ảnh cô dâu chú rể.
 * Bố cục, cảnh chữ, chuyển động dùng chung ở assets/js/photo-kit.js.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = Math.PI * 2;
  var BIG_HEARTS = 6;
  var HEARTS = 14;
  var PETALS = 12;
  var SPARKS = 24;

  function heartSprite(size, colors, soft) {
    var c = K.makeCanvas(size, size);
    var g = c.getContext('2d');
    if (soft && 'filter' in g) g.filter = 'blur(' + (size * 0.05).toFixed(1) + 'px)';
    var grad = g.createLinearGradient(0, size * 0.1, size, size * 0.9);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(1, colors[1]);
    g.fillStyle = grad;
    var w = size * (soft ? 0.72 : 0.86);
    K.heartPath(g, size / 2, size / 2, w, w * 0.92);
    g.fill();
    if (!soft) {
      g.fillStyle = 'rgba(255, 255, 255, .55)';
      g.beginPath();
      g.ellipse(size * 0.33, size * 0.32, size * 0.1, size * 0.055, -0.6, 0, TAU);
      g.fill();
    }
    return c;
  }

  function roseSprite(size, colors) {
    var s = size;
    var c = K.makeCanvas(s, s);
    var g = c.getContext('2d');
    g.translate(s / 2, s / 2);
    var grad = g.createLinearGradient(0, -s * 0.44, 0, s * 0.46);
    grad.addColorStop(0, colors[0]);
    grad.addColorStop(1, colors[1]);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, s * 0.46);
    g.bezierCurveTo(s * 0.46, s * 0.18, s * 0.38, -s * 0.4, 0, -s * 0.44);
    g.bezierCurveTo(-s * 0.38, -s * 0.4, -s * 0.46, s * 0.18, 0, s * 0.46);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, .3)';
    g.lineWidth = s * 0.02;
    g.beginPath();
    g.moveTo(0, s * 0.38);
    g.quadraticCurveTo(-s * 0.04, 0, 0, -s * 0.3);
    g.stroke();
    return c;
  }

  function buildBackdrop(R) {
    var W = R.W;
    var H = R.H;
    var big = Math.max(W, H);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var lin = g.createLinearGradient(0, 0, W * 0.3, H);
    lin.addColorStop(0, '#fff6f8');
    lin.addColorStop(0.5, '#fbe2e9');
    lin.addColorStop(1, '#f0c3d0');
    g.fillStyle = lin;
    g.fillRect(0, 0, W, H);
    [
      [0.88, 0.08, 0.55, 'rgba(236, 214, 248, .75)', 'rgba(236, 214, 248, 0)'],
      [0.08, 0.95, 0.5, 'rgba(255, 221, 208, .7)', 'rgba(255, 221, 208, 0)'],
      [0.5, 0.45, 0.45, 'rgba(255, 255, 255, .45)', 'rgba(255, 255, 255, 0)']
    ].forEach(function (s) {
      var rad = g.createRadialGradient(W * s[0], H * s[1], 0, W * s[0], H * s[1], big * s[2]);
      rad.addColorStop(0, s[3]);
      rad.addColorStop(1, s[4]);
      g.fillStyle = rad;
      g.fillRect(0, 0, W, H);
    });
    g.fillStyle = g.createPattern(R.noise, 'repeat');
    g.fillRect(0, 0, W, H);
    var vig = g.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.35, W / 2, H * 0.48, Math.hypot(W, H) * 0.62);
    vig.addColorStop(0, 'rgba(170, 70, 105, 0)');
    vig.addColorStop(1, 'rgba(170, 70, 105, .13)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Hai vệt sáng chéo mềm (vẽ chế độ screen) */
  function buildLeak(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    if ('filter' in g) g.filter = 'blur(' + (u * 5).toFixed(1) + 'px)';
    [[0.18, 0.13], [0.52, 0.07]].forEach(function (band) {
      var x0 = W * band[0];
      var bw = W * band[1];
      var grad = g.createLinearGradient(x0, 0, x0 + bw, 0);
      grad.addColorStop(0, 'rgba(255, 246, 240, 0)');
      grad.addColorStop(0.5, 'rgba(255, 246, 240, .55)');
      grad.addColorStop(1, 'rgba(255, 246, 240, 0)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(x0 + W * 0.12, -u * 10);
      g.lineTo(x0 + bw + W * 0.12, -u * 10);
      g.lineTo(x0 + bw - W * 0.12, H + u * 10);
      g.lineTo(x0 - W * 0.12, H + u * 10);
      g.closePath();
      g.fill();
    });
    return c;
  }

  function buildFrame(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var m = u * 1.8;
    var m2 = m + u * 0.55;
    g.lineWidth = Math.max(1, u * 0.08);
    g.strokeStyle = 'rgba(205, 118, 144, .5)';
    K.roundRectPath(g, m, m, W - 2 * m, H - 2 * m, u * 2);
    g.stroke();
    g.globalAlpha = 0.45;
    K.roundRectPath(g, m2, m2, W - 2 * m2, H - 2 * m2, u * 1.5);
    g.stroke();
    g.globalAlpha = 1;
    // tim nhỏ giữa cạnh trên và cạnh dưới (xoá đoạn khung phía sau cho gọn)
    [[W / 2, m, 1], [W / 2, H - m, -1]].forEach(function (p) {
      g.save();
      g.globalCompositeOperation = 'destination-out';
      g.fillRect(p[0] - u * 1.6, p[2] > 0 ? p[1] - u * 0.6 : p[1] - u * 1.15, u * 3.2, u * 1.75);
      g.restore();
      K.markShape(g, 'heart', p[0], p[1] + p[2] * u * 0.28, u * 0.6, '#d8809a');
    });
    return c;
  }

  K.define('lang-man', {
    ink: '#5b2a3d',
    inkSoft: '#8b5669',
    accent: '#cd7690',
    accentDeep: '#a54868',
    line: '205, 118, 144',
    metal: [[0, '#e7a2b4'], [0.45, '#a8455f'], [0.62, '#d98c9f'], [1, '#8c3651']],
    shine: '255, 240, 245',
    bodyScale: 0.9,
    paper: '#ffffff',
    paperStroke: 'rgba(170, 80, 110, .16)',
    printRadius: 0.9,
    blank: '#f8e6ec',
    blankLine: '205, 118, 144',
    blankText: '176, 84, 115',
    blankLabel: '150, 82, 106',
    shadow: 'rgba(150, 60, 95, .45)',
    shadowAlpha: 0.55,
    portraitShadowAlpha: 0.32,
    mark: 'heart',
    portrait: 'heart',
    vignette: '253, 239, 243',
    wash: '255, 244, 247',

    setup: function (R) {
      R.noise = K.paperNoise();
      R.hearts = [
        heartSprite(96, ['#f7a8bd', '#d9577c']),
        heartSprite(96, ['#ffd6e0', '#f08aa6']),
        heartSprite(96, ['#ffffff', '#f7c3d1'])
      ];
      R.softHearts = [
        heartSprite(128, ['rgba(255, 190, 210, .9)', 'rgba(240, 130, 165, .9)'], true),
        heartSprite(128, ['rgba(255, 255, 255, .95)', 'rgba(255, 215, 228, .9)'], true)
      ];
      R.roses = [roseSprite(96, ['#ffd9e3', '#e8718f']), roseSprite(96, ['#ffeef2', '#f4a3b8'])];
      R.glow = K.radialSprite(128, [[0, 'rgba(255, 214, 228, .85)'], [0.5, 'rgba(255, 200, 220, .3)'], [1, 'rgba(255, 200, 220, 0)']]);
      R.spark = K.radialSprite(32, [[0, 'rgba(255, 255, 255, 1)'], [0.25, 'rgba(255, 240, 246, .8)'], [1, 'rgba(255, 220, 235, 0)']]);
    },

    layout: function (R) {
      R.backdrop = buildBackdrop(R);
      R.leak = buildLeak(R);
      R.frameImg = buildFrame(R);
    },

    background: function (ctx, R, t) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var big = Math.max(W, H);
      var i;
      ctx.save();
      ctx.drawImage(R.backdrop, 0, 0);

      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(t * 0.17);
      ctx.drawImage(R.leak, Math.sin(t * 0.045) * W * 0.06, 0);

      // quầng hồng trôi chậm
      ctx.globalCompositeOperation = 'source-over';
      for (i = 0; i < 3; i++) {
        var r = big * (0.45 + 0.2 * K.hash(i + 11));
        var gx = W * (0.15 + 0.7 * K.hash(i + 21)) + Math.sin(t * 0.06 + i * 2.3) * W * 0.08;
        var gy = H * (0.2 + 0.6 * K.hash(i + 31)) + Math.cos(t * 0.05 + i) * H * 0.07;
        ctx.globalAlpha = 0.35;
        ctx.drawImage(R.glow, gx - r / 2, gy - r / 2, r, r);
      }

      // tim lớn mờ bay lên rất chậm
      for (i = 0; i < BIG_HEARTS; i++) {
        var bs = u * (5 + 4 * K.hash(i * 3.3 + 0.2));
        var bspan = H + bs * 2;
        var by = H + bs - ((K.hash(i * 5.7 + 0.4) * bspan + t * u * (0.25 + 0.35 * K.hash(i * 7.1))) % bspan);
        var bx = K.hash(i * 9.3 + 0.8) * W + Math.sin(t * 0.12 + i * 1.9) * u * 4;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(Math.sin(t * 0.3 + i) * 0.18);
        ctx.globalAlpha = (0.18 + 0.14 * K.hash(i * 2.1)) * (0.7 + 0.3 * Math.sin(t * 0.5 + i));
        ctx.drawImage(R.softHearts[i % 2], -bs / 2, -bs / 2, bs, bs);
        ctx.restore();
      }

      // tim nhỏ bay lên, lắc lư, đập nhẹ
      for (i = 0; i < HEARTS; i++) {
        var hs = u * (1.1 + 1.5 * K.hash(i * 4.1 + 0.6));
        var hspan = H + hs * 2;
        var hy = H + hs - ((K.hash(i * 6.3 + 0.5) * hspan + t * u * (0.9 + 1.3 * K.hash(i * 8.7 + 0.2))) % hspan);
        var hx = K.hash(i * 2.9 + 0.3) * W + Math.sin(t * (0.3 + 0.3 * K.hash(i * 1.7)) + i * 1.3) * u * 3;
        var pulse = 1 + 0.07 * Math.sin(t * 2.4 + i);
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(Math.sin(t * 0.8 + i) * 0.25);
        ctx.scale(pulse, pulse);
        ctx.globalAlpha = 0.78;
        ctx.drawImage(R.hearts[i % 3], -hs / 2, -hs / 2, hs, hs);
        ctx.restore();
      }

      // cánh hồng rơi, lật nhẹ
      for (i = 0; i < PETALS; i++) {
        var ps = u * (1.1 + 1.1 * K.hash(i * 3.7 + 0.9));
        var fall = H + ps * 4;
        var py = ((K.hash(i * 5.3 + 0.1) * fall + t * u * (1.4 + 1.5 * K.hash(i * 7.9 + 0.3))) % fall) - ps * 2;
        var px = K.hash(i * 8.1 + 0.4) * W + Math.sin(t * (0.3 + 0.25 * K.hash(i * 2.3)) + i * 1.7) * u * 5;
        var flip = Math.cos(t * (0.9 + 0.8 * K.hash(i * 6.5)) + i);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * (0.35 + 0.5 * K.hash(i * 3.1)) * (i % 2 ? 1 : -1) + i);
        ctx.scale(0.35 + 0.65 * Math.abs(flip), 1);
        ctx.globalAlpha = 0.85;
        ctx.drawImage(R.roses[i % 2], -ps / 2, -ps / 2, ps, ps);
        ctx.restore();
      }

      // lấp lánh
      ctx.globalCompositeOperation = 'screen';
      for (i = 0; i < SPARKS; i++) {
        var al = Math.pow(0.5 + 0.5 * Math.sin(t * (0.7 + 2.2 * K.hash(i * 4.9)) + K.hash(i * 6.1) * TAU), 4);
        if (al < 0.05) continue;
        var ss = u * (0.8 + 1.6 * K.hash(i * 2.7 + 0.5));
        ctx.globalAlpha = al;
        ctx.drawImage(R.spark, K.hash(i * 7.7 + 0.1) * W - ss / 2, K.hash(i * 9.9 + 0.7) * H - ss / 2, ss, ss);
      }
      ctx.restore();
    },

    frame: function (ctx, R) {
      ctx.drawImage(R.frameImg, 0, 0);
    }
  });
})(window);
