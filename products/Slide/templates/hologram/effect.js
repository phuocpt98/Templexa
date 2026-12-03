/*
 * Mẫu cưới "Hologram Tương Lai" (hologram) — đợt 4 (20 mẫu) 2026-10-28. Mô tả khách thấy: "Vòng hologram xanh tím
 * tương lai; đổi cảnh, tia quét và khung dây dựng lại."
 *
 * Tông: tương lai / sci-fi SANG (không phải game rối): nền xanh đêm gần đen, hologram cyan + magenta + chút trắng, nét
 * mảnh có quầng mềm (bloom), scanline mờ; chữ trắng ánh xanh (template.css: --ink #f2fdff, phông tên Genos).
 *
 * Nền:
 *   - Lớp tĩnh (dựng sẵn trong layout, 3 bản theo 3 bộ màu): nền xanh đêm, hai quầng màu rất nhạt ở hai góc, quầng chân
 *     trời sau lưới, hạt bụi sao lấm tấm.
 *   - VÒNG HUD đồng tâm quanh khối chữ (elip theo tỉ lệ màn): vòng vạch chia, cung mảnh, vòng đứt, vòng "số liệu" dạng
 *     vạch dài ngắn, xoay NGƯỢC chiều nhau, mỗi vòng một tốc độ; vài nút sáng chạy trên vòng cung.
 *   - Hai vật thể KHUNG DÂY 3D xoay chậm ở hai góc chéo: TRÁI TIM (7 lát cắt hình tim) và ĐÔI NHẪN lồng nhau (hai xuyến).
 *     Cạnh xa mờ, cạnh gần sáng → có chiều sâu. Cảnh chẵn/lẻ đổi chỗ hai vật.
 *   - LƯỚI PHỐI CẢNH ở chân màn trôi về phía người xem, vạch chân trời sáng.
 *   - Hạt dữ liệu (ô vuông nhỏ) bay lên chậm, tránh giữa màn; hai cụm "số liệu" dạng cột ở góc trên trái / dưới phải.
 *   - Scanline tĩnh + một dải quét sáng rất nhạt trôi xuống chậm. Không nhấp nháy gắt.
 *
 * CHUYỂN CẢNH = "QUÉT HOLOGRAM – DỰNG KHUNG DÂY" (giờ viết theo nhịp gốc 1,4 s, effect-2d làm chậm CHAM = 1,5 lần):
 *   0,02–0,64  MẶT PHẲNG TIA QUÉT laser (lõi trắng, quầng màu mới, tấm sáng kéo phía sau, nghiêng phối cảnh) quét ngang
 *              CẢ màn (mốc lẻ trái → phải, chẵn phải → trái). Phía sau nó cảnh cũ (vòng, khung dây, lưới, nền màu cũ)
 *              tan thành VOXEL — ô vuông điểm ảnh màu cũ bay lên, tắt dần trong 0,9 s; nền đổi sang bộ màu mới.
 *   0,22–0,62  VÒNG HUD KHỔNG LỒ của bộ màu mới bung từ giữa ra tràn tới bốn góc màn, giữ & xoay (0,62–0,78) rồi THU VỀ
 *              (0,78–1,18) khớp vào vòng HUD trong cùng và tan (tới 1,3).
 *   0,55–0,80  nhịp loé GLITCH: tách kênh RGB + vài dải ngang trượt lệch, đường bao Gauss σ 0,1 s (mềm, ≥ 4 khung).
 *   ~0,2–1,2   KHUNG DÂY cảnh mới dựng lại TỪNG CẠNH: bắt đầu sau khi tia quét đi qua vật ~0,18 s, các cạnh vẽ nối tiếp
 *              lan ra từ một nút gốc (thứ tự BFS), đầu nét là nút sáng; các vòng HUD mở cung dần trong → ngoài (0,5–1,1);
 *              lưới mọc từ chân trời xuống (0,45–0,85).
 *   Khoảnh khắc tráng lệ: một mặt phẳng laser trắng xanh quét qua cả màn, cảnh cũ vỡ thành bụi điểm ảnh bay lên, vòng
 *   HUD khổng lồ bung kín màn rồi thu về, khung dây trái tim/đôi nhẫn tự vẽ lại từng cạnh trong bộ màu mới.
 *   Bộ màu xoay vòng theo cảnh: (0) cyan–magenta, (1) vàng–cyan, (2) tím–xanh lá.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`; voxel, nút, cột số liệu lấy từ hash / s.rand trong layout — không Math.random.
 * ⚠️ Chuỗi cảnh: cảnh k (k ≥ 1) sinh ra ở mốc k−1, bị XOÁ bởi tia quét của mốc k. Mỗi cảnh vẽ vào lớp phụ rồi cắt bằng
 *    mặt nạ mềm theo tia quét (giữ phần PHÍA TRƯỚC tia nếu đang bị xoá, phần PHÍA SAU tia nếu đang được dựng) → hai mốc
 *    sát nhau thì cảnh dựng dở bị quét tiếp, không nhảy hình. Nền màu cũng xâu chuỗi như vậy (như hoang-hon-sao).
 * ⚠️ Giữa màn sạch: vòng HUD là elip ôm ngoài khối chữ; vòng khổng lồ chỉ lướt qua giữa ở 0,22–0,4 (lúc chữ cũ đang
 *    rời) và đã nằm ngoài khối chữ trước 1,0; voxel không lấy mẫu ở vùng chữ.
 * ⚠️ Glitch dùng hai canvas phụ (kênh R và kênh GB) — chỉ chạy khi đường bao > 0,02, ngoài lúc đó không tốn gì.
 * ⚠️ Lớp .stage::before (CSS) làm tối giữa màn sẵn → nệm trong effect chỉ nhẹ. Không có mảng SÁNG nào nằm lâu giữa màn
 *    (tia quét chỉ lướt qua) nên không cần hạ lớp CSS.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;          // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc)
  var Q_A = 0.02;          // tia quét bắt đầu
  var Q_D = 0.62;          // tia quét đi hết màn trong chừng ấy giây
  var Q_XONG = 0.7;        // sau mốc chừng ấy giây tia đã ra khỏi màn — cảnh cũ hết, cảnh mới không còn mặt nạ
  var VOX_SONG = 0.9;      // voxel sống chừng ấy giây
  var HET = 1.75;          // sau mốc chừng ấy giây không còn gì của chuyển cảnh để vẽ
  var HAN_HUD = 1.6;       // vòng khổng lồ bung tới hệ số này (so với vòng HUD trong cùng)

  /* Ba bộ màu: [màu chính, màu phụ] */
  var MAU = [
    [[80, 228, 255], [255, 96, 224]],   // cyan + magenta
    [[255, 204, 96], [80, 228, 255]],   // vàng + cyan
    [[176, 120, 255], [96, 255, 176]]   // tím + xanh lá
  ];
  var TRANG = [226, 248, 255];

  /* Các vòng HUD: hệ số bán kính, kiểu, tốc độ quay (rad/s), màu (0 chính, 1 phụ, 2 trắng), độ sáng */
  var VONG = [
    { f: 1.00, kieu: 'vach', so: 180, sp: 0.05, mau: 0, a: 0.5 },
    { f: 1.045, kieu: 'cung', sp: -0.11, mau: 1, a: 0.75 },
    { f: 1.09, kieu: 'dut', so: 72, sp: 0.032, mau: 0, a: 0.4 },
    { f: 1.15, kieu: 'cot', so: 96, sp: -0.045, mau: 0, a: 0.45 },
    { f: 1.22, kieu: 'cung2', sp: 0.075, mau: 2, a: 0.45 },
    { f: 1.30, kieu: 'vach', so: 240, sp: -0.02, mau: 1, a: 0.28 }
  ];

  function rgb(c, a) {
    return 'rgba(' + Math.round(c[0]) + ', ' + Math.round(c[1]) + ', ' + Math.round(c[2]) + ', ' + a + ')';
  }
  function tron(c, k) { // pha về trắng
    return [c[0] + (255 - c[0]) * k, c[1] + (255 - c[1]) * k, c[2] + (255 - c[2]) * k];
  }
  function clamp(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }
  /** Nghịch đảo của E.smooth (smoothstep) trên 0..1. */
  function invSmooth(y) {
    return 0.5 - Math.sin(Math.asin(1 - 2 * clamp(y)) / 3);
  }

  /* ── Lưới khung dây 3D ─────────────────────────────────────────────────────────────────────────── */

  /** Trái tim phồng: 7 lát cắt hình tim theo chiều sâu, nối dọc giữa các lát. */
  function meshTim() {
    var J = 7;
    var N = 22;
    var v = [];
    var e = [];
    for (var j = 0; j < J; j++) {
      var z = -0.8 + 1.6 * j / (J - 1);
      var sc = Math.sqrt(1 - z * z * 0.9);
      for (var i = 0; i < N; i++) {
        var th = i / N * TAU;
        var hx = 16 * Math.pow(Math.sin(th), 3) / 17;
        var hy = -(13 * Math.cos(th) - 5 * Math.cos(2 * th) - 2 * Math.cos(3 * th) - Math.cos(4 * th)) / 17;
        v.push([hx * sc, (hy + 0.12) * sc, z * 0.42]);
        e.push([j * N + i, j * N + (i + 1) % N]);
        if (j < J - 1) e.push([j * N + i, (j + 1) * N + i]);
      }
    }
    return { v: v, e: e, goc: 3 * N };
  }

  /** Đôi nhẫn lồng nhau: hai xuyến, một nằm mặt xy, một nằm mặt xz. */
  function meshNhan() {
    var NU = 22;
    var NV = 5;
    var R = 0.55;
    var r = 0.12;
    var v = [];
    var e = [];
    for (var n = 0; n < 2; n++) {
      var base = v.length;
      var ox = n ? 0.32 : -0.32;
      for (var a = 0; a < NU; a++) {
        var uu = a / NU * TAU;
        for (var b = 0; b < NV; b++) {
          var vv = b / NV * TAU;
          var rr = R + r * Math.cos(vv);
          if (n === 0) v.push([ox + rr * Math.cos(uu), rr * Math.sin(uu), r * Math.sin(vv)]);
          else v.push([ox + rr * Math.cos(uu), r * Math.sin(vv), rr * Math.sin(uu)]);
          var id = base + a * NV + b;
          e.push([id, base + ((a + 1) % NU) * NV + b]);
          e.push([id, base + a * NV + (b + 1) % NV]);
        }
      }
    }
    // nối hai nhẫn để BFS lan được sang nhẫn thứ hai (cạnh này không vẽ: đánh dấu ẩn)
    e.push([0, NU * NV + Math.round(NU / 2) * NV]);
    return { v: v, e: e, goc: Math.round(NU / 2) * NV, an: e.length - 1 };
  }

  /** Thứ tự dựng cạnh: khoảng cách BFS từ nút gốc, chuẩn hoá 0..1. */
  function xepCanh(m) {
    var ke = [];
    var i;
    for (i = 0; i < m.v.length; i++) ke.push([]);
    for (i = 0; i < m.e.length; i++) {
      ke[m.e[i][0]].push(m.e[i][1]);
      ke[m.e[i][1]].push(m.e[i][0]);
    }
    var d = [];
    for (i = 0; i < m.v.length; i++) d.push(-1);
    d[m.goc] = 0;
    var hang = [m.goc];
    var maxd = 1;
    while (hang.length) {
      var a = hang.shift();
      for (var k = 0; k < ke[a].length; k++) {
        var b = ke[a][k];
        if (d[b] < 0) {
          d[b] = d[a] + 1;
          if (d[b] > maxd) maxd = d[b];
          hang.push(b);
        }
      }
    }
    m.dv = d.map(function (x) { return Math.max(0, x) / maxd; });
    m.rank = m.e.map(function (ed) {
      // cạnh mọc TỪ nút gần gốc hơn
      if (d[ed[1]] < d[ed[0]]) { var tmp = ed[0]; ed[0] = ed[1]; ed[1] = tmp; }
      return Math.max(0, d[ed[0]]) / maxd;
    });
    m.px = new Float32Array(m.v.length);
    m.py = new Float32Array(m.v.length);
    m.pz = new Float32Array(m.v.length);
    return m;
  }

  /* ── Lớp tĩnh ──────────────────────────────────────────────────────────────────────────────────── */

  function buildNen(W, H, hz, bo, rand) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var nen = g.createLinearGradient(0, 0, 0, H);
    nen.addColorStop(0, '#02050d');
    nen.addColorStop(0.55, '#040a19');
    nen.addColorStop(1, '#02060f');
    g.fillStyle = nen;
    g.fillRect(0, 0, W, H);
    function quang(x, y, R, mau, a) {
      var q = g.createRadialGradient(x, y, 0, x, y, R);
      q.addColorStop(0, rgb(mau, a));
      q.addColorStop(0.5, rgb(mau, a * 0.35));
      q.addColorStop(1, rgb(mau, 0));
      g.fillStyle = q;
      g.fillRect(x - R, y - R, R * 2, R * 2);
    }
    var M = Math.max(W, H);
    quang(0, 0, M * 0.6, bo[0], 0.13);
    quang(W, H * 0.85, M * 0.55, bo[1], 0.1);
    // quầng chân trời sau lưới
    g.save();
    g.translate(W / 2, hz);
    g.scale(1, 0.22);
    var qc = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.7);
    qc.addColorStop(0, rgb(bo[1], 0.22));
    qc.addColorStop(0.4, rgb(bo[0], 0.08));
    qc.addColorStop(1, rgb(bo[0], 0));
    g.fillStyle = qc;
    g.fillRect(-W, -W, W * 2, W * 2);
    g.restore();
    // sàn dưới chân trời tối hơn một chút
    var san = g.createLinearGradient(0, hz, 0, H);
    san.addColorStop(0, 'rgba(1, 3, 8, 0)');
    san.addColorStop(1, 'rgba(1, 3, 8, .55)');
    g.fillStyle = san;
    g.fillRect(0, hz, W, H - hz);
    // bụi sao lấm tấm (thưa ở giữa)
    for (var i = 0; i < 900; i++) {
      var x = rand() * W;
      var y = rand() * hz;
      var gx = Math.abs(x / W - 0.5);
      var gy = Math.abs(y / H - 0.5);
      var a = (0.06 + Math.pow(rand(), 3) * 0.5) * (gx < 0.3 && gy < 0.28 ? 0.35 : 1);
      g.fillStyle = rand() < 0.3 ? rgb(bo[0], a) : 'rgba(220, 240, 255, ' + a.toFixed(3) + ')';
      g.fillRect(Math.floor(x), Math.floor(y), 1, 1);
    }
    return c;
  }

  function buildScan(W, H, u) {
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var buoc = Math.max(3, Math.round(u * 0.32));
    g.fillStyle = 'rgba(0, 2, 6, .2)';
    for (var y = 0; y < H; y += buoc) g.fillRect(0, y, W, 1);
    return c;
  }

  /* ── Tia quét ─────────────────────────────────────────────────────────────────────────────────── */

  /** Hình học tia quét của mốc g (đếm từ đầu) ở q giây sau mốc. */
  function tiaQuet(s, q, g) {
    var w = s.w;
    var h = s.h;
    var dir = g % 2 ? 1 : -1;
    var p = E.smooth((q - Q_A) / Q_D);
    var X = dir > 0 ? E.lerp(-0.12 * w, 1.12 * w, p) : E.lerp(1.12 * w, -0.12 * w, p);
    var TL = s.nghieng;
    var L = Math.sqrt(h * h + TL * TL);
    return { dir: dir, X: X, cy: h / 2, nx: dir * h / L, ny: TL / L, TL: TL, p: p };
  }

  /** Giây (sau mốc) tia đi qua điểm (x, y); null nếu ngoài khung quét. */
  function qQua(s, T, x, y) {
    var X = x + (y - s.h / 2) * T.ny / T.nx;
    var p = T.dir > 0 ? (X + 0.12 * s.w) / (1.24 * s.w) : (1.12 * s.w - X) / (1.24 * s.w);
    if (p <= 0 || p >= 1) return p <= 0 ? Q_A : Q_A + Q_D;
    return Q_A + Q_D * invSmooth(p);
  }

  /** Cắt lớp g bằng mặt nạ mềm: giuTruoc = giữ phần phía TRƯỚC tia (cảnh đang bị xoá), ngược lại giữ phía SAU. */
  function catTheoTia(g, s, T, giuTruoc) {
    var M = s.w * 0.035;
    var x0 = T.X - T.nx * M;
    var y0 = T.cy - T.ny * M;
    var x1 = T.X + T.nx * M;
    var y1 = T.cy + T.ny * M;
    var lg = g.createLinearGradient(x0, y0, x1, y1);
    lg.addColorStop(0, giuTruoc ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,1)');
    lg.addColorStop(1, giuTruoc ? 'rgba(0,0,0,1)' : 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = lg;
    g.fillRect(0, 0, s.w, s.h);
    g.globalCompositeOperation = 'source-over';
  }

  /* ── Vẽ NỘI DUNG một cảnh (vòng HUD, khung dây, lưới, hạt, cột số liệu) ─────────────────────────── */

  /** Chiếu khung dây ra màn. */
  function chieu(m, t, ox, oy, S, pha, chieuQuay) {
    // chieuQuay = 0: chỉ LẮC qua lại (trái tim quay nghiêng hẳn thì thành một cục dẹt, không còn ra hình tim)
    var ay = chieuQuay === 0 ? Math.sin(t * 0.33 + pha) * 0.62 : t * 0.3 * chieuQuay + pha;
    var ax = 0.32 + 0.14 * Math.sin(t * 0.21 + pha);
    var cy = Math.cos(ay);
    var sy = Math.sin(ay);
    var cx = Math.cos(ax);
    var sx = Math.sin(ax);
    for (var i = 0; i < m.v.length; i++) {
      var p = m.v[i];
      var x1 = p[0] * cy + p[2] * sy;
      var z1 = -p[0] * sy + p[2] * cy;
      var y2 = p[1] * cx - z1 * sx;
      var z2 = p[1] * sx + z1 * cx;
      var k = 3.2 / (3.2 - z2);
      m.px[i] = ox + x1 * S * k;
      m.py[i] = oy + y2 * S * k;
      m.pz[i] = z2;
    }
  }

  /** Vị trí hai vật của cảnh có chỉ số G: [tim, nhẫn]. */
  function viTriVat(s, G) {
    var A = s.vat[0];
    var B = s.vat[1];
    return G % 2 ? [B, A] : [A, B];
  }

  function veKhungDay(g, s, m, t, vt, bo, qb, Tdung, pha, chieuQuay) {
    var u = s.u;
    chieu(m, t, vt.x, vt.y, vt.S, pha, chieuQuay);
    var batDau = 0;
    if (qb !== null) batDau = Math.min(0.78, Math.max(0.3, qQua(s, Tdung, vt.x, vt.y) + 0.18));
    var LAN = 0.36;
    var DAI = 0.12;
    var c0 = bo[0];
    var lopRong = Math.max(2, u * 0.42);
    var lopLoi = Math.max(1.2, u * 0.13);
    var i;
    var dauNet = [];
    // ba lượt: quầng sau, lõi xa, lõi gần
    for (var luot = 0; luot < 3; luot++) {
      g.beginPath();
      for (i = 0; i < m.e.length; i++) {
        if (i === m.an) continue;
        var a = m.e[i][0];
        var b = m.e[i][1];
        var zz = (m.pz[a] + m.pz[b]) / 2;
        var gan = zz > 0;
        if (luot === 1 && gan) continue;
        if (luot === 2 && !gan) continue;
        var ep = 1;
        if (qb !== null) {
          ep = clamp((qb - batDau - m.rank[i] * LAN) / DAI);
          if (ep <= 0) continue;
        }
        var bx = m.px[a] + (m.px[b] - m.px[a]) * ep;
        var by = m.py[a] + (m.py[b] - m.py[a]) * ep;
        g.moveTo(m.px[a], m.py[a]);
        g.lineTo(bx, by);
        if (luot === 0 && ep < 1) dauNet.push(bx, by, Math.sin(ep * Math.PI));
      }
      if (luot === 0) {
        g.lineWidth = lopRong;
        g.strokeStyle = rgb(c0, 0.13);
      } else {
        g.lineWidth = lopLoi;
        g.strokeStyle = luot === 1 ? rgb(c0, 0.32) : rgb(tron(c0, 0.35), 0.85);
      }
      g.stroke();
    }
    // nút sáng: nút gần nháy nhẹ; lúc dựng, nút vừa được nối tới bừng lên rồi dịu
    var nut = s.nut[bo === MAU[0] ? 0 : bo === MAU[1] ? 1 : 2];
    var Rn = nut.width / 2;
    for (i = 0; i < m.v.length; i += 3) {
      var al = m.pz[i] > 0 ? 0.55 : 0.22;
      al *= 0.75 + 0.25 * Math.sin(t * 2.1 + i * 1.7);
      if (qb !== null) {
        var den = qb - batDau - m.dv[i] * LAN;
        if (den <= 0) continue;
        al *= clamp(den / 0.08) * (1 + 0.7 * Math.exp(-den / 0.18));
      }
      g.globalAlpha = Math.min(1, al);
      var rr = Rn * (m.pz[i] > 0 ? 0.8 : 0.55);
      g.drawImage(nut, m.px[i] - rr, m.py[i] - rr, rr * 2, rr * 2);
    }
    // đầu nét đang vẽ: chấm trắng chói
    for (i = 0; i < dauNet.length; i += 3) {
      g.globalAlpha = 0.4 * dauNet[i + 2];
      g.drawImage(s.nutTrang, dauNet[i] - Rn * 0.6, dauNet[i + 1] - Rn * 0.6, Rn * 1.2, Rn * 1.2);
    }
    g.globalAlpha = 1;
  }

  /** Một vòng HUD; mo = phần cung đã mở (0..1); goc0 = góc bắt đầu mở. */
  function veVong(g, s, V, cx, cy, rx, ry, quay, mau, a, mo, goc0, idx) {
    var u = s.u;
    var lw = Math.max(1.2, u * 0.13);
    var i;
    if (mo <= 0 || a <= 0.005) return;
    var den = goc0 + TAU * mo;
    g.beginPath();
    if (V.kieu === 'vach' || V.kieu === 'dut' || V.kieu === 'cot') {
      var n = V.so;
      for (i = 0; i < n; i++) {
        var gk = quay + i / n * TAU;
        // góc so với điểm bắt đầu mở (đi theo chiều dương)
        var rel = ((i / n * TAU + quay - goc0) % TAU + TAU) % TAU;
        if (rel > TAU * mo) continue;
        var co = Math.cos(gk);
        var si = Math.sin(gk);
        var f0;
        var f1;
        if (V.kieu === 'vach') {
          f0 = 1;
          f1 = 1 + (i % 10 === 0 ? 0.032 : i % 5 === 0 ? 0.018 : 0.009);
          g.moveTo(cx + co * rx * f0, cy + si * ry * f0);
          g.lineTo(cx + co * rx * f1, cy + si * ry * f1);
        } else if (V.kieu === 'cot') {
          var hh = E.hash2(idx * 131 + i, 7);
          var nh = 0.5 + 0.5 * Math.sin(s.tt * (0.6 + hh * 1.4) + hh * 40);
          if (hh < 0.18) continue;
          f1 = 1 + 0.006 + 0.03 * hh * (0.45 + 0.55 * nh);
          g.moveTo(cx + co * rx, cy + si * ry);
          g.lineTo(cx + co * rx * f1, cy + si * ry * f1);
        } else {
          var g2 = gk + TAU / n * 0.55;
          g.moveTo(cx + co * rx, cy + si * ry);
          g.ellipse(cx, cy, rx, ry, 0, gk, g2);
        }
      }
    } else {
      // cung: vài đoạn dài ngắn có khe; cung2: hai cung dài với chấm đầu mút
      var doan = V.kieu === 'cung' ? [[0, 0.21], [0.25, 0.31], [0.36, 0.62], [0.68, 0.7], [0.74, 0.93]] : [[0.05, 0.4], [0.55, 0.9]];
      for (i = 0; i < doan.length; i++) {
        var a0 = quay + doan[i][0] * TAU;
        var a1 = quay + doan[i][1] * TAU;
        // cắt theo phần đã mở
        var r0 = ((a0 - goc0) % TAU + TAU) % TAU;
        var r1 = r0 + (a1 - a0);
        var lim = TAU * mo;
        if (r0 > lim) continue;
        if (r1 > lim) a1 = a0 + (lim - r0);
        g.moveTo(cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry);
        g.ellipse(cx, cy, rx, ry, 0, a0, a1);
      }
    }
    void den;
    g.lineWidth = lw * 3.6;
    g.strokeStyle = rgb(mau, a * 0.16);
    g.stroke();
    g.lineWidth = lw;
    g.strokeStyle = rgb(tron(mau, 0.25), a);
    g.stroke();
  }

  function veNoiDung(g, s, t, G, qb, Tdung) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var bo = MAU[G % 3];
    var cx = w / 2;
    var cy = h / 2;
    var i;
    g.globalCompositeOperation = 'lighter';

    /* lưới phối cảnh */
    var gp = qb === null ? 1 : E.smooth((qb - 0.45) / 0.4);
    if (gp > 0) {
      var hz = s.hz;
      var lg = g.createLinearGradient(0, hz, 0, h);
      lg.addColorStop(0, rgb(bo[0], 0));
      lg.addColorStop(0.25, rgb(bo[0], 0.16 * gp));
      lg.addColorStop(1, rgb(bo[0], 0.5 * gp));
      g.beginPath();
      var sp = s.luoiCach;
      var M = Math.ceil(w * 1.6 / sp);
      for (i = -M; i <= M; i++) {
        var xb = cx + i * sp;
        g.moveTo(cx, hz);
        g.lineTo(cx + (xb - cx) * gp * 1.0, hz + (h - hz) * gp);
      }
      var fr = (t * 0.42) % 1;
      for (i = 0; i < 16; i++) {
        var z = i + 1 - fr;
        if (z <= 0.6) continue;
        var y = hz + (h - hz) / z;
        if (y > h + 2) continue;
        var nua = (w * 0.5 + (y - hz) * 6) * gp;
        g.moveTo(cx - nua, y);
        g.lineTo(cx + nua, y);
      }
      g.lineWidth = Math.max(1.2, u * 0.12);
      g.strokeStyle = lg;
      g.stroke();
      // vạch chân trời
      var hg = g.createLinearGradient(0, 0, w, 0);
      hg.addColorStop(0, rgb(bo[1], 0));
      hg.addColorStop(0.5 - 0.5 * gp, rgb(bo[1], 0));
      hg.addColorStop(0.5, rgb(tron(bo[1], 0.3), 0.75 * gp));
      hg.addColorStop(0.5 + 0.5 * gp, rgb(bo[1], 0));
      hg.addColorStop(1, rgb(bo[1], 0));
      g.fillStyle = hg;
      g.fillRect(0, s.hz - Math.max(1, u * 0.08), w, Math.max(2, u * 0.16));
    }

    /* vòng HUD */
    for (i = 0; i < VONG.length; i++) {
      var V = VONG[i];
      var mo = qb === null ? 1 : E.smooth((qb - 0.5 - 0.06 * i) / 0.38);
      if (mo <= 0) continue;
      var mau = V.mau === 2 ? TRANG : bo[V.mau];
      var thoV = 0.9 + 0.1 * Math.sin(t * 0.9 + i * 2.1);
      veVong(g, s, V, cx, cy, s.rx * V.f, s.ry * V.f, t * V.sp + i * 1.3, mau, V.a * thoV * Math.min(1, mo * 2.5),
        mo, -Math.PI / 2 + i * 0.7, i);
    }
    // nút sáng chạy trên vòng cung (vòng 2)
    var nut = s.nut[G % 3];
    var Rn = nut.width / 2;
    var moN = qb === null ? 1 : E.smooth((qb - 0.75) / 0.3);
    if (moN > 0) {
      for (i = 0; i < 4; i++) {
        var an = t * (i % 2 ? -0.23 : 0.17) + i * 1.6;
        var nx = cx + Math.cos(an) * s.rx * 1.045;
        var ny = cy + Math.sin(an) * s.ry * 1.045;
        g.globalAlpha = moN * (0.65 + 0.35 * Math.sin(t * 1.7 + i));
        g.drawImage(nut, nx - Rn, ny - Rn, Rn * 2, Rn * 2);
      }
      g.globalAlpha = 1;
    }

    /* cột số liệu ở hai góc */
    var moC = qb === null ? 1 : E.smooth((qb - 0.6) / 0.35);
    if (moC > 0) {
      for (var k = 0; k < 2; k++) {
        var W0 = s.cum[k];
        g.beginPath();
        // khung góc
        var dx = k ? -1 : 1;
        var dy = k ? -1 : 1;
        g.moveTo(W0.x, W0.y + dy * u * 3.2);
        g.lineTo(W0.x, W0.y);
        g.lineTo(W0.x + dx * u * 3.2, W0.y);
        for (var b = 0; b < 12; b++) {
          var hb = E.hash2(k * 50 + b, 3);
          var cao = u * (0.6 + 2.6 * hb * (0.55 + 0.45 * Math.sin(t * (0.7 + hb) + b)));
          var bx2 = W0.x + dx * (u * 1.2 + b * u * 0.62);
          var by0 = W0.y + dy * u * 5.2;
          g.moveTo(bx2, by0);
          g.lineTo(bx2, by0 - dy * cao * moC);
        }
        g.lineWidth = Math.max(1.2, u * 0.16);
        g.strokeStyle = rgb(k ? bo[1] : bo[0], 0.5 * moC);
        g.stroke();
        // vạch ngang mảnh như dòng chữ (không đọc được)
        g.beginPath();
        for (var r = 0; r < 3; r++) {
          var ly = W0.y + dy * (u * 6.6 + r * u * 0.9);
          var ld = u * (3 + 4 * E.hash2(k * 9 + r, 5)) * moC;
          g.moveTo(W0.x + dx * u * 1.2, ly);
          g.lineTo(W0.x + dx * (u * 1.2 + ld), ly);
        }
        g.lineWidth = Math.max(1, u * 0.1);
        g.strokeStyle = rgb(TRANG, 0.28 * moC);
        g.stroke();
      }
    }

    /* hạt dữ liệu bay lên */
    var moH = qb === null ? 1 : E.smooth((qb - 0.6) / 0.5);
    if (moH > 0) {
      var Rh = s.hatSprite[G % 3].width / 2;
      for (i = 0; i < s.hat.length; i++) {
        var ht = s.hat[i];
        var ph = (t * ht.sp + ht.off) % 1;
        var hx = ht.x + Math.sin(t * 0.4 + ht.off * 9) * u * 0.8;
        var hy = h * (1.05 - ph * 1.12);
        var gx = Math.abs(hx / w - 0.5);
        var gy = Math.abs(hy / h - 0.5);
        var giua = E.smooth(Math.max((gx - s.vx) / 0.08, (gy - s.vy) / 0.08));
        var al2 = moH * ht.a * Math.sin(ph * Math.PI) * giua;
        if (al2 < 0.02) continue;
        g.globalAlpha = al2;
        if (ht.to) {
          g.drawImage(s.hatSprite[G % 3], hx - Rh, hy - Rh, Rh * 2, Rh * 2);
        } else {
          g.fillStyle = rgb(ht.m ? bo[1] : tron(bo[0], 0.3), 1);
          var q2 = Math.max(1, u * 0.18);
          g.fillRect(hx - q2, hy - q2, q2 * 2, q2 * 2);
        }
      }
      g.globalAlpha = 1;
    }

    /* khung dây */
    var vt = viTriVat(s, G);
    veKhungDay(g, s, s.tim, t, vt[0], bo, qb, Tdung, 0.4, 0);
    veKhungDay(g, s, s.nhan, t, vt[1], bo, qb, Tdung, 2.1, -1);

    g.globalCompositeOperation = 'source-over';
  }

  /* ── Vòng HUD khổng lồ của chuyển cảnh ──────────────────────────────────────────────────────────── */
  function veVongLon(g, s, q, bo, manh) {
    var env = E.smooth((q - 0.22) / 0.1) * (1 - E.smooth((q - 1.0) / 0.3));
    if (env < 0.01) return;
    var bung = E.smooth((q - 0.22) / 0.4);
    var thu = E.smooth((q - 0.78) / 0.4);
    var f = (0.15 + (HAN_HUD - 0.15) * bung) * (1 - thu) + thu * 1.0;
    var cx = s.w / 2;
    var cy = s.h / 2;
    var rx = s.rx * f;
    var ry = s.ry * f;
    var u = s.u;
    var quay = 2.2 * E.smooth((q - 0.2) / 1.0);
    var a = env * manh;
    g.globalCompositeOperation = 'lighter';
    // quầng dày mềm
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    g.lineWidth = u * 3.2;
    g.strokeStyle = rgb(bo[0], 0.1 * a);
    g.stroke();
    g.lineWidth = u * 1.1;
    g.strokeStyle = rgb(bo[0], 0.22 * a);
    g.stroke();
    // ba vạch đồng tâm
    var lw = Math.max(1.4, u * 0.18);
    g.lineWidth = lw;
    g.strokeStyle = rgb(tron(bo[0], 0.55), 0.9 * a);
    g.stroke();
    g.beginPath();
    g.ellipse(cx, cy, rx * 1.035, ry * 1.035, 0, 0, TAU);
    g.strokeStyle = rgb(bo[1], 0.6 * a);
    g.stroke();
    // vạch chia dày + cung đứt giữa hai vạch
    g.beginPath();
    for (var i = 0; i < 120; i++) {
      var gk = quay + i / 120 * TAU;
      var dai = i % 10 === 0 ? 0.06 : i % 2 === 0 ? 0.025 : 0;
      if (!dai) continue;
      g.moveTo(cx + Math.cos(gk) * rx * 0.985, cy + Math.sin(gk) * ry * 0.985);
      g.lineTo(cx + Math.cos(gk) * rx * (0.985 - dai), cy + Math.sin(gk) * ry * (0.985 - dai));
    }
    for (i = 0; i < 6; i++) {
      var a0 = -quay * 1.6 + i / 6 * TAU;
      g.moveTo(cx + Math.cos(a0) * rx * 1.07, cy + Math.sin(a0) * ry * 1.07);
      g.ellipse(cx, cy, rx * 1.07, ry * 1.07, 0, a0, a0 + TAU / 6 * 0.62);
    }
    g.lineWidth = lw;
    g.strokeStyle = rgb(tron(bo[0], 0.2), 0.7 * a);
    g.stroke();
    g.globalCompositeOperation = 'source-over';
  }

  /* ── Mặt phẳng tia quét ─────────────────────────────────────────────────────────────────────────── */
  function veTia(g, s, q, T, bo, manh) {
    var env = E.smooth((q - Q_A) / 0.06) * (1 - E.smooth((q - (Q_A + Q_D - 0.04)) / 0.08));
    if (env < 0.01) return;
    var a = env * manh;
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var goc = Math.atan2(T.ny, T.nx); // hướng tiến
    g.save();
    g.translate(T.X, T.cy);
    g.rotate(goc);
    var D = Math.sqrt(w * w + h * h);
    g.globalCompositeOperation = 'lighter';
    // tấm sáng kéo phía sau (mặt phẳng laser nhìn chếch)
    var sau = w * 0.2;
    var lg = g.createLinearGradient(-sau, 0, 0, 0);
    lg.addColorStop(0, rgb(bo[0], 0));
    lg.addColorStop(0.7, rgb(bo[0], 0.07 * a));
    lg.addColorStop(1, rgb(tron(bo[0], 0.3), 0.26 * a));
    g.fillStyle = lg;
    g.fillRect(-sau, -D, sau, D * 2);
    // sọc ngang trong tấm (mặt phẳng có vân)
    g.fillStyle = rgb(bo[0], 0.07 * a);
    for (var k = -24; k <= 24; k++) {
      var yy = k * h / 24 + ((q * 3) % 1) * h / 24;
      g.fillRect(-sau * 0.55, yy, sau * 0.55, Math.max(1, u * 0.08));
    }
    // quầng rộng, quầng giữa, lõi trắng
    var rong = [[u * 5.5, rgb(bo[0], 0.2 * a)], [u * 1.6, rgb(tron(bo[0], 0.3), 0.6 * a)], [Math.max(1.5, u * 0.3), rgb([250, 255, 255], a)]];
    for (k = 0; k < rong.length; k++) {
      var r = rong[k][0];
      var lr = g.createLinearGradient(-r, 0, r, 0);
      lr.addColorStop(0, 'rgba(0,0,0,0)');
      lr.addColorStop(0.5, rong[k][1]);
      lr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = lr;
      g.fillRect(-r, -D, r * 2, D * 2);
    }
    // nút sáng trượt dọc tia
    var Rn = s.nutTrang.width / 2;
    for (k = 0; k < 16; k++) {
      var ph = (E.hash2(k, 21) + q * (0.6 + E.hash2(k, 22))) % 1;
      var yn = (ph - 0.5) * D * 0.9;
      g.globalAlpha = a * (0.5 + 0.5 * Math.sin(q * 9 + k));
      var rr = Rn * (0.8 + E.hash2(k, 23));
      g.drawImage(s.nutTrang, -rr, yn - rr, rr * 2, rr * 2);
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.restore();
  }

  /* ── Voxel: cảnh cũ vỡ thành ô điểm ảnh bay lên ─────────────────────────────────────────────────── */
  function veVoxel(g, s, t, q, T, Gcu, manh) {
    if (q > HET) return;
    var bo = MAU[Gcu % 3];
    var u = s.u;
    var vt = viTriVat(s, Gcu);
    var Rh = s.hatSprite[Gcu % 3].width / 2;
    g.globalCompositeOperation = 'lighter';
    var mau0 = rgb(tron(bo[0], 0.35), 1);
    var mau1 = rgb(bo[1], 1);
    var mauT = 'rgba(235, 252, 255, 1)';
    for (var i = 0; i < s.vox.length; i++) {
      var v = s.vox[i];
      var x0;
      var y0;
      if (v.loai === 0) {
        x0 = v.x;
        y0 = v.y;
      } else {
        // điểm trên vật khung dây: theo vật (đang xoay)
        var m = v.loai === 1 ? s.tim : s.nhan;
        var p = vt[v.loai - 1];
        x0 = p.x + v.x * p.S;
        y0 = p.y + v.y * p.S;
        void m;
      }
      var qa = qQua(s, T, x0, y0);
      var tuoi = q - qa;
      if (tuoi <= 0 || tuoi > VOX_SONG) continue;
      var k = tuoi / VOX_SONG;
      var x = x0 + T.dir * u * tuoi * v.day + Math.sin(tuoi * 3 + v.pha) * u * 0.6;
      var y = y0 - u * (v.len * tuoi + 9 * tuoi * tuoi);
      var al = manh * Math.pow(1 - k, 1.6) * clamp(tuoi / 0.06) * v.a;
      if (al < 0.02) continue;
      g.globalAlpha = Math.min(1, al);
      if (v.sang) {
        var rr = Rh * (1.2 - k * 0.6);
        g.drawImage(s.hatSprite[Gcu % 3], x - rr, y - rr, rr * 2, rr * 2);
      } else {
        g.fillStyle = v.m === 0 ? mau0 : v.m === 1 ? mau1 : mauT;
        var c = v.co * (1 - k * 0.5);
        g.fillRect(x - c, y - c, c * 2, c * 2);
      }
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }

  /* ── Glitch: tách kênh RGB + dải ngang trượt ────────────────────────────────────────────────────── */
  function veGlitch(ctx, s, q, gi) {
    var env = Math.exp(-Math.pow((q - 0.66) / 0.1, 2)) * Math.min(1, s.burst);
    if (env < 0.02) return;
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var r = s.tam.getContext('2d');
    var gb = s.tam2.getContext('2d');
    r.globalCompositeOperation = 'copy';
    r.drawImage(ctx.canvas, 0, 0);
    r.globalCompositeOperation = 'multiply';
    r.fillStyle = '#ff0000';
    r.fillRect(0, 0, w, h);
    gb.globalCompositeOperation = 'copy';
    gb.drawImage(ctx.canvas, 0, 0);
    gb.globalCompositeOperation = 'multiply';
    gb.fillStyle = '#00ffff';
    gb.fillRect(0, 0, w, h);
    var dx = u * 0.9 * env * (0.8 + 0.2 * Math.sin(q * 30));
    // r = R(x - dx) + GB(x + dx)
    r.globalCompositeOperation = 'lighter';
    r.drawImage(s.tam2, -2 * dx, 0);
    r.globalCompositeOperation = 'source-over';
    // trộn lên khung chính theo từng dải ngang, mỗi dải trượt lệch một chút
    ctx.save();
    ctx.globalAlpha = Math.min(1, env * 1.1);
    var y = 0;
    for (var b = 0; y < h; b++) {
      var cao = h * (0.06 + 0.16 * E.hash2(gi * 17 + b, 31));
      var lech = (E.hash2(gi * 17 + b, 32) - 0.5) * u * 2.4 * env * (E.hash2(gi * 17 + b, 33) < 0.35 ? 1 : 0.15);
      ctx.drawImage(s.tam, 0, y, w, cao, dx + lech, y, w, cao);
      y += cao;
    }
    ctx.restore();
  }

  E.define('hologram', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var W = Math.round(w);
      var H = Math.round(h);
      var i;
      var day = 0.55 + s.density * 0.75;

      s.hz = Math.round(h * (s.portrait ? 0.8 : 0.805));
      s.rx = s.portrait ? w * 0.56 : w * 0.37;
      s.ry = s.portrait ? h * 0.34 : h * 0.47;
      s.vx = s.portrait ? 0.42 : 0.3;   // nửa bề ngang / dọc vùng chữ (theo tỉ lệ khung)
      s.vy = s.portrait ? 0.22 : 0.28;
      s.nghieng = w * 0.07;
      s.luoiCach = s.portrait ? w * 0.13 : w * 0.075;

      s.nen = MAU.map(function (bo) { return buildNen(W, H, s.hz, bo, mulberryClone(s)); });
      s.scan = buildScan(W, H, u);
      s.lop = E.makeCanvas(W, H);
      s.lopNen = E.makeCanvas(W, H);
      s.tam = E.makeCanvas(W, H);
      s.tam2 = E.makeCanvas(W, H);

      s.nut = MAU.map(function (bo) {
        return E.glow(Math.max(5, u * 0.9), [[0, 'rgba(255, 255, 255, 1)'], [0.18, rgb(tron(bo[0], 0.4), 0.85)],
          [0.45, rgb(bo[0], 0.25)], [1, rgb(bo[0], 0)]]);
      });
      s.nutTrang = E.glow(Math.max(5, u * 0.9), [[0, 'rgba(255, 255, 255, 1)'], [0.2, 'rgba(220, 250, 255, .8)'],
        [0.5, 'rgba(160, 230, 255, .2)'], [1, 'rgba(160, 230, 255, 0)']]);
      s.hatSprite = MAU.map(function (bo) {
        return E.glow(Math.max(4, u * 0.6), [[0, 'rgba(255, 255, 255, .95)'], [0.25, rgb(bo[0], 0.6)], [1, rgb(bo[0], 0)]]);
      });

      // hai vật khung dây: [vị trí A (tim ở cảnh chẵn), vị trí B]
      if (s.portrait) {
        s.vat = [{ x: w * 0.73, y: h * 0.135, S: w * 0.19 }, { x: w * 0.27, y: h * 0.875, S: w * 0.17 }];
        s.cum = [{ x: u * 3, y: h * 0.3 }, { x: w - u * 3, y: h * 0.72 }];
      } else {
        s.vat = [{ x: w * 0.885, y: h * 0.27, S: w * 0.075 }, { x: w * 0.115, y: h * 0.7, S: w * 0.078 }];
        s.cum = [{ x: u * 3, y: u * 3 }, { x: w - u * 3, y: h - u * 3 }];
      }
      if (!s.tim) {
        s.tim = xepCanh(meshTim());
        s.nhan = xepCanh(meshNhan());
      }

      // hạt dữ liệu: tránh cột giữa
      var hat = [];
      for (i = 0; i < Math.round(80 * day); i++) {
        var hx = rand();
        if (Math.abs(hx - 0.5) < s.vx * 0.7 && rand() < 0.7) hx = hx < 0.5 ? hx * 0.4 : 1 - (1 - hx) * 0.4;
        hat.push({ x: hx * w, sp: 0.02 + rand() * 0.04, off: rand(), a: 0.25 + rand() * 0.55, to: rand() < 0.3, m: rand() < 0.35 });
      }
      s.hat = hat;

      // mẫu voxel: điểm trên vòng HUD, trên lưới, trên hai vật, rải nền — KHÔNG lấy trong vùng chữ
      var vox = [];
      var cx = w / 2;
      var cy = h / 2;
      function them(x, y, loai) {
        if (loai === 0) {
          var gx = Math.abs(x / w - 0.5);
          var gy = Math.abs(y / h - 0.5);
          if (gx < s.vx && gy < s.vy) return;
          if (x < -u || x > w + u || y < -u || y > h + u) return;
        }
        vox.push({ x: x, y: y, loai: loai, pha: rand() * TAU, day: (rand() - 0.3) * 3, len: 3 + rand() * 9,
          co: Math.max(1, u * (0.12 + Math.pow(rand(), 2) * 0.32)), a: 0.5 + rand() * 0.5,
          m: rand() < 0.55 ? 0 : rand() < 0.6 ? 1 : 2, sang: rand() < 0.12 });
      }
      var soVong = Math.round(520 * day);
      for (i = 0; i < soVong; i++) {
        var V = VONG[Math.floor(rand() * VONG.length)];
        var an = rand() * TAU;
        var f = V.f * (1 + (rand() - 0.5) * 0.02);
        them(cx + Math.cos(an) * s.rx * f, cy + Math.sin(an) * s.ry * f, 0);
      }
      for (i = 0; i < Math.round(160 * day); i++) {
        var zz = 1 + Math.pow(rand(), 1.6) * 10;
        var yy = s.hz + (h - s.hz) / zz;
        them(cx + (rand() - 0.5) * w * 1.1, yy, 0);
      }
      for (i = 0; i < Math.round(220 * day); i++) them(rand() * w, rand() * h, 0);
      for (i = 0; i < Math.round(140 * day); i++) {
        var lo = rand() < 0.5 ? 1 : 2;
        var m = lo === 1 ? s.tim : s.nhan;
        var p = m.v[Math.floor(rand() * m.v.length)];
        vox.push({ x: p[0] * 1.05, y: p[1] * 1.05, loai: lo, pha: rand() * TAU, day: (rand() - 0.3) * 3, len: 3 + rand() * 9,
          co: Math.max(1, u * (0.14 + Math.pow(rand(), 2) * 0.3)), a: 0.6 + rand() * 0.4, m: rand() < 0.6 ? 0 : 2, sang: rand() < 0.2 });
      }
      s.vox = vox;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var k;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var manh = Math.min(1, s.burst);
      s.tt = t;

      /* cảnh k: k = 0 trước mốc đầu; k ≥ 1 sinh ở drops[k−1]; bị xoá bởi drops[k]. Tìm cảnh đầu tiên chưa bị xoá hết. */
      var n = drops.length;
      var k0 = n;
      for (k = 0; k < n; k++) {
        if (t - drops[k] < Q_XONG) {
          k0 = k;
          break;
        }
      }
      function tia(idx) { // tia quét của drops[idx]
        return tiaQuet(s, t - drops[idx], goc + idx + 1);
      }

      /* ── 1. Nền màu: cảnh k0 phủ kín, các cảnh sau lộ dần phía sau tia quét của chúng ── */
      ctx.drawImage(s.nen[(goc + k0) % 3], 0, 0);
      for (k = k0 + 1; k <= n; k++) {
        var qn = t - drops[k - 1];
        if (qn <= 0) continue;
        if (qn >= Q_XONG) {
          ctx.drawImage(s.nen[(goc + k) % 3], 0, 0);
          continue;
        }
        var gn = s.lopNen.getContext('2d');
        gn.globalCompositeOperation = 'copy';
        gn.drawImage(s.nen[(goc + k) % 3], 0, 0);
        gn.globalCompositeOperation = 'source-over';
        catTheoTia(gn, s, tia(k - 1), false);
        ctx.drawImage(s.lopNen, 0, 0);
      }

      /* ── 2. Nội dung từng cảnh còn thấy ── */
      for (k = k0; k <= n; k++) {
        var G = goc + k;
        var qb = k >= 1 ? t - drops[k - 1] : null;
        if (qb !== null && qb <= 0) continue;
        var Tdung = k >= 1 ? tia(k - 1) : null;
        if (qb !== null && qb > 2.2) qb = null; // đã dựng xong hẳn
        var biXoa = k < n && t - drops[k] > 0;
        var dangDung = qb !== null && qb < Q_XONG;
        if (!biXoa && !dangDung) {
          veNoiDung(ctx, s, t, G, qb, Tdung);
          continue;
        }
        var gl = s.lop.getContext('2d');
        gl.globalCompositeOperation = 'source-over';
        gl.clearRect(0, 0, w, h);
        veNoiDung(gl, s, t, G, qb, Tdung);
        if (biXoa) catTheoTia(gl, s, tia(k), true);
        if (dangDung) catTheoTia(gl, s, Tdung, false);
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(s.lop, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
      }

      /* ── 3. Hiệu ứng của từng mốc còn chạy: voxel cảnh cũ, vòng khổng lồ, tia quét ── */
      var glitchMoc = -1;
      for (i = 0; i < n; i++) {
        var q = t - drops[i];
        if (q <= 0 || q > HET) continue;
        var T = tia(i);
        var boMoi = MAU[(goc + i + 1) % 3];
        veVoxel(ctx, s, t, q, T, goc + i, manh);
        veVongLon(ctx, s, q, boMoi, manh);
        veTia(ctx, s, q, T, boMoi, manh);
        // loé rất nhẹ cả màn khi vòng khổng lồ bung hết (σ 0,15 s)
        var loe = Math.exp(-Math.pow((q - 0.6) / 0.15, 2)) * manh;
        if (loe > 0.01) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = rgb(boMoi[0], 0.05 * loe);
          ctx.fillRect(0, 0, w, h);
          ctx.globalCompositeOperation = 'source-over';
        }
        if (q > 0.3 && q < 1.05) glitchMoc = i;
      }

      /* ── 4. Scanline + dải quét sáng trôi chậm ── */
      ctx.drawImage(s.scan, 0, 0);
      var yd = ((t * 0.06) % 1.3 - 0.15) * h;
      var dg = ctx.createLinearGradient(0, yd - h * 0.07, 0, yd + h * 0.07);
      dg.addColorStop(0, 'rgba(120, 220, 255, 0)');
      dg.addColorStop(0.5, 'rgba(120, 220, 255, .035)');
      dg.addColorStop(1, 'rgba(120, 220, 255, 0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = dg;
      ctx.fillRect(0, yd - h * 0.07, w, h * 0.14);
      ctx.globalCompositeOperation = 'source-over';

      /* ── 5. Glitch tách kênh (chỉ quanh 0,66 s sau mốc) ── */
      if (glitchMoc >= 0) veGlitch(ctx, s, t - drops[glitchMoc], goc + glitchMoc);

      /* ── 6. Nệm tối nhẹ sau chữ + tối bốn góc ── */
      var cx = w / 2;
      var cy = h / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s.portrait ? 1 : 1.6, s.portrait ? 1.3 : 1);
      var R0 = Math.min(w, h) * 0.45;
      var nem = ctx.createRadialGradient(0, 0, 0, 0, 0, R0);
      nem.addColorStop(0, 'rgba(2, 6, 14, .3)');
      nem.addColorStop(0.6, 'rgba(2, 6, 14, .12)');
      nem.addColorStop(1, 'rgba(2, 6, 14, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(-R0, -R0, R0 * 2, R0 * 2);
      ctx.restore();
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.42, cx, cy, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(1, 3, 8, 0)');
      vig.addColorStop(1, 'rgba(1, 3, 8, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      void u;
    }
  });

  /** Bộ số ngẫu nhiên riêng cho từng nền (cùng hạt giống → ba nền có cùng bụi sao). */
  function mulberryClone() {
    return E.mulberry32(91);
  }
})();
