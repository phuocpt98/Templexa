/*
 * Mẫu cưới "Hoa Anh Đào" (anh-dao) — đợt 10 mẫu màn thông tin cưới 2026-10-27.
 * Mô tả khách thấy (manifest): "Cành anh đào trổ hoa dưới trời đêm, cánh hồng bay; đổi cảnh, gió cuốn bão hoa."
 * (Chuyển cảnh nay là hoa nở mở màn — mô tả trong lib/common.php nên đổi theo, việc của người điều phối.)
 *
 * Tông: trời đêm CHÀM TÍM, trăng mờ có quầng dịu sau một dải mây mỏng; xa xa một rặng đồi có rừng anh đào ửng hồng
 * trong sương. Hai CÀNH ANH ĐÀO nâu đen vươn vào từ hai góc trên (khổ dọc thêm một nhánh nhỏ từ góc dưới), hoa hồng
 * phấn chi chít, hai chiếc ĐÈN LỒNG giấy treo trên cành toả ánh ấm. Chữ trắng hồng (template.css), phông Moon Dance.
 *
 * Nền: cành mọc ĐỆ QUY (nhánh thon dần, khúc khuỷu, né khối chữ) + hoa 5 cánh có nhị — vẽ sẵn MỘT LẦN vào lớp riêng
 * cho từng cành; mỗi khung chỉ xoay cả lớp quanh gốc (ngoài khung) một góc nhỏ → cành đung đưa mà rẻ máy. Cánh hoa
 * (hình giọt có khía ở đầu) rơi chậm, xoay + lật (co bề ngang theo cos), ba lớp độ sâu; lớp gần to và nhoè.
 *
 * CHUYỂN CẢNH = HOA NỞ MỞ MÀN (user 2026-10-28 đổi — bão hoa dải lụa "chưa ấn tượng"):
 *   1. 0 → 0,45 s: một NỤ hiện giữa khung rồi bung thật nhanh thành MỘT bông anh đào 5 cánh KHỔNG LỒ — cánh dài
 *      ~0,72 đường chéo (đầu cánh tràn khỏi mép), phủ kín khung cùng một lớp hồng loang phía sau lấp kẽ cánh. Nhị
 *      dài đầu phấn vàng + hạt phấn phát sáng ở tâm. Cánh vẽ kiểu tranh tay: gradient gốc hồng đậm → mép hồng phấn,
 *      mép mềm (nhoè lúc dựng), gân mảnh, mảng sáng lụa, loang màu nước, hơi trong (alpha 0,94).
 *   2. 0,6 → ~1,3 s: từng cánh (lệch nhau BAY_LECH) văng ra ngoài theo hướng của nó như MÀN SÂN KHẤU MỞ — tăng tốc,
 *      xoay, lật (co bề ngang theo cos), to dần như bay qua ống kính, hơi rơi xuống. Gốc cánh rời tâm nên giữa khung
 *      trống trước ~1,05 s (chữ cảnh mới hiện ~1,0 s). Lớp hồng loang tan cùng lúc.
 *   3. Lộ lại cảnh: loé hồng mềm + MƯA CÁNH nhỏ bung ra từ chỗ cánh lớn rồi rơi chậm, lặng hẳn ~3 s; cành rung rồi
 *      lặng, đèn lồng đánh đu, cành rụng thêm một đợt hoa, cánh rơi thường bị gió đẩy.
 *   Mốc thứ g (đếm từ đầu): lẻ → hoa xoắn mở theo một chiều, cánh văng lần lượt theo chiều kim đồng hồ, gió sang
 *   PHẢI; chẵn → ngược lại. Góc đặt bông hoa cũng lệch theo g. Hai mốc sát nhau: mỗi mốc tự vẽ bông của nó, bông
 *   sau đè bông trước — không nhảy hình.
 * ⚠️ Lúc hoa phủ kín, nệm tối sau chữ được GIẢM theo độ phủ — không thì tâm hoa bị dìm thành mảng xám tím.
 * ⚠️ Sprite cánh khổng lồ dựng ở cỡ ≤ 1100 điểm ảnh rồi phóng — mép mềm sẵn nên phóng không lộ răng cưa.
 *
 * ⚠️ Mọi chuyển động tính THẲNG từ `t` — video xuất ra phải giống hệt màn chiếu. Không cộng dồn qua các khung.
 * ⚠️ Gió đẩy cánh hoa thường là quãng dời CỘNG DỒN theo từng mốc (Σ hướng × A × êm(q)). Mốc rơi khỏi danh sách
 *    `drops` (chỉ giữ 8) thì phần của nó đã xong (=hướng × A) → bù bằng `dropsGone`: các mốc 1..gone có hướng
 *    +,−,+,… nên tổng = (gone lẻ ? A : 0). Thiếu bù là cánh hoa giật ngang khi tới mốc thứ 9.
 * ⚠️ Lớp cành có ĐỆM rộng quanh khung: cành bị cắt ở mép canvas mà xoay thì lộ vết cắt thẳng.
 * ⚠️ Cánh lật dùng setTransform(cos·sx, sin·sx, −sin, cos, x, y) — nhớ trả về ma trận đơn vị trước khi vẽ nệm.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  // User 2026-10-28: chuyển cảnh "hơi nhanh" → chậm lại 1.5 lần (effect-2d dời mốc; mọi hằng số giờ bên dưới vẫn viết
  // theo nhịp gốc 1.4 s). Chữ cảnh mới hiện ở 0.72 × DROP × CHAM ≈ 1.5 s sau mốc.
  var CHAM = 1.5;
  var BAO = 5.2;        // cành / đèn lặng hẳn sau chừng ấy giây
  var NO = 0.45;        // nụ bung thành hoa khổng lồ trong chừng ấy giây
  var BAY0 = 0.6;       // cánh khổng lồ đầu tiên bắt đầu văng ra
  var BAY_LECH = 0.04;  // mỗi cánh sau văng muộn hơn chừng ấy
  var BAY = 0.58;       // một cánh văng khỏi khung trong chừng ấy giây
  var MUA = 3.1;        // mưa cánh nhỏ lặng hẳn ở giây này (tính từ mốc)
  var SO_MUA = 280;     // cánh nhỏ trong mưa (nhân density)
  var SO_RUNG = 70;     // hoa rụng thêm từ cành khi rung

  /* Bảng màu hoa: [nhuỵ đậm, gần nhuỵ, giữa cánh, mép cánh] */
  var HOA = [
    ['#c9406e', '#ec8fae', '#ffd2df', '#fff1f5'],
    ['#b8355f', '#e57a9c', '#ffbfd1', '#ffe2ea'],
    ['#d65c86', '#f6b3c7', '#ffe6ee', '#ffffff']
  ];
  /* Màu cánh rơi: [gốc, đầu] */
  var CANH = [
    ['rgba(232, 118, 156, 1)', 'rgba(255, 226, 234, 1)'],
    ['rgba(244, 152, 182, 1)', 'rgba(255, 240, 245, 1)'],
    ['rgba(214, 92, 134, 1)', 'rgba(255, 206, 222, 1)']
  ];

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  /* ── Vùng chữ (ngang / dọc) — cành, đèn, đốm sáng không được lấn vào lúc yên ── */
  function trongChu(s, x, y, dem) {
    dem = dem || 0;
    if (s.portrait) return Math.abs(x - 0.5 * s.w) < 0.42 * s.w + dem && Math.abs(y - 0.5 * s.h) < 0.22 * s.h + dem;
    return Math.abs(x - 0.5 * s.w) < 0.3 * s.w + dem && Math.abs(y - 0.5 * s.h) < 0.28 * s.h + dem;
  }

  /** Vòm tránh chữ cho CÀNH: siêu elip (mũ 4) bao vùng chữ, mép xô lệch ngẫu nhiên — tán hoa ôm thành vòm cong
      tự nhiên quanh chữ thay vì bị xén thẳng theo hình chữ nhật. */
  function vomChu(s, x, y, r) {
    var ax = (s.portrait ? 0.47 : 0.33) * s.w;
    var ay = (s.portrait ? 0.25 : 0.31) * s.h;
    var dx = (x - 0.5 * s.w) / ax;
    var dy = (y - 0.5 * s.h) / ay;
    return dx * dx * dx * dx + dy * dy * dy * dy < 1 + r * 0.5;
  }

  /** Mức che vùng chữ 0..1 (mềm) — cánh hoa yên đi qua chữ thì mờ bớt. */
  function phuChu(s, x, y) {
    var ax = s.portrait ? 0.42 : 0.3;
    var ay = s.portrait ? 0.22 : 0.28;
    var dx = Math.abs(x - 0.5 * s.w) / (ax * s.w);
    var dy = Math.abs(y - 0.5 * s.h) / (ay * s.h);
    return E.smooth((1.25 - Math.max(dx, dy)) / 0.35);
  }

  /* ── Hình cánh hoa: gốc ở (0,0), đầu hướng lên (0,−L), có khía chữ V nhỏ ở đầu ── */
  function canhPath(g, L, bo) {
    bo = bo || 1;
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-0.42 * L * bo, -0.22 * L, -0.6 * L * bo, -0.78 * L, -0.2 * L * bo, -0.98 * L);
    g.quadraticCurveTo(-0.07 * L * bo, -1.0 * L, 0, -0.86 * L);
    g.quadraticCurveTo(0.07 * L * bo, -1.0 * L, 0.2 * L * bo, -0.98 * L);
    g.bezierCurveTo(0.6 * L * bo, -0.78 * L, 0.42 * L * bo, -0.22 * L, 0, 0);
    g.closePath();
  }

  /** Hoa nở 5 cánh có nhị (R = bán kính, điểm ảnh của sprite). */
  function veHoa(R, mau, rand) {
    var c = E.makeCanvas(R * 2 + 4, R * 2 + 4);
    var g = c.getContext('2d');
    g.translate(R + 2, R + 2);
    var gr = g.createRadialGradient(0, 0, 0, 0, 0, R);
    gr.addColorStop(0, mau[0]);
    gr.addColorStop(0.2, mau[1]);
    gr.addColorStop(0.62, mau[2]);
    gr.addColorStop(1, mau[3]);
    var lech = rand() * TAU;
    for (var p = 0; p < 5; p++) {
      g.save();
      g.rotate(lech + p * TAU / 5 + (rand() - 0.5) * 0.18);
      canhPath(g, R * (0.92 + rand() * 0.08), 1);
      g.fillStyle = gr;
      g.fill();
      g.lineWidth = Math.max(0.6, R * 0.03);
      g.strokeStyle = 'rgba(196, 92, 132, .3)';
      g.stroke();
      // gân giữa cánh rất mờ
      g.beginPath();
      g.moveTo(0, -R * 0.15);
      g.lineTo(0, -R * 0.7);
      g.strokeStyle = 'rgba(214, 120, 156, .18)';
      g.stroke();
      g.restore();
    }
    // nhuỵ đỏ hồng
    var nh = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.32);
    nh.addColorStop(0, 'rgba(150, 30, 74, .85)');
    nh.addColorStop(1, 'rgba(200, 70, 110, 0)');
    g.fillStyle = nh;
    g.beginPath();
    g.arc(0, 0, R * 0.32, 0, TAU);
    g.fill();
    // nhị: sợi mảnh + đầu phấn vàng kem
    var so = 13;
    for (var k = 0; k < so; k++) {
      var a = k / so * TAU + rand() * 0.3;
      var d = R * (0.3 + rand() * 0.16);
      g.strokeStyle = 'rgba(236, 150, 178, .85)';
      g.lineWidth = Math.max(0.6, R * 0.028);
      g.beginPath();
      g.moveTo(Math.cos(a) * R * 0.06, Math.sin(a) * R * 0.06);
      g.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      g.stroke();
      g.fillStyle = '#ffe3a0';
      g.beginPath();
      g.arc(Math.cos(a) * d, Math.sin(a) * d, Math.max(0.7, R * 0.05), 0, TAU);
      g.fill();
    }
    return c;
  }

  /** Nụ / hoa hé: ba cánh khép, hướng lên trên (khi đặt thì xoay theo hướng nhánh). */
  function veNu(R, mau) {
    var c = E.makeCanvas(R * 2 + 4, R * 2 + 4);
    var g = c.getContext('2d');
    g.translate(R + 2, R * 1.7);
    var gr = g.createLinearGradient(0, 0, 0, -R * 1.4);
    gr.addColorStop(0, mau[0]);
    gr.addColorStop(0.5, mau[1]);
    gr.addColorStop(1, mau[2]);
    [-0.42, 0.42, 0].forEach(function (a) {
      g.save();
      g.rotate(a);
      canhPath(g, R * 1.3, 0.62);
      g.fillStyle = gr;
      g.fill();
      g.strokeStyle = 'rgba(170, 60, 100, .3)';
      g.lineWidth = Math.max(0.6, R * 0.04);
      g.stroke();
      g.restore();
    });
    // đài hoa nâu đỏ
    g.fillStyle = 'rgba(90, 30, 40, .9)';
    g.beginPath();
    g.ellipse(0, -R * 0.05, R * 0.22, R * 0.14, 0, 0, TAU);
    g.fill();
    return c;
  }

  /** Cánh rơi (sprite vuông 2R, tâm ở giữa). mo = độ nhoè (lớp gần). */
  function veCanh(R, mau, mo) {
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    if (mo && 'filter' in g) g.filter = 'blur(' + mo + 'px)';
    g.translate(R, R + R * 0.62);
    var L = R * 1.24;
    var gr = g.createLinearGradient(0, 0, 0, -L);
    gr.addColorStop(0, mau[0]);
    gr.addColorStop(0.55, mau[1]);
    gr.addColorStop(1, mau[1]);
    canhPath(g, L, 0.95);
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = 'rgba(255, 255, 255, .25)';
    g.lineWidth = Math.max(0.5, R * 0.04);
    g.beginPath();
    g.moveTo(0, -L * 0.1);
    g.quadraticCurveTo(L * 0.05, -L * 0.45, 0, -L * 0.75);
    g.stroke();
    return c;
  }

  /** Đèn lồng giấy (sprite, tâm thân đèn ở giữa); móc treo ở trên. */
  function veDen(R) {
    var c = E.makeCanvas(R * 2.4, R * 3.2);
    var g = c.getContext('2d');
    var cx = R * 1.2;
    var cy = R * 1.6;
    var rx = R * 0.95;
    var ry = R * 1.15;
    var gr = g.createRadialGradient(cx, cy - ry * 0.1, 0, cx, cy, rx * 1.15);
    gr.addColorStop(0, '#fff2c6');
    gr.addColorStop(0.35, '#ffc27a');
    gr.addColorStop(0.8, '#e0603e');
    gr.addColorStop(1, '#9c2f2c');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    g.fill();
    // nan tre dọc
    g.strokeStyle = 'rgba(130, 40, 30, .35)';
    g.lineWidth = Math.max(0.6, R * 0.05);
    for (var k = -2; k <= 2; k++) {
      g.beginPath();
      g.ellipse(cx, cy, Math.abs(k) * rx * 0.33 + 0.01, ry, 0, -Math.PI / 2, Math.PI / 2, k < 0);
      g.stroke();
    }
    // nắp + đế gỗ sẫm
    g.fillStyle = '#3a1a18';
    g.fillRect(cx - rx * 0.45, cy - ry - R * 0.16, rx * 0.9, R * 0.22);
    g.fillRect(cx - rx * 0.45, cy + ry - R * 0.06, rx * 0.9, R * 0.22);
    // tua đỏ bên dưới
    g.strokeStyle = 'rgba(200, 50, 50, .85)';
    g.lineWidth = Math.max(0.6, R * 0.05);
    for (var j = -2; j <= 2; j++) {
      g.beginPath();
      g.moveTo(cx + j * R * 0.07, cy + ry + R * 0.14);
      g.lineTo(cx + j * R * 0.09, cy + ry + R * 0.45);
      g.stroke();
    }
    return c;
  }

  /* ── Nền tĩnh: trời, sao, trăng, mây, đồi rừng anh đào xa, sương hồng ── */
  function veNen(s, rand) {
    var w = s.w;
    var h = s.h;
    var c = E.makeCanvas(w, h);
    var g = c.getContext('2d');
    var tr = g.createLinearGradient(0, 0, 0, h);
    tr.addColorStop(0, '#07061a');
    tr.addColorStop(0.35, '#130f31');
    tr.addColorStop(0.68, '#2a1b4c');
    tr.addColorStop(0.88, '#3e2258');
    tr.addColorStop(1, '#2a1640');
    g.fillStyle = tr;
    g.fillRect(0, 0, w, h);

    // bụi sao mờ, thưa dần xuống dưới
    var so = Math.round((s.portrait ? 700 : 900) * (0.55 + s.density * 0.75));
    for (var i = 0; i < so; i++) {
      var y = Math.pow(rand(), 1.4) * h * 0.75;
      var m = Math.pow(rand(), 3);
      g.fillStyle = 'rgba(' + (rand() < 0.3 ? '255, 214, 228' : '236, 232, 255') + ', ' + ((0.08 + m * 0.6) * (1 - y / h)).toFixed(3) + ')';
      g.fillRect(Math.floor(rand() * w), Math.floor(y), 1, 1);
    }

    // trăng mờ + quầng
    var mx = s.trang.x;
    var my = s.trang.y;
    var R = s.trang.r;
    var qu = g.createRadialGradient(mx, my, R * 0.6, mx, my, R * 7);
    qu.addColorStop(0, 'rgba(255, 214, 230, .32)');
    qu.addColorStop(0.25, 'rgba(220, 170, 220, .12)');
    qu.addColorStop(1, 'rgba(160, 120, 210, 0)');
    g.fillStyle = qu;
    g.fillRect(0, 0, w, h);
    var dia = g.createRadialGradient(mx - R * 0.25, my - R * 0.25, 0, mx, my, R);
    dia.addColorStop(0, '#fff8f2');
    dia.addColorStop(0.7, '#f7e4e6');
    dia.addColorStop(1, '#e9cbd6');
    g.fillStyle = dia;
    g.beginPath();
    g.arc(mx, my, R, 0, TAU);
    g.fill();
    // vết mặt trăng mờ
    for (var k = 0; k < 9; k++) {
      var a = rand() * TAU;
      var d = rand() * R * 0.65;
      g.fillStyle = 'rgba(214, 180, 200, ' + (0.06 + rand() * 0.08).toFixed(3) + ')';
      g.beginPath();
      g.arc(mx + Math.cos(a) * d, my + Math.sin(a) * d, R * (0.12 + rand() * 0.2), 0, TAU);
      g.fill();
    }

    // dải mây mỏng tím chàm (một dải vắt ngang trăng) — elip gradient, không dùng màu gần trắng
    function may(x, y, rx, ry, al, mau) {
      g.save();
      g.translate(x, y);
      g.scale(1, ry / rx);
      var mg = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      mg.addColorStop(0, 'rgba(' + mau + ', ' + al + ')');
      mg.addColorStop(0.6, 'rgba(' + mau + ', ' + (al * 0.4).toFixed(3) + ')');
      mg.addColorStop(1, 'rgba(' + mau + ', 0)');
      g.fillStyle = mg;
      g.fillRect(-rx, -rx, rx * 2, rx * 2);
      g.restore();
    }
    may(mx - R * 0.5, my + R * 0.4, R * 4.2, R * 0.5, 0.38, '52, 34, 92');
    may(mx + R * 2.2, my + R * 1.4, R * 5, R * 0.5, 0.35, '58, 38, 96');
    may(w * 0.22, h * (s.portrait ? 0.3 : 0.36), w * 0.3, h * 0.03, 0.3, '70, 44, 110');
    may(w * 0.78, h * (s.portrait ? 0.62 : 0.6), w * 0.32, h * 0.03, 0.25, '80, 48, 118');

    // sương hồng sát chân trời
    var HZ = h * (s.portrait ? 0.86 : 0.8);
    var su = g.createLinearGradient(0, HZ - h * 0.2, 0, h);
    su.addColorStop(0, 'rgba(255, 140, 190, 0)');
    su.addColorStop(0.55, 'rgba(255, 140, 190, .14)');
    su.addColorStop(1, 'rgba(120, 60, 120, .1)');
    g.fillStyle = su;
    g.fillRect(0, HZ - h * 0.2, w, h);

    // rặng đồi xa + rừng anh đào ửng hồng trên sườn + rặng gần sẫm hơn
    function ren(y0, bien, seed) {
      var pts = [];
      for (var x = 0; x <= 1.0001; x += 0.01) {
        var v = Math.sin(x * 5.3 + seed) * 0.5 + Math.sin(x * 11.7 + seed * 2.1) * 0.25 + Math.sin(x * 23 + seed * 3.3) * 0.1;
        pts.push([x * w, y0 - bien * (0.6 + 0.5 * v)]);
      }
      return pts;
    }
    function toRen(pts, mau) {
      g.fillStyle = mau;
      g.beginPath();
      g.moveTo(0, h);
      for (var p = 0; p < pts.length; p++) g.lineTo(pts[p][0], pts[p][1]);
      g.lineTo(w, h);
      g.fill();
    }
    var xa = ren(HZ, h * 0.1, 1.3);
    var gx = g.createLinearGradient(0, HZ - h * 0.16, 0, h);
    gx.addColorStop(0, '#30204f');
    gx.addColorStop(0.5, '#211640');
    gx.addColorStop(1, '#170f2c');
    toRen(xa, gx);
    // tán anh đào xa: đốm hồng mềm dọc sườn
    var tan = E.glow(Math.max(6, Math.round(s.u * 3)), [[0, 'rgba(255, 168, 204, .55)'], [0.5, 'rgba(240, 130, 186, .2)'], [1, 'rgba(240, 130, 186, 0)']]);
    for (var t2 = 0; t2 < 70; t2++) {
      var p2 = xa[Math.floor(rand() * xa.length)];
      var sz = s.u * (1.2 + rand() * 2.6);
      g.globalAlpha = 0.15 + rand() * 0.35;
      g.drawImage(tan, p2[0] - sz + (rand() - 0.5) * s.u * 3, p2[1] - sz * 0.6 + rand() * h * 0.05, sz * 2, sz * 2);
    }
    g.globalAlpha = 1;
    var gan = ren(HZ + h * 0.08, h * 0.06, 4.1);
    var gg = g.createLinearGradient(0, HZ, 0, h);
    gg.addColorStop(0, '#1a1130');
    gg.addColorStop(1, '#0c0818');
    toRen(gan, gg);
    for (var t3 = 0; t3 < 40; t3++) {
      var p3 = gan[Math.floor(rand() * gan.length)];
      var sz3 = s.u * (1 + rand() * 1.8);
      g.globalAlpha = 0.18 + rand() * 0.3;
      g.drawImage(tan, p3[0] - sz3, p3[1] - sz3 * 0.5, sz3 * 2, sz3 * 2);
    }
    g.globalAlpha = 1;
    return c;
  }

  /* ── Cành anh đào: mọc đệ quy rồi vẽ vào một lớp có đệm ── */
  function moc(s, rand, goc) {
    var segs = [];
    var hoa = [];   // {x, y, r, kieu, mau, xoay, nghieng}
    var tan = [];   // tâm cụm hoa (để toả quầng hồng + rụng hoa)
    var Lr = Math.min(s.w, s.h);
    var ngoai = Lr * 0.12;
    var dem = 0;

    function cum(x, y, huongA, n, to) {
      tan.push({ x: x, y: y, r: s.u * (2 + n * 0.5) });
      for (var k = 0; k < n; k++) {
        var a = rand() * TAU;
        var d = Math.sqrt(rand()) * s.u * (0.8 + n * 0.3);
        var hx = x + Math.cos(a) * d;
        var hy = y + Math.sin(a) * d;
        var nu = rand() < 0.18;
        hoa.push({
          x: hx, y: hy,
          r: s.u * (nu ? 0.6 : 0.75 + rand() * 0.55) * to,
          kieu: nu ? 1 : 0,
          mau: Math.floor(rand() * HOA.length),
          xoay: nu ? huongA + Math.PI / 2 + (rand() - 0.5) * 1.2 : rand() * TAU,
          nghieng: nu ? 1 : 0.55 + rand() * 0.45
        });
      }
    }

    function nhanh(x, y, ang, len, wid, depth) {
      if (dem++ > 900) return;
      var n = Math.max(3, Math.round(len / (Lr * 0.028)));
      var step = len / n;
      var w0 = wid;
      for (var k = 0; k < n; k++) {
        ang += (rand() - 0.5) * 0.55;
        // trọng lực: cành nhỏ rủ nhẹ xuống
        ang += (Math.PI / 2 - ang) * 0.015 * depth;
        var nx = x + Math.cos(ang) * step;
        var ny = y + Math.sin(ang) * step;
        var ra = nx < -ngoai || nx > s.w + ngoai || ny < -ngoai || ny > s.h + ngoai;
        if (vomChu(s, nx, ny, rand()) || ra) {
          if (depth >= 1 && !ra) cum(x, y, ang, 2 + Math.floor(rand() * 3), 1);
          return;
        }
        var w1 = wid * (1 - 0.6 * (k + 1) / n);
        segs.push({ x1: x, y1: y, x2: nx, y2: ny, w: (w0 + w1) / 2, d: depth });
        x = nx;
        y = ny;
        w0 = w1;
        // nhánh con
        var pB = depth === 0 ? 0.5 : depth === 1 ? 0.45 : depth === 2 ? 0.35 : 0.2;
        if (depth < 4 && k >= 1 && k < n - 1 && rand() < pB) {
          var ben = rand() < 0.5 ? -1 : 1;
          nhanh(x, y, ang + ben * (0.45 + rand() * 0.55), len * (0.38 + rand() * 0.3) * (1 - k / n * 0.4), w1 * 0.62, depth + 1);
        }
        // cụm hoa dọc cành nhỏ
        if (depth >= 1 && w1 < Lr * 0.01 && rand() < 0.3) cum(x, y, ang, 1 + Math.floor(rand() * 3), 0.95);
        else if (depth >= 2 && rand() < 0.14) cum(x, y, ang, 1, 0.85);
      }
      if (depth >= 1) cum(x, y, ang, 3 + Math.floor(rand() * 3), 1.05);
    }

    for (var i = 0; i < goc.canh.length; i++) {
      var cn = goc.canh[i];
      nhanh(goc.x, goc.y, cn[0], cn[1] * Lr, cn[2] * Lr, cn[3] || 0);
    }
    return { segs: segs, hoa: hoa, tan: tan };
  }

  function veCanhLop(s, cay, PAD) {
    var c = E.makeCanvas(s.w + PAD * 2, s.h + PAD * 2);
    var g = c.getContext('2d');
    g.translate(PAD, PAD);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    var i;
    // quầng hồng mềm sau các cụm hoa — tán hoa như tự phát sáng dưới trăng
    var qg = E.glow(32, [[0, 'rgba(255, 150, 196, .5)'], [0.5, 'rgba(240, 120, 180, .16)'], [1, 'rgba(240, 120, 180, 0)']]);
    for (i = 0; i < cay.tan.length; i++) {
      var tn = cay.tan[i];
      var rr = tn.r * 1.6;
      g.globalAlpha = 0.2;
      g.drawImage(qg, tn.x - rr, tn.y - rr, rr * 2, rr * 2);
    }
    g.globalAlpha = 1;
    // hoa — 3/5 vẽ SAU thân cành (cành lấp ló giữa tán), 2/5 vẽ trước
    veHoaLop(g, s, cay.hoa, 0);
    // thân cành nâu đen
    for (i = 0; i < cay.segs.length; i++) {
      var sg = cay.segs[i];
      g.strokeStyle = '#1b0e14';
      g.lineWidth = Math.max(0.8, sg.w);
      g.beginPath();
      g.moveTo(sg.x1, sg.y1);
      g.lineTo(sg.x2, sg.y2);
      g.stroke();
    }
    // viền trăng trên mặt cành (sáng mờ ở mép trên)
    for (i = 0; i < cay.segs.length; i++) {
      var sv = cay.segs[i];
      if (sv.w < 2.2) continue;
      g.strokeStyle = 'rgba(150, 104, 140, .3)';
      g.lineWidth = sv.w * 0.28;
      g.beginPath();
      g.moveTo(sv.x1, sv.y1 - sv.w * 0.28);
      g.lineTo(sv.x2, sv.y2 - sv.w * 0.28);
      g.stroke();
    }
    // vết đốt sần ngang thân (đặc trưng vỏ anh đào) trên cành to
    g.strokeStyle = 'rgba(90, 60, 80, .45)';
    for (i = 0; i < cay.segs.length; i += 2) {
      var sn = cay.segs[i];
      if (sn.w < 5) continue;
      var dx = sn.x2 - sn.x1;
      var dy = sn.y2 - sn.y1;
      var L = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / L;
      var ny = dx / L;
      var mx = (sn.x1 + sn.x2) / 2;
      var my = (sn.y1 + sn.y2) / 2;
      g.lineWidth = Math.max(0.6, sn.w * 0.08);
      g.beginPath();
      g.moveTo(mx - nx * sn.w * 0.3, my - ny * sn.w * 0.3);
      g.lineTo(mx + nx * sn.w * 0.3, my + ny * sn.w * 0.3);
      g.stroke();
    }
    // hoa lớp trước
    veHoaLop(g, s, cay.hoa, 1);
    return c;
  }

  function veHoaLop(g, s, ds, truoc) {
    for (var i = 0; i < ds.length; i++) {
      if ((i % 5 < 3 ? 0 : 1) !== truoc) continue;
      var h = ds[i];
      var sp = h.kieu ? s.nu[h.mau] : s.hoaSp[h.mau][i % 2];
      var R = h.r;
      g.save();
      g.translate(h.x, h.y);
      g.rotate(h.xoay);
      g.scale(1, h.nghieng);
      g.globalAlpha = 0.95;
      g.drawImage(sp, -R, -R, R * 2, R * 2);
      g.restore();
    }
  }

  /* ── Tham số bố cục cành: góc gốc + các nhánh chính [hướng, dài/Lr, dày/Lr] ── */
  function cayNgang(s) {
    var w = s.w;
    var h = s.h;
    return [
      { x: -w * 0.03, y: -h * 0.04, canh: [[0.1, 0.95, 0.05], [0.95, 0.62, 0.038], [0.55, 0.5, 0.03]] },
      { x: w * 1.03, y: -h * 0.03, canh: [[Math.PI - 0.12, 0.9, 0.048], [Math.PI - 1.0, 0.6, 0.036], [Math.PI - 0.6, 0.45, 0.028]] }
    ];
  }
  function cayDoc(s) {
    var w = s.w;
    var h = s.h;
    return [
      { x: -w * 0.05, y: -h * 0.02, canh: [[0.42, 0.62, 0.05], [1.0, 0.5, 0.036], [0.15, 0.4, 0.026]] },
      { x: w * 1.05, y: -h * 0.015, canh: [[Math.PI - 0.45, 0.58, 0.048], [Math.PI - 1.05, 0.45, 0.034], [Math.PI - 0.12, 0.36, 0.024]] },
      { x: w * 1.05, y: h * 1.02, canh: [[-Math.PI + 0.5, 0.62, 0.042], [-Math.PI + 1.05, 0.42, 0.03]] }
    ];
  }

  /** Cánh hoa KHỔNG LỒ kiểu tranh tay. Trả {c, bx, by}: (bx, by) là gốc cánh trên sprite; đầu cánh hướng lên. */
  function veCanhTo(Ls, rand) {
    var Sw = Math.ceil(Ls * 1.14);
    var Sh = Math.ceil(Ls * 1.08);
    var c = E.makeCanvas(Sw, Sh);
    var g = c.getContext('2d');
    var bx = Sw / 2;
    var by = Sh - Ls * 0.03;
    var BO = 1.12;
    var coLoc = 'filter' in g;
    function hinh(k) {
      g.save();
      g.translate(bx, by);
      g.scale(k, k);
      canhPath(g, Ls, BO);
      g.restore();
    }
    var gr = g.createRadialGradient(bx, by, 0, bx, by - Ls * 0.1, Ls * 1.02);
    gr.addColorStop(0, '#a8285e');
    gr.addColorStop(0.12, '#d4577f');
    gr.addColorStop(0.32, '#f09ab4');
    gr.addColorStop(0.62, '#fcc9d7');
    gr.addColorStop(0.88, '#ffe3ea');
    gr.addColorStop(1, '#fff2f5');
    // nền cánh, mép mềm
    if (coLoc) g.filter = 'blur(' + Math.max(1, Ls * 0.008).toFixed(1) + 'px)';
    hinh(1);
    g.fillStyle = gr;
    g.fill();
    if (coLoc) g.filter = 'none';
    g.save();
    hinh(0.985);
    g.clip();
    // loang màu nước: mảng hồng / trắng mờ
    for (var k = 0; k < 46; k++) {
      var lx = bx + (rand() - 0.5) * Ls * 0.9;
      var ly = by - rand() * Ls;
      var lr = Ls * (0.05 + rand() * 0.14);
      var lg = g.createRadialGradient(lx, ly, 0, lx, ly, lr);
      var tr = rand() < 0.5;
      lg.addColorStop(0, tr ? 'rgba(255, 255, 255, .13)' : 'rgba(232, 112, 152, .1)');
      lg.addColorStop(1, tr ? 'rgba(255, 255, 255, 0)' : 'rgba(232, 112, 152, 0)');
      g.fillStyle = lg;
      g.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
    }
    // mảng sáng lụa lệch trái
    var hx = bx - Ls * 0.13;
    var hy = by - Ls * 0.56;
    var hl = g.createRadialGradient(hx, hy, 0, hx, hy, Ls * 0.42);
    hl.addColorStop(0, 'rgba(255, 255, 255, .3)');
    hl.addColorStop(1, 'rgba(255, 255, 255, 0)');
    g.fillStyle = hl;
    g.fillRect(0, 0, Sw, Sh);
    // gân mảnh toả từ gốc, cong nhẹ, vài gân rẽ nhánh ở cuối
    g.lineCap = 'round';
    for (k = 0; k < 38; k++) {
      var a = (k / 37 - 0.5) * 1.45 + (rand() - 0.5) * 0.05;
      var R = Ls * (0.6 + rand() * 0.32) * (1 - Math.abs(a) * 0.22);
      var ex = bx + Math.sin(a) * R * 1.05;
      var ey = by - Math.cos(a) * R;
      var qx = bx + Math.sin(a) * R * 0.32 + (rand() - 0.5) * Ls * 0.03;
      var qy = by - Math.cos(a) * R * 0.55;
      g.strokeStyle = 'rgba(190, 64, 110, ' + (0.1 + rand() * 0.12).toFixed(3) + ')';
      g.lineWidth = Ls * (0.0014 + rand() * 0.0016);
      g.beginPath();
      g.moveTo(bx + Math.sin(a) * Ls * 0.02, by - Ls * 0.02);
      g.quadraticCurveTo(qx, qy, ex, ey);
      g.stroke();
      if (rand() < 0.5) {
        var fx = bx + Math.sin(a) * R * 0.78;
        var fy = by - Math.cos(a) * R * 0.78;
        var b2 = a + (rand() < 0.5 ? -1 : 1) * (0.1 + rand() * 0.1);
        g.lineWidth *= 0.7;
        g.beginPath();
        g.moveTo(fx, fy);
        g.lineTo(fx + Math.sin(b2) * R * 0.2, fy - Math.cos(b2) * R * 0.2);
        g.stroke();
      }
    }
    // gốc đậm hơn
    var gc = g.createRadialGradient(bx, by, 0, bx, by, Ls * 0.32);
    gc.addColorStop(0, 'rgba(150, 22, 74, .55)');
    gc.addColorStop(1, 'rgba(150, 22, 74, 0)');
    g.fillStyle = gc;
    g.fillRect(0, 0, Sw, Sh);
    g.restore();
    // viền mép hồng đậm mềm
    if (coLoc) g.filter = 'blur(' + Math.max(1, Ls * 0.003).toFixed(1) + 'px)';
    hinh(0.99);
    g.strokeStyle = 'rgba(222, 104, 146, .32)';
    g.lineWidth = Ls * 0.007;
    g.stroke();
    if (coLoc) g.filter = 'none';
    return { c: c, bx: bx, by: by, L: Ls };
  }

  /** Nhị hoa khổng lồ: tâm đỏ thẫm + sợi nhị dài cong + đầu phấn vàng (sprite vuông, tâm ở giữa). */
  function veNhuy(RN, rand) {
    var c = E.makeCanvas(RN * 2, RN * 2);
    var g = c.getContext('2d');
    g.translate(RN, RN);
    var tg = g.createRadialGradient(0, 0, 0, 0, 0, RN * 0.5);
    tg.addColorStop(0, 'rgba(120, 14, 56, .95)');
    tg.addColorStop(0.4, 'rgba(170, 34, 84, .6)');
    tg.addColorStop(1, 'rgba(200, 70, 120, 0)');
    g.fillStyle = tg;
    g.fillRect(-RN, -RN, RN * 2, RN * 2);
    g.lineCap = 'round';
    var so = 34;
    for (var k = 0; k < so; k++) {
      var a = k / so * TAU + (rand() - 0.5) * 0.25;
      var d = RN * (0.5 + rand() * 0.4);
      var cong = (rand() - 0.5) * 0.35;
      var ex = Math.cos(a) * d;
      var ey = Math.sin(a) * d;
      var mx = Math.cos(a + cong) * d * 0.55;
      var my = Math.sin(a + cong) * d * 0.55;
      g.strokeStyle = 'rgba(255, 206, 222, .85)';
      g.lineWidth = RN * 0.011;
      g.beginPath();
      g.moveTo(Math.cos(a) * RN * 0.05, Math.sin(a) * RN * 0.05);
      g.quadraticCurveTo(mx, my, ex, ey);
      g.stroke();
      var ag = g.createRadialGradient(ex, ey, 0, ex, ey, RN * 0.07);
      ag.addColorStop(0, 'rgba(255, 236, 160, .9)');
      ag.addColorStop(1, 'rgba(255, 200, 110, 0)');
      g.fillStyle = ag;
      g.fillRect(ex - RN * 0.07, ey - RN * 0.07, RN * 0.14, RN * 0.14);
      g.fillStyle = '#f2b640';
      g.beginPath();
      g.ellipse(ex, ey, RN * 0.03, RN * 0.02, a, 0, TAU);
      g.fill();
    }
    // tâm nhuỵ cái
    g.fillStyle = 'rgba(214, 226, 150, .9)';
    g.beginPath();
    g.arc(0, 0, RN * 0.035, 0, TAU);
    g.fill();
    return c;
  }

  /* Gió đẩy cánh hoa thường: quãng dời êm theo q (0 → 1) */
  function day(q) {
    return E.smooth(q / 2.8);
  }

  /** Góc rung của cành vì gió mốc q, hướng dir (rad, dương = ngọn dạt sang trái). */
  function rung(q, dir) {
    if (q <= 0 || q > BAO) return 0;
    var nghieng = E.smooth(q / 0.45) * E.smooth((2.8 - q) / 1.6);
    var dd = Math.sin(q * 8.2) * Math.exp(-q * 1.05) * E.smooth(q / 0.2);
    return -dir * (0.022 * nghieng + 0.014 * dd) * E.smooth((BAO - q) / 1.2);
  }

  E.define('anh-dao', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var rand = s.rand;
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var Lr = Math.min(w, h);
      var day0 = 0.55 + s.density * 0.75;

      s.trang = s.portrait ? { x: w * 0.52, y: h * 0.12, r: Lr * 0.07 } : { x: w * 0.66, y: h * 0.14, r: Lr * 0.06 };
      s.nen = veNen(s, rand);

      // sprite hoa: mỗi màu 2 kiểu nở (lệch cánh khác nhau) + nụ
      var RS = 28;
      s.hoaSp = HOA.map(function (m) {
        return [veHoa(RS, m, rand), veHoa(RS, m, rand)];
      });
      s.nu = HOA.map(function (m) {
        return veNu(RS, m);
      });
      // sprite cánh rơi: thường + nhoè (lớp gần)
      var RC = 24;
      s.canh = CANH.map(function (m) { return veCanh(RC, m, 0); });
      s.canhMo = CANH.map(function (m) { return veCanh(RC, m, 2.4); });
      s.loe = E.glow(16, [[0, 'rgba(255, 250, 252, .95)'], [0.25, 'rgba(255, 210, 228, .4)'], [1, 'rgba(255, 210, 228, 0)']]);
      s.den = veDen(Math.max(8, Math.round(u * 1.6)));
      s.denSang = E.glow(Math.max(16, Math.round(u * 9)), [[0, 'rgba(255, 214, 150, .6)'], [0.3, 'rgba(255, 170, 110, .2)'], [1, 'rgba(255, 150, 90, 0)']]);
      s.dom = E.glow(40, [[0, 'rgba(255, 176, 210, .5)'], [0.6, 'rgba(255, 176, 210, .14)'], [1, 'rgba(255, 176, 210, 0)']]);

      // cành
      var PAD = Math.round(Math.max(w, h) * 0.1);
      s.PAD = PAD;
      var goc = s.portrait ? cayDoc(s) : cayNgang(s);
      s.cay = [];
      var tatCaTan = [];
      var dens = [];
      for (i = 0; i < goc.length; i++) {
        var cay = moc(s, rand, goc[i]);
        s.cay.push({ x: goc[i].x, y: goc[i].y, lop: veCanhLop(s, cay, PAD), pha: rand() * TAU, sp: 0.55 + rand() * 0.3, k: i === 2 ? 0.6 : 1 });
        for (var j = 0; j < cay.tan.length; j++) {
          var tn = cay.tan[j];
          if (tn.x > -u && tn.x < w + u && tn.y > -u && tn.y < h + u) tatCaTan.push({ x: tn.x, y: tn.y, cay: i });
        }
        // đèn lồng: treo ở đoạn cành to vừa, ngoài vùng chữ, cả thân đèn phải nằm trên vùng chữ
        if (i < 2) {
          var ung = [];
          for (j = 0; j < cay.segs.length; j++) {
            var sg = cay.segs[j];
            var x = sg.x2;
            var y = sg.y2;
            var dai = u * (s.portrait ? 4 : 3.2);
            var bx = x;
            var by = y + dai + u * 3;
            if (sg.d > 2 || x < w * 0.07 || x > w * 0.93 || y < h * 0.06) continue;
            if (i === 0 ? x > w * 0.42 : x < w * 0.58) continue;
            if (s.portrait ? by > h * 0.27 : (by > h * 0.4 || trongChu(s, bx, by, u * 4))) continue;
            if (Math.abs(x - s.trang.x) < s.trang.r * 1.8 && Math.abs(by - s.trang.y) < s.trang.r * 3) continue;
            ung.push({ x: x, y: y, dai: dai });
          }
          if (ung.length) {
            var chon = ung[Math.floor(rand() * ung.length)];
            dens.push({ cay: i, x: chon.x, y: chon.y, dai: chon.dai, pha: rand() * TAU });
          }
        }
      }
      s.denLong = dens;

      // hoa rụng khi rung: chọn từ tâm các cụm (toạ độ chưa xoay — cành chỉ lệch vài độ)
      s.rung = [];
      for (i = 0; i < SO_RUNG; i++) {
        var tg = tatCaTan[Math.floor(rand() * tatCaTan.length)] || { x: rand() * w, y: 0, cay: 0 };
        s.rung.push({
          x: tg.x + (rand() - 0.5) * u * 3, y: tg.y + (rand() - 0.5) * u * 3,
          q0: 0.1 + rand() * 1.3, gio: (0.18 + rand() * 0.3) * w, roi: h * (0.05 + rand() * 0.06),
          sz: u * (0.75 + rand() * 0.6), mau: Math.floor(rand() * CANH.length),
          rot: rand() * TAU, quay: (rand() - 0.5) * 6, lat: 2 + rand() * 4, ph: rand() * TAU
        });
      }

      // cánh hoa rơi thường: 3 lớp độ sâu
      var so = Math.round(80 * day0);
      s.roi = [];
      for (i = 0; i < so; i++) {
        var lp = rand();
        var lop = lp < 0.42 ? 0 : lp < 0.86 ? 1 : 2;
        var sz = lop === 0 ? 0.42 + rand() * 0.3 : lop === 1 ? 0.75 + rand() * 0.45 : 1.6 + rand() * 0.9;
        s.roi.push({
          lop: lop,
          sz: sz * u,
          vy: h * (lop === 0 ? 0.03 : lop === 1 ? 0.045 : 0.07) * (0.8 + rand() * 0.4),
          off: rand(),
          seed: Math.floor(rand() * 100000),
          trai: (0.02 + rand() * 0.04) * w,
          swA: u * (1 + rand() * 2.5) * (lop + 1) * 0.6,
          swF: 0.4 + rand() * 0.6,
          rot: rand() * TAU,
          quay: (rand() - 0.5) * 1.6,
          lat: 0.6 + rand() * 1.6,
          ph: rand() * TAU,
          mau: Math.floor(rand() * CANH.length),
          al: lop === 0 ? 0.45 : lop === 1 ? 0.75 : 0.8,
          gio: (lop === 0 ? 0.35 : lop === 1 ? 0.55 : 0.8) * w
        });
      }

      // hoa khổng lồ của chuyển cảnh
      s.cheo = Math.sqrt(w * w + h * h);
      s.LT = s.cheo * 0.72;
      var Ls = Math.min(1100, Math.round(s.LT));
      s.canhTo = [veCanhTo(Ls, rand), veCanhTo(Ls, rand)];
      s.nhuy = veNhuy(200, rand);
      s.phan = E.glow(16, [[0, 'rgba(255, 246, 200, 1)'], [0.3, 'rgba(255, 214, 120, .45)'], [1, 'rgba(255, 190, 100, 0)']]);
      s.phanL = [];
      for (i = 0; i < 46; i++) {
        s.phanL.push({ a: rand() * TAU, r: Lr * (0.02 + Math.sqrt(rand()) * 0.12), v: Lr * (0.4 + rand() * 1.1),
          ph: rand() * TAU, sp: 4 + rand() * 8, sz: u * (0.5 + rand() * 1.1) });
      }
      // mưa cánh nhỏ sau khi màn mở
      s.mua = [];
      var soMua = Math.round(SO_MUA * day0);
      for (i = 0; i < soMua; i++) {
        s.mua.push({
          a: rand() * TAU,
          r0: 0.06 + Math.sqrt(rand()) * 0.55,
          v: s.LT * (0.25 + rand() * 0.75),
          q0: BAY0 - 0.02 + rand() * 0.45,
          sz: u * (0.8 + Math.pow(rand(), 2) * 1.4),
          mau: Math.floor(rand() * CANH.length),
          rot: rand() * TAU,
          quay: (rand() - 0.5) * 7,
          lat: 2.5 + rand() * 5,
          roi: h * (0.04 + rand() * 0.06),
          swA: u * (0.8 + rand() * 2),
          swF: 0.8 + rand() * 1.4,
          lp: rand(),
          loe: rand() < 0.14
        });
      }

      // đốm sáng mờ (bokeh) — gần mép, ngoài vùng chữ
      s.dom3 = [];
      var thu = 0;
      while (s.dom3.length < 12 && thu++ < 500) {
        var bx2 = rand() * w;
        var by2 = rand() * h;
        if (trongChu(s, bx2, by2, u * 6)) continue;
        s.dom3.push({ x: bx2, y: by2, r: u * (2.5 + rand() * 4), ph: rand() * TAU, sp: 0.2 + rand() * 0.35, a: 0.1 + rand() * 0.14 });
      }

      // sao lấp lánh nhẹ — ngoài vùng chữ, nửa trên
      s.sao = [];
      thu = 0;
      while (s.sao.length < 34 && thu++ < 800) {
        var sx = rand() * w;
        var sy = rand() * h * 0.6;
        if (trongChu(s, sx, sy, u * 2)) continue;
        s.sao.push({ x: sx, y: sy, ph: rand() * TAU, sp: 0.6 + rand() * 1.4, r: u * (0.5 + rand() * 0.7) });
      }
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var u = s.u;
      var i;
      var k;
      var drops = ev && ev.drops ? ev.drops : [];
      var gone = (ev && ev.dropsGone) || 0;
      var manh = Math.min(1, s.burst);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(s.nen, 0, 0);

      // các mốc đang hoạt động
      var dang = [];
      var gioX = 0;     // phần gió cộng dồn (0..1 theo hướng) — cho cánh rơi thường
      var nang = 0;     // cánh hơi bốc lên khi gió tới
      var rungGoc = 0;  // góc rung chung của cành
      var duDen = 0;    // đánh đu của đèn
      for (i = 0; i < drops.length; i++) {
        var q = t - drops[i];
        if (q <= 0) continue;
        var g = gone + i + 1;
        var dir = g % 2 ? 1 : -1;
        var dq = day(q);
        gioX += dir * dq;
        nang += Math.sin(Math.PI * dq);
        rungGoc += rung(q, dir) * manh;
        if (q < BAO) {
          duDen += dir * (0.32 * E.smooth(q / 0.5) * E.smooth((3 - q) / 1.8) + 0.2 * Math.sin(q * 4.6) * Math.exp(-q * 0.9)) * E.smooth((BAO - q) / 1.2) * manh;
          dang.push({ q: q, g: g, dir: dir, env: E.smooth(q / 0.25) * E.smooth((BAO - q) / 1.1) * manh });
        }
      }
      gioX += gone % 2;   // các mốc đã rơi khỏi danh sách: +,−,+,… → tổng 1 nếu lẻ

      // đốm sáng bokeh thở chậm
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.dom3.length; i++) {
        var dm = s.dom3[i];
        ctx.globalAlpha = dm.a * (0.6 + 0.4 * Math.sin(t * dm.sp + dm.ph));
        ctx.drawImage(s.dom, dm.x - dm.r, dm.y - dm.r, dm.r * 2, dm.r * 2);
      }
      // sao lấp lánh
      for (i = 0; i < s.sao.length; i++) {
        var so = s.sao[i];
        var nh = Math.pow(0.5 + 0.5 * Math.sin(t * so.sp + so.ph), 6);
        if (nh < 0.03) continue;
        ctx.globalAlpha = nh * 0.8;
        var rr = so.r * (0.6 + nh * 0.6);
        ctx.drawImage(s.loe, so.x - rr, so.y - rr, rr * 2, rr * 2);
      }
      ctx.globalCompositeOperation = 'source-over';

      // ── cánh hoa lớp xa + giữa (sau cành) ──
      function veRoi(lopMin, lopMax) {
        var M = u * 6;
        var rong = w + M * 2;
        var cao = h + M * 2;
        for (var j = 0; j < s.roi.length; j++) {
          var c = s.roi[j];
          if (c.lop < lopMin || c.lop > lopMax) continue;
          var d = t * c.vy + c.off * cao;
          var vong = Math.floor(d / cao);
          var yy = d - vong * cao - M;
          var tienDo = (d - vong * cao) / cao;
          var x0 = E.hash2(c.seed, vong) * rong;
          var xx = x0 + c.trai * tienDo + c.swA * Math.sin(t * c.swF + c.ph) + c.gio * gioX;
          xx = ((xx % rong) + rong) % rong - M;
          yy -= nang * h * 0.04 * (c.lop + 1) * manh;
          var rot = c.rot + t * c.quay + Math.sin(t * c.swF + c.ph) * 0.6 + gioX * 2.4 * c.lat;
          var sx = Math.cos(t * c.lat + c.ph);
          var al = c.al * (0.55 + 0.45 * Math.abs(sx)) * (1 - phuChu(s, xx, yy) * (c.lop === 2 ? 0.7 : 0.45));
          veCanh1(c.lop === 2 ? s.canhMo[c.mau] : s.canh[c.mau], xx, yy, c.sz, rot, sx, al);
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }

      function veCanh1(sp, x, y, sz, rot, sx, al) {
        if (al < 0.02) return;
        var cr = Math.cos(rot);
        var sr = Math.sin(rot);
        if (Math.abs(sx) < 0.12) sx = sx < 0 ? -0.12 : 0.12;
        ctx.globalAlpha = Math.min(1, al);
        ctx.setTransform(cr * sx, sr * sx, -sr, cr, x, y);
        ctx.drawImage(sp, -sz, -sz, sz * 2, sz * 2);
      }

      veRoi(0, 1);

      // ── cành đung đưa ──
      var PAD = s.PAD;
      for (i = 0; i < s.cay.length; i++) {
        var cy = s.cay[i];
        var a = (0.006 * Math.sin(t * cy.sp + cy.pha) + 0.0025 * Math.sin(t * 1.7 + cy.pha * 2)) * cy.k + rungGoc * cy.k;
        cy.goc = a;
        ctx.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), cy.x, cy.y);
        ctx.globalAlpha = 1;
        ctx.drawImage(cy.lop, -cy.x - PAD, -cy.y - PAD);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      // ── đèn lồng ──
      for (i = 0; i < s.denLong.length; i++) {
        var dl = s.denLong[i];
        var cc = s.cay[dl.cay];
        var ga = cc.goc;
        var rx = dl.x - cc.x;
        var ry = dl.y - cc.y;
        var ax = cc.x + rx * Math.cos(ga) - ry * Math.sin(ga);
        var ay = cc.y + rx * Math.sin(ga) + ry * Math.cos(ga);
        var phi = 0.05 * Math.sin(t * 1.25 + dl.pha) + duDen;
        var bx = ax - Math.sin(phi) * dl.dai;
        var by = ay + Math.cos(phi) * dl.dai;
        ctx.strokeStyle = 'rgba(40, 20, 26, .9)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
        var chop = 0.86 + 0.08 * Math.sin(t * 3.1 + dl.pha) + 0.06 * Math.sin(t * 7.3 + dl.pha * 3);
        var dw = s.den.width;
        var dh = s.den.height;
        var Rd = dw / 2.4;
        ctx.setTransform(Math.cos(phi), Math.sin(phi), -Math.sin(phi), Math.cos(phi), bx, by);
        ctx.drawImage(s.den, -dw / 2, -Rd * 0.3, dw, dh);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        // tâm thân đèn
        var tx = bx - Math.sin(phi) * Rd * 1.3;
        var ty = by + Math.cos(phi) * Rd * 1.3;
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = chop;
        var gs = s.denSang.width / 2;
        ctx.drawImage(s.denSang, tx - gs, ty - gs);
        ctx.globalCompositeOperation = 'source-over';
      }

      // ── cánh hoa lớp gần (trước cành, to, nhoè) — vẽ TRƯỚC hoa khổng lồ để hoa phủ lên ──
      veRoi(2, 2);

      // ── HOA NỞ MỞ MÀN ──
      var cx = w / 2;
      var cy = h / 2;
      var che = 0;    // độ phủ lớn nhất của các bông (để giảm nệm tối)
      for (k = 0; k < dang.length; k++) {
        var D = dang[k];
        var q2 = D.q;
        var dr2 = D.dir;
        var gg = D.g;
        if (q2 < MUA + 0.1) {
          var hien = E.smooth(q2 / 0.07) * manh;
          var kb = Math.pow(E.smooth(q2 / NO), 1.6);   // nụ nhỏ ở tâm rồi bung vọt
          var mo = E.smooth(q2 / (NO * 0.85));
          var tho = 1 + 0.05 * E.smooth((q2 - NO) / 0.3);
          var Lq = s.LT * (0.03 + 0.97 * kb) * tho;
          var phi0 = -Math.PI / 2 + dr2 * 0.31 + (E.hash2(gg, 5) - 0.5) * 0.45;
          var xoan = -dr2 * 0.9 * (1 - kb);
          var phu = E.smooth((q2 - 0.1) / 0.3) * (1 - E.smooth((q2 - BAY0) / 0.34));
          che = Math.max(che, hien * E.smooth((q2 - 0.15) / 0.3) * (1 - E.smooth((q2 - BAY0 - 0.05) / 0.4)));

          // lớp hồng loang phía sau cánh — lấp kẽ giữa các cánh khi phủ kín
          if (phu * hien > 0.005) {
            var wa = ctx.createRadialGradient(cx, cy, 0, cx, cy, s.cheo * 0.55);
            wa.addColorStop(0, '#f2a2bd');
            wa.addColorStop(0.45, '#de7da2');
            wa.addColorStop(1, '#a84679');
            ctx.globalAlpha = phu * hien;
            ctx.fillStyle = wa;
            ctx.fillRect(0, 0, w, h);
          }
          // quầng sáng quanh nụ lúc mới bung
          if (q2 < 0.5) {
            var rq = Math.max(u * 4, Lq * 0.8);
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = hien * (1 - E.smooth(q2 / 0.5)) * 0.7;
            ctx.drawImage(s.dom, cx - rq, cy - rq, rq * 2, rq * 2);
            ctx.globalCompositeOperation = 'source-over';
          }

          // năm cánh khổng lồ
          for (i = 0; i < 5; i++) {
            var thuTu = dr2 > 0 ? i : 4 - i;
            var bi = BAY0 + thuTu * BAY_LECH;
            var pb = clamp((q2 - bi) / BAY, 0, 1);
            if (pb >= 1) continue;
            var hs = E.hash2(gg * 7 + i, 13);
            var ang = phi0 + xoan + (i - 2) * (TAU / 5) * (0.08 + 0.92 * mo) + (hs - 0.5) * 0.08;
            var ux = Math.cos(ang);
            var uy = Math.sin(ang);
            var dd = pb * pb * s.cheo * 0.95;
            var bx3 = cx + ux * dd;
            var by3 = cy + uy * dd + h * 0.22 * pb * pb;
            var th = ang + Math.PI / 2 + dr2 * pb * (0.9 + 0.5 * hs);
            var lat = Math.cos(pb * Math.PI * (1.05 + 0.5 * hs));
            if (Math.abs(lat) < 0.08) lat = lat < 0 ? -0.08 : 0.08;
            var sp = s.canhTo[i % 2];
            var kL = Lq / sp.L * (1 + 0.4 * pb);
            var kW = kL * (0.4 + 0.6 * mo) * lat;
            ctx.globalAlpha = hien * 0.94 * (1 - E.smooth((pb - 0.5) / 0.5)) * (0.78 + 0.22 * Math.abs(lat));
            ctx.setTransform(Math.cos(th) * kW, Math.sin(th) * kW, -Math.sin(th) * kL, Math.cos(th) * kL, bx3, by3);
            ctx.drawImage(sp.c, -sp.bx, -sp.by);
          }
          ctx.setTransform(1, 0, 0, 1, 0, 0);

          // nhị + phấn sáng ở tâm
          var anNhuy = hien * E.smooth((q2 - 0.06) / 0.25) * (1 - E.smooth((q2 - BAY0 + 0.04) / 0.2));
          if (anNhuy > 0.01) {
            var rn = Math.min(w, h) * 0.24 * (0.3 + 0.7 * kb) * tho;
            var tn = xoan * 1.3 + phi0;
            ctx.globalAlpha = anNhuy;
            ctx.setTransform(Math.cos(tn), Math.sin(tn), -Math.sin(tn), Math.cos(tn), cx, cy);
            ctx.drawImage(s.nhuy, -rn, -rn, rn * 2, rn * 2);
            ctx.setTransform(1, 0, 0, 1, 0, 0);
          }
          ctx.globalCompositeOperation = 'lighter';
          var Rp = s.phan.width / 2;
          for (i = 0; i < s.phanL.length; i++) {
            var ph = s.phanL[i];
            var dp = Math.max(0, q2 - BAY0 + 0.05);
            var kp = (1 - Math.exp(-2.4 * dp)) / 2.4;
            var rr2 = ph.r * kb + ph.v * kp;
            var px = cx + Math.cos(ph.a + xoan) * rr2;
            var py = cy + Math.sin(ph.a + xoan) * rr2 + h * 0.03 * dp;
            var nh2 = 0.55 + 0.45 * Math.sin(q2 * ph.sp + ph.ph);
            var ap = hien * E.smooth((q2 - 0.12) / 0.2) * (1 - E.smooth((q2 - 1.0) / 0.8)) * nh2;
            if (ap < 0.02) continue;
            var rp = ph.sz * (0.7 + 0.5 * nh2);
            ctx.globalAlpha = Math.min(1, ap);
            ctx.drawImage(s.phan, px - rp, py - rp, rp * 2, rp * 2);
          }
          // loé hồng mềm lúc màn mở
          var loe = E.smooth((q2 - BAY0 + 0.04) / 0.12) * (1 - E.smooth((q2 - BAY0 - 0.08) / 0.75));
          if (loe > 0.005) {
            var fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, s.cheo * 0.6);
            fg.addColorStop(0, 'rgba(255, 196, 220, 1)');
            fg.addColorStop(1, 'rgba(255, 150, 196, .35)');
            ctx.globalAlpha = 0.24 * loe * hien;
            ctx.fillStyle = fg;
            ctx.fillRect(0, 0, w, h);
          }
          ctx.globalCompositeOperation = 'source-over';

          // mưa cánh nhỏ bung ra từ chỗ cánh lớn rồi rơi chậm
          for (i = 0; i < s.mua.length; i++) {
            var c = s.mua[i];
            var dm2 = q2 - c.q0;
            if (dm2 <= 0) continue;
            var km = (1 - Math.exp(-2.2 * dm2)) / 2.2;
            var ca = Math.cos(c.a);
            var sa = Math.sin(c.a);
            var lac = E.smooth(dm2 / 0.6);
            var mx2 = cx + ca * (c.r0 * s.LT + c.v * km) + dr2 * w * 0.05 * dm2 + c.swA * Math.sin(dm2 * c.swF + c.lp * TAU) * lac;
            var my2 = cy + sa * (c.r0 * s.LT + c.v * km) + c.roi * dm2 * lac;
            if (mx2 < -u * 4 || mx2 > w + u * 4 || my2 < -u * 4 || my2 > h + u * 4) continue;
            var am = hien * E.smooth(dm2 / 0.12) * E.smooth((MUA - q2) / 0.9) * 0.9;
            var sx2 = Math.cos(dm2 * c.lat + c.lp * TAU);
            veCanh1(s.canh[c.mau], mx2, my2, c.sz, c.rot + dm2 * c.quay * Math.exp(-dm2 * 0.5), sx2, am);
            if (c.loe && Math.abs(sx2) > 0.85 && am > 0.2) {
              ctx.setTransform(1, 0, 0, 1, 0, 0);
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = am * (Math.abs(sx2) - 0.85) / 0.15 * 0.7;
              var rg = c.sz * 1.3;
              ctx.drawImage(s.loe, mx2 - rg, my2 - rg, rg * 2, rg * 2);
              ctx.globalCompositeOperation = 'source-over';
            }
          }
          ctx.setTransform(1, 0, 0, 1, 0, 0);
        }
        // hoa rụng từ cành khi rung
        for (i = 0; i < s.rung.length; i++) {
          var r = s.rung[i];
          var dr = q2 - r.q0;
          if (dr <= 0) continue;
          var kr = (1 - Math.exp(-0.9 * dr)) / 0.9;
          var rx2 = r.x + dr2 * r.gio * kr * 0.9 + u * 1.5 * Math.sin(dr * 1.3 + r.ph);
          var ry2 = r.y + r.roi * dr + h * 0.02 * dr * dr * 0.3;
          var ar = D.env * E.smooth(dr / 0.3) * E.smooth((BAO - 0.6 - q2) / 1.4) * 0.9;
          veCanh1(s.canh[r.mau], rx2, ry2, r.sz, r.rot + dr * r.quay, Math.cos(dr * r.lat + r.ph), ar);
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
      ctx.globalAlpha = 1;

      // ── nệm tối sau chữ + tối bốn góc ──
      var hoNem = 1 - 0.75 * che;
      var nem = ctx.createRadialGradient(cx, h * 0.5, 0, cx, h * 0.5, Math.max(w, h) * 0.36);
      nem.addColorStop(0, 'rgba(12, 6, 24, ' + (0.5 * hoNem).toFixed(3) + ')');
      nem.addColorStop(0.6, 'rgba(12, 6, 24, ' + (0.2 * hoNem).toFixed(3) + ')');
      nem.addColorStop(1, 'rgba(12, 6, 24, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);
      var vig = ctx.createRadialGradient(cx, h * 0.5, Math.min(w, h) * 0.38, cx, h * 0.5, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(6, 3, 14, 0)');
      vig.addColorStop(1, 'rgba(6, 3, 14, .45)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
