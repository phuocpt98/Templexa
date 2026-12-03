/*
 * Mẫu slide ảnh cưới "Thác nước" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin (templates/thac-nuoc/effect.js). Hai vách đá rêu, thác trắng đổ giữa khung, chân thác sương mù và hồ xanh ngọc.
 *
 * Giữa khung là ẢNH của khách nên bật `quiet`: effect tự dịu lại để ảnh nổi lên.
 * ⚠️ Nền TỐI: chữ sáng, `textHalo` là nệm TỐI — chép nhầm từ họ kia là chữ mất hút.
 * ⚠️ Không khai frame(): nền đã bám sẵn bốn mép trong effect.js.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp đầu tiên
  var FIRST_DROP = 2;

  /** Nền thay thế khi vì lí do nào đó không dựng được effect (không để khách thấy khung đen trơn). */
  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    g.fillStyle = '#061a1e';
    g.fillRect(0, 0, R.W, R.H);
    var ph = g.createLinearGradient(0, 0, 0, R.H);
    ph.addColorStop(0, 'rgba(180, 234, 226, .2)');
    ph.addColorStop(0.5, 'rgba(10, 42, 46, 0)');
    ph.addColorStop(1, 'rgba(13, 58, 60, .55)');
    g.fillStyle = ph;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('thac-nuoc', {
    ink: '#f2fbfa',
    inkSoft: '#cfeae6',
    accent: '#8fded2',
    accentDeep: '#b7eee6',
    line: '180, 234, 226',
    // Tên khách ánh kim theo tông của mẫu
    metal: [[0, '#ffffff'], [0.36, '#cdf3ee'], [0.64, '#7fc9c2'], [1, '#eafbf8']],
    shine: '206, 246, 242',
    textGlow: 'rgba(150, 226, 215, .4)',
    textHalo: 'rgba(3, 18, 20, .9)',
    paper: '#0c2f33',
    paperStroke: 'rgba(180, 234, 226, .45)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(180, 234, 226, .75)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(180, 234, 226, .3)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#0b2b2f',
    blankLine: '180, 234, 226',
    blankText: '242, 251, 250',
    blankLabel: '207, 234, 230',
    shadow: 'rgba(0, 0, 0, .8)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.64,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '2, 14, 16',
    wash: '8, 36, 40',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['thac-nuoc'];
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
