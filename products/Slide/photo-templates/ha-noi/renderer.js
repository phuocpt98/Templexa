/*
 * Mẫu slide ảnh "Hà Nội – Mùa thu Hồ Gươm" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin cưới
 * (templates/ha-noi/effect.js): trời thu vàng nắng, phố cổ lên đèn, Khuê Văn Các, cầu Thê Húc, Tháp Rùa in bóng
 * xuống mặt hồ lục thuỷ, xe đạp chở hoa đạp qua bờ, lá vàng rơi và hoa sữa bay. Mỗi lần sang phần ảnh mới, một cơn
 * gió thu cuốn lá thổi ngang màn và mặt hồ lan một vòng sóng.
 *
 * Hiệu ứng chạy chế độ manual theo đồng hồ liên tục `wall` (slide lặp lại vẫn liền mạch) rồi vẽ lên canvas của slide.
 * Giữa khung là ẢNH chứ không phải chữ nên bật `quiet` để lá lớp gần né vùng giữa, khỏi che ảnh.
 *
 * ⚠️ Đây là mẫu NỀN SÁNG: chữ phải là nâu mực đậm và textHalo phải là nệm SÁNG (trắng ngà), ngược hẳn với các mẫu
 *    nền đêm. Xem mục "Chữ ngày cưới phải ĐỌC ĐƯỢC" trong README.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới cơn gió đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  /** Nền tĩnh dự phòng nếu vì lý do gì đó không dựng được hiệu ứng */
  function buildFallback(R) {
    var W = R.W;
    var H = R.H;
    var wy = H * (R.portrait ? 0.62 : 0.58);
    var qy = H * 0.86;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var sky = g.createLinearGradient(0, 0, 0, wy);
    sky.addColorStop(0, '#9fc2cc');
    sky.addColorStop(0.45, '#e7dcbd');
    sky.addColorStop(1, '#f7cf98');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, wy);
    var wat = g.createLinearGradient(0, wy, 0, qy);
    wat.addColorStop(0, '#6f8a66');
    wat.addColorStop(1, '#2b3f33');
    g.fillStyle = wat;
    g.fillRect(0, wy, W, qy - wy);
    g.fillStyle = '#3a2f22';
    g.fillRect(0, qy, W, H - qy);
    return c;
  }

  K.define('ha-noi', {
    ink: '#3b2a18',
    inkSoft: '#6a4f2e',
    accent: '#bb3a21',
    accentDeep: '#8e2d19',
    line: '122, 86, 44',
    // Chữ tên tô vàng đồng: các nấc SÁNG phải ít thôi, nền ngà sáng mà dải vàng nhạt là chữ mất nét
    metal: [[0, '#6b3d0f'], [0.42, '#9c6a1e'], [0.6, '#cf9c3e'], [1, '#54300a']],
    shine: '255, 240, 200',
    textGlow: 'rgba(255, 206, 128, .6)',
    /* Nền SÁNG -> nệm sau chữ phải SÁNG. Để nệm tối như mẫu nền đêm là chữ nâu viền trắng, nhìn bẩn. */
    textHalo: 'rgba(255, 250, 236, .8)',
    /* Chữ rơi đúng vào dải phố cổ + mép nước, chỗ sáng tối lẫn lộn -> trải một nệm NẮNG sáng phía sau
       cho chữ nâu nổi lên. Nệm sáng chứ không phải nệm tối: đây là mẫu nền sáng. */
    textScrim: 'rgba(255, 247, 226, .5)',
    paper: '#fffaf0',
    paperStroke: 'rgba(122, 86, 44, .32)',
    // mái ngói nhỏ chạy trên mép ảnh in — nét Hà Nội ngay trên khung ảnh
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      var e = Math.max(1.5, u * 0.26);
      ctx.save();
      ctx.fillStyle = '#9c4a30';
      ctx.beginPath();
      ctx.moveTo(x - u * 0.5, y + b * 0.5);
      ctx.lineTo(x + b * 0.5, y + b * 0.5 - e);
      ctx.lineTo(x + w - b * 0.5, y + b * 0.5 - e);
      ctx.lineTo(x + w + u * 0.5, y + b * 0.5);
      ctx.lineTo(x + w - b * 0.2, y + b * 0.5 + e * 0.5);
      ctx.lineTo(x + b * 0.2, y + b * 0.5 + e * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(122, 86, 44, .5)';
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.strokeRect(x + b * 0.45, y + b * 0.45, w - b * 0.9, h - b * 0.9);
      ctx.restore();
    },
    blank: '#f2e4c8',
    blankLine: '150, 112, 62',
    blankText: '92, 64, 34',
    blankLabel: '126, 94, 56',
    shadow: 'rgba(92, 58, 22, .5)',
    shadowAlpha: 0.4,
    portraitShadowAlpha: 0.45,
    mark: 'diamond',
    portrait: 'arch',          // ảnh cô dâu chú rể trong khung vòm như cổng đền
    vignette: '58, 34, 12',
    wash: '255, 244, 220',     // cảnh cảm ơn: phủ kem sáng cho chữ nâu nổi trên ảnh bìa mờ

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['ha-noi'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true            // giữa khung là ảnh -> lá lớp gần né vùng giữa
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.autumn = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.autumn && R.autumn.effect) R.autumn.effect.destroy();
      R.autumn = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.autumn;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả cơn gió đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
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
      ctx.strokeStyle = 'rgba(122, 86, 44, .42)';
      ctx.lineWidth = Math.max(1, u * 0.07);
      ctx.strokeRect(m, m, R.W - m * 2, R.H - m * 2);
      ctx.globalAlpha = 0.5;
      ctx.strokeRect(m2, m2, R.W - m2 * 2, R.H - m2 * 2);
      // 4 góc: viên ngói đỏ son hình thoi, sáng lên theo nhịp nắng như ở màn hình thông tin
      ctx.globalAlpha = 1;
      var pulse = 0.76 + 0.24 * Math.sin(wall * 0.8);
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p) {
        var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], u * 1.1);
        g.addColorStop(0, 'rgba(255, 196, 132, ' + (0.8 * pulse).toFixed(3) + ')');
        g.addColorStop(0.45, 'rgba(216, 110, 60, ' + (0.3 * pulse).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(216, 110, 60, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p[0], p[1], u * 1.1, 0, K.TAU);
        ctx.fill();
        ctx.save();
        ctx.translate(p[0], p[1]);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#bb3a21';
        ctx.fillRect(-u * 0.26, -u * 0.26, u * 0.52, u * 0.52);
        ctx.restore();
      });
      ctx.restore();
    }
  });
})(window);
