/*
 * Mẫu slide ảnh cưới "Sân bóng" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin (templates/sn-san-bong/effect.js). Cỏ sân vận động có vệt cắt, vạch vôi trắng, khán đài lấp loáng flash, bốn giàn đèn pha.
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
    g.fillStyle = '#0d3d1b';
    g.fillRect(0, 0, R.W, R.H);
    var ph = g.createLinearGradient(0, 0, 0, R.H);
    ph.addColorStop(0, 'rgba(29, 107, 50, .35)');
    ph.addColorStop(0.5, 'rgba(23, 96, 43, .1)');
    ph.addColorStop(1, 'rgba(4, 18, 10, .6)');
    g.fillStyle = ph;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('sn-san-bong', {
    ink: '#f4faf2',
    inkSoft: '#cfe4cc',
    accent: '#d2eece',
    accentDeep: '#f7d547',
    line: '210, 238, 206',
    // Tên khách ánh kim theo tông của mẫu
    metal: [[0, '#ffffff'], [0.35, '#f7e9a8'], [0.63, '#d2a92a'], [1, '#fff8dc']],
    shine: '255, 246, 206',
    textGlow: 'rgba(255, 232, 150, .4)',
    textHalo: 'rgba(4, 16, 9, .92)',
    paper: '#114a26',
    paperStroke: 'rgba(210, 238, 206, .5)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(238, 248, 236, .8)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(247, 213, 71, .45)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#124a26',
    blankLine: '210, 238, 206',
    blankText: '244, 250, 242',
    blankLabel: '207, 228, 204',
    shadow: 'rgba(0, 0, 0, .82)',
    shadowAlpha: 0.74,
    portraitShadowAlpha: 0.66,
    mark: 'star',
    portrait: 'arch',
    vignette: '2, 12, 7',
    wash: '10, 46, 22',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sn-san-bong'];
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
