/*
 * Mẫu slide ảnh cưới "Siêu anh hùng" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin (templates/sieu-anh-hung/effect.js). Nền xanh mực in chấm bi halftone, vệt tốc độ toả tròn, mảng nổ vàng răng cưa sau ảnh, viền khung truyện.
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
    g.fillStyle = '#0e1738';
    g.fillRect(0, 0, R.W, R.H);
    var ph = g.createLinearGradient(0, 0, 0, R.H);
    ph.addColorStop(0, 'rgba(245, 197, 24, .22)');
    ph.addColorStop(0.5, 'rgba(27, 42, 98, .1)');
    ph.addColorStop(1, 'rgba(6, 10, 34, .6)');
    g.fillStyle = ph;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('sieu-anh-hung', {
    ink: '#fffdf2',
    inkSoft: '#ffe066',
    accent: '#f5c518',
    accentDeep: '#ffd84d',
    line: '245, 197, 24',
    // Tên khách ánh kim theo tông của mẫu
    metal: [[0, '#fff7cf'], [0.35, '#f5c518'], [0.63, '#d8322e'], [1, '#ffe88a']],
    shine: '255, 246, 192',
    textGlow: 'rgba(245, 197, 24, .45)',
    textHalo: 'rgba(6, 9, 28, .95)',
    paper: '#16224e',
    paperStroke: 'rgba(245, 197, 24, .7)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      // viền mực dày kiểu khung truyện tranh
      ctx.save();
      ctx.strokeStyle = '#05081c';
      ctx.lineWidth = Math.max(2, u * 0.26);
      ctx.strokeRect(x + b * 0.34, y + b * 0.34, w - b * 0.68, h - b * 0.68);
      ctx.strokeStyle = 'rgba(245, 197, 24, .85)';
      ctx.lineWidth = Math.max(1, u * 0.08);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#15204a',
    blankLine: '245, 197, 24',
    blankText: '255, 253, 242',
    blankLabel: '255, 224, 102',
    shadow: 'rgba(0, 0, 0, .85)',
    shadowAlpha: 0.78,
    portraitShadowAlpha: 0.7,
    mark: 'star',
    portrait: 'arch',
    vignette: '4, 7, 22',
    wash: '14, 23, 56',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sieu-anh-hung'];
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
