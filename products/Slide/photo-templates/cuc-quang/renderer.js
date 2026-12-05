/*
 * Mẫu slide ảnh cưới "Cực quang" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin
 * (templates/cuc-quang/effect.js): trời đêm đầy sao, ba dải cực quang buông như tấm rèm và uốn lượn
 * chậm, chân trời là đồi tuyết có hàng thông, bên dưới là mặt băng phản chiếu ngược dải sáng.
 * Mỗi lần sang phần ảnh mới: cả dải BỪNG lên, kèm một vệt sao băng lướt chéo.
 *
 * Giữa khung là ẢNH nên bật `quiet` (dải sáng tự dịu lại).
 * ⚠️ Nền TỐI: chữ trắng ngọc, textHalo là nệm TỐI — ngược với mấy mẫu nền sáng.
 * ⚠️ Không khai frame(): dải sáng, chân trời và mặt băng đã bám sẵn bốn mép trong effect.js.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp pháo đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    g.fillStyle = '#05091a';
    g.fillRect(0, 0, R.W, R.H);
    var warm = g.createLinearGradient(0, 0, 0, R.H);
    warm.addColorStop(0, 'rgba(90, 230, 170, .18)');
    warm.addColorStop(0.5, 'rgba(10, 20, 48, 0)');
    warm.addColorStop(1, 'rgba(16, 29, 60, .5)');
    g.fillStyle = warm;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('cuc-quang', {
    ink: '#f2fbf8',
    inkSoft: '#cfeae2',
    accent: '#7fe6c2',
    accentDeep: '#aef2db',
    line: '140, 230, 205',
    // Tên khách ánh lên như dải cực quang: trắng ngọc → lục → lam nhạt
    metal: [[0, '#ffffff'], [0.36, '#bdf6e2'], [0.64, '#79d9d2'], [1, '#e8fbf5']],
    shine: '198, 250, 235',
    textGlow: 'rgba(110, 230, 195, .5)',
    // Nền đêm: nệm TỐI quanh chữ thường
    textHalo: 'rgba(2, 6, 16, .9)',
    paper: '#0d1730',
    paperStroke: 'rgba(140, 230, 205, .45)',
    // Khung ảnh viền đêm kẻ hai chỉ ngọc, như băng đóng quanh mép ảnh
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(140, 230, 205, .75)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(140, 230, 205, .3)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#0b152c',
    blankLine: '140, 230, 205',
    blankText: '242, 251, 248',
    blankLabel: '207, 234, 226',
    shadow: 'rgba(0, 0, 0, .8)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.65,
    mark: 'star',
    portrait: 'arch',
    vignette: '2, 5, 14',
    wash: '8, 16, 38',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['cuc-quang'];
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
    }
  });
})(window);
