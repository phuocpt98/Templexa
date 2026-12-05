/*
 * Mẫu slide ảnh cưới "Pháo hoa đêm hội" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình
 * thông tin (templates/phao-hoa/effect.js): trời đêm bên sông, pháo hoa bung từng đợt theo ba dáng
 * (chùm tròn · vòng nhẫn · liễu rủ) rồi rơi thành mưa kim tuyến; chân trời là dải phố sáng đèn.
 * Mỗi lần sang phần ảnh mới: một LOẠT pháo nổ dồn, cả màn sáng bừng.
 *
 * Giữa khung là ẢNH nên bật `quiet` (mưa kim tuyến né hẳn vùng giữa).
 * ⚠️ Nền TỐI: chữ kem ngả tím, textHalo là nệm TỐI.
 * ⚠️ Không khai frame(): pháo hoa, dải phố và mặt sông đã bám sẵn bốn mép trong effect.js.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp pháo đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    g.fillStyle = '#05081a';
    g.fillRect(0, 0, R.W, R.H);
    var warm = g.createLinearGradient(0, 0, 0, R.H);
    warm.addColorStop(0, 'rgba(255, 150, 180, .14)');
    warm.addColorStop(0.5, 'rgba(10, 16, 38, 0)');
    warm.addColorStop(1, 'rgba(20, 27, 56, .6)');
    g.fillStyle = warm;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('phao-hoa', {
    ink: '#f6f2ff',
    inkSoft: '#ddd6f2',
    accent: '#ffc896',
    accentDeep: '#ffe0c0',
    line: '255, 200, 150',
    // Tên khách ánh lên như dải cực quang: trắng ngọc → lục → lam nhạt
    metal: [[0, '#ffffff'], [0.33, '#ffd7c0'], [0.66, '#e9a7c4'], [1, '#f6eaff']],
    shine: '255, 226, 205',
    textGlow: 'rgba(255, 180, 160, .5)',
    // Nền đêm: nệm TỐI quanh chữ thường
    textHalo: 'rgba(3, 5, 14, .9)',
    paper: '#101634',
    paperStroke: 'rgba(255, 200, 150, .45)',
    // Khung ảnh viền đêm kẻ hai chỉ hồng kim, như pháo giấy
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 200, 150, .75)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.42, y + b * 0.42, w - b * 0.84, h - b * 0.84);
      ctx.strokeStyle = 'rgba(255, 200, 150, .3)';
      ctx.lineWidth = Math.max(1, u * 0.04);
      ctx.strokeRect(x + b * 0.72, y + b * 0.72, w - b * 1.44, h - b * 1.44);
      ctx.restore();
    },
    blank: '#0c1128',
    blankLine: '255, 200, 150',
    blankText: '246, 242, 255',
    blankLabel: '221, 214, 242',
    shadow: 'rgba(0, 0, 0, .8)',
    shadowAlpha: 0.7,
    portraitShadowAlpha: 0.65,
    mark: 'star',
    portrait: 'arch',
    vignette: '3, 5, 14',
    wash: '10, 16, 38',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['phao-hoa'];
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
