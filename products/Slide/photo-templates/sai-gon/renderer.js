/*
 * Mẫu slide ảnh "Sài Gòn xưa – Nắng vàng trên phố" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình
 * thông tin cưới (templates/sai-gon/effect.js): con đường nhìn hút sâu, hàng me, nắng xiên qua tán lá, Nhà thờ
 * Đức Bà và tháp đồng hồ chợ Bến Thành, xích lô và Vespa chạy từ xa lớn dần, bồ câu, lá me rụng, hạt phim ảnh cũ.
 * Mỗi lần sang phần ảnh mới: nắng bừng, bồ câu vụt bay, lá me cuốn thành luồng, vệt loé phim quét ngang.
 *
 * Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall` (slide lặp lại vẫn liền mạch) rồi vẽ lên canvas của slide.
 * Giữa khung là ẢNH chứ không phải chữ nên bật `quiet` để lá lớp gần né vùng giữa.
 *
 * ⚠️ Nền SÁNG: chữ nâu mực đậm, textHalo là nệm TRẮNG NGÀ và textScrim là nệm NẮNG — ngược hẳn mẫu nền đêm.
 *    Xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC" trong README.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp nắng đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  /** Nền tĩnh dự phòng nếu vì lý do gì đó không dựng được hiệu ứng */
  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var vy = H * (R.portrait ? 0.52 : 0.56);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, vy);
    sky.addColorStop(0, '#f0d9a6');
    sky.addColorStop(1, '#fdf0cf');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, vy);
    g.fillStyle = '#a07f55';
    g.fillRect(0, vy, W, H - vy);
    g.fillStyle = '#7d6a54';
    g.beginPath();
    g.moveTo(W * 0.47, vy);
    g.lineTo(W * 0.47, vy);
    g.lineTo(W * 0.47 + W * 0.4, H);
    g.lineTo(W * 0.47 - W * 0.4, H);
    g.closePath();
    g.fill();
    return c;
  }

  K.define('sai-gon', {
    ink: '#3b2614',
    inkSoft: '#6b4a28',
    accent: '#a8402a',
    accentDeep: '#7f2c1b',
    line: '124, 82, 42',
    // Chữ tên tô đồng hun: nền ngà sáng nên các nấc SÁNG phải ít, không thì chữ mất nét
    metal: [[0, '#6b3a12'], [0.42, '#9c641f'], [0.6, '#cc9440'], [1, '#55290b']],
    shine: '255, 236, 196',
    textGlow: 'rgba(255, 196, 118, .6)',
    /* Nền SÁNG -> nệm sau chữ phải SÁNG. Nệm tối như mẫu nền đêm sẽ thành viền bẩn quanh chữ nâu. */
    textHalo: 'rgba(255, 248, 230, .8)',
    /* Chữ rơi vào đúng quầng nắng cuối phố, chỗ sáng tối lẫn lộn -> trải thêm một nệm nắng phía sau. */
    textScrim: 'rgba(255, 245, 222, .5)',
    paper: '#fff7e8',
    paperStroke: 'rgba(124, 82, 42, .32)',
    // Khung ảnh in có một dải bảng hiệu đỏ gạch chạy trên mép, như bảng hiệu phố xưa
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      var e = Math.max(1.5, u * 0.3);
      ctx.save();
      ctx.fillStyle = '#a8402a';
      ctx.fillRect(x + b * 0.3, y + b * 0.42 - e, w - b * 0.6, e);
      ctx.fillStyle = 'rgba(255, 238, 198, .85)';
      for (var i = 0; i < 4; i++) {
        ctx.fillRect(x + w * (0.3 + i * 0.12), y + b * 0.42 - e * 0.72, w * 0.07, e * 0.44);
      }
      ctx.strokeStyle = 'rgba(124, 82, 42, .45)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
      ctx.restore();
    },
    blank: '#f3e5c6',
    blankLine: '150, 108, 58',
    blankText: '92, 60, 30',
    blankLabel: '126, 90, 50',
    shadow: 'rgba(92, 54, 18, .5)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.45,
    mark: 'diamond',
    portrait: 'arch',          // ảnh cô dâu chú rể trong khung vòm như cửa sổ nhà phố xưa
    vignette: '62, 32, 10',
    wash: '255, 242, 216',     // cảnh cảm ơn: phủ kem sáng cho chữ nâu nổi trên ảnh bìa mờ

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sai-gon'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true            // giữa khung là ảnh -> lá lớp gần né vùng giữa
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.street = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.street && R.street.effect) R.street.effect.destroy();
      R.street = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.street;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả nhịp nắng đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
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
      ctx.strokeStyle = 'rgba(124, 82, 42, .42)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: mặt đồng hồ nhỏ như tháp chợ Bến Thành, sáng theo nhịp nắng
      ctx.globalAlpha = 1;
      var pulse = 0.76 + 0.24 * Math.sin(wall * 0.8);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], u * 1.1);
        g.addColorStop(0, 'rgba(255, 206, 134, ' + (0.8 * pulse).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(214, 118, 62, ' + (0.3 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(214, 118, 62, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 1.1, 0, K.TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 0.3, 0, K.TAU);
        ctx.fillStyle = 'rgba(255, 246, 226, .92)';
        ctx.fill();
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.strokeStyle = '#a8402a';
        ctx.stroke();
      });
      ctx.restore();
    }
  });
})(window);
