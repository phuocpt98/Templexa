/*
 * Mẫu slide ảnh cưới "Rừng xanh nhiệt đới" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin (templates/sn-rung-xanh/effect.js). Tán lá nhiệt đới ôm bốn mép, nắng xuyên tán, đom đóm và bướm bay ngang.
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
    g.fillStyle = '#071a10';
    g.fillRect(0, 0, R.W, R.H);
    var ph = g.createLinearGradient(0, 0, 0, R.H);
    ph.addColorStop(0, 'rgba(43, 92, 56, .4)');
    ph.addColorStop(0.5, 'rgba(23, 57, 31, .12)');
    ph.addColorStop(1, 'rgba(7, 26, 16, .6)');
    g.fillStyle = ph;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('sn-rung-xanh', {
    ink: '#f3fbe9',
    inkSoft: '#cfe8bd',
    accent: '#9ace80',
    accentDeep: '#f2b544',
    line: '154, 206, 128',
    // Tên khách ánh kim theo tông của mẫu
    metal: [[0, '#ffffff'], [0.35, '#dff5c4'], [0.63, '#9ac97a'], [1, '#f2ffe4']],
    shine: '226, 248, 200',
    textGlow: 'rgba(250, 214, 130, .4)',
    textHalo: 'rgba(5, 18, 12, .9)',
    paper: '#102c1b',
    paperStroke: 'rgba(154, 206, 128, .5)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(176, 222, 146, .78)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(242, 181, 68, .4)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#113021',
    blankLine: '154, 206, 128',
    blankText: '243, 251, 233',
    blankLabel: '207, 232, 189',
    shadow: 'rgba(0, 0, 0, .8)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.64,
    mark: 'dot',
    portrait: 'arch',
    vignette: '3, 14, 8',
    wash: '12, 38, 22',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sn-rung-xanh'];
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
