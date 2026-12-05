/*
 * Mẫu slide ảnh "Màn sao rơi ánh kim" — bản vàng của "Màn sao rơi" (photo-templates/man-sao), dùng lại hiệu ứng WebGL của
 * mẫu "Sao rơi ánh kim" ở màn hình thông tin cưới (templates/sao-roi-vang/effect.js): nền nâu đen ấm, dải sao vàng ánh kim
 * ngưng tụ phía trên, thảm sao phía dưới, cột sáng vàng soi xuống; mỗi lần đổi cảnh một ngôi sao vàng rơi xuống sàn.
 * Hiệu ứng chạy chế độ manual (render theo đồng hồ liên tục `wall`, nên sao chỉ ngưng tụ một lần lúc mở trang / đầu
 * video, vòng lặp slide liền mạch) rồi vẽ lên canvas 2D của slide.
 * Ảnh in viền ngà nổi trên nền đêm, chữ trắng ngà có quầng vàng như mẫu thông tin, khung tròn cho ảnh cô dâu chú rể.
 * Máy không chạy được WebGL: nền sao vàng tĩnh vẽ bằng Canvas 2D.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin “Sao rơi ánh kim”: sao ngưng tụ 2 giây rồi mới thả ngôi sao đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.75);
    grad.addColorStop(0, '#171108');
    grad.addColorStop(1, '#030201');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    for (var i = 0; i < 2600; i++) {
      var top = i % 2 === 0;
      var y = top ? H * (0.02 + 0.2 * Math.pow(K.hash(i * 1.7), 2)) : H * (0.98 - 0.24 * Math.pow(K.hash(i * 2.3), 2));
      g.globalAlpha = 0.25 + 0.75 * K.hash(i * 7.9);
      g.fillStyle = K.hash(i * 9.7) < 0.5 ? '#f6c56a' : '#fff1c8';
      g.beginPath();
      g.arc(K.hash(i * 3.1) * W, y, Math.max(0.6, u * 0.26 * Math.pow(K.hash(i * 5.3), 3)), 0, K.TAU);
      g.fill();
    }
    return c;
  }

  K.define('man-sao-vang', {
    ink: '#fdf7ea',
    inkSoft: '#ecdfc4',
    accent: '#f0d696',
    accentDeep: '#ffe6ae',
    line: '240, 214, 150',
    metal: [[0, '#fffaf0'], [0.45, '#f2d7a0'], [0.62, '#fff7e4'], [1, '#d8b574']],
    shine: '255, 238, 200',
    textGlow: 'rgba(255, 196, 110, .5)',
    // chữ nhỏ nằm trên dải sao sáng: bóng tối mềm để luôn đọc rõ
    textHalo: 'rgba(8, 5, 2, .92)',
    paper: '#fbf5e8',
    paperStroke: 'rgba(255, 228, 170, .3)',
    blank: '#1e170d',
    blankLine: '222, 192, 130',
    blankText: '242, 224, 182',
    blankLabel: '212, 190, 142',
    shadow: 'rgba(255, 190, 90, .5)',
    shadowAlpha: 0.45,
    portraitShadowAlpha: 0.5,
    mark: 'star',
    portrait: 'circle',
    vignette: '10, 7, 3',
    wash: '12, 9, 4',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sao-roi-vang'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, { manual: true, width: R.W, height: R.H, density: (R.preview ? 0.55 : 1) * R.density }) : null;
      } catch (err) {
        effect = null;
      }
      R.stars = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.stars && R.stars.effect) R.stars.effect.destroy();
      R.stars = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.stars;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả sao đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
      // Cảnh bắt đầu lúc sao còn ngưng tụ (mở màn) thì hoãn tới FIRST_DROP — trước đây bỏ luôn nên mở màn không có sao rơi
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

    frame: function (ctx, R) {
      var u = R.u;
      var m = u * 1.7;
      var m2 = m + u * 0.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(240, 214, 150, .3)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      ctx.globalAlpha = 0.9;
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        K.markShape(ctx, 'star', p[0], p[1], u * 0.42, '#ffe9b8');
      });
      ctx.restore();
    }
  });
})(window);
