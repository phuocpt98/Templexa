/*
 * Mẫu slide ảnh cưới "Màu quân phục" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông
 * tin (templates/bo-doi/effect.js). Vải bạt quân phục loang nguỵ trang, ngôi sao vàng chìm sau ảnh, hai đường chỉ khâu chạy ngang.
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
    g.fillStyle = '#2e3b26';
    g.fillRect(0, 0, R.W, R.H);
    var ph = g.createLinearGradient(0, 0, 0, R.H);
    ph.addColorStop(0, 'rgba(84, 92, 58, .3)');
    ph.addColorStop(0.5, 'rgba(62, 76, 44, .1)');
    ph.addColorStop(1, 'rgba(12, 20, 10, .55)');
    g.fillStyle = ph;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('bo-doi', {
    ink: '#f7f2e4',
    inkSoft: '#ded4b6',
    accent: '#e4c468',
    accentDeep: '#f5cf52',
    line: '234, 198, 94',
    // Tên khách ánh kim theo tông của mẫu
    metal: [[0, '#fdf4d8'], [0.35, '#efcb6a'], [0.63, '#b5892a'], [1, '#f8e7b4']],
    shine: '250, 236, 184',
    textGlow: 'rgba(236, 200, 100, .34)',
    textHalo: 'rgba(10, 17, 9, .9)',
    paper: '#39462c',
    paperStroke: 'rgba(234, 198, 94, .5)',
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(234, 198, 94, .72)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(214, 200, 150, .3)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#333f28',
    blankLine: '234, 198, 94',
    blankText: '247, 242, 228',
    blankLabel: '222, 212, 182',
    shadow: 'rgba(0, 0, 0, .78)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.64,
    mark: 'star',
    portrait: 'arch',
    vignette: '8, 14, 7',
    wash: '30, 40, 24',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['bo-doi'];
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
