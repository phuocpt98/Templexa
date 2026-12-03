/*
 * Mẫu slide ảnh sinh nhật "Hồng & Vàng ánh nhũ" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin
 * (templates/sn-hong-nhu/effect.js): nền hồng phấn, bóng bay hồng - nhũ vàng bay lên, bánh kem có nến ở chân khung,
 * hoa giấy và cánh hoa rơi, bong bóng xà phòng, vệt nhũ lấp lánh.
 * Mỗi lần sang phần ảnh mới: pháo giấy hồng - nhũ bung ra, nến loé sáng, một vòng ánh nhũ lan toả.
 *
 * Giữa khung là ẢNH nên bật `quiet`.
 * ⚠️ Nền SÁNG: chữ hồng mận đậm, textHalo là nệm TRẮNG — ngược hẳn mẫu "Đen & Vàng kim" cùng hạng mục.
 *    Xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC" trong README.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, R.W * 0.35, R.H);
    sky.addColorStop(0, '#fde9f1');
    sky.addColorStop(0.7, '#fbd2d8');
    sky.addColorStop(1, '#f7c3c6');
    g.fillStyle = sky;
    g.fillRect(0, 0, R.W, R.H);
    var warm = g.createRadialGradient(R.W / 2, R.H * 0.44, 0, R.W / 2, R.H * 0.44, Math.max(R.W, R.H) * 0.62);
    warm.addColorStop(0, 'rgba(255, 250, 236, .88)');
    warm.addColorStop(1, 'rgba(255, 238, 212, 0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('sn-hong-nhu', {
    ink: '#8a2b50',
    inkSoft: '#a7527a',
    accent: '#c98a2e',
    accentDeep: '#9c3a63',
    line: '190, 112, 146',
    // Chữ tên tô vàng ánh nhũ; nền sáng nên các nấc SÁNG phải ít, không thì chữ mất nét
    metal: [[0, '#e8b85e'], [0.38, '#c98a2e'], [0.62, '#9a6418'], [1, '#dba94e']],
    shine: '255, 240, 214',
    textGlow: 'rgba(240, 190, 120, .55)',
    /* Nền SÁNG -> nệm sau chữ phải SÁNG. Nệm tối sẽ thành viền bẩn quanh chữ hồng. */
    textHalo: 'rgba(255, 250, 244, .82)',
    paper: '#fffaf6',
    paperStroke: 'rgba(190, 112, 146, .35)',
    // Khung ảnh in có dải kem hồng chạy trên mép, như viền kem bánh sinh nhật
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      var r = Math.max(1.5, u * 0.22);
      ctx.save();
      ctx.fillStyle = '#f7c3d4';
      for (var i = 0; i <= 12; i++) {
        var dx = x + b * 0.5 + ((w - b) * i) / 12;
        ctx.beginPath();
        ctx.arc(dx, y + b * 0.5, r, 0, K.TAU);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(190, 112, 146, .4)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
      ctx.restore();
    },
    blank: '#fdeef4',
    blankLine: '190, 112, 146',
    blankText: '138, 43, 80',
    blankLabel: '167, 82, 122',
    shadow: 'rgba(160, 80, 110, .45)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.45,
    mark: 'heart',
    portrait: 'circle',
    vignette: '150, 70, 100',
    wash: '255, 246, 240',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sn-hong-nhu'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.party = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.party && R.party.effect) R.party.effect.destroy();
      R.party = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.party;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      var tl = R.tl;
      if (tl && tl.scenes.length) {
        var i = tl.scenes.length - 1;
        while (i > 0 && t < tl.scenes[i].start) i--;
        var dropAt = Math.max(FIRST_DROP, wall - (t - tl.scenes[i].start));
        if (st.lastDrop === null || Math.abs(dropAt - st.lastDrop) > 0.05) {
          st.effect.drop(dropAt);
          st.lastDrop = dropAt;
        }
      }
      st.effect.render(wall);
      ctx.drawImage(st.canvas, 0, 0, R.W, R.H);
    },

    frame: function (ctx, R, wall) {
      var u = R.u;
      var m = u * 1.7;
      ctx.save();
      ctx.strokeStyle = 'rgba(190, 112, 146, .4)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      // 4 góc: hạt nhũ vàng sáng theo nhịp
      var pulse = 0.76 + 0.24 * Math.sin(wall * 0.9);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], u * 1.1);
        g.addColorStop(0, 'rgba(255, 226, 158, ' + (0.85 * pulse).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(240, 207, 134, ' + (0.32 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(240, 207, 134, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 1.1, 0, K.TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 0.3, 0, K.TAU);
        ctx.fillStyle = '#c98a2e';
        ctx.fill();
      });
      ctx.restore();
    }
  });
})(window);
