/*
 * Mẫu slide ảnh "Thư tay ngày cưới" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin cưới
 * (templates/thu-tinh/effect.js): cả màn là một tờ thư tay đặt trên khăn lanh, phong bì hé nắp ở mép trên,
 * tem răng cưa và dấu bưu điện ở góc trên bên phải, nhành hoa khô ép ở góc dưới bên trái, bút máy và lọ mực
 * ở góc dưới bên phải, dấu si đỏ rượu ở giữa mép dưới. Nắng cửa sổ quét chậm qua trang giấy, bụi bay trong
 * vệt nắng, một nét hoa văn mực tự vẽ ra rồi nhạt đi.
 * Mỗi lần sang phần ảnh mới: dấu si loé mạnh toả bụi vàng, nét mực vẽ lại từ đầu và cánh hoa khô cuốn đi.
 *
 * Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall` (slide lặp lại vẫn liền mạch) rồi vẽ lên canvas của slide.
 * Giữa khung là ẢNH chứ không phải chữ nên bật `quiet` để cánh hoa khô né vùng giữa.
 *
 * ⚠️ Nền SÁNG: chữ mực sepia, textHalo là nệm GIẤY NGÀ và textScrim là nệm nắng — ngược hẳn mẫu nền đêm.
 *    Xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC" trong README.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp dấu si đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  /** Nền tĩnh dự phòng nếu vì lý do gì đó không dựng được hiệu ứng */
  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.fillStyle = '#cdc2ae';
    g.fillRect(0, 0, W, H);
    var m = W * 0.045;
    var pg = g.createLinearGradient(m, m, W - m, H - m);
    pg.addColorStop(0, '#fbf3e2');
    pg.addColorStop(1, '#efe3cb');
    g.fillStyle = pg;
    g.fillRect(m, m, W - m * 2, H - m * 2);
    return c;
  }

  // Dấu si nhỏ: giọt sáp đỏ rượu có vành in chìm — dùng cho mép khung ảnh và bốn góc khung
  function waxDot(ctx, cx, cy, r) {
    ctx.save();
    ctx.beginPath();
    var n = 14;
    for (var i = 0; i <= n; i++) {
      var a = (i / n) * K.TAU;
      var rr = r * (0.9 + Math.sin(a * 3 + i) * 0.1);
      var px = cx + Math.cos(a) * rr;
      var py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    var wg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 0, cx, cy, r * 1.2);
    wg.addColorStop(0, '#b94a54');
    wg.addColorStop(0.55, '#8e2f3c');
    wg.addColorStop(1, '#5f1d27');
    ctx.fillStyle = wg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(52, 14, 22, .45)';
    ctx.lineWidth = Math.max(1, r * 0.16);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.66, 0, K.TAU);
    ctx.stroke();
    ctx.restore();
  }

  K.define('thu-tinh', {
    ink: '#4a3524',
    inkSoft: '#6f5540',
    accent: '#8e2f3c',
    accentDeep: '#5f1d27',
    line: '122, 96, 66',
    // Chữ tên tô mực sepia: nền giấy ngà sáng nên các nấc SÁNG phải ít, không thì chữ mất nét
    metal: [[0, '#3a2718'], [0.42, '#6b4f33'], [0.6, '#a08258'], [1, '#2e1e12']],
    shine: '255, 240, 212',
    textGlow: 'rgba(255, 214, 150, .5)',
    /* Nền SÁNG -> nệm sau chữ phải SÁNG. Nệm tối như mẫu nền đêm sẽ thành viền bẩn quanh chữ mực. */
    textHalo: 'rgba(255, 250, 236, .85)',
    /* Chữ nằm giữa trang giấy có DÒNG KẺ chạy qua -> trải thêm một nệm giấy cho mấy dòng kẻ chìm hẳn đi. */
    textScrim: 'rgba(253, 245, 226, .58)',
    paper: '#fdf8ec',
    paperStroke: 'rgba(122, 96, 66, .3)',
    // Ảnh in như được NIÊM lên tờ thư: một dấu si nhỏ ở giữa mép trên + nét kẻ mực dưới chân ảnh
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.strokeStyle = 'rgba(122, 96, 66, .4)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.3, y + h - b * 0.3);
      ctx.lineTo(x + w * 0.7, y + h - b * 0.3);
      ctx.stroke();
      ctx.restore();
      waxDot(ctx, x + w * 0.5, y + b * 0.42, Math.max(2.4, u * 0.44));
    },
    blank: '#efe6d2',
    blankLine: '150, 126, 90',
    blankText: '74, 53, 36',
    blankLabel: '116, 94, 66',
    shadow: 'rgba(86, 64, 36, .5)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.44,
    mark: 'heart',              // hình in chìm trên dấu si là trái tim
    portrait: 'oval',           // ảnh cô dâu chú rể trong khung bầu dục như ảnh cũ kẹp trong thư
    vignette: '96, 76, 48',
    wash: '253, 245, 226',      // cảnh cảm ơn: phủ giấy ngà cho chữ mực nổi trên ảnh bìa mờ

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['thu-tinh'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true            // giữa khung là ảnh -> cánh hoa khô né vùng giữa
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.letter = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.letter && R.letter.effect) R.letter.effect.destroy();
      R.letter = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.letter;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả nhịp dấu si đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
      // Cảnh bắt đầu lúc nền còn hiện dần (mở màn) thì hoãn tới FIRST_DROP.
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
    },

    frame: function (ctx, R, wall) {
      var u = R.u;
      var m = u * 1.7;
      var m2 = m + u * 0.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(122, 96, 66, .34)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.45;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: giọt sáp nhỏ, loé theo nhịp nắng cửa sổ
      ctx.globalAlpha = 1;
      var pulse = 0.78 + 0.22 * Math.sin(wall * 0.7);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], u * 1.05);
        g.addColorStop(0, 'rgba(255, 226, 190, ' + (0.7 * pulse).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(176, 82, 92, ' + (0.26 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(176, 82, 92, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 1.05, 0, K.TAU);
        ctx.fill();
        waxDot(ctx, p[0], p[1], u * 0.42);
      });
      ctx.restore();
    }
  });
})(window);
