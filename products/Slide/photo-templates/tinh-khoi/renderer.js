/*
 * Mẫu slide ảnh "Tinh khôi" — nền trắng ngà, tia nắng, hạt sáng và cánh hoa bay; ảnh in viền trắng có bóng mềm, khung
 * vòm cho ảnh cô dâu chú rể. Bố cục, cảnh chữ, chuyển động dùng chung ở assets/js/photo-kit.js — file này chỉ khai báo
 * màu và nền / khung viền riêng của mẫu.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var BOKEH = 26;
  var PETALS = 11;

  function petalSprite() {
    var s = 96;
    var c = K.makeCanvas(s, s);
    var g = c.getContext('2d');
    g.translate(s / 2, s / 2);
    var grad = g.createLinearGradient(0, -s * 0.44, 0, s * 0.46);
    grad.addColorStop(0, '#fffaf7');
    grad.addColorStop(0.55, '#f8dfdd');
    grad.addColorStop(1, '#ebbcbf');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, s * 0.46);
    g.bezierCurveTo(s * 0.4, s * 0.2, s * 0.34, -s * 0.36, s * 0.08, -s * 0.44);
    g.quadraticCurveTo(0, -s * 0.33, -s * 0.08, -s * 0.44);
    g.bezierCurveTo(-s * 0.34, -s * 0.36, -s * 0.4, s * 0.2, 0, s * 0.46);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(214, 150, 160, .35)';
    g.lineWidth = s * 0.02;
    g.beginPath();
    g.moveTo(0, s * 0.4);
    g.quadraticCurveTo(s * 0.03, 0, 0, -s * 0.28);
    g.stroke();
    return c;
  }

  function buildBackdrop(R) {
    var W = R.W;
    var H = R.H;
    var big = Math.max(W, H);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var lin = g.createLinearGradient(0, 0, 0, H);
    lin.addColorStop(0, '#fdf9f3');
    lin.addColorStop(0.55, '#f7f0e6');
    lin.addColorStop(1, '#efe5d8');
    g.fillStyle = lin;
    g.fillRect(0, 0, W, H);
    var warm = g.createRadialGradient(W * 0.2, -H * 0.12, 0, W * 0.2, -H * 0.12, big * 0.85);
    warm.addColorStop(0, 'rgba(255, 252, 245, .95)');
    warm.addColorStop(0.5, 'rgba(255, 246, 232, .45)');
    warm.addColorStop(1, 'rgba(255, 246, 232, 0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, W, H);
    var blush = g.createRadialGradient(W * 0.9, H * 1.08, 0, W * 0.9, H * 1.08, big * 0.62);
    blush.addColorStop(0, 'rgba(244, 212, 210, .55)');
    blush.addColorStop(1, 'rgba(244, 212, 210, 0)');
    g.fillStyle = blush;
    g.fillRect(0, 0, W, H);
    g.fillStyle = g.createPattern(R.noise, 'repeat');
    g.fillRect(0, 0, W, H);
    var vig = g.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.35, W / 2, H * 0.46, Math.hypot(W, H) * 0.62);
    vig.addColorStop(0, 'rgba(128, 96, 62, 0)');
    vig.addColorStop(1, 'rgba(128, 96, 62, .11)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Tia nắng chéo từ góc trên trái (vẽ chế độ screen nên chỉ làm sáng nền) */
  function buildRays(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var ox = -W * 0.08;
    var oy = -H * 0.2;
    var len = Math.hypot(W, H) * 1.25;
    if ('filter' in g) g.filter = 'blur(' + Math.max(1, R.u * 1.3).toFixed(1) + 'px)';
    for (var i = 0; i < 7; i++) {
      var a = 0.2 + i * 0.12 + (K.hash(i + 4) - 0.5) * 0.05;
      var spread = 0.016 + K.hash(i + 9) * 0.028;
      var grad = g.createLinearGradient(ox, oy, ox + Math.cos(a) * len, oy + Math.sin(a) * len);
      grad.addColorStop(0, 'rgba(255, 250, 236, .75)');
      grad.addColorStop(0.55, 'rgba(255, 248, 230, .22)');
      grad.addColorStop(1, 'rgba(255, 248, 230, 0)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(ox, oy);
      g.lineTo(ox + Math.cos(a - spread) * len, oy + Math.sin(a - spread) * len);
      g.lineTo(ox + Math.cos(a + spread) * len, oy + Math.sin(a + spread) * len);
      g.closePath();
      g.fill();
    }
    return c;
  }

  K.define('tinh-khoi', {
    ink: '#3b322d',
    inkSoft: '#6c5e54',
    accent: '#b38d55',
    accentDeep: '#86632f',
    line: '158, 122, 70',
    metal: [[0, '#c29a5a'], [0.46, '#8b6432'], [0.62, '#b48b4f'], [1, '#7a572a']],
    shine: '255, 249, 232',
    paper: '#fffdf8',
    paperStroke: 'rgba(80, 56, 30, .1)',
    blank: '#efe8de',
    blankLine: '150, 116, 72',
    blankText: '146, 112, 66',
    blankLabel: '118, 94, 62',
    shadow: 'rgba(74, 50, 28, .55)',
    shadowAlpha: 0.6,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '252, 248, 241',
    wash: '250, 245, 237',

    setup: function (R) {
      R.petal = petalSprite();
      R.noise = K.paperNoise();
      R.glow = K.radialSprite(128, [[0, 'rgba(255, 250, 238, .95)'], [0.5, 'rgba(255, 244, 222, .35)'], [1, 'rgba(255, 244, 222, 0)']]);
      R.bokehGold = K.radialSprite(64, [[0, 'rgba(222, 188, 132, .9)'], [0.35, 'rgba(222, 188, 132, .55)'], [0.7, 'rgba(222, 188, 132, .12)'], [1, 'rgba(222, 188, 132, 0)']]);
      R.bokehWhite = K.radialSprite(64, [[0, 'rgba(255, 255, 255, 1)'], [0.4, 'rgba(255, 255, 255, .6)'], [1, 'rgba(255, 255, 255, 0)']]);
    },

    layout: function (R) {
      R.backdrop = buildBackdrop(R);
      R.rays = buildRays(R);
    },

    background: function (ctx, R, t) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var big = Math.max(W, H);
      var i;
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.drawImage(R.backdrop, 0, 0);

      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.55 + 0.3 * Math.sin(t * 0.23);
      ctx.drawImage(R.rays, Math.sin(t * 0.05) * u * 2.5, Math.cos(t * 0.04) * u * 1.2);

      // quầng sáng lớn trôi rất chậm
      for (i = 0; i < 3; i++) {
        var r = big * (0.5 + 0.25 * K.hash(i + 3));
        var gx = W * (0.15 + 0.7 * K.hash(i + 1)) + Math.sin(t * 0.07 + i * 2.1) * W * 0.08;
        var gy = H * (0.2 + 0.6 * K.hash(i + 7)) + Math.cos(t * 0.06 + i * 1.3) * H * 0.07;
        ctx.globalAlpha = 0.4;
        ctx.drawImage(R.glow, gx - r / 2, gy - r / 2, r, r);
      }

      // hạt sáng bokeh bay lên
      for (i = 0; i < BOKEH; i++) {
        var size = u * (0.5 + 2.8 * K.hash(i * 3.1 + 0.5) * K.hash(i * 1.7 + 0.9));
        var span = H + size * 2;
        var y = H + size - ((K.hash(i * 7.7 + 0.3) * span + t * u * (0.35 + 0.8 * K.hash(i * 5.3 + 0.1))) % span);
        var x = K.hash(i * 9.1 + 0.7) * W + Math.sin(t * (0.18 + 0.3 * K.hash(i * 2.2)) + i) * u * 2.2;
        var twinkle = 0.55 + 0.45 * Math.sin(t * (0.4 + 0.6 * K.hash(i * 4.4)) + i * 1.3);
        var white = i % 3 !== 0;
        ctx.globalCompositeOperation = white ? 'screen' : 'source-over';
        ctx.globalAlpha = (white ? 0.75 : 0.26) * twinkle;
        ctx.drawImage(white ? R.bokehWhite : R.bokehGold, x - size, y - size, size * 2, size * 2);
      }

      // cánh hoa rơi, lật nhẹ
      ctx.globalCompositeOperation = 'source-over';
      for (i = 0; i < PETALS; i++) {
        var ps = u * (1.1 + 1.2 * K.hash(i * 4.7 + 0.2));
        var fall = H + ps * 4;
        var py = ((K.hash(i * 3.3 + 0.8) * fall + t * u * (1.5 + 1.6 * K.hash(i * 8.3 + 0.4))) % fall) - ps * 2;
        var px = K.hash(i * 6.1 + 0.6) * W + Math.sin(t * (0.3 + 0.25 * K.hash(i * 1.9)) + i * 1.7) * u * 5;
        var flip = Math.cos(t * (0.9 + 0.8 * K.hash(i * 5.5)) + i);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * (0.35 + 0.5 * K.hash(i * 2.9)) * (i % 2 ? 1 : -1) + i);
        ctx.scale(0.35 + 0.65 * Math.abs(flip), 1);
        ctx.globalAlpha = 0.8;
        ctx.drawImage(R.petal, -ps / 2, -ps / 2, ps, ps);
        ctx.restore();
      }
      ctx.restore();
    },

    frame: function (ctx, R) {
      var u = R.u;
      var m = u * 1.7;
      var m2 = m + u * 0.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(158, 122, 70, .42)';
      ctx.lineWidth = Math.max(1, u * 0.075);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.45;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      ctx.globalAlpha = 0.7;
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        K.markShape(ctx, 'diamond', p[0], p[1], u * 0.36, '#b38d55');
      });
      ctx.restore();
    }
  });
})(window);
