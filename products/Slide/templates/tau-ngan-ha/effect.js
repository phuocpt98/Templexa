/*
 * Mẫu cưới "Chuyến Tàu Ngân Hà" (tau-ngan-ha) — user đặt 2026-11-01 (đợt 5, 10 mẫu sao rơi / lấp lánh).
 * Khách thấy: "Đoàn tàu hơi nước chạy trên ray sao; đổi cảnh, tàu lao qua, khói sao phủ trời."
 *
 * Tông: trời CHÀM TÍM, chân trời + khói HỒNG CAM, thân tàu ĐỒNG THAU; chữ kem ấm (template.css).
 *
 * Nền lúc yên: dải Ngân Hà chéo góc trên, sao lấp lánh có tia, sao rơi lác đác; nửa dưới là đồng đêm với đường ray
 * BẰNG ÁNH SAO uốn chữ S xa dần về chân trời; đoàn tàu đồng (đầu máy, toa than, ba toa cửa sổ vàng) nhỏ ở xa bò dọc
 * khúc ray nằm ngang dưới khối chữ, nhả khói sao hồng cam. Bốn "cảnh" = bốn bộ trời + tuyến ray (xoay vòng), mỗi bộ
 * nướng sẵn thành một lớp nền trong layout.
 *
 * Ray dựng trong MẶT ĐẤT (X, Z) rồi chiếu phối cảnh: x = cx + X/Z·w, y = hz + (h−hz)/Z. Nhờ đó khúc ray chạy ngang tự
 * hẹp lại, tà vẹt tự dày lên ở xa. Mỗi đơn vị của đoàn tàu đặt theo độ dài cung: hai đầu đơn vị rơi vào hai điểm trên
 * ray, lấy góc + bề dài từ hai điểm đó nên toa tự nghiêng và tự ngắn lại khi vào khúc cua.
 *
 * CHUYỂN CẢNH (nhịp gốc 1.4 s, CHAM = 1.5 lần): MỘT CHUYẾN TÀU LAO QUA MẶT NGƯỜI XEM.
 *   0 → LAO      Tàu nhỏ trên ray quay đầu thành hình CHÍNH DIỆN, phóng to theo hàm mũ (gấp ~100 lần) tới khi nồi hơi
 *                lấp kín màn; đèn pha quét một vệt qua trời, sao giãn thành vệt tốc độ, thế giới bị kéo lại gần.
 *   LAO → CAT    Đầu tàu trượt khỏi màn sang trái, mép tròn nồi hơi vén lộ DẢI TOA (nằm sẵn bên dưới).
 *   CAT → HET    Các toa vụt qua kín màn như một dải phim, cửa sổ vàng loé liên tiếp (khổ dọc là toa HAI TẦNG).
 *   HET → TAN    Đuôi tàu có đèn đỏ lướt qua, sau lưng nó là KHÓI SAO CUỘN đã phủ kín trời; trời + ray được thay
 *                dưới lớp phủ (không ai thấy), rồi khói mở lỗ từ GIỮA MÀN ra ngoài, tan vào bầu trời sắc mới.
 * Chữ cảnh mới hiện ở ~1.0 (nhịp gốc) — giữa màn lúc đó đã mở.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`; s.dem chỉ là giấy nháp, xoá sạch mỗi lần dùng.
 * ⚠️ `t` có thể hơi âm ở khung đầu: mọi chỉ số mảng phải qua mod().
 * ⚠️ Mỗi mốc tự vẽ phần của nó, cũ trước mới sau. Tàu nhỏ là "chuyến" gắn với từng mốc (tuổi tính từ mốc đó) và có
 *    hệ số bao riêng; KHÔNG được tính vị trí tàu theo "mốc mới nhất", mốc mới tới là tàu đang đi sẽ nhảy chỗ.
 * ⚠️ Đầu tàu chính diện phải che kín màn trước khi dải toa + khói bật lên (chúng ramp sau lưng nó). Bán kính nồi hơi
 *    tính theo đường chéo khung, đổi cỡ màn vẫn đúng.
 * ⚠️ Lớp .stage::before (ellipse tối) đè lên giữa màn: dải toa + khói giữ tông trung bình, không để mảng sáng lớn.
 * ⚠️ Thu nhỏ ảnh 1024 xuống 40 px sẽ răng cưa → có bản đầu tàu nhỏ cho lúc còn xa.
 * ⚠️ burst = 0: tàu + khói mờ theo `bung` nhưng trời vẫn đổi; phép thay lớp nền luôn là mờ dần, không cắt.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;          // chuyển cảnh chậm lại 1.5 lần so với nhịp gốc (effect-2d dời mốc)
  var LAO = 0.32;          // giây (nhịp gốc): nồi hơi lấp kín màn
  var CAT = 0.46;          // đầu tàu đã trượt hết khỏi màn
  var HET = 0.90;          // đuôi tàu ra khỏi mép trái
  var THAY = 0.42;         // bắt đầu thay trời (đang bị che kín)
  var MO = 0.84;           // khói bắt đầu mở lỗ từ giữa màn
  var MO_XONG = 1.34;      // lỗ đã rộng hết
  var TAN = 2.0;           // hết mọi thứ của mốc
  var HIEN = 1.05;         // chuyến tàu mới bắt đầu hiện
  var HIEN_XONG = 1.85;
  var GAUGE = 0.1;         // khổ ray (đơn vị thế giới)
  var SO_CANH = 4;

  /* Bốn bộ trời: đỉnh, giữa, sát chân trời, quầng chân trời, đất, đồi xa, đồi gần, hai màu tinh vân, màu Ngân Hà */
  var TROI = [
    { dinh: '#0d0a2e', giua: '#241454', sat: '#5c2a78', quang: '255, 138, 112', dat: '#0c0a26', doi1: '#2f1a5c', doi2: '#170f3c', nv1: [122, 72, 214], nv2: [226, 96, 160], ha: [232, 190, 255] },
    { dinh: '#150a30', giua: '#3a1558', sat: '#8a2f6e', quang: '255, 150, 96', dat: '#120826', doi1: '#451a60', doi2: '#220e3e', nv1: [176, 66, 176], nv2: [255, 128, 110], ha: [255, 196, 214] },
    { dinh: '#070d30', giua: '#16205e', sat: '#463490', quang: '255, 164, 132', dat: '#080c28', doi1: '#231f66', doi2: '#100f40', nv1: [70, 92, 226], nv2: [172, 90, 214], ha: [190, 208, 255] },
    { dinh: '#1a0a2c', giua: '#47174e', sat: '#a83a5c', quang: '255, 178, 104', dat: '#160824', doi1: '#5a1c54', doi2: '#2a0e38', nv1: [214, 72, 132], nv2: [255, 150, 86], ha: [255, 214, 186] }
  ];

  /* Bốn tuyến ray, mỗi tuyến là [x màn (0..1), Z] từ gần tới xa; a/b: chỉ số (lẻ được) khúc đầu tàu trôi, phải nằm trên đoạn ray chạy NGANG */
  var TUYEN_NGANG = [
    { hz: 0.745, p: [[0.16, 0.78], [0.42, 1.15], [0.76, 1.75], [0.92, 2.6], [0.66, 3.6], [0.28, 4.4], [0.1, 6.2], [0.34, 9.5], [0.7, 15], [0.86, 26]], a: 4.0, b: 3.3 },
    { hz: 0.76, p: [[0.86, 0.78], [0.6, 1.15], [0.27, 1.75], [0.08, 2.6], [0.32, 3.6], [0.7, 4.4], [0.91, 6.2], [0.7, 9.5], [0.34, 15], [0.18, 26]], a: 4.0, b: 3.3 },
    { hz: 0.75, p: [[0.5, 0.78], [0.8, 1.2], [0.95, 1.9], [0.72, 2.9], [0.36, 3.7], [0.12, 5], [0.2, 7.5], [0.56, 11], [0.8, 17], [0.9, 28]], a: 4.0, b: 3.3 },
    { hz: 0.74, p: [[0.5, 0.78], [0.2, 1.2], [0.05, 1.9], [0.28, 2.9], [0.64, 3.7], [0.88, 5], [0.8, 7.5], [0.44, 11], [0.2, 17], [0.1, 28]], a: 4.0, b: 3.3 }
  ];
  var TUYEN_DOC = [
    { hz: 0.75, p: [[0.2, 0.8], [0.55, 1.15], [0.88, 1.65], [0.92, 2.3], [0.62, 3.0], [0.2, 3.7], [0.08, 5.2], [0.4, 8], [0.72, 13], [0.88, 24]], a: 4.0, b: 3.3 },
    { hz: 0.76, p: [[0.8, 0.8], [0.45, 1.15], [0.12, 1.65], [0.08, 2.3], [0.38, 3.0], [0.8, 3.7], [0.92, 5.2], [0.6, 8], [0.28, 13], [0.12, 24]], a: 4.0, b: 3.3 },
    { hz: 0.75, p: [[0.5, 0.8], [0.82, 1.2], [0.95, 1.8], [0.68, 2.6], [0.3, 3.3], [0.1, 4.6], [0.3, 7], [0.64, 10], [0.84, 16], [0.9, 26]], a: 3.6, b: 3.05 },
    { hz: 0.745, p: [[0.5, 0.8], [0.18, 1.2], [0.05, 1.8], [0.32, 2.6], [0.7, 3.3], [0.9, 4.6], [0.7, 7], [0.36, 10], [0.16, 16], [0.1, 26]], a: 3.6, b: 3.05 }
  ];

  function mod(i, n) {
    return ((i % n) + n) % n;
  }

  /** Dội đi dội lại trong [0, n): cuộn lệch mà không có đường nối. */
  function tamGiac(i, n) {
    var m = mod(i, 2 * n - 2);
    return m < n ? m : 2 * n - 2 - m;
  }

  /* ── Nhiễu ── */
  function vnoise(x, y, seed) {
    var xi = Math.floor(x);
    var yi = Math.floor(y);
    var xf = x - xi;
    var yf = y - yi;
    var sx = xf * xf * (3 - 2 * xf);
    var sy = yf * yf * (3 - 2 * yf);
    var a = E.hash2(xi + seed * 1013, yi);
    var b = E.hash2(xi + 1 + seed * 1013, yi);
    var c = E.hash2(xi + seed * 1013, yi + 1);
    var d = E.hash2(xi + 1 + seed * 1013, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  }

  function fbm(x, y, seed, bac) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < bac; o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  /* ── Sao loé bốn tia ── */
  function buildFlare(R, mau) {
    R = Math.max(3, Math.round(R) || 3);
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.08, 'rgba(255, 250, 240, .9)');
    q.addColorStop(0.18, 'rgba(' + mau + ', .42)');
    q.addColorStop(0.5, 'rgba(' + mau + ', .08)');
    q.addColorStop(1, 'rgba(' + mau + ', 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    g.translate(R, R);
    [0, Math.PI / 2].forEach(function (a) {
      g.save();
      g.rotate(a);
      var lg = g.createLinearGradient(-R, 0, R, 0);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(255, 244, 228, .9)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(-R, 0);
      g.quadraticCurveTo(0, -R * 0.04, R, 0);
      g.quadraticCurveTo(0, R * 0.04, -R, 0);
      g.fill();
      g.restore();
    });
    return c;
  }

  /* ── Tuyến ray: lấy mẫu đều theo độ dài cung trong mặt đất, chiếu sẵn ra màn ── */
  function buildTuyen(T, w, h, doc) {
    var hzY = T.hz * h;
    var dat = h - hzY;
    var pts = T.p.map(function (p) {
      return { X: (p[0] - 0.5) * p[1], Z: p[1] };
    });
    // Catmull-Rom dày
    var day = [];
    var moc = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[Math.min(pts.length - 1, i + 2)];
      moc.push(day.length);
      for (var k = 0; k < 90; k++) {
        var f = k / 90;
        var f2 = f * f;
        var f3 = f2 * f;
        day.push({
          X: 0.5 * (2 * p1.X + (p2.X - p0.X) * f + (2 * p0.X - 5 * p1.X + 4 * p2.X - p3.X) * f2 + (3 * p1.X - p0.X - 3 * p2.X + p3.X) * f3),
          Z: Math.max(0.3, 0.5 * (2 * p1.Z + (p2.Z - p0.Z) * f + (2 * p0.Z - 5 * p1.Z + 4 * p2.Z - p3.Z) * f2 + (3 * p1.Z - p0.Z - 3 * p2.Z + p3.Z) * f3))
        });
      }
    }
    moc.push(day.length - 1);
    var cung = [0];
    for (i = 1; i < day.length; i++) {
      cung.push(cung[i - 1] + Math.sqrt(Math.pow(day[i].X - day[i - 1].X, 2) + Math.pow(day[i].Z - day[i - 1].Z, 2)));
    }
    var dai = cung[cung.length - 1];
    var B = 0.012;              // bước lấy mẫu (đơn vị thế giới)
    var n = Math.floor(dai / B);
    var mx = new Float32Array(n + 1);
    var mz = new Float32Array(n + 1);
    var j = 0;
    for (i = 0; i <= n; i++) {
      var sa = i * B;
      while (j < cung.length - 2 && cung[j + 1] < sa) j++;
      var fj = (sa - cung[j]) / Math.max(1e-6, cung[j + 1] - cung[j]);
      mx[i] = day[j].X + (day[j + 1].X - day[j].X) * fj;
      mz[i] = day[j].Z + (day[j + 1].Z - day[j].Z) * fj;
    }
    var tuyen = {
      w: w, hzY: hzY, dat: dat, mx: mx, mz: mz, n: n, B: B, dai: dai, tl: doc ? 1.4 : 1,
      chieu: function (X, Z) {
        return [w / 2 + X / Z * w, hzY + dat / Z];
      },
      /** Điểm trên ray ở độ dài cung S: toạ độ màn + cỡ (điểm ảnh / đơn vị thế giới). */
      at: function (S) {
        var v = Math.max(0, Math.min(n - 0.001, S / B));
        var a = Math.floor(v);
        var fr = v - a;
        var X = mx[a] + (mx[a + 1] - mx[a]) * fr;
        var Z = mz[a] + (mz[a + 1] - mz[a]) * fr;
        return { x: w / 2 + X / Z * w, y: hzY + dat / Z, sc: w / Z, Z: Z };
      }
    };
    function cungTai(c) {       // độ dài cung ở chỉ số điểm khống chế c (có thể lẻ)
      var a = Math.floor(c);
      return cung[Math.min(cung.length - 1, moc[a] + Math.round((c - a) * 90))];
    }
    tuyen.sA = cungTai(T.a);
    tuyen.sB = cungTai(T.b);
    return tuyen;
  }

  /** Mật độ tinh vân dùng chung (đắt nhất nên chỉ tính một lần), mỗi cảnh lấy lệch đi một đoạn. */
  function buildMatDo(NW, NH) {
    var d = new Float32Array(NW * NH * 2);
    for (var j = 0; j < NH; j++) {
      for (var i = 0; i < NW; i++) {
        var x = i / NW * 5.5;
        var y = j / NH * 5.5 * NH / NW;
        d[(j * NW + i) * 2] = fbm(x, y, 11, 5);
        d[(j * NW + i) * 2 + 1] = fbm(x * 1.9 + 3, y * 1.9, 41, 4);
      }
    }
    return d;
  }

  /** Lớp nền một cảnh: trời + Ngân Hà + sao + đồi + đất + ray ánh sao. */
  function buildCanh(s, idx, matDo, NW, NH) {
    var W = s.wi;
    var H = s.hi;
    var u = s.u;
    var rand = s.rand;
    var TR = TROI[idx];
    var tuyen = s.tuyen[idx];
    var hzY = tuyen.hzY;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');

    var bg = g.createLinearGradient(0, 0, 0, hzY);
    bg.addColorStop(0, TR.dinh);
    bg.addColorStop(0.55, TR.giua);
    bg.addColorStop(1, TR.sat);
    g.fillStyle = bg;
    g.fillRect(0, 0, W, hzY + 1);

    // Tinh vân + dải Ngân Hà: ảnh nhỏ rồi phóng lên
    var nv = E.makeCanvas(NW, NH);
    var gn = nv.getContext('2d');
    var img = gn.createImageData(NW, NH);
    var d = img.data;
    var lech = idx * 37;
    var nghieng = (idx % 2 ? 1 : -1) * (s.portrait ? 0.34 : 0.22);
    var haY = s.portrait ? 0.15 : 0.2;
    var hzN = tuyen.hzY / H;
    for (var j = 0; j < NH; j++) {
      for (var i = 0; i < NW; i++) {
        var x = i / (NW - 1);
        var y = j / (NH - 1);
        var o = (j * NW + tamGiac(i + lech, NW)) * 2;   // tam giác chứ không quấn vòng: quấn sẽ ra đường nối dọc
        var n = matDo[o];
        var n2 = matDo[o + 1];
        // dải Ngân Hà: cách đường chéo bao xa
        var kc = Math.abs(y - (haY + (x - 0.5) * nghieng * (s.portrait ? H / W * 0.6 : 1)));
        var ha = Math.exp(-kc * kc / 0.012) * (0.45 + 1.1 * Math.max(0, n - 0.32));
        // mây màu ở hai bên, tránh giữa màn
        var xaGiua = Math.min(1, Math.abs(x - 0.5) * 2.1);
        var may = Math.max(0, (n - 0.44) / 0.3) * (0.3 + 0.7 * xaGiua) * E.smooth((hzN + 0.03 - y) / 0.2);
        var tron = Math.max(0, Math.min(1, (n2 - 0.34) * 2));
        var a = Math.min(1, ha * 0.7 + may * 0.75);
        if (a <= 0.004) continue;
        var kHa = ha / Math.max(0.001, ha + may);
        var p = (j * NW + i) * 4;
        for (var q = 0; q < 3; q++) {
          var mm = TR.nv1[q] + (TR.nv2[q] - TR.nv1[q]) * tron;
          d[p + q] = mm + (TR.ha[q] - mm) * kHa * 0.75;
        }
        d[p + 3] = a * 215;
      }
    }
    gn.putImageData(img, 0, 0);
    g.save();
    g.beginPath();
    g.rect(0, 0, W, hzY + 1);
    g.clip();
    g.globalCompositeOperation = 'screen';
    g.imageSmoothingQuality = 'high';
    g.drawImage(nv, 0, 0, W, H);
    g.restore();

    // Quầng chân trời hồng cam, dẹt
    g.save();
    g.translate(tuyen.chieu(tuyen.mx[tuyen.n], tuyen.mz[tuyen.n])[0], hzY);
    g.scale(1, 0.2);
    var qg = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.9);
    qg.addColorStop(0, 'rgba(' + TR.quang + ', .85)');
    qg.addColorStop(0.45, 'rgba(' + TR.quang + ', .3)');
    qg.addColorStop(1, 'rgba(' + TR.quang + ', 0)');
    g.fillStyle = qg;
    g.fillRect(-W * 2, -H * 3, W * 4, H * 6);
    g.restore();

    // Sao: dày trong dải Ngân Hà, thưa ở giữa màn
    var soSao = Math.round(s.soSao);
    for (var k = 0; k < soSao; k++) {
      var sx = rand() * W;
      var sy = rand() * hzY;
      var dx = sx / W - 0.5;
      var trongHa = Math.exp(-Math.pow(sy / H - (haY + dx * nghieng * (s.portrait ? H / W * 0.6 : 1)), 2) / 0.012);
      if (rand() > 0.42 + trongHa * 0.58) continue;
      var m = Math.pow(rand(), 3.2);
      var aSao = Math.min(1, 0.14 + m) * Math.min(1, 0.45 + Math.abs(dx) * 1.3 + trongHa);
      g.fillStyle = 'rgba(' + (rand() < 0.3 ? '255, 214, 196' : rand() < 0.5 ? '255, 240, 222' : '216, 214, 255') + ', ' + aSao.toFixed(3) + ')';
      var z = m > 0.5 ? 2 : 1;
      g.fillRect(Math.floor(sx), Math.floor(sy), z, z);
    }

    // Hai lớp đồi xa, viền bắt ánh chân trời
    function doi(mau, cao, tanSo, seed, vien) {
      g.beginPath();
      g.moveTo(0, hzY + 2);
      for (var x = 0; x <= W; x += 4) {
        var fx = x / W;
        var y = hzY - cao * h1(fx * tanSo, seed);
        g.lineTo(x, y);
      }
      g.lineTo(W, hzY + 2);
      g.closePath();
      g.fillStyle = mau;
      g.fill();
      if (vien) {
        g.strokeStyle = 'rgba(' + TR.quang + ', .3)';
        g.lineWidth = Math.max(1, u * 0.1);
        g.stroke();
      }
    }
    function h1(x, seed) {
      return Math.pow(fbm(x, seed * 3.1, seed, 4), 1.6) * 2.4;
    }
    doi(TR.doi1, H * 0.05, 5, 3 + idx, true);
    doi(TR.doi2, H * 0.028, 8, 9 + idx, true);

    // Đất: tối dần về phía người xem, sát chân trời ánh hồng
    var dg = g.createLinearGradient(0, hzY, 0, H);
    dg.addColorStop(0, TR.doi2);
    dg.addColorStop(0.3, TR.dat);
    dg.addColorStop(1, TR.dat);
    g.fillStyle = dg;
    g.fillRect(0, hzY, W, H - hzY);
    g.save();
    g.globalCompositeOperation = 'screen';
    var dq = g.createLinearGradient(0, hzY, 0, hzY + (H - hzY) * 0.55);
    dq.addColorStop(0, 'rgba(' + TR.quang + ', .13)');
    dq.addColorStop(1, 'rgba(' + TR.quang + ', 0)');
    g.fillStyle = dq;
    g.fillRect(0, hzY, W, H - hzY);
    g.restore();
    for (k = 0; k < soSao * 0.16; k++) {
      var gy = hzY + Math.pow(rand(), 1.8) * (H - hzY);
      g.fillStyle = 'rgba(255, 226, 214, ' + (0.08 + rand() * 0.34).toFixed(3) + ')';
      g.fillRect(Math.floor(rand() * W), Math.floor(gy), 1, 1);
    }

    veRay(g, s, tuyen, rand);
    return c;
  }

  /** Ray: quầng loang xuống đất, tà vẹt đồng, hai ray sáng, hạt sao đính dọc ray. */
  function veRay(g, s, T, rand) {
    var u = s.u;
    var i;
    var n = T.n;
    var mx = T.mx;
    var mz = T.mz;
    var G = GAUGE * T.tl;
    var trai = new Float32Array((n + 1) * 2);
    var phai = new Float32Array((n + 1) * 2);
    for (i = 0; i <= n; i++) {
      var a = Math.max(0, i - 1);
      var b = Math.min(n, i + 1);
      var tx = mx[b] - mx[a];
      var tz = mz[b] - mz[a];
      var L = Math.sqrt(tx * tx + tz * tz) || 1;
      var nx = tz / L * G / 2;
      var nz = -tx / L * G / 2;
      var P = T.chieu(mx[i] + nx, mz[i] + nz);
      var Q = T.chieu(mx[i] - nx, mz[i] - nz);
      trai[i * 2] = P[0];
      trai[i * 2 + 1] = P[1];
      phai[i * 2] = Q[0];
      phai[i * 2 + 1] = Q[1];
    }
    function suong(z) {
      return 1 - 0.8 * E.smooth((z - 7) / 17);   // xa thì tan vào sương chân trời
    }
    g.save();
    g.lineCap = 'butt';                       // đầu tròn + alpha thấp sẽ chồng thành chuỗi hạt
    g.globalCompositeOperation = 'lighter';
    // quầng rộng dưới ray
    var buoc = 6;
    for (i = 0; i + buoc <= n; i += buoc) {
      var z = mz[i];
      g.beginPath();
      g.moveTo((trai[i * 2] + phai[i * 2]) / 2, (trai[i * 2 + 1] + phai[i * 2 + 1]) / 2);
      g.lineTo((trai[(i + buoc) * 2] + phai[(i + buoc) * 2]) / 2, (trai[(i + buoc) * 2 + 1] + phai[(i + buoc) * 2 + 1]) / 2);
      g.strokeStyle = 'rgba(255, 130, 110, ' + (0.05 * suong(z)).toFixed(3) + ')';
      g.lineWidth = Math.max(u * 0.6, u * 7 / z);
      g.stroke();
      g.strokeStyle = 'rgba(255, 176, 130, ' + (0.06 * suong(z)).toFixed(3) + ')';
      g.lineWidth = Math.max(u * 0.3, u * 3 / z);
      g.stroke();
    }
    // tà vẹt
    var buocTV = Math.max(1, Math.round(0.07 * T.tl / T.B));
    for (i = 0; i <= n; i += buocTV) {
      var zv = mz[i];
      if (zv > 13) break;
      var mid0 = (trai[i * 2] + phai[i * 2]) / 2;
      var mid1 = (trai[i * 2 + 1] + phai[i * 2 + 1]) / 2;
      g.beginPath();
      g.moveTo(mid0 + (trai[i * 2] - mid0) * 1.3, mid1 + (trai[i * 2 + 1] - mid1) * 1.3);
      g.lineTo(mid0 + (phai[i * 2] - mid0) * 1.3, mid1 + (phai[i * 2 + 1] - mid1) * 1.3);
      g.strokeStyle = 'rgba(214, 150, 96, ' + (0.42 * suong(zv)).toFixed(3) + ')';
      g.lineWidth = Math.max(0.7, u * 0.5 / zv);
      g.stroke();
    }
    // hai ray
    g.lineCap = 'round';
    [trai, phai].forEach(function (R) {
      for (var i = 0; i + 3 <= n; i += 3) {
        var z = mz[i];
        g.beginPath();
        g.moveTo(R[i * 2], R[i * 2 + 1]);
        g.lineTo(R[(i + 3) * 2], R[(i + 3) * 2 + 1]);
        g.strokeStyle = 'rgba(255, 190, 150, ' + (0.4 * suong(z)).toFixed(3) + ')';
        g.lineWidth = Math.max(0.9, u * 0.62 / z);
        g.stroke();
        g.strokeStyle = 'rgba(255, 244, 224, ' + (0.85 * suong(z)).toFixed(3) + ')';
        g.lineWidth = Math.max(0.6, u * 0.22 / z);
        g.stroke();
      }
      // hạt sao đính trên ray — "ray bằng ánh sao"
      for (i = 0; i <= n; i += 2) {
        if (rand() > 0.6) continue;
        var zs = mz[Math.min(n, i)];
        var r = Math.max(0.8, (u * 1.1 / zs) * (0.4 + Math.pow(rand(), 3) * 1.6));
        g.globalAlpha = (0.3 + rand() * 0.7) * suong(zs);
        g.drawImage(s.hatRay, R[i * 2] - r + (rand() - 0.5) * r, R[i * 2 + 1] - r + (rand() - 0.5) * r, r * 2, r * 2);
      }
    });
    g.restore();
  }

  /* ── Đồ đồng ── */
  function dong(g, y0, y1, toi) {
    var lg = g.createLinearGradient(0, y0, 0, y1);
    if (toi) {
      lg.addColorStop(0, '#6e4426');
      lg.addColorStop(0.3, '#8a5a30');
      lg.addColorStop(0.7, '#3e2416');
      lg.addColorStop(1, '#22120e');
    } else {
      lg.addColorStop(0, '#f6cf90');
      lg.addColorStop(0.22, '#c98f4c');
      lg.addColorStop(0.55, '#7e4c28');
      lg.addColorStop(1, '#2c1610');
    }
    return lg;
  }

  function hcn(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  /** Cửa sổ vàng: bo đỉnh, sáng từ trong, có thanh ngang và khung đồng. */
  function cuaSo(g, x, y, w, h, rem) {
    var r = Math.min(w, h) * 0.32;
    hcn(g, x - w * 0.08, y - w * 0.08, w * 1.16, h + w * 0.16, r * 1.2);
    g.fillStyle = '#d9a35c';
    g.fill();
    hcn(g, x, y, w, h, r);
    var lg = g.createLinearGradient(0, y, 0, y + h);
    lg.addColorStop(0, '#ffdf9a');
    lg.addColorStop(0.5, '#ffb65c');
    lg.addColorStop(1, '#e8742e');
    g.fillStyle = lg;
    g.fill();
    if (rem) {
      // rèm hồng vén hai bên + bóng đèn trần: cửa sổ to phải có chuyện để nhìn
      g.save();
      g.clip();
      var den = g.createRadialGradient(x + w / 2, y + h * 0.2, 0, x + w / 2, y + h * 0.2, w * 0.5);
      den.addColorStop(0, 'rgba(255, 250, 224, .95)');
      den.addColorStop(1, 'rgba(255, 236, 170, 0)');
      g.fillStyle = den;
      g.fillRect(x, y, w, h);
      [0, 1].forEach(function (b) {
        var m = b ? -1 : 1;
        var x0 = b ? x + w : x;
        g.beginPath();
        g.moveTo(x0, y);
        g.lineTo(x0 + m * w * 0.42, y);
        g.quadraticCurveTo(x0 + m * w * 0.22, y + h * 0.34, x0 + m * w * 0.1, y + h * 0.62);
        g.quadraticCurveTo(x0 + m * w * 0.14, y + h * 0.82, x0 + m * w * 0.2, y + h);
        g.lineTo(x0, y + h);
        g.closePath();
        g.fillStyle = '#a8344c';
        g.fill();
        g.strokeStyle = 'rgba(255, 170, 150, .55)';
        g.lineWidth = Math.max(1, w * 0.012);
        g.stroke();
      });
      g.restore();
    }
    g.fillStyle = 'rgba(120, 60, 24, .75)';
    if (rem) {
      g.fillRect(x, y + h - h * 0.05, w, h * 0.05);
    } else {
      g.fillRect(x, y + h * 0.3, w, Math.max(1, h * 0.05));
      g.fillRect(x + w * 0.48, y, Math.max(1, w * 0.05), h);
    }
  }

  /** Đầu máy nhìn nghiêng, hướng +x. Trả { c, banh: [[x, r], ...] } toạ độ theo tỉ lệ sprite. */
  function buildDauMay(W, H) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var ray = H * 0.97;
    // nồi hơi
    var by = H * 0.42;
    var bh = H * 0.3;
    var bx0 = W * 0.26;
    var bx1 = W * 0.88;
    g.fillStyle = '#20100c';
    g.fillRect(W * 0.05, H * 0.72, W * 0.86, H * 0.05);
    hcn(g, bx0, by, bx1 - bx0, bh, bh * 0.14);
    g.fillStyle = dong(g, by, by + bh);
    g.fill();
    // đai đồng trên nồi hơi
    for (var i = 0; i < 4; i++) {
      var dx = bx0 + (bx1 - bx0) * (0.14 + i * 0.25);
      g.fillStyle = dong(g, by, by + bh, true);
      g.fillRect(dx, by, W * 0.012, bh);
      g.fillStyle = 'rgba(255, 226, 170, .75)';
      g.fillRect(dx, by + bh * 0.08, W * 0.012, bh * 0.1);
    }
    // mũi nồi hơi
    g.beginPath();
    g.ellipse(bx1, by + bh / 2, W * 0.028, bh * 0.54, 0, -Math.PI / 2, Math.PI / 2);
    g.fillStyle = dong(g, by, by + bh, true);
    g.fill();
    // ống khói loe
    var kx = W * 0.77;
    g.beginPath();
    g.moveTo(kx - W * 0.026, by + H * 0.02);
    g.lineTo(kx - W * 0.03, H * 0.17);
    g.quadraticCurveTo(kx - W * 0.075, H * 0.07, kx - W * 0.082, H * 0.035);
    g.lineTo(kx + W * 0.082, H * 0.035);
    g.quadraticCurveTo(kx + W * 0.075, H * 0.07, kx + W * 0.03, H * 0.17);
    g.lineTo(kx + W * 0.026, by + H * 0.02);
    g.closePath();
    var lk = g.createLinearGradient(kx - W * 0.08, 0, kx + W * 0.08, 0);
    lk.addColorStop(0, '#3a2014');
    lk.addColorStop(0.4, '#e6b676');
    lk.addColorStop(0.65, '#8c5a30');
    lk.addColorStop(1, '#2a1610');
    g.fillStyle = lk;
    g.fill();
    g.fillStyle = 'rgba(255, 232, 186, .9)';
    g.fillRect(kx - W * 0.082, H * 0.03, W * 0.164, H * 0.016);
    // vòm hơi + vòm cát
    [[0.56, 0.05], [0.42, 0.04]].forEach(function (D) {
      var vx = W * D[0];
      var vr = W * D[1];
      g.beginPath();
      g.moveTo(vx - vr, by + 2);
      g.quadraticCurveTo(vx - vr, by - H * 0.15, vx, by - H * 0.15);
      g.quadraticCurveTo(vx + vr, by - H * 0.15, vx + vr, by + 2);
      g.closePath();
      var lv = g.createLinearGradient(vx - vr, 0, vx + vr, 0);
      lv.addColorStop(0, '#4a2a18');
      lv.addColorStop(0.42, '#ffdc9c');
      lv.addColorStop(1, '#5e3820');
      g.fillStyle = lv;
      g.fill();
    });
    // buồng lái
    var cx0 = W * 0.03;
    var cx1 = W * 0.29;
    hcn(g, cx0, H * 0.24, cx1 - cx0, H * 0.52, W * 0.012);
    g.fillStyle = dong(g, H * 0.24, H * 0.8, true);
    g.fill();
    hcn(g, cx0 - W * 0.022, H * 0.175, cx1 - cx0 + W * 0.044, H * 0.085, W * 0.03);
    g.fillStyle = dong(g, H * 0.175, H * 0.26);
    g.fill();
    cuaSo(g, W * 0.09, H * 0.32, W * 0.13, H * 0.2);
    // xi lanh + lưới gạt đá
    hcn(g, W * 0.76, H * 0.7, W * 0.12, H * 0.14, W * 0.012);
    g.fillStyle = dong(g, H * 0.7, H * 0.84);
    g.fill();
    g.beginPath();
    g.moveTo(W * 0.88, H * 0.76);
    g.lineTo(W * 0.995, ray);
    g.lineTo(W * 0.84, ray);
    g.closePath();
    g.fillStyle = '#6a3e22';
    g.fill();
    g.strokeStyle = 'rgba(255, 214, 150, .6)';
    g.lineWidth = Math.max(1, W * 0.004);
    for (i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(W * 0.88, H * 0.76);
      g.lineTo(W * (0.995 - i * 0.04), ray);
      g.stroke();
    }
    // đèn pha
    hcn(g, W * 0.86, by - H * 0.06, W * 0.06, H * 0.075, W * 0.008);
    g.fillStyle = '#d9a35c';
    g.fill();
    g.fillStyle = '#fff6d8';
    g.fillRect(W * 0.905, by - H * 0.05, W * 0.016, H * 0.055);
    return {
      c: c,
      banh: [[0.15, 0.135, 1], [0.32, 0.135, 1], [0.49, 0.135, 1], [0.68, 0.075, 0]],
      khoi: [kx / W, 0.03],
      den: [0.925, (by - H * 0.022) / H]
    };
  }

  /** Toa than: thùng đồng thấp. */
  function buildToaThan(W, H) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.fillStyle = '#20100c';
    g.fillRect(W * 0.04, H * 0.74, W * 0.92, H * 0.05);
    hcn(g, W * 0.05, H * 0.4, W * 0.9, H * 0.36, W * 0.03);
    g.fillStyle = dong(g, H * 0.4, H * 0.76);
    g.fill();
    g.fillStyle = 'rgba(255, 226, 170, .7)';
    g.fillRect(W * 0.05, H * 0.47, W * 0.9, H * 0.018);
    // bụi sao lấp đầy thùng thay cho than
    g.beginPath();
    g.moveTo(W * 0.07, H * 0.4);
    g.quadraticCurveTo(W * 0.5, H * 0.2, W * 0.93, H * 0.4);
    g.closePath();
    g.fillStyle = '#26143c';
    g.fill();
    g.fillStyle = '#ffdca8';
    for (var i = 0; i < 24; i++) g.fillRect(W * (0.14 + E.hash2(i, 3) * 0.72), H * (0.3 + E.hash2(i, 4) * 0.09), Math.max(1, W * 0.012), Math.max(1, W * 0.012));
    return { c: c, banh: [[0.27, 0.115, 0], [0.73, 0.115, 0]] };
  }

  /** Toa khách nhìn nghiêng. */
  function buildToa(W, H) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    g.fillStyle = '#1e100c';
    g.fillRect(W * 0.04, H * 0.76, W * 0.92, H * 0.05);
    hcn(g, W * 0.03, H * 0.25, W * 0.94, H * 0.53, W * 0.018);
    g.fillStyle = dong(g, H * 0.25, H * 0.78, true);
    g.fill();
    // mái cong
    g.beginPath();
    g.moveTo(W * 0.005, H * 0.26);
    g.quadraticCurveTo(W * 0.05, H * 0.1, W * 0.2, H * 0.09);
    g.lineTo(W * 0.8, H * 0.09);
    g.quadraticCurveTo(W * 0.95, H * 0.1, W * 0.995, H * 0.26);
    g.closePath();
    g.fillStyle = dong(g, H * 0.09, H * 0.27);
    g.fill();
    g.fillStyle = 'rgba(255, 230, 180, .85)';
    g.fillRect(W * 0.03, H * 0.31, W * 0.94, H * 0.018);
    g.fillRect(W * 0.03, H * 0.67, W * 0.94, H * 0.018);
    for (var i = 0; i < 5; i++) cuaSo(g, W * (0.085 + i * 0.178), H * 0.37, W * 0.118, H * 0.25);
    return { c: c, banh: [[0.2, 0.115, 0], [0.8, 0.115, 0]], cuaSo: 1 };
  }

  /** Bánh xe nhiều nan quay được. */
  function buildBanh(R, hong) {
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    g.translate(R, R);
    g.beginPath();
    g.arc(0, 0, R * 0.96, 0, TAU);
    g.fillStyle = '#1c0e0a';
    g.fill();
    g.strokeStyle = '#e8bc7c';
    g.lineWidth = R * 0.13;
    g.beginPath();
    g.arc(0, 0, R * 0.84, 0, TAU);
    g.stroke();
    g.lineWidth = R * 0.1;
    g.strokeStyle = '#b98248';
    for (var i = 0; i < (hong ? 10 : 7); i++) {
      var a = i / (hong ? 10 : 7) * TAU;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8);
      g.stroke();
    }
    g.beginPath();
    g.arc(0, 0, R * 0.2, 0, TAU);
    g.fillStyle = '#ffdca0';
    g.fill();
    return c;
  }

  /** Đầu tàu CHÍNH DIỆN. Tâm ảnh = tâm nồi hơi; bán kính nồi hơi = 0.36 × S. */
  function buildMatTau(S) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var R = S * 0.36;
    var o = S / 2;
    g.translate(o, o);

    // Buồng lái phía sau nồi hơi: mái và vai
    g.beginPath();
    g.moveTo(-R * 1.02, R * 0.9);
    g.lineTo(-R * 1.02, -R * 0.62);
    g.quadraticCurveTo(-R * 1.0, -R * 1.06, -R * 0.6, -R * 1.08);
    g.lineTo(R * 0.6, -R * 1.08);
    g.quadraticCurveTo(R * 1.0, -R * 1.06, R * 1.02, -R * 0.62);
    g.lineTo(R * 1.02, R * 0.9);
    g.closePath();
    g.fillStyle = dong(g, -R * 1.08, R, true);
    g.fill();
    cuaSo(g, -R * 0.98, -R * 0.8, R * 0.22, R * 0.42);
    cuaSo(g, R * 0.76, -R * 0.8, R * 0.22, R * 0.42);

    // Ống khói
    g.beginPath();
    g.moveTo(-R * 0.17, -R * 0.8);
    g.lineTo(-R * 0.2, -R * 1.2);
    g.quadraticCurveTo(-R * 0.42, -R * 1.34, -R * 0.46, -R * 1.5);
    g.lineTo(R * 0.46, -R * 1.5);
    g.quadraticCurveTo(R * 0.42, -R * 1.34, R * 0.2, -R * 1.2);
    g.lineTo(R * 0.17, -R * 0.8);
    g.closePath();
    var lk = g.createLinearGradient(-R * 0.44, 0, R * 0.44, 0);
    lk.addColorStop(0, '#2a1610');
    lk.addColorStop(0.36, '#f0c484');
    lk.addColorStop(0.62, '#8a5830');
    lk.addColorStop(1, '#22120c');
    g.fillStyle = lk;
    g.fill();

    // Thân nồi hơi: mặt tròn đồng sẫm, ánh viền hồng phía trên
    g.beginPath();
    g.arc(0, 0, R, 0, TAU);
    var lg = g.createRadialGradient(-R * 0.3, -R * 0.42, R * 0.1, 0, 0, R);
    lg.addColorStop(0, '#8e5a32');
    lg.addColorStop(0.55, '#5a3320');
    lg.addColorStop(0.85, '#2e1812');
    lg.addColorStop(1, '#1c0e0c');
    g.fillStyle = lg;
    g.fill();
    g.strokeStyle = '#e8b870';
    g.lineWidth = R * 0.05;
    g.stroke();
    g.strokeStyle = 'rgba(255, 150, 130, .55)';
    g.lineWidth = R * 0.03;
    g.beginPath();
    g.arc(0, 0, R * 0.965, -Math.PI * 0.85, -Math.PI * 0.15);
    g.stroke();

    // Hai vòng đinh tán
    [[0.91, 40], [0.68, 28]].forEach(function (V) {
      for (var i = 0; i < V[1]; i++) {
        var a = i / V[1] * TAU;
        g.beginPath();
        g.arc(Math.cos(a) * R * V[0], Math.sin(a) * R * V[0], R * 0.018, 0, TAU);
        g.fillStyle = '#f2cc8c';
        g.fill();
      }
    });
    // Cửa buồng khói + bản lề
    g.beginPath();
    g.arc(0, 0, R * 0.6, 0, TAU);
    g.strokeStyle = '#c28c50';
    g.lineWidth = R * 0.035;
    g.stroke();
    [-0.18, 0.18].forEach(function (y) {
      hcn(g, -R * 0.58, R * y - R * 0.02, R * 1.0, R * 0.04, R * 0.02);
      g.fillStyle = '#d9a660';
      g.fill();
    });
    // Tay khoá giữa và biển tên hình thoi
    g.save();
    g.translate(0, R * 0.34);
    g.rotate(Math.PI / 4);
    g.fillStyle = '#e8bc7c';
    g.fillRect(-R * 0.1, -R * 0.1, R * 0.2, R * 0.2);
    g.fillStyle = '#3c2030';
    g.fillRect(-R * 0.07, -R * 0.07, R * 0.14, R * 0.14);
    g.restore();

    // Đèn pha (tâm ở (0, −0.56R))
    g.beginPath();
    g.arc(0, -R * 0.56, R * 0.25, 0, TAU);
    g.fillStyle = '#e8bc7c';
    g.fill();
    g.beginPath();
    g.arc(0, -R * 0.56, R * 0.2, 0, TAU);
    var ld = g.createRadialGradient(0, -R * 0.56, 0, 0, -R * 0.56, R * 0.2);
    ld.addColorStop(0, '#fffbe8');
    ld.addColorStop(0.6, '#ffe3a0');
    ld.addColorStop(1, '#f2a452');
    g.fillStyle = ld;
    g.fill();

    // Dầm đỡ, hai đệm va, lưới gạt đá
    [-1, 1].forEach(function (d) {            // bánh dẫn nhìn chính diện: hai vành đồng hẹp hai bên
      hcn(g, d * R * 0.72 - R * 0.1, R * 1.02, R * 0.2, R * 0.46, R * 0.05);
      g.fillStyle = '#7e4c28';
      g.fill();
    });
    hcn(g, -R * 1.25, R * 0.86, R * 2.5, R * 0.22, R * 0.03);
    g.fillStyle = dong(g, R * 0.86, R * 1.08);
    g.fill();
    [-1, 1].forEach(function (d) {
      g.beginPath();
      g.arc(d * R * 0.9, R * 0.97, R * 0.15, 0, TAU);
      g.fillStyle = '#f2cc8c';
      g.fill();
      g.beginPath();
      g.arc(d * R * 0.9, R * 0.97, R * 0.09, 0, TAU);
      g.fillStyle = '#6a3e22';
      g.fill();
    });
    g.beginPath();
    g.moveTo(-R * 1.05, R * 1.08);
    g.lineTo(R * 1.05, R * 1.08);
    g.lineTo(R * 0.14, R * 1.36);
    g.lineTo(-R * 0.14, R * 1.36);
    g.closePath();
    g.fillStyle = '#4c2c1a';
    g.fill();
    g.strokeStyle = '#d9a660';
    g.lineWidth = R * 0.02;
    for (var i = -4; i <= 4; i++) {
      g.beginPath();
      g.moveTo(i * R * 0.24, R * 1.08);
      g.lineTo(i * R * 0.035, R * 1.36);
      g.stroke();
    }
    return c;
  }

  /** Một toa của dải phim: rộng L, cao H. `duoi` = toa cuối, có đuôi bo tròn + đèn. rows = số tầng cửa sổ. */
  function buildToaDai(L, H, rows, duoi) {
    var c = E.makeCanvas(L, H);
    var g = c.getContext('2d');
    var bx = duoi ? L * 0.8 : L * 0.975;    // mép phải của thân toa
    if (duoi) {
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(bx, 0);
      g.quadraticCurveTo(L * 1.0, H * 0.5, bx, H);
      g.lineTo(0, H);
      g.closePath();
      g.clip();
    }
    var lg = g.createLinearGradient(0, 0, 0, H);
    lg.addColorStop(0, '#24120e');
    lg.addColorStop(0.05, '#c0884a');
    lg.addColorStop(0.085, '#5c3820');
    lg.addColorStop(0.5, '#4a2a18');
    lg.addColorStop(0.915, '#3a1f14');
    lg.addColorStop(0.95, '#b47e44');
    lg.addColorStop(1, '#1c0e0a');
    g.fillStyle = lg;
    g.fillRect(0, 0, L, H);

    // Hai hàng đinh tán như lỗ răng cưa của dải phim
    g.fillStyle = '#ffe0a6';
    var b = H * 0.04;
    for (var x = b; x < L; x += b * 1.25) {
      g.fillRect(x, H * 0.02, b * 0.5, H * 0.018);
      g.fillRect(x, H * 0.962, b * 0.5, H * 0.018);
    }

    // Cửa sổ
    var soCot = duoi ? 3 : 4;
    var cw = L * (duoi ? 0.8 : 0.975) / soCot;
    var trenCung = rows === 2 ? H * 0.16 : H * 0.24;
    var hang = rows === 2 ? H * 0.33 : H * 0.42;
    var gap = rows === 2 ? H * 0.05 : 0;
    var oS = [];
    for (var r = 0; r < rows; r++) {
      for (var k = 0; k < soCot; k++) {
        var wx = cw * (k + 0.17);
        var wy = trenCung + r * (hang + gap);
        var wW = cw * 0.66;
        cuaSo(g, wx, wy, wW, hang, true);
        oS.push({ x: wx + wW / 2, y: wy + hang / 2, r: r, k: k });
      }
    }
    // Ngôi sao đồng dập nổi giữa các cửa sổ
    g.fillStyle = '#e8bc7c';
    for (r = 0; r < rows; r++) {
      for (k = 1; k < soCot; k++) {
        var sy = trenCung + r * (hang + gap) + hang / 2;
        var sr = H * 0.018;
        g.beginPath();
        for (var a = 0; a < 8; a++) {
          var rr = a % 2 ? sr * 0.32 : sr;
          g[a ? 'lineTo' : 'moveTo'](cw * k - cw * 0.005 + Math.cos(a * Math.PI / 4) * rr, sy + Math.sin(a * Math.PI / 4) * rr);
        }
        g.closePath();
        g.fill();
      }
    }
    // Đường viền ngang đồng
    g.fillStyle = 'rgba(232, 188, 124, .8)';
    g.fillRect(0, H * 0.1, L, H * 0.008);
    g.fillRect(0, H * 0.89, L, H * 0.008);
    // Cột đứng giữa các cửa sổ
    g.fillStyle = 'rgba(0, 0, 0, .28)';
    for (k = 0; k <= soCot; k++) g.fillRect(cw * k - L * 0.004, H * 0.1, L * 0.008, H * 0.8);

    if (duoi) {
      // Đuôi: ánh viền hồng + đèn đỏ
      g.strokeStyle = 'rgba(255, 170, 130, .8)';
      g.lineWidth = L * 0.008;
      g.beginPath();
      g.moveTo(bx, 0);
      g.quadraticCurveTo(L * 1.0, H * 0.5, bx, H);
      g.stroke();
    } else {
      // Khe nối giữa hai toa
      g.fillStyle = '#0e0810';
      g.fillRect(bx, 0, L - bx, H);
      g.fillStyle = 'rgba(180, 120, 80, .35)';
      for (var y = 0; y < H; y += H * 0.03) g.fillRect(bx, y, L - bx, H * 0.012);
    }
    return { c: c, oS: oS };
  }

  /** Khối khói tròn sần: alpha = tròn + nhiễu, ánh sáng từ một phía nên có khối. */
  function buildKhoi(S, seed, ma, mb, mc) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var img = g.createImageData(S, S);
    var d = img.data;
    for (var j = 0; j < S; j++) {
      for (var i = 0; i < S; i++) {
        var x = i / (S - 1) * 2 - 1;
        var y = j / (S - 1) * 2 - 1;
        var r = Math.sqrt(x * x + y * y);
        if (r >= 1) continue;
        var n = fbm(x * 2.2 + seed * 3.3, y * 2.2, seed + 5, 4);
        var mat = E.smooth((1 - r) / 0.62) * E.smooth((n - 0.3 + (1 - r) * 0.36) / 0.3);
        if (mat <= 0.002) continue;
        // sáng phía trên trái
        var sang = Math.max(0, Math.min(1, 0.55 - x * 0.42 - y * 0.55 + (n - 0.5) * 1.5));
        var p = (j * S + i) * 4;
        for (var q = 0; q < 3; q++) {
          var A = sang < 0.5 ? ma[q] + (mb[q] - ma[q]) * sang * 2 : mb[q] + (mc[q] - mb[q]) * (sang - 0.5) * 2;
          d[p + q] = A;
        }
        d[p + 3] = mat * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Nền khói kín màn: tím mận đậm cuộn hồng cam, khoảng trống nhỏ thì được phóng lên nên mềm sẵn. */
  function buildKhoiNen(W, H) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var img = g.createImageData(W, H);
    var d = img.data;
    for (var j = 0; j < H; j++) {
      for (var i = 0; i < W; i++) {
        var x = i / W * 4.4;
        var y = j / W * 4.4;
        var w1 = fbm(x + 1, y, 3, 4);
        var n = fbm(x + w1 * 2.6, y + w1 * 2.2, 8, 5);
        var k = Math.max(0, Math.min(1, (n - 0.34) / 0.36));
        var p = (j * W + i) * 4;
        // tím chàm → mận hồng → cam nhạt ở đỉnh cuộn
        var a = k < 0.6 ? k / 0.6 : 1;
        var b = k < 0.6 ? 0 : (k - 0.6) / 0.4;
        d[p] = 52 + (176 - 52) * a + (240 - 176) * b;
        d[p + 1] = 24 + (58 - 24) * a + (128 - 58) * b;
        d[p + 2] = 84 + (116 - 84) * a + (96 - 116) * b;
        d[p + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Lỗ mở khói: đốm tròn đặc viền sần (dùng với destination-out). */
  function buildLo(S) {
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var img = g.createImageData(S, S);
    var d = img.data;
    for (var j = 0; j < S; j++) {
      for (var i = 0; i < S; i++) {
        var x = i / (S - 1) * 2 - 1;
        var y = j / (S - 1) * 2 - 1;
        var r = Math.sqrt(x * x + y * y);
        var n = fbm(x * 2.6 + 9, y * 2.6, 21, 4);
        var a = E.smooth((1 - r + (n - 0.5) * 0.7) / 0.34);
        d[(j * S + i) * 4 + 3] = a * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Vệt đèn pha: quạt hẹp từ đỉnh (0, H/2) sang phải, mờ dần. */
  function buildPha(W, H) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var lg = g.createRadialGradient(0, H / 2, 0, 0, H / 2, W);
    lg.addColorStop(0, 'rgba(255, 244, 208, .95)');
    lg.addColorStop(0.3, 'rgba(255, 220, 160, .42)');
    lg.addColorStop(0.7, 'rgba(255, 180, 130, .14)');
    lg.addColorStop(1, 'rgba(255, 160, 120, 0)');
    g.fillStyle = lg;
    for (var i = 0; i < 16; i++) {           // nhiều quạt mỏng chồng nhau thì mép mềm, không ra từng bậc
      var rong = 0.5 * Math.pow(1 - i / 16, 1.4) + 0.03;
      g.globalAlpha = 0.11;
      g.beginPath();
      g.moveTo(0, H / 2);
      g.lineTo(W, H / 2 - H * rong);
      g.lineTo(W, H / 2 + H * rong);
      g.closePath();
      g.fill();
    }
    return c;
  }

  E.define('tau-ngan-ha', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var day = 0.55 + s.density * 0.75;
      s.day = day;
      s.wi = Math.round(w);
      s.hi = Math.round(h);
      s.cheo = Math.sqrt(w * w + h * h);
      s.soSao = 2400 * day * (w * h) / (1280 * 720);

      s.hatRay = E.glow(Math.max(5, Math.round(u * 1.1)), [[0, 'rgba(255, 252, 240, 1)'], [0.22, 'rgba(255, 216, 170, .85)'], [0.5, 'rgba(255, 160, 120, .22)'], [1, 'rgba(255, 140, 110, 0)']]);
      s.saoLap = [buildFlare(Math.max(9, u * 2.6), '255, 196, 170'), buildFlare(Math.max(9, u * 2.6), '210, 196, 255')];
      s.loeDen = buildFlare(Math.max(24, Math.min(w, h) * 0.32), '255, 196, 130');
      s.loeNho = buildFlare(Math.max(10, u * 3), '255, 210, 150');
      s.demSao = E.glow(Math.max(4, Math.round(u * 0.6)), [[0, 'rgba(255, 250, 236, 1)'], [0.3, 'rgba(255, 196, 150, .7)'], [1, 'rgba(255, 150, 120, 0)']]);
      s.quangCua = E.glow(64, [[0, 'rgba(255, 226, 150, .75)'], [0.45, 'rgba(255, 170, 90, .26)'], [1, 'rgba(255, 140, 80, 0)']]);
      s.quangDo = E.glow(64, [[0, 'rgba(255, 110, 90, .9)'], [0.4, 'rgba(255, 70, 70, .3)'], [1, 'rgba(255, 60, 70, 0)']]);

      // Tuyến ray + lớp nền bốn cảnh
      var bo = s.portrait ? TUYEN_DOC : TUYEN_NGANG;
      s.tuyen = bo.map(function (T) {
        return buildTuyen(T, w, h, s.portrait);
      });
      var NW = 220;
      var NH = Math.max(60, Math.round(NW * h / w));
      var matDo = buildMatDo(NW, NH);
      s.canh = [];
      for (i = 0; i < SO_CANH; i++) s.canh.push(buildCanh(s, i, matDo, NW, NH));

      // Đoàn tàu nhỏ: sprite to gấp ~4 lần cỡ hiển thị. Độ dài đơn vị + khoảng cách đo bằng đơn vị thế giới.
      var TL = s.portrait ? 1.4 : 1;
      s.tl = TL;
      var dm = buildDauMay(520, 230);
      var tt = buildToaThan(230, 200);
      var tk = buildToa(460, 200);
      s.doan = [
        { sp: dm, dai: 0.34 * TL, cao: 0.15 * TL },
        { sp: tt, dai: 0.15 * TL, cao: 0.13 * TL },
        { sp: tk, dai: 0.3 * TL, cao: 0.13 * TL },
        { sp: tk, dai: 0.3 * TL, cao: 0.13 * TL },
        { sp: tk, dai: 0.3 * TL, cao: 0.13 * TL }
      ];
      s.banhTo = buildBanh(48, true);
      s.banhNho = buildBanh(32, false);

      // Đầu tàu chính diện: hai cỡ
      s.mat = buildMatTau(1024);
      s.matNho = buildMatTau(220);

      // Dải toa kín màn
      var tiLe = 0.72;                         // dựng nhỏ hơn màn, lúc vụt qua không cần nét căng
      var rows = s.portrait ? 2 : 1;
      var hD = Math.round(h * 1.06 * tiLe);
      var lD = Math.round((s.portrait ? 1.7 : 1.06) * w * tiLe);
      s.dai = { tiLe: tiLe, H: h * 1.06, L: lD / tiLe };
      s.dai.toa = buildToaDai(lD, hD, rows, false);
      s.dai.duoi = buildToaDai(Math.round(lD * 0.9), hD, rows, true);
      s.dai.soToa = s.portrait ? 2 : 3;
      s.dai.tong = s.dai.soToa * s.dai.L + s.dai.L * 0.9;

      // Khói
      var cam = [
        [[92, 28, 112], [226, 78, 122], [255, 170, 122]],
        [[78, 26, 124], [204, 66, 146], [255, 146, 130]],
        [[108, 30, 100], [244, 100, 100], [255, 192, 126]]
      ];
      s.khoi = cam.map(function (m, n) {
        return buildKhoi(150, n + 1, m[0], m[1], m[2]);
      });
      var KW = 320;
      var KH = Math.round(KW * h / w);
      s.khoiNen = buildKhoiNen(KW, KH);
      s.lo = buildLo(180);
      s.dem = E.makeCanvas(KW, KH);
      s.demG = s.dem.getContext('2d');
      s.pha = buildPha(640, 300);

      // Khói nhả từ ống khói
      var ph = [];
      var soPh = Math.round(44 * day);
      for (i = 0; i < soPh; i++) {
        ph.push({ n: i, pha: rand(), dx: rand(), dy: rand(), sp: 0.7 + rand() * 0.5, rot: rand() * TAU, q: rand() < 0.5 ? 0 : rand() < 0.5 ? 1 : 2 });
      }
      s.phun = ph;
      var ha = [];
      for (i = 0; i < Math.round(26 * day); i++) ha.push({ pha: rand(), dx: rand(), dy: rand(), sp: 0.5 + rand() * 0.8, nh: rand() * TAU });
      s.hatKhoi = ha;

      // Sao lấp lánh ở trời: tránh khối chữ
      var lon = [];
      var thu = 0;
      var lim = s.portrait ? 0.46 : 0.34;
      while (lon.length < (s.portrait ? 30 : 38) && thu++ < 3000) {
        var x = rand();
        var y = rand() * 0.72;
        if (Math.abs(x - 0.5) < lim && Math.abs(y - 0.5) < (s.portrait ? 0.25 : 0.31)) continue;
        lon.push({ x: x * w, y: y * h, pha: rand() * TAU, sp: 0.4 + rand() * 1.1, r: 0.32 + rand() * 0.75, mau: rand() < 0.6 ? 0 : 1 });
      }
      s.lon = lon;

      // Vệt tốc độ lúc lao tới
      var vet = [];
      for (i = 0; i < 70; i++) vet.push({ a: rand() * TAU, r: 0.06 + rand() * 0.2, l: 0.4 + rand() * 1.1, tre: rand() * 0.1 });
      s.vet = vet;

      // Khối khói cuộn phủ màn
      var cuon = [];
      var cot = s.portrait ? 5 : 8;
      var dong_ = s.portrait ? 9 : 5;
      for (var a = 0; a < cot; a++) {
        for (var b = 0; b < dong_; b++) {
          cuon.push({
            x: (a + 0.5 + (rand() - 0.5) * 0.9) / cot, y: (b + 0.5 + (rand() - 0.5) * 0.9) / dong_,
            r: 0.75 + rand() * 0.7, rot: rand() * TAU, q: i++ % 3, sp: (rand() < 0.5 ? -1 : 1) * (0.7 + rand() * 1.2)
          });
        }
      }
      s.cuon = cuon;
      s.rCuon = Math.max(w / cot, h / dong_) * 1.25;
      var sk = [];
      for (i = 0; i < Math.round(170 * day); i++) {
        sk.push({ x: rand(), y: rand(), pha: rand() * TAU, sp: 5 + rand() * 9, r: 0.4 + rand() * 0.9, tre: rand() });
      }
      s.saoKhoi = sk;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var i;
      var cx = w / 2;
      var cy = h / 2;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var bung = Math.min(1, s.burst);
      var nDrop = drops.length;

      /* ── Hệ số phóng thế giới: lao lại gần rồi trả về lúc bị che ── */
      var zoom = 0;
      var i0 = 0;                 // mốc đầu còn cần xét (mốc cũ đã thay trời xong thì bỏ)
      for (i = 0; i < nDrop; i++) {
        var q0 = t - drops[i];
        if (q0 <= 0) continue;
        var lp = E.smooth(q0 / LAO);
        zoom += 0.16 * lp * lp * (1 - E.smooth((q0 - LAO - 0.04) / 0.1)) * bung;
        if (q0 > THAY + 0.3) i0 = i + 1;
      }

      /* ── Lớp trời + ray (dây chuyền theo mốc, mốc sau đè mốc trước) ── */
      ctx.save();
      if (zoom > 0.0005) {
        ctx.translate(cx, h * 0.76);
        ctx.scale(1 + zoom, 1 + zoom);
        ctx.translate(-cx, -h * 0.76);
      }
      ctx.drawImage(s.canh[mod(goc + i0, SO_CANH)], 0, 0, w, h);
      for (i = i0; i < nDrop; i++) {
        var q1 = t - drops[i];
        if (q1 <= 0) continue;
        var kThay = E.smooth((q1 - THAY) / 0.3);
        if (kThay <= 0) continue;
        ctx.globalAlpha = kThay;
        ctx.drawImage(s.canh[mod(goc + i + 1, SO_CANH)], 0, 0, w, h);
      }
      ctx.globalAlpha = 1;

      /* ── Sao lấp lánh + sao rơi ── */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.lon.length; i++) {
        var st = s.lon[i];
        var nh = 0.5 + 0.5 * Math.sin(t * st.sp + st.pha);
        var nhon = Math.pow(0.5 + 0.5 * Math.sin(t * st.sp * 0.41 + st.pha * 1.7), 14);
        var fl = s.saoLap[st.mau];
        var R = fl.width / 2 * st.r * (0.42 + nh * 0.38 + nhon * 0.75);
        ctx.globalAlpha = Math.min(1, 0.22 + nh * 0.42 + nhon * 0.5);
        ctx.drawImage(fl, st.x - R, st.y - R, R * 2, R * 2);
      }
      veSaoRoi(ctx, s, t);
      ctx.restore();

      /* ── Các chuyến tàu nhỏ: chuyến 0 có từ đầu, mỗi mốc sinh thêm một chuyến ── */
      for (i = -1; i < nDrop; i++) {
        var sinh = i < 0 ? -40 : drops[i];
        var tuoi = t - sinh;
        if (tuoi <= 0 && i >= 0) continue;
        var hien = i < 0 ? 1 : E.smooth((tuoi - HIEN) / (HIEN_XONG - HIEN));
        var di = i + 1 < nDrop ? t - drops[i + 1] : -1;
        var mat = di > 0 ? 1 - E.smooth(di / 0.14) : 1;
        var env = hien * mat;
        if (env <= 0.004) continue;
        veDoanTau(ctx, s, t, s.tuyen[mod(goc + i + 1, SO_CANH)], Math.max(0, tuoi + (i < 0 ? 0 : -HIEN)), env);
      }
      ctx.restore();

      /* ── Phần của từng mốc, cũ trước mới sau ── */
      for (i = 0; i < nDrop; i++) {
        var q = t - drops[i];
        if (q <= 0 || q >= TAN) continue;
        veMoc(ctx, s, q, s.tuyen[mod(goc + i, SO_CANH)], drops[i], bung, i > 0 ? drops[i - 1] : -40);
      }

      /* ── Nệm nhẹ sau chữ + tối bốn góc ── */
      var phu = 0;                  // nệm lùi đi khi tàu + khói đang kín màn, kẻo đèn pha thành đĩa xám
      for (i = 0; i < nDrop; i++) {
        var qp = t - drops[i];
        if (qp > 0) phu = Math.max(phu, E.smooth(qp / 0.2) * (1 - E.smooth((qp - 0.8) / 0.22)));
      }
      var nem = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.34);
      nem.addColorStop(0, 'rgba(14, 8, 30, .3)');
      nem.addColorStop(0.6, 'rgba(14, 8, 30, .13)');
      nem.addColorStop(1, 'rgba(14, 8, 30, 0)');
      ctx.fillStyle = nem;
      ctx.globalAlpha = 1 - phu;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.45, cx, cy, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(6, 3, 18, 0)');
      vig.addColorStop(1, 'rgba(6, 3, 18, .42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });

  /** Sao rơi lác đác: mỗi rãnh một chu kỳ, vị trí theo hash — chỉ ở dải trên và hai bên. */
  function veSaoRoi(ctx, s, t) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var soRanh = 5;
    for (var r = 0; r < soRanh; r++) {
      var CK = 5.5 + r * 1.3;
      var so = Math.floor((t + r * 2.1) / CK);
      var p = (t + r * 2.1) / CK - so;
      var song = 0.26;              // sống 26% chu kỳ
      if (p >= song || so < 0) continue;
      var q = p / song;
      var bx = E.hash2(so, r + 3);
      var by = E.hash2(so, r + 31);
      var ben = bx < 0.5 ? 1 : -1;
      var x0 = ben > 0 ? bx * 2 * 0.2 * w : w - (bx - 0.5) * 2 * 0.2 * w;
      var y0 = by * (s.portrait ? 0.14 : 0.26) * h;
      var dai = (0.2 + E.hash2(so, r + 9) * 0.14) * Math.max(w, h);
      var dx = ben * dai * 0.42;
      var dy = dai * 0.34;
      var x = x0 + dx * q;
      var y = y0 + dy * q;
      var a = E.smooth(q / 0.22) * (1 - E.smooth((q - 0.6) / 0.4));
      if (a < 0.01) continue;
      var dvx = dx / Math.sqrt(dx * dx + dy * dy);
      var dvy = dy / Math.sqrt(dx * dx + dy * dy);
      var L = u * 8.5 * (0.5 + q * 0.5);
      var lg = ctx.createLinearGradient(x, y, x - dvx * L, y - dvy * L);
      lg.addColorStop(0, 'rgba(255, 246, 226, ' + (0.85 * a).toFixed(3) + ')');
      lg.addColorStop(0.4, 'rgba(255, 180, 150, ' + (0.32 * a).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(255, 150, 140, 0)');
      ctx.strokeStyle = lg;
      ctx.lineWidth = Math.max(1, u * 0.16);
      ctx.lineCap = 'round';
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - dvx * L, y - dvy * L);
      ctx.stroke();
      var Rf = s.loeNho.width / 2 * 0.5;
      ctx.globalAlpha = a;
      ctx.drawImage(s.loeNho, x - Rf, y - Rf, Rf * 2, Rf * 2);
    }
  }

  /** Vị trí đầu tàu (độ dài cung) của một chuyến ở tuổi `tuoi`: trôi chậm dần từ sA về sB, không bao giờ đứng hẳn. */
  function viTriDau(T, tuoi) {
    return T.sA + (T.sB - T.sA) * (1 - Math.exp(-tuoi / 16)) * (0.92 + 0.08 * Math.min(1, tuoi / 40));
  }

  /** Vẽ cả đoàn tàu nhỏ trên tuyến T. */
  function veDoanTau(ctx, s, t, T, tuoi, env) {
    var dau = viTriDau(T, tuoi);
    var u = s.u;
    var k;
    var S = dau;
    var dsDon = [];
    for (k = 0; k < s.doan.length; k++) {
      var d = s.doan[k];
      var P = T.at(S);              // đầu đơn vị (hướng về phía gần)
      var Q = T.at(S + d.dai);      // đuôi đơn vị
      dsDon.push({ d: d, P: P, Q: Q });
      S += d.dai + 0.016 * s.tl;
    }
    var dao = dsDon[0].P.x > dsDon[0].Q.x ? 1 : -1;    // +1: đầu tàu chạy sang phải
    var hd = dsDon[0];
    var sc = hd.P.sc;

    // chùm đèn pha xuống ray
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.5 * env;
    var pR = u * 2.4;
    ctx.drawImage(s.quangCua, hd.P.x + dao * pR * 0.2 - pR * 1.2, hd.P.y - sc * 0.08 - pR * 0.8, pR * 2.4, pR * 1.6);
    ctx.restore();

    /* Vẽ từ xa tới gần (đuôi trước) để toa gần đè toa xa. */
    for (k = dsDon.length - 1; k >= 0; k--) {
      var D = dsDon[k];
      var a = D.P;
      var b = D.Q;
      var dx = a.x - b.x;
      var dy = a.y - b.y;
      var len = Math.max(u * 0.4, Math.sqrt(dx * dx + dy * dy));
      var mx = (a.x + b.x) / 2;
      var my = (a.y + b.y) / 2;
      var cao = D.d.cao * (a.sc + b.sc) / 2;
      var sp = D.d.sp;
      ctx.save();
      ctx.globalAlpha = env;
      ctx.translate(mx, my);
      ctx.rotate(dao > 0 ? Math.atan2(dy, dx) : Math.atan2(-dy, -dx));
      ctx.scale(dao, 1);                         // sprite luôn quay +x, nên lật khi chạy sang trái
      // bóng đổ mềm xuống đất
      ctx.fillStyle = 'rgba(4, 2, 16, .55)';
      ctx.beginPath();
      ctx.ellipse(0, 0, len * 0.52, Math.max(1, cao * 0.09), 0, 0, TAU);
      ctx.fill();
      ctx.drawImage(sp.c, -len / 2, -cao, len, cao);
      // bánh quay
      for (var bx = 0; bx < sp.banh.length; bx++) {
        var B = sp.banh[bx];
        var R = B[1] * cao;
        var img = B[2] ? s.banhTo : s.banhNho;
        ctx.save();
        ctx.translate(-len / 2 + B[0] * len, -R * 0.96);
        ctx.rotate(t * 2.6);
        ctx.drawImage(img, -R, -R, R * 2, R * 2);
        ctx.restore();
      }
      // thanh truyền đầu máy
      if (k === 0) {
        var R0 = sp.banh[0][1] * cao;
        var ox = R0 * 0.55 * Math.cos(t * 2.6);
        var oy = R0 * 0.55 * Math.sin(t * 2.6);
        ctx.strokeStyle = 'rgba(255, 224, 170, .95)';
        ctx.lineWidth = Math.max(0.8, cao * 0.03);
        ctx.beginPath();
        ctx.moveTo(-len / 2 + sp.banh[0][0] * len + ox, -R0 + oy);
        ctx.lineTo(-len / 2 + sp.banh[2][0] * len + ox, -R0 + oy);
        ctx.stroke();
      }
      // cửa sổ lung linh
      if (sp.cuaSo) {
        ctx.globalCompositeOperation = 'lighter';
        for (var o = 0; o < 5; o++) {
          var nhay = 0.55 + 0.45 * Math.sin(t * (1.1 + o * 0.3) + o * 2.2 + k);
          ctx.globalAlpha = env * (0.28 + 0.3 * nhay);
          var q = cao * 0.5;
          ctx.drawImage(s.quangCua, -len / 2 + len * (0.144 + o * 0.178) - q / 2, -cao * 0.5 - q / 2, q, q);
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.restore();
    }

    // đốm đèn pha trước mũi đầu máy
    var dm = dsDon[0];
    var cDm = dm.d.cao * sc;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var rF = s.loeNho.width / 2 * (0.9 + 0.1 * Math.sin(t * 3));
    ctx.globalAlpha = 0.85 * env;
    ctx.drawImage(s.loeNho, dm.P.x - rF, dm.P.y - cDm * (1 - dm.d.sp.den[1]) - rF, rF * 2, rF * 2);
    ctx.restore();

    /* Khói sao nhả từ ống khói, trôi ngược chiều chạy rồi nở dần, không bay vào khối chữ. */
    var ongX = dm.P.x + (dm.Q.x - dm.P.x) * (1 - dm.d.sp.khoi[0]);
    var ongY = dm.P.y + (dm.Q.y - dm.P.y) * (1 - dm.d.sp.khoi[0]) - cDm * (1 - dm.d.sp.khoi[1]);
    var i;
    var P_ = s.phun;
    var CK = 5.2;
    for (i = 0; i < P_.length; i++) {
      var ph = P_[i];
      var lk = ((t / CK * ph.sp + ph.pha) % 1 + 1) % 1;
      var a2 = Math.pow(lk, 0.7);
      var kx = ongX - dao * (u * 2.2 * a2 * 7.5 + (ph.dx - 0.5) * u * 3.2 * lk);
      var ky = ongY - u * 8 * Math.pow(lk, 0.62) * (0.6 + ph.dy * 0.55) + u * 1.6 * lk * lk;
      var r = u * (0.5 + lk * 4.4) * (0.7 + ph.dy * 0.6);
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(ph.rot + t * 0.35 * (ph.dx - 0.5));
      ctx.globalAlpha = env * 0.72 * E.smooth(lk / 0.05) * Math.pow(1 - lk, 1.7);
      ctx.drawImage(s.khoi[ph.q], -r, -r, r * 2, r * 2);
      ctx.restore();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var HK = s.hatKhoi;
    var Rh = s.demSao.width / 2;
    for (i = 0; i < HK.length; i++) {
      var hh = HK[i];
      var l2 = ((t / CK * hh.sp + hh.pha) % 1 + 1) % 1;
      var a3 = Math.pow(l2, 0.7);
      var hx = ongX - dao * (u * 2.2 * a3 * 7.5 + (hh.dx - 0.5) * u * 4.5 * l2);
      var hy = ongY - u * 8 * Math.pow(l2, 0.62) * (0.5 + hh.dy * 0.8);
      var lap = 0.5 + 0.5 * Math.sin(t * 5 + hh.nh);
      ctx.globalAlpha = env * (0.3 + 0.7 * lap) * E.smooth(l2 / 0.06) * Math.pow(1 - l2, 1.2);
      var rr = Rh * (0.5 + hh.dy * 0.7);
      ctx.drawImage(s.demSao, hx - rr, hy - rr, rr * 2, rr * 2);
    }
    ctx.restore();
  }

  /** Mọi thứ của một mốc: khói → dải toa → vệt + đèn → đầu tàu. q = giây (nhịp gốc) sau mốc. */
  function veMoc(ctx, s, q, T, moc, bung, mocTruoc) {
    var w = s.w;
    var h = s.h;

    /* ── Khói sao cuộn: nền kín màn + các khối + sao ── */
    if (q > LAO - 0.02) veKhoi(ctx, s, q, bung);

    /* ── Dải toa ── */
    if (q > LAO - 0.02 && q < HET + 0.1) veDaiToa(ctx, s, q, bung);

    /* ── Đầu tàu ── */
    if (q < CAT + 0.02) {
      // điểm xuất phát: đầu máy của chuyến đang chạy trên tuyến cũ
      var tuoi = Math.max(0, moc - mocTruoc - (mocTruoc > -40 ? HIEN : 0));
      var P = T.at(viTriDau(T, tuoi));
      var cDm = 0.15 * s.tl * P.sc;
      var k = Math.min(1, q / LAO);
      var RmuC = 0.64 * s.cheo;                 // bán kính nồi hơi lúc phủ kín
      var R0 = cDm * 0.5;                       // bán kính nồi hơi lúc còn ở xa
      var mu = Math.pow(k, 2.1);
      var Rn = R0 * Math.pow(RmuC / R0, mu);
      var xt = E.lerp(P.x, w / 2, E.smooth(k * k * 0.5 + k * 0.5));
      var yt = E.lerp(P.y - cDm * 0.5, h * 0.48, E.smooth(k * k * 0.5 + k * 0.5));
      // sau LAO: trượt sang trái, đủ để mép phải nồi hơi rời màn
      var ra = q > LAO ? (q - LAO) / (CAT - LAO) : 0;
      xt -= (RmuC + w / 2 + s.cheo * 0.06) * ra * ra * (3 - 2 * ra);
      var hien = E.smooth(q / 0.11) * bung;

      // Vệt tốc độ + đèn pha sau lưng đầu tàu
      var vetA = E.smooth(q / 0.1) * (1 - E.smooth((q - LAO + 0.08) / 0.14)) * bung;
      if (vetA > 0.01) veVet(ctx, s, q, xt, yt, vetA);

      var denY = yt - Rn * 0.56;
      var pa = E.smooth(q / 0.13) * (1 - E.smooth((q - LAO + 0.1) / 0.14)) * bung;
      if (pa > 0.01) {
        var goc = -2.6 + 2.0 * E.smooth(q / LAO);
        var doDai = s.cheo * 1.15;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.translate(xt, denY);
        ctx.rotate(goc);
        ctx.globalAlpha = 0.72 * pa;
        ctx.drawImage(s.pha, 0, -doDai * 0.27, doDai, doDai * 0.54);
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = hien;
      var img = Rn < 90 ? s.matNho : s.mat;
      var nua = Rn / 0.36 / 2;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, xt - nua, yt - nua, nua * 2, nua * 2);
      ctx.restore();

      // Loé đèn pha: lên dần, đỉnh trước khi phủ kín
      var fl = Math.exp(-Math.pow((q - LAO * 0.82) / 0.13, 2)) * hien;
      var den2 = E.smooth(q / 0.12) * (1 - E.smooth((q - LAO) / 0.13)) * bung;
      if (den2 > 0.01) {
        var rf = s.loeDen.width / 2 * (0.16 + 1.1 * fl + Math.min(0.5, Rn / s.cheo));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, den2 * (0.6 + 0.4 * fl));
        ctx.drawImage(s.loeDen, xt - rf, denY - rf, rf * 2, rf * 2);
        ctx.restore();
      }
    }
  }

  /** Sao giãn thành vệt toả từ tâm đầu tàu. */
  function veVet(ctx, s, q, x, y, a) {
    var cheo = s.cheo;
    var g = Math.max(1, s.u * 0.14);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineWidth = g;
    ctx.strokeStyle = 'rgba(255, 216, 180, ' + (0.62 * a).toFixed(3) + ')';
    ctx.beginPath();
    for (var i = 0; i < s.vet.length; i++) {
      var V = s.vet[i];
      var p = Math.max(0, (q - V.tre) / LAO);
      var r0 = cheo * V.r * (1 + 3.2 * p * p);
      var r1 = r0 * (1 + V.l * p * 1.1);
      var c = Math.cos(V.a);
      var d = Math.sin(V.a);
      ctx.moveTo(x + c * r0, y + d * r0);
      ctx.lineTo(x + c * r1, y + d * r1);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** Dải toa kín màn, tầng này ngay sau mốc đã ẩn sau đầu tàu. */
  function veDaiToa(ctx, s, q, bung) {
    var w = s.w;
    var h = s.h;
    var D = s.dai;
    var vanToc = (w * 1.05 + D.tong) / (HET - LAO);     // điểm ảnh / giây nhịp gốc
    var xDuoi = w + D.tong - vanToc * Math.max(0, q - LAO) + vanToc * 0.02; // mép PHẢI của đoàn
    var y = (h - D.H) / 2;
    var a = E.smooth((q - LAO + 0.02) / 0.05) * (1 - E.smooth((q - HET - 0.02) / 0.08)) * bung;
    if (a <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = a;
    // đuôi
    var Ld = D.L * 0.9;
    var xd = xDuoi - Ld;
    if (xd < w && xd + Ld > 0) ctx.drawImage(D.duoi.c, xd, y, Ld, D.H);
    // các toa
    for (var i = 0; i < D.soToa; i++) {
      var x = xd - (i + 1) * D.L;
      if (x < w && x + D.L > 0) ctx.drawImage(D.toa.c, x, y, D.L, D.H);
    }
    // cửa sổ loé liên tiếp: mỗi ô bừng khi đi qua giữa màn
    ctx.globalCompositeOperation = 'lighter';
    for (i = -1; i < D.soToa; i++) {
      var x0 = i < 0 ? xd : xd - (i + 1) * D.L;
      var src = i < 0 ? D.duoi : D.toa;
      var tl = (i < 0 ? Ld : D.L) / src.c.width;
      var tlY = D.H / src.c.height;
      for (var o = 0; o < src.oS.length; o++) {
        var O = src.oS[o];
        var wx = x0 + O.x * tl;
        if (wx < -w * 0.3 || wx > w * 1.3) continue;
        var kc = (wx - w / 2) / (w * 0.55);
        var chop = Math.exp(-kc * kc * 1.4) * (0.45 + 0.55 * E.hash2(o + i * 7 + 90, 4));
        var r = D.H * (s.portrait ? 0.3 : 0.46);
        ctx.globalAlpha = a * 0.5 * chop;
        ctx.drawImage(s.quangCua, wx - r, O.y * tlY + y - r, r * 2, r * 2);
      }
    }
    ctx.restore();
    // đèn đỏ đuôi tàu
    var rD = D.H * 0.2;
    var yd = y + D.H * 0.5;
    var xn = xDuoi - D.L * 0.9 * 0.03;
    if (xn > -rD && xn < w + rD) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.9 * a;
      ctx.drawImage(s.quangDo, xn - rD, yd - rD, rD * 2, rD * 2);
      ctx.restore();
    }
  }

  /** Khói cuộn: nền đục (mở lỗ từ giữa ra), khối khói lăn, sao lấp lánh. */
  function veKhoi(ctx, s, q, bung) {
    var w = s.w;
    var h = s.h;
    var cx = w / 2;
    var cy = h / 2;
    var i;
    var moK = E.smooth((q - MO) / (MO_XONG - MO));
    var hienN = E.smooth((q - LAO) / 0.08);        // đang nấp sau đầu tàu
    var chot = 1 - E.smooth((q - MO_XONG) / (TAN - 0.16 - MO_XONG));

    // Nền: vẽ vào giấy nháp, đục lỗ, rồi phủ lên màn
    if (hienN * chot > 0.005) {
      var g = s.demG;
      var KW = s.dem.width;
      var KH = s.dem.height;
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, KW, KH);
      // cuộn: phóng + dịch nhẹ theo q
      var sc = 1.08 + q * 0.12;
      var ox = KW / 2 - KW * sc / 2 + Math.sin(q * 1.6) * KW * 0.02;
      var oy = KH / 2 - KH * sc / 2 + Math.cos(q * 1.3) * KH * 0.02;
      g.drawImage(s.khoiNen, ox, oy, KW * sc, KH * sc);
      if (moK > 0) {
        var r = moK * Math.sqrt(KW * KW + KH * KH) * 1.3;
        g.globalCompositeOperation = 'destination-out';
        g.translate(KW / 2, KH / 2);
        g.rotate(q * 0.9);
        g.drawImage(s.lo, -r, -r, r * 2, r * 2);
        g.setTransform(1, 0, 0, 1, 0, 0);
      }
      ctx.save();
      ctx.globalAlpha = hienN * chot * bung;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(s.dem, 0, 0, w, h);
      ctx.restore();
    }

    // Khối khói lăn, bị đẩy ra ngoài + xoáy khi tan
    ctx.save();
    var xoay = moK * 0.42;
    var cc = Math.cos(xoay);
    var ss = Math.sin(xoay);
    for (i = 0; i < s.cuon.length; i++) {
      var C = s.cuon[i];
      var vx = C.x * w - cx;
      var vy = C.y * h - cy;
      var kc = Math.sqrt(vx * vx / (w * w) + vy * vy / (h * h)) * 2;   // 0 giữa .. 1.4 góc
      var tre = kc * 0.26;
      var tan = E.smooth((q - MO + 0.02 - tre) / (0.26 + kc * 0.26));
      var a = E.smooth((q - LAO) / 0.1) * (1 - tan) * bung;
      if (a <= 0.01) continue;
      var day = 1 + tan * (0.5 + kc * 0.5);
      var x = cx + (vx * cc - vy * ss) * day;
      var y = cy + (vx * ss + vy * cc) * day;
      var R = s.rCuon * C.r * (0.86 + (q - LAO) * 0.32 + tan * 0.3);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(C.rot + C.sp * q * 0.9);
      ctx.globalAlpha = a * 0.9;
      ctx.drawImage(s.khoi[C.q], -R, -R, R * 2, R * 2);
      ctx.restore();
    }
    ctx.restore();

    // Sao lấp lánh trong khói
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var Rl = s.demSao.width / 2;
    for (i = 0; i < s.saoKhoi.length; i++) {
      var Sa = s.saoKhoi[i];
      var xaT = Math.sqrt(Math.pow(Sa.x - 0.5, 2) + Math.pow(Sa.y - 0.5, 2)) * 1.6;   // giữa màn tắt trước cho chữ hiện
      var a2 = E.smooth((q - HET + 0.2 - Sa.tre * 0.2) / 0.16) * (1 - E.smooth((q - 0.92 - xaT * 0.4 - Sa.tre * 0.3) / 0.3));
      if (a2 < 0.01) continue;
      var xa = cx + (Sa.x - 0.5) * w * (1 + moK * 0.3);
      var ya = cy + (Sa.y - 0.5) * h * (1 + moK * 0.3) + q * q * s.u * 1.5;
      ctx.globalAlpha = a2 * (0.45 + 0.55 * Math.sin(q * Sa.sp + Sa.pha) * Math.sin(q * Sa.sp + Sa.pha)) * bung;
      var loe = i % 3 === 0;                // một phần ba là sao bốn tia, còn lại là bụi
      var anh = loe ? s.saoLap[i % 2] : s.demSao;
      var rr = (loe ? anh.width / 2 * 0.9 : Rl * 1.2) * Sa.r;
      ctx.drawImage(anh, xa - rr, ya - rr, rr * 2, rr * 2);
    }
    ctx.restore();
  }
})();
