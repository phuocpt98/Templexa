/*
 * Mẫu slide ảnh "Đêm trăng bên hồ" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin cưới
 * (templates/ho-trang/effect.js): trời đêm có trăng và mây mỏng, mặt hồ loang đường trăng, lau sậy ven bờ và đàn bướm
 * phát sáng bay lượn kéo vệt lấp lánh. Mỗi lần sang phần ảnh mới, đàn bướm ùa lên từ cạnh dưới rồi bay ra xa.
 * Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall` (nên slide lặp lại vẫn liền mạch) rồi vẽ lên canvas của slide.
 * Giữa khung là ẢNH chứ không phải chữ nên tắt đàn bướm quấn quýt quanh chữ (noPerch).
 * Ảnh in viền trắng ngà có quầng trăng, chữ trắng ánh trăng điểm vàng trăng, ảnh cô dâu chú rể trong khung tròn như trăng.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin “Đêm trăng bên hồ”: nền hiện dần 2 giây rồi đàn bướm ùa lên lần đầu (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  /** Nền tĩnh dự phòng nếu vì lý do gì đó không dựng được hiệu ứng */
  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var wy = H * (R.portrait ? 0.66 : 0.6);
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, wy);
    sky.addColorStop(0, '#04060f');
    sky.addColorStop(0.45, '#091432');
    sky.addColorStop(1, '#1b3b63');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, wy);
    var wat = g.createLinearGradient(0, wy, 0, H);
    wat.addColorStop(0, '#1d4068');
    wat.addColorStop(0.3, '#102743');
    wat.addColorStop(1, '#050a16');
    g.fillStyle = wat;
    g.fillRect(0, wy, W, H - wy);
    for (var i = 0; i < 700; i++) {
      g.globalAlpha = 0.2 + 0.7 * K.hash(i * 7.9);
      g.fillStyle = '#dfe8ff';
      g.beginPath();
      g.arc(K.hash(i * 3.1) * W, Math.pow(K.hash(i * 5.3), 1.3) * wy, Math.max(0.5, R.u * 0.1 * K.hash(i * 9.1)), 0, K.TAU);
      g.fill();
    }
    return c;
  }

  K.define('ho-trang', {
    ink: '#eef4ff',
    inkSoft: '#bfd2ef',
    accent: '#cfe6ff',
    accentDeep: '#a9cdf5',
    line: '186, 212, 250',
    metal: [[0, '#ffffff'], [0.45, '#cfe0fb'], [0.62, '#ffffff'], [1, '#b9cdee']],
    shine: '235, 244, 255',
    textGlow: 'rgba(130, 175, 250, .55)',
    // chữ nằm trên đường trăng sáng: bóng tối mềm để luôn đọc rõ
    textHalo: 'rgba(3, 8, 20, .9)',
    paper: '#f7f9ff',
    paperStroke: 'rgba(255, 255, 255, .28)',
    blank: '#12203a',
    blankLine: '150, 180, 230',
    blankText: '206, 222, 248',
    blankLabel: '164, 186, 220',
    shadow: 'rgba(120, 165, 255, .55)',
    shadowAlpha: 0.45,
    portraitShadowAlpha: 0.5,
    mark: 'star',
    portrait: 'circle',       // ảnh cô dâu chú rể trong khung tròn như vầng trăng
    vignette: '2, 5, 14',
    wash: '4, 8, 20',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['ho-trang'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          noPerch: true            // giữa khung là ảnh -> không cần bướm đậu quanh chữ
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.night = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.night && R.night.effect) R.night.effect.destroy();
      R.night = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.night;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả đàn bướm đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
      // Cảnh bắt đầu lúc nền còn hiện dần (mở màn) thì hoãn tới FIRST_DROP — trước đây bỏ luôn nên mở màn không có đàn bướm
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
      ctx.strokeStyle = 'rgba(186, 212, 250, .24)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.45;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: viên ngọc trăng thở nhẹ như quầng trăng trong mẫu màn hình thông tin
      ctx.globalAlpha = 1;
      var pulse = 0.78 + 0.22 * Math.sin(wall * 0.9);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], u * 1.15);
        g.addColorStop(0, 'rgba(226, 240, 255, ' + (0.85 * pulse).toFixed(3) + ')');
        g.addColorStop(0.4, 'rgba(150, 202, 255, ' + (0.32 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(150, 202, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 1.15, 0, K.TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 0.3, 0, K.TAU);
        ctx.fillStyle = '#cfe6ff';
        ctx.fill();
      });
      ctx.restore();
    }
  });
})(window);
