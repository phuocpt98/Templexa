/*
 * Mẫu slide ảnh "Huế – Hoa đăng sông Hương" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình
 * thông tin cưới (templates/hue/effect.js): sông Hương lúc chạng vạng, cầu Trường Tiền sáu vài vắt ngang
 * khung với vành thép đổi màu và bóng cầu in xuống nước, Kỳ Đài và Ngọ Môn trong sương tím, thuyền rồng
 * ca Huế trôi chầm chậm, hàng trăm ngọn hoa đăng lập loè kéo vệt sáng trên mặt nước, mưa Huế giăng mỏng.
 * Mỗi lần sang phần ảnh mới: một đợt hoa đăng mới được thả, cả dòng sông loé sáng và vành cầu quét một vệt.
 *
 * Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall` (slide lặp lại vẫn liền mạch) rồi vẽ lên canvas của slide.
 * Giữa khung là ẢNH chứ không phải chữ nên bật `quiet` để hoa đăng lớp gần né vùng giữa.
 *
 * ⚠️ Đây là mẫu NỀN ĐÊM duy nhất của bộ tỉnh thành: chữ KEM SÁNG, textHalo là nệm TÍM THAN ĐẬM.
 *    Năm mẫu tỉnh kia nền sáng chữ thẫm — đừng chép bảng màu qua lại.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới đợt hoa đăng đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  /** Nền tĩnh dự phòng nếu vì lý do gì đó không dựng được hiệu ứng */
  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var waterY = H * (R.portrait ? 0.36 : 0.39);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, waterY);
    sky.addColorStop(0, '#15132c');
    sky.addColorStop(0.76, '#453050');
    sky.addColorStop(1, '#7d4f53');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, waterY);
    var water = g.createLinearGradient(0, waterY, 0, H);
    water.addColorStop(0, '#20203f');
    water.addColorStop(1, '#101127');
    g.fillStyle = water;
    g.fillRect(0, waterY, W, H - waterY);
    return c;
  }

  // Ngọn hoa đăng: quầng ấm + đốm lửa, dùng cho diềm khung ảnh và bốn góc khung
  function flame(ctx, cx, cy, r, alpha) {
    var halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3.4);
    halo.addColorStop(0, 'rgba(255, 196, 120, ' + (0.7 * alpha).toFixed(3) + ')');
    halo.addColorStop(0.4, 'rgba(255, 160, 80, ' + (0.26 * alpha).toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(255, 150, 70, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 3.4, 0, K.TAU);
    ctx.fill();
    var core = ctx.createRadialGradient(cx, cy + r * 0.2, 0, cx, cy, r);
    core.addColorStop(0, '#fff6dc');
    core.addColorStop(0.62, '#ffb75e');
    core.addColorStop(1, '#ff8f3c');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.72, r, 0, 0, K.TAU);
    ctx.fill();
  }

  K.define('hue', {
    ink: '#f7eddd',
    inkSoft: '#ddc9bd',
    accent: '#ffb75e',
    accentDeep: '#ff9a3c',
    line: '255, 198, 144',
    // Chữ tên tô vàng hoa đăng trên nền đêm -> các nấc SÁNG được phép nhiều, ngược hẳn mấy mẫu tỉnh nền sáng
    metal: [[0, '#fff7e4'], [0.45, '#ffc87e'], [0.62, '#fffaf0'], [1, '#df9a4e']],
    shine: '255, 236, 200',
    textGlow: 'rgba(255, 170, 90, .55)',
    // nền đêm -> nệm sau chữ phải TỐI (ngược hẳn năm mẫu tỉnh thành nền sáng)
    textHalo: 'rgba(8, 6, 24, .92)',
    /* Cảnh ngày cưới rơi vào quãng sông dày hoa đăng, chỗ sáng lốm đốm -> hạ nền xuống bằng một nệm tím than. */
    textScrim: 'rgba(10, 8, 28, .56)',
    paper: '#f3ead8',
    paperStroke: 'rgba(255, 198, 144, .4)',
    // Khung ảnh in có một dải hoa đăng nhỏ chạy trên mép, như đèn thả dọc bờ sông
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      var r = Math.max(1.6, u * 0.2);
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 198, 144, .45)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
      ctx.restore();
      for (var i = 0; i < 5; i++) {
        flame(ctx, x + w * (0.22 + i * 0.14), y + b * 0.44, r, 0.9);
      }
    },
    blank: '#1b1b38',
    blankLine: '150, 150, 210',
    blankText: '226, 220, 240',
    blankLabel: '178, 170, 200',
    shadow: 'rgba(4, 4, 20, .7)',
    shadowAlpha: 0.55,
    portraitShadowAlpha: 0.55,
    mark: 'star',
    portrait: 'oval',           // ảnh cô dâu chú rể trong khung bầu dục kiểu cung đình
    vignette: '6, 4, 20',
    wash: '10, 8, 30',          // cảnh cảm ơn: phủ tím than cho chữ kem nổi trên ảnh bìa mờ

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates.hue;
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true            // giữa khung là ảnh -> hoa đăng lớp gần né vùng giữa
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.river = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.river && R.river.effect) R.river.effect.destroy();
      R.river = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.river;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả đợt hoa đăng đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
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
      ctx.strokeStyle = 'rgba(255, 198, 144, .35)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: ngọn hoa đăng lập loè theo nhịp sóng
      ctx.globalAlpha = 1;
      var pulse = 0.74 + 0.26 * Math.sin(wall * 0.95);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p, i) {
        flame(ctx, p[0], p[1], u * 0.34, pulse * (0.82 + 0.18 * Math.sin(wall * 1.3 + i)));
      });
      ctx.restore();
    }
  });
})(window);
