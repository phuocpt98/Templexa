/*
 * Mẫu slide ảnh cưới "Đèn trời" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin
 * (templates/den-troi/effect.js): hàng trăm đèn lồng giấy vàng ấm bay LÊN trong màn đêm, chân trời là
 * dãy mái ngói có đèn lồng treo hiên, mặt sông hắt lại thành những vệt vàng rung rinh.
 * Mỗi lần sang phần ảnh mới: một đợt đèn mới được thả lên, cả màn ấm sáng thêm một nhịp.
 *
 * Giữa khung là ẢNH nên bật `quiet` (đèn né hẳn vùng giữa).
 * ⚠️ NGƯỢC CHIỀU với họ "sao rơi" là chủ ý — ở đây mọi thứ BAY LÊN. Đừng thêm thứ gì rơi xuống.
 * ⚠️ Nền TỐI: chữ kem, textHalo là nệm TỐI.
 * ⚠️ Không khai frame(): đèn, mái ngói và mặt sông đã bám sẵn bốn mép trong effect.js.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp pháo đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    g.fillStyle = '#070c1c';
    g.fillRect(0, 0, R.W, R.H);
    var warm = g.createLinearGradient(0, 0, 0, R.H);
    warm.addColorStop(0, 'rgba(255, 184, 77, .16)');
    warm.addColorStop(0.5, 'rgba(15, 18, 34, 0)');
    warm.addColorStop(1, 'rgba(27, 22, 38, .6)');
    g.fillStyle = warm;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('den-troi', {
    ink: '#fdf1dc',
    inkSoft: '#eed9b4',
    accent: '#ffb84d',
    accentDeep: '#ffd98a',
    line: '255, 196, 120',
    // Tên khách ánh lên như dải cực quang: trắng ngọc → lục → lam nhạt
    metal: [[0, '#fff3dc'], [0.34, '#ffd98a'], [0.66, '#f0a33f'], [1, '#ffe7bb']],
    shine: '255, 230, 190',
    textGlow: 'rgba(255, 184, 77, .5)',
    // Nền đêm: nệm TỐI quanh chữ thường
    textHalo: 'rgba(8, 6, 2, .9)',
    paper: '#1b1424',
    paperStroke: 'rgba(255, 196, 120, .45)',
    // Khung ảnh viền đêm kẻ hai chỉ vàng, như khung đèn lồng
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 196, 120, .75)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(255, 196, 120, .3)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#15101c',
    blankLine: '255, 196, 120',
    blankText: '253, 241, 220',
    blankLabel: '238, 217, 180',
    shadow: 'rgba(0, 0, 0, .8)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.65,
    mark: 'star',
    portrait: 'arch',
    vignette: '8, 6, 2',
    wash: '27, 22, 38',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['den-troi'];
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
