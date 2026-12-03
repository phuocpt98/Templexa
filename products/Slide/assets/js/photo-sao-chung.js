/*
 * photo-sao-chung.js — phần dùng chung cho bốn mẫu slide ảnh vũ trụ (user 2026-11-02: "4 mẫu slide ảnh cưới chủ đề ngân hà,
 * vũ trụ"): tau-ngan-ha, sieu-tan-tinh, thien-ha-ngoc, du-hanh-sao. Mỗi mẫu là bản slide ảnh của màn thông tin cùng tên.
 *
 * Kit lo: dựng nền bằng chính effect của màn thông tin, khung ảnh phát quang, quầng, sao viền, tên đôi, và CHUYỂN CẢNH CHUNG
 * với màn thông tin. Mốc của cảnh sau được thả SỚM 72% dropDuration (đúng chỗ màn thông tin gắn chữ cảnh mới), nên cú chuyển cảnh
 * của effect rơi vào lúc ảnh cũ vừa tan, ảnh mới vừa hiện. Ảnh tan ở 0,8 giây cuối, hiện sau `VAO` giây đầu cảnh.
 *
 * ⚠️ Cảnh phần ảnh KHÔNG CÓ `s.index` — hạt giống lấy từ `slot.index` (bẫy photo-kit số 1: kenBurns NaN = ô trắng).
 * ⚠️ Mọi chuyển động tính thẳng từ thời gian (lt / wall), không Math.random() — video phải giống màn chiếu.
 * ⚠️ Ảnh không bao giờ bị bóp méo: hình khung chỉ CẮT ảnh (clip), ảnh vẽ phủ kín hộp bao bằng drawCover.
 *
 * Từ 2026-11-03 kit dùng cho cả 10 mẫu slide ảnh đợt "hiệu ứng đẹp" (anh đào, phố Hội, thuỷ mặc, hạc giấy…), không chỉ vũ
 * trụ. Mẫu NỀN SÁNG khai `sang: true`: phát quang kiểu cộng sáng ('lighter') trên nền gần trắng là tàng hình, nên viền thành
 * nét đặc + bóng đổ mềm, quầng thành bóng mờ, hạt/sao vẽ thường. `mau` khi ấy là [nét viền, bóng, nét mảnh trong].
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = Math.PI * 2;
  var smooth = K.smooth;
  var FIRST_DROP = 2;
  var VAO = 0.35;

  /** Độ hiện của ảnh: vào sau `tre` giây, tan ở 0,8 giây cuối cảnh. */
  function hien(lt, dur, tre) {
    return smooth((lt - VAO - (tre || 0)) / 0.6) * smooth((dur - lt - 0.05) / 0.75);
  }

  /* CỠ TỪNG TẤM ẢNH (photoEl, 2026-11-09): phóng quanh tâm hộp ảnh. Mẫu gọi anh() rồi vien() riêng với CÙNG hình
     `veHinh` → nhớ hệ số theo hình để viền phóng theo ảnh. Khung mẫu tự vẽ thêm ngoài vien() thì không theo. */
  var CO_HINH = typeof WeakMap === 'function' ? new WeakMap() : null;
  function coAnh(R, slot) { return K.slotScale ? K.slotScale(R, slot) : 1; }
  function phong(ctx, k, cx, cy) {
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.translate(-cx, -cy);
  }

  /** Vẽ ảnh của `slot` vào hình `veHinh`, phủ kín hộp (x, y, w, h). */
  function anh(ctx, R, slot, veHinh, x, y, w, h, lt, dur, alpha, manh) {
    if (alpha <= 0.01) return;
    var k = coAnh(R, slot);
    if (CO_HINH && veHinh) {
      if (k !== 1) CO_HINH.set(veHinh, [k, x + w / 2, y + h / 2]);
      else CO_HINH['delete'](veHinh);
    }
    if (k !== 1) {
      ctx.save();
      phong(ctx, k, x + w / 2, y + h / 2);
      anh0(ctx, R, slot, veHinh, x, y, w, h, lt, dur, alpha, manh);
      ctx.restore();
      return;
    }
    anh0(ctx, R, slot, veHinh, x, y, w, h, lt, dur, alpha, manh);
  }

  function anh0(ctx, R, slot, veHinh, x, y, w, h, lt, dur, alpha, manh) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    veHinh(ctx);
    ctx.clip();
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, x, y, w, h, K.kenBurns(slot.index, lt, dur, manh || 0.06));
    else K.drawBlank(ctx, R, x, y, w, h, slot);
    ctx.restore();
  }

  /** Viền phát quang ba lượt chồng nhau: mép nhoè mà không cần shadowBlur đắt tiền. */
  function vien(ctx, R, veHinh, alpha, day) {
    if (alpha <= 0.01) return;
    var co = CO_HINH && veHinh ? CO_HINH.get(veHinh) : null;
    if (co) {
      ctx.save();
      phong(ctx, co[0], co[1], co[2]);
      vien0(ctx, R, veHinh, alpha, day);
      ctx.restore();
      return;
    }
    vien0(ctx, R, veHinh, alpha, day);
  }

  function vien0(ctx, R, veHinh, alpha, day) {
    var u = R.u * (day || 1);
    var M = R.mau;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = R.sang ? 'source-over' : 'lighter';
    var lop = R.sang
      // nền sáng: bóng mềm rộng → nét màu đặc → chỉ mảnh sáng bên trong
      ? [[u * 1.6, 0.07, M[1]], [u * 0.8, 0.12, M[1]], [Math.max(1.5, u * 0.3), 0.95, M[0]], [Math.max(1, u * 0.08), 0.85, M[2]]]
      : [[u * 1.1, 0.1, M[1]], [u * 0.5, 0.22, M[0]], [Math.max(1, u * 0.13), 0.9, M[2]]];
    lop.forEach(function (l) {
      ctx.beginPath();
      veHinh(ctx);
      ctx.lineWidth = l[0];
      ctx.strokeStyle = 'rgba(' + l[2] + ', ' + (l[1] * alpha).toFixed(3) + ')';
      ctx.stroke();
    });
    ctx.restore();
  }

  /** Ảnh + viền + quầng trong một lần gọi. */
  function khung(ctx, R, slot, veHinh, x, y, w, h, lt, dur, alpha, day) {
    if (alpha <= 0.01) return;
    var k = coAnh(R, slot);
    ctx.save();
    if (k !== 1) phong(ctx, k, x + w / 2, y + h / 2);
    quang(ctx, R, x + w / 2, y + h / 2, Math.max(w, h) * 1.15, alpha * 0.7);
    anh0(ctx, R, slot, veHinh, x, y, w, h, lt, dur, alpha);
    vien0(ctx, R, veHinh, alpha, day);
    ctx.restore();
  }

  function quang(ctx, R, cx, cy, d, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = R.sang ? 'source-over' : 'lighter';
    ctx.globalAlpha = alpha * (R.sang ? 0.35 : 0.5);
    ctx.drawImage(R.halo, cx - d * 0.75, cy - d * 0.75, d * 1.5, d * 1.5);
    ctx.restore();
  }

  /** Một hạt sáng (sao tròn) hoặc sao bốn cánh ở (x, y), bán kính r. */
  function hat(ctx, R, x, y, r, alpha, tia) {
    if (alpha <= 0.01) return;
    ctx.globalAlpha = Math.min(1, alpha);
    if (tia) ctx.drawImage(R.flare, x - r * 2, y - r * 2, r * 4, r * 4);
    else ctx.drawImage(R.hat, x - r, y - r, r * 2, r * 2);
  }

  /** Mấy ngôi sao lấp lánh rải trên một vòng bầu dục quanh ảnh. */
  function saoVien(ctx, R, cx, cy, rx, ry, lt, seed, alpha, so) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = R.sang ? 'source-over' : 'lighter';
    for (var i = 0; i < so; i++) {
      var g = K.hash(seed + i * 3.7) * TAU + lt * 0.12;
      var nh = Math.pow(0.5 + 0.5 * Math.sin(lt * (1.4 + K.hash(seed + i) * 1.6) + i * 2.1), 3);
      hat(ctx, R, cx + Math.cos(g) * rx, cy + Math.sin(g) * ry, R.u * (0.35 + 0.8 * nh), alpha * (0.25 + 0.75 * nh), true);
    }
    ctx.restore();
  }

  /** Tên cô dâu chú rể ở (x, y), hiện sau `tre` giây. */
  function ten(ctx, R, x, y, lt, dur, tre, co) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var en = K.enter(lt, tre, 1.1) * K.leave(lt, dur, 0.8);
    var cap = R.text({ text: names, font: R.fonts.name, size: R.u * (co || (R.portrait ? 4.4 : 3.8)), gradient: true, maxWidth: R.W * 0.82 });
    K.put(ctx, cap, x, y, en, (1 - en) * R.u);
  }

  function tron(cx, cy, r) {
    return function (g) { g.arc(cx, cy, Math.max(0.5, r), 0, TAU); };
  }

  /** Đa giác theo danh sách điểm [x, y, x, y, ...]. */
  function daGiac(p) {
    return function (g) {
      g.moveTo(p[0], p[1]);
      for (var i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.closePath();
    };
  }

  /** Vành khuyên: bán kính r0..r1, góc a0..a1. */
  function quat(cx, cy, r0, r1, a0, a1) {
    return function (g) {
      g.arc(cx, cy, r1, a0, a1);
      g.arc(cx, cy, Math.max(0.5, r0), a1, a0, true);
      g.closePath();
    };
  }

  /**
   * Khai một mẫu. cfg:
   *   effect   mã màn thông tin dùng làm nền       ·   mau  [viền giữa, viền ngoài, viền trong] (rgb)
 *   sang     true = mẫu nền sáng (viền đặc + bóng đổ, xem đầu tệp)
   *   nen      [3 màu gradient] khi không dựng được effect
   *   theme    các khoá màu của K.define (ink, metal, ...)   ·   layouts   ·   trangTri(ctx, R, s, lt, dur) cho cảnh chữ (tuỳ chọn)
   */
  function dinh(id, cfg) {
    var theme = Object.assign({}, cfg.theme, {
      layouts: cfg.layouts,

      setup: function (R) {
        var M = cfg.mau;
        R.mau = M;
        R.sang = !!cfg.sang;
        R.halo = R.sang
          // nền sáng: bóng đổ mềm màu `bóng`, không có lõi sáng
          ? K.radialSprite(256, [[0, 'rgba(' + M[1] + ', .32)'], [0.45, 'rgba(' + M[1] + ', .14)'], [1, 'rgba(' + M[1] + ', 0)']])
          : K.radialSprite(256, [[0, 'rgba(' + M[0] + ', .6)'], [0.22, 'rgba(' + M[1] + ', .3)'],
            [0.55, 'rgba(' + M[1] + ', .08)'], [1, 'rgba(' + M[1] + ', 0)']]);
        R.hat = K.radialSprite(32, [[0, 'rgba(255, 255, 255, 1)'], [0.2, 'rgba(' + M[2] + ', .92)'], [0.5, 'rgba(' + M[0] + ', .26)'], [1, 'rgba(' + M[0] + ', 0)']]);
        var c = K.makeCanvas(64, 64);
        var g = c.getContext('2d');
        var rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
        rg.addColorStop(0, 'rgba(255, 255, 255, 1)');
        rg.addColorStop(0.12, 'rgba(' + M[2] + ', .7)');
        rg.addColorStop(0.4, 'rgba(' + M[0] + ', .12)');
        rg.addColorStop(1, 'rgba(' + M[0] + ', 0)');
        g.fillStyle = rg;
        g.fillRect(0, 0, 64, 64);
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = 'rgba(' + M[2] + ', .85)';
        g.beginPath();
        g.moveTo(32, 2); g.quadraticCurveTo(34, 30, 62, 32); g.quadraticCurveTo(34, 34, 32, 62);
        g.quadraticCurveTo(30, 34, 2, 32); g.quadraticCurveTo(30, 30, 32, 2);
        g.fill();
        R.flare = c;
        if (cfg.setup) cfg.setup(R);
      },

      layout: function (R) {
        var canvas = K.makeCanvas(R.W, R.H);
        var tpl = root.SlideTemplates && root.SlideTemplates[cfg.effect];
        var effect = null;
        try {
          effect = tpl ? tpl.createEffect(canvas, { manual: true, width: R.W, height: R.H, density: (R.preview ? 0.55 : 1) * R.density, quiet: true }) : null;
        } catch (err) {
          effect = null;
        }
        var fb = null;
        if (!effect) {
          fb = K.makeCanvas(R.W, R.H);
          var g = fb.getContext('2d');
          var bg = g.createLinearGradient(0, 0, 0, R.H);
          bg.addColorStop(0, cfg.nen[0]);
          bg.addColorStop(0.5, cfg.nen[1]);
          bg.addColorStop(1, cfg.nen[2]);
          g.fillStyle = bg;
          g.fillRect(0, 0, R.W, R.H);
        }
        R.party = { canvas: canvas, effect: effect, lastDrop: null, fallback: fb, truoc: effect ? effect.dropDuration / 1000 * 0.72 : 0 };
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
        if (tl && tl.scenes.length && !(R.data && R.data.noTrans)) {
          var sc = tl.scenes;
          var i = sc.length - 1;
          while (i > 0 && t < sc[i].start) i--;
          // nhìn trước: mốc của cảnh SAU phải thả trước khi cảnh đó bắt đầu
          var j = i + 1 < sc.length && t >= sc[i + 1].start - st.truoc ? i + 1 : i;
          if (j > 0) {
            var dropAt = Math.max(FIRST_DROP, wall - (t - sc[j].start) - st.truoc);
            if (st.lastDrop === null || Math.abs(dropAt - st.lastDrop) > 0.05) {
              st.effect.drop(dropAt);
              st.lastDrop = dropAt;
            }
          }
        }
        st.effect.render(wall);
        ctx.drawImage(st.canvas, 0, 0, R.W, R.H);
      }
    });
    if (cfg.trangTri) {
      var tt = cfg.trangTri;
      theme.decorate = {};
      ['opening', 'couple', 'storyTitle', 'date', 'family', 'thanks'].forEach(function (k, n) {
        theme.decorate[k] = function (ctx, R, s, lt, dur) { tt(ctx, R, s, lt, dur, n + 1); };
      });
    }
    K.define(id, theme);
  }

  root.SlidePhotoSao = {
    TAU: TAU, hien: hien, anh: anh, vien: vien, khung: khung, quang: quang, hat: hat, saoVien: saoVien, ten: ten,
    tron: tron, daGiac: daGiac, quat: quat, dinh: dinh
  };
})(window);
