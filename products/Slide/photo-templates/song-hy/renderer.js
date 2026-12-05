/*
 * Mẫu slide ảnh cưới "Song Hỷ vàng kim" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin (templates/song-hy/effect.js). Lụa đỏ son gấp nếp lớn, chữ Song Hỷ dát vàng chìm sau ảnh, bụi vàng bay lên.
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
    g.fillStyle = '#3c0508';
    g.fillRect(0, 0, R.W, R.H);
    var ph = g.createLinearGradient(0, 0, 0, R.H);
    ph.addColorStop(0, 'rgba(184, 36, 29, .35)');
    ph.addColorStop(0.5, 'rgba(142, 17, 20, .15)');
    ph.addColorStop(1, 'rgba(32, 2, 5, .6)');
    g.fillStyle = ph;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('song-hy', {
    ink: '#fff3dd',
    inkSoft: '#f0d9a8',
    accent: '#e3c070',
    accentDeep: '#f7e3a8',
    line: '230, 196, 118',
    // Tên khách ánh kim theo tông của mẫu
    metal: [[0, '#fff6dd'], [0.34, '#f0cf79'], [0.62, '#c69a37'], [1, '#ffeec4']],
    shine: '255, 240, 200',
    textGlow: 'rgba(240, 200, 120, .45)',
    textHalo: 'rgba(32, 2, 5, .9)',
    paper: '#4b0a0c',
    paperStroke: 'rgba(230, 196, 118, .5)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(230, 196, 118, .8)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(230, 196, 118, .34)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#55100f',
    blankLine: '230, 196, 118',
    blankText: '255, 243, 221',
    blankLabel: '240, 217, 168',
    shadow: 'rgba(0, 0, 0, .8)',
    shadowAlpha: 0.72,
    portraitShadowAlpha: 0.66,
    mark: 'diamond',
    portrait: 'arch',
    vignette: '28, 1, 4',
    wash: '60, 8, 10',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['song-hy'];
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
