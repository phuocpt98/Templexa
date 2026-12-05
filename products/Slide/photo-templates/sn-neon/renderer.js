/*
 * Mẫu slide ảnh sinh nhật "Tiệc neon ánh sáng" — dùng lại hiệu ứng Canvas 2D của mẫu cùng tên ở màn hình thông tin
 * (templates/sn-neon/effect.js): sàn tiệc ban đêm với quả cầu disco xoay chậm hắt đốm sáng khắp màn, tia laser
 * quét qua lớp khói mỏng, khung ống neon bo quanh màn chập chờn, đèn sàn hắt ngược lên, thanh equalizer nảy
 * theo nhạc có bóng soi xuống sàn bóng, hoa giấy neon rơi.
 * Mỗi lần sang phần ảnh mới: một nhịp strobe loé trắng, laser quét nhanh một vòng và hoa giấy bung ra.
 *
 * Giữa khung là ẢNH nên bật `quiet` (hiệu ứng tự bớt chi tiết ở vùng giữa).
 * ⚠️ Nền TỐI: chữ trắng xanh phát sáng, textHalo là nệm tím than — ngược với mấy mẫu nền sáng.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  // Mở màn như màn hình thông tin: nền hiện dần 2 giây rồi mới tới nhịp strobe đầu tiên (SlideScenes.TIMING.introMs)
  var FIRST_DROP = 2;

  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, R.H);
    bg.addColorStop(0, '#07061a');
    bg.addColorStop(0.72, '#130b26');
    bg.addColorStop(1, '#09061a');
    g.fillStyle = bg;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  /** Đốm neon: lõi trắng, vành xanh, quầng rộng — dùng cho diềm khung ảnh và bốn góc khung */
  function neonDot(ctx, cx, cy, r, alpha) {
    var halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 5);
    halo.addColorStop(0, 'rgba(53, 232, 255, ' + (0.7 * alpha).toFixed(3) + ')');
    halo.addColorStop(0.45, 'rgba(53, 232, 255, ' + (0.22 * alpha).toFixed(3) + ')');
    halo.addColorStop(1, 'rgba(53, 232, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 5, 0, K.TAU);
    ctx.fill();
    ctx.fillStyle = '#35e8ff';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.5, 0, K.TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.9, 0, K.TAU);
    ctx.fill();
  }

  K.define('sn-neon', {
    ink: '#f2ecff',
    inkSoft: '#c9c0e8',
    accent: '#35e8ff',
    accentDeep: '#ff4fa3',
    line: '190, 170, 255',
    // Chữ tên tô trắng xanh phát sáng — nền đen nên các nấc SÁNG được phép nhiều
    metal: [[0, '#ffffff'], [0.4, '#9ef4ff'], [0.62, '#ffffff'], [1, '#62c8ff']],
    shine: '220, 250, 255',
    textGlow: 'rgba(53, 232, 255, .65)',
    // nền đen -> nệm sau chữ phải TỐI
    textHalo: 'rgba(6, 3, 20, .92)',
    /* Đốm sáng quả cầu disco rải khắp màn, kể cả ngay sau khối chữ -> thêm một nệm tím than cho chữ khỏi
       nằm trên bãi đốm nhấp nháy. */
    textScrim: 'rgba(6, 3, 20, .56)',
    paper: '#190f30',
    paperStroke: 'rgba(53, 232, 255, .5)',
    // Khung ảnh in viền tím than, trong lòng chạy một đường ống neon mảnh
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(53, 232, 255, .3)';
      ctx.lineWidth = Math.max(2, u * 0.34);
      ctx.strokeRect(x + b * 0.46, y + b * 0.46, w - b * 0.92, h - b * 0.92);
      ctx.strokeStyle = 'rgba(255, 255, 255, .8)';
      ctx.lineWidth = Math.max(1, u * 0.08);
      ctx.strokeRect(x + b * 0.46, y + b * 0.46, w - b * 0.92, h - b * 0.92);
      ctx.restore();
      // hai đốm neon hồng ở hai đầu mép trên
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255, 79, 163, .85)';
      [x + w * 0.3, x + w * 0.7].forEach(function (dx) {
        ctx.beginPath();
        ctx.arc(dx, y + b * 0.46, Math.max(1.6, u * 0.2), 0, K.TAU);
        ctx.fill();
      });
      ctx.restore();
    },
    blank: '#190f30',
    blankLine: '150, 130, 220',
    blankText: '232, 226, 255',
    blankLabel: '178, 168, 220',
    shadow: 'rgba(2, 0, 12, .78)',
    shadowAlpha: 0.6,
    portraitShadowAlpha: 0.6,
    mark: 'star',
    portrait: 'circle',         // ảnh nhân vật chính trong khung tròn như quả cầu disco
    vignette: '4, 2, 14',
    wash: '8, 4, 24',           // cảnh cảm ơn: phủ tím than cho chữ sáng nổi trên ảnh bìa mờ

    layout: function (R) {
      var canvas = K.makeCanvas(R.W, R.H);
      var tpl = root.SlideTemplates && root.SlideTemplates['sn-neon'];
      var effect = null;
      try {
        effect = tpl ? tpl.createEffect(canvas, {
          manual: true,
          width: R.W,
          height: R.H,
          density: (R.preview ? 0.55 : 1) * R.density,
          quiet: true            // giữa khung là ảnh -> hoa giấy và laser bớt chen vào vùng giữa
        }) : null;
      } catch (err) {
        effect = null;
      }
      R.club = { canvas: canvas, effect: effect, lastDrop: null, fallback: effect ? null : buildFallback(R) };
    },

    dispose: function (R) {
      if (R.club && R.club.effect) R.club.effect.destroy();
      R.club = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.club;
      if (!st.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      // Thả nhịp strobe đúng lúc cảnh hiện tại bắt đầu (quy về đồng hồ liên tục); tua / lặp lại thì thả lại cho khớp.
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
      // 4 góc: đốm neon chớp theo nhịp nhạc
      var pulse = 0.6 + 0.4 * Math.pow(1 - ((wall * 2.1) % 1), 2.2);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      [[m, m], [R.W - m, m], [m, R.H - m], [R.W - m, R.H - m]].forEach(function (p, i) {
        neonDot(ctx, p[0], p[1], u * 0.3, pulse * (0.8 + 0.2 * Math.sin(wall * 1.7 + i)));
      });
      ctx.restore();
    }
  });
})(window);
