/*
 * Mẫu cưới "Phố Hội Đèn Lồng" (hoi-an) — đợt 4 (20 mẫu) 2026-10-28.
 *
 * Tông: ĐÊM CHÀM, ánh đèn lồng lụa đỏ / vàng / cam ấm. Chữ trắng kem, tên Lavishly Yours (template.css).
 *
 * Nền (dựng sẵn một lần trong layout, 3 bản theo 3 sắc đèn):
 *   - Nhìn dọc SÔNG HOÀI từ trên cầu: hai dãy phố cổ hai bờ chạy về điểm tụ giữa màn (phép chiếu phối cảnh thật
 *     pr(X, Y, Z)): mái ngói âm dương (sườn ngói từng hàng), tường vàng loang ố, cửa hàng tầng trệt sáng đèn, cửa sổ
 *     tầng lầu có cánh chớp xanh ngọc / nâu, ban công gỗ, mái hiên, khóm HOA GIẤY hồng cánh sen; càng xa càng chìm
 *     vào sương chàm (để giữa màn tối cho chữ). Hàng mái + cây phía sau làm đường chân trời.
 *   - Mặt sông: phản chiếu ngược dãy phố (vẽ lại cùng hình học với Y → −Y), gợn vệt ngang.
 *   - Góc trên hai bên: tán hoa giấy tiền cảnh (lớp riêng, vẽ đè dây đèn).
 * Mỗi khung:
 *   - DÂY ĐÈN LỒNG lụa nhiều màu giăng ngang phía trên (toạ độ màn, 3 tầng xa gần), dây nhún nhẹ, từng chiếc
 *     đung đưa quanh móc treo, quầng sáng thở chậm. Đèn treo dưới mái hiên dọc hai dãy phố (toạ độ 3D).
 *   - Mặt sông: cột vệt sáng gợn dưới đèn hai bờ (phản chiếu thật, tính từ pr với −Y) + vệt lấp lánh màu đèn dưới
 *     các dây đèn gần, ĐÈN HOA ĐĂNG trôi chậm từ xa về (hiện / tắt mềm ở hai đầu quãng trôi).
 *
 * CHUYỂN CẢNH = "CỬA GỖ PHỐ HỘI" (khoảnh khắc tráng lệ: hai cánh cửa gỗ lim chạm khắc khổng lồ sập kín màn, ánh đèn
 * rỉ qua khe và ô song, rồi xoay bản lề mở vào trong, luồng sáng ấm tràn ra, lộ phố với sắc đèn mới):
 *   1. 0 → DONG (0.34): hai cánh từ chỗ nghiêng sâu (86°, chỉ là dải hẹp ở mép) xoay bản lề VỀ PHÍA người xem, nhanh
 *      dần (θ = 86°·(1 − p²)) rồi SẬP kín ở giữa. Cánh gỗ: nẹp khung, ô SONG chạm sáng đèn từ trong, MẮT CỬA âm dương
 *      trên đỉnh, nửa huy chương chữ HỶ vàng (hai cánh khép lại thành một chữ 囍 trọn), vòng gõ cửa đồng, đinh đồng,
 *      ô hộc chạm hoa sen.
 *   2. DONG: cánh nảy nhẹ (θ dao động tắt dần), cửa rung, BỤI GỖ bung ra từ khe giữa và mép trên/dưới, khe giữa loé ánh
 *      đèn. Đúng lúc kín cửa thì sắc đèn phía sau đổi (đỏ-vàng → hồng-tím → cam-xanh ngọc, xoay vòng).
 *   3. MO0 (0.56) → MO1 (1.16): cánh xoay bản lề MỞ VÀO TRONG — phối cảnh thật: mỗi cột dọc của cánh co bề ngang theo
 *      cos θ và thu chiều cao theo D/(D+z) (cạnh xa thấp hơn cạnh bản lề), tối dần theo sin θ; khe giữa nở ra, LUỒNG
 *      SÁNG ẤM tràn ra (dải sáng + chùm tia + mép cánh viền sáng), bụi lấp lánh trong luồng sáng, bóng đổ cạnh mép
 *      cánh; đèn lồng sắc mới bừng sáng hơn một nhịp. Cánh mờ dần ở mép màn tới ~1.5, ánh sáng tắt hẳn ở HET 1.75.
 *   Giờ viết theo nhịp gốc 1.4 s; define khai cham 1.5 → trên màn thật: kín 0.51 s, mở xong 1.74 s, chữ hiện ~1.5 s.
 * Cách làm cánh 3D: kết cấu cánh phẳng dựng sẵn (canvas w/2 × h), lúc vẽ cắt thành NC dải dọc, mỗi dải drawImage
 * vào vị trí / chiều cao theo phép chiếu (gần đúng affine từng dải).
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`. Không Math.random trong draw.
 * ⚠️ Sắc nền đổi đúng lúc cánh kín (q ≥ DONG). Hai cánh chồng lên nhau một đoạn (CHONG) ở giữa nên lúc kín không hở khe
 *    nào lộ nền — khe sáng chỉ là lớp vẽ đè. Mốc mới tới khi mốc trước đang mở: cánh mốc sau vẽ đè cánh mốc trước, sắc
 *    chỉ đổi khi cánh mốc sau đã kín → không nhảy.
 * ⚠️ Độ đậm chuyển cảnh (s.burst) chỉ nhân ánh sáng / bụi / rung — cánh cửa luôn đục, không thì lộ lúc đổi sắc.
 * ⚠️ Lớp .stage::before (CSS) phủ ellipse tối giữa màn: luồng sáng là màu ấm nên qua lớp đó chỉ dịu đi, không xám.
 * ⚠️ Đèn / vệt sáng lọt vào vùng chữ thì nhân mặt nạ matNa(x, y) (còn ~25%) — giữa màn lúc yên phải lặng.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;

  // ── Mốc chuyển cảnh (giây sau mốc, nhịp gốc) ──
  var DONG = 0.34;      // hai cánh sập kín
  var MO0 = 0.56;       // bắt đầu mở vào trong
  var MO1 = 1.16;       // mở gần hết (GOC_MO)
  var HET = 1.75;       // mọi thứ của mốc đã tắt
  var GOC_MO = 86 * Math.PI / 180;
  var NC = 44;          // số dải dọc vẽ một cánh

  var FOG = [14, 16, 40];   // sương chàm

  /* Ba sắc đèn: 4 màu đèn lồng, ánh cửa sổ, quầng chân trời */
  var SAC = [
    { den: [[230, 42, 38], [250, 186, 52], [205, 28, 60], [244, 116, 34]], cua: [255, 186, 104], quang: [255, 142, 70] },
    { den: [[238, 84, 156], [164, 86, 226], [252, 140, 196], [206, 58, 176]], cua: [255, 176, 186], quang: [214, 110, 196] },
    { den: [[248, 132, 40], [34, 196, 180], [255, 176, 64], [44, 164, 210]], cua: [255, 196, 130], quang: [255, 150, 80] }
  ];

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function rgb(a, al) {
    return 'rgba(' + Math.round(clamp(a[0], 0, 255)) + ', ' + Math.round(clamp(a[1], 0, 255)) + ', ' +
      Math.round(clamp(a[2], 0, 255)) + ', ' + (al === undefined ? 1 : +clamp(al, 0, 1).toFixed(3)) + ')';
  }
  function cs(a) { return Math.round(a[0]) + ', ' + Math.round(a[1]) + ', ' + Math.round(a[2]); }

  /* ── Phép chiếu phối cảnh: camera ở X = 0, cao camY trên mặt nước, nhìn dọc +Z ── */
  function pr(P, X, Y, Z) {
    var k = P.f / Math.max(0.3, Z);
    return [P.cx + X * k, P.hy + (P.camY - Y) * k];
  }

  function poly(g, pts, fill) {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  }

  function line(g, a, b, col, lw) {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.stroke();
  }

  function fogK(z) {
    return 0.93 * Math.pow(clamp((z - 4.5) / 30, 0, 1), 0.7);
  }

  /* ── Một ngôi nhà phố cổ trên bờ `side` (−1 trái, +1 phải). mirror = vẽ bóng dưới nước (Y → −Y). ── */
  function veNha(g, P, H, pal, mirror) {
    var side = H.side;
    var B = P.B;
    function q(dx, Y, Z) { return pr(P, side * (B + dx), mirror ? -Y : Y, Z); }
    var z1 = H.z1;
    var z2 = H.z2;
    var zm = (z1 + z2) / 2;
    var fk = fogK(zm);
    var kf = P.f / zm;           // điểm ảnh / 1 đơn vị ở độ sâu giữa nhà
    var he = H.he;
    var Q = P.Q;
    function c(col) { return mix(col, FOG, fk); }

    // mái ngói: từ mép hiên (nhô ra sông) lên nóc (lùi vào trong)
    var ov = 0.62;
    var rd = 2.7;
    var rise = 1.25;
    poly(g, [q(-ov, he, z1 - 0.06), q(-ov, he, z2 + 0.06), q(rd, he + rise, z2 + 0.06), q(rd, he + rise, z1 - 0.06)], rgb(c(H.ngoi)));
    // sườn ngói âm dương: hàng lòng máng tối xen hàng ngói úp sáng
    var buoc = 0.15;
    for (var zz = z1 + buoc * 0.5, n = 0; zz < z2; zz += buoc, n++) {
      var lw = Math.max(0.4, 0.045 * P.f / zz);
      line(g, q(-ov, he, zz), q(rd, he + rise, zz), rgb(c(n % 2 ? mul(H.ngoi, 0.55) : mix(H.ngoi, [150, 82, 58], 0.45)), 0.85), lw);
    }
    // rêu loang trên mái
    for (var r = 0; r < H.reu.length; r++) {
      var R = H.reu[r];
      var pz = z1 + R.z * (z2 - z1);
      var pc = q(-ov + R.d * (rd + ov), he + R.d * rise, pz);
      g.fillStyle = rgb(c([46, 58, 34]), 0.35);
      g.beginPath();
      g.ellipse(pc[0], pc[1], Math.max(0.5, R.r * P.f / pz * 1.3), Math.max(0.5, R.r * P.f / pz * 0.5), 0, 0, TAU);
      g.fill();
    }
    // ván diềm mái + hàng ngói ống đầu mái (dải sáng mảnh)
    poly(g, [q(-ov, he, z1 - 0.06), q(-ov, he, z2 + 0.06), q(-ov, he - 0.16, z2 + 0.06), q(-ov, he - 0.16, z1 - 0.06)], rgb(c([58, 30, 20])));
    line(g, q(-ov, he + 0.02, z1 - 0.06), q(-ov, he + 0.02, z2 + 0.06), rgb(c([170, 96, 64]), 0.7), Math.max(0.5, 0.05 * kf));

    // tường vàng
    var wa = c(H.tuong);
    poly(g, [q(0, Q, z1), q(0, Q, z2), q(0, he - 0.1, z2), q(0, he - 0.1, z1)], rgb(wa));
    // ố loang trên tường (đốm tối / sáng, nén ngang theo góc nhìn nghiêng)
    g.save();
    g.beginPath();
    var wp = [q(0, Q, z1), q(0, Q, z2), q(0, he - 0.1, z2), q(0, he - 0.1, z1)];
    g.moveTo(wp[0][0], wp[0][1]);
    for (var wi = 1; wi < 4; wi++) g.lineTo(wp[wi][0], wp[wi][1]);
    g.closePath();
    g.clip();
    for (var o = 0; o < H.o.length; o++) {
      var O = H.o[o];
      var oz = z1 + O.z * (z2 - z1);
      var oc = q(0, Q + O.y * (he - Q), oz);
      var ry = O.r * P.f / oz;
      var rx = ry * B / oz * 1.4;
      g.fillStyle = O.toi ? rgb(c(mul(H.tuong, 0.6)), 0.4) : rgb(c(mix(H.tuong, [230, 190, 110], 0.4)), 0.28);
      g.beginPath();
      g.ellipse(oc[0], oc[1], Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU);
      g.fill();
    }
    // bóng hiên dưới mái
    poly(g, [q(0, he - 0.1, z1), q(0, he - 0.1, z2), q(0, he - 0.75, z2), q(0, he - 0.75, z1)], 'rgba(10, 6, 12, .32)');
    g.restore();

    // tầng trệt: cửa hàng sáng đèn / cửa gỗ đóng
    var sang = mix(mix(pal.cua, [255, 128, 44], 0.3), FOG, fk * 0.85);
    for (var k = 0; k < H.tret.length; k++) {
      var T = H.tret[k];
      var a0 = z1 + T.z - 0.42;
      var a1 = z1 + T.z + 0.42;
      var y1 = Q + 1.85;
      if (T.mo) {
        var cg = q(0, Q + 0.9, (a0 + a1) / 2);
        poly(g, [q(0, Q, a0), q(0, Q, a1), q(0, y1, a1), q(0, y1, a0)], rgb(mul(sang, 0.26 + 0.26 * T.k)));
        // lòng cửa sáng hơn ở giữa
        poly(g, [q(0, Q, a0 + 0.12), q(0, Q, a1 - 0.12), q(0, y1 - 0.25, a1 - 0.12), q(0, y1 - 0.25, a0 + 0.12)], rgb(mix(sang, [255, 214, 150], 0.15 * T.k), 0.32 + 0.26 * T.k));
        if (!mirror) {
          g.save();
          g.globalCompositeOperation = 'lighter';
          var gr = Math.max(3, 1.5 * P.f / ((a0 + a1) / 2));
          g.globalAlpha = (0.22 + 0.25 * T.k) * (1 - fk * 0.8);
          g.drawImage(P.chamSang, cg[0] - gr, cg[1] - gr, gr * 2, gr * 2);
          g.restore();
        }
      } else {
        poly(g, [q(0, Q, a0), q(0, Q, a1), q(0, y1, a1), q(0, y1, a0)], rgb(c([62, 30, 20])));
        for (var vs = 1; vs < 6; vs++) {
          var zv = a0 + (a1 - a0) * vs / 6;
          line(g, q(0, Q, zv), q(0, y1, zv), rgb(c([30, 14, 10]), 0.8), Math.max(0.4, 0.03 * P.f / zv));
        }
      }
      // khung cửa
      line(g, q(0, y1, a0), q(0, y1, a1), rgb(c([40, 20, 14])), Math.max(0.5, 0.08 * kf));
    }

    // mái hiên tầng trệt hoặc ban công gỗ
    if (H.bancong) {
      var by = Q + 2.3;
      poly(g, [q(0, by, z1), q(0, by, z2), q(-0.62, by, z2), q(-0.62, by, z1)], rgb(c([52, 28, 18])));
      poly(g, [q(-0.62, by, z1), q(-0.62, by, z2), q(-0.62, by - 0.14, z2), q(-0.62, by - 0.14, z1)], rgb(c([40, 20, 12])));
      for (var zb = z1 + 0.09; zb < z2; zb += 0.19) {
        line(g, q(-0.62, by, zb), q(-0.62, by + 0.62, zb), rgb(c([74, 40, 24]), 0.95), Math.max(0.4, 0.035 * P.f / zb));
      }
      line(g, q(-0.62, by + 0.62, z1), q(-0.62, by + 0.62, z2), rgb(c([96, 54, 32])), Math.max(0.6, 0.07 * kf));
    } else {
      var hy0 = Q + 2.08;
      poly(g, [q(0, hy0, z1), q(0, hy0, z2), q(-0.9, hy0 - 0.34, z2), q(-0.9, hy0 - 0.34, z1)], rgb(c(mul(H.ngoi, 0.95))));
      for (var zh = z1 + 0.07; zh < z2; zh += 0.15) {
        line(g, q(0, hy0, zh), q(-0.9, hy0 - 0.34, zh), rgb(c(mul(H.ngoi, 0.55)), 0.8), Math.max(0.4, 0.035 * P.f / zh));
      }
      line(g, q(-0.9, hy0 - 0.34, z1), q(-0.9, hy0 - 0.34, z2), rgb(c([150, 84, 58]), 0.7), Math.max(0.5, 0.045 * kf));
    }

    // cửa sổ tầng lầu: lòng sáng mờ + hai cánh chớp mở ra hai bên
    for (var m = 0; m < H.lau.length; m++) {
      var L = H.lau[m];
      var b0 = z1 + L.z - 0.3;
      var b1 = z1 + L.z + 0.3;
      var u0 = he - 1.5;
      var u1 = he - 0.6;
      poly(g, [q(0, u0, b0), q(0, u0, b1), q(0, u1, b1), q(0, u1, b0)], rgb(mul(sang, 0.25 + 0.55 * L.k)));
      line(g, q(0, (u0 + u1) / 2, b0), q(0, (u0 + u1) / 2, b1), rgb(c([40, 20, 14]), 0.7), Math.max(0.4, 0.03 * kf));
      var chop = c(H.chop);
      poly(g, [q(0, u0, b0 - 0.3), q(0, u0, b0), q(0, u1, b0), q(0, u1, b0 - 0.3)], rgb(chop));
      poly(g, [q(0, u0, b1), q(0, u0, b1 + 0.3), q(0, u1, b1 + 0.3), q(0, u1, b1)], rgb(chop));
      for (var sl = 1; sl < 5; sl++) {
        var ys = u0 + (u1 - u0) * sl / 5;
        line(g, q(0, ys, b0 - 0.3), q(0, ys, b0), rgb(mul(chop, 0.6), 0.8), Math.max(0.3, 0.02 * kf));
        line(g, q(0, ys, b1), q(0, ys, b1 + 0.3), rgb(mul(chop, 0.6), 0.8), Math.max(0.3, 0.02 * kf));
      }
      if (!mirror && L.k > 0.45) {
        var wc = q(0, (u0 + u1) / 2, L.z + z1);
        var wr = Math.max(2, 0.9 * P.f / (L.z + z1));
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.3 * L.k * (1 - fk * 0.85);
        g.drawImage(P.chamSang, wc[0] - wr, wc[1] - wr, wr * 2, wr * 2);
        g.restore();
      }
    }

    // hoa giấy: khóm hồng cánh sen rủ từ mép mái / ban công, lá xanh thẫm
    if (H.hoa) {
      for (var hh = 0; hh < H.hoa.length; hh++) {
        var F = H.hoa[hh];
        var fz = z1 + F.z * (z2 - z1);
        var fc = q(-0.25 - F.d * 0.4, F.y, fz);
        var fr = Math.max(0.6, F.r * P.f / fz);
        g.fillStyle = F.la ? rgb(c([22, 44, 26])) : rgb(c(F.mau));
        g.beginPath();
        g.arc(fc[0], fc[1], fr, 0, TAU);
        g.fill();
      }
    }
    // chân tường (kè đá) đã vẽ chung; viền chân tường tối
    line(g, q(0, Q, z1), q(0, Q, z2), rgb(c([30, 18, 16]), 0.8), Math.max(0.5, 0.06 * kf));
  }

  /* Dãy mái + cây phía sau (bóng tối, tạo đường chân trời), toạ độ dx ≥ 3 */
  function veSau(g, P, side, ds, mirror) {
    var B = P.B;
    function q(dx, Y, Z) { return pr(P, side * (B + dx), mirror ? -Y : Y, Z); }
    for (var i = ds.length - 1; i >= 0; i--) {
      var D = ds[i];
      var fk = Math.min(0.97, fogK(D.z) + 0.25);
      var col = mix(D.cay ? [16, 30, 26] : [42, 22, 24], FOG, fk);
      if (D.cay) {
        for (var k = 0; k < D.tan.length; k++) {
          var T = D.tan[k];
          var cc = q(D.dx + T.x, T.y, D.z + T.z);
          var rr = T.r * P.f / (D.z + T.z);
          g.fillStyle = rgb(mix(col, [40, 70, 50], T.s * 0.35 * (1 - fk)));
          g.beginPath();
          g.ellipse(cc[0], cc[1], Math.max(0.6, rr * 1.15), Math.max(0.6, rr), 0, 0, TAU);
          g.fill();
        }
        line(g, q(D.dx, 0.8, D.z), q(D.dx, D.h * 0.7, D.z), rgb(mix([20, 14, 12], FOG, fk)), Math.max(0.6, 0.25 * P.f / D.z));
      } else {
        poly(g, [q(D.dx, 2, D.z), q(D.dx, 2, D.z + D.L), q(D.dx, D.h, D.z + D.L), q(D.dx + 2.6, D.h + 1.2, D.z + D.L),
          q(D.dx + 2.6, D.h + 1.2, D.z), q(D.dx, D.h, D.z)], rgb(col));
        if (!mirror && D.den) {
          var dc = q(D.dx, D.h - 0.7, D.z + D.L * 0.5);
          var dr = Math.max(1.5, 0.7 * P.f / D.z);
          g.save();
          g.globalCompositeOperation = 'lighter';
          g.globalAlpha = 0.35 * (1 - fk);
          g.drawImage(P.chamSang, dc[0] - dr, dc[1] - dr, dr * 2, dr * 2);
          g.restore();
        }
      }
    }
  }

  /** Nền tĩnh một sắc đèn: trời, dãy sau, mặt sông + bóng phản chiếu, hai dãy phố. */
  function dungNen(s, P, pal) {
    var w = s.w;
    var h = s.h;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var rand = E.mulberry32(77);
    // trời chàm
    var tr = g.createLinearGradient(0, 0, 0, P.hy);
    tr.addColorStop(0, '#05071a');
    tr.addColorStop(0.55, '#0b0f2c');
    tr.addColorStop(1, rgb(mix([28, 24, 58], pal.quang, 0.18)));
    g.fillStyle = tr;
    g.fillRect(0, 0, w, P.hy + 2);
    for (var i = 0; i < 260; i++) {
      var sy = Math.pow(rand(), 1.4) * P.hy * 0.9;
      g.fillStyle = 'rgba(230, 226, 255, ' + (0.08 + 0.4 * Math.pow(rand(), 3)).toFixed(3) + ')';
      g.fillRect(Math.floor(rand() * w), Math.floor(sy), 1, 1);
    }
    // quầng phố đèn hắt lên trời ở chân trời
    g.save();
    g.translate(P.cx, P.hy);
    g.scale(1, 0.4);
    var qu = g.createRadialGradient(0, 0, 0, 0, 0, w * 0.55);
    qu.addColorStop(0, rgb(pal.quang, 0.22));
    qu.addColorStop(0.5, rgb(pal.quang, 0.07));
    qu.addColorStop(1, rgb(pal.quang, 0));
    g.fillStyle = qu;
    g.fillRect(-w, -w, w * 2, w * 2);
    g.restore();
    // phần dưới chân trời (sau hai dãy phố) tối
    g.fillStyle = '#0a0b1e';
    g.fillRect(0, P.hy, w, h - P.hy);

    // ── mặt sông ──
    var Zf = 400;
    var Zn = 0.6;
    var nuoc = [pr(P, -P.B, 0, Zf), pr(P, -P.B, 0, Zn), [-w, h * 3], [w * 2, h * 3], pr(P, P.B, 0, Zn), pr(P, P.B, 0, Zf)];
    g.save();
    g.beginPath();
    g.moveTo(nuoc[0][0], nuoc[0][1]);
    for (i = 1; i < nuoc.length; i++) g.lineTo(nuoc[i][0], nuoc[i][1]);
    g.closePath();
    g.clip();
    var ng = g.createLinearGradient(0, P.hy, 0, h);
    ng.addColorStop(0, rgb(mix([30, 26, 60], pal.quang, 0.25)));
    ng.addColorStop(0.25, '#10123a');
    ng.addColorStop(1, '#04061a');
    g.fillStyle = ng;
    g.fillRect(0, P.hy, w, h - P.hy);
    // bóng phản chiếu: vẽ lại dãy phố lộn ngược, mờ
    g.globalAlpha = 0.42;
    veSau(g, P, -1, s.sauT, true);
    veSau(g, P, 1, s.sauP, true);
    var tt;
    for (tt = s.nha.length - 1; tt >= 0; tt--) veNha(g, P, s.nha[tt], pal, true);
    g.globalAlpha = 1;
    // gợn: vạch ngang tối / sáng xen kẽ làm vỡ bóng
    for (i = 0; i < 900; i++) {
      var yy = P.hy + Math.pow(rand(), 0.8) * (h - P.hy);
      var zq = P.camY * P.f / Math.max(1, yy - P.hy);
      var dai = (0.4 + rand() * 1.6) * P.f / zq;
      var xx = rand() * w;
      g.fillStyle = rand() < 0.6 ? 'rgba(4, 6, 22, .45)' : rgb(mix([60, 60, 120], pal.quang, 0.3), 0.12);
      g.fillRect(xx - dai / 2, yy, dai, Math.max(1, 0.035 * P.f / zq));
    }
    // sương mặt nước sát chân trời
    var sg = g.createLinearGradient(0, P.hy, 0, P.hy + h * 0.12);
    sg.addColorStop(0, 'rgba(14, 16, 40, .7)');
    sg.addColorStop(1, 'rgba(14, 16, 40, 0)');
    g.fillStyle = sg;
    g.fillRect(0, P.hy, w, h * 0.12);
    g.restore();

    // ── dãy sau + kè đá + hai dãy phố (xa → gần) ──
    veSau(g, P, -1, s.sauT, false);
    veSau(g, P, 1, s.sauP, false);
    [-1, 1].forEach(function (side) {
      var k0 = pr(P, side * P.B, 0, Zf);
      var k1 = pr(P, side * P.B, P.Q, Zf);
      var k2 = pr(P, side * P.B, P.Q, Zn);
      var k3 = pr(P, side * P.B, 0, Zn);
      poly(g, [k0, k1, k2, k3], '#1c1620');
      // mép kè sáng mảnh
      line(g, k1, k2, 'rgba(120, 90, 80, .35)', 1);
    });
    for (tt = s.nha.length - 1; tt >= 0; tt--) veNha(g, P, s.nha[tt], pal, false);

    // sương chàm phủ quanh điểm tụ: đẩy phố xa chìm vào đêm, giữa màn lặng cho chữ
    g.save();
    g.translate(P.cx, P.hy);
    g.scale(1, 0.62);
    var sv = g.createRadialGradient(0, 0, 0, 0, 0, w * (s.portrait ? 0.62 : 0.34));
    sv.addColorStop(0, 'rgba(10, 12, 32, .72)');
    sv.addColorStop(0.55, 'rgba(10, 12, 32, .35)');
    sv.addColorStop(1, 'rgba(10, 12, 32, 0)');
    g.fillStyle = sv;
    g.fillRect(-w * 2, -h * 2, w * 4, h * 4);
    g.restore();
    return c;
  }

  /* Tán hoa giấy tiền cảnh ở hai góc trên (lớp trong suốt, vẽ đè dây đèn) */
  function dungTan(s) {
    var w = s.w;
    var h = s.h;
    var u = s.u;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var rand = E.mulberry32(909);
    var la = E.glow(16, [[0, 'rgba(255, 255, 255, 1)'], [1, 'rgba(255, 255, 255, 1)']]);
    void la;
    [-1, 1].forEach(function (side) {
      var x0 = side < 0 ? 0 : w;
      var nhanh = s.portrait ? 4 : 5;
      for (var b = 0; b < nhanh; b++) {
        // cành: cong từ góc vào trong / xuống
        var dai = (s.portrait ? 0.32 : 0.22) * w * (0.55 + rand() * 0.6);
        var goc = 0.15 + rand() * 0.75;            // 0 = ngang, lớn = rủ xuống
        var y0 = -u * 2 + rand() * u * 6;
        var cong = 0.4 + rand() * 0.5;
        var pts = [];
        for (var k = 0; k <= 24; k++) {
          var p = k / 24;
          var a = goc + cong * p * p;
          pts.push([x0 - side * Math.cos(a) * dai * p, y0 + Math.sin(a) * dai * p * 0.9]);
        }
        g.strokeStyle = '#140c0a';
        g.lineCap = 'round';
        g.lineWidth = Math.max(1, u * 0.35);
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        for (k = 1; k < pts.length; k++) g.lineTo(pts[k][0], pts[k][1]);
        g.stroke();
        // lá + chùm hoa dọc cành, dày ở gốc
        for (k = 0; k < 70; k++) {
          var pp = Math.pow(rand(), 0.8);
          var P0 = pts[Math.min(24, Math.round(pp * 24))];
          var rr = u * (0.9 + rand() * 2.4) * (1 - pp * 0.5);
          var px = P0[0] + (rand() - 0.5) * rr * 2.2;
          var py = P0[1] + (rand() - 0.25) * rr * 2.2;
          if (rand() < 0.45) {
            // lá thẫm, mép hắt ánh đèn
            g.fillStyle = 'rgba(' + (12 + rand() * 14 | 0) + ', ' + (30 + rand() * 22 | 0) + ', ' + (20 + rand() * 12 | 0) + ', 1)';
            g.beginPath();
            g.ellipse(px, py, rr * 0.55, rr * 0.3, rand() * TAU, 0, TAU);
            g.fill();
          } else {
            // chùm hoa giấy: nhiều cánh hồng cánh sen chồng nhau, sáng dần vào trong
            var nc = 5 + (rand() * 5 | 0);
            for (var f = 0; f < nc; f++) {
              var fr = rr * (0.18 + rand() * 0.2);
              var fx = px + (rand() - 0.5) * rr * 1.1;
              var fy = py + (rand() - 0.5) * rr * 0.9;
              var sang = 0.55 + rand() * 0.45;
              g.fillStyle = 'rgba(' + (150 + 90 * sang | 0) + ', ' + (24 + 50 * sang * sang | 0) + ', ' + (80 + 60 * sang | 0) + ', 1)';
              g.beginPath();
              g.ellipse(fx, fy, fr, fr * 0.8, rand() * TAU, 0, TAU);
              g.fill();
            }
          }
        }
      }
    });
    // tối nhẹ mép trên cho tán chìm vào đêm
    var tg = g.createLinearGradient(0, 0, 0, h * 0.3);
    tg.addColorStop(0, 'rgba(4, 4, 14, .5)');
    tg.addColorStop(1, 'rgba(4, 4, 14, 0)');
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = tg;
    g.fillRect(0, 0, w, h * 0.3);
    return c;
  }

  /* Đèn lồng lụa Hội An: chóp gỗ, thân bầu lụa sáng từ trong, nan dọc, đế gỗ, tua rua. Ảnh 2R × 3.1R, móc ở (R, 0). */
  function dungDen(R, col) {
    R = Math.max(6, Math.round(R));
    var c = E.makeCanvas(R * 2, Math.round(R * 3.1));
    var g = c.getContext('2d');
    var cy = R * 1.3;
    var rx = R * 0.86;
    var ry = R * 0.92;
    // dây móc
    g.fillStyle = 'rgba(60, 30, 16, 1)';
    g.fillRect(R - R * 0.03, 0, R * 0.06, R * 0.3);
    // thân lụa
    var bg = g.createRadialGradient(R, cy - ry * 0.1, 0, R, cy, rx * 1.05);
    bg.addColorStop(0, rgb(mix(col, [255, 248, 220], 0.75)));
    bg.addColorStop(0.35, rgb(mix(col, [255, 236, 190], 0.3)));
    bg.addColorStop(0.75, rgb(col));
    bg.addColorStop(1, rgb(mul(col, 0.55)));
    g.fillStyle = bg;
    g.beginPath();
    g.ellipse(R, cy, rx, ry, 0, 0, TAU);
    g.fill();
    // nan dọc (cung elip lồng nhau)
    g.save();
    g.beginPath();
    g.ellipse(R, cy, rx, ry, 0, 0, TAU);
    g.clip();
    g.strokeStyle = rgb(mul(col, 0.45), 0.45);
    g.lineWidth = Math.max(0.6, R * 0.04);
    for (var k = 1; k < 6; k++) {
      var kx = rx * Math.cos(k / 6 * Math.PI);
      g.beginPath();
      g.ellipse(R, cy, Math.abs(kx), ry, 0, 0, TAU);
      g.stroke();
    }
    // ánh viền lụa phía trên
    g.strokeStyle = 'rgba(255, 250, 230, .25)';
    g.lineWidth = Math.max(0.6, R * 0.05);
    g.beginPath();
    g.ellipse(R, cy, rx * 0.8, ry * 0.85, 0, Math.PI * 1.15, Math.PI * 1.85);
    g.stroke();
    g.restore();
    // chóp + đế gỗ sơn
    var go = 'rgba(70, 30, 14, 1)';
    g.fillStyle = go;
    g.fillRect(R - rx * 0.42, cy - ry - R * 0.1, rx * 0.84, R * 0.17);
    g.fillRect(R - rx * 0.36, cy + ry - R * 0.07, rx * 0.72, R * 0.16);
    g.fillStyle = 'rgba(214, 160, 70, .8)';
    g.fillRect(R - rx * 0.42, cy - ry - R * 0.1, rx * 0.84, Math.max(1, R * 0.035));
    g.fillRect(R - rx * 0.36, cy + ry + R * 0.06, rx * 0.72, Math.max(1, R * 0.035));
    // tua rua
    var tg = g.createLinearGradient(0, cy + ry + R * 0.1, 0, R * 3.05);
    tg.addColorStop(0, rgb(mul(col, 0.85)));
    tg.addColorStop(1, rgb(mul(col, 0.85), 0));
    g.fillStyle = tg;
    g.beginPath();
    g.moveTo(R - R * 0.12, cy + ry + R * 0.08);
    g.lineTo(R + R * 0.12, cy + ry + R * 0.08);
    g.lineTo(R + R * 0.2, R * 3.05);
    g.lineTo(R - R * 0.2, R * 3.05);
    g.closePath();
    g.fill();
    return c;
  }

  /* ── Cánh cửa gỗ lim (cánh TRÁI; cánh phải = lật gương). LW = bề ngang cánh, mép trong ở x = LW,
     giữa màn ở x = w/2 (LW = w/2 + CHONG). ── */
  function veHy(g, cx, cy, S, mau) {
    // chữ 囍 dựng bằng nét chữ nhật: hai chữ 喜 cạnh nhau, ô vuông S × S
    var th = 0.07;
    var nets = [
      [0.1, 0.03, 0.8, th], [0.47, 0, th, 0.24], [0.26, 0.19, 0.48, th],
      [0.26, 0.29, 0.48, th], [0.26, 0.42, 0.48, th], [0.26, 0.29, th, 0.2], [0.67, 0.29, th, 0.2],
      [0.3, 0.52, th, 0.06], [0.63, 0.52, th, 0.06],
      [0.02, 0.6, 0.96, th],
      [0.22, 0.69, 0.56, th], [0.22, 0.92, 0.56, th], [0.22, 0.69, th, 0.3], [0.71, 0.69, th, 0.3]
    ];
    g.fillStyle = mau;
    for (var hf = 0; hf < 2; hf++) {
      var ox = cx - S * 0.5 + hf * S * 0.5;
      var bw = S * 0.48;
      for (var i = 0; i < nets.length; i++) {
        var n = nets[i];
        g.fillRect(ox + n[0] * bw + S * 0.01, cy - S * 0.5 + n[1] * S, n[2] * bw, n[3] * S);
      }
    }
  }

  function dinh(g, x, y, r) {
    var dg = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    dg.addColorStop(0, '#fff2c0');
    dg.addColorStop(0.4, '#d8a548');
    dg.addColorStop(1, '#5e3a12');
    g.fillStyle = dg;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  }

  /** Ô hộc chạm: rãnh tối + gờ sáng (ánh đèn từ trên-trái), lòng nổi hơi sáng. */
  function oHoc(g, x, y, bw, bh, d) {
    g.fillStyle = 'rgba(30, 8, 4, .55)';
    g.fillRect(x, y, bw, bh);
    var lg = g.createLinearGradient(x, y, x + bw, y + bh);
    lg.addColorStop(0, 'rgba(150, 66, 36, .9)');
    lg.addColorStop(1, 'rgba(84, 30, 16, .9)');
    g.fillStyle = lg;
    g.fillRect(x + d, y + d, bw - 2 * d, bh - 2 * d);
    g.strokeStyle = 'rgba(255, 190, 130, .28)';
    g.lineWidth = Math.max(1, d * 0.3);
    g.strokeRect(x + d * 1.3, y + d * 1.3, bw - 2.6 * d, bh - 2.6 * d);
    g.strokeStyle = 'rgba(16, 4, 2, .7)';
    g.lineWidth = Math.max(1, d * 0.35);
    g.strokeRect(x + d * 0.5, y + d * 0.5, bw - d, bh - d);
  }

  function dungCanh(s, LW, LH) {
    var c = E.makeCanvas(LW, LH);
    var g = c.getContext('2d');
    var rand = E.mulberry32(4411);
    var mx = s.w / 2;                     // giữa màn (khe cửa) trong toạ độ cánh trái
    var BW = mx;                          // bề ngang "thật" của cánh (tới khe)
    // gỗ lim nâu đỏ: tối ở bản lề, ấm ở giữa
    var gg = g.createLinearGradient(0, 0, LW, 0);
    gg.addColorStop(0, '#2e0e08');
    gg.addColorStop(0.35, '#5e2414');
    gg.addColorStop(0.8, '#6c2a16');
    gg.addColorStop(1, '#4a1a0e');
    g.fillStyle = gg;
    g.fillRect(0, 0, LW, LH);
    // vân gỗ dọc
    var nv = Math.round(LW / 2.2);
    for (var i = 0; i < nv; i++) {
      var x = rand() * LW;
      var a = (rand() - 0.5) * LW * 0.012;
      var f = 2 + rand() * 6;
      var ph = rand() * TAU;
      g.strokeStyle = rand() < 0.55 ? 'rgba(24, 6, 2, ' + (0.1 + rand() * 0.22).toFixed(2) + ')' : 'rgba(190, 96, 54, ' + (0.05 + rand() * 0.1).toFixed(2) + ')';
      g.lineWidth = 0.6 + rand() * 1.4;
      g.beginPath();
      for (var y = 0; y <= LH; y += LH / 40) {
        var xx = x + a * Math.sin(y / LH * f + ph) * 3;
        if (y === 0) g.moveTo(xx, y); else g.lineTo(xx, y);
      }
      g.stroke();
    }
    var m = Math.max(8, BW * 0.075);      // bề nẹp khung
    var d = Math.max(2, m * 0.16);        // độ sâu rãnh chạm
    // khung ngoài: rãnh viền quanh
    g.strokeStyle = 'rgba(16, 4, 2, .75)';
    g.lineWidth = d;
    g.strokeRect(m * 0.5, m * 0.5, BW - m, LH - m);
    g.strokeStyle = 'rgba(220, 140, 90, .22)';
    g.lineWidth = Math.max(1, d * 0.4);
    g.strokeRect(m * 0.5 + d, m * 0.5 + d, BW - m - 2 * d, LH - m - 2 * d);

    var ix = m * 1.2;
    var iw = BW - m * 2.2;
    // 1) Ô trên: MẮT CỬA âm dương
    var t0 = LH * 0.035;
    var t1 = LH * 0.19;
    oHoc(g, ix, t0, iw, t1 - t0, d);
    var er = Math.min(iw * 0.36, (t1 - t0) * 0.42);
    var ex = ix + iw / 2;
    var ey = (t0 + t1) / 2;
    g.fillStyle = 'rgba(14, 4, 2, .6)';
    g.beginPath();
    g.arc(ex + er * 0.06, ey + er * 0.08, er * 1.04, 0, TAU);
    g.fill();
    var vg = g.createRadialGradient(ex - er * 0.3, ey - er * 0.3, er * 0.1, ex, ey, er);
    vg.addColorStop(0, '#f6d27a');
    vg.addColorStop(0.6, '#b07a2c');
    vg.addColorStop(1, '#5a3410');
    g.fillStyle = vg;
    g.beginPath();
    g.arc(ex, ey, er, 0, TAU);
    g.fill();
    g.fillStyle = '#3a120a';
    g.beginPath();
    g.arc(ex, ey, er * 0.8, 0, TAU);
    g.fill();
    // tám khía bát quái
    g.fillStyle = '#d9a64a';
    for (var bq = 0; bq < 8; bq++) {
      var ag = bq / 8 * TAU;
      for (var vb = 0; vb < 3; vb++) {
        var rr0 = er * (0.6 + vb * 0.06);
        g.save();
        g.translate(ex + Math.cos(ag) * rr0, ey + Math.sin(ag) * rr0);
        g.rotate(ag + Math.PI / 2);
        g.fillRect(-er * 0.12, -er * 0.015, er * 0.24, er * 0.03);
        g.restore();
      }
    }
    // âm dương đỏ – đen ở lòng
    var yr = er * 0.42;
    g.fillStyle = '#b8261c';
    g.beginPath();
    g.arc(ex, ey, yr, 0, TAU);
    g.fill();
    g.fillStyle = '#1a0806';
    g.beginPath();
    g.arc(ex, ey, yr, -Math.PI / 2, Math.PI / 2);
    g.arc(ex, ey + yr / 2, yr / 2, Math.PI / 2, -Math.PI / 2, true);
    g.arc(ex, ey - yr / 2, yr / 2, Math.PI / 2, -Math.PI / 2);
    g.fill();
    g.fillStyle = '#b8261c';
    g.beginPath();
    g.arc(ex, ey + yr / 2, yr * 0.14, 0, TAU);
    g.fill();
    g.fillStyle = '#1a0806';
    g.beginPath();
    g.arc(ex, ey - yr / 2, yr * 0.14, 0, TAU);
    g.fill();
    g.strokeStyle = '#e8b85a';
    g.lineWidth = Math.max(1, er * 0.04);
    g.beginPath();
    g.arc(ex, ey, yr, 0, TAU);
    g.stroke();

    // 2) Ô SONG: lòng giấy sáng đèn từ trong, song gỗ dọc + then ngang so le
    var s0 = LH * 0.215;
    var s1 = LH * 0.445;
    oHoc(g, ix, s0, iw, s1 - s0, d);
    var lx = ix + d * 2;
    var lyy = s0 + d * 2;
    var lw2 = iw - d * 4;
    var lh2 = s1 - s0 - d * 4;
    var sg = g.createRadialGradient(lx + lw2 * 0.6, lyy + lh2 * 0.55, 0, lx + lw2 * 0.6, lyy + lh2 * 0.55, Math.max(lw2, lh2) * 0.75);
    sg.addColorStop(0, '#ffd884');
    sg.addColorStop(0.45, '#f29a3c');
    sg.addColorStop(1, '#9a3a14');
    g.fillStyle = sg;
    g.fillRect(lx, lyy, lw2, lh2);
    var ns = Math.max(4, Math.round(lw2 / Math.max(14, m * 0.95)));
    var sw = Math.max(2, lw2 / ns * 0.34);
    g.fillStyle = '#3a1208';
    for (var k = 0; k <= ns; k++) {
      var sx = lx + lw2 * k / ns - sw / 2;
      g.fillRect(sx, lyy, sw, lh2);
    }
    var nr = Math.max(4, Math.round(lh2 / (lw2 / ns)));
    for (var r = 0; r <= nr; r++) {
      var ry0 = lyy + lh2 * r / nr - sw * 0.4;
      for (k = 0; k < ns; k++) {
        if ((k + r) % 2) g.fillRect(lx + lw2 * k / ns, ry0, lw2 / ns, sw * 0.8);
      }
    }
    // gờ sáng trên song
    g.fillStyle = 'rgba(255, 170, 110, .2)';
    for (k = 0; k <= ns; k++) g.fillRect(lx + lw2 * k / ns - sw / 2, lyy, Math.max(1, sw * 0.22), lh2);

    // 3) Then giữa: hàng đinh đồng + NỬA HUY CHƯƠNG chữ Hỷ ở khe + vòng gõ cửa
    var hm = LH * 0.5;
    var rm = Math.min(BW * 0.4, LH * (s.portrait ? 0.075 : 0.1));
    var rs = Math.max(2.2, m * 0.16);
    for (k = 0; k < 7; k++) {
      dinh(g, ix + iw * (k + 0.5) / 7, LH * 0.468, rs);
      dinh(g, ix + iw * (k + 0.5) / 7, LH * 0.532, rs);
    }
    g.save();
    g.beginPath();
    g.arc(mx, hm, rm * 1.12, 0, TAU);
    g.fillStyle = 'rgba(14, 4, 2, .6)';
    g.fill();
    var mg = g.createRadialGradient(mx - rm * 0.3, hm - rm * 0.3, rm * 0.1, mx, hm, rm * 1.05);
    mg.addColorStop(0, '#ffe7a0');
    mg.addColorStop(0.5, '#c8902e');
    mg.addColorStop(1, '#6a3c10');
    g.fillStyle = mg;
    g.beginPath();
    g.arc(mx, hm, rm * 1.04, 0, TAU);
    g.fill();
    var lg2 = g.createRadialGradient(mx, hm - rm * 0.2, 0, mx, hm, rm * 0.9);
    lg2.addColorStop(0, '#c42a1e');
    lg2.addColorStop(1, '#6e0e0a');
    g.fillStyle = lg2;
    g.beginPath();
    g.arc(mx, hm, rm * 0.88, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(255, 214, 130, .7)';
    g.lineWidth = Math.max(1, rm * 0.025);
    g.beginPath();
    g.arc(mx, hm, rm * 0.8, 0, TAU);
    g.stroke();
    veHy(g, mx + rm * 0.02, hm + rm * 0.03, rm * 1.1, 'rgba(40, 6, 2, .7)');
    veHy(g, mx, hm, rm * 1.1, '#f5cc6a');
    g.restore();
    // vòng gõ cửa: đĩa đồng + vòng treo
    var kx = BW - BW * 0.22;
    var ky = LH * 0.56;
    var kr = Math.max(5, BW * 0.06);
    dinh(g, kx, ky, kr);
    g.strokeStyle = 'rgba(20, 6, 2, .6)';
    g.lineWidth = Math.max(1.5, kr * 0.3);
    g.beginPath();
    g.arc(kx + kr * 0.08, ky + kr * 1.55, kr * 1.15, 0, TAU);
    g.stroke();
    var rg = g.createLinearGradient(kx - kr, ky, kx + kr, ky + kr * 3);
    rg.addColorStop(0, '#ffe4a0');
    rg.addColorStop(0.5, '#b07a2a');
    rg.addColorStop(1, '#ffd27a');
    g.strokeStyle = rg;
    g.lineWidth = Math.max(1.2, kr * 0.24);
    g.beginPath();
    g.arc(kx, ky + kr * 1.45, kr * 1.15, 0, TAU);
    g.stroke();
    dinh(g, kx, ky, kr * 0.45);

    // 4) Hai ô hộc dưới chạm hoa sen + móc góc
    var hoc = [[LH * 0.585, LH * 0.755], [LH * 0.775, LH * 0.955]];
    for (var hb = 0; hb < 2; hb++) {
      var y0 = hoc[hb][0];
      var y1 = hoc[hb][1];
      oHoc(g, ix, y0, iw, y1 - y0, d);
      var cx = ix + iw / 2;
      var cy = (y0 + y1) / 2;
      var sz = Math.min(iw, y1 - y0) * 0.36;
      // hoa sen: cánh bầu (bezier), rãnh tối + gờ sáng
      for (var pass = 0; pass < 2; pass++) {
        g.strokeStyle = pass ? 'rgba(255, 186, 120, .3)' : 'rgba(18, 4, 2, .7)';
        g.lineWidth = Math.max(1, d * (pass ? 0.3 : 0.5));
        var oy = pass ? -d * 0.35 : 0;
        for (var pc = -2; pc <= 2; pc++) {
          var ang = pc * 0.42;
          var hx = cx + Math.sin(ang) * sz * 0.2;
          var tx = cx + Math.sin(ang) * sz * 1.05;
          var ty = cy + sz * 0.5 - Math.cos(ang) * sz * (1.1 - Math.abs(pc) * 0.12) + oy;
          g.beginPath();
          g.moveTo(hx, cy + sz * 0.5 + oy);
          g.quadraticCurveTo(tx - sz * 0.35, (ty + cy + sz * 0.5) / 2, tx, ty);
          g.quadraticCurveTo(tx + sz * 0.35, (ty + cy + sz * 0.5) / 2, hx, cy + sz * 0.5 + oy);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(cx - sz * 0.9, cy + sz * 0.62 + oy);
        g.quadraticCurveTo(cx, cy + sz * 0.8 + oy, cx + sz * 0.9, cy + sz * 0.62 + oy);
        g.stroke();
        // móc cuộn bốn góc
        var gs = Math.min(iw, y1 - y0) * 0.12;
        [[ix + d * 3 + gs, y0 + d * 3 + gs, 0], [ix + iw - d * 3 - gs, y0 + d * 3 + gs, 1], [ix + d * 3 + gs, y1 - d * 3 - gs, 3], [ix + iw - d * 3 - gs, y1 - d * 3 - gs, 2]].forEach(function (G) {
          g.beginPath();
          g.arc(G[0], G[1] + oy, gs, G[2] * Math.PI / 2 + Math.PI, G[2] * Math.PI / 2 + Math.PI * 2.1);
          g.stroke();
          g.beginPath();
          g.arc(G[0], G[1] + oy, gs * 0.45, G[2] * Math.PI / 2, G[2] * Math.PI / 2 + Math.PI * 1.4);
          g.stroke();
        });
      }
    }
    // 5) Đinh đồng dọc nẹp bản lề + nẹp trên / dưới
    for (k = 0; k < 14; k++) dinh(g, m * 0.5, LH * (k + 0.5) / 14, rs * 1.1);
    for (k = 0; k < 6; k++) {
      dinh(g, ix + iw * (k + 0.5) / 6, m * 0.55, rs);
      dinh(g, ix + iw * (k + 0.5) / 6, LH - m * 0.55, rs);
    }
    // 6) Ánh sáng chung: đèn lồng trước cửa hắt ấm từ trên giữa, bản lề tối
    var ag2 = g.createRadialGradient(BW * 0.85, LH * 0.35, 0, BW * 0.85, LH * 0.35, Math.max(BW, LH) * 0.9);
    ag2.addColorStop(0, 'rgba(255, 150, 80, .14)');
    ag2.addColorStop(1, 'rgba(255, 150, 80, 0)');
    g.fillStyle = ag2;
    g.fillRect(0, 0, LW, LH);
    var bl = g.createLinearGradient(0, 0, BW * 0.4, 0);
    bl.addColorStop(0, 'rgba(8, 2, 0, .55)');
    bl.addColorStop(1, 'rgba(8, 2, 0, 0)');
    g.fillStyle = bl;
    g.fillRect(0, 0, BW * 0.4, LH);
    // mép khe: viền tối mảnh (hai cánh khép lại thấy đường khe)
    g.fillStyle = 'rgba(10, 2, 0, .8)';
    g.fillRect(mx - 1, 0, 2, LH);
    return c;
  }

  function lat(c) {
    var o = E.makeCanvas(c.width, c.height);
    var g = o.getContext('2d');
    g.scale(-1, 1);
    g.drawImage(c, -c.width, 0);
    return o;
  }

  /* ── Góc mở của cánh (rad) theo q (giây sau mốc, nhịp gốc). Dương = xoay vào trong (xa người xem). ── */
  function gocCanh(q) {
    if (q < DONG) {
      var p = q / DONG;
      return GOC_MO * (1 - p * p);
    }
    var tau = q - DONG;
    var nay = 2.4 * Math.PI / 180 * Math.exp(-tau / 0.08) * Math.sin(tau / 0.085 * Math.PI);
    return nay + GOC_MO * E.smooth((q - MO0) / (MO1 - MO0));
  }

  /** Vẽ một cánh theo phối cảnh. dir = +1 cánh trái (bản lề x = 0), −1 cánh phải (bản lề x = w). Trả mép trong. */
  function veLa(ctx, s, tex, dir, th, dy) {
    var w = s.w;
    var h = s.h;
    var cx = w / 2;
    var cy = h / 2 + dy;
    var D = s.D;
    var LW = tex.width;
    var xh = dir > 0 ? 0 : w;
    var co = Math.cos(th);
    var si = Math.sin(th);
    var px = [];
    var sc = [];
    for (var i = 0; i <= NC; i++) {
      var uu = i / NC * LW;
      var z = uu * si;
      var k = D / (D + z);
      px.push(cx + (xh + dir * uu * co - cx) * k);
      sc.push(k);
    }
    var sw = LW / NC;
    for (i = 0; i < NC; i++) {
      var x0 = px[i];
      var x1 = px[i + 1];
      var km = (sc[i] + sc[i + 1]) / 2;
      var sx = dir > 0 ? i * sw : LW - (i + 1) * sw;
      var dx = Math.min(x0, x1);
      var dw = Math.abs(x1 - x0) + 0.7;
      if (dw < 0.3) continue;
      ctx.drawImage(tex, sx, 0, sw, h, dx - (dir < 0 ? 0.7 : 0), cy - h / 2 * km, dw, h * km);
    }
    // tối dần khi cánh xoay nghiêng (ít ánh đèn phía trước rọi vào)
    var tg = Math.max(0, si);
    if (tg > 0.01) {
      ctx.fillStyle = 'rgba(10, 3, 2, ' + (0.62 * tg).toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(px[0], cy - h / 2 * sc[0]);
      ctx.lineTo(px[NC], cy - h / 2 * sc[NC]);
      ctx.lineTo(px[NC], cy + h / 2 * sc[NC]);
      ctx.lineTo(px[0], cy + h / 2 * sc[0]);
      ctx.closePath();
      ctx.fill();
    }
    return { x: px[NC], k: sc[NC], cy: cy };
  }

  /** Mặt nạ vùng chữ: 1 ngoài vùng, còn ~lo ở giữa. */
  function matNa(s, x, y, lo) {
    var ex = Math.abs(x - s.w / 2) / s.zx;
    var ey = Math.abs(y - s.h / 2) / s.zy;
    var d = Math.max(ex, ey);
    return lo + (1 - lo) * E.smooth((d - 0.8) / 0.45);
  }

  E.define('hoi-an', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var rand = s.rand;
      var i;
      var day = 0.55 + s.density * 0.75;
      var P = s.portrait
        ? { cx: w / 2, hy: h * 0.45, f: w * 0.7, camY: 7, B: 4.2, Q: 0.7 }
        : { cx: w / 2, hy: h * 0.42, f: h * 0.62, camY: 7, B: 6, Q: 0.7 };
      s.P = P;
      s.zx = s.portrait ? 0.42 * w : 0.3 * w;
      s.zy = s.portrait ? 0.22 * h : 0.28 * h;
      P.chamSang = E.glow(32, [[0, 'rgba(255, 200, 130, .9)'], [0.4, 'rgba(255, 160, 90, .3)'], [1, 'rgba(255, 140, 70, 0)']]);

      // ── hai dãy phố ──
      var nha = [];
      var zNear = P.B * P.f / P.cx * 0.55;
      [-1, 1].forEach(function (side) {
        var z = zNear;
        while (z < 70) {
          var L = 2.3 + rand() * 1.8;
          var he = 4.3 + rand() * 1.4;
          var H = { side: side, z1: z, z2: z + L, he: he, bancong: rand() < 0.45 };
          H.tuong = [[176, 128, 50], [190, 142, 58], [160, 112, 46], [182, 120, 64], [170, 136, 70]][rand() * 5 | 0];
          H.tuong = mul(H.tuong, 0.6);
          H.ngoi = mul([[86, 38, 28], [96, 46, 30], [74, 34, 30]][rand() * 3 | 0], 0.8);
          H.chop = rand() < 0.55 ? [30, 74, 70] : [70, 38, 22];
          H.reu = [];
          for (i = 0; i < 4; i++) H.reu.push({ z: rand(), d: rand(), r: 0.2 + rand() * 0.4 });
          H.o = [];
          for (i = 0; i < 9; i++) H.o.push({ z: rand(), y: rand(), r: 0.15 + rand() * 0.45, toi: rand() < 0.6 });
          H.tret = [];
          var nt = Math.max(1, Math.floor(L / 1.15));
          for (i = 0; i < nt; i++) H.tret.push({ z: L * (i + 0.5) / nt, mo: rand() < 0.68, k: rand() });
          H.lau = [];
          var nl = Math.max(1, Math.floor(L / 1.4));
          for (i = 0; i < nl; i++) H.lau.push({ z: L * (i + 0.5) / nl, k: rand() });
          if (z > 6.5 && rand() < 0.5) {
            H.hoa = [];
            var gocHoa = rand() * 0.6;
            var nh = 50 + (rand() * 40 | 0);
            for (i = 0; i < nh; i++) {
              var la = rand() < 0.3;
              var t2 = rand();
              H.hoa.push({ z: gocHoa + t2 * 0.45, y: he - 0.1 - Math.pow(rand(), 1.6) * (1.9 + t2 * 0.8), d: rand(), r: 0.05 + rand() * 0.08, la: la,
                mau: mul([230, 50 + rand() * 50, 140], 0.55 + rand() * 0.45) });
            }
            H.hoa.sort(function (a, b) { return a.d < b.d ? 1 : -1; });
          }
          nha.push(H);
          z += L;
        }
      });
      // xa trước, gần sau → vẽ ngược danh sách sắp theo z tăng dần
      nha.sort(function (a, b) { return a.z1 - b.z1; });
      s.nha = nha;

      // dãy mái + cây phía sau
      function dungSau() {
        var ds = [];
        var z = zNear * 0.8;
        while (z < 80) {
          var cay = rand() < 0.35;
          var D = { z: z, L: 2 + rand() * 3, dx: 3 + rand() * 1.5, h: cay ? 8 + rand() * 3.5 : 5.6 + rand() * 1.6, cay: cay, den: rand() < 0.4 };
          if (cay) {
            D.tan = [];
            for (i = 0; i < 14; i++) D.tan.push({ x: (rand() - 0.3) * 2.4, y: D.h * (0.6 + rand() * 0.4), z: (rand() - 0.5) * 1.6, r: 0.6 + rand() * 0.9, s: rand() });
          }
          ds.push(D);
          z += cay ? 1.5 + rand() * 2 : D.L;
        }
        return ds;
      }
      s.sauT = dungSau();
      s.sauP = dungSau();

      s.nen = SAC.map(function (pal) { return dungNen(s, P, pal); });
      s.tan = dungTan(s);

      // ── đèn lồng: sprite 4 màu × 3 sắc + quầng ──
      var RS = Math.max(10, Math.round(u * 2.4));
      s.denAnh = SAC.map(function (pal) { return pal.den.map(function (c) { return dungDen(RS, c); }); });
      s.quang = SAC.map(function (pal) {
        return pal.den.map(function (c) {
          return E.glow(Math.max(16, RS * 2.2), [[0, rgb(c, 0.55)], [0.3, rgb(c, 0.2)], [1, rgb(c, 0)]]);
        });
      });
      s.RS = RS;

      // đèn treo dưới mái hai dãy phố (3D)
      var dm = [];
      for (i = 0; i < nha.length; i++) {
        var H = nha[i];
        if (H.z1 > 42) continue;
        var nd = 1 + (rand() < 0.55 ? 1 : 0);
        for (var k = 0; k < nd; k++) {
          var zl = H.z1 + (H.z2 - H.z1) * (k + 0.5) / nd + (rand() - 0.5) * 0.4;
          var X = H.side * (P.B - 0.38);
          var Y = H.he - 0.2;
          var p = pr(P, X, Y, zl);
          var kk = P.f / zl;
          var R = 0.3 * kk;
          if (p[0] < -R * 2 || p[0] > w + R * 2 || p[1] > h + R * 3) continue;
          var refl = pr(P, X, -Y + 0.35, zl);
          var nuoc = pr(P, X + H.side * 0.0, 0, zl);
          dm.push({ x: p[0], y: p[1], R: R, ci: rand() * 4 | 0, sp: 0.9 + rand() * 0.9, ph: rand() * TAU, a: 0.05 + rand() * 0.06,
            fog: fogK(zl), mn: matNa(s, p[0], p[1] + R * 1.3, 0.22), rx: refl[0], ry: refl[1], ny: nuoc[1], kk: kk });
        }
      }
      // xa vẽ trước
      dm.sort(function (a, b) { return a.R - b.R; });
      s.dm = dm;

      // dây đèn giăng ngang (toạ độ màn): [x đầu, y đầu, x cuối, y cuối, x võng, y võng, tỉ lệ]
      var dayDen = s.portrait
        ? [[-0.05, 0.155, 1.05, 0.17, 0.62, 0.215, 0.62], [-0.06, 0.05, 1.06, 0.035, 0.38, 0.155, 0.86], [-0.1, -0.03, 1.1, -0.03, 0.52, 0.08, 1.2]]
        : [[0.4, -0.04, 1.03, 0.04, 0.8, 0.165, 0.74], [-0.03, 0.03, 0.6, -0.04, 0.2, 0.155, 0.8], [-0.06, -0.05, 1.06, -0.05, 0.5, 0.095, 1.18]];
      s.day = dayDen.map(function (D, di) {
        var x0 = D[0] * w;
        var y0 = D[1] * h;
        var x1 = D[2] * w;
        var y1 = D[3] * h;
        var xm = D[4] * w;
        var ym = D[5] * h;
        var sc = D[6] * (s.portrait ? 1.05 : 1);
        var day2 = { x0: x0, y0: y0, x1: x1, y1: y1, xm: xm, ym: ym, sc: sc, ph: rand() * TAU, den: [] };
        var buoc = RS * 2.25 * sc;
        for (var x = x0 + buoc * 0.6; x < x1 - buoc * 0.3; x += buoc * (0.9 + rand() * 0.25)) {
          day2.den.push({ x: x, ci: rand() * 4 | 0, sp: 1.1 + rand() * 0.8, ph: rand() * TAU, a: 0.06 + rand() * 0.07,
            treo: (0.15 + rand() * 0.6) * RS * sc, fl: rand() * TAU, to: 0.85 + rand() * 0.3 });
        }
        void di;
        return day2;
      });

      // vệt sáng gợn mặt sông: cột dưới các đèn dây gần + vệt lấp lánh rải trên nước
      var vet = [];
      var yN = s.portrait ? 0.76 * h : 0.8 * h;
      for (var dk = 1; dk < s.day.length; dk++) {
        var dd = s.day[dk];
        for (i = 0; i < dd.den.length; i++) {
          var D0 = dd.den[i];
          var nv = Math.round((8 + rand() * 6) * day);
          for (k = 0; k < nv; k++) {
            var yy = yN + Math.pow(rand(), 0.9) * (h - yN) * 1.02;
            var xa = (yy - P.hy) / (h - P.hy);
            vet.push({ x: D0.x + (rand() - 0.5) * RS * dd.sc * 0.8 * (0.6 + xa), y: yy, ci: D0.ci, sp: 1.5 + rand() * 2.5, ph: rand() * TAU,
              dai: RS * dd.sc * (0.35 + rand() * 0.6) * (0.5 + xa), day: dk, gi: i });
          }
        }
      }
      s.vet = vet;
      s.yN = yN;

      // đèn hoa đăng trôi trên sông
      var zDay = P.camY * P.f / (h - P.hy);
      s.hd = [];
      var nhd = Math.round(7 * day);
      for (i = 0; i < nhd; i++) {
        s.hd.push({ X: (rand() * 2 - 1) * P.B * 0.72, ph: rand(), v: 0.28 + rand() * 0.18, bp: rand() * TAU });
      }
      s.hdZ = [zDay * 0.82, 34];
      s.hdAnh = E.glow(24, [[0, 'rgba(255, 236, 190, 1)'], [0.18, 'rgba(255, 186, 100, .55)'], [0.5, 'rgba(255, 130, 60, .14)'], [1, 'rgba(255, 120, 50, 0)']]);

      // ── cửa gỗ ──
      var CHONG = Math.max(4, Math.round(w * 0.006));
      var LW = Math.ceil(w / 2) + CHONG;
      s.canhT = dungCanh(s, LW, h);
      s.canhP = lat(s.canhT);
      s.D = w * 1.4;
      s.bui = [];
      var nb = Math.round(160 * day);
      for (i = 0; i < nb; i++) {
        var kieu = rand();
        var b = { ph: rand() * TAU, r: 0.6 + Math.pow(rand(), 3) * 2.6, sang: rand() };
        if (kieu < 0.55) { b.x = w / 2 + (rand() - 0.5) * u * 1.2; b.y = rand() * h; b.vx = (rand() < 0.5 ? -1 : 1) * (0.5 + rand() * 2.2) * u * 6; b.vy = (rand() - 0.5) * u * 3; }
        else if (kieu < 0.78) { b.x = rand() * w; b.y = -u; b.vx = (rand() - 0.5) * u * 4; b.vy = (0.6 + rand() * 1.6) * u * 5; }
        else { b.x = rand() * w; b.y = h + u; b.vx = (rand() - 0.5) * u * 4; b.vy = -(0.4 + rand() * 1.4) * u * 5; }
        b.troi = (rand() - 0.5) * u * 1.2;
        s.bui.push(b);
      }
      s.buiAnh = [E.glow(8, [[0, 'rgba(255, 236, 190, 1)'], [0.35, 'rgba(255, 200, 130, .5)'], [1, 'rgba(255, 170, 90, 0)']]),
        E.glow(8, [[0, 'rgba(230, 160, 110, 1)'], [0.35, 'rgba(200, 120, 80, .45)'], [1, 'rgba(180, 100, 60, 0)']])];
      s.tia = [];
      for (i = 0; i < 11; i++) s.tia.push({ a: (rand() - 0.5) * 1.5 + (i % 2 ? Math.PI : 0), r: 0.03 + rand() * 0.06, al: 0.5 + rand() * 0.5 });
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var P = s.P;
      var i;
      var k;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var bur = Math.min(1, s.burst);

      // sắc đang hiện: mỗi mốc đã sập kín cửa (q ≥ DONG) đổi một sắc
      var n = 0;
      var bung = 0;
      for (i = 0; i < drops.length; i++) {
        var q0 = t - drops[i];
        if (q0 >= DONG) n++;
        // đèn sắc mới bừng sáng một nhịp sau khi cửa mở
        if (q0 > MO0 && q0 < HET + 0.8) bung = Math.max(bung, E.smooth((q0 - MO0) / 0.4) * E.smooth((HET + 0.8 - q0) / 0.9));
      }
      var sac = (goc + n + 2) % SAC.length;   // +2: cảnh đầu (sau mốc mở màn) là đỏ-vàng
      var anh = s.denAnh[sac];
      var qg = s.quang[sac];
      var mau = SAC[sac].den;

      ctx.drawImage(s.nen[sac], 0, 0);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // ── mặt sông: vệt lấp lánh dưới các dây đèn ──
      for (i = 0; i < s.vet.length; i++) {
        var V = s.vet[i];
        var lap = Math.pow(0.5 + 0.5 * Math.sin(t * V.sp + V.ph), 3);
        var gx = V.x + Math.sin(t * 0.9 + V.y * 0.05) * u * 0.5;
        var al = (0.04 + 0.42 * lap) * (1 + bung * 0.5);
        ctx.globalAlpha = Math.min(1, al);
        ctx.fillStyle = rgb(mix(mau[V.ci], [255, 240, 210], 0.3));
        ctx.fillRect(gx - V.dai / 2, V.y, V.dai, Math.max(1, u * 0.12));
      }
      // ── cột phản chiếu đèn hai bờ ──
      for (i = 0; i < s.dm.length; i++) {
        var M = s.dm[i];
        if (M.ry > h + M.R * 4 || M.R < 0.6) continue;
        var top = Math.max(M.ny, M.ry - M.R * 3);
        var bot = Math.min(h, M.ry + M.R * 5);
        if (bot <= top) continue;
        var so = Math.max(3, Math.min(12, Math.round((bot - top) / Math.max(2, M.R * 0.5))));
        var am = (1 - M.fog * 0.8) * matNa(s, M.rx, (top + bot) / 2, 0.25);
        ctx.fillStyle = rgb(mix(mau[M.ci], [255, 230, 200], 0.25));
        for (k = 0; k < so; k++) {
          var yk = top + (bot - top) * (k + 0.5) / so;
          var gn = Math.sin(t * 1.7 + yk * 0.11 + M.ph) * M.R * 0.6;
          var wv = M.R * (0.5 + 0.9 * (0.5 + 0.5 * Math.sin(t * 2.3 + k * 1.9 + M.ph)));
          var gan = 1 - Math.abs(yk - M.ry) / (bot - top + 1);
          ctx.globalAlpha = Math.min(1, 0.45 * am * gan * (1 + bung * 0.5));
          ctx.fillRect(M.rx + gn - wv / 2, yk, wv, Math.max(1, M.R * 0.16));
        }
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── đèn hoa đăng ──
      var zA = s.hdZ[0];
      var zB = s.hdZ[1];
      var LZ = zB - zA;
      for (i = 0; i < s.hd.length; i++) {
        var HD = s.hd[i];
        var zt = zB - (((t * HD.v + HD.ph * LZ) % LZ) + LZ) % LZ;
        var bao = E.smooth((zB - zt) / 5) * E.smooth((zt - zA) / 1.6);
        if (bao < 0.01) continue;
        var ph = pr(P, HD.X + Math.sin(t * 0.21 + HD.bp) * 0.25, 0.05 + Math.sin(t * 1.3 + HD.bp) * 0.03, zt);
        var kk = P.f / zt;
        var mn = matNa(s, ph[0], ph[1], 0.0);
        var a2 = bao * mn;
        if (a2 < 0.01) continue;
        var gr = 0.9 * kk;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.85 * a2 * (0.9 + 0.1 * Math.sin(t * 7 + HD.bp));
        ctx.drawImage(s.hdAnh, ph[0] - gr, ph[1] - gr * 0.9, gr * 2, gr * 2);
        // vệt phản chiếu
        ctx.globalAlpha = 0.35 * a2;
        ctx.drawImage(s.hdAnh, ph[0] - gr * 0.35, ph[1], gr * 0.7, gr * 2.2);
        ctx.restore();
        // đài sen: cánh hồng
        var rr = 0.2 * kk;
        if (rr > 1.2) {
          ctx.globalAlpha = a2;
          ctx.fillStyle = '#d24a6e';
          for (k = -2; k <= 2; k++) {
            ctx.beginPath();
            ctx.ellipse(ph[0] + k * rr * 0.42, ph[1] - rr * 0.15 * (2 - Math.abs(k)) * 0.4, rr * 0.32, rr * 0.55, k * 0.35, 0, TAU);
            ctx.fill();
          }
          ctx.fillStyle = '#ffe6a8';
          ctx.beginPath();
          ctx.ellipse(ph[0], ph[1] - rr * 0.55, rr * 0.13, rr * 0.28, 0, 0, TAU);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // ── đèn dưới mái hai dãy phố ──
      var RS = s.RS;
      for (i = 0; i < s.dm.length; i++) {
        var Dm = s.dm[i];
        var sc = Dm.R / RS;
        var am2 = Dm.mn * (1 - Dm.fog * 0.75);
        var nhip = 0.85 + 0.15 * Math.sin(t * 1.3 + Dm.ph * 3);
        var qr = qg[Dm.ci].width / 2 * sc * 1.1;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(1, 0.75 * am2 * nhip * (1 + bung * 0.6));
        ctx.drawImage(qg[Dm.ci], Dm.x - qr, Dm.y + Dm.R * 1.3 - qr, qr * 2, qr * 2);
        ctx.restore();
        if (Dm.R < 1.6) continue;
        var img = anh[Dm.ci];
        ctx.save();
        ctx.translate(Dm.x, Dm.y);
        ctx.rotate(Dm.a * Math.sin(t * Dm.sp + Dm.ph));
        ctx.globalAlpha = Math.min(1, 0.25 + 0.75 * am2);
        ctx.drawImage(img, -img.width / 2 * sc, 0, img.width * sc, img.height * sc);
        ctx.restore();
      }

      // ── dây đèn lồng giăng ngang ──
      for (var di = 0; di < s.day.length; di++) {
        var Dy = s.day[di];
        var nhun = Math.sin(t * 0.55 + Dy.ph) * u * 0.35 * Dy.sc;
        var lech = Math.sin(t * 0.37 + Dy.ph * 1.7) * u * 0.25 * Dy.sc;
        // độ võng: parabol qua hai đầu và điểm võng (xm, ym) — hai nửa riêng
        var yDay = function (x) {
          var a;
          if (x < Dy.xm) {
            a = (Dy.xm - x) / (Dy.xm - Dy.x0);
            return Dy.ym + (Dy.y0 - Dy.ym) * a * a + nhun * (1 - a * a);
          }
          a = (x - Dy.xm) / (Dy.x1 - Dy.xm);
          return Dy.ym + (Dy.y1 - Dy.ym) * a * a + nhun * (1 - a * a);
        };
        ctx.strokeStyle = 'rgba(28, 16, 14, .95)';
        ctx.lineWidth = Math.max(1, u * 0.12 * Dy.sc);
        ctx.beginPath();
        for (k = 0; k <= 40; k++) {
          var xk = Dy.x0 + (Dy.x1 - Dy.x0) * k / 40;
          var yk2 = yDay(xk);
          if (k === 0) ctx.moveTo(xk + lech * 0, yk2); else ctx.lineTo(xk, yk2);
        }
        ctx.stroke();
        var scD = Dy.sc;
        // quầng trước (cộng sáng), rồi thân đèn
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (k = 0; k < Dy.den.length; k++) {
          var Dn = Dy.den[k];
          var ay = yDay(Dn.x) + Dn.treo;
          var goc2 = Dn.a * Math.sin(t * Dn.sp + Dn.ph);
          var cxl = Dn.x - Math.sin(goc2) * RS * 1.3 * scD;
          var cyl = ay + Math.cos(goc2) * RS * 1.3 * scD;
          var mk = matNa(s, cxl, cyl, 0.3);
          var nh2 = 0.82 + 0.18 * Math.sin(t * 1.1 + Dn.fl);
          var qr2 = qg[Dn.ci].width / 2 * scD * Dn.to;
          ctx.globalAlpha = Math.min(1, 0.8 * nh2 * mk * (1 + bung * 0.7));
          ctx.drawImage(qg[Dn.ci], cxl - qr2, cyl - qr2, qr2 * 2, qr2 * 2);
        }
        ctx.restore();
        for (k = 0; k < Dy.den.length; k++) {
          var Dn2 = Dy.den[k];
          var ay2 = yDay(Dn2.x);
          var sc2 = scD * Dn2.to;
          var img2 = anh[Dn2.ci];
          // dây treo
          ctx.strokeStyle = 'rgba(28, 16, 14, .9)';
          ctx.lineWidth = Math.max(0.8, u * 0.07 * scD);
          var goc3 = Dn2.a * Math.sin(t * Dn2.sp + Dn2.ph);
          ctx.beginPath();
          ctx.moveTo(Dn2.x, ay2);
          ctx.lineTo(Dn2.x - Math.sin(goc3) * Dn2.treo, ay2 + Math.cos(goc3) * Dn2.treo);
          ctx.stroke();
          ctx.save();
          ctx.translate(Dn2.x - Math.sin(goc3) * Dn2.treo, ay2 + Math.cos(goc3) * Dn2.treo);
          ctx.rotate(goc3);
          ctx.globalAlpha = Math.min(1, 0.55 + 0.45 * matNa(s, Dn2.x, ay2, 0.5));
          ctx.drawImage(img2, -img2.width / 2 * sc2, 0, img2.width * sc2, img2.height * sc2);
          if (bung > 0.01) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 0.35 * bung;
            ctx.drawImage(img2, -img2.width / 2 * sc2, 0, img2.width * sc2, img2.height * sc2);
          }
          ctx.restore();
        }
      }

      ctx.drawImage(s.tan, 0, 0);

      // ── CỬA GỖ PHỐ HỘI: mỗi mốc tự vẽ phần của mình, theo thứ tự (mốc sau đè mốc trước) ──
      for (var j = 0; j < drops.length; j++) {
        var q = t - drops[j];
        if (q <= 0 || q >= HET) continue;
        var th = gocCanh(q);
        var hien = E.smooth(q / 0.13) * E.smooth((1.52 - q) / 0.36);
        var tau = q - DONG;
        var rung = tau > 0 ? u * 0.45 * bur * Math.exp(-tau / 0.11) * Math.sin(tau / 0.085 * Math.PI) : 0;
        // ánh: khe sáng lúc kín + luồng sáng lúc mở
        var aKhe = E.smooth((q - DONG + 0.06) / 0.16) * (1 - E.smooth((q - MO0 - 0.2) / 0.3));
        var aLuong = E.smooth((q - MO0 + 0.02) / 0.24) * E.smooth((HET - q) / 0.75);

        // bóng đổ cạnh mép cánh lên cảnh phía sau
        var xt = w / 2;
        var xp = w / 2;
        // mép trong của cánh (tính cả khi cánh đã mờ hẳn: dải sáng bám bề rộng khe, đừng để nó co cái rụp)
        var zE = s.canhT.width * Math.sin(th);
        var kE = s.D / (s.D + zE);
        xt = Math.min(w / 2, w / 2 + (s.canhT.width * Math.cos(th) - w / 2) * kE);
        xp = w - xt;
        if (th > 0.02 && hien > 0.01) {
          var bd = Math.sin(Math.min(Math.PI, th * 2)) * 0.45 * hien;
          var bw = w * 0.09;
          var bg1 = ctx.createLinearGradient(xt, 0, xt + bw, 0);
          bg1.addColorStop(0, 'rgba(6, 3, 8, ' + bd.toFixed(3) + ')');
          bg1.addColorStop(1, 'rgba(6, 3, 8, 0)');
          ctx.fillStyle = bg1;
          ctx.fillRect(xt, 0, bw, h);
          var bg2 = ctx.createLinearGradient(xp, 0, xp - bw, 0);
          bg2.addColorStop(0, 'rgba(6, 3, 8, ' + bd.toFixed(3) + ')');
          bg2.addColorStop(1, 'rgba(6, 3, 8, 0)');
          ctx.fillStyle = bg2;
          ctx.fillRect(xp - bw, 0, bw, h);
        }

        // luồng sáng ấm tràn ra từ khe (dưới cánh, để cánh in bóng lên nó)
        if (aLuong * bur > 0.01) {
          var L0 = aLuong * bur;
          var gap = Math.max(0, xp - xt);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          // chùm tia toả ra từ khe
          var R0 = Math.max(w, h) * (0.55 + 0.35 * E.smooth((q - MO0) / 0.6));
          var rg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, R0);
          rg.addColorStop(0, 'rgba(255, 186, 110, ' + (0.15 * L0).toFixed(3) + ')');
          rg.addColorStop(0.3, 'rgba(255, 140, 60, ' + (0.05 * L0).toFixed(3) + ')');
          rg.addColorStop(1, 'rgba(255, 140, 60, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          for (k = 0; k < s.tia.length; k++) {
            var T = s.tia[k];
            var ga = T.a + (q - MO0) * 0.12 * (k % 2 ? 1 : -1);
            var rw = T.r * (1 + E.smooth((q - MO0) / 0.5));
            ctx.moveTo(w / 2, h / 2);
            ctx.lineTo(w / 2 + Math.cos(ga - rw) * R0, h / 2 + Math.sin(ga - rw) * R0);
            ctx.lineTo(w / 2 + Math.cos(ga + rw) * R0, h / 2 + Math.sin(ga + rw) * R0);
            ctx.closePath();
          }
          ctx.fill();
          // dải sáng dọc theo khe, nở theo khe
          var hw = gap * 0.55 + u * 3 + w * 0.12 * E.smooth((q - MO0) / 0.5);
          var lg = ctx.createLinearGradient(w / 2 - hw, 0, w / 2 + hw, 0);
          lg.addColorStop(0, 'rgba(255, 170, 90, 0)');
          lg.addColorStop(0.5, 'rgba(255, 196, 126, ' + (0.32 * L0).toFixed(3) + ')');
          lg.addColorStop(1, 'rgba(255, 170, 90, 0)');
          ctx.fillStyle = lg;
          ctx.fillRect(w / 2 - hw, 0, hw * 2, h);
          ctx.restore();
        }

        // hai cánh
        if (hien > 0.004) {
          ctx.save();
          ctx.globalAlpha = hien;
          var mT = veLa(ctx, s, s.canhT, 1, th, rung);
          var mP = veLa(ctx, s, s.canhP, -1, th, rung);
          ctx.restore();
          // viền sáng mép trong cánh (ánh đèn hắt qua khe) + khe sáng lúc kín
          var aV = Math.max(aKhe * 0.9, aLuong) * bur * hien;
          if (aV > 0.01) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            var hT = h / 2 * mT.k;
            var kw = u * (1.2 + 2.2 * aKhe);
            var kg = ctx.createLinearGradient(w / 2 - kw * 2, 0, w / 2 + kw * 2, 0);
            kg.addColorStop(0, 'rgba(255, 170, 90, 0)');
            kg.addColorStop(0.5, 'rgba(255, 226, 170, ' + (0.85 * aKhe * bur * hien).toFixed(3) + ')');
            kg.addColorStop(1, 'rgba(255, 170, 90, 0)');
            ctx.fillStyle = kg;
            ctx.fillRect(w / 2 - kw * 2, 0, kw * 4, h);
            ctx.strokeStyle = 'rgba(255, 214, 150, ' + (0.8 * aV).toFixed(3) + ')';
            ctx.lineWidth = Math.max(1, u * 0.3);
            ctx.beginPath();
            ctx.moveTo(mT.x, mT.cy - hT);
            ctx.lineTo(mT.x, mT.cy + hT);
            ctx.moveTo(mP.x, mP.cy - hT);
            ctx.lineTo(mP.x, mP.cy + hT);
            ctx.stroke();
            ctx.restore();
          }
        }

        // bụi gỗ: bung ra lúc sập, lơ lửng lấp lánh trong luồng sáng rồi tan
        if (tau > 0 && bur > 0.01) {
          var aB = E.smooth(tau / 0.12) * E.smooth((HET - DONG - 0.05 - tau) / 0.5) * bur;
          if (aB > 0.01) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            var tr = 1 - Math.exp(-tau / 0.28);
            for (i = 0; i < s.bui.length; i++) {
              var Bu = s.bui[i];
              var bx = Bu.x + Bu.vx * 0.28 * tr + Bu.troi * tau + Math.sin(tau * 2 + Bu.ph) * u * 0.3;
              var by = Bu.y + Bu.vy * 0.28 * tr + u * 1.6 * tau * tau;
              var lap2 = 0.5 + 0.5 * Math.sin(tau * (4 + Bu.sang * 6) + Bu.ph);
              var trongSang = 1 + aLuong * 1.5 * Math.exp(-Math.abs(bx - w / 2) / (w * 0.18));
              ctx.globalAlpha = Math.min(1, aB * (0.25 + 0.5 * lap2) * trongSang * (0.4 + Bu.sang * 0.6));
              var br = Bu.r * u * 0.3;
              ctx.drawImage(Bu.sang > 0.6 ? s.buiAnh[0] : s.buiAnh[1], bx - br, by - br, br * 2, br * 2);
            }
            ctx.restore();
          }
        }
      }

      // ── nệm tối nhẹ sau chữ + tối bốn góc ──
      var cx = w / 2;
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * (s.portrait ? 0.32 : 0.36));
      nem.addColorStop(0, 'rgba(10, 8, 22, .3)');
      nem.addColorStop(0.6, 'rgba(10, 8, 22, .12)');
      nem.addColorStop(1, 'rgba(10, 8, 22, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.38, cx, h * 0.5, Math.hypot(w, h) * 0.6);
      vig.addColorStop(0, 'rgba(3, 3, 12, 0)');
      vig.addColorStop(1, 'rgba(3, 3, 12, .5)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
