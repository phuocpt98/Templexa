/*
 * Mẫu slide ảnh sinh nhật "Bàn phấn son" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình
 * thông tin (templates/sn-phan-son/effect.js): nền hồng đào, GƯƠNG hình vòm viền BÓNG ĐÈN giữa khung,
 * hàng son - cọ - phấn - nước hoa trên mặt bàn, kim tuyến bay lên.
 * Mỗi lần sang phần ảnh mới: vòng bóng đèn loé chạy một vòng, kim tuyến bung, nước hoa xịt làn sương.
 *
 * Giữa khung là ẢNH nên bật `quiet` — effect.js khi đó LÀM NHẠT lòng gương, không thì ảnh của khách
 * bị hắt hồng.
 * ⚠️ Nền SÁNG: chữ nâu hồng, textHalo là nệm KEM — ngược hẳn mẫu "Hội mê bia" cùng đợt (nền gỗ tối).
 * ⚠️ Không khai frame(): viền gương và mặt bàn đã nằm sẵn trong effect.js.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    var troi = g.createLinearGradient(0, 0, 0, R.H);
    troi.addColorStop(0, '#f6d3cb');
    troi.addColorStop(0.55, '#fdeee8');
    troi.addColorStop(1, '#f3d5cc');
    g.fillStyle = troi;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  K.define('sn-phan-son', {
    ink: '#7a3f4e',
    inkSoft: '#9c5f6c',
    accent: '#c8445e',
    accentDeep: '#a32f48',
    line: '196, 136, 112',
    // Tên khách tô màu SON — nền sáng nên mọi nấc phải TỐI
    metal: [[0, '#e79aa8'], [0.34, '#c8445e'], [0.7, '#a32f48'], [1, '#c8445e']],
    shine: '224, 169, 138',
    // Lòng gương SÁNG → nệm sau chữ phải SÁNG, đặt nệm tối là ra viền bẩn quanh từng chữ
    textHalo: 'rgba(255, 252, 246, .68)',
    paper: '#fffaf6',
    paperStroke: 'rgba(196, 136, 112, .5)',
    printRadius: 2.2,
    // Khung ảnh: viền kem dày kẻ chỉ mạ kim, như khung gương nhỏ trên bàn phấn
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(224, 169, 138, .75)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(x + b * 0.46, y + b * 0.46, w - b * 0.92, h - b * 0.92);
      ctx.restore();
    },
    blank: '#f6dcd8',
    blankLine: '196, 136, 112',
    blankText: '122, 63, 78',
    blankLabel: '156, 95, 108',
    shadow: 'rgba(160, 100, 110, .33)',
    shadowAlpha: 0.38,
    portraitShadowAlpha: 0.34,
    mark: 'heart',
    portrait: 'circle',
    vignette: '214, 150, 142',
    wash: '253, 238, 232',

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sn-phan-son'];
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
