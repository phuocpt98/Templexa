/*
 * Mẫu slide ảnh sinh nhật "Đen & Vàng kim sang trọng" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình
 * thông tin (templates/sn-den-vang/effect.js): nền đen, khung viền vàng có vệt sáng kim loại chạy quanh, hai chùm
 * bóng bay vàng - đen đung đưa, ruy băng kim tuyến thả từ trên, hàng nến lung linh, bụi vàng bay lên.
 * Mỗi lần sang phần ảnh mới: pháo giấy vàng bung ra giữa màn, bóng bay dập dềnh và cả khung loé sáng.
 *
 * Giữa khung là ẢNH nên bật `quiet` (hiệu ứng tự bớt chi tiết ở vùng giữa).
 * ⚠️ Nền TỐI: chữ vàng ánh kim, textHalo là bóng tối — ngược với hai mẫu tỉnh thành (nền sáng).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp pháo đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    g.fillStyle = '#0b0a09';
    g.fillRect(0, 0, R.W, R.H);
    var warm = g.createRadialGradient(R.W / 2, R.H * 1.02, 0, R.W / 2, R.H * 1.02, Math.max(R.W, R.H) * 0.75);
    warm.addColorStop(0, 'rgba(146, 108, 36, .45)');
    warm.addColorStop(1, 'rgba(60, 44, 14, 0)');
    g.fillStyle = warm;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('sn-den-vang', {
    ink: '#f6e8c4',
    inkSoft: '#d2bd8e',
    accent: '#e8c86a',
    accentDeep: '#f3dca4',
    line: '226, 194, 112',
    metal: [[0, '#fdf3d2'], [0.38, '#e8c86a'], [0.62, '#b98f2c'], [1, '#f6e3a1']],
    shine: '255, 246, 214',
    textGlow: 'rgba(232, 196, 90, .55)',
    // Nền đen: nệm TỐI quanh chữ thường, đúng kiểu mẫu nền đêm
    textHalo: 'rgba(8, 7, 4, .9)',
    paper: '#1a1712',
    paperStroke: 'rgba(226, 194, 112, .45)',
    // Khung ảnh in viền đen có chỉ vàng, như khung ảnh mạ vàng
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(226, 194, 112, .75)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(226, 194, 112, .3)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#15120d',
    blankLine: '226, 194, 112',
    blankText: '246, 232, 196',
    blankLabel: '210, 189, 142',
    shadow: 'rgba(0, 0, 0, .8)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.65,
    mark: 'diamond',
    portrait: 'circle',
    vignette: '4, 3, 2',
    wash: '10, 8, 5',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sn-den-vang'];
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
    // Không khai frame(): khung viền vàng + hoa văn bốn góc đã nằm sẵn trong effect.js, vẽ thêm là đè hai lớp
  });
})(window);
