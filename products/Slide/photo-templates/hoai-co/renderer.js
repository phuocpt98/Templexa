/*
 * Mẫu slide ảnh cưới "Hoài cổ" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin (templates/hoai-co/effect.js). Giấy ảnh ố vàng có vết hoen và hạt phim, bốn góc hoa văn ren, cả khung rung nhẹ như máy chiếu.
 *
 * Giữa khung là ẢNH của khách nên bật `quiet`: effect tự dịu lại để ảnh nổi lên.
 * ⚠️ Nền SÁNG: chữ tối, `textHalo` là nệm SÁNG — chép nhầm từ họ kia là chữ mất hút.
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
    g.fillStyle = '#f2e5cc';
    g.fillRect(0, 0, R.W, R.H);
    var ph = g.createLinearGradient(0, 0, 0, R.H);
    ph.addColorStop(0, 'rgba(255, 250, 232, .5)');
    ph.addColorStop(0.5, 'rgba(242, 229, 204, 0)');
    ph.addColorStop(1, 'rgba(120, 84, 44, .3)');
    g.fillStyle = ph;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('hoai-co', {
    ink: '#3b2a19',
    inkSoft: '#6b5436',
    accent: '#9b7238',
    accentDeep: '#7d5a28',
    line: '138, 106, 62',
    // Tên khách ánh kim theo tông của mẫu
    metal: [[0, '#8a6a3e'], [0.35, '#c29a56'], [0.63, '#7a5724'], [1, '#a9834a']],
    shine: '255, 248, 226',
    textGlow: 'rgba(255, 250, 236, .55)',
    textHalo: 'rgba(252, 243, 224, .95)',
    paper: '#fbf3df',
    paperStroke: 'rgba(138, 106, 62, .45)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(120, 88, 44, .55)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(120, 88, 44, .22)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#e4d4b4',
    blankLine: '120, 88, 44',
    blankText: '59, 42, 25',
    blankLabel: '107, 84, 54',
    shadow: 'rgba(96, 62, 30, .5)',
    shadowAlpha: 0.5,
    portraitShadowAlpha: 0.45,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '84, 54, 24',
    wash: '226, 210, 182',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['hoai-co'];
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
