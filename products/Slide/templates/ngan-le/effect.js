/*
 * Mẫu cưới "Nghìn Lẻ Một Đêm" (ngan-le) — đợt 4 (20 mẫu) 2026-10-28.
 *
 * Tông: XANH LAM NGỌC đêm sâu (teal–sapphire) + ĐỒNG THAU / VÀNG KIM, điểm HỒNG NGỌC; chữ kem vàng, phông Babylonica.
 *
 * Nền (dựng sẵn một lần trong layout, 3 bản theo 3 sắc đêm: lam ngọc → tím hoàng hôn → đỏ hồng ngọc):
 *   - trời đêm sa mạc: gradient sâu, quầng chân trời, sao li ti, TRĂNG LƯỠI LIỀM ở đỉnh vòm;
 *   - đụn cát + bóng THÀNH CỔ (mái vòm củ hành, tháp minaret, vài ô cửa le lói) nằm sát chân trời;
 *   - TƯỜNG + VÒM CUNG Ba Tư/Ma-rốc bao quanh khối chữ: vòm nhọn bốn tâm, mép trong NHIỀU MÚI (polylobed), dải viền
 *     chạy dọc vòm đính chuỗi SAO 8 CÁNH, khung chữ nhật (alfiz) ôm vòm, tường phủ lưới sao 8 cánh kiểu girih mờ;
 *   - dải GẠCH ZELLIGE mờ ở chân (sao 8 cánh lam ngọc / vàng / hồng ngọc), mờ dần lên trên.
 * Mỗi khung: ĐÈN LỒNG ĐỒNG THAU chạm lỗ treo xích đung đưa, quầng ấm phập phồng; mỗi đèn CHIẾU ra hàng trăm đốm sáng
 * HÌNH SAO lên tường theo vòng, cả chùm xoay chậm (và lắc theo đèn); RÈM VOAN vàng hai bên bay nhẹ (cắt dải ngang, mỗi
 * dải lệch theo sóng); vài ngôi sao lớn lấp lánh trong lòng vòm.
 *
 * CHUYỂN CẢNH = "KHÓI THẦN" — khoảnh khắc tráng lệ: từ miệng cây đèn thần dưới đáy khung loé lên một chấm vàng, làn khói
 * thần vàng ánh kim phụt lên tới giữa màn rồi CUỘN RA thành dải XOẮN ỐC khổng lồ (~2,2 vòng) xoáy quanh tâm, nở to dần
 * cho tới khi phủ kín màn; trong khói lấp lánh kim tuyến, mép khói sáng. Khói tan từ GIỮA ra ngoài thành MƯA BỤI VÀNG rơi
 * lả tả, hé lộ cảnh với SẮC ĐÊM MỚI; đốm sao đèn lồng bừng sáng lại. Chiều xoáy đổi theo cảnh.
 *   Mốc (nhịp GỐC 1.4 s, effect-2d dời mốc theo CHAM = 1.5): đầu khói đi từ đèn (0.05) tới đuôi xoắn (0.55) ·
 *   khói kín tâm ~0.3 → 0.6, kín mép ~0.55 → 0.95 · đổi sắc dưới khói DOI0 0.42 → DOI1 0.78 · khói ở vùng chữ tan
 *   xong ~0.95, ngoài rìa ~1.25 · bụi vàng rơi tới ~2.8 · đốm sao bừng ở 1.25 (σ 0.3) · mốc hết hẳn sau TONG 2.9.
 * Cách làm khói: đường xoắn tính THẲNG từ (s, q) — s là vị trí dọc dải (0 = miệng đèn, 1 = đầu xoắn ngoài cùng),
 * q = giây sau mốc. Mỗi điểm s rải 1 "cụm khói" = sprite mây mềm dựng sẵn (nhiễu fbm, 4 biến thể, xoay), thêm một
 * quầng sáng 'lighter' lệch ra phía ngoài dải làm mép sáng. Không ctx.filter, không gradient mới cho từng cụm.
 * ⚠️ Khói tan theo VỊ TRÍ TRÊN MÀN (khoảng cách elip tới khối chữ), không theo s: cánh xoắn ngoài vẫn lướt qua vùng
 *    chữ, tan theo s thì giữa màn còn khói lúc chữ mới hiện.
 * ⚠️ Lớp CSS .stage::before (elip tối giữa màn) nằm ĐÈ canvas → khói vàng qua giữa màn sẽ sẫm lại thành vàng đồng.
 *    Chấp nhận được (khói không phải mảng sáng phẳng), chỉ chớp qua ~0.6 s.
 * ⚠️ Mốc mới tới khi khói mốc trước chưa tan: mỗi mốc tự vẽ khói/bụi của nó; nền lấy sắc trước mốc đang chạy sớm nhất
 *    rồi hoà CHỒNG sắc của từng mốc (alpha theo q) — không nhảy hình. Sắc của mốc i = (dropsGone + i + 1) % 3.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var PI = Math.PI;
  var DROP = 1.4;
  var CHAM = 1.5;         // chuyển cảnh chậm lại 1.5 lần (effect-2d dời mốc) — hằng số dưới đây theo nhịp gốc
  var TONG = 2.9;         // một mốc sống chừng ấy giây (mọi thứ của nó về 0 trước đó)
  var DAU0 = 0.05;        // đầu khói rời miệng đèn
  var DAU1 = 0.55;        // đầu khói tới cuối dải xoắn
  var DOI0 = 0.42;        // bắt đầu hoà sắc đêm mới (dưới khói)
  var DOI1 = 0.78;        // sắc mới phủ hẳn
  var TAN0 = 0.6;         // khói ở tâm bắt đầu tan
  var TAN_E = 0.13;       // mỗi đơn vị khoảng cách elip tới khối chữ thì tan muộn thêm chừng ấy
  var TAN_D = 0.22;       // thời gian tan của một cụm
  var BUNG = 1.25;        // đốm sao đèn lồng bừng sáng lại
  var S0 = 0.12;          // phần "thân" khói từ miệng đèn lên tâm (theo s)
  var VONG = 2.2;         // số vòng xoắn
  var SO_CUM = 84;        // số cụm khói dọc dải
  var SO_KIM = 230;       // kim tuyến trong khói
  var SO_BUI = 420;       // hạt mưa bụi vàng

  /* Ba sắc đêm (thứ tự [hồng ngọc, lam ngọc, tím] vì mốc mở màn ~2 s đã lấy sắc số 1 → khách thấy LAM NGỌC trước): trời [đỉnh, giữa, thấp, chân trời], quầng chân trời, tường [tối, sáng], thành cổ, cát */
  var SAC = [
    { troi: ['#0e030a', '#2c0a1c', '#561430', '#a83c44'], quang: '255, 140, 96', tuong: ['#12040a', '#2e0c18'],
      pho: '#10040a', cat: ['#3a1220', '#18060c'] },
    { troi: ['#020a12', '#06202e', '#0c3f4e', '#1f6d72'], quang: '90, 200, 190', tuong: ['#03141a', '#0a2f36'],
      pho: '#03121a', cat: ['#0a2a32', '#06161e'] },
    { troi: ['#07061a', '#1a1238', '#3f2458', '#8c4f78'], quang: '255, 150, 150', tuong: ['#0b0818', '#1f1736'],
      pho: '#0a0716', cat: ['#2a1a3a', '#120c20'] }
  ];
  var VANG = '232, 186, 104';

  /* ── Nhiễu ─────────────────────────────────────────────────────────────── */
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
    for (var o = 0; o < 4; o++) {
      v += vnoise(x, y, seed + o * 7) * amp;
      tong += amp;
      x *= 2.03;
      y *= 2.03;
      amp *= 0.5;
    }
    return v / tong;
  }

  /* ── Hình học ──────────────────────────────────────────────────────────── */
  /** Sao 8 cánh (R ngoài, r trong), góc xoay a. */
  function sao8(g, x, y, R, r, a) {
    g.beginPath();
    for (var i = 0; i < 16; i++) {
      var ang = (a || 0) + i * PI / 8;
      var rr = i % 2 ? r : R;
      if (i) g.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
      else g.moveTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr);
    }
    g.closePath();
  }

  /** Đường cong vòm Ba Tư (bốn tâm, đỉnh nhọn) từ chân trái qua đỉnh tới chân phải: mảng điểm [x, y]. */
  function duongVom(V, mo, n) {
    var pts = [];
    for (var i = 0; i <= n; i++) {
      var x = V.cx - mo.nr + (2 * mo.nr) * i / n;
      var uu = 1 - Math.abs(x - V.cx) / mo.nr;
      var f = 0.55 * Math.sqrt(1 - (1 - uu) * (1 - uu)) + 0.45 * uu;
      pts.push([x, mo.ys - (mo.ys - mo.ya) * f]);
    }
    return pts;
  }

  /** Vẽ path vòm (từ đáy trái lên, qua đỉnh, xuống đáy phải). mui > 0 → mép trong nhiều múi. */
  function pathVom(g, V, mo, day, mui) {
    var pts = duongVom(V, mo, 240);
    g.moveTo(V.cx - mo.nr, day);
    g.lineTo(pts[0][0], pts[0][1]);
    if (!mui) {
      for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    } else {
      // chia theo chiều dài cung thành `mui` múi; mỗi múi là cung lồi ra phía tường (đỉnh múi nhọn chĩa vào lòng vòm)
      var len = [0];
      for (var k = 1; k < pts.length; k++) {
        len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      }
      var L = len[len.length - 1];
      var j = 0;
      var cusp = [pts[0]];
      for (var m = 1; m < mui; m++) {
        var muc = L * m / mui;
        while (len[j + 1] < muc) j++;
        var f = (muc - len[j]) / (len[j + 1] - len[j]);
        cusp.push([E.lerp(pts[j][0], pts[j + 1][0], f), E.lerp(pts[j][1], pts[j + 1][1], f)]);
      }
      cusp.push(pts[pts.length - 1]);
      for (var c = 0; c < cusp.length - 1; c++) {
        var A = cusp[c];
        var B = cusp[c + 1];
        var dx = B[0] - A[0];
        var dy = B[1] - A[1];
        var dl = Math.hypot(dx, dy);
        var nx = dy / dl;
        var ny = -dx / dl;
        var hh = dl * 0.36 * 4 / 3;
        g.bezierCurveTo(A[0] + nx * hh + dx * 0.05, A[1] + ny * hh + dy * 0.05,
          B[0] + nx * hh - dx * 0.05, B[1] + ny * hh - dy * 0.05, B[0], B[1]);
      }
    }
    g.lineTo(V.cx + mo.nr, day);
  }

  /* ── Dựng lớp tĩnh ─────────────────────────────────────────────────────── */
  function hex(c) {
    return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  }

  function veTrang(g, x, y, R) {
    // trăng lưỡi liềm: quầng + đĩa trừ đĩa lệch (vẽ trên canvas phụ để destination-out không khoét trời)
    var q = g.createRadialGradient(x, y, R * 0.6, x, y, R * 5);
    q.addColorStop(0, 'rgba(255, 236, 190, .26)');
    q.addColorStop(0.35, 'rgba(255, 220, 160, .08)');
    q.addColorStop(1, 'rgba(255, 220, 160, 0)');
    g.fillStyle = q;
    g.fillRect(x - R * 5, y - R * 5, R * 10, R * 10);
    var c = E.makeCanvas(R * 2.4, R * 2.4);
    var m = c.getContext('2d');
    var o = R * 1.2;
    var dg = m.createLinearGradient(o - R, o - R, o + R, o + R);
    dg.addColorStop(0, '#fff6dc');
    dg.addColorStop(1, '#f2cf8a');
    m.fillStyle = dg;
    m.beginPath();
    m.arc(o, o, R, 0, TAU);
    m.fill();
    m.globalCompositeOperation = 'destination-out';
    m.beginPath();
    m.arc(o + R * 0.42, o - R * 0.22, R * 0.86, 0, TAU);
    m.fill();
    g.drawImage(c, x - o, y - o);
  }

  function veThanhCo(g, V, sac, rand) {
    var W = V.w;
    var HZ = V.HZ;
    var u = V.u;
    // đụn cát hai lớp
    [[0.5, sac.cat[0], 0.025], [1.3, sac.cat[1], 0.045]].forEach(function (l, li) {
      g.fillStyle = l[1];
      g.beginPath();
      g.moveTo(0, V.h);
      for (var x = 0; x <= W + 4; x += 4) {
        var y = HZ - V.h * l[2] * (0.4 + 0.9 * fbm(x / W * 3 + li * 5, l[0], 41)) + V.h * 0.012 * li;
        g.lineTo(x, y);
      }
      g.lineTo(W, V.h);
      g.fill();
    });
    // bóng thành cổ: mái vòm củ hành + minaret, dày ở hai bên, thưa ở giữa
    g.fillStyle = sac.pho;
    var cuaSo = [];
    var x0 = 0;
    var nen = HZ + V.h * 0.012;
    while (x0 < W) {
      var giua = 1 - Math.min(1, Math.abs(x0 - V.cx) / (W * 0.45));
      var rw = u * (3 + rand() * 5) * (1 - giua * 0.4);
      var hgt = u * (2 + rand() * 4.5) * (1 - giua * 0.55);
      var loai = rand();
      if (loai < 0.18 && giua < 0.8) {
        // minaret
        var mw = u * (0.7 + rand() * 0.5);
        var mh = hgt * 2.6;
        g.fillRect(x0, nen - mh, mw, mh);
        g.fillRect(x0 - mw * 0.35, nen - mh * 0.72, mw * 1.7, u * 0.35);
        g.beginPath();
        g.moveTo(x0 - mw * 0.1, nen - mh);
        g.quadraticCurveTo(x0 + mw * 0.5, nen - mh - mw * 2.2, x0 + mw * 1.1, nen - mh);
        g.fill();
        x0 += mw + u * (0.5 + rand() * 2);
      } else {
        // khối nhà + mái vòm củ hành
        g.fillRect(x0, nen - hgt, rw, hgt);
        if (rand() < 0.75) {
          var dr = rw * (0.32 + rand() * 0.12);
          var dx = x0 + rw / 2;
          var dy = nen - hgt;
          g.beginPath();
          g.moveTo(dx - dr, dy);
          g.bezierCurveTo(dx - dr * 1.25, dy - dr * 1.1, dx - dr * 0.2, dy - dr * 1.3, dx, dy - dr * 2.1);
          g.bezierCurveTo(dx + dr * 0.2, dy - dr * 1.3, dx + dr * 1.25, dy - dr * 1.1, dx + dr, dy);
          g.fill();
        }
        if (rand() < 0.6) cuaSo.push([x0 + rw * (0.2 + rand() * 0.6), nen - hgt * (0.3 + rand() * 0.4)]);
        x0 += rw + u * rand() * 1.4;
      }
    }
    g.fillRect(0, nen - 1, W, V.h - nen + 1);
    // ô cửa le lói
    for (var i = 0; i < cuaSo.length; i++) {
      g.fillStyle = 'rgba(255, 196, 110, ' + (0.35 + rand() * 0.45).toFixed(2) + ')';
      g.fillRect(cuaSo[i][0], cuaSo[i][1], Math.max(1, u * 0.28), Math.max(1.5, u * 0.42));
    }
  }

  function veTuong(V, sac) {
    var W = V.w;
    var H = V.h;
    var u = V.u;
    var mo = V.mo;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var tg = g.createLinearGradient(0, 0, 0, H);
    tg.addColorStop(0, sac.tuong[0]);
    tg.addColorStop(0.45, sac.tuong[1]);
    tg.addColorStop(1, sac.tuong[0]);
    g.fillStyle = tg;
    g.fillRect(0, 0, W, H);

    var b = V.band;
    var ngoai = { nr: mo.nr + b, ys: mo.ys, ya: mo.ya - b * 1.25 };
    var ngoai2 = { nr: mo.nr + b * 1.35, ys: mo.ys, ya: mo.ya - b * 1.7 };
    var alfiz = { x0: V.cx - mo.nr - b * 2.1, x1: V.cx + mo.nr + b * 2.1, y0: Math.max(b * 0.4, mo.ya - b * 2.6) };

    // lưới sao 8 cánh kiểu girih trên tường (ngoài viền vòm)
    g.save();
    g.beginPath();
    g.rect(0, 0, W, H);
    pathVom(g, V, ngoai2, H, 0);
    g.closePath();
    g.clip('evenodd');
    var S = u * 5.2;
    g.strokeStyle = 'rgba(' + VANG + ', .2)';
    g.lineWidth = Math.max(1, u * 0.09);
    for (var yy = -S; yy < H + S; yy += S) {
      for (var xx = V.cx - Math.ceil(V.cx / S + 1) * S; xx < W + S; xx += S) {
        sao8(g, xx, yy, S * 0.42, S * 0.3, PI / 8);
        g.stroke();
        sao8(g, xx + S * 0.5, yy + S * 0.5, S * 0.12, S * 0.07, PI / 8);
        g.stroke();
      }
    }
    // đọng tối về phía vòm cho tường có chiều sâu
    var sg = g.createRadialGradient(V.cx, mo.ys, mo.nr * 0.9, V.cx, mo.ys, Math.max(W, H) * 0.75);
    sg.addColorStop(0, 'rgba(0, 0, 0, .35)');
    sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = sg;
    g.fillRect(0, 0, W, H);
    g.restore();

    // khung chữ nhật alfiz
    g.strokeStyle = 'rgba(' + VANG + ', .55)';
    g.lineWidth = Math.max(1, u * 0.14);
    g.beginPath();
    g.moveTo(alfiz.x0, H);
    g.lineTo(alfiz.x0, alfiz.y0);
    g.lineTo(alfiz.x1, alfiz.y0);
    g.lineTo(alfiz.x1, H);
    g.stroke();
    g.lineWidth = Math.max(1, u * 0.07);
    g.strokeStyle = 'rgba(' + VANG + ', .3)';
    g.beginPath();
    g.moveTo(alfiz.x0 + b * 0.35, H);
    g.lineTo(alfiz.x0 + b * 0.35, alfiz.y0 + b * 0.35);
    g.lineTo(alfiz.x1 - b * 0.35, alfiz.y0 + b * 0.35);
    g.lineTo(alfiz.x1 - b * 0.35, H);
    g.stroke();

    // dải viền vòm: nền sơn sẫm hơn + chỉ vàng hai mép + chuỗi sao 8 cánh
    g.save();
    g.beginPath();
    pathVom(g, V, ngoai2, H, 0);
    g.closePath();
    g.fillStyle = 'rgba(0, 0, 0, .3)';
    g.fill();
    g.restore();
    g.strokeStyle = 'rgba(' + VANG + ', .75)';
    g.lineWidth = Math.max(1, u * 0.16);
    g.beginPath();
    pathVom(g, V, ngoai2, H, 0);
    g.stroke();
    g.lineWidth = Math.max(1, u * 0.1);
    g.strokeStyle = 'rgba(' + VANG + ', .55)';
    g.beginPath();
    pathVom(g, V, ngoai, H, 0);
    g.stroke();
    // chuỗi sao giữa dải
    var giua = { nr: mo.nr + b * 0.6, ys: mo.ys, ya: mo.ya - b * 0.82 };
    var pts = duongVom(V, giua, 400);
    var buoc = b * 1.15;
    var dem = 0;
    var tich = 0;
    var dsSao = [];
    for (var i = 1; i < pts.length; i++) {
      tich += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (tich >= buoc) {
        tich = 0;
        dsSao.push(pts[i]);
      }
    }
    for (var yv = giua.ys + buoc; yv < H; yv += buoc) {
      dsSao.push([V.cx - giua.nr, yv]);
      dsSao.push([V.cx + giua.nr, yv]);
    }
    for (i = 0; i < dsSao.length; i++) {
      dem++;
      sao8(g, dsSao[i][0], dsSao[i][1], b * 0.36, b * 0.24, PI / 8);
      g.fillStyle = dem % 3 === 0 ? 'rgba(200, 50, 80, .75)' : 'rgba(30, 150, 150, .6)';
      g.fill();
      g.lineWidth = Math.max(1, u * 0.07);
      g.strokeStyle = 'rgba(' + VANG + ', .8)';
      g.stroke();
    }
    // đầu cột ở chân vòm
    g.fillStyle = 'rgba(' + VANG + ', .6)';
    g.fillRect(V.cx - mo.nr - b * 1.45, mo.ys - u * 0.35, b * 1.6, u * 0.7);
    g.fillRect(V.cx + mo.nr - b * 0.15, mo.ys - u * 0.35, b * 1.6, u * 0.7);

    // khoét lòng vòm nhiều múi
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    pathVom(g, V, mo, H + 2, V.mui);
    g.closePath();
    g.fill();
    g.globalCompositeOperation = 'source-over';
    // chỉ vàng mép trong + bóng hắt vào lòng vòm
    g.save();
    g.beginPath();
    pathVom(g, V, mo, H + 2, V.mui);
    g.lineWidth = Math.max(1.2, u * 0.2);
    g.strokeStyle = 'rgba(244, 204, 128, .85)';
    g.shadowColor = 'rgba(255, 190, 100, .6)';
    g.shadowBlur = u * 0.8;
    g.stroke();
    g.restore();
    return c;
  }

  function veZellige(V) {
    var W = V.w;
    var BH = V.dado;
    var c = E.makeCanvas(W, BH);
    var g = c.getContext('2d');
    g.fillStyle = 'rgba(4, 14, 18, .82)';
    g.fillRect(0, 0, W, BH);
    var T = V.u * 4;
    var mau = ['rgba(26, 150, 150, .55)', 'rgba(220, 170, 80, .5)', 'rgba(180, 40, 70, .5)', 'rgba(20, 90, 130, .55)'];
    for (var j = -1; j * T < BH + T; j++) {
      for (var i = -1; i * T < W + T; i++) {
        var x = i * T + (V.cx % T);
        var y = BH * 0.12 + j * T;
        sao8(g, x, y, T * 0.4, T * 0.26, PI / 8);
        g.fillStyle = mau[((i + j * 2) % 4 + 4) % 4];
        g.fill();
        g.lineWidth = Math.max(1, V.u * 0.06);
        g.strokeStyle = 'rgba(' + VANG + ', .35)';
        g.stroke();
        g.save();
        g.translate(x + T / 2, y + T / 2);
        g.rotate(PI / 4);
        g.fillStyle = 'rgba(' + VANG + ', .3)';
        g.fillRect(-T * 0.1, -T * 0.1, T * 0.2, T * 0.2);
        g.restore();
      }
    }
    // mờ dần lên trên + tối ở dưới
    g.globalCompositeOperation = 'destination-in';
    var fg = g.createLinearGradient(0, 0, 0, BH);
    fg.addColorStop(0, 'rgba(0, 0, 0, 0)');
    fg.addColorStop(0.35, 'rgba(0, 0, 0, .5)');
    fg.addColorStop(1, 'rgba(0, 0, 0, .62)');
    g.fillStyle = fg;
    g.fillRect(0, 0, W, BH);
    g.globalCompositeOperation = 'source-over';
    // chỉ vàng gờ trên
    g.fillStyle = 'rgba(' + VANG + ', .45)';
    g.fillRect(0, BH * 0.06, W, Math.max(1, V.u * 0.12));
    return c;
  }

  function dungCanh(V, sac, rand) {
    var W = V.w;
    var H = V.h;
    var HZ = V.HZ;
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var troi = g.createLinearGradient(0, 0, 0, HZ);
    troi.addColorStop(0, sac.troi[0]);
    troi.addColorStop(0.4, sac.troi[1]);
    troi.addColorStop(0.8, sac.troi[2]);
    troi.addColorStop(1, sac.troi[3]);
    g.fillStyle = troi;
    g.fillRect(0, 0, W, H);
    // quầng chân trời
    g.save();
    g.translate(V.cx, HZ);
    g.scale(1, 0.35);
    var qu = g.createRadialGradient(0, 0, 0, 0, 0, W * 0.55);
    qu.addColorStop(0, 'rgba(' + sac.quang + ', .55)');
    qu.addColorStop(0.4, 'rgba(' + sac.quang + ', .16)');
    qu.addColorStop(1, 'rgba(' + sac.quang + ', 0)');
    g.fillStyle = qu;
    g.fillRect(-W, -W, W * 2, W * 2);
    g.restore();
    // sao li ti
    for (var i = 0; i < V.soSao; i++) {
      var y = Math.pow(rand(), 1.4) * HZ * 0.95;
      var a = Math.min(1, (0.08 + Math.pow(rand(), 4) * 1.1) * (1 - y / HZ * 0.6));
      g.fillStyle = rand() < 0.25 ? 'rgba(255, 228, 190, ' + a.toFixed(3) + ')' : 'rgba(236, 250, 255, ' + a.toFixed(3) + ')';
      var sz = rand() < 0.06 ? 2 : 1;
      g.fillRect(Math.floor(rand() * W), Math.floor(y), sz, sz);
    }
    veTrang(g, V.trang[0], V.trang[1], V.trang[2]);
    veThanhCo(g, V, sac, rand);
    g.drawImage(veTuong(V, sac), 0, 0);
    g.drawImage(V.zellige, 0, H - V.dado);
    return c;
  }

  /* ── Sprite ────────────────────────────────────────────────────────────── */
  function dungDen(Ls, xich) {
    var cw = Math.ceil(Ls * 0.9);
    var top = xich;
    var ch = Math.ceil(top + Ls * 1.32);
    var c = E.makeCanvas(cw, ch);
    var g = c.getContext('2d');
    var x0 = cw / 2;
    var dong = function (y0, y1) {
      var lg = g.createLinearGradient(x0 - Ls * 0.3, 0, x0 + Ls * 0.3, 0);
      lg.addColorStop(0, '#5a3a14');
      lg.addColorStop(0.35, '#e8c27a');
      lg.addColorStop(0.55, '#b88634');
      lg.addColorStop(1, '#3e260c');
      return lg;
    };
    // xích
    g.strokeStyle = '#a77c34';
    g.lineWidth = Math.max(1, Ls * 0.025);
    var mat = Ls * 0.07;
    for (var y = 0; y < top - mat * 0.5; y += mat * 0.8) {
      g.beginPath();
      if ((y / (mat * 0.8)) % 2 < 1) g.ellipse(x0, y + mat / 2, mat * 0.22, mat * 0.5, 0, 0, TAU);
      else g.moveTo(x0, y), g.lineTo(x0, y + mat);
      g.stroke();
    }
    // vòng treo
    g.beginPath();
    g.arc(x0, top, Ls * 0.04, 0, TAU);
    g.stroke();
    var yc0 = top + Ls * 0.04;
    // chóp mái vòm
    g.fillStyle = dong();
    g.beginPath();
    g.moveTo(x0, yc0);
    g.bezierCurveTo(x0 + Ls * 0.05, yc0 + Ls * 0.1, x0 + Ls * 0.3, yc0 + Ls * 0.1, x0 + Ls * 0.27, yc0 + Ls * 0.22);
    g.lineTo(x0 - Ls * 0.27, yc0 + Ls * 0.22);
    g.bezierCurveTo(x0 - Ls * 0.3, yc0 + Ls * 0.1, x0 - Ls * 0.05, yc0 + Ls * 0.1, x0, yc0);
    g.fill();
    // thân đèn
    var b0 = yc0 + Ls * 0.22;
    var b1 = b0 + Ls * 0.68;
    function rong(v) {
      return Ls * (0.2 + 0.16 * Math.sin(PI * Math.pow(v, 0.85)) - 0.04 * v);
    }
    function pathThan(gg) {
      gg.beginPath();
      var n = 30;
      for (var k = 0; k <= n; k++) {
        var v = k / n;
        var yy = b0 + (b1 - b0) * v;
        if (k) gg.lineTo(x0 + rong(v), yy);
        else gg.moveTo(x0 + rong(v), yy);
      }
      for (k = n; k >= 0; k--) {
        var v2 = k / n;
        gg.lineTo(x0 - rong(v2), b0 + (b1 - b0) * v2);
      }
      gg.closePath();
    }
    // ánh đèn bên trong
    var ym = (b0 + b1) / 2;
    var ig = g.createRadialGradient(x0, ym, 0, x0, ym, Ls * 0.42);
    ig.addColorStop(0, '#fff8e0');
    ig.addColorStop(0.35, '#ffcf6a');
    ig.addColorStop(0.75, '#e07a26');
    ig.addColorStop(1, '#8a3a12');
    pathThan(g);
    g.fillStyle = ig;
    g.fill();
    // vỏ đồng chạm lỗ
    var vo = E.makeCanvas(cw, ch);
    var gv = vo.getContext('2d');
    pathThan(gv);
    gv.fillStyle = dong();
    gv.fill();
    gv.globalCompositeOperation = 'destination-out';
    var buoc = Ls * 0.075;
    var hang = 0;
    for (var yh = b0 + buoc * 0.8; yh < b1 - buoc * 0.5; yh += buoc) {
      var v3 = (yh - b0) / (b1 - b0);
      var rw = rong(v3);
      var lech = hang % 2 ? buoc * 0.5 : 0;
      for (var xh = -rw + buoc * 0.6 + lech; xh < rw - buoc * 0.4; xh += buoc) {
        var co = Math.cos(xh / rw * PI / 2);   // lỗ ở mép co lại (mặt cong)
        if (hang % 3 === 1) sao8(gv, x0 + xh, yh, buoc * 0.32 * co, buoc * 0.16 * co, PI / 8);
        else {
          gv.beginPath();
          gv.ellipse(x0 + xh, yh, buoc * 0.2 * co, buoc * 0.2, 0, 0, TAU);
        }
        gv.fill();
      }
      hang++;
    }
    gv.globalCompositeOperation = 'source-over';
    // gân đứng
    gv.strokeStyle = 'rgba(255, 220, 150, .55)';
    gv.lineWidth = Math.max(1, Ls * 0.018);
    [-0.7, 0, 0.7].forEach(function (f) {
      gv.beginPath();
      for (var k = 0; k <= 20; k++) {
        var v = k / 20;
        var xx = x0 + rong(v) * Math.sin(f * PI / 2);
        if (k) gv.lineTo(xx, b0 + (b1 - b0) * v);
        else gv.moveTo(xx, b0);
      }
      gv.stroke();
    });
    g.drawImage(vo, 0, 0);
    // vành trên/dưới
    g.fillStyle = dong();
    g.fillRect(x0 - rong(0) * 1.08, b0 - Ls * 0.02, rong(0) * 2.16, Ls * 0.05);
    g.fillRect(x0 - rong(1) * 1.1, b1 - Ls * 0.03, rong(1) * 2.2, Ls * 0.05);
    // đáy + quả nhọn
    g.beginPath();
    g.moveTo(x0 - rong(1), b1 + Ls * 0.02);
    g.quadraticCurveTo(x0, b1 + Ls * 0.2, x0 + rong(1), b1 + Ls * 0.02);
    g.fill();
    g.beginPath();
    g.moveTo(x0, b1 + Ls * 0.38);
    g.bezierCurveTo(x0 + Ls * 0.08, b1 + Ls * 0.26, x0 + Ls * 0.05, b1 + Ls * 0.18, x0, b1 + Ls * 0.15);
    g.bezierCurveTo(x0 - Ls * 0.05, b1 + Ls * 0.18, x0 - Ls * 0.08, b1 + Ls * 0.26, x0, b1 + Ls * 0.38);
    g.fill();
    return { c: c, cw: cw, tam: ym };
  }

  /** Đốm sao chiếu lên tường: sao 8 cánh mềm. */
  function dungDomSao(R) {
    R = Math.max(4, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 214, 140, .5)');
    q.addColorStop(0.5, 'rgba(255, 180, 90, .12)');
    q.addColorStop(1, 'rgba(255, 180, 90, 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    sao8(g, R, R, R * 0.62, R * 0.3, PI / 8);
    g.fillStyle = 'rgba(255, 226, 160, .9)';
    g.fill();
    return c;
  }

  /** Loé chữ thập 4 cánh (sao trời lấp lánh, kim tuyến). */
  function dungLoe(R, mau) {
    R = Math.max(3, Math.round(R));
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, 1)');
    q.addColorStop(0.12, 'rgba(' + mau + ', .6)');
    q.addColorStop(0.4, 'rgba(' + mau + ', .12)');
    q.addColorStop(1, 'rgba(' + mau + ', 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, R * 2, R * 2);
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(255, 246, 225, .9)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.05, R - d[1] * R - d[0] * R * 0.05,
        d[0] * R * 2 + d[1] * R * 0.1, d[1] * R * 2 + d[0] * R * 0.1);
    });
    return c;
  }

  /** Cụm khói vàng mềm: nhiễu fbm, mép lổn nhổn mềm, lõi sáng → rìa hổ phách. */
  function dungKhoi(R, seed) {
    var N = R * 2;
    var c = E.makeCanvas(N, N);
    var g = c.getContext('2d');
    var img = g.createImageData(N, N);
    var d = img.data;
    for (var j = 0; j < N; j++) {
      for (var i = 0; i < N; i++) {
        var dx = (i + 0.5 - R) / R;
        var dy = (j + 0.5 - R) / R;
        var r = Math.sqrt(dx * dx + dy * dy);
        if (r >= 1) continue;
        var n = fbm(dx * 2.2 + 10, dy * 2.2 + 10, seed);
        var bien = 0.55 + 0.45 * n;
        var a = E.smooth((bien - r) / (bien * 0.6));
        if (a <= 0) continue;
        var m = E.smooth(1 - r / bien);
        // độ sáng theo nhiễu riêng: chỗ dày ánh kim chói, chỗ mỏng hổ phách sẫm → khói có khối, không thành vệt be phẳng
        var z = E.clamp01(0.25 + 0.75 * m * (0.35 + 1.3 * fbm(dx * 3.4 + 3, dy * 3.4 + 7, seed + 9)) - 0.15);
        var p = (j * N + i) * 4;
        d[p] = z < 0.5 ? 122 + (222 - 122) * z * 2 : 222 + (255 - 222) * (z - 0.5) * 2;
        d[p + 1] = z < 0.5 ? 62 + (150 - 62) * z * 2 : 150 + (236 - 150) * (z - 0.5) * 2;
        d[p + 2] = z < 0.5 ? 14 + (52 - 14) * z * 2 : 52 + (176 - 52) * (z - 0.5) * 2;
        d[p + 3] = a * (0.45 + 0.55 * n) * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /* ── Khói: vị trí trên dải theo (s, q) ─────────────────────────────────── */
  function diem(V, M, s, q, out) {
    var rot = M.dir * (0.9 * q + 0.3 * q * q);
    var D = V.D;
    var r0 = D * 0.05;
    var th = M.th0 + rot;
    var x;
    var y;
    var rad;
    if (s < S0) {
      var k = s / S0;
      var sx0 = V.cx + Math.cos(th) * r0 * (1 + 0.1 * q);
      var sy0 = V.cy + Math.sin(th) * r0 * (1 + 0.1 * q);
      var Lx = V.cx + M.lech * V.w;
      var Ly = V.h * 1.06;
      var Cx = sx0;
      var Cy = V.h * 0.78;
      var a = 1 - k;
      x = a * a * Lx + 2 * a * k * Cx + k * k * sx0;
      y = a * a * Ly + 2 * a * k * Cy + k * k * sy0;
      rad = D * (0.075 + 0.05 * k);
    } else {
      var v = (s - S0) / (1 - S0);
      var r = D * (0.05 + 0.97 * v) * (1 + 0.1 * q);
      var ang = th + M.dir * v * VONG * TAU;
      x = V.cx + Math.cos(ang) * r;
      y = V.cy + Math.sin(ang) * r;
      rad = D * (0.15 + 0.3 * v);
    }
    out.x = x;
    out.y = y;
    out.rad = rad;
    return out;
  }

  /** Khoảng cách elip tới khối chữ (1 = mép vùng chữ). */
  function elip(V, x, y) {
    var ex = (x - V.cx) / V.zx;
    var ey = (y - V.cy) / V.zy;
    return Math.sqrt(ex * ex + ey * ey);
  }

  function tb(s) {
    return DAU0 + (DAU1 - DAU0) * s;
  }

  E.define('ngan-le', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var day = 0.55 + s.density * 0.75;
      var V = {
        w: Math.round(w), h: Math.round(h), u: u, cx: w / 2, cy: h / 2,
        D: Math.hypot(w, h) / 2,
        zx: w * (s.portrait ? 0.42 : 0.3), zy: h * (s.portrait ? 0.22 : 0.28),
        HZ: Math.round(h * (s.portrait ? 0.86 : 0.845)),
        dado: Math.round(h * (s.portrait ? 0.085 : 0.115)),
        band: Math.max(8, (s.portrait ? w * 0.03 : w * 0.022)),
        mui: s.portrait ? 9 : 11,
        soSao: Math.round((s.portrait ? 1500 : 1900) * day)
      };
      V.mo = s.portrait
        ? { nr: w * 0.43, ys: h * 0.3, ya: h * 0.07 }
        : { nr: w * 0.36, ys: h * 0.45, ya: h * 0.1 };
      V.trang = s.portrait ? [w * 0.5, h * 0.155, w * 0.04] : [w * 0.585, h * 0.17, h * 0.036];
      V.zellige = veZellige(V);
      s.V = V;
      s.canh = SAC.map(function (sac) {
        return dungCanh(V, sac, E.mulberry32(77));
      });

      // đèn lồng: [x, độ dài xích, cỡ thân] — luôn ở trên/ngoài khối chữ
      var dsDen = s.portrait
        ? [[0.12, 0.13, 0.11], [0.88, 0.13, 0.11], [0.3, 0.035, 0.07], [0.7, 0.035, 0.07]]
        : [[0.07, 0.24, 0.17], [0.93, 0.24, 0.17], [0.175, 0.07, 0.1], [0.825, 0.07, 0.1]];
      s.den = dsDen.map(function (d, k) {
        var Ls = Math.min(w, h) * d[2];
        var sp = dungDen(Ls, h * d[1]);
        var to = k < 2;
        // đốm sao chiếu: các vòng quanh đèn
        var dom = [];
        var Rmax = Math.max(w, h) * (to ? 0.55 : 0.3);
        var soVong = to ? 7 : 4;
        for (var vg = 0; vg < soVong; vg++) {
          var rr = Rmax * (0.12 + 0.88 * (vg + 0.5) / soVong);
          var m = Math.round((7 + vg * 6) * (0.6 + 0.4 * day));
          var lechA = rand() * TAU;
          for (var j = 0; j < m; j++) {
            dom.push({ r: rr * (0.94 + rand() * 0.12), a: lechA + j * TAU / m, pha: rand() * TAU, to: 0.7 + rand() * 0.6 });
          }
        }
        return {
          x: w * d[0], sp: sp, Ls: Ls, dom: dom, Rmax: Rmax, to: to,
          pha: rand() * TAU, tan: 0.7 + rand() * 0.4, chieu: k % 2 ? -1 : 1,
          quang: E.glow(Ls * (to ? 1.7 : 1.4), [[0, 'rgba(255, 196, 110, .55)'], [0.3, 'rgba(255, 150, 60, .18)'], [1, 'rgba(255, 140, 50, 0)']])
        };
      });
      s.domSao = dungDomSao(u * 1.1);

      // rèm voan hai bên: sprite một lần, vẽ theo dải ngang lệch sóng
      var rw = Math.round(w * (s.portrait ? 0.13 : 0.12));
      var rem = E.makeCanvas(rw, h);
      var gr = rem.getContext('2d');
      var img = gr.createImageData(rw, 1);
      for (i = 0; i < rw; i++) {
        var f = i / rw;
        var nep = 0.55 + 0.45 * Math.pow(Math.sin(f * 7.5 * PI + 0.6), 2);
        var al = Math.pow(1 - f, 1.4) * nep * 0.3 + 0.03 * (1 - f);
        img.data[i * 4] = 236;
        img.data[i * 4 + 1] = 196 - f * 30;
        img.data[i * 4 + 2] = 130 - f * 40;
        img.data[i * 4 + 3] = al * 255;
      }
      var hang = E.makeCanvas(rw, 1);
      hang.getContext('2d').putImageData(img, 0, 0);
      gr.drawImage(hang, 0, 0, rw, h);
      gr.globalCompositeOperation = 'destination-in';
      var rg = gr.createLinearGradient(0, 0, 0, h);
      rg.addColorStop(0, 'rgba(0, 0, 0, 1)');
      rg.addColorStop(0.75, 'rgba(0, 0, 0, .75)');
      rg.addColorStop(1, 'rgba(0, 0, 0, .2)');
      gr.fillStyle = rg;
      gr.fillRect(0, 0, rw, h);
      var remP = E.makeCanvas(rw, h);
      var gp = remP.getContext('2d');
      gp.translate(rw, 0);
      gp.scale(-1, 1);
      gp.drawImage(rem, 0, 0);
      s.rem = [rem, remP];
      s.remW = rw;

      // sao lớn lấp lánh trong lòng vòm, tránh khối chữ + trăng
      var lon = [];
      var thu = 0;
      while (lon.length < (s.portrait ? 16 : 22) && thu++ < 3000) {
        var x = V.cx + (rand() - 0.5) * 2 * V.mo.nr * 0.9;
        var y = rand() * V.HZ * 0.9;
        if (elip(V, x, y) < 1.15) continue;
        if (Math.hypot(x - V.trang[0], y - V.trang[1]) < V.trang[2] * 3) continue;
        var uu = 1 - Math.abs(x - V.cx) / V.mo.nr;
        var tran = V.mo.ys - (V.mo.ys - V.mo.ya) * (0.55 * Math.sqrt(1 - (1 - uu) * (1 - uu)) + 0.45 * uu);
        if (y < tran + u * 2) continue;
        lon.push({ x: x, y: y, pha: rand() * TAU, sp: 0.6 + rand() * 1.4, r: 0.4 + rand() * 0.6 });
      }
      s.lon = lon;
      s.loe = dungLoe(u * 1.8, '200, 240, 235');
      s.kim = dungLoe(u * 1.3, '255, 214, 140');
      s.chamDen = E.glow(Math.min(w, h) * 0.12, [[0, 'rgba(255, 244, 200, .95)'], [0.25, 'rgba(255, 200, 100, .5)'], [1, 'rgba(255, 160, 60, 0)']]);

      // khói
      var Rk = Math.max(48, Math.min(96, Math.round(V.D * 0.14)));
      s.khoi = [dungKhoi(Rk, 11), dungKhoi(Rk, 23), dungKhoi(Rk, 37), dungKhoi(Rk, 53)];
      s.vienKhoi = E.glow(Rk, [[0, 'rgba(255, 236, 170, .7)'], [0.4, 'rgba(255, 196, 96, .25)'], [1, 'rgba(255, 170, 60, 0)']]);
      var cum = [];
      var soThan = 24;
      for (i = 0; i < SO_CUM; i++) {
        cum.push({ s: i < soThan ? S0 * (i + 0.5) / soThan : S0 + (1 - S0) * (i - soThan + 0.5) / (SO_CUM - soThan), n: (rand() - 0.5) * 0.55, sp: Math.floor(rand() * 4), goc: rand() * TAU,
          quay: (rand() - 0.5) * 1.6, lac: rand() * TAU, to: 0.85 + rand() * 0.3 });
      }
      s.cum = cum;
      var kim = [];
      for (i = 0; i < SO_KIM; i++) {
        kim.push({ s: rand(), n: (rand() - 0.5) * 1.5, pha: rand() * TAU, sp: 5 + rand() * 9, to: 0.4 + rand() * 0.8 });
      }
      s.kimTuyen = kim;
      var bui = [];
      var soBui = Math.round(SO_BUI * day);
      for (i = 0; i < soBui; i++) {
        bui.push({ s: S0 + rand() * (1 - S0), n: (rand() - 0.5) * 1.4, vx: (rand() - 0.5), vy: -rand() * 0.6,
          g: 0.7 + rand() * 0.6, song: rand() * TAU, doi: 1.1 + rand() * 0.7, to: Math.pow(rand(), 3), pha: rand() * TAU });
      }
      s.bui = bui;
      s.tmp = { x: 0, y: 0, rad: 0 };
      s.tmp2 = { x: 0, y: 0, rad: 0 };
    },

    draw: function (ctx, s, t, ev) {
      var V = s.V;
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var manh = Math.min(1, s.burst);

      /* ── Nền: sắc trước mốc đang chạy sớm nhất, rồi hoà chồng sắc của từng mốc ── */
      var dau = drops.length;
      for (i = 0; i < drops.length; i++) {
        if (t - drops[i] < TONG) {
          dau = i;
          break;
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(s.canh[(goc + dau) % SAC.length], 0, 0);
      var dang = [];
      var bung = 0;
      for (i = dau; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0) continue;
        var g = goc + i + 1;
        var hoa = E.smooth((q - DOI0) / (DOI1 - DOI0));
        if (hoa > 0) {
          ctx.globalAlpha = hoa;
          ctx.drawImage(s.canh[g % SAC.length], 0, 0);
          ctx.globalAlpha = 1;
        }
        var dir = g % 2 ? 1 : -1;
        dang.push({ q: q, M: { dir: dir, th0: (dir > 0 ? PI : 0) + (E.hash2(g, 3) - 0.5) * 0.6, lech: (E.hash2(g, 5) - 0.5) * 0.16 } });
        bung += Math.exp(-Math.pow((q - BUNG) / 0.3, 2));
      }
      bung = Math.min(1.2, bung) * manh;

      ctx.globalCompositeOperation = 'lighter';
      // sao lớn lấp lánh trong lòng vòm
      var Rl = s.loe.width / 2;
      for (i = 0; i < s.lon.length; i++) {
        var st = s.lon[i];
        var nh = 0.5 + 0.5 * Math.sin(t * st.sp + st.pha);
        var nhon = Math.pow(0.5 + 0.5 * Math.sin(t * st.sp * 0.41 + st.pha * 2), 12);
        var sc = st.r * (0.45 + nh * 0.4 + nhon * 0.6 + bung * 0.4);
        ctx.globalAlpha = Math.min(1, 0.3 + nh * 0.45 + nhon * 0.35);
        ctx.drawImage(s.loe, st.x - Rl * sc, st.y - Rl * sc, Rl * 2 * sc, Rl * 2 * sc);
      }

      /* ── Đèn lồng: vị trí thân sau khi lắc, đốm sao chiếu lên tường ── */
      var Rd = s.domSao.width / 2;
      var tamDen = [];
      for (var k = 0; k < s.den.length; k++) {
        var D0 = s.den[k];
        var lac = (D0.to ? 0.055 : 0.075) * Math.sin(t * 0.85 * D0.tan + D0.pha) + 0.015 * Math.sin(t * 1.9 + D0.pha * 2);
        var tx = D0.x - Math.sin(lac) * D0.sp.tam;
        var ty = Math.cos(lac) * D0.sp.tam;
        var chap = 0.86 + 0.08 * Math.sin(t * 2.3 + D0.pha) + 0.06 * Math.sin(t * 5.3 + D0.pha * 3);
        tamDen.push([tx, ty, lac, chap]);
        var quay = D0.chieu * t * 0.045 + lac * 2.2;
        var sang = chap * (1 + bung * 1.3);
        for (i = 0; i < D0.dom.length; i++) {
          var dm = D0.dom[i];
          var x = tx + Math.cos(dm.a + quay) * dm.r;
          var y = ty + Math.sin(dm.a + quay) * dm.r * 0.92;
          if (x < -Rd * 3 || x > w + Rd * 3 || y < -Rd * 3 || y > h + Rd * 3) continue;
          var xa = dm.r / D0.Rmax;
          var e = elip(V, x, y);
          var mat = 0.1 + 0.9 * E.smooth((e - 0.8) / 0.6);
          var a = Math.pow(1 - xa, 1.1) * 1.15 * sang * mat * (0.8 + 0.2 * Math.sin(t * 1.7 + dm.pha));
          if (a < 0.02) continue;
          var rr = Rd * dm.to * (0.45 + xa * 1.1) * (1 + bung * 0.25);
          ctx.globalAlpha = Math.min(1, a);
          ctx.drawImage(s.domSao, x - rr, y - rr, rr * 2, rr * 2);
        }
      }

      /* ── Rèm voan bay ── */
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      var NS = 48;
      var hs = h / NS;
      var bien = u * 1.6;
      for (var bn = 0; bn < 2; bn++) {
        var rem = s.rem[bn];
        var sgn = bn ? -1 : 1;
        var x0 = bn ? w - s.remW + bien * 0.5 : -bien * 0.5;
        for (var j = 0; j < NS; j++) {
          var yy = j * hs;
          var f = (yy + hs / 2) / h;
          var dx = bien * Math.pow(f, 1.2) * (Math.sin(t * 0.62 + f * 3.4 + bn * 1.7) + 0.4 * Math.sin(t * 1.27 + f * 7.1 + bn));
          ctx.drawImage(rem, 0, yy, s.remW, hs, x0 + dx * sgn, yy, s.remW, hs + 1);
        }
      }

      /* ── Đèn lồng + quầng ── */
      for (k = 0; k < s.den.length; k++) {
        var D1 = s.den[k];
        var td = tamDen[k];
        var Rq = D1.quang.width / 2 * (1 + bung * 0.25);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, td[3] * (0.85 + bung * 0.5));
        ctx.drawImage(D1.quang, td[0] - Rq, td[1] - Rq, Rq * 2, Rq * 2);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(D1.x, 0);
        ctx.rotate(td[2]);
        ctx.drawImage(D1.sp.c, -D1.sp.cw / 2, 0);
        ctx.restore();
      }

      /* ── Khói thần ── */
      var P = s.tmp;
      var P2 = s.tmp2;
      for (var di = 0; di < dang.length; di++) {
        var Q = dang[di].q;
        var M = dang[di].M;
        if (Q > 1.6 || manh <= 0) continue;
        // chấm loé ở miệng đèn thần
        var loeDen = E.smooth(Q / 0.12) * (1 - E.smooth((Q - 0.22) / 0.35)) * manh;
        if (loeDen > 0.01) {
          var Rc = s.chamDen.width / 2 * (0.6 + loeDen * 0.6);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = loeDen;
          ctx.drawImage(s.chamDen, V.cx + M.lech * w - Rc, h - Rc * 0.55, Rc * 2, Rc * 2);
        }
        // thân khói (source-over) rồi mép sáng (lighter): hai lượt để mép sáng không bị thân cụm sau che
        var dsCum = [];
        for (i = 0; i < s.cum.length; i++) {
          var cu = s.cum[i];
          var tsinh = tb(cu.s);
          if (Q <= tsinh) continue;
          diem(V, M, cu.s, Q, P);
          diem(V, M, Math.min(1, cu.s + 0.004), Q, P2);
          var txx = P2.x - P.x;
          var tyy = P2.y - P.y;
          var tl = Math.hypot(txx, tyy) || 1;
          var nx = tyy / tl;
          var ny = -txx / tl;
          // pháp tuyến hướng ra xa tâm (mép ngoài dải)
          if (nx * (P.x - V.cx) + ny * (P.y - V.cy) < 0) {
            nx = -nx;
            ny = -ny;
          }
          var lan = cu.n + 0.12 * Math.sin(Q * 3 + cu.lac);
          var px = P.x + nx * lan * P.rad;
          var py = P.y + ny * lan * P.rad;
          var no = (0.5 + 0.5 * E.smooth((Q - tsinh) / 0.3)) * (1 + 0.35 * E.smooth((Q - 0.45) / 0.7));
          var ee = elip(V, px, py);
          var tTan = TAN0 + TAN_E * Math.min(ee, 3);
          var al = E.smooth((Q - tsinh) / 0.14) * (1 - E.smooth((Q - tTan) / TAN_D));
          if (al < 0.01) continue;
          dsCum.push([px, py, P.rad * no * cu.to, al * manh, cu, nx, ny]);
        }
        ctx.globalCompositeOperation = 'source-over';
        var Rk = s.khoi[0].width / 2;
        for (i = 0; i < dsCum.length; i++) {
          var c = dsCum[i];
          var sk = c[2] / Rk;
          ctx.globalAlpha = Math.min(1, c[3] * 0.8);
          ctx.save();
          ctx.translate(c[0], c[1]);
          ctx.rotate(c[4].goc + c[4].quay * Q);
          ctx.scale(sk, sk);
          ctx.drawImage(s.khoi[c[4].sp], -Rk, -Rk);
          ctx.restore();
        }
        ctx.globalCompositeOperation = 'lighter';
        var Rv = s.vienKhoi.width / 2;
        for (i = 0; i < dsCum.length; i++) {
          var c2 = dsCum[i];
          var rv = c2[2] * 0.7;
          ctx.globalAlpha = Math.min(1, c2[3] * 0.32);
          ctx.drawImage(s.vienKhoi, c2[0] + c2[5] * c2[2] * 0.35 - rv, c2[1] + c2[6] * c2[2] * 0.35 - rv, rv * 2, rv * 2);
        }
        // sợi sáng dọc sống dải: cho vòng xoắn đọc rõ hình xoáy (mép sáng ở trong lòng khói)
        for (i = 0; i < 150; i++) {
          var ss = (i + 0.5) / 150;
          var tss = tb(ss);
          if (Q <= tss) continue;
          diem(V, M, ss, Q, P);
          var es = elip(V, P.x, P.y);
          var as = E.smooth((Q - tss) / 0.1) * (1 - E.smooth((Q - TAN0 - TAN_E * Math.min(es, 3) + 0.06) / TAN_D)) * manh;
          if (as < 0.02) continue;
          var rs = P.rad * 0.42;
          ctx.globalAlpha = Math.min(1, as * 0.3);
          ctx.drawImage(s.vienKhoi, P.x - rs, P.y - rs, rs * 2, rs * 2);
        }
        // kim tuyến lấp lánh trong khói
        var Rkim = s.kim.width / 2;
        for (i = 0; i < s.kimTuyen.length; i++) {
          var kt = s.kimTuyen[i];
          var ts2 = tb(kt.s);
          if (Q <= ts2 + 0.05) continue;
          diem(V, M, kt.s, Q, P);
          var gq = kt.pha + kt.s * 40;
          var kx = P.x + Math.cos(gq) * kt.n * P.rad * 0.7;
          var ky = P.y + Math.sin(gq) * kt.n * P.rad * 0.7;
          var tt = TAN0 + TAN_E * Math.min(elip(V, kx, ky), 3);
          var ak = E.smooth((Q - ts2 - 0.05) / 0.15) * (1 - E.smooth((Q - tt + 0.04) / TAN_D));
          var lap = Math.pow(0.5 + 0.5 * Math.sin(Q * kt.sp + kt.pha), 3);
          var aa = ak * (0.25 + 0.75 * lap) * manh;
          if (aa < 0.02) continue;
          var rk = Rkim * kt.to * (0.5 + 0.7 * lap);
          ctx.globalAlpha = Math.min(1, aa);
          ctx.drawImage(s.kim, kx - rk, ky - rk, rk * 2, rk * 2);
        }
      }

      /* ── Mưa bụi vàng: hạt sinh ra ở chỗ khói tan, rơi lả tả ── */
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255, 214, 130, 1)';
      for (di = 0; di < dang.length; di++) {
        var Qb = dang[di].q;
        var Mb = dang[di].M;
        if (Qb < TAN0 - 0.05 || manh <= 0) continue;
        for (i = 0; i < s.bui.length; i++) {
          var bi = s.bui[i];
          // giờ sinh: lúc khói ở chỗ hạt bắt đầu tan (đo vị trí ở q = 0.75 — cố định, không phụ thuộc khung)
          diem(V, Mb, bi.s, 0.75, P);
          var tsb = TAN0 + TAN_E * Math.min(elip(V, P.x, P.y), 3) + 0.04;
          var tau = Qb - tsb;
          if (tau <= 0 || tau > bi.doi) continue;
          diem(V, Mb, bi.s, tsb, P);
          var bx = P.x + Math.cos(bi.song) * bi.n * P.rad * 0.6 + bi.vx * u * 6 * tau + Math.sin(tau * 2.4 + bi.song) * u * 1.2;
          var by = P.y + Math.sin(bi.song) * bi.n * P.rad * 0.6 + bi.vy * u * 6 * tau + 0.5 * bi.g * h * 0.22 * tau * tau;
          if (bx < -u || bx > w + u || by < -u || by > h + u) continue;
          var ab = E.smooth(tau / 0.12) * (1 - E.smooth((tau - bi.doi * 0.5) / (bi.doi * 0.5)));
          ab *= 0.35 + 0.65 * E.smooth((elip(V, bx, by) - 0.7) / 0.6);
          var lb = 0.5 + 0.5 * Math.sin(tau * 9 + bi.pha);
          ab *= (0.4 + 0.6 * lb) * manh;
          if (ab < 0.02) continue;
          ctx.globalAlpha = Math.min(1, ab);
          if (bi.to > 0.5) {
            var rb = Rkim * (0.4 + bi.to * 0.6) * (0.6 + 0.5 * lb);
            ctx.drawImage(s.kim, bx - rb, by - rb, rb * 2, rb * 2);
          } else {
            var r1 = Math.max(0.7, u * (0.07 + bi.to * 0.14));
            ctx.fillRect(bx - r1, by - r1, r1 * 2, r1 * 2);
          }
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      /* ── nệm nhẹ sau chữ (CSS đã có elip tối) + tối bốn góc ── */
      var cx = V.cx;
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * 0.34);
      nem.addColorStop(0, 'rgba(2, 10, 14, .22)');
      nem.addColorStop(0.65, 'rgba(2, 10, 14, .08)');
      nem.addColorStop(1, 'rgba(2, 10, 14, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.38, cx, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(1, 4, 8, 0)');
      vig.addColorStop(1, 'rgba(1, 4, 8, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
