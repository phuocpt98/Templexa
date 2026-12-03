/*
 * Mẫu slide ảnh cưới "Biển Mây Bình Minh" (bien-may) — bản slide ảnh của màn thông tin cùng tên (đợt 20 mẫu 2026-11-04).
 * Nền (trời rạng đông chàm → hồng đào, dãy núi, ba dải biển mây trôi) + chuyển cảnh (sóng mây trùm qua rồi rẽ lối nắng)
 * là effect của màn thông tin; assets/js/photo-sao-chung.js lo phần nối.
 *
 * Bảy bố cục lấy BIỂN MÂY + ĐỈNH NÚI + NẮNG SỚM làm ý chính; tông hồng đào, vàng nắng, tím oải hương, núi xanh thẫm:
 *   dao-may     1 ảnh  ảnh vòm nổi trên một đảo mây (khối đá treo lơ lửng dưới mây), bồng bềnh lên xuống; tên đôi bên dưới
 *   cong-troi   1 ảnh  cổng trời gỗ trên mỏm đá đỉnh núi, ảnh trong lòng cổng, nắng toả sau lưng, mây vờn chân cổng; tên đôi
 *   cua-so-bay  2 ảnh  hai ô cửa sổ máy bay (khổ dọc: trên dưới), rèm nhựa kéo lên lộ ảnh, vệt loá kính
 *   cau-vong    3 ảnh  cầu vồng vòm, ba ảnh tròn trên vòm, mây ôm hai chân cầu vồng
 *   tang-may    4 ảnh  bốn ảnh trên bốn tầng mây xếp bậc, mỗi tầng mây ôm mép dưới ảnh
 *   mat-troi    5 ảnh  ảnh tròn lớn là mặt trời đang mọc (tia nắng quay chậm) + bốn ảnh tròn nhỏ trên bốn đỉnh núi
 *   bong-may    6 ảnh  sáu ảnh bo góc lơ lửng trên sáu cụm mây, trôi ngang rất chậm
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ Mây chỉ ôm MÉP DƯỚI ảnh (≤ 15 % chiều cao) — vùng mặt người (35–45 %) luôn trống.
 * ⚠️ Mây là một đường gồm các vòng tròn tô MỘT lần (hợp nhất bằng nonzero) — rẻ, không shadowBlur.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var PI = Math.PI;
  var DAO = '255, 200, 168';                                         // hồng đào (viền giữa)
  var HONG = '238, 122, 150';                                        // hồng tím (quầng ngoài)
  var KEM = '255, 246, 232';                                         // chỉ sáng trong
  var NANG = '255, 214, 140';                                        // vàng nắng
  // dải cầu vồng (nhạt, cộng sáng trên trời rạng đông)
  var CAU_VONG = ['255, 110, 120', '255, 166, 96', '255, 226, 120', '150, 226, 150', '120, 196, 255', '140, 140, 255', '196, 130, 240'];

  /* ── Mây, núi, nắng ────────────────────────────────────────────────── */

  /**
   * Một cụm mây bông: đáy phẳng ở `day`, rộng w, cao ≈ h (đỉnh bông giữa ≈ day − h); các bông tròn to dần vào giữa, thở nhẹ theo lt.
   * Hai lượt tô: bóng tím dưới (lệch xuống) → thân mây gradient hồng kem trên → tím xám dưới.
   */
  function may(ctx, R, cx, day, w, h, lt, alpha, seed) {
    if (alpha <= 0.01) return;
    var n = Math.max(5, Math.round(w / h * 2.4));
    var bong = [];
    for (var i = 0; i < n; i++) {
      var k = (i + 0.5) / n;
      var bell = Math.sin(k * PI);
      var r = h * (0.3 + 0.32 * bell) * (0.88 + 0.24 * K.hash(seed + i * 1.7)) * (1 + 0.03 * Math.sin(lt * 0.9 + i * 1.3 + seed));
      bong.push([cx - w / 2 + k * w, day - r * 0.62, r]);
    }
    function hinh(dy) {
      ctx.beginPath();
      bong.forEach(function (b) {
        ctx.moveTo(b[0] + b[2], b[1] + dy);
        ctx.arc(b[0], b[1] + dy, b[2], 0, TAU);
      });
      ctx.rect(cx - w / 2 + h * 0.2, day - h * 0.35 + dy, w - h * 0.4, h * 0.35);
    }
    ctx.save();
    ctx.globalAlpha = alpha * 0.5;
    ctx.fillStyle = 'rgb(92, 70, 120)';
    hinh(h * 0.12);
    ctx.fill();
    ctx.globalAlpha = alpha;
    var gr = ctx.createLinearGradient(0, day - h, 0, day);
    gr.addColorStop(0, '#fff3ec');
    gr.addColorStop(0.45, '#f8cfcf');
    gr.addColorStop(1, '#b49ac0');
    ctx.fillStyle = gr;
    hinh(0);
    ctx.fill();
    ctx.restore();
  }

  /** Một đỉnh núi xanh thẫm: chóp ở (x, y), chân rộng w ở yDay; sườn trái bắt nắng hồng. */
  function nui(ctx, R, x, y, w, yDay, alpha, seed) {
    if (alpha <= 0.01) return;
    var l = x - w * (0.45 + 0.1 * K.hash(seed));
    var r = x + w * (0.45 + 0.1 * K.hash(seed + 3));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(l, yDay);
    ctx.lineTo(x - w * 0.18, y + (yDay - y) * 0.45);
    ctx.lineTo(x - w * 0.06, y + (yDay - y) * 0.12);
    ctx.lineTo(x, y);
    ctx.lineTo(x + w * 0.1, y + (yDay - y) * 0.2);
    ctx.lineTo(x + w * 0.2, y + (yDay - y) * 0.36);
    ctx.lineTo(r, yDay);
    ctx.closePath();
    var gr = ctx.createLinearGradient(l, 0, r, 0);
    gr.addColorStop(0, '#3b3456');
    gr.addColorStop(0.5, '#262444');
    gr.addColorStop(1, '#1a1a34');
    ctx.fillStyle = gr;
    ctx.fill();
    // viền nắng trên sườn trái
    ctx.beginPath();
    ctx.moveTo(x - w * 0.18, y + (yDay - y) * 0.45);
    ctx.lineTo(x - w * 0.06, y + (yDay - y) * 0.12);
    ctx.lineTo(x, y);
    ctx.strokeStyle = 'rgba(' + DAO + ', .75)';
    ctx.lineWidth = Math.max(1, R.u * 0.18);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  /** Chùm tia nắng toả từ (cx, cy), r0 → r1, n tia, quay chậm theo lt. */
  function tiaNang(ctx, R, cx, cy, r0, r1, n, lt, alpha, rong) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha;
    var gr = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
    gr.addColorStop(0, 'rgba(' + NANG + ', .42)');
    gr.addColorStop(1, 'rgba(' + NANG + ', 0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    var g0 = lt * 0.05;
    var d = (rong || 0.09);
    for (var i = 0; i < n; i++) {
      var g = g0 + i / n * TAU;
      ctx.moveTo(cx + Math.cos(g - d * 0.3) * r0, cy + Math.sin(g - d * 0.3) * r0);
      ctx.lineTo(cx + Math.cos(g - d) * r1, cy + Math.sin(g - d) * r1);
      ctx.lineTo(cx + Math.cos(g + d) * r1, cy + Math.sin(g + d) * r1);
      ctx.lineTo(cx + Math.cos(g + d * 0.3) * r0, cy + Math.sin(g + d * 0.3) * r0);
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
  }

  /**
   * Cầu vồng: các dải bầu dục đồng tâm (cx, cy), bán trục ngoài rx × ry, mỗi dải dày `day`, cung a0 → a1.
   * Hiện dần từ đỉnh vòm ra hai chân theo `ve` (0..1). Khổ dọc dùng vòm cao (ry > rx) để ôm cả ba ảnh.
   */
  function cauVong(ctx, R, cx, cy, rx, ry, day, a0, a1, alpha, ve) {
    if (alpha <= 0.01 || ve <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = day * 1.15;
    ctx.lineCap = 'butt';
    var giua = (a0 + a1) / 2;
    var nua = (a1 - a0) / 2 * ve;
    CAU_VONG.forEach(function (m, i) {
      ctx.globalAlpha = alpha * 0.34;
      ctx.strokeStyle = 'rgb(' + m + ')';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx - i * day, ry - i * day, 0, giua - nua, giua + nua);
      ctx.stroke();
    });
    ctx.restore();
  }

  /** Tên đôi trên một vệt nệm tối mờ (nền mây sáng dễ nuốt chữ kem). */
  function tenNem(ctx, R, x, y, lt, dur, tre) {
    if (!K.coupleNames(R.data)) return;
    var u = R.u;
    var en = K.enter(lt, tre - 0.2, 1.1) * K.leave(lt, dur, 0.8);
    if (en > 0.01) {
      ctx.save();
      ctx.globalAlpha = en * 0.75;
      var rx = Math.min(R.W * 0.44, u * 26);
      var ry = u * (R.portrait ? 4.6 : 4);
      var gr = ctx.createRadialGradient(x, y, 0, x, y, rx);
      gr.addColorStop(0, 'rgba(30, 22, 54, .85)');
      gr.addColorStop(0.6, 'rgba(30, 22, 54, .5)');
      gr.addColorStop(1, 'rgba(30, 22, 54, 0)');
      ctx.fillStyle = gr;
      ctx.translate(x, y);
      ctx.scale(1, ry / rx);
      ctx.translate(-x, -y);
      ctx.fillRect(x - rx, y - rx, rx * 2, rx * 2);
      ctx.restore();
    }
    ctx.save();
    S.ten(ctx, R, x, y, lt, dur, tre);
    ctx.restore();
  }

  /** Độ bồng bềnh lên xuống (px) theo lt. */
  function bong(R, lt, seed, bien) {
    return Math.sin(lt * 0.7 + seed * 1.9) * R.u * (bien || 0.6);
  }

  function vom(x, y, w, h) {
    return function (g) {
      var r = w / 2;
      g.moveTo(x, y + h);
      g.lineTo(x, y + r);
      g.arc(x + r, y + r, r, PI, 0);
      g.lineTo(x + w, y + h);
      g.closePath();
    };
  }

  function boGoc(x, y, w, h, r) {
    return function (g) {
      r = Math.min(r, w / 2, h / 2);
      g.moveTo(x + r, y);
      g.arcTo(x + w, y, x + w, y + h, r);
      g.arcTo(x + w, y + h, x, y + h, r);
      g.arcTo(x, y + h, x, y, r);
      g.arcTo(x, y, x + w, y, r);
      g.closePath();
    };
  }

  /* ── Cổng trời, cửa sổ máy bay ─────────────────────────────────────── */

  /** Thanh gỗ (cột / xà) tô gradient nâu thẫm, mép bắt nắng. */
  function go(ctx, R, x, y, w, h, alpha, ngang) {
    ctx.save();
    ctx.globalAlpha = alpha;
    var gr = ngang ? ctx.createLinearGradient(0, y, 0, y + h) : ctx.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, '#8a5a40');
    gr.addColorStop(0.4, '#5a3428');
    gr.addColorStop(1, '#2a1a20');
    ctx.fillStyle = gr;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(' + DAO + ', .55)';
    if (ngang) ctx.fillRect(x, y, w, Math.max(1, R.u * 0.16));
    else ctx.fillRect(x, y, Math.max(1, R.u * 0.16), h);
    ctx.restore();
  }

  /** Mái cổng: xà cong hai đầu vểnh, tâm (cx, y), rộng w, dày d. */
  function maiCong(ctx, R, cx, y, w, d, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, y - d * 1.4);
    ctx.quadraticCurveTo(cx - w * 0.3, y, cx, y);
    ctx.quadraticCurveTo(cx + w * 0.3, y, cx + w / 2, y - d * 1.4);
    ctx.lineTo(cx + w / 2 - d * 0.5, y - d * 0.4);
    ctx.quadraticCurveTo(cx + w * 0.28, y + d, cx, y + d);
    ctx.quadraticCurveTo(cx - w * 0.28, y + d, cx - w / 2 + d * 0.5, y - d * 0.4);
    ctx.closePath();
    var gr = ctx.createLinearGradient(0, y - d, 0, y + d);
    gr.addColorStop(0, '#9a6448');
    gr.addColorStop(1, '#3a2024');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.strokeStyle = 'rgba(' + DAO + ', .6)';
    ctx.lineWidth = Math.max(1, R.u * 0.14);
    ctx.stroke();
    ctx.restore();
  }

  /** Dải vải cầu may (đỏ / vàng) buông từ (x, y), dài L, bay theo gió. */
  function daiVai(ctx, R, x, y, L, lt, alpha, mau, seed) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = mau;
    ctx.lineWidth = Math.max(1, R.u * 0.55);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    var lac = Math.sin(lt * 1.6 + seed) * L * 0.18;
    ctx.bezierCurveTo(x + L * 0.15 + lac * 0.3, y + L * 0.35, x + L * 0.3 + lac, y + L * 0.6, x + L * 0.42 + lac * 1.4, y + L * 0.92);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Ô cửa sổ máy bay: viền nhựa kem dày bo tròn, lòng kính có ảnh, rèm kéo lên theo `mo` (0 = che 70 %, 1 = mở hết),
   * vệt loá chéo trên kính.
   */
  function cuaSo(ctx, R, slot, cx, cy, w, h, lt, dur, alpha, mo) {
    if (alpha <= 0.01) return;
    var u = R.u;
    var x = cx - w / 2;
    var y = cy - h / 2;
    var vienD = Math.max(u * 1.4, w * 0.08);
    var ngoai = boGoc(x - vienD, y - vienD, w + vienD * 2, h + vienD * 2, (w + vienD * 2) * 0.46);
    var trong = boGoc(x, y, w, h, w * 0.42);
    S.quang(ctx, R, cx, cy, Math.max(w, h) * 1.2, alpha * 0.6);
    // viền nhựa
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ngoai(ctx);
    var gr = ctx.createLinearGradient(x - vienD, y, x + w + vienD, y + h);
    gr.addColorStop(0, '#f4ece4');
    gr.addColorStop(0.55, '#cfc4c8');
    gr.addColorStop(1, '#8e8296');
    ctx.fillStyle = gr;
    ctx.fill();
    ctx.restore();
    S.anh(ctx, R, slot, trong, x, y, w, h, lt, dur, alpha);
    // rèm nhựa trong lòng kính
    var rem = h * 0.7 * (1 - mo);
    if (rem > 1) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      trong(ctx);
      ctx.clip();
      var gr2 = ctx.createLinearGradient(0, y, 0, y + rem);
      gr2.addColorStop(0, '#d8cfd2');
      gr2.addColorStop(1, '#f2ebe6');
      ctx.fillStyle = gr2;
      ctx.fillRect(x, y, w, rem);
      ctx.fillStyle = 'rgba(120, 104, 120, .5)';
      ctx.fillRect(x, y + rem - u * 0.5, w, u * 0.5);
      ctx.fillRect(cx - w * 0.12, y + rem - u * 1.2, w * 0.24, u * 0.7);
      ctx.restore();
    }
    // vệt loá chéo trên kính
    ctx.save();
    ctx.beginPath();
    trong(ctx);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = alpha * 0.09;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.62, y);
    ctx.lineTo(x + w * 0.86, y);
    ctx.lineTo(x + w * 0.28, y + h);
    ctx.lineTo(x + w * 0.04, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // gờ trong của viền
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    trong(ctx);
    ctx.strokeStyle = 'rgba(70, 58, 84, .8)';
    ctx.lineWidth = Math.max(1.5, u * 0.35);
    ctx.stroke();
    ctx.restore();
    S.vien(ctx, R, ngoai, alpha * 0.55, 0.6);
  }

  /* ── Bố cục ─────────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* ĐẢO MÂY: ảnh vòm đứng trên một đảo mây nổi (khối đá treo dưới mây), bồng bềnh; tên đôi bên dưới. */
    'dao-may': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = P ? W * 0.66 : H * 0.5;
      var h = w * 1.24;
      var cx = W / 2;
      var y = (P ? H * 0.12 : H * 0.07) + bong(R, lt, 1, 0.7);
      var day = y + h + w * 0.12;
      // khối đá treo dưới đảo mây
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.62, day - u);
      ctx.lineTo(cx + w * 0.6, day - u);
      ctx.lineTo(cx + w * 0.34, day + w * 0.12);
      ctx.lineTo(cx + w * 0.16, day + w * 0.2);
      ctx.lineTo(cx + w * 0.04, day + w * 0.3);
      ctx.lineTo(cx - w * 0.1, day + w * 0.22);
      ctx.lineTo(cx - w * 0.3, day + w * 0.15);
      ctx.closePath();
      var gr = ctx.createLinearGradient(0, day, 0, day + w * 0.3);
      gr.addColorStop(0, '#3e3658');
      gr.addColorStop(1, '#1c1a32');
      ctx.fillStyle = gr;
      ctx.fill();
      ctx.restore();
      S.saoVien(ctx, R, cx, y + h * 0.45, w * 0.78, h * 0.6, lt, 3, a * 0.6, 6);
      S.khung(ctx, R, s.slots[0], vom(cx - w / 2, y, w, h), cx - w / 2, y, w, h, lt, dur, a, 0.9);
      may(ctx, R, cx, day, w * 1.5, w * 0.2, lt, a, 11);
      // hai cụm mây nhỏ trôi hai bên
      var troi = Math.sin(lt * 0.25) * u * 2;
      may(ctx, R, cx - w * (P ? 0.55 : 1.05) + troi, y + h * (P ? 0.08 : 0.55), w * 0.42, w * 0.11, lt, a * 0.85, 5);
      may(ctx, R, cx + w * (P ? 0.58 : 1.1) - troi, y + h * (P ? 0.25 : 0.3), w * 0.36, w * 0.1, lt, a * 0.85, 8);
      tenNem(ctx, R, W / 2, P ? day + w * 0.42 + u * 3 : H * 0.925, lt, dur, 1.4);
    },

    /* CỔNG TRỜI: cổng gỗ mái cong trên mỏm đá đỉnh núi, ảnh trong lòng cổng, nắng toả sau lưng, dải vải bay; tên đôi. */
    'cong-troi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var w = P ? W * 0.6 : H * 0.42;
      var h = w * 1.28;
      var cx = W / 2;
      var y = P ? H * 0.15 : H * 0.2;
      var x = cx - w / 2;
      var cot = u * 2.2;
      var day = y + h;
      tiaNang(ctx, R, cx, y + h * 0.45, w * 0.3, Math.max(w, h) * 1.25, 16, lt, a * 0.9, 0.08);
      S.quang(ctx, R, cx, y + h * 0.45, h * 1.1, a * 0.8);
      // mỏm đá đỉnh núi dưới chân cổng: mặt bằng ở `day`, hai sườn lởm chởm đổ xuống tới B
      // mỏm đá tan dần xuống biển mây (gradient trong suốt ở đáy) + vài nét gờ đá bắt nắng
      var B = Math.min(H, day + w * 0.6);
      var dd = B - day;
      var ngang = P ? 0.78 : 1;
      var dinh = [-1.45, 1, -1.05, 0.45, -0.9, 0.3, -0.7, 0.05, -0.62, 0, 0.6, 0, 0.74, 0.1, 0.95, 0.28, 1.12, 0.5, 1.5, 1];
      ctx.save();
      ctx.globalAlpha = a;
      ctx.beginPath();
      for (var k = 0; k < dinh.length; k += 2) ctx.lineTo(cx + dinh[k] * w * ngang, day + dinh[k + 1] * dd);
      ctx.closePath();
      var gr = ctx.createLinearGradient(0, day, 0, B);
      gr.addColorStop(0, '#4a3f62');
      gr.addColorStop(0.6, 'rgba(34, 30, 60, .9)');
      gr.addColorStop(1, 'rgba(34, 30, 60, 0)');
      ctx.fillStyle = gr;
      ctx.fill();
      ctx.strokeStyle = 'rgba(' + DAO + ', .6)';
      ctx.lineWidth = Math.max(1, u * 0.16);
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (k = 4; k < 16; k += 2) ctx.lineTo(cx + dinh[k] * w * ngang, day + dinh[k + 1] * dd);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(' + DAO + ', .22)';
      ctx.beginPath();
      [[-0.5, 0.15, -0.7, 0.6], [-0.15, 0.1, -0.3, 0.75], [0.3, 0.12, 0.45, 0.7], [0.62, 0.2, 0.9, 0.62]].forEach(function (g) {
        ctx.moveTo(cx + g[0] * w * ngang, day + g[1] * dd);
        ctx.lineTo(cx + g[2] * w * ngang, day + g[3] * dd);
      });
      ctx.stroke();
      ctx.restore();
      S.anh(ctx, R, s.slots[0], vom(x, y, w, h), x, y, w, h, lt, dur, a);
      S.vien(ctx, R, vom(x, y, w, h), a * 0.8, 0.7);
      // cột, xà, mái
      go(ctx, R, x - cot * 1.3, y - u * 4, cot, h + u * 4, a, false);
      go(ctx, R, x + w + cot * 0.3, y - u * 4, cot, h + u * 4, a, false);
      go(ctx, R, x - cot * 2.4, y - u * 3.4, w + cot * 4.8, u * 1.3, a, true);
      maiCong(ctx, R, cx, y - u * 6.4, w + cot * 9, u * 1.9, a);
      daiVai(ctx, R, x - cot * 2, y - u * 2.2, h * 0.32, lt, a * 0.9, '#d8404a', 1);
      daiVai(ctx, R, x - cot * 1.2, y - u * 2.2, h * 0.26, lt, a * 0.9, '#f0b040', 2.5);
      daiVai(ctx, R, x + w + cot * 1.6, y - u * 2.2, h * 0.3, lt, a * 0.9, '#f0b040', 4);
      daiVai(ctx, R, x + w + cot * 2.3, y - u * 2.2, h * 0.24, lt, a * 0.9, '#d8404a', 5.5);
      // mây vờn chân cổng
      var troi = Math.sin(lt * 0.3) * u * 1.5;
      may(ctx, R, cx - w * 0.95 * ngang + troi, day + dd * 0.62, w * 0.95 * ngang, w * 0.17, lt, a, 21);
      may(ctx, R, cx + w * ngang - troi, day + dd * 0.72, w * 0.9 * ngang, w * 0.15, lt, a, 27);
      tenNem(ctx, R, W / 2, P ? B + u * 3 : H * 0.925, lt, dur, 1.6);
    },

    /* CỬA SỔ MÁY BAY: hai ô cửa sổ máy bay, rèm nhựa lần lượt kéo lên lộ ảnh (khổ dọc: trên dưới). */
    'cua-so-bay': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var h = P ? H * 0.37 : H * 0.66;
        var w = h * 0.72;
        var cx = P ? W / 2 : W * (i ? 0.69 : 0.31);
        var cy = P ? H * (i ? 0.73 : 0.27) : H * 0.48;
        cy += bong(R, lt, i * 2.3, 0.35);
        var mo = K.easeInOut((lt - 0.45 - i * 0.4) / 1.4);
        cuaSo(ctx, R, slot, cx, cy, w, h, lt, dur, S.hien(lt, dur, i * 0.18), mo);
      });
    },

    /* CẦU VỒNG: cầu vồng vòm hiện dần, ba ảnh tròn trên vòm, mây ôm hai chân. */
    'cau-vong': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var ve = K.easeInOut((lt - 0.3) / 1.6);
      var tam = P ? [[W / 2, H * 0.26, W * 0.27], [W * 0.3, H * 0.6, W * 0.185], [W * 0.7, H * 0.6, W * 0.185]]
        : [[W / 2, H * 0.36, H * 0.25], [W * 0.21, H * 0.57, H * 0.21], [W * 0.79, H * 0.57, H * 0.21]];
      var ccx = W / 2;
      var ccy = P ? H * 0.8 : H * 1.02;
      var rv = P ? W * 0.4 : W * 0.43;
      var band = u * (P ? 1.3 : 1.5);
      cauVong(ctx, R, ccx, ccy, rv + band * 3, (P ? H * 0.52 : rv) + band * 3, band, PI * 1.02, PI * 1.98, a, ve);
      S.saoVien(ctx, R, W / 2, P ? H * 0.42 : H * 0.48, P ? W * 0.45 : W * 0.4, P ? H * 0.22 : H * 0.36, lt, 31, a * 0.6, 7);
      tam.forEach(function (t, i) {
        var cy = t[1] + bong(R, lt, i * 1.7, 0.5);
        var r = t[2];
        S.khung(ctx, R, s.slots[i], S.tron(t[0], cy, r), t[0] - r, cy - r, r * 2, r * 2, lt, dur, S.hien(lt, dur, i * 0.15), 0.85);
      });
      // mây ôm hai chân cầu vồng
      var chan = P ? H * 0.8 : H * 0.95;
      may(ctx, R, ccx - rv, chan, P ? W * 0.42 : W * 0.24, P ? W * 0.12 : H * 0.15, lt, a, 41);
      may(ctx, R, ccx + rv, chan, P ? W * 0.42 : W * 0.24, P ? W * 0.12 : H * 0.15, lt, a, 47);
    },

    /* TẦNG MÂY: bốn ảnh trên bốn tầng mây xếp bậc so le, mỗi tầng mây ôm mép dưới ảnh. */
    'tang-may': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var w = P ? W * 0.4 : W * 0.185;
        var h = w * (P ? 1.22 : 1.26);
        var cx = P ? W * (i % 2 ? 0.72 : 0.28) : W * (0.14 + i * 0.24);
        var cy = P ? H * (i < 2 ? 0.27 : 0.65) + (i % 2 ? H * 0.04 : 0) : H * (i % 2 ? 0.4 : 0.52);
        cy += bong(R, lt, i * 1.3, 0.5);
        var x = cx - w / 2;
        var y = cy - h / 2;
        var a = S.hien(lt, dur, i * 0.14);
        S.khung(ctx, R, slot, boGoc(x, y, w, h, u * 1.6), x, y, w, h, lt, dur, a, 0.75);
        may(ctx, R, cx + (i % 2 ? u : -u), y + h + w * 0.14, w * 1.35, w * 0.2, lt, a, 50 + i * 7);
      });
    },

    /* MẶT TRỜI MỌC: ảnh tròn lớn là mặt trời đang lên (tia nắng quay chậm), bốn ảnh tròn nhỏ trên bốn đỉnh núi. */
    'mat-troi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a = S.hien(lt, dur);
      var len = K.easeOut((lt - 0.2) / 2.2);
      var rs = P ? W * 0.29 : H * 0.27;
      var sx = W / 2;
      var sy = (P ? H * 0.27 : H * 0.4) + (1 - len) * u * 4;
      tiaNang(ctx, R, sx, sy, rs * 1.02, rs * 2.15, 20, lt, a, 0.07);
      S.khung(ctx, R, s.slots[0], S.tron(sx, sy, rs), sx - rs, sy - rs, rs * 2, rs * 2, lt, dur, a, 1.1);
      // vầng nắng quanh mặt trời
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a * 0.5;
      ctx.strokeStyle = 'rgba(' + NANG + ', .7)';
      ctx.lineWidth = Math.max(1, u * 0.2);
      ctx.beginPath();
      ctx.arc(sx, sy, rs * 1.12 + Math.sin(lt * 1.2) * u * 0.3, 0, TAU);
      ctx.stroke();
      ctx.restore();
      var nho = P ? [[0.25, 0.6], [0.75, 0.6], [0.25, 0.81], [0.75, 0.81]] : [[0.12, 0.5], [0.3, 0.64], [0.7, 0.64], [0.88, 0.5]];
      var rn = P ? W * 0.15 : H * 0.135;
      nho.forEach(function (p, i) {
        var slot = s.slots[i + 1];
        var cx = W * p[0];
        var cy = H * p[1] + bong(R, lt, i * 2.1, 0.4);
        var an = S.hien(lt, dur, 0.2 + i * 0.12);
        // đỉnh núi đỡ ảnh
        nui(ctx, R, cx, cy + rn * 0.6, rn * 3.4, cy + rn * 2.4, an, i * 5);
        S.khung(ctx, R, slot, S.tron(cx, cy, rn), cx - rn, cy - rn, rn * 2, rn * 2, lt, dur, an, 0.7);
        may(ctx, R, cx, cy + rn * 2.45, rn * 2.9, rn * 0.55, lt, an, 60 + i * 5);
      });
    },

    /* MÂY TRÔI: sáu ảnh bo góc lơ lửng, mỗi ảnh ngồi trên một cụm mây, cả cụm trôi ngang rất chậm. */
    'bong-may': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      s.slots.forEach(function (slot, i) {
        var cot = P ? i % 2 : i % 3;
        var hang = P ? Math.floor(i / 2) : Math.floor(i / 3);
        var w = P ? W * 0.38 : W * 0.22;
        var h = P ? H * 0.2 : H * 0.33;
        var cx = P ? W * (cot ? 0.72 : 0.28) : W * (0.19 + cot * 0.31);
        var cy = P ? H * (0.16 + hang * 0.31) : H * (0.25 + hang * 0.46);
        // so le nhẹ + trôi ngang chậm (hàng chẵn sang phải, hàng lẻ sang trái)
        cy += (cot % 2 ? u * 1.4 : -u * 1.4) + bong(R, lt, i * 1.9, 0.4);
        cx += Math.sin(lt * 0.22 + hang * PI) * u * 1.2;
        var x = cx - w / 2;
        var y = cy - h / 2;
        var a = S.hien(lt, dur, i * 0.1);
        S.khung(ctx, R, slot, boGoc(x, y, w, h, u * 1.4), x, y, w, h, lt, dur, a, 0.65);
        may(ctx, R, cx, y + h + w * 0.12, w * 1.2, w * 0.17, lt, a, 80 + i * 9);
      });
    }
  };

  S.dinh('bien-may', {
    effect: 'bien-may',
    mau: [DAO, HONG, KEM],
    nen: ['#1a1838', '#4a2c56', '#e09a8a'],
    layouts: LAYOUTS,
    theme: {
      ink: '#fffaf2',
      inkSoft: '#f2e2d2',
      accent: '#ffc8a0',
      accentDeep: '#ffd6b0',
      line: '255, 200, 168',
      metal: [[0, '#fff8ee'], [0.32, '#ffd6b8'], [0.62, '#f09aa8'], [1, '#fff2e4']],
      shine: '255, 240, 226',
      textGlow: 'rgba(238, 122, 150, .42)',
      textHalo: 'rgba(24, 18, 46, .9)',
      paper: '#2a2240',
      paperStroke: 'rgba(255, 200, 168, .5)',
      printRadius: 0.5,
      blank: '#2c2444',
      blankLine: '255, 200, 168',
      blankText: '255, 244, 232',
      blankLabel: '240, 220, 210',
      shadow: 'rgba(14, 10, 30, .8)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'arch',
      vignette: '14, 12, 34',
      wash: '30, 22, 54'
    }
  });
})(window);
