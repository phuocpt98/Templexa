/*
 * Mẫu slide ảnh cưới "Dải sao uốn lượn" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin cưới (templates/sao-luon/effect.js): màn đêm, hai dải sao uốn lượn bám mép trái – phải, cột sáng
 * mảnh dạt về hai bên, hạt sáng trôi chậm.
 * Mỗi lần sang phần ảnh mới: một đợt sáng chạy dọc hai dải từ trên xuống, biên độ uốn nở ra một nhịp.
 *
 * Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall` (slide lặp lại vẫn liền mạch) rồi vẽ lên canvas
 * của slide. Giữa khung là ẢNH chứ không phải chữ nên bật `quiet` để hạt sáng to né vùng giữa.
 *
 * ⚠️ Mẫu NỀN ĐÊM: chữ bạc sáng, textHalo là nệm XANH ĐÊM ĐẬM. Đừng chép bảng màu từ mẫu nền sáng sang.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới đợt sáng đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  /** Nền tĩnh dự phòng nếu vì lý do gì đó không dựng được hiệu ứng */
  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, Math.max(W, H) * 0.78);
    sky.addColorStop(0, '#121a2e');
    sky.addColorStop(1, '#070a14');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    return c;
  }

  /** Ngôi sao bốn cánh — cùng hình với .sc-orn::after của màn hình thông tin (template.css) */
  var SAO4 = [[0.5, 0], [0.58, 0.42], [1, 0.5], [0.58, 0.58], [0.5, 1], [0.42, 0.58], [0, 0.5], [0.42, 0.42]];

  function sao4(ctx, cx, cy, size) {
    ctx.beginPath();
    for (var i = 0; i < SAO4.length; i++) {
      var x = cx + (SAO4[i][0] - 0.5) * size;
      var y = cy + (SAO4[i][1] - 0.5) * size;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  }

  K.define('sao-luon', {
    ink: '#f2f5ff',
    inkSoft: '#d2daf4',
    accent: '#b9c9ff',
    accentDeep: '#7f93d4',
    line: '206, 218, 255',
    // Chữ tên tô bạc — nền đêm nên các nấc SÁNG được phép nhiều
    metal: [[0, '#ffffff'], [0.42, '#dde5ff'], [0.62, '#ffffff'], [1, '#aebbe6']],
    shine: '226, 234, 255',
    textGlow: 'rgba(150, 172, 255, .5)',
    // nền đêm -> nệm sau chữ phải TỐI
    textHalo: 'rgba(3, 6, 16, .88)',
    /* Giữa khung là chỗ sáng nhất của nền (quầng xanh đêm) — thêm một nệm cho khối chữ khỏi chìm vào đó. */
    textScrim: 'rgba(2, 5, 14, .52)',
    paper: '#eef2ff',
    paperStroke: 'rgba(206, 218, 255, .4)',
    /* Ảnh in: viền mảnh + bốn ngôi sao bốn cánh ở bốn góc, đúng hình của vạch trang trí màn thông tin */
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      /* ⚠️ NỀN Ở ĐÂY LÀ MẶT GIẤY TRẮNG (`paper` của mẫu), KHÔNG phải nền đêm. Vẽ nét màu bạc
         sáng lên đó là TRẮNG TRÊN TRẮNG, mất hẳn trang trí mà chẳng báo lỗi gì (đã vấp 2026-10-04).
         Dùng tông xanh đậm của mẫu. */
      ctx.strokeStyle = 'rgba(96, 118, 190, .55)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
      ctx.fillStyle = '#5f73b4';
      [[x + b * 0.45, y + b * 0.45], [x + w - b * 0.45, y + b * 0.45],
        [x + b * 0.45, y + h - b * 0.45], [x + w - b * 0.45, y + h - b * 0.45]].forEach(function (p) {
        sao4(ctx, p[0], p[1], Math.max(3, u * 0.8));
      });
      ctx.restore();
    },
    blank: '#121a2e',
    blankLine: '150, 168, 220',
    blankText: '226, 234, 255',
    blankLabel: '173, 183, 216',
    shadow: 'rgba(2, 5, 14, .72)',
    shadowAlpha: 0.55,
    portraitShadowAlpha: 0.55,
    mark: 'star',
    portrait: 'arch',
    vignette: '2, 5, 14',
    wash: '7, 10, 20',          // cảnh cảm ơn: phủ xanh đêm cho chữ bạc nổi trên ảnh bìa mờ

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sao-luon'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true            // giữa khung là ảnh -> hạt sáng to né vùng giữa
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.dem = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.dem && R.dem.effect) R.dem.effect.destroy();
      R.dem = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.dem;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả đợt sáng đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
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
      ctx.strokeStyle = 'rgba(206, 218, 255, .3)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.45;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: ngôi sao bốn cánh có quầng, thở theo nhịp của hai dải sao
      ctx.globalAlpha = 1;
      var pulse = 0.72 + 0.28 * Math.sin(wall * 0.7);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], u * 1.15);
        g.addColorStop(0, 'rgba(214, 226, 255, ' + (0.6 * pulse).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(140, 164, 255, ' + (0.24 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(140, 164, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 1.15, 0, K.TAU);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        sao4(ctx, p[0], p[1], u * 0.9);
      });
      ctx.restore();
    }
  });
})(window);
