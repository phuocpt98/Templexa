/*
 * Mẫu slide ảnh "Điện Biên – Ruộng bậc thang mùa hoa ban" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình
 * thông tin cưới (templates/dien-bien/effect.js): thung lũng ruộng bậc thang nhìn chếch xuống, dải ruộng mạ xen dải
 * ruộng đổ nước soi bóng trời bình minh, các lớp núi mờ trong sương, tượng đài Chiến thắng Điện Biên Phủ với lá cờ
 * phất thật, nhà sàn Thái toả khói bếp, cành hoa ban trắng rủ hai góc, cánh ban rơi và đàn chim én liệng ngang.
 * Mỗi lần sang phần ảnh mới: một cơn gió núi cuốn cánh ban thành luồng, sương dâng một nhịp, cờ phất mạnh và
 * nắng sớm bừng lên trên mặt ruộng nước.
 *
 * Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall` (slide lặp lại vẫn liền mạch) rồi vẽ lên canvas của slide.
 * Giữa khung là ẢNH chứ không phải chữ nên bật `quiet` để cánh ban lớp gần né vùng giữa.
 *
 * ⚠️ Nền SÁNG: chữ chàm đậm, textHalo là nệm TRẮNG SƯƠNG và textScrim là nệm nắng sớm — ngược hẳn mẫu nền đêm.
 *    Xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC" trong README.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới cơn gió đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  /** Nền tĩnh dự phòng nếu vì lý do gì đó không dựng được hiệu ứng */
  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var hz = H * (R.portrait ? 0.4 : 0.44);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#9fb6d8');
    sky.addColorStop(0.72, '#f5d7bd');
    sky.addColorStop(1, '#fde9cf');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, hz);
    // vài dải ruộng xen nhau
    for (var i = 0; i < 9; i++) {
      var y0 = hz + (H - hz) * Math.pow(i / 9, 1.55);
      var y1 = hz + (H - hz) * Math.pow((i + 1) / 9, 1.55);
      g.fillStyle = i % 3 === 1 ? '#cfd8da' : (i % 2 ? '#7c9c45' : '#6d8c3c');
      g.fillRect(0, y0, W, Math.max(2, y1 - y0));
    }
    return c;
  }

  // Dải thổ cẩm quả trám trên mép dưới khung ảnh — hoạ tiết khăn piêu của người Thái
  function brocade(ctx, x, y, w, e, accent) {
    ctx.save();
    ctx.fillStyle = accent;
    ctx.fillRect(x, y, w, e * 0.3);
    ctx.fillRect(x, y + e * 0.85, w, e * 0.3);
    var step = e * 1.5;
    var n = Math.max(2, Math.floor(w / step));
    step = w / n;
    for (var i = 0; i < n; i++) {
      var cx = x + step * (i + 0.5);
      var cy = y + e * 0.575;
      ctx.fillStyle = i % 2 ? 'rgba(255, 253, 248, .9)' : accent;
      ctx.beginPath();
      ctx.moveTo(cx, cy - e * 0.34);
      ctx.lineTo(cx + e * 0.34, cy);
      ctx.lineTo(cx, cy + e * 0.34);
      ctx.lineTo(cx - e * 0.34, cy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  K.define('dien-bien', {
    ink: '#262c4c',
    inkSoft: '#454e75',
    accent: '#b2425c',
    accentDeep: '#7d2a40',
    line: '66, 76, 116',
    // Chữ tên tô bạc chàm: nền sương sáng nên các nấc SÁNG phải ít, không thì chữ mất nét
    metal: [[0, '#1c2342'], [0.42, '#3d4875'], [0.6, '#6f7cab'], [1, '#161c38']],
    shine: '226, 234, 255',
    textGlow: 'rgba(255, 214, 168, .55)',
    /* Nền SÁNG -> nệm sau chữ phải SÁNG. Nệm tối như mẫu nền đêm sẽ thành viền bẩn quanh chữ chàm. */
    textHalo: 'rgba(255, 253, 248, .82)',
    /* Chữ rơi vào đúng dải sương chân núi, chỗ sáng tối lẫn lộn -> trải thêm một nệm sương phía sau. */
    textScrim: 'rgba(252, 248, 240, .52)',
    paper: '#fffaf2',
    paperStroke: 'rgba(66, 76, 116, .3)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      var e = Math.max(2, u * 0.42);
      brocade(ctx, x + b * 0.3, y + h - b * 0.42 - e, w - b * 0.6, e, '#b2425c');
      ctx.save();
      ctx.strokeStyle = 'rgba(66, 76, 116, .42)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9 - e * 0.9);
      ctx.restore();
    },
    blank: '#e7e3dc',
    blankLine: '104, 112, 146',
    blankText: '52, 58, 86',
    blankLabel: '92, 100, 132',
    shadow: 'rgba(38, 44, 76, .5)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.44,
    mark: 'diamond',            // quả trám thổ cẩm
    portrait: 'rect',           // ảnh cô dâu chú rể trong khung gỗ như cửa sổ nhà sàn
    vignette: '26, 30, 50',
    wash: '252, 248, 240',      // cảnh cảm ơn: phủ sương sáng cho chữ chàm nổi trên ảnh bìa mờ

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['dien-bien'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true            // giữa khung là ảnh -> cánh ban lớp gần né vùng giữa
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.valley = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.valley && R.valley.effect) R.valley.effect.destroy();
      R.valley = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.valley;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả cơn gió đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
      // Cảnh bắt đầu lúc nền còn hiện dần (mở màn) thì hoãn tới FIRST_DROP.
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
      var m2 = m + u * 0.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(66, 76, 116, .4)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: quả trám thổ cẩm, sáng theo nhịp sương
      ctx.globalAlpha = 1;
      var pulse = 0.76 + 0.24 * Math.sin(wall * 0.7);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], u * 1.1);
        g.addColorStop(0, 'rgba(255, 220, 232, ' + (0.78 * pulse).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(196, 92, 118, ' + (0.3 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(196, 92, 118, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 1.1, 0, K.TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(p[0], p[1] - u * 0.42);
        ctx.lineTo(p[0] + u * 0.42, p[1]);
        ctx.lineTo(p[0], p[1] + u * 0.42);
        ctx.lineTo(p[0] - u * 0.42, p[1]);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 253, 248, .92)';
        ctx.fill();
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.strokeStyle = '#b2425c';
        ctx.stroke();
      });
      ctx.restore();
    }
  });
})(window);
