/*
 * Mẫu slide ảnh sinh nhật "Mèo con đáng yêu" (sn-meo-con) — user đặt hàng 2026-10-06.
 *
 * Cả màn là một góc phòng ấm áp của lũ mèo con:
 *   - nền KEM SỮA in chìm chấm bi và dấu chân mèo, quầng nắng ấm ở giữa;
 *   - bốn chú MÈO CON bám hai mép dưới: con thì ngồi chễm chệ, con thì chỉ THÒ ĐẦU và hai chân
 *     lên khỏi mép màn — bốn màu lông khác nhau (cam vằn · trắng kem · xám · tam thể);
 *   - CUỘN LEN lăn chậm ở góc, kéo theo sợi len lượn sóng;
 *   - DẤU CHÂN mèo đi thành vệt dọc mép dưới, con mèo thò đầu thì thập thò lên xuống.
 *
 * ⚠️ Nét nhận dạng nằm ở KHUNG ẢNH: mỗi khung đều mọc HAI TAI MÈO ở mép trên và có một dấu chân
 *    nhỏ ở góc. `printDecor` được bộ khung gọi SAU khi đã bỏ cắt, nên vẽ nhô ra ngoài khung được.
 * ⚠️ Giữa khung là ẢNH: mọi thứ phải bám MÉP. Mèo bám hai góc dưới, cuộn len bám góc, dấu chân
 *    chạy dọc mép — đừng thả gì vào giữa.
 * ⚠️ Mọi chuyển động bám ĐỒNG HỒ LIÊN TỤC `R.clock` (background nhận `wall`), không bám `lt` —
 *    `lt` chạy lại từ 0 mỗi cảnh nên mèo sẽ giật về chỗ cũ ở mỗi lần chuyển.
 * ⚠️ Nền SÁNG: chữ nâu ấm, textHalo là nệm KEM — ngược hẳn mấy mẫu nền tối.
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var TAU = K.TAU;

  var NEN = '#fff6ec';
  var NEN_AM = '#ffe6d2';
  var INK = '#6b4a3a';
  var INK_SOFT = '#9a7460';
  var HONG = '#f08ca0';
  var HONG_NHAT = '#ffd4dd';
  var MINT = '#8fd3c4';

  // Bốn bộ lông: [lông, vằn/đốm, bụng]
  var LONG = [
    ['#f0a04b', '#d9813a', '#ffe6cc'],   // cam vằn
    ['#fbf0e4', '#ecd9c6', '#ffffff'],   // trắng kem
    ['#aab4c0', '#8d99a8', '#e8edf2'],   // xám
    ['#f6e7d4', '#5f5048', '#ffffff']    // tam thể (đốm nâu sẫm)
  ];

  var SCRIPT = '"Grandstander", cursive';
  var SANS = '"Quicksand", sans-serif';

  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  // ── Hình vẽ sẵn ───────────────────────────────────────────────────────────

  /** Hai tai mèo — dùng cho cả sprite mèo lẫn trang trí khung ảnh. */
  function veTai(g, cx, cy, rong, cao, mau, trong, vien, dayVien) {
    var i;
    for (i = -1; i <= 1; i += 2) {
      var tx = cx + i * rong * 0.62;
      g.fillStyle = mau;
      g.beginPath();
      g.moveTo(tx - rong * 0.42, cy + cao * 0.26);
      g.quadraticCurveTo(tx - rong * 0.3, cy - cao * 0.82, tx + rong * 0.34, cy - cao * 0.3);
      g.quadraticCurveTo(tx + rong * 0.46, cy + cao * 0.16, tx - rong * 0.42, cy + cao * 0.26);
      g.closePath();
      g.fill();
      if (vien) {
        g.strokeStyle = vien;
        g.lineWidth = dayVien || 1;
        g.stroke();
      }
      if (trong) {
        g.fillStyle = trong;
        g.beginPath();
        g.moveTo(tx - rong * 0.2, cy + cao * 0.1);
        g.quadraticCurveTo(tx - rong * 0.14, cy - cao * 0.44, tx + rong * 0.16, cy - cao * 0.14);
        g.quadraticCurveTo(tx + rong * 0.2, cy + cao * 0.04, tx - rong * 0.2, cy + cao * 0.1);
        g.closePath();
        g.fill();
      }
    }
  }

  /** Mặt mèo: mắt nhắm cong hình chữ U ngược (kiểu cười), mũi tim, ria. */
  function veMat(g, cx, cy, r, mau) {
    var i;
    // mắt cười
    g.strokeStyle = '#4a3328';
    g.lineWidth = Math.max(1.4, r * 0.09);
    g.lineCap = 'round';
    for (i = -1; i <= 1; i += 2) {
      g.beginPath();
      g.arc(cx + i * r * 0.42, cy + r * 0.06, r * 0.22, Math.PI * 1.08, Math.PI * 1.92);
      g.stroke();
    }
    // má hồng
    g.fillStyle = 'rgba(240, 140, 160, .4)';
    for (i = -1; i <= 1; i += 2) {
      g.beginPath();
      g.ellipse(cx + i * r * 0.64, cy + r * 0.34, r * 0.2, r * 0.13, 0, 0, TAU);
      g.fill();
    }
    // mũi hình tim nhỏ
    g.fillStyle = HONG;
    g.beginPath();
    g.moveTo(cx, cy + r * 0.38);
    g.quadraticCurveTo(cx - r * 0.19, cy + r * 0.16, cx - r * 0.08, cy + r * 0.12);
    g.quadraticCurveTo(cx, cy + r * 0.12, cx, cy + r * 0.22);
    g.quadraticCurveTo(cx, cy + r * 0.12, cx + r * 0.08, cy + r * 0.12);
    g.quadraticCurveTo(cx + r * 0.19, cy + r * 0.16, cx, cy + r * 0.38);
    g.closePath();
    g.fill();
    // miệng chữ w
    g.strokeStyle = '#4a3328';
    g.lineWidth = Math.max(1, r * 0.055);
    g.beginPath();
    g.arc(cx - r * 0.1, cy + r * 0.46, r * 0.11, 0, Math.PI);
    g.arc(cx + r * 0.1, cy + r * 0.46, r * 0.11, 0, Math.PI);
    g.stroke();
    // ria
    g.strokeStyle = 'rgba(74, 51, 40, .5)';
    g.lineWidth = Math.max(1, r * 0.045);
    for (i = -1; i <= 1; i += 2) {
      for (var j = 0; j < 3; j++) {
        var y0 = cy + r * (0.26 + j * 0.14);
        g.beginPath();
        g.moveTo(cx + i * r * 0.46, y0);
        g.quadraticCurveTo(cx + i * r * 0.85, y0 - r * 0.06, cx + i * r * 1.12, y0 - r * (0.12 - j * 0.07));
        g.stroke();
      }
    }
    void mau;
  }

  /**
   * Chú mèo con. `dang` 0 = ngồi đủ cả thân và đuôi, 1 = chỉ THÒ ĐẦU và hai chân lên khỏi mép.
   * ⚠️ Sprite cao hơn hẳn phần thân để chừa chỗ cho TAI — tính thiếu là tai bị cắt mất sạch
   *    mà chẳng báo gì (đã vấp ở mẫu xương rồng đội nón).
   */
  function buildCat(S, mau, dang) {
    var W = S * 2.4;
    var H = dang === 1 ? S * 1.9 : S * 2.9;
    var c = K.makeCanvas(W, H);
    var g = c.getContext('2d');
    var L = LONG[mau];
    var cx = W / 2;
    var i;

    if (dang === 0) {
      // ── đuôi vòng ra bên phải ──
      g.strokeStyle = L[0];
      g.lineWidth = S * 0.3;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(cx + S * 0.6, H - S * 0.42);
      g.quadraticCurveTo(cx + S * 1.14, H - S * 0.5, cx + S * 1.0, H - S * 1.12);
      g.stroke();
      g.strokeStyle = L[1];
      g.lineWidth = S * 0.1;
      for (i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(cx + S * 1.02, H - S * (0.62 + i * 0.2), S * 0.15, -0.9, 0.9);
        g.stroke();
      }

      // ── thân ngồi: hình quả trứng bẹt ──
      g.fillStyle = L[0];
      g.beginPath();
      g.moveTo(cx - S * 0.62, H - S * 0.06);
      g.quadraticCurveTo(cx - S * 0.78, H - S * 1.1, cx, H - S * 1.22);
      g.quadraticCurveTo(cx + S * 0.78, H - S * 1.1, cx + S * 0.62, H - S * 0.06);
      g.closePath();
      g.fill();
      // bụng sáng
      g.fillStyle = L[2];
      g.beginPath();
      g.ellipse(cx, H - S * 0.42, S * 0.36, S * 0.46, 0, 0, TAU);
      g.fill();
      // hai chân trước
      g.fillStyle = L[0];
      for (i = -1; i <= 1; i += 2) {
        g.beginPath();
        g.ellipse(cx + i * S * 0.32, H - S * 0.1, S * 0.22, S * 0.13, 0, 0, TAU);
        g.fill();
      }
      g.fillStyle = HONG_NHAT;
      for (i = -1; i <= 1; i += 2) {
        g.beginPath();
        g.ellipse(cx + i * S * 0.32, H - S * 0.09, S * 0.1, S * 0.06, 0, 0, TAU);
        g.fill();
      }
    } else {
      // ── thò đầu: hai chân bám mép ──
      g.fillStyle = L[0];
      for (i = -1; i <= 1; i += 2) {
        g.beginPath();
        g.ellipse(cx + i * S * 0.62, H - S * 0.12, S * 0.26, S * 0.16, 0, 0, TAU);
        g.fill();
      }
      g.fillStyle = HONG_NHAT;
      for (i = -1; i <= 1; i += 2) {
        g.beginPath();
        g.ellipse(cx + i * S * 0.62, H - S * 0.11, S * 0.12, S * 0.07, 0, 0, TAU);
        g.fill();
      }
    }

    // ── đầu ──
    var hr = S * 0.72;
    var hy = dang === 1 ? H - S * 0.76 : H - S * 1.5;
    veTai(g, cx, hy - hr * 0.78, hr * 0.5, hr * 0.62, L[0], HONG_NHAT);
    g.fillStyle = L[0];
    g.beginPath();
    g.ellipse(cx, hy, hr, hr * 0.9, 0, 0, TAU);
    g.fill();
    // vằn trên trán
    if (mau === 0 || mau === 2) {
      g.strokeStyle = L[1];
      g.lineWidth = hr * 0.12;
      g.lineCap = 'round';
      for (i = -1; i <= 1; i++) {
        g.beginPath();
        g.moveTo(cx + i * hr * 0.26, hy - hr * 0.72);
        g.lineTo(cx + i * hr * 0.26, hy - hr * 0.42);
        g.stroke();
      }
    } else if (mau === 3) {
      // đốm tam thể
      /* ⚠️ Đốm phải nằm trên TRÁN và mé ngoài má — đặt trùng chỗ mắt là nhìn như mèo đeo mặt nạ
         (đã vấp ở lượt dựng đầu). */
      g.fillStyle = L[1];
      g.beginPath();
      g.ellipse(cx - hr * 0.46, hy - hr * 0.52, hr * 0.3, hr * 0.2, -0.35, 0, TAU);
      g.fill();
      g.beginPath();
      g.ellipse(cx + hr * 0.72, hy - hr * 0.18, hr * 0.18, hr * 0.26, 0.35, 0, TAU);
      g.fill();
    }
    veMat(g, cx, hy, hr, L[1]);
    return c;
  }

  /** Dấu chân mèo: một đệm lớn + bốn ngón. */
  function buildPaw(S, mau) {
    var c = K.makeCanvas(S, S);
    var g = c.getContext('2d');
    var i;
    g.fillStyle = mau;
    g.beginPath();
    g.ellipse(S / 2, S * 0.64, S * 0.27, S * 0.23, 0, 0, TAU);
    g.fill();
    var goc = [-0.95, -0.35, 0.35, 0.95];
    var xa = [0.33, 0.37, 0.37, 0.33];
    for (i = 0; i < 4; i++) {
      g.beginPath();
      g.ellipse(S / 2 + Math.sin(goc[i]) * S * xa[i], S * 0.3 - Math.cos(goc[i]) * S * 0.06,
        S * 0.1, S * 0.13, goc[i] * 0.5, 0, TAU);
      g.fill();
    }
    return c;
  }

  /** Cuộn len: quả cầu có các vòng quấn. */
  function buildYarn(S, mau) {
    var c = K.makeCanvas(S, S);
    var g = c.getContext('2d');
    var i;
    g.fillStyle = mau;
    g.beginPath();
    g.arc(S / 2, S / 2, S * 0.42, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, .45)';
    g.lineWidth = Math.max(1, S * 0.045);
    for (i = -2; i <= 2; i++) {
      g.beginPath();
      g.ellipse(S / 2, S / 2, S * 0.42, S * 0.16, i * 0.55, 0, TAU);
      g.stroke();
    }
    g.strokeStyle = 'rgba(0, 0, 0, .1)';
    g.lineWidth = Math.max(1, S * 0.03);
    g.beginPath();
    g.arc(S / 2, S / 2, S * 0.42, 0.6, 2.2);
    g.stroke();
    return c;
  }

  K.define('sn-meo-con', {
    ink: INK,
    inkSoft: INK_SOFT,
    accent: HONG,
    accentDeep: '#d9647c',
    line: '240, 140, 160',
    // Tên khách tô hồng đào — nền kem nên mọi nấc phải TỐI
    metal: [[0, '#f6a3b4'], [0.36, '#f08ca0'], [0.68, '#d9647c'], [1, '#f49ab0']],
    shine: '255, 212, 221',
    // Nền SÁNG → nệm sau chữ phải SÁNG, đặt nệm tối là ra viền bẩn quanh từng chữ
    textHalo: 'rgba(255, 250, 242, .68)',
    paper: '#fffaf3',
    paperStroke: 'rgba(154, 116, 96, .4)',
    printRadius: 3.2,

    /* ⚠️ NÉT NHẬN DẠNG: mỗi khung ảnh mọc HAI TAI MÈO ở mép trên, kèm một dấu chân nhỏ ở góc.
       Bộ khung gọi printDecor SAU khi đã bỏ cắt nên vẽ nhô ra ngoài khung thoải mái. */
    printDecor: function (ctx, R, x, y, w, h, b) {
      var u = R.u;
      var g = ctx;
      /* Tai phải ĐỦ TO mới đọc ra là tai mèo — lượt dựng đầu tôi để bé quá, nhìn chỉ như hai cái
         nhú hồng. Đặt GIỮA mép trên, chân tai ăn vào trong khung một chút cho dính liền. */
      var tr = Math.min(w, h) * 0.19;
      g.save();
      veTai(g, x + w / 2, y + tr * 0.22, tr * 0.86, tr, '#fffaf3', HONG_NHAT,
        'rgba(154, 116, 96, .45)', Math.max(1, u * 0.055));
      g.restore();
      /* ⚠️ ĐỪNG vẽ thêm khung chữ nhật VUÔNG ở đây: khung ảnh của mẫu này BO TRÒN (printRadius),
         vẽ chồng một hình vuông là bốn góc thò ra, nhìn như lỗi. Bộ khung đã tự kẻ viền bo tròn
         ngay sau khi gọi printDecor rồi. */
      if (R.pawNho) {
        var ps = R.pawNho.width;
        g.save();
        g.globalAlpha = 0.75;
        g.translate(x + w - b * 1.3, y + h - b * 1.3);
        g.rotate(-0.5);
        g.drawImage(R.pawNho, -ps / 2, -ps / 2);
        g.restore();
        g.globalAlpha = 1;
      }
    },

    blank: '#f6e4d2',
    blankLine: '240, 140, 160',
    blankText: '107, 74, 58',
    blankLabel: '154, 116, 96',
    shadow: 'rgba(160, 112, 86, .32)',
    shadowAlpha: 0.36,
    portraitShadowAlpha: 0.32,
    mark: 'heart',
    portrait: 'circle',
    vignette: '228, 184, 150',
    wash: '255, 246, 236',

    setup: function (R) {
      R.clock = 0;
      /* ⚠️ VẼ CHỮ LÊN CANVAS KHÔNG LÀM TRÌNH DUYỆT TẢI WEBFONT — phải tự yêu cầu tải, không thì
         mọi tiêu đề rơi về phông dự phòng của hệ máy. */
      if (root.document && document.fonts && document.fonts.load) {
        document.fonts.load('700 64px ' + SCRIPT, 'Aa Ăă Ơơ Ưư Đđ ê ò ỷ').catch(function () {});
        document.fonts.load('600 64px ' + SANS, 'Aa Ăă Ơơ Ưư Đđ ê ò ỷ').catch(function () {});
      }
    },

    layout: function (R) {
      var u = R.u;
      var P = R.portrait;
      var i;
      R.clock = 0;
      R.glow = null;

      var S = Math.round(u * (P ? 4.2 : 4.8));
      R.cats = [buildCat(S, 0, 0), buildCat(Math.round(S * 0.9), 1, 1),
        buildCat(Math.round(S * 0.86), 2, 0), buildCat(Math.round(S * 0.94), 3, 1)];
      R.pawNho = buildPaw(Math.round(u * 1.5), 'rgba(240, 140, 160, .85)');
      R.pawTo = buildPaw(Math.round(u * 2.1), 'rgba(214, 160, 130, .5)');
      R.yarn = [buildYarn(Math.round(u * 3), HONG), buildYarn(Math.round(u * 2.4), MINT)];

      /* Bốn chú bám hai góc dưới — chừa hẳn giữa khung cho ảnh.
         `thap` = con thò đầu, thập thò lên xuống theo đồng hồ. */
      R.meo = P
        ? [{ k: 0, x: 0.15, thap: false, pha: 0 }, { k: 1, x: 0.82, thap: true, pha: 1.7 },
          { k: 3, x: 0.38, thap: true, pha: 3.4 }]
        : [{ k: 0, x: 0.08, thap: false, pha: 0 }, { k: 1, x: 0.26, thap: true, pha: 1.7 },
          { k: 2, x: 0.92, thap: false, pha: 0.8 }, { k: 3, x: 0.74, thap: true, pha: 3.4 }];

      // dấu chân đi thành vệt dọc mép dưới
      var vet = [];
      var n = P ? 9 : 14;
      for (i = 0; i < n; i++) {
        vet.push({ x: i / n, y: 0.955 + (i % 2) * 0.028, g: (i % 2 ? 0.2 : -0.2), tre: i * 0.26 });
      }
      R.vetChan = vet;

      // chấm bi + dấu chân in chìm trên nền
      var cham = [];
      for (i = 0; i < Math.round(26 * R.density); i++) {
        cham.push({ x: K.hash(i * 3.1), y: K.hash(i * 6.7), r: 0.3 + K.hash(i * 9.1) * 0.5 });
      }
      R.cham = cham;
      var chim = [];
      for (i = 0; i < (P ? 5 : 8); i++) {
        chim.push({ x: K.hash(i * 11.3), y: K.hash(i * 13.7), g: K.hash(i * 17.1) * TAU });
      }
      R.chanChim = chim;
    },

    /* Nền: kem sữa + chấm bi + dấu chân in chìm + quầng nắng ấm giữa khung.
       `wall` chuyển sang R.clock để mèo và cuộn len trôi liên tục, không giật ở mỗi lần chuyển cảnh. */
    background: function (ctx, R, wall, t) {
      R.clock = wall == null ? t : wall;
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var cl = R.clock;
      var i;

      var nen = ctx.createLinearGradient(0, 0, 0, H);
      nen.addColorStop(0, NEN);
      nen.addColorStop(0.6, '#fff1e3');
      nen.addColorStop(1, NEN_AM);
      ctx.fillStyle = nen;
      ctx.fillRect(0, 0, W, H);

      if (!R.glow) {
        R.glow = ctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, Math.max(W, H) * 0.7);
        R.glow.addColorStop(0, 'rgba(255, 253, 248, .85)');
        R.glow.addColorStop(0.62, 'rgba(255, 246, 236, .3)');
        R.glow.addColorStop(1, 'rgba(255, 240, 226, 0)');
      }
      ctx.fillStyle = R.glow;
      ctx.fillRect(0, 0, W, H);

      // chấm bi mờ
      ctx.save();
      ctx.fillStyle = 'rgba(240, 160, 120, .14)';
      for (i = 0; i < R.cham.length; i++) {
        var c = R.cham[i];
        ctx.beginPath();
        ctx.arc(c.x * W, c.y * H, u * c.r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();

      // dấu chân in chìm
      ctx.save();
      ctx.globalAlpha = 0.5;
      var pt = R.pawTo;
      for (i = 0; i < R.chanChim.length; i++) {
        var ch = R.chanChim[i];
        ctx.save();
        ctx.translate(ch.x * W, ch.y * H);
        ctx.rotate(ch.g);
        ctx.drawImage(pt, -pt.width / 2, -pt.height / 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // cuộn len lăn chậm ở hai góc dưới
      var y0 = R.yarn[0];
      var y1 = R.yarn[1];
      var lx = wrap(cl * 0.012, 1) * (W * 0.22) + W * 0.02;
      ctx.save();
      ctx.translate(lx + y0.width / 2, H - u * 2.2);
      ctx.rotate(cl * 0.5);
      ctx.drawImage(y0, -y0.width / 2, -y0.height / 2);
      ctx.restore();
      // sợi len kéo theo
      ctx.strokeStyle = 'rgba(240, 140, 160, .55)';
      ctx.lineWidth = Math.max(1, u * 0.12);
      ctx.beginPath();
      ctx.moveTo(lx, H - u * 2.2);
      for (var x = lx; x > -u; x -= u * 1.4) {
        ctx.quadraticCurveTo(x - u * 0.7, H - u * (2.2 + Math.sin(x * 0.04 + cl * 0.6) * 0.5),
          x - u * 1.4, H - u * 2.2);
      }
      ctx.stroke();

      ctx.save();
      ctx.translate(W - u * 4 - Math.sin(cl * 0.22) * u * 1.6, H - u * 1.9);
      ctx.rotate(-cl * 0.4);
      ctx.drawImage(y1, -y1.width / 2, -y1.height / 2);
      ctx.restore();

      // ── bốn chú mèo bám hai mép dưới ──
      for (i = 0; i < R.meo.length; i++) {
        var m = R.meo[i];
        var img = R.cats[m.k];
        var cw = img.width;
        var chh = img.height;
        // con thò đầu thì thập thò; con ngồi thì chỉ lắc lư rất nhẹ
        var len = m.thap ? (0.5 + 0.5 * Math.sin(cl * 0.55 + m.pha)) : 1;
        var dy = m.thap ? chh * (1 - len) * 0.72 : 0;
        ctx.save();
        ctx.translate(m.x * W, H - u * 0.4 + dy);
        ctx.rotate(Math.sin(cl * 0.4 + m.pha) * 0.02);
        ctx.drawImage(img, -cw / 2, -chh);
        ctx.restore();
      }
    },

    /* Khung viền: một hàng DẤU CHÂN đi dọc mép dưới, hiện dần từng dấu rồi nhạt đi — như chú mèo
       vừa chạy qua. Bám R.clock nên đi liên tục suốt slide. */
    frame: function (ctx, R) {
      var W = R.W;
      var H = R.H;
      var cl = R.clock;
      var pw = R.pawNho;
      var i;
      ctx.save();
      for (i = 0; i < R.vetChan.length; i++) {
        var v = R.vetChan[i];
        var p = wrap((cl - v.tre) / 9, 1);
        var mo = p < 0.12 ? p / 0.12 : (p > 0.62 ? Math.max(0, 1 - (p - 0.62) / 0.38) : 1);
        if (mo <= 0.02) continue;
        ctx.save();
        ctx.globalAlpha = mo * 0.5;
        ctx.translate(v.x * W, v.y * H);
        ctx.rotate(v.g);
        ctx.drawImage(pw, -pw.width / 2, -pw.height / 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  });
})(window);
