/*
 * Mẫu slide ảnh cưới "Cá Voi Ngân Hà" (ca-voi-sao) — bản slide ảnh của mẫu màn thông tin cùng tên, user đặt 2026-11-01: "bố cục ảnh
 * thiết kế độc đáo hơn, đồng thời có các phần liên kết với Slide".
 *
 * LIÊN KẾT VỚI MÀN THÔNG TIN (templates/ca-voi-sao/effect.js, dùng chung nguyên bộ):
 *   - cùng trời biển đêm bốn sắc, cùng sao, cùng bụi sao, cùng phông;
 *   - cảnh CHỮ có con cá voi bơi yên như màn thông tin;
 *   - GIỮA HAI CẢNH BẤT KỲ, con cá voi thật lướt sát ống kính, phủ kín màn rồi tung vòm sao: ảnh cũ bị thân cá che đi, ảnh mới hiện
 *     ra sau đuôi. Đây là chuyển cảnh của màn thông tin, không phải chuyển cảnh riêng.
 * Hai lớp effect: `troi` nằm dưới ảnh, `ca` (nền trong suốt) phủ lên ảnh ở T.frame; lớp `ca` chỉ dựng khi đang có cá lướt.
 *
 * Tám bố cục riêng, đều lấy CON CÁ VOI làm ý chính (đừng thay bằng khung chữ nhật xếp lưới):
 *   phun-bong   1 ảnh  cá voi phun cột sao, bong bóng lớn nhất nở thành ảnh tròn
 *   thuy-duoi   2 ảnh  chiếc đuôi khổng lồ nhô lên, HAI THUỲ ĐUÔI LÀ HAI ẢNH
 *   lung-ca     1 ảnh  cá voi chở trên lưng một ô ảnh hình vòm, tên cô dâu chú rể hiện dưới
 *   vom-ba      3 ảnh  ba cửa vòm dưới vòm sao
 *   mat-ca      1 ảnh  cận cảnh mắt cá voi, ảnh nằm trong tròng mắt
 *   cua-so      4 ảnh  thân cá voi lớn vắt ngang màn, bốn ô cửa tròn dọc thân
 *   chuoi-bong  5 ảnh  chuỗi bong bóng uốn lượn bay lên
 *   tia-sang    6 ảnh  sáu luồng sáng rọi từ mặt biển, mỗi luồng là một ảnh
 * Số ảnh mỗi phần ở 6 phần đầu khớp bộ mặc định (1, 2, 1, 3, 1, 4) — đổi mẫu không lệch ô ảnh.
 *
 * ⚠️ Cảnh phần ảnh KHÔNG CÓ `s.index` — hạt giống lấy từ `slot.index` (bẫy photo-kit số 1: kenBurns NaN = ô trắng).
 * ⚠️ Ảnh mới hiện TỨC THÌ ở đầu cảnh, không mờ dần: đúng lúc đó thân cá đang phủ màn. Hết cảnh cũng không tan: cá che đi.
 *    Trừ khi khách tắt chuyển cảnh (data.noTrans) thì không có cá, ảnh hiện dần như thường.
 * ⚠️ Mọi chuyển động tính thẳng từ thời gian (lt / wall), không Math.random() — video phải giống màn chiếu.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = Math.PI * 2;
  var clamp01 = K.clamp01;
  var enter = K.enter;
  var hash = K.hash;
  var smooth = K.smooth;
  var easeOut = K.easeOut;
  var FIRST_DROP = 2;

  // Thân cá phủ màn ở quãng 0,75–1,44 giây sau mốc (effect: Q_GIUA..Q_DUOI × CHAM). Thả mốc sớm chừng này để giữa quãng phủ rơi đúng ranh hai cảnh.
  var TRUOC = 1.1;
  var CA_HET = 2.5;        // giây sau mốc: cá đã rời màn

  var BANG = '150, 214, 255';
  var TIM = '170, 160, 255';
  var DA = '#0a1a46';

  /** Thuỳ đuôi trong hệ gốc đuôi: x về sau, y lên. */
  function hinhThuy(g, s, ben) {
    g.moveTo(0, 0);
    g.bezierCurveTo(-ben * s * 0.04, -s * 0.62, ben * s * 0.46, -s * 1.02, ben * s * 1, -s * 0.84);
    g.bezierCurveTo(ben * s * 1.02, -s * 0.42, ben * s * 0.72, -s * 0.04, ben * s * 0.24, s * 0.08);
    g.quadraticCurveTo(ben * s * 0.1, s * 0.1, 0, s * 0.14);
    g.closePath();
  }

  /**
   * CÁ VOI 3D CỦA MÀN THÔNG TIN, không phải hình vẽ lại (user 2026-11-02: cá trong cảnh ảnh "khác con ở trang đầu, còn
   * xấu"). Effect ca-voi-sao dựng thêm lớp `lop: 'mot'` — một con bơi yên trên nền trong suốt, đầu quay trái — rồi dán
   * vào bố cục: (x, y) = giữa canvas, L = chiều dài cá trên màn, dir = -1 lật đầu sang phải, nghieng = xoay (rad).
   * `k` = { khung: [rộng, cao] canvas trước khi xoay, tam: [x, y] giữa thân trong canvas, dai: dài cá / rộng canvas,
   *         chui: độ chúi vào máy } — mặc định canvas ôm vừa con cá.
   * Mỗi kiểu lớp dựng một lần (cache theo cỡ), mỗi khung vẽ lại một lần.
   * ⚠️ Gọi render với t ≥ 2,2 giây: effect-2d phủ đen dần lúc t < INTRO — trên canvas trong suốt là thành ô đen.
   */
  function caVoi(ctx, R, x, y, L, dir, alpha, nghieng, k) {
    var st = R.party;
    if (alpha <= 0.01 || !st || !st.troi.effect) return;
    k = k || {};
    var dai = k.dai || 0.78;
    var cw = Math.round(k.khung ? k.khung[0] : L / dai);
    var ch = Math.round(k.khung ? k.khung[1] : cw * 0.6);
    var key = cw + 'x' + ch + ':' + dai + ':' + (k.tam || '') + ':' + k.chui;
    var lop = st.mot[key];
    if (!lop) {
      var canvas = K.makeCanvas(cw, ch);
      var tpl = root.SlideTemplates['ca-voi-sao'];
      var eff = null;
      try {
        eff = tpl.createEffect(canvas, { manual: true, width: cw, height: ch, alpha: true, lop: 'mot',
          density: (R.preview ? 0.55 : 1) * R.density, caDai: k.khung ? L / cw : dai, caTam: k.tam, caNghieng: k.chui });
      } catch (err) {
        eff = null;
      }
      lop = st.mot[key] = { canvas: canvas, effect: eff, t: -1 };
    }
    if (!lop.effect) return;
    var tv = Math.max(3, st.wall || 0);
    if (lop.t !== tv) {
      lop.effect.render(tv);
      lop.t = tv;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(nghieng || 0);
    ctx.scale(dir || 1, 1);
    ctx.globalAlpha = alpha;
    var hue = Number(R.data && R.data.fx && R.data.fx.hue);
    if (hue) ctx.filter = 'hue-rotate(' + hue + 'deg)';
    ctx.drawImage(lop.canvas, -cw / 2, -ch / 2);
    ctx.restore();
  }

  // ── Khung ảnh ──────────────────────────────────────────────────────────

  /** Viền sáng ba lượt chồng nhau: mép nhoè mà không cần shadowBlur đắt tiền. */
  function vienSang(ctx, R, veHinh, alpha, day) {
    if (alpha <= 0.01) return;
    var u = R.u * (day || 1);
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.globalCompositeOperation = 'lighter';
    [[u * 1.1, 0.1, TIM], [u * 0.5, 0.22, BANG], [Math.max(1, u * 0.13), 0.9, '226, 244, 255']].forEach(function (l) {
      ctx.beginPath();
      veHinh(ctx);
      ctx.lineWidth = l[0];
      ctx.strokeStyle = 'rgba(' + l[2] + ', ' + (l[1] * alpha).toFixed(3) + ')';
      ctx.stroke();
    });
    ctx.restore();
  }

  /** Vẽ ảnh của `slot` vào hình `veHinh`, phủ kín hộp (x, y, w, h). */
  function anhVao(ctx, R, slot, veHinh, x, y, w, h, kb, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    veHinh(ctx);
    ctx.clip();
    var img = R.image(slot.file);
    if (img) K.drawCover(ctx, img, x, y, w, h, kb);
    else K.drawBlank(ctx, R, x, y, w, h, slot);
    ctx.restore();
  }

  function tron(cx, cy, r) {
    return function (g) { g.arc(cx, cy, Math.max(0.5, r), 0, TAU); };
  }

  /** Ảnh tròn + bóng sáng trên mặt bong bóng. */
  function bongAnh(ctx, R, slot, cx, cy, r, lt, dur, alpha) {
    if (alpha <= 0.01 || r < 1) return;
    quang(ctx, R, cx, cy, r * 2.3, alpha * 0.8);
    anhVao(ctx, R, slot, tron(cx, cy, r), cx - r, cy - r, r * 2, r * 2, K.kenBurns(slot.index, lt, dur, 0.07), alpha);
    vienSang(ctx, R, tron(cx, cy, r), alpha, 0.9);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.5;
    ctx.strokeStyle = 'rgba(236, 248, 255, .8)';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1, r * 0.022);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.9, Math.PI * 1.08, Math.PI * 1.42);
    ctx.stroke();
    ctx.restore();
  }

  function quang(ctx, R, cx, cy, d, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.5;
    ctx.drawImage(R.halo, cx - d * 0.75, cy - d * 0.75, d * 1.5, d * 1.5);
    ctx.restore();
  }

  /** Bong bóng sao nhỏ bay lên từ (x0, y0) tới độ cao H: mỗi hạt theo hạt giống, chạy vòng theo thời gian. */
  function cotSao(ctx, R, x0, y0, rong, cao, lt, seed, alpha, so) {
    if (alpha <= 0.01) return;
    var u = R.u;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < so; i++) {
      var h1 = hash(seed + i * 1.3);
      var h2 = hash(seed + i * 2.9);
      var k = (lt / (2.6 + h2 * 2) + h1) % 1;
      var x = x0 + (h1 - 0.5) * rong * (0.25 + k) + Math.sin(lt * 1.1 + i) * u * 0.7 * k;
      var y = y0 - k * cao;
      var r = u * (0.25 + h2 * 0.7) * (0.6 + k);
      ctx.globalAlpha = alpha * Math.sin(k * Math.PI) * (0.45 + 0.55 * h2);
      if (i % 5) {
        ctx.drawImage(R.hat, x - r, y - r, r * 2, r * 2);
      } else {
        ctx.drawImage(R.flare, x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
      }
    }
    ctx.restore();
  }

  /** Độ hiện của ảnh đầu cảnh: có cá lướt thì hiện ngay, tắt chuyển cảnh thì hiện dần. */
  function hien(R, lt, tre) {
    return R.data && R.data.noTrans ? smooth((lt - (tre || 0)) / 0.7) : 1;
  }

  /** Tên cô dâu chú rể ở (x, y). */
  function tenDoi(ctx, R, x, y, lt, tre) {
    var names = K.coupleNames(R.data);
    if (!names) return;
    var en = enter(lt, tre, 1.1);
    var cap = R.text({ text: names, font: R.fonts.name, size: R.u * (R.portrait ? 4.4 : 3.8), gradient: true, maxWidth: R.W * 0.82 });
    K.put(ctx, cap, x, y, en, (1 - en) * R.u);
  }

  // ── Bố cục ảnh ──────────────────────────────────────────────────────────
  var LAYOUTS = {
    /* PHUN BONG: cá voi bơi dưới đáy khung, phun một cột sao; bong bóng to nhất nở dần thành ảnh tròn lơ lửng phía trên. */
    'phun-bong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var r = Math.min(W, H) * (P ? 0.4 : 0.34);
      var no = easeOut((lt - 0.7) / 1.6);
      var cx = W * (P ? 0.5 : 0.56);
      var cy = H * (P ? 0.4 : 0.42) + Math.sin(lt * 0.7) * u * 0.5;
      var L = P ? W * 0.7 : W * 0.42;   // canvas cá rộng L/0,78: khổ dọc to hơn là đuôi chạm mép
      var xc = W * 0.5;
      var yc = H * (P ? 0.84 : 0.85) + Math.sin(lt * 0.5) * u * 0.6;
      // lỗ phun trên đầu cá (đầu quay trái, cách giữa thân ~0,3 chiều dài)
      cotSao(ctx, R, xc - L * 0.28, yc - L * 0.07, W * 0.12, H * 0.42, lt * 1.3, 11, 1, 70);
      bongAnh(ctx, R, slot, cx, cy, r * Math.max(0.05, no), lt, dur, Math.max(hien(R, lt), no > 0.02 ? 1 : 0));
      caVoi(ctx, R, xc, yc, L, 1, 1, -0.04);
    },

    /* THUỲ ĐUÔI: chiếc đuôi khổng lồ nhô từ đáy khung lên, hai thuỳ là hai ảnh; đuôi lắc rất nhẹ, không làm méo ảnh. */
    'thuy-duoi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var sz = P ? W * 0.47 : Math.min(W * 0.32, H * 0.6);
      var cx = W / 2;
      var cy = H * (P ? 0.56 : 0.76) + (1 - easeOut(lt / 1.6)) * H * 0.3;
      var rot = Math.sin(lt * 0.6) * 0.03;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      // cuống đuôi
      ctx.beginPath();
      ctx.moveTo(-sz * 0.05, -sz * 0.02);
      ctx.bezierCurveTo(-sz * 0.08, sz * 0.4, -sz * 0.24, sz * 0.7, -sz * 0.34, H);
      ctx.lineTo(sz * 0.34, H);
      ctx.bezierCurveTo(sz * 0.24, sz * 0.7, sz * 0.08, sz * 0.4, sz * 0.05, -sz * 0.02);
      ctx.closePath();
      ctx.fillStyle = DA;
      ctx.fill();
      ctx.strokeStyle = 'rgba(' + BANG + ', .5)';
      ctx.lineWidth = Math.max(1, u * 0.1);
      ctx.stroke();
      s.slots.forEach(function (slot, i) {
        var ben = i ? 1 : -1;
        var hinh = function (g) { hinhThuy(g, sz, ben); };
        anhVao(ctx, R, slot, hinh, ben > 0 ? -sz * 0.06 : -sz * 1.04, -sz * 1.04, sz * 1.1, sz * 1.2, K.kenBurns(slot.index, lt, dur, 0.05), hien(R, lt));
        vienSang(ctx, R, hinh, hien(R, lt), 0.8);
      });
      ctx.restore();
      cotSao(ctx, R, cx - sz * 0.6, cy - sz * 0.3, sz, H * 0.4, lt, 21, 0.7, 18);
      cotSao(ctx, R, cx + sz * 0.6, cy - sz * 0.3, sz, H * 0.4, lt, 29, 0.7, 18);
    },

    /* LƯNG CÁ: cá voi chở một ô ảnh hình vòm trên lưng, ảnh nhấp nhô theo nhịp bơi. */
    'lung-ca': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var L = P ? W * 0.74 : W * 0.5;
      var xc = W / 2;
      var yc = H * (P ? 0.7 : 0.74) + Math.sin(lt * 0.6) * u * 0.7;
      var bw = P ? W * 0.68 : H * 0.62;
      var bh = P ? H * 0.42 : H * 0.6;
      var yDay = yc - L * 0.075;   // đáy vòm chạm lưng cá (bán kính thân ~0,115 chiều dài, lưng hơi ngả ra xa)
      var hinh = function (g) { K.archPath(g, xc, yDay - bh / 2, bw, bh); };
      quang(ctx, R, xc, yDay - bh / 2, Math.max(bw, bh) * 1.2, 0.9);
      anhVao(ctx, R, slot, hinh, xc - bw / 2, yDay - bh, bw, bh, K.kenBurns(slot.index, lt, dur, 0.06), hien(R, lt));
      vienSang(ctx, R, hinh, hien(R, lt), 1.1);
      caVoi(ctx, R, xc, yc, L, 1, 1, 0);
      tenDoi(ctx, R, W / 2, H * (P ? 0.87 : 0.92), lt, 1.2);
    },

    /* VÒM BA: ba cửa vòm, cửa giữa cao hơn, đứng dưới vòm sao của màn thông tin. */
    'vom-ba': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ds = P ? [[0.5, 0.3, 0.72, 0.38], [0.27, 0.72, 0.42, 0.33], [0.73, 0.72, 0.42, 0.33]]
        : [[0.205, 0.56, 0.25, 0.62], [0.5, 0.5, 0.29, 0.78], [0.795, 0.56, 0.25, 0.62]];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < 80; i++) {
        var g = Math.PI * i / 79;
        var nh = 0.5 + 0.5 * Math.sin(lt * 2 + i * 1.7);
        var x = W / 2 - Math.cos(g) * W * 0.47;
        var y = H * 0.98 - Math.sin(g) * H * 0.93;
        var r = u * (0.3 + 0.5 * nh);
        ctx.globalAlpha = 0.3 + 0.6 * nh;
        ctx.drawImage(R.hat, x - r, y - r, r * 2, r * 2);
      }
      ctx.restore();
      s.slots.forEach(function (slot, j) {
        var d = ds[j];
        var bw = W * d[2];
        var bh = H * d[3];
        var x = W * d[0] - bw / 2;
        var y = H * d[1] - bh / 2 + Math.sin(lt * 0.6 + j * 2) * u * 0.4;
        var hinh = function (g2) { K.archPath(g2, x + bw / 2, y + bh / 2, bw, bh); };
        quang(ctx, R, x + bw / 2, y + bh / 2, Math.max(bw, bh) * 1.1, 0.6);
        anhVao(ctx, R, slot, hinh, x, y, bw, bh, K.kenBurns(slot.index, lt, dur, 0.06), hien(R, lt, j * 0.2));
        vienSang(ctx, R, hinh, hien(R, lt, j * 0.2), 0.9);
      });
    },

    /* MẮT CÁ: cận cảnh mắt cá voi, da tối phủ khung, nếp da cong quanh mắt, ảnh nằm trong tròng mắt; mi mắt chớp rất chậm. */
    'mat-ca': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var slot = s.slots[0];
      var r = Math.min(W, H) * (R.portrait ? 0.4 : 0.38);
      var cx = W / 2 + Math.sin(lt * 0.4) * u * 0.5;
      var cy = H / 2;
      ctx.save();
      ctx.fillStyle = DA;
      ctx.globalAlpha = 0.86;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
      // nếp da: các cung đồng tâm kết từ sao + đường mi trên, mi dưới
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(' + BANG + ', .5)';
      ctx.lineCap = 'round';
      for (var m = 0; m < 3; m++) {
        var xe = r * (1.75 + m * 0.5);
        ctx.lineWidth = Math.max(1, u * (0.2 - m * 0.05));
        ctx.globalAlpha = 0.7 - m * 0.18;
        [-1, 1].forEach(function (ben) {
          ctx.beginPath();
          ctx.moveTo(cx - xe, cy + r * 0.14);
          ctx.quadraticCurveTo(cx, cy + ben * r * (2.5 + m * 0.5), cx + xe, cy - r * 0.14);
          ctx.stroke();
        });
      }
      for (var v = 0; v < 6; v++) {
        var rv = r * (1.2 + v * 0.3);
        for (var i = 0; i < 46; i++) {
          var g = (i / 46) * TAU + v * 0.5 + lt * 0.015 * (v % 2 ? 1 : -1);
          var nh = 0.5 + 0.5 * Math.sin(lt * 1.6 + i * 2.3 + v);
          var rr = u * (0.3 + 0.6 * nh);
          ctx.globalAlpha = (0.3 + 0.7 * nh) * (1 - v * 0.1);
          ctx.drawImage(R.hat, cx + Math.cos(g) * rv * 1.25 - rr, cy + Math.sin(g) * rv * 0.8 - rr, rr * 2, rr * 2);
        }
      }
      ctx.restore();
      // mi mắt khép mở rất chậm: cắt ngang ảnh, không bóp ảnh
      var ch = Math.pow(0.5 + 0.5 * Math.cos(lt * 0.5), 10) * 0.16;
      anhVao(ctx, R, slot, function (g2) {
        g2.ellipse(cx, cy, r, r * (1 - ch), 0, 0, TAU);
      }, cx - r, cy - r, r * 2, r * 2, K.kenBurns(slot.index, lt, dur, 0.06), hien(R, lt));
      vienSang(ctx, R, function (g2) {
        g2.ellipse(cx, cy, r, r * (1 - ch), 0, 0, TAU);
      }, hien(R, lt), 1.3);
      var la = R.u * 1.8;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.8 + 0.2 * Math.sin(lt * 1.3);
      ctx.drawImage(R.flare, cx - r * 0.58 - la, cy - r * 0.62 - la, la * 2, la * 2);
      ctx.restore();
    },

    /* CỬA SỔ: thân cá voi lớn vắt ngang khung, tràn ra hai mép, bốn ô cửa tròn dọc thân. Khổ dọc: cá dựng đứng. */
    'cua-so': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var dai = P ? H : W;
      var ngan = P ? W : H;
      var goc = P ? Math.PI / 2 : 0;
      var cx = W / 2;
      var cy = H / 2;
      /* thân cá tràn màn: canvas đúng cỡ khung (khổ dọc dựng ngang rồi xoay 90°), cá dài 1,9 khung, khúc thân to nhất
         (0,32 chiều dài từ mõm) nằm giữa khung — đầu và đuôi tràn ra hai mép */
      caVoi(ctx, R, cx, cy + Math.sin(lt * 0.5) * u * 0.4, dai * 1.9, 1, 1, goc,
        { khung: [dai, ngan], tam: [0.5 + 0.18 * 1.9, 0.5], chui: 0 });
      var so = s.slots.length;
      var r = P ? Math.min(W * 0.27, H * 0.115) : Math.min(H * 0.25, W * 0.106);
      s.slots.forEach(function (slot, i) {
        var k = (i + 0.5) / so;
        var X = P ? W / 2 + (i % 2 ? 1 : -1) * W * 0.17 : W * (0.12 + 0.8 * k);
        var Y = P ? H * (0.13 + 0.78 * k) : H * 0.5 + (i % 2 ? 1 : -1) * H * 0.075;
        var a = hien(R, lt, i * 0.15);
        var re = r + Math.sin(lt * 1.2 + i) * u * 0.08;
        ctx.save();
        ctx.beginPath();
        ctx.arc(X, Y, re * 1.1, 0, TAU);
        ctx.fillStyle = 'rgba(4, 12, 40, .9)';
        ctx.fill();
        ctx.restore();
        bongAnh(ctx, R, slot, X, Y, re, lt, dur, a);
      });
    },

    /* CHUỖI BONG: năm bong bóng ảnh cỡ khác nhau, uốn thành đường cong chữ S bay lên chậm. */
    'chuoi-bong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var ds = P ? [[0.3, 0.84, 0.25], [0.68, 0.67, 0.21], [0.33, 0.47, 0.27], [0.7, 0.28, 0.2], [0.34, 0.14, 0.17]]
        : [[0.125, 0.66, 0.105], [0.31, 0.33, 0.1], [0.5, 0.66, 0.125], [0.69, 0.33, 0.1], [0.875, 0.66, 0.105]];
      var troi = (lt / dur - 0.5) * H * 0.03;
      s.slots.forEach(function (slot, i) {
        var d = ds[i];
        var x = W * d[0] + Math.sin(lt * 0.5 + i * 1.7) * u * 0.8;
        var y = H * d[1] - troi + Math.cos(lt * 0.6 + i) * u * 0.6;
        var r = W * d[2];
        bongAnh(ctx, R, slot, x, y, r * (0.98 + 0.02 * Math.sin(lt * 1.1 + i)), lt, dur, hien(R, lt, i * 0.15));
      });
      cotSao(ctx, R, W * 0.5, H * 1.02, W * 0.9, H * 0.95, lt, 41, 0.8, 36);
    },

    /* TIA SÁNG: sáu luồng sáng rọi chéo từ mặt biển, mỗi luồng là một ảnh; khổ dọc chia hai tầng. */
    'tia-sang': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var n = s.slots.length;
      var hang = P ? 2 : 1;
      var moiHang = Math.ceil(n / hang);
      s.slots.forEach(function (slot, i) {
        var h = Math.floor(i / moiHang);
        var c = i % moiHang;
        var oW = W / moiHang;
        var oH = H * (P ? 0.46 : 0.86);
        var y0 = H * (P ? 0.03 + h * 0.48 : 0.07);
        var x0 = c * oW;
        var nghieng = oW * 0.1;
        var tren = oW * 0.42;
        var duoi = oW * 0.47;
        var xg = x0 + oW / 2;
        var hinh = function (g) {
          g.moveTo(xg - tren + nghieng, y0);
          g.lineTo(xg + tren + nghieng, y0);
          g.lineTo(xg + duoi - nghieng, y0 + oH);
          g.lineTo(xg - duoi - nghieng, y0 + oH);
          g.closePath();
        };
        var a = hien(R, lt, i * 0.12);
        anhVao(ctx, R, slot, hinh, x0 - oW * 0.1, y0, oW * 1.2, oH, K.kenBurns(slot.index, lt, dur, 0.05), a);
        vienSang(ctx, R, hinh, a, 0.7);
        // ánh sáng lướt dọc luồng
        var q = (lt * 0.12 + hash(slot.index + 3)) % 1;
        ctx.save();
        ctx.beginPath();
        hinh(ctx);
        ctx.clip();
        ctx.globalCompositeOperation = 'lighter';
        var gy = y0 + oH * (q * 1.6 - 0.3);
        var gr = ctx.createLinearGradient(0, gy - oH * 0.2, 0, gy + oH * 0.2);
        gr.addColorStop(0, 'rgba(' + BANG + ', 0)');
        gr.addColorStop(0.5, 'rgba(' + BANG + ', .16)');
        gr.addColorStop(1, 'rgba(' + BANG + ', 0)');
        ctx.fillStyle = gr;
        ctx.fillRect(x0 - oW, y0, oW * 3, oH);
        ctx.restore();
      });
      cotSao(ctx, R, W / 2, H * 1.02, W, H * 0.4, lt, 51, 0.5, 20);
    }
  };

  /** Nền thay thế khi không dựng được effect (không để khách thấy khung đen trơn). */
  function buildFallback(R) {
    var c = K.makeCanvas(R.W, R.H);
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, R.H);
    bg.addColorStop(0, '#0b2a63');
    bg.addColorStop(0.52, '#0a1648');
    bg.addColorStop(1, '#190c4e');
    g.fillStyle = bg;
    g.fillRect(0, 0, R.W, R.H);
    return c;
  }

  function taoLop(R, lop) {
    var canvas = K.makeCanvas(R.W, R.H);
    var tpl = root.SlideTemplates && root.SlideTemplates['ca-voi-sao'];
    var opts = { manual: true, width: R.W, height: R.H, density: (R.preview ? 0.55 : 1) * R.density, lop: lop, alpha: lop === 'ca', caNghi: true };
    var effect = null;
    try {
      effect = tpl ? tpl.createEffect(canvas, opts) : null;
    } catch (err) {
      effect = null;
    }
    return { canvas: canvas, effect: effect, opts: opts, lastDrop: null };
  }

  K.define('ca-voi-sao', {
    ink: '#f2fbff',
    inkSoft: '#cfe6f4',
    accent: '#96d6ff',
    accentDeep: '#c4e8ff',
    line: '150, 215, 255',
    metal: [[0, '#ffffff'], [0.32, '#cfeeff'], [0.62, '#9fbcff'], [1, '#eef8ff']],
    shine: '216, 240, 255',
    textGlow: 'rgba(120, 190, 255, .45)',
    textHalo: 'rgba(2, 8, 26, .92)',
    paper: '#0d1f55',
    paperStroke: 'rgba(170, 220, 255, .5)',
    printRadius: 0.7,
    blank: '#102659',
    blankLine: '150, 215, 255',
    blankText: '236, 248, 255',
    blankLabel: '206, 228, 246',
    shadow: 'rgba(0, 4, 16, .82)',
    shadowAlpha: 0.6,
    portraitShadowAlpha: 0.6,
    mark: 'heart',
    portrait: 'circle',
    vignette: '2, 5, 20',
    wash: '4, 10, 34',

    layouts: LAYOUTS,

    setup: function (R) {
      R.halo = K.radialSprite(256, [[0, 'rgba(150, 214, 255, .6)'], [0.22, 'rgba(100, 160, 250, .3)'],
        [0.55, 'rgba(90, 110, 240, .08)'], [1, 'rgba(90, 110, 240, 0)']]);
      R.hat = K.radialSprite(32, [[0, 'rgba(255, 255, 255, 1)'], [0.2, 'rgba(208, 240, 255, .92)'], [0.5, 'rgba(120, 200, 255, .26)'], [1, 'rgba(90, 170, 255, 0)']]);
      var c = K.makeCanvas(64, 64);
      var g = c.getContext('2d');
      var rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      rg.addColorStop(0, 'rgba(255, 255, 255, 1)');
      rg.addColorStop(0.12, 'rgba(208, 240, 255, .7)');
      rg.addColorStop(0.4, 'rgba(130, 196, 255, .12)');
      rg.addColorStop(1, 'rgba(130, 196, 255, 0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 64, 64);
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = 'rgba(236, 248, 255, .85)';
      g.beginPath();
      g.moveTo(32, 2); g.quadraticCurveTo(34, 30, 62, 32); g.quadraticCurveTo(34, 34, 32, 62);
      g.quadraticCurveTo(30, 34, 2, 32); g.quadraticCurveTo(30, 30, 32, 2);
      g.fill();
      R.flare = c;
    },

    layout: function (R) {
      var troi = taoLop(R, 'troi');
      R.party = { troi: troi, ca: troi.effect ? taoLop(R, 'ca') : null, fallback: troi.effect ? null : buildFallback(R), ve: 0, mot: {} };
    },

    dispose: function (R) {
      var st = R.party;
      if (st) {
        if (st.troi.effect) st.troi.effect.destroy();
        if (st.ca && st.ca.effect) st.ca.effect.destroy();
        Object.keys(st.mot).forEach(function (key) { if (st.mot[key].effect) st.mot[key].effect.destroy(); });
      }
      R.party = null;
    },

    background: function (ctx, R, wall, t) {
      var st = R.party;
      if (!st.troi.effect) {
        ctx.drawImage(st.fallback, 0, 0);
        return;
      }
      var tl = R.tl;
      st.ve = 0;
      if (tl && tl.scenes.length) {
        var sc = tl.scenes;
        var i = sc.length - 1;
        while (i > 0 && t < sc[i].start) i--;
        // nhìn trước: mốc của cảnh SAU phải thả trước khi cảnh đó bắt đầu
        var j = i + 1 < sc.length && t >= sc[i + 1].start - TRUOC ? i + 1 : i;
        st.troi.opts.caNghi = sc[i].id !== 'segment';
        if (j > 0 && !(R.data && R.data.noTrans)) {
          var mocCanh = wall - (t - sc[j].start);
          var dropAt = Math.max(FIRST_DROP, mocCanh - TRUOC);
          [st.troi, st.ca].forEach(function (l) {
            if (l && l.effect && (l.lastDrop === null || Math.abs(dropAt - l.lastDrop) > 0.05)) {
              l.effect.drop(dropAt);
              l.lastDrop = dropAt;
            }
          });
          var q = wall - dropAt;
          if (q >= 0 && q < CA_HET) st.ve = smooth(q / 0.5) * (1 - smooth((q - CA_HET + 0.25) / 0.25));
        }
      }
      st.wall = wall;
      st.troi.effect.render(wall);
      ctx.drawImage(st.troi.canvas, 0, 0, R.W, R.H);
    },

    // lớp cá lướt phủ lên ảnh và chữ
    frame: function (ctx, R) {
      var st = R.party;
      if (!st.ca || !st.ca.effect || st.ve <= 0.01) return;
      st.ca.effect.render(st.wall);
      ctx.save();
      ctx.globalAlpha = st.ve;
      var hue = Number(R.data && R.data.fx && R.data.fx.hue);
      if (hue) ctx.filter = 'hue-rotate(' + hue + 'deg)';
      ctx.drawImage(st.ca.canvas, 0, 0, R.W, R.H);
      ctx.restore();
    }
  });
})(window);
