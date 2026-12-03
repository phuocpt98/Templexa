/*
 * Mẫu cưới "Song Hỷ vàng kim" (song-hy) — user đặt hàng 2026-10-07 kèm ảnh mẫu.
 *
 * Nét riêng: LỤA ĐỎ SON phủ kín khung, gấp thành những nếp lớn mềm, mặt lụa có ánh satin trượt
 * chậm dọc sống nếp; chính giữa là chữ SONG HỶ (囍) vẽ bằng NÉT CỌ DÀY, dát vàng lá — mép nét hơi
 * sờn, trong lòng nét có vệt vàng sáng tối không đều, và một vệt sáng kim quét ngang rất chậm.
 * Lác đác bụi vàng bay lên.
 *
 * ⚠️ Kho đã có bốn mẫu đỏ (chu-hy · co-dien-do · cua-hy · lua-do). Mẫu này KHÁC ở chỗ nền là LỤA
 *    CHỤP THẬT (nếp gấp lớn, bóng satin) chứ không phải nền phẳng có hoa văn, và chữ Hỷ là NÉT CỌ
 *    dát vàng chứ không phải huy hiệu có viền. Đừng "sửa cho giống mấy mẫu đỏ kia".
 *
 * ⚠️ Chữ 囍 phải TỰ VẼ BẰNG ĐƯỜNG — không được trông chờ máy khách có phông chữ Hán. Máy không có
 *    phông thì fillText ra ô vuông rỗng, mà chẳng lỗi nào nổ ra.
 * ⚠️ Họ SLIDE ẢNH (quiet) để ẢNH ở giữa khung, nên chữ Hỷ phải mờ hẳn đi thành hình chìm.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải khớp màn chiếu.
 * ⚠️ Nền TỐI (đỏ sẫm): chữ trắng kem, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var QUET = 2.6;         // một lượt sáng kim quét qua chữ Hỷ khi chuyển cảnh: 2,6 giây

  var DO_SAU = '#3c0508';
  var DO = '#8e1114';
  var DO_SANG = '#b8241d';

  // Vàng lá: tối → sáng → tối, lặp lại cho ra cảm giác kim loại chứ không phải màu vàng phẳng
  var VANG = [
    [0, '#7a5216'], [0.14, '#d8ae55'], [0.27, '#fbf0c8'], [0.4, '#d2a343'],
    [0.56, '#f7e4a4'], [0.72, '#c08f2c'], [0.86, '#f0d78f'], [1, '#8a5f1d']
  ];

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // ── Chữ SONG HỶ ───────────────────────────────────────────────────────────

  /**
   * NÉT: thanh đặc, phình nhẹ ở giữa rồi thon dần về hai đầu — dáng nét của CON TRIỆN khắc gỗ.
   *
   * ⚠️ Bản đầu (2026-10-07) vẽ "nét cọ" bằng hai đường cong rung + mép khoét lỗ chỗ. User xem rồi
   *    bảo "không đẹp" (2026-10-14), và soi ảnh thì đúng: mép rung làm nét thành khối gỗ sứt sẹo,
   *    bốn góc chữ 口 không khép kín, cả chữ đọc ra một đống thanh ngang lổn nhổn. Chữ Hán ở khổ
   *    LỚN mà lại NẰM SAU chữ Việt thì phải HÌNH HỌC SẠCH: nét thẳng, góc vuông khép kín, hai nửa
   *    cân nhau. Mờ đi rồi thì nét sạch vẫn đọc được, còn nét sứt sẹo thành ra vệt bẩn.
   */
  function net(g, x0, y0, x1, y1, day, thon) {
    var dx = x1 - x0;
    var dy = y1 - y0;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len;
    var uy = dy / len;
    var nx = -uy;
    var ny = ux;
    /* `thon` > 0: hai đầu THON lại. `thon` < 0: hai đầu LOE ra — dáng "tằm đầu én đuôi" của chữ
       triện, dành cho mấy vạch dài nhất. Chính chỗ loe này làm chữ có nét bút chứ không phải que. */
    var dau = day * (1 - (thon == null ? 0.16 : thon)) / 2;   // nửa bề dày ở hai đầu
    var giua = day / 2;                                        // nửa bề dày ở bụng nét
    var mx = x0 + dx * 0.5;
    var my = y0 + dy * 0.5;
    g.beginPath();
    g.moveTo(x0 + nx * dau, y0 + ny * dau);
    g.quadraticCurveTo(mx + nx * giua, my + ny * giua, x1 + nx * dau, y1 + ny * dau);
    g.lineTo(x1 - nx * dau, y1 - ny * dau);
    g.quadraticCurveTo(mx - nx * giua, my - ny * giua, x0 - nx * dau, y0 - ny * dau);
    g.closePath();
    g.fill();
  }

  /**
   * Bộ 口: một VÒNG CHỮ NHẬT liền (hình ngoài trừ hình trong), nên bốn góc luôn khép kín.
   * ⚠️ Vẽ bằng bốn nét rời như bản cũ là góc nào cũng hở một khe hoặc chồng lên nhau một cục.
   */
  function o(g, x0, y0, x1, y1, day) {
    g.beginPath();
    g.rect(x0, y0, x1 - x0, y1 - y0);
    g.rect(x0 + day, y0 + day, Math.max(0, x1 - x0 - day * 2), Math.max(0, y1 - y0 - day * 2));
    g.fill('evenodd');
  }

  /**
   * MỘT chữ 喜 trong ô (ox, oy, rong, cao) — đủ sáu bộ, đúng thứ tự trên xuống:
   *   一 丨 一  (士)  ·  口 nhỏ  ·  丷  ·  一 dài (eo chữ)  ·  口 lớn
   * `bo` = true thì BỎ hai vạch dài nhất (vạch trên cùng và eo chữ) — hai vạch ấy được vẽ
   * LIỀN MỘT MẠCH qua cả hai nửa, đó chính là thứ làm chữ Song Hỷ đọc ra MỘT biểu tượng
   * chứ không phải hai chữ đứng cạnh nhau.
   * ⚠️ Bản cũ thiếu hẳn bộ 丷 nên phần giữa chữ trống hoác, nhìn mất cân.
   */
  function chuHy(g, ox, oy, rong, cao, day, bo) {
    var X = function (k) { return ox + k * rong; };
    var Y = function (k) { return oy + k * cao; };
    if (!bo) net(g, X(0.02), Y(0.075), X(0.98), Y(0.075), day * 1.06);
    net(g, X(0.5), Y(0.08), X(0.5), Y(0.235), day * 0.92, 0.1);
    net(g, X(0.185), Y(0.235), X(0.815), Y(0.235), day * 0.98);
    o(g, X(0.235), Y(0.305), X(0.765), Y(0.475), day * 0.84);
    /* 丷: hai nét ngắn chụm đầu, nghiêng ra hai bên. ⚠️ Để mảnh quá thì mờ đi là mất hẳn, phần
       giữa chữ lại trống hoác như bản cũ — phải gần bằng nét thường. */
    net(g, X(0.415), Y(0.515), X(0.325), Y(0.595), day * 0.88, 0.12);
    net(g, X(0.585), Y(0.515), X(0.675), Y(0.595), day * 0.88, 0.12);
    if (!bo) net(g, X(0.0), Y(0.64), X(1.0), Y(0.64), day * 1.18);
    /* Hai nửa phải SÁT nhau: để hở nhiều thì đọc ra hai chữ 喜 đứng cạnh, mất dáng một biểu tượng. */
    o(g, X(0.15), Y(0.705), X(0.85), Y(0.965), day * 0.94);
  }

  /**
   * Chữ SONG HỶ dát vàng, dựng sẵn một lần.
   * Trả về { canvas, w, h } — vẽ bằng drawImage nên mỗi khung hình gần như không tốn gì.
   */
  function buildHy(px, rand) {
    var w = Math.round(px);
    var h = Math.round(px * 0.98);
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var day = px * 0.046;
    var i;

    // ── 1. hình chữ (mặt nạ đặc) ──
    g.fillStyle = '#000';
    /* ⚠️ ĐỢT 2: đã BỎ vòng tròn bao quanh. Vòng ấy cắt ngang hai vạch dài và trùm lên hai chữ 口
       dưới, nhìn như vẽ hỏng — mà muốn nó không cắt thì phải thu chữ lại quá nhỏ. Chữ Song Hỷ
       đứng một mình, sạch nét, vẫn ra dáng mảnh cắt giấy dán tường. */
    var vanh = px * 0.015;
    var top = h * 0.015;
    var caoChu = h * 0.97;
    var rongChu = w - vanh * 2;
    var nua = rongChu / 2;
    /* Hai nửa SÁT NHAU (không chừa khe): vạch trên và eo chữ vẽ liền qua cả hai nửa ngay dưới đây,
       có khe là hai vạch ấy đứt đoạn và mất luôn cái dáng "một biểu tượng". */
    chuHy(g, vanh, top, nua, caoChu, day, true);
    chuHy(g, vanh + nua, top, nua, caoChu, day, true);
    /* Hai vạch dài chạy LIỀN qua cả hai nửa, hai đầu LOE ra (thon âm) — đây là hai nét dài nhất
       nên cũng là chỗ mắt đọc ra "chữ viết" hay "thanh gỗ". */
    net(g, vanh + rongChu * 0.008, top + caoChu * 0.075, vanh + rongChu * 0.992, top + caoChu * 0.075,
      day * 1.02, -0.26);
    net(g, vanh - px * 0.01, top + caoChu * 0.64, vanh + rongChu + px * 0.01, top + caoChu * 0.64,
      day * 1.14, -0.3);

    // ── 3. tô vàng lá vào trong hình ──
    g.globalCompositeOperation = 'source-in';
    var grad = g.createLinearGradient(0, 0, w * 0.35, h);
    for (i = 0; i < VANG.length; i++) grad.addColorStop(VANG[i][0], VANG[i][1]);
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    /* ── 4. VÁT CẠNH: chép lại chính hình chữ, lệch lên một chút = mép sáng, lệch xuống = mép tối.
       Nét vàng vì thế có bề dày như lá vàng dán nổi, mà không cần một vệt xước nào. */
    var mat = E.makeCanvas(w, h);
    var mg = mat.getContext('2d');
    mg.drawImage(c, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = 0.5;
    g.drawImage(mat, -day * 0.16, -day * 0.2);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-atop';
    var sang = g.createLinearGradient(0, 0, 0, h);
    sang.addColorStop(0, 'rgba(255, 246, 208, .34)');
    sang.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
    sang.addColorStop(0.62, 'rgba(96, 60, 12, .22)');
    sang.addColorStop(1, 'rgba(255, 240, 196, .26)');
    g.fillStyle = sang;
    g.fillRect(0, 0, w, h);

    // ── 5. vân vàng: mảng sáng tối loang nhẹ như lá vàng dán tay ──
    for (i = 0; i < 46; i++) {
      var vx = rand() * w;
      var vy = rand() * h;
      var vr = px * (0.02 + rand() * 0.05);
      var la = rand() > 0.5;
      var vg = g.createRadialGradient(vx, vy, 0, vx, vy, vr);
      vg.addColorStop(0, la ? 'rgba(255, 250, 222, .22)' : 'rgba(92, 58, 12, .18)');
      vg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = vg;
      g.fillRect(vx - vr, vy - vr, vr * 2, vr * 2);
    }
    g.globalCompositeOperation = 'source-over';
    return { canvas: c, w: w, h: h };
  }

  // ── Lụa ───────────────────────────────────────────────────────────────────

  /**
   * Tấm lụa đỏ.
   *
   * ⚠️ Lượt dựng đầu vẽ bằng các DẢI THẲNG chạy suốt khung: ra đúng cái rèm sân khấu kẻ sọc, mấy
   *    sống nếp thành ra vệt xước. Lụa thật không có đường thẳng nào.
   * Cách làm đúng: dựng một TRƯỜNG NẾP (cộng vài sóng sin lệch hướng) ở độ phân giải thấp, lấy
   * `abs(sin())` để ra SỐNG NẾP sắc, rồi tô màu theo độ cao và đánh bóng theo độ dốc. Phóng to lên
   * bằng drawImage là mép tự mềm — vừa giống lụa thật vừa rẻ (chỉ tính một lần).
   */
  function buildSilk(w, h, rand) {
    var sw = Math.max(72, Math.round(w / 5));
    var sh = Math.max(72, Math.round(h / 5));
    var c = E.makeCanvas(sw, sh);
    var g = c.getContext('2d');
    var img = g.createImageData(sw, sh);
    var d = img.data;
    var i;

    // Sóng nghiêng hẳn về chiều dọc (lụa buông xuống) nhưng không sóng nào song song sóng nào
    var song = [];
    for (i = 0; i < 9; i++) {
      var goc = (rand() - 0.5) * 1.1 + (i % 2 ? 0.35 : -0.3);
      var tan = 2.2 + rand() * 7 + i * 2.6;
      song.push({
        a: 1 / (1 + i * 0.62),
        fx: Math.cos(goc) * tan * 1.4,
        fy: Math.sin(goc) * tan * 0.55,
        ph: rand() * TAU
      });
    }

    function truong(nx, ny) {
      var v = 0;
      for (var k = 0; k < song.length; k++) {
        var sg = song[k];
        v += sg.a * Math.sin(sg.fx * nx + sg.fy * ny + sg.ph);
      }
      return v;
    }

    // ba chặng màu: đáy nếp -> mặt lụa -> sống nếp bắt sáng
    var M0 = [68, 6, 10];
    var M1 = [168, 22, 24];
    var M2 = [232, 74, 52];
    var buoc = 1 / sw;

    for (var y = 0; y < sh; y++) {
      var ny = y / sh;
      for (var x = 0; x < sw; x++) {
        var nx = x / sw;
        var v = truong(nx, ny);
        // sống nếp: đỉnh nhọn, lòng nếp thoải
        var cao = 1 - Math.abs(Math.sin(v * 1.35));
        var muc = Math.pow(cao, 1.45);
        // độ dốc ngang -> ánh satin chỉ nằm trên sườn nếp
        var doc = (truong(nx + buoc, ny) - truong(nx - buoc, ny)) * 0.8;
        var bong = Math.pow(Math.max(0, 1 - Math.abs(doc) * 1.6), 6) * cao;

        var r, gg2, b;
        if (muc < 0.55) {
          var k1 = muc / 0.55;
          r = M0[0] + (M1[0] - M0[0]) * k1;
          gg2 = M0[1] + (M1[1] - M0[1]) * k1;
          b = M0[2] + (M1[2] - M0[2]) * k1;
        } else {
          var k2 = (muc - 0.55) / 0.45;
          r = M1[0] + (M2[0] - M1[0]) * k2;
          gg2 = M1[1] + (M2[1] - M1[1]) * k2;
          b = M1[2] + (M2[2] - M1[2]) * k2;
        }
        // ánh satin: ngả hồng cam chứ không trắng, không thì lụa hoá vải bóng nhựa
        r += bong * 78;
        gg2 += bong * 42;
        b += bong * 32;

        var o = (y * sw + x) * 4;
        d[o] = r > 255 ? 255 : r;
        d[o + 1] = gg2 > 255 ? 255 : gg2;
        d[o + 2] = b > 255 ? 255 : b;
        d[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);

    // phóng lên đúng khổ khung: mép nếp mềm hẳn ra, đúng chất lụa
    var big = E.makeCanvas(w, h);
    var bg = big.getContext('2d');
    bg.imageSmoothingEnabled = true;
    if (bg.imageSmoothingQuality) bg.imageSmoothingQuality = 'high';
    bg.drawImage(c, 0, 0, w, h);
    // tối dần xuống đáy cho lụa có chiều sâu
    var sau = bg.createLinearGradient(0, 0, w * 0.25, h);
    sau.addColorStop(0, 'rgba(26, 1, 4, .2)');
    sau.addColorStop(0.45, 'rgba(26, 1, 4, 0)');
    sau.addColorStop(1, 'rgba(22, 1, 3, .34)');
    bg.fillStyle = sau;
    bg.fillRect(0, 0, w, h);
    return big;
  }

  E.define('song-hy', {
    dropDuration: 1.2,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      s.silk = buildSilk(Math.round(w), Math.round(h), rand);

      // Chữ Hỷ: khổ dọc thì thu nhỏ lại vì còn phải chừa chỗ cho chữ bên trên dưới
      var px = Math.round(Math.min(w, h) * (s.portrait ? 0.62 : 0.56));
      s.hy = buildHy(px, rand);

      // Bụi vàng bay lên
      var bui = [];
      var soBui = Math.round((s.portrait ? 26 : 40) * (0.5 + s.density * 0.5));
      for (i = 0; i < soBui; i++) {
        bui.push({
          x: rand(), pha: rand() * TAU,
          toc: 0.012 + rand() * 0.03,         // vòng đời tính theo t nên không cộng dồn
          bien: 0.01 + rand() * 0.035,
          r: 0.3 + rand() * 1.1,
          mo: 0.25 + rand() * 0.55
        });
      }
      s.bui = bui;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;

      // nhịp chuyển cảnh: 0 -> 1 -> 0 trong QUET giây
      var quet = -1;
      for (i = 0; i < ev.drops.length; i++) {
        var q = (t - ev.drops[i]) / QUET;
        if (q >= 0 && q < 1) quet = Math.max(quet, q);
      }
      var manh = quet >= 0 ? Math.sin(quet * Math.PI) : 0;

      // ── lụa: thở rất chậm để mặt lụa không chết cứng ──
      var tho = 1 + Math.sin(t * 0.09) * 0.016;
      var dx = Math.sin(t * 0.07) * u * 0.8;
      var dy = Math.cos(t * 0.055) * u * 0.6;
      ctx.drawImage(s.silk, w / 2 - w * tho / 2 + dx, h / 2 - h * tho / 2 + dy, w * tho, h * tho);

      // ── ánh satin trượt dọc mặt lụa ──
      var sp = ((t * 0.045) % 1 + 1) % 1;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(w * (sp * 1.8 - 0.4), h / 2);
      ctx.rotate(-0.35);
      var sat = ctx.createLinearGradient(-w * 0.22, 0, w * 0.22, 0);
      sat.addColorStop(0, 'rgba(255, 160, 130, 0)');
      sat.addColorStop(0.5, 'rgba(255, 176, 146, ' + (0.045 + manh * 0.045) + ')');
      sat.addColorStop(1, 'rgba(255, 160, 130, 0)');
      ctx.fillStyle = sat;
      ctx.fillRect(-w * 0.22, -h, w * 0.44, h * 2);
      ctx.restore();

      /* ── chữ SONG HỶ chìm ──
         ⚠️ CHỈ CÒN Ở HỌ SLIDE ẢNH (quiet), mờ 11% sau ảnh. Màn thông tin BỎ HẲN (user 2026-10-27: "bỏ chữ hỷ chìm
         đi") — tên cô dâu chú rể nằm đè lên nó, dù đã hạ còn 30% (2026-10-14) vẫn rối mắt. */
      if (s.quiet) {
        var hy = s.hy;
        ctx.save();
        ctx.globalAlpha = 0.11;
        ctx.drawImage(hy.canvas, w / 2 - hy.w / 2, h * 0.5 - hy.h / 2);
        ctx.restore();
      }

      /* ── CHUYỂN CẢNH (màn thông tin): một VỆT KIM QUANG lướt chéo qua mặt lụa — thay cho vệt sáng quét qua nét chữ
         Hỷ trước đây. Dải sáng vàng mềm, có lõi mảnh sáng hơn; độ mạnh `manh` lên từ 0 và về 0 (sin) nên không giật. */
      if (!s.quiet && manh > 0.01) {
        var vx = (quet * 1.6 - 0.3) * (w + h * 0.6);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(vx, h / 2);
        ctx.rotate(-0.5);
        var bw = Math.max(w, h) * 0.2;
        var kim = ctx.createLinearGradient(-bw, 0, bw, 0);
        kim.addColorStop(0, 'rgba(255, 200, 120, 0)');
        kim.addColorStop(0.42, 'rgba(255, 210, 140, .16)');
        kim.addColorStop(0.5, 'rgba(255, 240, 200, .34)');
        kim.addColorStop(0.58, 'rgba(255, 210, 140, .16)');
        kim.addColorStop(1, 'rgba(255, 200, 120, 0)');
        ctx.globalAlpha = Math.min(1, manh * s.burst);   // globalAlpha > 1 bị trình duyệt BỎ QUA (giữ giá trị cũ)
        ctx.fillStyle = kim;
        ctx.fillRect(-bw, -Math.max(w, h), bw * 2, Math.max(w, h) * 2);
        ctx.restore();
      }

      // ── bụi vàng bay lên ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.bui.length; i++) {
        var b = s.bui[i];
        var p = ((t * b.toc + b.pha / TAU) % 1 + 1) % 1;      // 0 đáy -> 1 đỉnh
        var bxx = (b.x + Math.sin(p * TAU * 1.6 + b.pha) * b.bien) * w;
        var byy = (1.05 - p * 1.1) * h;
        var mo = b.mo * Math.sin(p * Math.PI) * (0.7 + manh * 0.9);
        if (mo <= 0.01) continue;
        ctx.globalAlpha = clamp01(mo);
        ctx.fillStyle = 'rgba(255, 224, 150, 1)';
        ctx.beginPath();
        ctx.arc(bxx, byy, b.r * u * 0.22 * (0.8 + manh * 0.5), 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── tối bốn mép cho chữ nổi ──
      var vig = ctx.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * 0.2,
        w / 2, h * 0.5, Math.max(w, h) * 0.82);
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(1, 'rgba(28, 1, 4, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
