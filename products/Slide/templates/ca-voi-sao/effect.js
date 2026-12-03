/*
 * Mẫu cưới "Cá Voi Ngân Hà" (ca-voi-sao) — user đặt 2026-11-01 (đợt 5, 10 mẫu sao rơi / lấp lánh).
 * Khách thấy: "Cá voi kết từ ngàn vì sao bơi giữa trời; đổi cảnh, nó lướt sát qua kín màn."
 *
 * Tông: biển đêm XANH SÂU ánh tím, sao xanh băng; chữ trắng ánh băng (template.css).
 *
 * Nền: bốn tấm trời vẽ sẵn (bốn sắc biển: xanh tím / ngọc đêm / tím oải hương / cobalt), mỗi tấm có tinh vân như
 * nước sâu, vài luồng sáng rọi từ trên xuống, bụi sao. Trên đó: sao lấp lánh có tia, bụi sao rơi lất phất như tuyết
 * biển, và CON CÁ VOI LƯNG GÙ thật sự 3D — không phải ảnh dán:
 *   - Thân là một ỐNG QUÉT theo xương sống: vài chục đĩa tròn vẽ từ xa tới gần. Đĩa tô theo PHƯƠNG VUÔNG GÓC với
 *     trục thân (cylinder shading), xoay theo trục trên màn, nên chồng lên nhau không thành vảy và thân luôn mượt ở
 *     mọi góc nhìn, mọi độ gần (có 32 bản đĩa theo góc lăn: thấy lưng / thấy hông / thấy bụng).
 *   - Da là hàng nghìn hạt sao đặt trên mặt ống: sáng ở viền nhờ fresnel (nên đường viền thân tự hiện ra), có
 *     các rãnh họng, đường miệng, sống lưng; vây ngực, vây lưng, đuôi là mảng phẳng 3D có viền sao và gân.
 *
 * CHUYỂN CẢNH = CÁ VOI LƯỚT SÁT ỐNG KÍNH: xương sống bám theo một ĐƯỜNG BƠI 3D (Catmull-Rom). Sau mốc, cá voi vọt
 * lên, ngoặt vòng ra mép khung và lao về phía máy, lăn bụng về phía ta; đầu khổng lồ tràn vào, thân phủ kín màn trong
 * thoáng chốc — thấy rõ các rãnh bụng, một dải sáng chạy dọc thân; cuối cùng nó chúi xuống đáy khung, chiếc đuôi
 * xoè rộng hiện ra và QUẪY, tung một VÒM SAO cong qua đầu khối chữ. Sắc biển mới được đổi ngầm sau thân nó, nên
 * lúc đuôi rời đi là trời đã khác. Cá voi của cảnh mới bơi vào từ ngoài khung ở vị trí + hướng khác.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu. Mảng tạm trong `s` chỉ là chỗ tính
 *    nháp của khung hiện tại, không mang trạng thái qua khung.
 * ⚠️ Hai mốc sát nhau: mỗi mốc có CON CÁ RIÊNG. Nếu con trước chưa kịp bơi về (còn đang lướt), con của mốc sau xuất
 *    phát từ ngoài khung, còn con trước cứ bơi nốt. Nếu con trước đang bơi vào dở thì lấy đúng chỗ nó đứng tại mốc
 *    đó: hiệu hai mốc đã dời (`drops[i] − drops[i-1]`) không đổi theo t, nên chỗ đó là hằng số.
 * ⚠️ Đĩa thân không dùng gradient tròn: chồng đĩa có viền sáng sẽ thành xương cá (vì chỉ thấy lưỡi liềm ở mép).
 * ⚠️ Lúc gần máy đĩa rộng hơn 1000 px: phải bỏ bớt đĩa (bước theo bán kính), không thì nặng máy yếu.
 * ⚠️ Mảng bụng phủ giữa màn cố ý TỐI (xanh thép) vì `.stage::before` đè lên canvas; bụng sáng sẽ thành xám.
 * ⚠️ Điểm sát máy: z < ZN thì bỏ; vây có điểm vượt ZN thì bỏ cả mảng (đa giác chiếu qua sau máy sẽ lộn ngược).
 * ⚠️ Khung rAF đầu `t` có thể âm: mọi phép mod đi qua `dem()`.
 * Bản slide ảnh (photo-templates/ca-voi-sao/renderer.js) dựng hai effect: opts.lop 'troi' = trời + cá bơi yên (khi opts.caNghi),
 * opts.lop 'ca' = nền trong suốt, chỉ cá đang lướt + vòm sao, phủ LÊN ảnh để cá thật sự lướt qua che ảnh cũ. Không có lop là như cũ.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;          // chuyển cảnh chậm lại 1.5 lần; hằng số dưới đây vẫn viết theo nhịp gốc 1.4 s

  /* ── Mốc thời gian sau mốc đổi cảnh (nhịp gốc) ── */
  var Q_GIUA = 0.5;        // đầu cá qua giữa màn
  var Q_DUOI = 0.96;       // đuôi cá qua giữa màn (quãng thân phủ màn = Q_GIUA..Q_DUOI)
  var Q_QUAY = 1.1;        // đuôi quẫy mạnh nhất, tung vòm sao
  var Q_VAO = 1.25;        // cá của cảnh mới bắt đầu bơi vào (đang ở ngoài khung)
  var Q_HET = 1.62;        // cá cũ đã ra khỏi khung hẳn, thôi vẽ
  var Q_VE = 2.75;         // cá mới về tới chỗ
  var Q_VOM = 3.5;         // vòm sao tan hết

  var DAI = 8;             // chiều dài cá (đơn vị thế giới)
  var RMAX = 0.92;         // bán kính thân lớn nhất
  var ZN = 0.14;           // mặt phẳng cắt sát máy
  var NS = 72;             // số đốt xương sống
  var NM = 32;             // số bản đĩa thân theo góc lăn
  var SO_RANH = 38;        // số rãnh bụng

  /* Sắc biển: [đỉnh, giữa, đáy, tinh vân 1, tinh vân 2, luồng sáng] */
  var SAC = [
    ['#0b2a63', '#0a1648', '#190c4e', [58, 136, 226], [124, 84, 226], '126, 196, 255'],
    ['#07415f', '#06244c', '#0c1752', [34, 176, 196], [46, 104, 214], '120, 232, 236'],
    ['#2a1a78', '#190e58', '#0c1450', [146, 92, 236], [66, 106, 232], '186, 170, 255'],
    ['#0e3f96', '#0a2064', '#150f58', [62, 158, 250], [104, 92, 240], '150, 212, 255']
  ];

  /* Tư thế cá mỗi cảnh: [tâm x, tâm y (× khung), hướng bơi ±1, hệ số nghiêng lên/xuống, hệ số vào/ra máy] */
  var TU_THE_NGANG = [
    [0.33, 0.135, 1, 0.05, 0.14],
    [0.67, 0.85, -1, -0.07, 0.1],
    [0.34, 0.85, 1, -0.06, -0.12],
    [0.67, 0.135, -1, 0.06, -0.1]
  ];
  var TU_THE_DOC = [
    [0.47, 0.145, 1, -0.2, 0.12],
    [0.53, 0.865, -1, -0.18, 0.1],
    [0.47, 0.865, 1, -0.2, -0.1],
    [0.53, 0.145, -1, 0.2, -0.12]
  ];

  function dem(i, n) {
    return ((i % n) + n) % n;
  }

  function nhom(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function hermite(a, b, ma, mb, k) {
    var k2 = k * k;
    var k3 = k2 * k;
    return (2 * k3 - 3 * k2 + 1) * a + (k3 - 2 * k2 + k) * ma + (-2 * k3 + 3 * k2) * b + (k3 - k2) * mb;
  }

  /* ── Hình dáng thân: bán kính tương đối theo k (0 = mõm, 1 = gốc đuôi) ── */
  var THAN = [
    [0, 0.05], [0.03, 0.27], [0.08, 0.5], [0.15, 0.74], [0.23, 0.92], [0.32, 1], [0.44, 0.96], [0.56, 0.78],
    [0.68, 0.54], [0.78, 0.34], [0.87, 0.2], [0.94, 0.11], [1, 0.06]
  ];

  function banKinh(k) {
    k = nhom(k);
    for (var i = 1; i < THAN.length; i++) {
      if (k <= THAN[i][0]) {
        var a = THAN[i - 1];
        var b = THAN[i];
        var f = (k - a[0]) / (b[0] - a[0]);
        var pr = i > 1 ? THAN[i - 2] : a;
        var nx = i < THAN.length - 1 ? THAN[i + 1] : b;
        var dd = b[0] - a[0];
        var ma = (b[1] - pr[1]) / (b[0] - pr[0] || 1) * dd;
        var mb = (nx[1] - a[1]) / (nx[0] - a[0] || 1) * dd;
        return hermite(a[1], b[1], ma, mb, f) * RMAX;
      }
    }
    return THAN[THAN.length - 1][1] * RMAX;
  }

  /* ── Nền ── */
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

  function fbm(x, y, seed) {
    var v = 0;
    var amp = 0.5;
    var tong = 0;
    for (var o = 0; o < 5; o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  /** Mặt nạ tinh vân chung cho bốn sắc: [mật độ, pha trộn hai màu] ở ảnh nhỏ. */
  function buildMatNa(NW, NH) {
    var m = new Float32Array(NW * NH * 2);
    var asp = NH / NW;
    for (var j = 0; j < NH; j++) {
      for (var i = 0; i < NW; i++) {
        var x = i / (NW - 1);
        var y = j / (NH - 1);
        // dải nước sáng chạy chéo qua hai góc đối, giữa màn thưa
        var dai = Math.abs((y - 0.5) * 1.15 + (x - 0.5) * 0.62);
        var goc = Math.pow(Math.min(1, Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5)) * 2), 1.6);
        var n = fbm(x * 3.4, y * 3.4 * asp, 7);
        var n2 = fbm(x * 8 + 3, y * 8 * asp, 23);
        var v = Math.max(0, (n - 0.36) / 0.34) * (0.3 + 0.7 * goc) * Math.max(0.3, 1 - dai * 1.1);
        m[(j * NW + i) * 2] = Math.min(1, Math.pow(Math.min(1, v), 1.3) * (0.7 + 0.6 * n2));
        m[(j * NW + i) * 2 + 1] = Math.max(0, Math.min(1, (n2 - 0.34) * 2.2));
      }
    }
    return m;
  }

  /** Một tấm trời: gradient biển + tinh vân + luồng sáng + bụi sao. Sao cùng chỗ ở cả bốn tấm (đổi sắc không nhảy sao). */
  function buildNen(W, H, u, sac, mat, NW, NH, soSao) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, sac[0]);
    bg.addColorStop(0.52, sac[1]);
    bg.addColorStop(1, sac[2]);
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    var nv = E.makeCanvas(NW, NH);
    var gn = nv.getContext('2d');
    var img = gn.createImageData(NW, NH);
    var d = img.data;
    for (var p = 0; p < NW * NH; p++) {
      var a = mat[p * 2];
      var tr = mat[p * 2 + 1];
      d[p * 4] = sac[3][0] + (sac[4][0] - sac[3][0]) * tr;
      d[p * 4 + 1] = sac[3][1] + (sac[4][1] - sac[3][1]) * tr;
      d[p * 4 + 2] = sac[3][2] + (sac[4][2] - sac[3][2]) * tr;
      d[p * 4 + 3] = a * 170;
    }
    gn.putImageData(img, 0, 0);
    g.save();
    g.globalCompositeOperation = 'screen';
    g.imageSmoothingQuality = 'high';
    g.drawImage(nv, 0, 0, W, H);
    g.restore();

    // luồng sáng rọi từ mặt biển xuống, nhạt dần
    var rand = E.mulberry32(4411);
    // vẽ ở ảnh rất nhỏ rồi phóng lên cho cạnh tự nhoè (không dùng filter)
    var tia = E.makeCanvas(Math.ceil(W / 14), Math.ceil(H / 14));
    var gt = tia.getContext('2d');
    gt.scale(1 / 14, 1 / 14);
    gt.globalCompositeOperation = 'lighter';
    for (var l = 0; l < 7; l++) {
      var x0 = (0.06 + rand() * 0.9) * W;
      var ro = (0.03 + rand() * 0.06) * W;
      var ng = (-0.2 + rand() * 0.4) * H * 0.6;
      var lg = gt.createLinearGradient(0, 0, 0, H * 0.82);
      var a0 = 0.035 + rand() * 0.05;
      lg.addColorStop(0, 'rgba(' + sac[5] + ', ' + a0.toFixed(3) + ')');
      lg.addColorStop(0.55, 'rgba(' + sac[5] + ', ' + (a0 * 0.3).toFixed(3) + ')');
      lg.addColorStop(1, 'rgba(' + sac[5] + ', 0)');
      gt.fillStyle = lg;
      gt.beginPath();
      gt.moveTo(x0 - ro * 0.5, 0);
      gt.lineTo(x0 + ro * 0.5, 0);
      gt.lineTo(x0 + ng + ro * 1.6, H * 0.82);
      gt.lineTo(x0 + ng - ro * 1.6, H * 0.82);
      gt.closePath();
      gt.fill();
    }
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.imageSmoothingQuality = 'high';
    g.drawImage(tia, 0, 0, W, H);
    g.restore();

    for (var s = 0; s < soSao; s++) {
      var sx = rand() * W;
      var sy = rand() * H;
      var m = Math.pow(rand(), 3.6);
      var xa = Math.min(1, Math.max(Math.abs(sx / W - 0.5), Math.abs(sy / H - 0.5)) * 2.4);
      var al = Math.min(1, 0.12 + m * 0.95) * (0.5 + 0.5 * xa);
      g.fillStyle = 'rgba(' + (rand() < 0.3 ? '190, 232, 255' : rand() < 0.5 ? '226, 244, 255' : '206, 212, 255') + ', ' + al.toFixed(3) + ')';
      var z = m > 0.5 ? 2 : 1;
      g.fillRect(Math.floor(sx), Math.floor(sy), z, z);
    }
    return c;
  }

  /** Đĩa thân cá: tô theo y (vuông góc trục), `be` = góc của lưng trong mặt (ngang, hướng về máy). */
  function buildDia(be) {
    var S = 96;
    var R = S / 2;
    var c = E.makeCanvas(S, S);
    var g = c.getContext('2d');
    var cb = Math.cos(be);
    var sb = Math.sin(be);
    for (var y = 0; y < S; y++) {
      var v = (y + 0.5 - R) / R;
      var nz = Math.sqrt(Math.max(0, 1 - v * v));
      // v > 0 là phía +perp; lưng ở (cb, sb) trong (perp, về máy)
      var lung = 0.5 + 0.5 * (v * cb + nz * sb);
      lung = lung * lung * (3 - 2 * lung);
      var rim = Math.pow(1 - nz, 2.6);
      var r = 15 + (5 - 15) * lung;
      var gg = 38 + (13 - 38) * lung;
      var b = 92 + (44 - 92) * lung;
      // quầng dưới da: giữa hơi sáng lên để khối tròn
      r += 8 * nz * (1 - lung);
      gg += 20 * nz * (1 - lung);
      b += 34 * nz * (1 - lung);
      // viền sáng băng
      r += 118 * rim;
      gg += 190 * rim;
      b += 230 * rim;
      g.fillStyle = 'rgb(' + Math.min(255, r | 0) + ',' + Math.min(255, gg | 0) + ',' + Math.min(255, b | 0) + ')';
      g.fillRect(0, y, S, 1);
    }
    g.globalCompositeOperation = 'destination-in';
    g.beginPath();
    g.arc(R, R, R - 0.5, 0, TAU);
    g.fill();
    return c;
  }

  /** Sao loé có tia chữ thập. */
  function buildFlare(R, mau, cheo) {
    R = Math.max(3, Math.round(R) || 3);
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.08, 'rgba(240, 250, 255, .9)');
    q.addColorStop(0.16, 'rgba(' + mau + ', .45)');
    q.addColorStop(0.45, 'rgba(' + mau + ', .1)');
    q.addColorStop(1, 'rgba(' + mau + ', 0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(R, R, R, 0, TAU);
    g.fill();
    g.globalCompositeOperation = 'lighter';
    g.translate(R, R);
    var tia = cheo ? [[0, 1, 0.9], [Math.PI / 2, 1, 0.9], [Math.PI / 4, 0.5, 0.45], [-Math.PI / 4, 0.5, 0.45]]
      : [[0, 1, 0.9], [Math.PI / 2, 1, 0.9]];
    tia.forEach(function (T) {
      g.save();
      g.rotate(T[0]);
      var L = R * T[1];
      var lg = g.createLinearGradient(-L, 0, L, 0);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(236, 248, 255, ' + T[2] + ')');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(-L, 0);
      g.quadraticCurveTo(0, -R * 0.035, L, 0);
      g.quadraticCurveTo(0, R * 0.035, -L, 0);
      g.fill();
      g.restore();
    });
    return c;
  }

  /* ── Dựng cá: hạt sao trên da + các mảng vây ── */

  /** Vây = viền kín (u, v) + hạt sao. Viền sao nội suy dọc cạnh, thêm gân từ gốc ra. */
  function dungVay(vien, rand, soVien, gan, soGan) {
    var hat = [];
    var n = vien.length;
    for (var i = 0; i < soVien; i++) {
      var f = i / soVien * n;
      var a = vien[Math.floor(f) % n];
      var b = vien[(Math.floor(f) + 1) % n];
      var e = f - Math.floor(f);
      hat.push({ u: a[0] + (b[0] - a[0]) * e, v: a[1] + (b[1] - a[1]) * e, to: 0.3 + rand() * 0.6, pha: rand() * TAU, sp: 1.5 + rand() * 3 });
    }
    for (var g = 0; g < gan.length; g++) {
      for (var k = 1; k <= soGan; k++) {
        var f2 = k / (soGan + 1);
        hat.push({ u: gan[g][0] + (gan[g][2] - gan[g][0]) * f2, v: gan[g][1] + (gan[g][3] - gan[g][1]) * f2, to: 0.12 + rand() * 0.34, pha: rand() * TAU, sp: 1.5 + rand() * 3 });
      }
    }
    return { vien: vien, hat: hat };
  }

  function dungCa(rand, day) {
    var hat = [];
    var i;
    var j;
    function them(k, th, to, loai) {
      hat.push({ k: k, c: Math.cos(th), s: Math.sin(th), to: to, loai: loai, pha: rand() * TAU, sp: 1.2 + rand() * 3.4 });
    }
    // sao rải khắp da: dày hơn ở nửa thân trước
    var soRai = Math.round(1500 * day);
    for (i = 0; i < soRai; i++) {
      var k = rand();
      k = k * (0.6 + 0.4 * k);
      them(k, rand() * TAU, Math.pow(rand(), 3.2), 0);
    }
    // rãnh họng: chạy từ cằm tới quá nửa thân, toả từ bụng lên hai hông
    var ranh = [];
    for (i = 0; i < SO_RANH; i++) {
      var lech = (i + 0.5) / SO_RANH * 2 - 1;        // -1..1 quanh bụng
      var th0 = Math.PI + lech * 1.16;
      var dau = 0.03 + Math.abs(lech) * 0.04;
      var cuoi = 0.56 - Math.abs(lech) * 0.2 + (rand() - 0.5) * 0.02;
      ranh.push({ th: th0, dau: dau, cuoi: cuoi });
      var soH = Math.round(30 * Math.min(1.25, day));
      for (j = 0; j < soH; j++) {
        them(dau + (cuoi - dau) * (j + rand() * 0.6) / soH, th0 + (rand() - 0.5) * 0.012, (0.1 + Math.pow(rand(), 2) * 0.45) * (1 - 0.5 * Math.abs(lech)), 1);
      }
    }
    // đường miệng cong xuống ở hai bên, sống lưng
    for (i = 0; i < 44; i++) {
      var km = 0.01 + i / 44 * 0.21;
      var cong = 1.42 + 0.46 * Math.sin(km / 0.22 * Math.PI * 0.62);
      them(km, cong, 0.32 + rand() * 0.3, 1);
      them(km, -cong, 0.32 + rand() * 0.3, 1);
    }
    for (i = 0; i < 130; i++) them(0.02 + i / 130 * 0.96, 0, 0.22 + rand() * 0.42, 1);
    // bụi sao mịn trên bụng: chỉ hiện lúc sát máy (ở xa đã có sao rải, thêm nữa thành mảng trắng)
    for (i = 0; i < Math.round(1000 * day); i++) {
      them(0.02 + rand() * 0.95, Math.PI + (rand() - 0.5) * 2.9, Math.pow(rand(), 2) * 0.5, 2);
    }

    var ban = [
      [0, -0.11], [0.2, -0.145], [0.42, -0.135], [0.66, -0.1], [0.86, -0.052], [1, 0],
      [0.9, 0.05], [0.7, 0.085], [0.46, 0.1], [0.22, 0.105], [0, 0.09]
    ];
    var vayNguc = dungVay(ban, rand, 54, [[0.04, 0, 0.92, 0], [0.04, -0.06, 0.74, -0.04], [0.04, 0.05, 0.74, 0.035]], 13);
    var doi = [
      [0, -0.12], [0.32, 0.04], [0.68, 0.3], [1, 0.66], [0.72, 0.56], [0.42, 0.53], [0.17, 0.57], [0, 0.43],
      [-0.17, 0.57], [-0.42, 0.53], [-0.72, 0.56], [-1, 0.66], [-0.68, 0.3], [-0.32, 0.04]
    ];
    var duoi = dungVay(doi, rand, 110, [[0, 0, 0.82, 0.54], [0, 0, 0.5, 0.46], [0, 0, 0.2, 0.46], [0, 0, -0.82, 0.54], [0, 0, -0.5, 0.46], [0, 0, -0.2, 0.46]], 9);
    var vayLung = dungVay([[-0.3, 0], [-0.04, 0.16], [0.2, 0.48], [0.5, 0.42], [0.76, 0]], rand, 26, [], 0);
    return { hat: hat, ranh: ranh, vayNguc: vayNguc, duoi: duoi, vayLung: vayLung };
  }

  E.define('ca-voi-sao', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var day = 0.55 + s.density * 0.75;

      s.f = s.portrait ? w * 1.35 : h * 1.1;
      s.dai = s.portrait ? w * 0.78 : w * 0.44;      // chiều dài cá trên màn lúc yên
      s.tuThe = s.portrait ? TU_THE_DOC : TU_THE_NGANG;
      /* lop 'mot' (slide ảnh): MỘT con bơi yên trên nền trong suốt, đầu quay trái. opts.caDai = dài cá / bề ngang canvas,
         opts.caTam = [x, y] giữa thân (× canvas), opts.caNghieng = độ chúi vào máy. Renderer dán canvas này vào bố cục. */
      var mo = s.opts && s.opts.lop === 'mot' ? s.opts : null;
      if (mo) {
        s.f = h * 1.1;
        s.dai = w * (mo.caDai || 0.78);
        var tam = mo.caTam || [0.5, 0.5];
        s.tuThe = [[tam[0], tam[1], -1, 0, mo.caNghieng == null ? 0.08 : mo.caNghieng]];
      }
      s.Z0 = s.f * DAI / s.dai;
      s.dv = DAI * (s.portrait ? 1.28 : 1.42);       // quãng bơi vào từ ngoài khung
      s.zp = 1.42 * s.f / (s.portrait ? 972 * (w / 720) : 792 * (h / 720));   // độ sâu lúc lướt sát

      var NW = 200;
      var NH = Math.max(40, Math.round(NW * h / w));
      var mat = buildMatNa(NW, NH);
      var soSao = Math.round(2100 * day * (w * h) / (1280 * 720));
      s.lop = s.opts && s.opts.lop;
      s.nen = s.lop === 'ca' || s.lop === 'mot' ? [] : SAC.map(function (sac) {
        return buildNen(Math.round(w), Math.round(h), u, sac, mat, NW, NH, soSao);
      });

      s.dia = [];
      for (i = 0; i < NM; i++) s.dia.push(buildDia(i / NM * TAU - Math.PI));

      var R0 = Math.max(4, Math.round(u * 0.8));
      s.R0 = R0;
      s.hatSp = E.glow(R0, [[0, 'rgba(255, 255, 255, 1)'], [0.2, 'rgba(208, 240, 255, .92)'], [0.5, 'rgba(120, 200, 255, .26)'], [1, 'rgba(90, 170, 255, 0)']]);
      s.hatTim = E.glow(R0, [[0, 'rgba(255, 255, 255, 1)'], [0.2, 'rgba(216, 218, 255, .9)'], [0.5, 'rgba(150, 140, 255, .26)'], [1, 'rgba(130, 110, 255, 0)']]);
      s.quang = E.glow(128, [[0, 'rgba(150, 214, 255, .9)'], [0.4, 'rgba(90, 150, 240, .34)'], [1, 'rgba(70, 90, 220, 0)']]);
      s.loe = buildFlare(Math.max(16, u * 6), '150, 214, 255', true);
      s.mat = buildFlare(Math.max(12, u * 3.2), '170, 226, 255', false);
      s.saoLap = [buildFlare(Math.max(8, u * 2.6), '150, 214, 255', false), buildFlare(Math.max(8, u * 2.6), '190, 186, 255', false)];

      s.ca = dungCa(rand, day);

      // Sao tràn trên bụng lúc phủ màn. Hạt rải khắp thân sẽ quá thưa khi chỉ thấy 1/6 chiều dài cá, nên có một bộ hạt
      // riêng nằm trong "cửa sổ" dài CUA quanh khúc thân đang ở giữa màn: hạt GẮN VỚI THÂN (trôi cùng thân), ra khỏi
      // cửa sổ phía này thì vòng lại phía kia (lúc đó mờ về 0 và đang ở ngoài khung). loai: 0 chấm, 1 sao có tia, 2 vệt.
      s.tran = [];
      var soTran = Math.round(180 * day);
      for (i = 0; i < soTran; i++) {
        var thT = Math.PI + (rand() - 0.5) * 2.5;
        var bL = rand();
        s.tran.push({ k: rand(), c: Math.cos(thT), s: Math.sin(thT), to: Math.pow(rand(), 2.2), pha: rand() * TAU, sp: 3 + rand() * 6, loai: bL < 0.3 ? 1 : bL < 0.6 ? 2 : 0, mau: rand() < 0.7 ? 0 : 1 });
      }

      // bộ nhớ nháp cho một khung
      s.P = new Float64Array(NS * 3);
      s.T = new Float64Array(NS * 3);
      s.D = new Float64Array(NS * 3);
      s.Q = new Float64Array(NS * 3);
      s.sx = new Float64Array(NS);
      s.sy = new Float64Array(NS);
      s.sc = new Float64Array(NS);
      s.bk = new Float64Array(NS);
      s.an = new Float64Array(NS);
      s.thuTu = [];
      for (i = 0; i < NS; i++) {
        s.bk[i] = banKinh(i / (NS - 1));
        s.thuTu.push(i);
      }
      s.dg = { X: new Float64Array(400), Y: new Float64Array(400), Z: new Float64Array(400), A: new Float64Array(400), n: 0 };
      s.nap = { x: 0, y: 0, c: 0, ok: false };
      s.rX = new Float64Array(26);
      s.rY = new Float64Array(26);
      s.rC = new Float64Array(26);
      s.rM = new Float64Array(26);
      s.rK = new Float64Array(26);
      s.rA = new Float64Array(26);

      // sao lấp lánh rải rác — tránh khối chữ
      var lon = [];
      var thu = 0;
      while (lon.length < (s.portrait ? 26 : 34) && thu++ < 3000) {
        var x = rand();
        var y = rand();
        if (Math.abs(x - 0.5) < (s.portrait ? 0.44 : 0.32) && Math.abs(y - 0.5) < (s.portrait ? 0.24 : 0.3)) continue;
        lon.push({ x: x * w, y: y * h, pha: rand() * TAU, sp: 0.4 + rand() * 1.1, r: 0.35 + rand() * 0.75, mau: rand() < 0.65 ? 0 : 1 });
      }
      s.lon = lon;

      // bụi sao rơi như tuyết biển: gần máy to + nhanh, xa nhỏ + chậm
      var bui = [];
      var soBui = Math.round(170 * day);
      for (i = 0; i < soBui; i++) {
        var gan = Math.pow(rand(), 2.4);
        bui.push({ x: rand(), y: rand(), gan: gan, v: 0.012 + gan * 0.05 + rand() * 0.006, lac: 0.006 + rand() * 0.014, ls: 0.2 + rand() * 0.5, pha: rand() * TAU, sp: 1 + rand() * 3, truoc: gan > 0.72 });
      }
      s.bui = bui;

      // vòm sao: mỗi hạt một góc trên vòm, dày ở đường vòm, thưa ở trong lòng
      var vom = [];
      var soVom = Math.round(620 * day);
      for (i = 0; i < soVom; i++) {
        var phi = -0.08 + rand() * (Math.PI + 0.16);
        var r3 = rand() + rand() + rand() - 1.5;
        vom.push({ cp: Math.cos(phi), sp: Math.sin(phi), lech: r3 * 0.075, tre: rand() * 0.2, to: 0.35 + Math.pow(rand(), 2.4) * 1.3, pha: rand() * TAU, nhay: 3 + rand() * 7, roi: 0.5 + rand() * 1.1, sao: rand() < 0.11, mau: rand() < 0.68 ? 0 : 1, lac: rand() * TAU });
      }
      s.vom = vom;
      s.oX = w * (s.portrait ? 0.5 : 0.5);
      s.oY = h * 1.02;
      s.vA = w * (s.portrait ? 0.62 : 0.6);
      s.vB = h * (s.portrait ? 0.84 : 0.95);
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var cx = w / 2;
      var cy = h / 2;
      var f = s.f;
      var i;
      var k;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var bung = Math.min(1, s.burst);
      var P = s.P;
      var T = s.T;
      var D = s.D;
      var Q = s.Q;
      var SX = s.sx;
      var SY = s.sy;
      var SC = s.sc;
      var BK = s.bk;
      var nap = s.nap;
      var dg = s.dg;
      var S = s.tuThe.length;
      var thuaHat = ev && ev.detail < 0.6 ? 2 : 1;

      function chieu(x, y, z) {
        if (z < ZN) {
          nap.ok = false;
          return nap;
        }
        nap.c = f / z;
        nap.x = cx + x * nap.c;
        nap.y = cy + y * nap.c;
        nap.ok = true;
        return nap;
      }

      /** Điểm neo đầu cá + hướng bơi ở tư thế `idx`, sau khi đã bơi vào được `qv` (giây sau mốc của nó). */
      function neo(idx, qv) {
        var p = s.tuThe[dem(idx, S)];
        var hx = p[2];
        var hy = p[3];
        var hz = p[4];
        var n = Math.sqrt(hx * hx + hy * hy + hz * hz);
        hx /= n;
        hy /= n;
        hz /= n;
        var z = s.Z0;
        var mx = (p[0] * w - cx) / f * z;
        var my = (p[1] * h - cy) / f * z;
        var con = Math.pow(1 - nhom((qv - Q_VAO) / (Q_VE - Q_VAO)), 2.3);
        var lui = DAI / 2 + -s.dv * con;
        return { x: mx + hx * lui, y: my + hy * lui, z: z + hz * lui, hx: hx, hy: hy, hz: hz, sg: p[2], cua: p[1] < 0.5 ? -1 : 1, nghieng: p[4] };
      }

      /** Dựng đường bơi cho một lần lướt, xuất phát từ neo N. Trả các mốc độ dài trên đường. */
      function dungDuong(N) {
        var sg = N.sg;
        var zp = s.zp;
        var A = [N.x, N.y, N.z];
        var c = [];
        c.push([N.x - N.hx * (DAI + 6), N.y - N.hy * (DAI + 6), N.z - N.hz * (DAI + 6)]);
        c.push([N.x - N.hx * (DAI + 3), N.y - N.hy * (DAI + 3), N.z - N.hz * (DAI + 3)]);
        c.push([N.x - N.hx * DAI * 0.5, N.y - N.hy * DAI * 0.5, N.z - N.hz * DAI * 0.5]);
        c.push(A);
        var moc = 3;                                  // chỉ số điểm neo
        var ra0 = s.portrait ? 0.9 : 2.6;              // khổ dọc cá đã gần chạm mép, phải ngoặt ngay
        c.push([N.x + N.hx * ra0, N.y + N.hy * ra0 - (s.portrait ? 1.2 : 0), N.z + N.hz * ra0 - 0.5]);
        if (s.portrait) {
          c.push([sg * 2.7, N.y * 0.6, N.z * 0.72]);
          c.push([sg * 1.9, -3.2, N.z * 0.44]);
          c.push([sg * 1.3, -3, zp + 1]);
          c.push([sg * 0.34, -1.3, zp]);
          c.push([-sg * 0.1, 0.5, zp]);
          c.push([0, 2.3, zp + 0.8]);
          c.push([0, 4.6, zp + 2.6]);
        } else {
          c.push([N.x + sg * 3.2, N.y * 0.8, N.z * 0.72]);
          c.push([sg * 3, N.y * 0.3 - 0.4, N.z * 0.46]);
          c.push([sg * 2.9, -0.6, zp + 1.1]);
          c.push([sg * 1.1, -0.3, zp]);
          c.push([-sg * 0.7, 0.12, zp]);
          c.push([-sg * 0.12, 1.75, zp + 0.9]);
          c.push([0, 4.2, zp + 2.6]);
        }
        var mocXa = c.length - 6;                     // điểm bắt đầu lăn bụng
        var mocGiua = c.length - 4;                   // điểm giữa hai điểm này là giữa màn
        c.push([0, 9, zp + 4.5]);
        c.push([0, 16, zp + 6]);
        c.push([0, 26, zp + 7]);
        c.push([0, 40, zp + 8]);
        // lấy mẫu Catmull-Rom
        var CH = 16;
        var n = 0;
        var tong = 0;
        var aNeo = 0;
        var aXa = 0;
        var aGiua = 0;
        for (var a = 0; a < c.length - 3; a++) {
          var p0 = c[a];
          var p1 = c[a + 1];
          var p2 = c[a + 2];
          var p3 = c[a + 3];
          for (var b = 0; b < CH; b++) {
            var e = b / CH;
            var e2 = e * e;
            var e3 = e2 * e;
            var X = 0.5 * (2 * p1[0] + (p2[0] - p0[0]) * e + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * e2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * e3);
            var Y = 0.5 * (2 * p1[1] + (p2[1] - p0[1]) * e + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * e2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * e3);
            var Z = 0.5 * (2 * p1[2] + (p2[2] - p0[2]) * e + (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * e2 + (3 * p1[2] - p0[2] - 3 * p2[2] + p3[2]) * e3);
            if (n) {
              var dx = X - dg.X[n - 1];
              var dy = Y - dg.Y[n - 1];
              var dz = Z - dg.Z[n - 1];
              tong += Math.sqrt(dx * dx + dy * dy + dz * dz);
            }
            dg.X[n] = X;
            dg.Y[n] = Y;
            dg.Z[n] = Z;
            dg.A[n] = tong;
            if (a + 1 === moc && b === 0) aNeo = tong;
            if (a + 1 === mocXa && b === 0) aXa = tong;
            if (a + 1 === mocGiua && b === CH / 2) aGiua = tong;
            n++;
          }
        }
        dg.n = n;
        return { aNeo: aNeo, aXa: aXa, aGiua: aGiua };
      }

      function tren(a, o, chi) {
        var lo = 0;
        var hi = dg.n - 1;
        if (a <= dg.A[0]) {
          lo = 0;
          hi = 1;
        } else if (a >= dg.A[hi]) {
          lo = hi - 1;
        } else {
          while (hi - lo > 1) {
            var m = (lo + hi) >> 1;
            if (dg.A[m] <= a) lo = m;
            else hi = m;
          }
        }
        var e = (a - dg.A[lo]) / (dg.A[hi] - dg.A[lo] || 1);
        o[chi] = dg.X[lo] + (dg.X[hi] - dg.X[lo]) * e;
        o[chi + 1] = dg.Y[lo] + (dg.Y[hi] - dg.Y[lo]) * e;
        o[chi + 2] = dg.Z[lo] + (dg.Z[hi] - dg.Z[lo]) * e;
      }

      /** Vị trí đầu cá trên đường theo q: tăng tốc rời chỗ, lướt đều qua màn, đuôi chậm lại lúc quẫy. */
      function daDi(q, M) {
        var v = DAI / (Q_DUOI - Q_GIUA);
        var a0 = M.aNeo;
        var a1 = M.aGiua;
        if (q < Q_GIUA) return hermite(a0, a1, 0, v * Q_GIUA, q / Q_GIUA);
        if (q < Q_DUOI) return a1 + (q - Q_GIUA) * v;
        var v2 = v * 0.56;
        if (q < Q_DUOI + 0.2) {
          var e = (q - Q_DUOI) / 0.2;
          return hermite(a1 + DAI, a1 + DAI + (v + v2) * 0.1, v * 0.2, v2 * 0.2, e);
        }
        var e2 = q - Q_DUOI - 0.2;
        return a1 + DAI + (v + v2) * 0.1 + v2 * e2 + 16 * e2 * e2;
      }

      /**
       * Dựng xương sống cho một con. C = { dt: có đường bơi chưa, N: neo, a, M, tre: 1 lúc bơi yên → 0 khi đã rời chỗ,
       * quay: độ quẫy đuôi 0..1, buoi: pha nhịp đuôi nhanh hơn lúc lướt }
       */
      function xuong(C) {
        var N = C.N;
        var ky = C.tre;
        var bx = N.hx * 0.4 * Math.sin(t * 0.21 + N.sg);
        var by = 0.22 * Math.sin(t * 0.37 + N.sg * 1.3) + N.hy * 0.4 * Math.sin(t * 0.21 + N.sg);
        var bz = N.hz * 0.4 * Math.sin(t * 0.21 + N.sg);
        var i2;
        var ch;
        for (i2 = 0; i2 < NS; i2++) {
          ch = i2 * 3;
          var kh = i2 / (NS - 1);
          if (C.dt) {
            tren(C.a - kh * DAI, P, ch);
          } else {
            P[ch] = N.x - N.hx * kh * DAI;
            P[ch + 1] = N.y - N.hy * kh * DAI;
            P[ch + 2] = N.z - N.hz * kh * DAI;
          }
        }
        for (i2 = 0; i2 < NS; i2++) {
          var a1 = Math.max(0, i2 - 2) * 3;
          var a2 = Math.min(NS - 1, i2 + 2) * 3;
          var tx = P[a1] - P[a2];
          var ty = P[a1 + 1] - P[a2 + 1];
          var tz = P[a1 + 2] - P[a2 + 2];
          var tn = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
          ch = i2 * 3;
          T[ch] = tx / tn;
          T[ch + 1] = ty / tn;
          T[ch + 2] = tz / tn;
        }
        for (i2 = 0; i2 < NS; i2++) {
          ch = i2 * 3;
          var kk = i2 / (NS - 1);
          // chiều lưng tham chiếu: ở xa là "lên trời" hơi ngả ra xa để thấy bụng; tới gần lăn hẳn bụng về máy
          var lan = C.dt ? E.smooth((C.a - kk * DAI - C.M.aXa) / (C.M.aGiua - C.M.aXa)) : 0;
          var rx = 0;
          var ry = -0.97 * (1 - lan) - 0.02;
          var rz = 0.3 + lan * 0.7;
          var tx2 = T[ch];
          var ty2 = T[ch + 1];
          var tz2 = T[ch + 2];
          var dp = rx * tx2 + ry * ty2 + rz * tz2;
          var dx = rx - dp * tx2;
          var dy = ry - dp * ty2;
          var dz = rz - dp * tz2;
          var dn = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
          dx /= dn;
          dy /= dn;
          dz /= dn;
          D[ch] = dx;
          D[ch + 1] = dy;
          D[ch + 2] = dz;
          // Q = T × D (chiều phải của cá)
          Q[ch] = ty2 * dz - tz2 * dy;
          Q[ch + 1] = tz2 * dx - tx2 * dz;
          Q[ch + 2] = tx2 * dy - ty2 * dx;
          // uốn thân: nhịp đuôi lên xuống + võng nhẹ lúc yên
          var bien = 0.34 + (1 - ky) * 0.22;
          var song = bien * kk * kk * Math.sin(t * 1.5 * (1 + 0.6 * (1 - ky)) - kk * 4.4);
          var vong = -0.26 * ky * Math.sin(kk * Math.PI);
          var dich = song + vong;
          P[ch] += dx * dich + bx * ky;
          P[ch + 1] += dy * dich + by * ky;
          P[ch + 2] += dz * dich + bz * ky;
          if (C.quay > 0.002) {
            // cú quẫy: đoạn đuôi hất ngược lên + vẩy ngang
            var kd = Math.pow(nhom((kk - 0.55) / 0.45), 2.2);
            P[ch + 1] -= kd * C.quay * 1.3;
            P[ch] += kd * C.quay * 0.7 * N.sg * Math.sin(C.q * 9);
          }
        }
        var gan = 1e9;
        for (i2 = 0; i2 < NS; i2++) {
          ch = i2 * 3;
          var pp = chieu(P[ch], P[ch + 1], P[ch + 2]);
          if (pp.ok) {
            SX[i2] = pp.x;
            SY[i2] = pp.y;
            SC[i2] = pp.c;
          } else {
            SC[i2] = 0;
          }
          if (P[ch + 2] < gan) gan = P[ch + 2];
        }
        return gan;
      }

      /** Vẽ một mảng vây từ gốc (ox, oy, oz) theo hai trục U, W. */
      function veMang(M, ox, oy, oz, ux, uy, uz, wx, wy, wz, sa, nhat) {
        var v = M.vien;
        var pts = [];
        var j;
        for (j = 0; j < v.length; j++) {
          var p = chieu(ox + ux * v[j][0] + wx * v[j][1], oy + uy * v[j][0] + wy * v[j][1], oz + uz * v[j][0] + wz * v[j][1]);
          if (!p.ok) return;
          pts.push(p.x, p.y);
        }
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.beginPath();
        var n = v.length;
        var xa = (pts[(n - 1) * 2] + pts[0]) / 2;
        var ya = (pts[(n - 1) * 2 + 1] + pts[1]) / 2;
        ctx.moveTo(xa, ya);
        for (j = 0; j < n; j++) {
          var ne = (j + 1) % n;
          ctx.quadraticCurveTo(pts[j * 2], pts[j * 2 + 1], (pts[j * 2] + pts[ne * 2]) / 2, (pts[j * 2 + 1] + pts[ne * 2 + 1]) / 2);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgb(11, 27, 72)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(120, 196, 245, .26)';
        ctx.lineWidth = Math.max(1, u * 0.14);
        ctx.stroke();
        ctx.globalCompositeOperation = 'lighter';
        // mảng nhìn nghiêng thì sao dồn lại thành thanh trắng → mờ theo độ nghiêng
        var nx0 = uy * wz - uz * wy;
        var ny0 = uz * wx - ux * wz;
        var nz0 = ux * wy - uy * wx;
        var nl = Math.sqrt((nx0 * nx0 + ny0 * ny0 + nz0 * nz0) * (ox * ox + oy * oy + oz * oz)) || 1;
        nhat *= 0.14 + 0.86 * Math.min(1, Math.abs(nx0 * ox + ny0 * oy + nz0 * oz) / nl * 2.4);
        var hs = M.hat;
        var Rm = s.R0 * sa;
        for (j = 0; j < hs.length; j++) {
          var h1 = hs[j];
          var q = chieu(ox + ux * h1.u + wx * h1.v, oy + uy * h1.u + wy * h1.v, oz + uz * h1.u + wz * h1.v);
          if (!q.ok) continue;
          var lap = 0.55 + 0.45 * Math.sin(t * h1.sp + h1.pha);
          var r = Math.min(Rm * (0.3 + h1.to * 0.75) * Math.pow(q.c / (f / s.Z0), 0.55), u * 2.4);
          ctx.globalAlpha = Math.min(1, (0.4 + 0.6 * lap) * nhat);
          ctx.drawImage(s.hatSp, q.x - r, q.y - r, r * 2, r * 2);
        }
      }

      /** Vây ngực phía `ben` (±1). */
      function vayNguc(ben, ky, gon) {
        if (gon < 0.02) return;
        var i3 = Math.round(0.31 * (NS - 1)) * 3;
        var R = BK[i3 / 3];
        var nd = -0.5;
        var nr = 0.87 * ben;
        var ox = P[i3] + (D[i3] * nd + Q[i3] * nr) * R * 0.92;
        var oy = P[i3 + 1] + (D[i3 + 1] * nd + Q[i3 + 1] * nr) * R * 0.92;
        var oz = P[i3 + 2] + (D[i3 + 2] * nd + Q[i3 + 2] * nr) * R * 0.92;
        var vo = 0.32 * Math.sin(t * 0.9 + ben) - 0.1 + (1 - ky) * 0.65;   // nhịp vỗ; lúc lướt áp sát thân
        var dai = DAI * 0.34 * gon;
        var bx = Q[i3] * ben * Math.cos(0.5) - D[i3] * Math.sin(0.5);
        var by = Q[i3 + 1] * ben * Math.cos(0.5) - D[i3 + 1] * Math.sin(0.5);
        var bz = Q[i3 + 2] * ben * Math.cos(0.5) - D[i3 + 2] * Math.sin(0.5);
        // hướng vây: ra ngoài, xuống, quét về sau
        var ux = (bx * Math.cos(vo) - D[i3] * Math.sin(vo)) * 0.68 - T[i3] * 0.72;
        var uy = (by * Math.cos(vo) - D[i3 + 1] * Math.sin(vo)) * 0.68 - T[i3 + 1] * 0.72;
        var uz = (bz * Math.cos(vo) - D[i3 + 2] * Math.sin(vo)) * 0.68 - T[i3 + 2] * 0.72;
        var wx = -T[i3] * 0.6 - ux * 0.3;
        var wy = -T[i3 + 1] * 0.6 - uy * 0.3;
        var wz = -T[i3 + 2] * 0.6 - uz * 0.3;
        veMang(s.ca.vayNguc, ox, oy, oz, ux * dai, uy * dai, uz * dai, wx * dai * 0.82, wy * dai * 0.82, wz * dai * 0.82, 0.62, 0.8);
      }

      function veDuoi(C) {
        var i3 = (NS - 1) * 3;
        var nghieng = 0.42 + 0.34 * Math.sin(t * 1.5 - 5.2) + C.quay * 0.7;
        var cn = Math.cos(nghieng);
        var sn = Math.sin(nghieng);
        var nua = DAI * (0.165 + 0.05 * (1 - C.tre));
        var dai = DAI * (0.16 + 0.04 * (1 - C.tre));
        // hơi xoay quanh trục thân cho đuôi lộ mặt lúc nhìn ngang
        var xo = 0.5 * C.tre;
        var cx2 = Math.cos(xo);
        var sx2 = Math.sin(xo);
        var ux = Q[i3] * cx2 + D[i3] * sx2;
        var uy = Q[i3 + 1] * cx2 + D[i3 + 1] * sx2;
        var uz = Q[i3 + 2] * cx2 + D[i3 + 2] * sx2;
        var wx = -T[i3] * cn + D[i3] * sn;
        var wy = -T[i3 + 1] * cn + D[i3 + 1] * sn;
        var wz = -T[i3 + 2] * cn + D[i3 + 2] * sn;
        veMang(s.ca.duoi, P[i3] + T[i3] * 0.1, P[i3 + 1] + T[i3 + 1] * 0.1, P[i3 + 2] + T[i3 + 2] * 0.1,
          ux * nua, uy * nua, uz * nua, wx * dai, wy * dai, wz * dai, 0.85, 0.95);
      }

      function veVayLung() {
        var i3 = Math.round(0.67 * (NS - 1)) * 3;
        var R = BK[i3 / 3] * 0.96;
        var a = DAI * 0.1;
        veMang(s.ca.vayLung, P[i3] + D[i3] * R, P[i3 + 1] + D[i3 + 1] * R, P[i3 + 2] + D[i3 + 2] * R,
          -T[i3] * a, -T[i3 + 1] * a, -T[i3 + 2] * a, D[i3] * a * 0.62, D[i3 + 1] * a * 0.62, D[i3 + 2] * a * 0.62, 0.9, 0.9);
      }

      /** Một con cá voi hoàn chỉnh. */
      function veCa(C) {
        var gan = xuong(C);
        var i2;
        var ch;
        // Hạt và nét không bị đĩa thân che: đoạn đầu cá đã chúi xuống sau lưng khúc thân đang sát máy sẽ lộ ra đè lên bụng
        // thành mớ dây rối. AN[đốt] = 0 ở đoạn đó, trả lại khi khúc thân đã đi qua.
        var AN = s.an;
        var anDuoi = C.dt ? E.smooth((C.q - 0.36) / 0.1) * (1 - E.smooth((C.q - 0.72) / 0.1)) : 0;
        for (i2 = 0; i2 < NS; i2++) {
          AN[i2] = C.dt
            ? 1 - E.smooth((C.a - i2 / (NS - 1) * DAI - C.M.aGiua - 0.1) / 1.0) * (1 - E.smooth((C.q - 0.84) / 0.12))
            : 1;
          // khúc đuôi cũng vậy: lúc bụng sát máy nó còn ở sau lưng khúc đó, hạt sao của nó lộ thành cụm đè lên bụng
          if (anDuoi > 0) AN[i2] *= 1 - anDuoi * E.smooth((i2 / (NS - 1) - 0.62) / 0.1);
        }
        var ky = C.tre;
        var ctl = f / s.Z0;

        // quầng sáng nhẹ quanh thân để tách khỏi nền
        ctx.globalCompositeOperation = 'lighter';
        if (gan > 4) {
          for (i2 = 8; i2 < NS; i2 += 14) {
            if (SC[i2] <= 0) continue;
            var Rq = BK[i2] * SC[i2] * 2.6;
            ctx.globalAlpha = 0.1;
            ctx.drawImage(s.quang, SX[i2] - Rq, SY[i2] - Rq, Rq * 2, Rq * 2);
          }
        }

        // vây phía xa (nằm sau thân)
        var i0 = Math.round(0.31 * (NS - 1)) * 3;
        var mx = P[i0];
        var my = P[i0 + 1];
        var mz = P[i0 + 2];
        var hd = Q[i0] * mx + Q[i0 + 1] * my + Q[i0 + 2] * mz;   // Q hướng ra xa máy khi hd > 0
        var benGan = hd > 0 ? -1 : 1;
        // lướt sát máy thì vây xếp gọn vào thân: để nguyên nó thành mớ nét rối đè lên rãnh bụng
        var gon = 1 - E.smooth((C.q - 0.3) / 0.2);
        vayNguc(-benGan, ky, gon);
        veVayLung();
        // đuôi: bình thường vẽ SAU thân (gốc đuôi là đĩa tròn, vẽ trước thì nó thò đầu lên mặt đuôi); nhưng lúc khúc bụng
        // đang sát máy thì đuôi ở tít sau lưng khúc đó, phải vẽ trước cho thân che
        var duoiSau = C.dt && C.q < 0.8;
        if (duoiSau) veDuoi(C);

        // thân: đĩa từ xa tới gần
        var tt = s.thuTu;
        tt.sort(function (a, b) {
          return P[b * 3 + 2] - P[a * 3 + 2];
        });
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        var lx = -1e9;
        var ly = -1e9;
        for (i2 = 0; i2 < NS; i2++) {
          var d = tt[i2];
          if (SC[d] <= 0) continue;
          var R = BK[d] * SC[d];
          if (R < 0.5) continue;
          var ax = SX[d];
          var ay = SY[d];
          if (ax + R < -2 || ax - R > w + 2 || ay + R < -2 || ay - R > h + 2) continue;
          // đĩa lớn thì bỏ bớt: hai đĩa liền nhau cách nhau rất ít so với bán kính
          var kc = Math.abs(ax - lx) + Math.abs(ay - ly);
          if (R > 90 && kc < R * 0.07 && d > 0 && d < NS - 1) continue;
          lx = ax;
          ly = ay;
          var a1 = Math.max(0, d - 2);
          var a2 = Math.min(NS - 1, d + 2);
          var tx = SC[a1] > 0 && SC[a2] > 0 ? SX[a1] - SX[a2] : T[d * 3];
          var ty = SC[a1] > 0 && SC[a2] > 0 ? SY[a1] - SY[a2] : T[d * 3 + 1];
          var tn = Math.sqrt(tx * tx + ty * ty) || 1;
          tx /= tn;
          ty /= tn;
          var px = -ty;
          var py = tx;
          ch = d * 3;
          var zz = P[ch + 2];
          var vl = Math.sqrt(P[ch] * P[ch] + P[ch + 1] * P[ch + 1] + zz * zz) || 1;
          var vx = -P[ch] / vl;
          var vy = -P[ch + 1] / vl;
          var vz = -zz / vl;
          var ve = D[ch] * px + D[ch + 1] * py;                 // lưng theo hướng vuông góc trục
          var vn = D[ch] * vx + D[ch + 1] * vy + D[ch + 2] * vz; // lưng về phía máy
          var be = Math.atan2(vn, ve);
          var id = dem(Math.round((be + Math.PI) / TAU * NM), NM);
          ctx.setTransform(tx * R / 48, ty * R / 48, px * R / 48, py * R / 48, ax, ay);
          ctx.drawImage(s.dia[id], -48, -48);
          // đoạn đuôi mảnh mà ở gần máy: hai đốt cách xa hơn bán kính → chèn đĩa trung gian kẻo thành chuỗi hạt
          if (d < NS - 1 && SC[d + 1] > 0) {
            var bx2 = SX[d + 1] - ax;
            var by2 = SY[d + 1] - ay;
            var gap = Math.sqrt(bx2 * bx2 + by2 * by2);
            if (gap > R * 0.3) {
              var soC = Math.min(7, Math.ceil(gap / (R * 0.3)));
              var R1 = BK[d + 1] * SC[d + 1];
              for (var c4 = 1; c4 < soC; c4++) {
                var ec = c4 / soC;
                var Rc = R + (R1 - R) * ec;
                ctx.setTransform(tx * Rc / 48, ty * Rc / 48, px * Rc / 48, py * Rc / 48, ax + bx2 * ec, ay + by2 * ec);
                ctx.drawImage(s.dia[id], -48, -48);
              }
            }
          }
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);

        if (!duoiSau) veDuoi(C);
        ctx.globalCompositeOperation = 'lighter';

        // rãnh bụng: nét thật, chỉ lúc cá đã tới gần (xa thì hạt sao đủ vẽ rãnh)
        var denGan = 1 - E.smooth((gan - 2.2) / 3.5);
        var kx = (C.q - 0.34) / 0.72;                 // dải sáng chạy dọc thân khi lướt
        if (denGan > 0.01) {
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          var R2 = s.ca.ranh;
          var SD = 24;
          var dgX = s.rX;
          var dgY = s.rY;
          var dgC = s.rC;
          var dgM = s.rM;
          var dgK = s.rK;
          var dgA = s.rA;
          for (i2 = 0; i2 < R2.length; i2++) {
            var ra = R2[i2];
            var cc = Math.cos(ra.th);
            var ss = Math.sin(ra.th);
            var e;
            for (e = 0; e <= SD; e++) {
              var ke = ra.dau + (ra.cuoi - ra.dau) * e / SD;
              var ix = Math.min(NS - 2, Math.floor(ke * (NS - 1)));
              var fk = ke * (NS - 1) - ix;
              var c0 = ix * 3;
              var c1 = c0 + 3;
              var rk = BK[ix] + (BK[ix + 1] - BK[ix]) * fk;
              var nx = (D[c0] * cc + Q[c0] * ss) * rk;
              var ny = (D[c0 + 1] * cc + Q[c0 + 1] * ss) * rk;
              var nz = (D[c0 + 2] * cc + Q[c0 + 2] * ss) * rk;
              var hx = P[c0] + (P[c1] - P[c0]) * fk + nx;
              var hy = P[c0 + 1] + (P[c1 + 1] - P[c0 + 1]) * fk + ny;
              var hz = P[c0 + 2] + (P[c1 + 2] - P[c0 + 2]) * fk + nz;
              var pn = chieu(hx, hy, hz);
              dgK[e] = ke;
              dgA[e] = AN[ix];
              if (!pn.ok || AN[ix] < 0.04) {
                dgC[e] = 0;
                continue;
              }
              dgX[e] = pn.x;
              dgY[e] = pn.y;
              dgC[e] = pn.c;
              dgM[e] = -(nx * hx + ny * hy + nz * hz) / (rk * Math.sqrt(hx * hx + hy * hy + hz * hz) || 1);
            }
            // nét tối: MỘT đường liền, vẽ từng đoạn sẽ chồng alpha thành hạt ở chỗ nối
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = Math.min(1, denGan * 0.42);
            ctx.strokeStyle = 'rgb(3, 10, 36)';
            ctx.beginPath();
            var dangVe = false;
            var ctb = 0;
            var dem2 = 0;
            for (e = 0; e <= SD; e++) {
              if (dgC[e] > 0 && dgM[e] > -0.02) {
                if (dangVe) {
                  // cong qua trung điểm: gấp khúc ở đốt xương sống lộ rõ khi sát máy
                  ctx.quadraticCurveTo(dgX[e - 1], dgY[e - 1], (dgX[e - 1] + dgX[e]) / 2, (dgY[e - 1] + dgY[e]) / 2);
                } else {
                  ctx.moveTo(dgX[e], dgY[e]);
                }
                dangVe = true;
                ctb += dgC[e];
                dem2++;
              } else {
                dangVe = false;
              }
            }
            if (dem2 > 1) {
              ctx.lineWidth = Math.max(1, ctb / dem2 * 0.016);
              ctx.stroke();
            }
            // mép sáng + dải sáng chạy dọc thân
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = 'rgb(186, 232, 255)';
            for (e = 2; e <= SD; e++) {
              if (dgC[e] <= 0 || dgC[e - 1] <= 0 || dgC[e - 2] <= 0 || dgM[e] < -0.02 || dgM[e - 1] < -0.02) continue;
              var xc = dgX[e - 1];
              var yc = dgY[e - 1];
              if (xc < -40 || xc > w + 40 || yc < -40 || yc > h + 40) continue;
              var nhe = Math.exp(-Math.pow((dgK[e] / 0.56 - kx) / 0.13, 2));
              var al = denGan * (0.36 + 0.62 * nhe) * Math.min(1, dgM[e] * 3 + 0.2) * dgA[e];
              if (al < 0.02) continue;
              ctx.globalAlpha = Math.min(1, al * 0.85);
              ctx.lineWidth = Math.min(2.6, Math.max(0.8, dgC[e] * 0.003)) * (1 + nhe * 0.7);
              ctx.beginPath();
              ctx.moveTo((dgX[e - 2] + xc) / 2, (dgY[e - 2] + yc) / 2);
              ctx.quadraticCurveTo(xc, yc, (xc + dgX[e]) / 2, (yc + dgY[e]) / 2);
              ctx.stroke();
            }
          }
        }

        // ánh sao chạy dọc thân: một quầng bắc ngang bụng, trôi từ đầu tới đuôi
        if (denGan > 0.02 && kx > -0.1 && kx < 1.1) {
          var ikx = Math.round(nhom(kx) * (NS - 1));
          if (SC[ikx] > 0) {
            var Rk = BK[ikx] * SC[ikx] * 1.15;
            ctx.globalAlpha = 0.34 * denGan * E.smooth((kx + 0.1) / 0.2) * (1 - E.smooth((kx - 0.9) / 0.2));
            ctx.drawImage(s.quang, SX[ikx] - Rk, SY[ikx] - Rk, Rk * 2, Rk * 2);
          }
        }

        // hạt sao trên da
        var hs = s.ca.hat;
        var R0 = s.R0;
        var lanLuot = ((t * 0.09) % 1 + 1) % 1 * 1.5 - 0.25;   // dải sáng chậm chạy dọc thân lúc yên
        for (i2 = 0; i2 < hs.length; i2 += thuaHat) {
          var ht = hs[i2];
          if (ht.loai === 2 && denGan < 0.02) continue;
          var ixh = Math.min(NS - 2, Math.floor(ht.k * (NS - 1)));
          var fh = ht.k * (NS - 1) - ixh;
          var c2 = ixh * 3;
          var c3 = c2 + 3;
          var rh = BK[ixh] + (BK[ixh + 1] - BK[ixh]) * fh;
          var ndx = D[c2] * ht.c + Q[c2] * ht.s;
          var ndy = D[c2 + 1] * ht.c + Q[c2 + 1] * ht.s;
          var ndz = D[c2 + 2] * ht.c + Q[c2 + 2] * ht.s;
          var hx2 = P[c2] + (P[c3] - P[c2]) * fh + ndx * rh;
          var hy2 = P[c2 + 1] + (P[c3 + 1] - P[c2 + 1]) * fh + ndy * rh;
          var hz2 = P[c2 + 2] + (P[c3 + 2] - P[c2 + 2]) * fh + ndz * rh;
          if (hz2 < ZN) continue;
          var mt = -(ndx * hx2 + ndy * hy2 + ndz * hz2) / Math.sqrt(hx2 * hx2 + hy2 * hy2 + hz2 * hz2);
          if (mt < -0.02) continue;
          var cs = f / hz2;
          var X2 = cx + hx2 * cs;
          var Y2 = cy + hy2 * cs;
          if (X2 < -30 || X2 > w + 30 || Y2 < -30 || Y2 > h + 30) continue;
          var vien = 1 - mt;
          vien = vien * vien;
          var lap = 0.5 + 0.5 * Math.sin(t * ht.sp + ht.pha);
          lap *= lap;
          var bo = Math.exp(-Math.pow((ht.k - kx) / 0.1, 2)) + 0.8 * ky * Math.exp(-Math.pow((ht.k - lanLuot) / 0.07, 2));
          var goA = (ht.loai ? 0.28 : 0.2 + ht.to * 0.5) + vien * 0.75;
          var a3 = goA * (0.42 + 0.58 * lap + bo * 0.9) * Math.min(1, mt * 7 + 0.15) * (ht.loai === 2 ? denGan : 1) * AN[ixh];
          if (a3 < 0.02) continue;
          ctx.globalAlpha = Math.min(1, a3);
          var r2 = R0 * (0.2 + ht.to * 0.58 + bo * 0.14) * Math.min(ht.loai === 2 ? 1.5 : 2.4, Math.pow(cs / ctl, 0.62));
          ctx.drawImage(ht.loai === 0 && ht.pha > 5.1 ? s.hatTim : s.hatSp, X2 - r2, Y2 - r2, r2 * 2, r2 * 2);
        }

        // sao tràn trên bụng lúc thân phủ màn
        var baoT = C.dt ? E.smooth((C.q - 0.36) / 0.14) * (1 - E.smooth((C.q - 0.86) / 0.14)) : 0;
        if (baoT > 0.01) {
          var CUA = 0.34;
          var kTam = (C.a - C.M.aGiua) / DAI;           // khúc thân đang ở giữa màn
          var tr = s.tran;
          var dSau = s.zp + 1.5;
          for (i2 = 0; i2 < tr.length; i2 += thuaHat) {
            var ta = tr[i2];
            var eC = ta.k - kTam / CUA;
            eC -= Math.floor(eC);
            var kT = kTam + CUA * (eC - 0.5);
            if (kT < 0.01 || kT > 0.97) continue;
            var ixT = Math.min(NS - 2, Math.floor(kT * (NS - 1)));
            var fT = kT * (NS - 1) - ixT;
            var c5 = ixT * 3;
            var c6 = c5 + 3;
            var rT = BK[ixT] + (BK[ixT + 1] - BK[ixT]) * fT;
            var nTx = D[c5] * ta.c + Q[c5] * ta.s;
            var nTy = D[c5 + 1] * ta.c + Q[c5 + 1] * ta.s;
            var nTz = D[c5 + 2] * ta.c + Q[c5 + 2] * ta.s;
            var xT = P[c5] + (P[c6] - P[c5]) * fT + nTx * rT;
            var yT = P[c5 + 1] + (P[c6 + 1] - P[c5 + 1]) * fT + nTy * rT;
            var zT = P[c5 + 2] + (P[c6 + 2] - P[c5 + 2]) * fT + nTz * rT;
            if (zT < 0.2 || zT > dSau) continue;
            if (nTx * xT + nTy * yT + nTz * zT > 0) continue;
            var cT = f / zT;
            var xS = cx + xT * cT;
            var yS = cy + yT * cT;
            if (xS < -50 || xS > w + 50 || yS < -50 || yS > h + 50) continue;
            var song2 = Math.pow(0.5 + 0.5 * Math.sin(kT * 46 + C.q * 34), 3);   // từng đợt sáng tràn dọc thân
            var lapT = 0.5 + 0.5 * Math.sin(t * ta.sp + ta.pha);
            var aT = baoT * E.smooth(eC / 0.1) * E.smooth((1 - eC) / 0.1) * E.smooth((0.97 - kT) / 0.06) * (1 - E.smooth((zT - dSau + 0.5) / 0.5));
            aT *= 0.34 + 0.4 * lapT + 0.5 * song2;
            if (aT < 0.02) continue;
            ctx.globalAlpha = Math.min(1, aT);
            if (ta.loai === 1) {
              var flT = s.saoLap[ta.mau];
              var RT = flT.width / 2 * (0.55 + ta.to * 1.5) * (0.75 + 0.3 * lapT + 0.35 * song2);
              ctx.drawImage(flT, xS - RT, yS - RT, RT * 2, RT * 2);
            } else if (ta.loai === 2) {
              // vệt kéo dài theo trục thân: mắt đọc được chiều chạy
              var bTx = SC[ixT + 1] > 0 ? SX[ixT] - SX[ixT + 1] : 1;
              var bTy = SC[ixT + 1] > 0 ? SY[ixT] - SY[ixT + 1] : 0;
              var bTn = Math.sqrt(bTx * bTx + bTy * bTy) || 1;
              bTx /= bTn;
              bTy /= bTn;
              var dV = (u * 2.2 + ta.to * u * 5) / R0;
              var nV = (0.28 + ta.to * 0.3) * (u * 0.8 / R0 > 1 ? 1 : u * 0.8 / R0);
              ctx.setTransform(bTx * dV, bTy * dV, -bTy * nV, bTx * nV, xS, yS);
              ctx.drawImage(ta.mau ? s.hatTim : s.hatSp, -R0, -R0, R0 * 2, R0 * 2);
              ctx.setTransform(1, 0, 0, 1, 0, 0);
            } else {
              var rD = R0 * (0.3 + ta.to * 0.75);
              ctx.drawImage(ta.mau ? s.hatTim : s.hatSp, xS - rD, yS - rD, rD * 2, rD * 2);
            }
          }

          // ⚠️ Mặt bụng sát máy trôi tới 500 px/khung: hạt gắn thân chỉ loé 1–2 khung, không đọc được là "chảy". Nên thêm
          // một lớp theo TOẠ ĐỘ MÀN, chảy chậm hơn nhiều theo đúng chiều thân (như ánh sao ngầm dưới da). Chỉ hiện lúc
          // thân đã phủ màn, kẻo tràn ra ngoài thân.
          var baoM = E.smooth((C.q - 0.53) / 0.1) * (1 - E.smooth((C.q - 0.8) / 0.1));
          var iTam = Math.max(2, Math.min(NS - 3, Math.round(kTam * (NS - 1))));
          if (baoM > 0.01 && SC[iTam - 2] > 0 && SC[iTam + 2] > 0) {
            var dX = SX[iTam - 2] - SX[iTam + 2];
            var dY = SY[iTam - 2] - SY[iTam + 2];
            var dN = Math.sqrt(dX * dX + dY * dY) || 1;
            dX /= dN;
            dY /= dN;
            var dai2 = Math.sqrt(w * w + h * h) * 1.15;
            for (i2 = 0; i2 < tr.length; i2 += thuaHat) {
              var tm = tr[i2];
              var aM = tm.k + C.q * (1.5 + tm.to * 1.3);
              aM -= Math.floor(aM);
              var bM = (tm.pha / TAU - 0.5) * dai2;
              var xM = cx + dX * (aM - 0.5) * dai2 - dY * bM;
              var yM = cy + dY * (aM - 0.5) * dai2 + dX * bM;
              if (xM < -40 || xM > w + 40 || yM < -40 || yM > h + 40) continue;
              var lapM = 0.5 + 0.5 * Math.sin(t * tm.sp + tm.pha);
              var songM = Math.pow(0.5 + 0.5 * Math.sin(aM * 19 - C.q * 15), 3);
              var aM2 = baoM * E.smooth(aM / 0.08) * E.smooth((1 - aM) / 0.08) * (0.38 + 0.42 * lapM + 0.45 * songM);
              if (aM2 < 0.02) continue;
              ctx.globalAlpha = Math.min(1, aM2);
              if (tm.loai === 1) {
                var flM = s.saoLap[tm.mau];
                var RM2 = flM.width / 2 * (0.5 + tm.to * 1.2) * (0.8 + 0.3 * lapM + 0.3 * songM);
                ctx.drawImage(flM, xM - RM2, yM - RM2, RM2 * 2, RM2 * 2);
              } else {
                var dM = (u * (tm.loai === 2 ? 3.4 : 1.4) * (1 + tm.to)) / R0;
                var nM = (0.42 + tm.to * 0.4) * Math.min(1, u * 0.8 / R0);
                ctx.setTransform(dX * dM, dY * dM, -dY * nM, dX * nM, xM, yM);
                ctx.drawImage(tm.mau ? s.hatTim : s.hatSp, -R0, -R0, R0 * 2, R0 * 2);
                ctx.setTransform(1, 0, 0, 1, 0, 0);
              }
            }
          }
        }

        // mắt: ngôi sao nhỏ có tia, ở bên gần máy
        var iM = Math.round(0.205 * (NS - 1)) * 3;
        var cM = -0.3;
        var sM = 0.95 * benGan;
        var rM = BK[iM / 3] * 1.0;
        var mp = chieu(P[iM] + (D[iM] * cM + Q[iM] * sM) * rM, P[iM + 1] + (D[iM + 1] * cM + Q[iM + 1] * sM) * rM, P[iM + 2] + (D[iM + 2] * cM + Q[iM + 2] * sM) * rM);
        if (mp.ok) {
          var nhM = 0.72 + 0.28 * Math.sin(t * 1.3);
          var RM = Math.min(s.mat.width / 2 * Math.pow(mp.c / ctl, 0.7) * nhM, u * 7);
          ctx.globalAlpha = 0.95 * AN[iM / 3];
          ctx.drawImage(s.mat, mp.x - RM, mp.y - RM, RM * 2, RM * 2);
        }

        vayNguc(benGan, ky, gon);
      }

      /* lop 'mot': chỉ một con bơi yên trên nền trong suốt — không trời, không sao, không lướt (renderer slide ảnh) */
      if (s.lop === 'mot') {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        veCa({ dt: false, N: neo(0, 1e6), tre: 1, quay: 0, q: -9, a: 0, M: null });
        ctx.restore();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        return;
      }

      /* ── Nền: chuỗi sắc biển; sắc mới hiện ngầm sau thân cá ── */
      var ns = s.nen.length;
      var batDau = -1;
      for (i = drops.length - 1; i >= 0; i--) {
        if (t - drops[i] >= 0.92) {
          batDau = i;
          break;
        }
      }
      if (s.lop === 'ca') {
        ctx.clearRect(0, 0, w, h);
      } else {
        ctx.drawImage(s.nen[dem(goc + batDau + 1, ns)], 0, 0);
        for (i = batDau + 1; i < drops.length; i++) {
          var qn = t - drops[i];
          if (qn <= 0.42) continue;
          ctx.globalAlpha = E.smooth((qn - 0.42) / 0.5);
          ctx.drawImage(s.nen[dem(goc + i + 1, ns)], 0, 0);
        }
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // sao lấp lánh có tia
      for (i = 0; i < s.lon.length && s.lop !== 'ca'; i++) {
        var st = s.lon[i];
        var nh = 0.5 + 0.5 * Math.sin(t * st.sp + st.pha);
        var nhon = Math.pow(0.5 + 0.5 * Math.sin(t * st.sp * 0.41 + st.pha * 1.7), 14);
        var fl = s.saoLap[st.mau];
        var R = fl.width / 2 * st.r * (0.4 + nh * 0.4 + nhon * 0.75);
        ctx.globalAlpha = Math.min(1, 0.22 + nh * 0.45 + nhon * 0.5);
        ctx.drawImage(fl, st.x - R, st.y - R, R * 2, R * 2);
      }

      // bụi sao rơi (lớp sau cá)
      function veBui(truoc) {
        for (var b = 0; b < s.bui.length; b++) {
          var bd = s.bui[b];
          if (bd.truoc !== truoc) continue;
          var y = bd.y + t * bd.v;
          y = (y - Math.floor(y)) * 1.08 - 0.04;
          var x = bd.x + Math.sin(t * bd.ls + bd.pha) * bd.lac;
          var mo = 1;
          if (Math.abs(x - 0.5) < 0.3 && Math.abs(y - 0.5) < 0.26) mo = 0.5;
          var lap = 0.45 + 0.55 * Math.sin(t * bd.sp + bd.pha);
          ctx.globalAlpha = Math.max(0.05, Math.min(1, (0.25 + 0.65 * bd.gan) * (0.5 + 0.5 * lap) * mo));
          var r = s.R0 * (0.2 + bd.gan * 0.62);
          ctx.drawImage(bd.pha > 3.9 ? s.hatTim : s.hatSp, x * w - r, y * h - r, r * 2, r * 2);
        }
      }
      if (s.lop !== 'ca') veBui(false);

      /* ── Các con cá ── */
      var moiNhat = -1;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] > 0) moiNhat = i;
      }
      // con đang bơi yên / bơi vào của cảnh hiện tại (nằm dưới các con đang lướt)
      var qMoi = moiNhat >= 0 ? t - drops[moiNhat] : 1e6;
      if (qMoi > Q_VAO && (!s.lop || (s.lop === 'troi' && s.opts.caNghi))) {
        veCa({ dt: false, N: neo(goc + moiNhat + 1, qMoi), tre: 1, quay: 0, q: -9, a: 0, M: null });
      }
      // các con đang lướt, cũ vẽ trước
      for (i = 0; i <= moiNhat && s.lop !== 'troi'; i++) {
        var q = t - drops[i];
        if (q >= Q_HET) continue;
        var qTruoc = i > 0 ? drops[i] - drops[i - 1] : 1e6;
        // con trước chưa kịp bơi vào: mốc này xuất phát từ ngoài khung; đang bơi dở: lấy đúng chỗ nó đứng
        var N = neo(goc + i, qTruoc);
        var M = dungDuong(N);
        var quay = Math.exp(-Math.pow((q - Q_QUAY) / 0.12, 2));
        veCa({ dt: true, N: N, M: M, a: daDi(q, M), tre: 1 - E.smooth(q / 0.3), quay: quay, q: q });
      }

      ctx.globalCompositeOperation = 'lighter';
      if (s.lop !== 'ca') veBui(true);

      /* ── Vòm sao ── */
      var Ro = s.R0;
      for (k = 0; k < drops.length && s.lop !== 'troi'; k++) {
        var qv = t - drops[k];
        if (qv <= Q_QUAY - 0.2 || qv >= Q_VOM) continue;
        var loe = Math.exp(-Math.pow((qv - Q_QUAY - 0.06) / 0.16, 2)) * bung;
        if (loe > 0.01) {
          var Rg = h * 0.7;
          ctx.globalAlpha = 0.55 * loe;
          ctx.drawImage(s.quang, s.oX - Rg, s.oY - Rg, Rg * 2, Rg * 2);
        }
        var pV = nhom((qv - Q_QUAY + 0.05) / 1.05);
        var mo = 1 - Math.pow(1 - pV, 3);
        var hien = E.smooth((qv - Q_QUAY + 0.1) / 0.2) * (1 - E.smooth((qv - 2.05) / (Q_VOM - 2.05))) * bung;
        if (hien <= 0.01) continue;
        // đường vòm mềm
        ctx.beginPath();
        ctx.ellipse(s.oX, s.oY, Math.max(1, s.vA * mo), Math.max(1, s.vB * mo), 0, Math.PI, TAU);
        var nhatV = hien * (1 - E.smooth((qv - 1.5) / 0.7));
        ctx.globalAlpha = 0.07 * nhatV;
        ctx.strokeStyle = 'rgb(110, 180, 255)';
        ctx.lineWidth = u * 2.6;
        ctx.stroke();
        ctx.globalAlpha = 0.13 * nhatV;
        ctx.strokeStyle = 'rgb(206, 238, 255)';
        ctx.lineWidth = Math.max(1, u * 0.14);
        ctx.stroke();
        for (i = 0; i < s.vom.length; i++) {
          var vm = s.vom[i];
          var pr = nhom((qv - Q_QUAY + 0.05 - vm.tre * 0.5) / 1.05);
          var ra = 1 - Math.pow(1 - pr, 3);
          var rr = ra * (1 + vm.lech);
          var roi = Math.max(0, qv - 1.75);
          var xv = s.oX + s.vA * rr * vm.cp + Math.sin(qv * 1.3 + vm.lac) * u * roi;
          var yv = s.oY - s.vB * rr * vm.sp + roi * roi * vm.roi * h * 0.08;
          var mask = Math.abs(xv - cx) < w * 0.3 && Math.abs(yv - cy) < h * 0.28 ? 0.55 : 1;
          var lapV = 0.6 + 0.4 * Math.sin(t * vm.nhay + vm.pha);
          var al2 = hien * lapV * mask * E.smooth((pr - 0.03) / 0.16);
          if (al2 < 0.02) continue;
          ctx.globalAlpha = Math.min(1, al2);
          if (vm.sao) {
            var RS = s.saoLap[vm.mau].width / 2 * (0.5 + vm.to * 0.5);
            ctx.drawImage(s.saoLap[vm.mau], xv - RS, yv - RS, RS * 2, RS * 2);
          } else {
            var rv = Ro * (0.3 + vm.to * 0.5);
            ctx.drawImage(vm.mau ? s.hatTim : s.hatSp, xv - rv, yv - rv, rv * 2, rv * 2);
          }
        }
      }
      ctx.restore();

      if (s.lop === 'ca') return;

      /* ── Nệm nhẹ sau chữ + tối bốn góc ── */
      var nem = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.34);
      nem.addColorStop(0, 'rgba(3, 8, 28, .3)');
      nem.addColorStop(0.6, 'rgba(3, 8, 28, .12)');
      nem.addColorStop(1, 'rgba(3, 8, 28, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.45, cx, cy, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(2, 5, 20, 0)');
      vig.addColorStop(1, 'rgba(2, 5, 20, .42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
