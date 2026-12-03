/*
 * Mẫu slide ảnh "Màn sao rơi" — dùng lại hiệu ứng WebGL của mẫu "Sao rơi" ở màn hình thông tin cưới
 * (templates/sao-roi/effect.js): màn đêm, dải sao ngưng tụ phía trên, thảm sao phía dưới, cột sáng soi xuống; mỗi lần
 * đổi cảnh một ngôi sao rơi xuống sàn. Hiệu ứng chạy chế độ manual (render theo đồng hồ liên tục `wall`, nên sao chỉ
 * ngưng tụ một lần lúc mở trang / đầu video, vòng lặp slide liền mạch) rồi vẽ lên canvas 2D của slide.
 * Ảnh in viền trắng nổi trên nền đêm, chữ trắng bạc có quầng sáng, khung tròn cho ảnh cô dâu chú rể.
 * Máy không chạy được WebGL: nền sao tĩnh vẽ bằng Canvas 2D.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin “Sao rơi”: sao ngưng tụ 2 giây rồi mới thả ngôi sao đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var u = R.u;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.75);
    grad.addColorStop(0, '#0c0f1c');
    grad.addColorStop(1, '#010103');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    for (var i = 0; i < 2600; i++) {
      var top = i % 2 === 0;
      var y = top ? H * (0.02 + 0.2 * Math.pow(K.hash(i * 1.7), 2)) : H * (0.98 - 0.24 * Math.pow(K.hash(i * 2.3), 2));
      g.globalAlpha = 0.25 + 0.75 * K.hash(i * 7.9);
      g.fillStyle = K.hash(i * 9.7) < 0.5 ? '#dfe6ff' : '#fffaf0';
      g.beginPath();
      g.arc(K.hash(i * 3.1) * W, y, Math.max(0.6, u * 0.26 * Math.pow(K.hash(i * 5.3), 3)), 0, K.TAU);
      g.fill();
    }
    return c;
  }

  K.define('man-sao', {
    ink: '#eef1fb',
    inkSoft: '#d2d9ef',
    accent: '#c9d4f7',
    accentDeep: '#dde4fb',
    line: '190, 204, 245',
    metal: [[0, '#ffffff'], [0.45, '#c6d0f0'], [0.62, '#f5f7ff'], [1, '#a9b5dd']],
    shine: '255, 255, 255',
    textGlow: 'rgba(120, 145, 255, .55)',
    // chữ nhỏ nằm trên dải sao sáng: bóng tối mềm để luôn đọc rõ
    textHalo: 'rgba(3, 4, 12, .92)',
    paper: '#f6f7fb',
    paperStroke: 'rgba(255, 255, 255, .25)',
    blank: '#171b2c',
    blankLine: '160, 175, 225',
    blankText: '205, 214, 245',
    blankLabel: '170, 182, 215',
    shadow: 'rgba(140, 160, 255, .5)',
    shadowAlpha: 0.45,
    portraitShadowAlpha: 0.5,
    mark: 'star',
    portrait: 'circle',
    vignette: '5, 6, 14',
    wash: '6, 7, 16',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sao-roi'];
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
      ctx.strokeStyle = 'rgba(190, 204, 245, .26)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      ctx.globalAlpha = 0.9;
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        K.markShape(ctx, 'star', p[0], p[1], u * 0.42, '#e6ecff');
      });
      ctx.restore();
    }
  });
})(window);
