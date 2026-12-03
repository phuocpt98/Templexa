/*
 * Mẫu slide ảnh cưới "Dải Ngân Hà" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin (templates/dai-ngan-ha/effect.js). Trời đêm sâu thẳm, dải ngân hà trắng xanh vắt chéo, sao trôi chậm theo chiều sâu.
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
    g.fillStyle = '#04050d';
    g.fillRect(0, 0, R.W, R.H);
    var ph = g.createLinearGradient(0, 0, 0, R.H);
    ph.addColorStop(0, 'rgba(196, 212, 255, .18)');
    ph.addColorStop(0.5, 'rgba(7, 10, 27, 0)');
    ph.addColorStop(1, 'rgba(14, 20, 48, .5)');
    g.fillStyle = ph;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('dai-ngan-ha', {
    ink: '#f4f7ff',
    inkSoft: '#d6def2',
    accent: '#a8c2ff',
    accentDeep: '#cfe0ff',
    line: '196, 212, 255',
    // Tên khách ánh kim theo tông của mẫu
    metal: [[0, '#ffffff'], [0.34, '#e2ecff'], [0.66, '#93a9d8'], [1, '#f2f6ff']],
    shine: '214, 230, 255',
    textGlow: 'rgba(176, 206, 255, .42)',
    textHalo: 'rgba(3, 5, 14, .92)',
    paper: '#0a1026',
    paperStroke: 'rgba(196, 212, 255, .42)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(196, 212, 255, .7)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(196, 212, 255, .28)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#080d20',
    blankLine: '196, 212, 255',
    blankText: '244, 247, 255',
    blankLabel: '214, 222, 242',
    shadow: 'rgba(0, 0, 0, .82)',
    shadowAlpha: 0.72,
    portraitShadowAlpha: 0.66,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '2, 3, 9',
    wash: '7, 10, 27',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['dai-ngan-ha'];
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
