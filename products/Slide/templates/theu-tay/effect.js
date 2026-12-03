/*
 * Mẫu cưới "Tranh Thêu Tay" (theu-tay) — đợt 4 (2026-10-28).
 * Mô tả khách thấy: "Khung thêu vải lanh, hoa thêu tay; đổi cảnh, kim chỉ thêu nhanh hoa văn mới."
 *
 * Tông: NỀN SÁNG. Vải lanh mộc màu ngà có thớ dệt (sợi dọc/ngang đan kiểu vải trơn, sợi to nhỏ không đều), ánh sáng
 * mềm từ góc trên trái. Chỉ thêu: hồng đào, đỏ rượu, xanh lá xô thơm, vàng mù tạt, xanh lam nhạt (+ oải hương, hồng sen
 * ở hai bộ còn lại). Chữ (template.css) nâu đậm #2e2420 → nệm cuối draw là màu vải SÁNG rgba(246, 240, 230, …).
 *
 * Nền: khung thêu gỗ sồi hình oval TO HƠN màn (chỉ thấy cung gỗ cắt bốn góc, ốc vít đồng ở góc trên phải), vải ngoài
 * khung sậm hơn. Trong khung: các cụm hoa thêu ở bốn góc + giữa các cạnh, nối bằng dây leo thêu mũi bó thành vòng hoa
 * quanh khối chữ (không đè chữ), một vòng mũi chỉ chạy dọc mép khung, cây kim cài trên vải ở góc dưới phải.
 * Mọi mũi thêu vẽ như SỢI CHỈ: bóng đổ + viền tối + thân màu + vệt sáng giữa, đầu tròn (veMui) — không phải nét phẳng.
 * Lúc yên: một dải ánh sáng lướt chậm qua chỉ thêu (chỉ bóng), sợi chỉ của cây kim cài khẽ đung đưa.
 *
 * CHUYỂN CẢNH = "KIM CHỈ THÊU THẦN TỐC" (nhịp gốc 1.4 s, CHAM 1.5):
 *   0.02–0.46  tháo chỉ: mọi cụm hoa cũ rút chỉ ngược thứ tự thêu, từng mũi biến mất, sợi chỉ cong bay toé ra ngoài.
 *   0.08–1.05  lốc chỉ: 9 sợi chỉ màu (bảng màu bộ mới) dài như ruy băng xoáy vòng quanh màn, siết vào gần giữa
 *              (đỉnh 0.3–0.6) rồi văng ra mép — giữa màn sạch trước ~0.95.
 *   0.08–0.36  cây kim bạc lớn kéo sợi chỉ dài lao vào, lượn chữ S qua giữa màn;
 *   0.36–1.28  kim chạy vòng quanh khung, đi tới đâu mũi thêu MỚI hiện tới đó (từng mũi theo thứ tự) — dựng bộ hoa văn
 *              mới (xoay vòng: hồng–mẫu đơn / cúc dại–oải hương / sen–chuồn chuồn);
 *   1.28–1.42  kim xoay hai vòng nhỏ thắt nút; 1.42–1.8 bay vụt ra khỏi màn.
 * Cách làm: ba bộ thêu dựng sẵn thành canvas + danh sách mũi (thời điểm hiện / thời điểm tháo). Lúc đang thêu/tháo dùng
 * canvas "đệm" vẽ dồn từng mũi — chỉ là bộ nhớ đệm: nếu t lùi lại thì xoá vẽ lại từ đầu, nên ảnh vẫn là hàm thuần của t.
 * Hai mốc sát nhau: mỗi mốc là một "lớp thêu"; lớp i bị mốc i+1 gỡ — nếu lớp i đã thêu xong trước mốc i+1 thì tháo
 * từng mũi, nếu chưa xong thì mờ dần (0.45 s) cùng cây kim của nó. Quyết định dựa trên khoảng cách hai mốc → không đổi
 * theo t, không nhảy hình.
 *
 * ⚠️ Bẫy:
 *  - Mọi chuyển động tính THẲNG từ t; đệm thêu/tháo chỉ là cache (xem trên). Không Math.random trong draw.
 *  - Nền sáng: đừng vẽ 'lighter' (cháy trắng). Bóng sáng dùng 'screen' qua mặt nạ, nhẹ.
 *  - Mũi thêu xuất hiện/biến mất từng mũi một — mỗi khung chỉ vài chục mũi nhỏ, sl-giat chịu được; đừng dồn cả cụm
 *    hiện trong 1 khung.
 *  - Khung thêu oval to hơn màn: chỉ thấy ở bốn góc; vị trí cụm hoa đã canh để nằm TRONG khung và NGOÀI khối chữ.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.4;
  var CHAM = 1.5;

  // Mốc thời gian (nhịp gốc, giây sau mốc)
  var U0 = 0.02, U1 = 0.46;          // tháo chỉ bộ cũ
  var S0 = 0.36, S1 = 1.28;          // thêu bộ mới
  var KNOT = 1.28, EXIT = 1.42, OUT = 1.78;
  var END = 1.95;                    // hết mọi thứ của một mốc
  var FADE = 0.45;                   // lớp chưa thêu xong mà bị mốc sau đè → mờ dần chừng này
  var STRAND_LIFE = 0.78;

  /* ── Màu chỉ ───────────────────────────────────────────────────────────── */
  function chi(r, g, b, dark) {
    var d = dark || [Math.round(r * 0.5), Math.round(g * 0.47), Math.round(b * 0.47)];
    return {
      rgb: r + ', ' + g + ', ' + b,
      b: 'rgb(' + r + ', ' + g + ', ' + b + ')',
      d: 'rgb(' + d[0] + ', ' + d[1] + ', ' + d[2] + ')',
      l: 'rgba(' + Math.round(r + (255 - r) * 0.68) + ', ' + Math.round(g + (255 - g) * 0.68) + ', ' + Math.round(b + (255 - b) * 0.66) + ', .9)'
    };
  }

  // 0 hồng–mẫu đơn · 1 cúc dại–oải hương · 2 sen–chuồn chuồn
  var BO = [
    {
      pal: [chi(242, 156, 132), chi(138, 32, 52), chi(204, 76, 96), chi(130, 152, 112), chi(86, 112, 78),
        chi(216, 162, 46), chi(142, 178, 210), chi(246, 196, 176), chi(176, 50, 74)],
      // tên chỉ số màu
      dao: 0, ruou: 1, hong: 2, xo: 3, xoDam: 4, mutat: 5, lam: 6, daoNhat: 7, ruouSang: 8,
      ruy: [0, 1, 2, 3, 5, 6, 8]
    },
    {
      pal: [chi(250, 246, 236, [150, 132, 112]), chi(226, 214, 192, [130, 112, 92]), chi(216, 162, 46), chi(180, 120, 30),
        chi(154, 126, 200), chi(108, 82, 164), chi(130, 152, 112), chi(96, 120, 74), chi(132, 174, 216), chi(238, 166, 146)],
      trang: 0, kem: 1, mutat: 2, mutatDam: 3, oai: 4, oaiDam: 5, xo: 6, xoDam: 7, lam: 8, dao: 9,
      ruy: [4, 5, 2, 6, 8, 9, 0]
    },
    {
      pal: [chi(240, 150, 168), chi(198, 70, 108), chi(252, 234, 236, [160, 110, 120]), chi(100, 144, 120), chi(62, 104, 88),
        chi(52, 128, 150), chi(166, 202, 226), chi(216, 168, 58), chi(138, 32, 52), chi(124, 170, 140)],
      sen: 0, senDam: 1, senTrang: 2, la: 3, laDam: 4, chuon: 5, canhChuon: 6, mutat: 7, ruou: 8, laSang: 9,
      ruy: [0, 1, 5, 6, 3, 7, 8]
    }
  ];

  /* ── Vẽ một mũi chỉ: bóng đổ → viền tối → thân → vệt sáng ─────────────── */
  function duong(g, p, dx, dy, cat) {
    g.beginPath();
    if (p.length === 4 && cat) {
      var ax = p[2] - p[0], ay = p[3] - p[1];
      g.moveTo(p[0] + ax * cat + dx, p[1] + ay * cat + dy);
      g.lineTo(p[2] - ax * cat + dx, p[3] - ay * cat + dy);
      return;
    }
    g.moveTo(p[0] + dx, p[1] + dy);
    for (var i = 2; i < p.length; i += 2) g.lineTo(p[i] + dx, p[i + 1] + dy);
  }

  function veMui(g, m, pal) {
    var col = pal[m.c];
    var w = m.w;
    g.strokeStyle = 'rgba(74, 50, 32, .24)';
    g.lineWidth = w * 1.12;
    duong(g, m.p, w * 0.28, w * 0.42, 0);
    g.stroke();
    g.strokeStyle = col.d;
    g.lineWidth = w;
    duong(g, m.p, 0, 0, 0);
    g.stroke();
    g.strokeStyle = col.b;
    g.lineWidth = w * 0.64;
    duong(g, m.p, 0, 0, 0);
    g.stroke();
    g.strokeStyle = col.l;
    g.lineWidth = w * 0.26;
    duong(g, m.p, -w * 0.08, -w * 0.12, 0.2);
    g.stroke();
  }

  function xoaMui(g, m) {
    g.lineWidth = m.w * 1.25;
    duong(g, m.p, 0, 0, 0);
    g.stroke();
    duong(g, m.p, m.w * 0.28, m.w * 0.42, 0);
    g.stroke();
  }

  /** Sợi chỉ bay (polyline mượt qua trung điểm) — dùng cho ruy băng, chỉ sau kim, sợi tháo. */
  function veSoi(ctx, pts, w, col, a, bx, by) {
    if (pts.length < 4 || a < 0.01) return;
    var pass = [['rgba(74, 50, 32, .2)', w * 1.15, bx, by], [col.d, w, 0, 0], [col.b, w * 0.64, 0, 0], [col.l, w * 0.24, -w * 0.08, -w * 0.12]];
    ctx.globalAlpha = a;
    for (var k = 0; k < 4; k++) {
      var P = pass[k];
      ctx.strokeStyle = P[0];
      ctx.lineWidth = P[1];
      ctx.beginPath();
      ctx.moveTo(pts[0] + P[2], pts[1] + P[3]);
      var n = pts.length;
      for (var i = 2; i < n - 2; i += 2) {
        var mx = (pts[i] + pts[i + 2]) / 2, my = (pts[i + 1] + pts[i + 3]) / 2;
        ctx.quadraticCurveTo(pts[i] + P[2], pts[i + 1] + P[3], mx + P[2], my + P[3]);
      }
      ctx.lineTo(pts[n - 2] + P[2], pts[n - 1] + P[3]);
      ctx.stroke();
    }
  }

  /* ── Bộ sinh mũi thêu ──────────────────────────────────────────────────── */
  function Bo(rnd) {
    this.m = [];
    this.rnd = rnd;
  }
  Bo.prototype.add = function (p, w, c) {
    this.m.push({ p: p, w: w, c: c, el: this.el });
  };
  function TF(ox, oy, a) {
    var c = Math.cos(a), s = Math.sin(a);
    return function (x, y) { return [ox + x * c - y * s, oy + x * s + y * c]; };
  }

  /** Cánh hoa thêu mũi satin dài–ngắn: các mũi toả từ gốc ra mép, nửa trong màu đậm, nửa ngoài màu nhạt. */
  Bo.prototype.canh = function (bx, by, ang, len, wid, cIn, cOut, w, nhon) {
    var tf = TF(bx, by, ang);
    var n = Math.max(4, Math.round(wid * 1.25 / (w * 0.78)));
    var r = this.rnd;
    var trong = [], ngoai = [];
    for (var j = 0; j < n; j++) {
      var v = -1 + 2 * (j + 0.5) / n;
      var ex, ey;
      if (nhon) {
        var av = Math.abs(v);
        ex = len * (0.5 + 0.5 * (1 - Math.pow(av, 1.5)));
        ey = wid * 0.5 * (v < 0 ? -1 : 1) * Math.pow(av, 0.85);
      } else {
        var ph = v * Math.PI * 0.5;
        ex = len * 0.52 + len * 0.48 * Math.cos(ph);
        ey = wid * 0.5 * Math.sin(ph);
      }
      ex += (r() - 0.5) * w * 0.3;
      ey += (r() - 0.5) * w * 0.3;
      var ix = len * 0.08, iy = v * wid * 0.1;
      var k = 0.4 + 0.24 * r();
      var sx = ix + (ex - ix) * k, sy = iy + (ey - iy) * k;
      var k2 = k - 0.1;
      var A = tf(ix, iy), S = tf(sx, sy), S2 = tf(ix + (ex - ix) * k2, iy + (ey - iy) * k2), B = tf(ex, ey);
      trong.push([A[0], A[1], S[0], S[1]]);
      ngoai.push([S2[0], S2[1], B[0], B[1]]);
    }
    for (j = 0; j < n; j++) this.add(trong[j], w, cIn);
    for (j = 0; j < n; j++) this.add(ngoai[j], w, cOut);
  };

  /** Lá thêu mũi xương cá: mũi xiên đan hai bên gân, hai sắc. */
  Bo.prototype.la = function (bx, by, ang, len, wid, c1, c2, w) {
    var tf = TF(bx, by, ang);
    var n = Math.max(5, Math.round(len / (w * 0.85)));
    for (var k = 0; k < n; k++) {
      var t = (k + 0.5) / n;
      var hw = wid * 0.5 * Math.pow(Math.sin(Math.PI * Math.min(0.98, t * 0.96 + 0.02)), 0.75);
      var side = k % 2 ? 1 : -1;
      var Ep = tf(t * len, side * hw);
      var M = tf(Math.min(len, (t + 0.1) * len), -side * w * 0.3);
      this.add([Ep[0], Ep[1], M[0], M[1]], w, side > 0 ? c1 : c2);
    }
  };

  function laySau(pts) {
    var L = [0];
    for (var i = 2; i < pts.length; i += 2) L.push(L[L.length - 1] + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
    return L;
  }
  function diem(pts, L, d) {
    var n = L.length;
    if (d <= 0) d = 0;
    if (d >= L[n - 1]) d = L[n - 1] - 0.001;
    var i = 1;
    while (i < n - 1 && L[i] < d) i++;
    var k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
    var x0 = pts[(i - 1) * 2], y0 = pts[(i - 1) * 2 + 1], x1 = pts[i * 2], y1 = pts[i * 2 + 1];
    var tx = x1 - x0, ty = y1 - y0, tl = Math.hypot(tx, ty) || 1;
    return { x: x0 + tx * k, y: y0 + ty * k, tx: tx / tl, ty: ty / tl };
  }

  /** Mũi bó (stem stitch) dọc đường cong: các mũi xiên chồng nửa lên nhau như sợi thừng. */
  Bo.prototype.than = function (pts, c, w) {
    var L = laySau(pts);
    var tong = L[L.length - 1];
    var step = w * 1.2;
    for (var d = 0; d < tong; d += step) {
      var A = diem(pts, L, d - w * 0.5), B = diem(pts, L, d + w * 1.6);
      this.add([A.x - A.ty * w * 0.22, A.y + A.tx * w * 0.22, B.x + B.ty * w * 0.22, B.y - B.tx * w * 0.22], w, c);
    }
  };

  /** Mũi chạy: gạch – hở – gạch. */
  Bo.prototype.chay = function (pts, c, w, dai, ho) {
    var L = laySau(pts);
    var tong = L[L.length - 1];
    for (var d = 0; d + dai < tong; d += dai + ho) {
      var A = diem(pts, L, d), B = diem(pts, L, d + dai);
      this.add([A.x, A.y, B.x, B.y], w, c);
    }
  };

  /** Mũi nút Pháp: chấm nổi tròn. */
  Bo.prototype.nut = function (x, y, c, w) {
    this.add([x, y, x + 0.02, y + 0.01], w * 1.55, c);
  };

  /** Mũi móc xích rời (lazy daisy): một vòng chỉ khép + mũi ghim ở đầu. */
  Bo.prototype.vong = function (cx, cy, ang, len, c, w, beo) {
    var tf = TF(cx, cy, ang);
    var p = [];
    for (var k = 0; k <= 12; k++) {
      var f = k / 12 * TAU;
      var P = tf(len * 0.5 * (1 - Math.cos(f)), len * (beo || 0.2) * Math.sin(f));
      p.push(P[0], P[1]);
    }
    this.add(p, w * 0.8, c);
    var A = tf(len * 0.93, 0), B = tf(len * 1.1, 0);
    this.add([A[0], A[1], B[0], B[1]], w * 0.8, c);
  };

  Bo.prototype.hoaNho = function (x, y, r, c, cc, w, a0) {
    for (var k = 0; k < 5; k++) this.vong(x, y, a0 + k * TAU / 5, r, c, w, 0.24);
    this.nut(x, y, cc, w);
  };

  function quad(ax, ay, cx, cy, bx, by, n) {
    var p = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, m = 1 - t;
      p.push(m * m * ax + 2 * m * t * cx + t * t * bx, m * m * ay + 2 * m * t * cy + t * t * by);
    }
    return p;
  }

  /* ── Hoa của từng bộ ── */
  function hoaHong(B, P, x, y, R, w, a0) {
    var r = B.rnd;
    for (var k = 0; k < 5; k++) {
      var a = a0 + k * TAU / 5;
      B.canh(x + Math.cos(a) * R * 0.06, y + Math.sin(a) * R * 0.06, a, R, R * 0.8, P.hong, P.dao, w);
    }
    for (k = 0; k < 5; k++) {
      a = a0 + (k + 0.5) * TAU / 5;
      B.canh(x, y, a, R * 0.64, R * 0.52, P.ruou, P.ruouSang, w);
    }
    var sp = [];
    for (var f = 0; f < 3.3 * Math.PI; f += 0.25) {
      var rr = R * 0.32 * (1 - f / (3.5 * Math.PI));
      sp.push(x + Math.cos(f + a0) * rr, y + Math.sin(f + a0) * rr);
    }
    B.than(sp, P.ruou, w * 0.85);
    void r;
  }

  function hoaMauDon(B, P, x, y, R, w, a0) {
    var k, a;
    for (k = 0; k < 7; k++) {
      a = a0 + k * TAU / 7;
      B.canh(x, y, a, R, R * 0.72, P.dao, P.daoNhat, w);
    }
    for (k = 0; k < 6; k++) {
      a = a0 + (k + 0.5) * TAU / 6;
      B.canh(x, y, a, R * 0.7, R * 0.56, P.ruouSang, P.hong, w);
    }
    for (k = 0; k < 5; k++) {
      a = a0 + k * TAU / 5 + 0.3;
      B.canh(x, y, a, R * 0.42, R * 0.36, P.ruou, P.hong, w);
    }
    for (k = 0; k < 9; k++) {
      var rr = R * 0.14 * Math.sqrt((k + 0.5) / 9);
      B.nut(x + Math.cos(k * 2.4) * rr, y + Math.sin(k * 2.4) * rr, P.mutat, w);
    }
  }

  function hoaCuc(B, P, x, y, R, w, a0) {
    var n = 15;
    for (var k = 0; k < n; k++) {
      var a = a0 + k * TAU / n;
      B.canh(x + Math.cos(a) * R * 0.16, y + Math.sin(a) * R * 0.16, a, R * 0.86, R * 0.24, P.kem, P.trang, w);
    }
    for (k = 0; k < 16; k++) {
      var rr = R * 0.2 * Math.sqrt((k + 0.5) / 16);
      B.nut(x + Math.cos(k * 2.4) * rr, y + Math.sin(k * 2.4) * rr, k % 3 ? P.mutat : P.mutatDam, w);
    }
  }

  function oaiHuong(B, P, x, y, ang, L, w) {
    var r = B.rnd;
    var cong = (r() - 0.5) * L * 0.3;
    var ex = x + Math.cos(ang) * L, ey = y + Math.sin(ang) * L;
    var pts = quad(x, y, (x + ex) / 2 - Math.sin(ang) * cong, (y + ey) / 2 + Math.cos(ang) * cong, ex, ey, 10);
    B.than(pts, P.xo, w * 0.85);
    var Ls = laySau(pts);
    var tong = Ls[Ls.length - 1];
    var bac = 9;
    for (var k = 0; k < bac; k++) {
      var d = tong * (0.5 + 0.5 * k / bac);
      var D = diem(pts, Ls, d);
      var a = Math.atan2(D.ty, D.tx);
      var len = w * (3.2 - 1.6 * k / bac);
      B.vong(D.x, D.y, a - 0.6, len, k % 2 ? P.oai : P.oaiDam, w, 0.3);
      B.vong(D.x, D.y, a + 0.6, len, k % 2 ? P.oaiDam : P.oai, w, 0.3);
    }
    B.nut(ex, ey, P.oai, w * 0.9);
  }

  function hoaSen(B, P, x, y, R, w) {
    var goc = -Math.PI / 2;
    var by = y + R * 0.42;
    var sau = [-1.05, -0.5, 0.5, 1.05];
    for (var k = 0; k < sau.length; k++) B.canh(x, by, goc + sau[k], R * 0.95, R * 0.42, P.senDam, P.sen, w, true);
    var truoc = [-0.72, 0, 0.72];
    for (k = 0; k < truoc.length; k++) B.canh(x, by, goc + truoc[k], R * (k === 1 ? 1.08 : 0.9), R * 0.46, P.sen, P.senTrang, w, true);
    for (k = 0; k < 5; k++) B.nut(x + (k - 2) * w * 1.3, by - R * 0.42 - Math.abs(k - 2) * w * 0.4, P.mutat, w * 0.85);
  }

  function laSen(B, P, x, y, R, w, a0) {
    var n = Math.round(TAU * R / (w * 0.95));
    var tron = [], vien = [];
    for (var k = 0; k < n; k++) {
      var a = a0 + (k + 0.5) / n * TAU;
      var f = ((k + 0.5) / n);
      if (f < 0.04 || f > 0.96) continue;   // khe lá sen
      var rr = R * (0.94 + 0.06 * Math.sin(a * 5));
      var kk = 0.45 + 0.2 * B.rnd();
      tron.push([x + Math.cos(a) * R * 0.2, y + Math.sin(a) * R * 0.2 * 0.62, x + Math.cos(a) * rr * kk, y + Math.sin(a) * rr * kk * 0.62]);
      vien.push([x + Math.cos(a) * rr * (kk - 0.08), y + Math.sin(a) * rr * (kk - 0.08) * 0.62, x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.62]);
    }
    for (k = 0; k < tron.length; k++) B.add(tron[k], w, k % 3 ? P.la : P.laDam);
    for (k = 0; k < vien.length; k++) B.add(vien[k], w, P.laSang);
    B.nut(x, y, P.laSang, w * 1.2);
  }

  function chuonChuon(B, P, x, y, L, w, a) {
    var tf = TF(x, y, a);
    var canh = [[0.55, 1.0], [-0.55, 1.0], [0.95, 0.86], [-0.95, 0.86]];
    for (var k = 0; k < 4; k++) {
      var C = tf(0, 0);
      var ga = a + Math.PI / 2 * (canh[k][0] > 0 ? 1 : -1) - (Math.abs(canh[k][0]) - 0.75) * (canh[k][0] > 0 ? 1 : -1) * 0.9;
      B.vong(C[0], C[1], ga, L * canh[k][1], P.canhChuon, w, 0.17);
      var T1 = TF(C[0], C[1], ga);
      var p0 = T1(L * 0.12, 0), p1 = T1(L * 0.85, 0);
      B.chay([p0[0], p0[1], p1[0], p1[1]], P.canhChuon, w * 0.55, w * 1.1, w * 0.8);
    }
    var H = tf(L * 0.22, 0);
    B.nut(H[0], H[1], P.chuon, w * 1.25);
    for (k = 0; k < 2; k++) {
      var Tk = tf(L * (0.06 - k * 0.12), 0);
      B.nut(Tk[0], Tk[1], P.chuon, w * 1.1);
    }
    for (k = 0; k < 9; k++) {
      var A = tf(-L * (0.2 + k * 0.1), 0), Bq = tf(-L * (0.27 + k * 0.1), 0);
      B.add([A[0], A[1], Bq[0], Bq[1]], w * (1.05 - k * 0.05), k % 2 ? P.chuon : P.laDam);
    }
  }

  /* ── Bố cục khung theo khổ ── */
  function viTri(portrait) {
    if (!portrait) {
      return {
        vong: [0.5, 0.5, 0.585, 0.66],
        o: [
          { x: 0.11, y: 0.205, R: 0.165, loai: 2 }, { x: 0.5, y: 0.1, R: 0.085, loai: 0 },
          { x: 0.89, y: 0.205, R: 0.165, loai: 2 }, { x: 0.915, y: 0.5, R: 0.1, loai: 1 },
          { x: 0.89, y: 0.795, R: 0.165, loai: 2 }, { x: 0.5, y: 0.9, R: 0.085, loai: 0 },
          { x: 0.11, y: 0.795, R: 0.165, loai: 2 }, { x: 0.085, y: 0.5, R: 0.1, loai: 1 }
        ],
        day: [[0.3, 0.125], [0.7, 0.125], [0.935, 0.34], [0.935, 0.66], [0.7, 0.875], [0.3, 0.875], [0.065, 0.66], [0.065, 0.34]],
        kim: [0.935, 0.655, -2.1]
      };
    }
    return {
      vong: [0.5, 0.5, 0.66, 0.585],
      o: [
        { x: 0.2, y: 0.14, R: 0.2, loai: 2 }, { x: 0.5, y: 0.09, R: 0.11, loai: 1 },
        { x: 0.8, y: 0.14, R: 0.2, loai: 2 },
        { x: 0.8, y: 0.86, R: 0.2, loai: 2 }, { x: 0.5, y: 0.91, R: 0.11, loai: 1 },
        { x: 0.2, y: 0.86, R: 0.2, loai: 2 }
      ],
      day: [[0.35, 0.07], [0.65, 0.07], [0.955, 0.5], [0.65, 0.93], [0.35, 0.93], [0.045, 0.5]],
      kim: [0.93, 0.76, -2.0]
    };
  }

  /** Dựng một bộ thêu: danh sách mũi (theo thứ tự thêu), phần tử (cụm/dây), đường kim, sợi tháo. */
  function dungBo(s, VT, bi) {
    var w = s.w, h = s.h, u = s.u;
    var M = Math.min(w, h);
    var P = BO[bi];
    var B = new Bo(s.rand);
    var r = B.rnd;
    var ws = u * 0.36;
    var o = VT.o, n = o.length;
    var bat = (bi * 3) % n;       // mỗi bộ bắt đầu thêu ở một góc khác
    var els = [];
    var cx = w / 2, cy = h / 2;
    for (var q = 0; q < n; q++) {
      var i = (bat + q) % n;
      var O = o[i];
      var x = O.x * w, y = O.y * h, R = O.R * M;
      var ra = Math.atan2(y - cy, x - cx);
      B.el = els.length;
      var e0 = B.m.length;
      var mau;
      if (bi === 0) {
        if (O.loai === 2) {
          for (var k = 0; k < 3; k++) B.la(x + Math.cos(ra + (k - 1) * 1.0) * R * 0.3, y + Math.sin(ra + (k - 1) * 1.0) * R * 0.34, ra + (k - 1) * 1.0, R * 0.82, R * 0.36, P.xo, P.xoDam, ws);
          if ((i >> 1) % 2) hoaHong(B, P, x, y, R * 0.66, ws, r() * TAU);
          else hoaMauDon(B, P, x, y, R * 0.68, ws, r() * TAU);
          for (k = 0; k < 2; k++) {
            var aa = ra + (k ? 1.9 : -1.9);
            B.hoaNho(x + Math.cos(aa) * R * 0.78, y + Math.sin(aa) * R * 0.78, R * 0.2, P.lam, P.mutat, ws, r() * TAU);
          }
          for (k = 0; k < 6; k++) {
            var ak = ra + (r() - 0.5) * 2.4;
            B.nut(x + Math.cos(ak) * R * (0.62 + r() * 0.3), y + Math.sin(ak) * R * (0.62 + r() * 0.3), k % 2 ? P.mutat : P.dao, ws);
          }
          mau = P.hong;
        } else {
          B.la(x, y, ra - 0.8, R * 0.8, R * 0.38, P.xo, P.xoDam, ws);
          B.la(x, y, ra + 0.8, R * 0.8, R * 0.38, P.xo, P.xoDam, ws);
          B.canh(x, y, ra + Math.PI, R * 0.55, R * 0.42, P.ruou, P.hong, ws);
          B.canh(x, y, ra + Math.PI - 0.45, R * 0.48, R * 0.36, P.hong, P.dao, ws);
          B.canh(x, y, ra + Math.PI + 0.45, R * 0.48, R * 0.36, P.hong, P.dao, ws);
          B.hoaNho(x + Math.cos(ra) * R * 0.55, y + Math.sin(ra) * R * 0.55, R * 0.24, P.lam, P.mutat, ws, r() * TAU);
          mau = P.ruou;
        }
      } else if (bi === 1) {
        if (O.loai === 2) {
          for (k = 0; k < 4; k++) oaiHuong(B, P, x, y, ra + (k - 1.5) * 0.55, R * (0.95 + 0.15 * r()), ws);
          B.la(x, y, ra + 1.5, R * 0.7, R * 0.2, P.xo, P.xoDam, ws);
          B.la(x, y, ra - 1.5, R * 0.7, R * 0.2, P.xo, P.xoDam, ws);
          hoaCuc(B, P, x, y, R * 0.58, ws, r() * TAU);
          var a2 = ra + (i % 2 ? 1.6 : -1.6);
          hoaCuc(B, P, x + Math.cos(a2) * R * 0.68, y + Math.sin(a2) * R * 0.68, R * 0.3, ws, r() * TAU);
          for (k = 0; k < 5; k++) {
            var ak2 = ra + Math.PI + (r() - 0.5) * 1.6;
            B.nut(x + Math.cos(ak2) * R * (0.5 + r() * 0.2), y + Math.sin(ak2) * R * (0.5 + r() * 0.2), P.lam, ws);
          }
          mau = P.oai;
        } else {
          oaiHuong(B, P, x, y, ra - 0.5, R * 1.0, ws);
          oaiHuong(B, P, x, y, ra + 0.5, R * 1.0, ws);
          hoaCuc(B, P, x, y, R * 0.38, ws, r() * TAU);
          mau = P.mutat;
        }
      } else {
        if (O.loai === 2) {
          laSen(B, P, x + Math.cos(ra) * R * 0.22, y + R * 0.36, R * 0.85, ws, r() * TAU);
          hoaSen(B, P, x - Math.cos(ra) * R * 0.08, y - R * 0.16, R * 0.78, ws);
          var gs = [];
          for (k = 0; k <= 16; k++) gs.push(x - R * 0.95 + k / 16 * R * 1.9, y + R * 0.78 + Math.sin(k * 0.9) * u * 0.25);
          B.chay(gs, P.canhChuon, ws * 0.7, u * 0.9, u * 0.55);
          var bx2 = x + Math.cos(ra) * R * 0.75, by2 = y - R * 0.25;
          B.than(quad(bx2, by2 + R * 0.7, bx2 + u, by2 + R * 0.3, bx2, by2, 6), P.la, ws * 0.85);
          B.canh(bx2, by2, -Math.PI / 2 - 0.25, R * 0.3, R * 0.18, P.senDam, P.sen, ws, true);
          B.canh(bx2, by2, -Math.PI / 2 + 0.25, R * 0.3, R * 0.18, P.sen, P.senTrang, ws, true);
          mau = P.sen;
        } else {
          chuonChuon(B, P, x, y, R * 1.0, ws, ra + Math.PI / 2 + (r() - 0.5) * 0.6);
          mau = P.chuon;
        }
      }
      els.push({ loai: 'o', x: x, y: y, R: R, n0: e0, n1: B.m.length, mau: mau });

      // dây leo tới cụm kế
      var j2 = (i + 1) % n;
      var O2 = o[j2];
      var D = VT.day[i];
      var ax = x, ay = y, bx = O2.x * w, by = O2.y * h;
      var tx = D[0] * w, ty = D[1] * h;
      var cxq = 2 * tx - 0.5 * (ax + bx), cyq = 2 * ty - 0.5 * (ay + by);
      var full = quad(ax, ay, cxq, cyq, bx, by, 40);
      var pts = [];
      var R1 = R * 0.82, R2 = O2.R * M * 0.82;
      for (k = 0; k < full.length; k += 2) {
        if (Math.hypot(full[k] - ax, full[k + 1] - ay) < R1) continue;
        if (Math.hypot(full[k] - bx, full[k + 1] - by) < R2) continue;
        pts.push(full[k], full[k + 1]);
      }
      if (pts.length < 6) continue;
      B.el = els.length;
      e0 = B.m.length;
      var mauDay = bi === 0 ? P.xo : bi === 1 ? P.xo : P.la;
      B.than(pts, mauDay, ws * 0.85);
      var Ls = laySau(pts);
      var tong = Ls[Ls.length - 1];
      var buoc = u * 3.0;
      var dem = 0;
      for (var d = buoc * 0.6; d < tong - buoc * 0.4; d += buoc) {
        var Dp = diem(pts, Ls, d);
        var ta = Math.atan2(Dp.ty, Dp.tx);
        var ben = dem % 2 ? 1 : -1;
        if (bi === 2) B.la(Dp.x, Dp.y, ta + ben * 0.45, u * 3.2, u * 0.75, P.la, P.laDam, ws * 0.9);
        else B.la(Dp.x, Dp.y, ta + ben * 0.75, u * 2.5, u * 1.15, P.xo, P.xoDam, ws * 0.9);
        if (dem % 3 === 1) {
          var nx = Dp.x - ben * Dp.ty * u * 1.3, ny = Dp.y + ben * Dp.tx * u * 1.3;
          if (bi === 0) B.hoaNho(nx, ny, u * 1.05, dem % 2 ? P.dao : P.lam, P.mutat, ws * 0.9, r() * TAU);
          else if (bi === 1) { B.nut(nx, ny, P.oai, ws); B.nut(nx + u * 0.5, ny - u * 0.3, P.oaiDam, ws); B.nut(nx - u * 0.3, ny - u * 0.5, P.lam, ws); }
          else B.nut(nx, ny, P.mutat, ws);
        }
        dem++;
      }
      els.push({ loai: 'd', pts: pts, n0: e0, n1: B.m.length, mau: mauDay });
    }

    var N = B.m.length;
    var m = B.m;

    // ── thời điểm thêu: chia khung S0..S1 theo trọng số từng phần tử ──
    var tong2 = 0;
    for (var e = 0; e < els.length; e++) { els[e].wt = Math.pow(els[e].n1 - els[e].n0, 0.7) + 6; tong2 += els[e].wt; }
    var tc = S0;
    var tSew = new Float64Array(N);
    for (e = 0; e < els.length; e++) {
      var E1 = els[e];
      var dur = (S1 - S0) * E1.wt / tong2;
      E1.t0 = tc; E1.t1 = tc + dur;
      var cnt = E1.n1 - E1.n0;
      for (k = 0; k < cnt; k++) tSew[E1.n0 + k] = tc + dur * (k + 0.5) / cnt;
      tc += dur;
    }

    // ── thời điểm tháo: từng phần tử rút chỉ ngược thứ tự thêu, song song ──
    var tRem = new Float64Array(N);
    for (e = 0; e < els.length; e++) {
      var E2 = els[e];
      var c2 = E2.n1 - E2.n0;
      var jit = E.hash2(bi * 31 + e, 7) * 0.07;
      for (k = 0; k < c2; k++) {
        // nghịch đảo smoothstep: tháo chậm lúc đầu, nhanh dần, chậm lại cuối — không bật cả loạt mũi trong 1 khung
        var xr = (c2 - 1 - k + 0.5) / c2;
        var tr = 0.5 - Math.sin(Math.asin(1 - 2 * xr) / 3);
        tRem[E2.n0 + k] = U0 + jit + (U1 - U0 - 0.07) * tr;
      }
    }
    var thuTu = [];
    for (k = 0; k < N; k++) thuTu.push(k);
    thuTu.sort(function (a, b) { return tRem[a] - tRem[b] || a - b; });
    var tRemS = new Float64Array(N);
    for (k = 0; k < N; k++) tRemS[k] = tRem[thuTu[k]];

    // ── sợi chỉ bay khi tháo ──
    var dens = 0.55 + s.density * 0.75;
    var buocS = Math.max(3, Math.round(N / (240 * dens)));
    var soi = [];
    for (k = 0; k < N; k += buocS) {
      var mm = m[k];
      var mx = mm.p[0], my = mm.p[1];
      soi.push({
        x: mx, y: my, c: mm.c, tr: tRem[k],
        dir: Math.atan2(my - cy, mx - cx) + (r() - 0.5) * 1.3,
        v: (5 + r() * 9) * u, len: (1.8 + r() * 2.6) * u, cong: (r() - 0.5) * 1.8,
        rot: r() * TAU, quay: (r() - 0.5) * 9, w: mm.w * 0.9
      });
    }

    // ── đường kim: lao vào, lượn S qua giữa, chạy vòng các phần tử, thắt nút, bay ra ──
    var wp = [];
    var vao = bi === 0 ? [-0.12 * w, 0.72 * h] : bi === 1 ? [1.12 * w, 0.3 * h] : [0.3 * w, -0.15 * h];
    wp.push([vao[0], vao[1], 0.08]);
    var sv = bi === 0 ? [[0.32, 0.34], [0.62, 0.64]] : bi === 1 ? [[0.66, 0.62], [0.36, 0.38]] : [[0.4, 0.6], [0.62, 0.36]];
    wp.push([sv[0][0] * w, sv[0][1] * h, 0.18]);
    wp.push([sv[1][0] * w, sv[1][1] * h, 0.27]);
    var truoc = [sv[1][0] * w, sv[1][1] * h];
    for (e = 0; e < els.length; e++) {
      var E3 = els[e];
      if (E3.loai === 'o') {
        var ain = Math.atan2(truoc[1] - E3.y, truoc[0] - E3.x);
        for (k = 0; k < 3; k++) {
          var aw = ain + k * 2.1;
          wp.push([E3.x + Math.cos(aw) * E3.R * 0.55, E3.y + Math.sin(aw) * E3.R * 0.55, E3.t0 + (E3.t1 - E3.t0) * (k + 0.3) / 3]);
        }
        truoc = [E3.x, E3.y];
      } else {
        var Ld = laySau(E3.pts);
        for (k = 0; k < 3; k++) {
          var Dq = diem(E3.pts, Ld, Ld[Ld.length - 1] * (k + 0.5) / 3);
          wp.push([Dq.x, Dq.y, E3.t0 + (E3.t1 - E3.t0) * (k + 0.5) / 3]);
          truoc = [Dq.x, Dq.y];
        }
      }
    }
    var lx = wp[wp.length - 1][0], ly = wp[wp.length - 1][1];
    wp.push([lx + u * 1.6, ly - u * 0.8, KNOT + 0.05]);
    wp.push([lx - u * 0.8, ly + u * 1.4, KNOT + 0.1]);
    wp.push([lx + u * 0.6, ly + u * 0.2, EXIT]);
    var ra2 = Math.atan2(ly - cy, lx - cx);
    var xa = Math.max(w, h) * 0.75;
    wp.push([cx + Math.cos(ra2 - 0.5) * xa, cy + Math.sin(ra2 - 0.5) * xa, OUT]);

    // canvas bộ đầy đủ
    var cv = E.makeCanvas(w, h);
    var g = cv.getContext('2d');
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (k = 0; k < N; k++) veMui(g, m[k], P.pal);

    return { bi: bi, m: m, N: N, els: els, tSew: tSew, tRemS: tRemS, thuTu: thuTu, soi: soi, wp: wp, cv: cv, pal: P.pal };
  }

  function demDen(arr, q) {
    var lo = 0, hi = arr.length;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (arr[mid] <= q) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  /** Vị trí kim ở thời điểm q: Catmull-Rom qua các điểm mốc có thời gian. */
  function viTriKim(wp, q) {
    var n = wp.length;
    if (q <= wp[0][2]) return [wp[0][0], wp[0][1]];
    if (q >= wp[n - 1][2]) return [wp[n - 1][0], wp[n - 1][1]];
    var i = 0;
    while (i < n - 2 && wp[i + 1][2] < q) i++;
    var p0 = wp[Math.max(0, i - 1)], p1 = wp[i], p2 = wp[i + 1], p3 = wp[Math.min(n - 1, i + 2)];
    var t = (q - p1[2]) / Math.max(1e-6, p2[2] - p1[2]);
    var t2 = t * t, t3 = t2 * t;
    function cr(a, b, c, d) {
      return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
    }
    return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
  }

  /* ── Vải lanh + khung thêu ── */
  function dungVai(s, VT) {
    var w = s.w, h = s.h, u = s.u;
    var P = Math.max(3, Math.min(5, Math.round(u * 0.3)));
    var NT = 64, TS = P * NT;
    var tile = E.makeCanvas(TS, TS);
    var tg = tile.getContext('2d');
    var img = tg.createImageData(TS, TS);
    var d = img.data;
    var tonD = [], tonN = [], fD = [], fN = [], phD = [], phN = [];
    for (var k = 0; k < NT; k++) {
      tonD.push(E.hash2(k, 11)); tonN.push(E.hash2(k, 23));
      fD.push(1 + Math.floor(E.hash2(k, 31) * 4)); fN.push(1 + Math.floor(E.hash2(k, 37) * 4));
      phD.push(E.hash2(k, 41) * TAU); phN.push(E.hash2(k, 43) * TAU);
    }
    for (var y = 0; y < TS; y++) {
      var iy = (y / P) | 0, fy = ((y % P) + 0.5) / P;
      for (var x = 0; x < TS; x++) {
        var ix = (x / P) | 0, fx = ((x % P) + 0.5) / P;
        var tren = (ix + iy) & 1;
        var ton, sl, sh;
        if (tren) {
          ton = tonD[ix];
          sl = 0.5 + 0.3 * Math.sin(TAU * y / TS * fD[ix] + phD[ix]) + 0.2 * Math.sin(TAU * y / TS * (fD[ix] + 3) + phD[ix] * 2);
          sh = Math.sin(Math.PI * fx);
        } else {
          ton = tonN[iy];
          sl = 0.5 + 0.3 * Math.sin(TAU * x / TS * fN[iy] + phN[iy]) + 0.2 * Math.sin(TAU * x / TS * (fN[iy] + 3) + phN[iy] * 2);
          sh = Math.sin(Math.PI * fy);
        }
        var lum = 0.84 + 0.06 * ton + 0.05 * sl + 0.1 * sh;
        if (E.hash2(tren ? ix : iy + 500, ((tren ? y : x) / (P * 5)) | 0) < 0.025) lum -= 0.07;  // đốm sợi thô
        var p = (y * TS + x) * 4;
        d[p] = Math.min(255, 240 * lum + (ton - 0.5) * 6);
        d[p + 1] = Math.min(255, 231 * lum);
        d[p + 2] = Math.min(255, 212 * lum - (ton - 0.5) * 4);
        d[p + 3] = 255;
      }
    }
    tg.putImageData(img, 0, 0);

    var cv = E.makeCanvas(w, h);
    var g = cv.getContext('2d');
    g.fillStyle = g.createPattern(tile, 'repeat');
    g.fillRect(0, 0, w, h);
    // loang nhẹ không đều
    var LW = 48, LH = Math.max(8, Math.round(48 * h / w));
    var lo = E.makeCanvas(LW, LH);
    var lg = lo.getContext('2d');
    var li = lg.createImageData(LW, LH);
    for (k = 0; k < LW * LH; k++) {
      var nn = E.hash2(k % LW, (k / LW) | 0);
      var nb = (E.hash2((k % LW) >> 2, ((k / LW) | 0) >> 2) - 0.5) * 2;
      var v = nb * 0.7 + (nn - 0.5) * 0.3;
      li.data[k * 4] = v > 0 ? 255 : 150;
      li.data[k * 4 + 1] = v > 0 ? 250 : 120;
      li.data[k * 4 + 2] = v > 0 ? 240 : 90;
      li.data[k * 4 + 3] = Math.abs(v) * 24;
    }
    lg.putImageData(li, 0, 0);
    g.imageSmoothingEnabled = true;
    g.drawImage(lo, 0, 0, w, h);
    // ánh sáng mềm từ góc trên trái
    var sang = g.createRadialGradient(w * 0.2, h * 0.1, 0, w * 0.2, h * 0.1, Math.max(w, h) * 0.9);
    sang.addColorStop(0, 'rgba(255, 252, 244, .32)');
    sang.addColorStop(0.6, 'rgba(255, 250, 240, .05)');
    sang.addColorStop(1, 'rgba(120, 90, 60, .1)');
    g.fillStyle = sang;
    g.fillRect(0, 0, w, h);

    // ── khung thêu ──
    var V = VT.vong;
    var cx = V[0] * w, cy = V[1] * h, rx = V[2] * w, ry = V[3] * h;
    var HW = u * 2.7;
    function elip(dr) {
      g.beginPath();
      g.ellipse(cx, cy, Math.max(1, rx + dr), Math.max(1, ry + dr), 0, 0, TAU);
    }
    // vải ngoài khung: sậm + chùng
    g.save();
    g.beginPath();
    g.rect(0, 0, w, h);
    g.ellipse(cx, cy, rx + HW * 0.5, ry + HW * 0.5, 0, 0, TAU);
    g.fillStyle = 'rgba(150, 118, 84, .2)';
    g.fill('evenodd');
    g.restore();
    // gờ vải căng trên vòng trong
    g.lineWidth = u * 0.9;
    g.strokeStyle = 'rgba(120, 90, 60, .22)';
    elip(-HW * 0.5 - u * 0.5);
    g.stroke();
    g.lineWidth = u * 0.45;
    g.strokeStyle = 'rgba(255, 252, 244, .55)';
    elip(-HW * 0.5 - u * 0.25);
    g.stroke();
    // bóng của vòng gỗ
    g.save();
    g.shadowColor = 'rgba(70, 44, 22, .45)';
    g.shadowBlur = u * 1.6;
    g.shadowOffsetX = u * 0.5;
    g.shadowOffsetY = u * 0.9;
    g.lineWidth = HW;
    g.strokeStyle = '#a8713f';
    elip(0);
    g.stroke();
    g.restore();
    // thân gỗ
    g.lineWidth = HW;
    g.strokeStyle = '#7a4f2c';
    elip(0);
    g.stroke();
    var go = g.createLinearGradient(0, cy - ry, 0, cy + ry);
    go.addColorStop(0, '#e0ac72');
    go.addColorStop(0.5, '#c88f58');
    go.addColorStop(1, '#a8713f');
    g.lineWidth = HW * 0.84;
    g.strokeStyle = go;
    elip(0);
    g.stroke();
    // vân gỗ sồi
    var rr = s.rand;
    for (k = 0; k < 16; k++) {
      g.setLineDash([u * (6 + rr() * 30), u * (2 + rr() * 9)]);
      g.lineDashOffset = rr() * 200;
      g.lineWidth = u * (0.05 + rr() * 0.1);
      g.strokeStyle = 'rgba(112, 70, 36, ' + (0.2 + rr() * 0.3).toFixed(2) + ')';
      elip((rr() - 0.5) * HW * 0.7);
      g.stroke();
    }
    g.setLineDash([]);
    g.lineWidth = u * 0.16;
    g.strokeStyle = 'rgba(255, 234, 196, .6)';
    elip(HW * 0.22);
    g.stroke();
    g.lineWidth = u * 0.1;
    g.strokeStyle = 'rgba(70, 42, 20, .55)';
    elip(-HW * 0.08);
    g.stroke();

    // ốc vít đồng: ở góc trên phải (chỗ khung lộ ra)
    var ph = Math.atan2((0 - cy) / ry, (w - cx) / rx);
    var px = cx + rx * Math.cos(ph), py = cy + ry * Math.sin(ph);
    var na = Math.atan2(Math.sin(ph) / ry, Math.cos(ph) / rx);
    g.save();
    g.translate(px, py);
    g.rotate(na);
    g.shadowColor = 'rgba(60, 40, 20, .45)';
    g.shadowBlur = u * 0.8;
    g.shadowOffsetX = u * 0.3;
    g.shadowOffsetY = u * 0.5;
    var dong = g.createLinearGradient(0, -HW, 0, HW);
    dong.addColorStop(0, '#8a6a2a');
    dong.addColorStop(0.35, '#f2d690');
    dong.addColorStop(0.6, '#c49a44');
    dong.addColorStop(1, '#7a5a22');
    g.fillStyle = dong;
    g.fillRect(HW * 0.2, -HW * 0.62, HW * 1.5, HW * 0.34);
    g.fillRect(HW * 0.2, HW * 0.28, HW * 1.5, HW * 0.34);
    var vit = g.createLinearGradient(HW * 1.1, 0, HW * 1.42, 0);
    vit.addColorStop(0, '#9a7a34');
    vit.addColorStop(0.5, '#f6e2a4');
    vit.addColorStop(1, '#8a6a2a');
    g.fillStyle = vit;
    g.fillRect(HW * 1.1, -HW * 1.05, HW * 0.32, HW * 2.1);
    g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(90, 64, 24, .6)';
    g.lineWidth = u * 0.06;
    for (k = 0; k < 9; k++) {
      var yy = -HW * 0.95 + k * HW * 0.24;
      g.beginPath();
      g.moveTo(HW * 1.1, yy);
      g.lineTo(HW * 1.42, yy + HW * 0.06);
      g.stroke();
    }
    var dau = g.createRadialGradient(HW * 1.2, -HW * 1.32, 0, HW * 1.26, -HW * 1.2, HW * 0.55);
    dau.addColorStop(0, '#fff2c4');
    dau.addColorStop(0.45, '#d6ad56');
    dau.addColorStop(1, '#7a5a22');
    g.fillStyle = dau;
    g.beginPath();
    g.arc(HW * 1.26, -HW * 1.25, HW * 0.5, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(80, 56, 20, .8)';
    g.lineWidth = u * 0.14;
    g.beginPath();
    g.moveTo(HW * 1.0, -HW * 1.25);
    g.lineTo(HW * 1.52, -HW * 1.25);
    g.stroke();
    g.restore();

    // vòng mũi chỉ chạy dọc mép trong khung
    var B = new Bo(s.rand);
    var vp = [];
    for (k = 0; k <= 240; k++) {
      var f = k / 240 * TAU;
      vp.push(cx + Math.cos(f) * (rx - HW * 1.5), cy + Math.sin(f) * (ry - HW * 1.5));
    }
    B.chay(vp, 0, u * 0.24, u * 1.4, u * 0.85);
    var pal = [chi(176, 50, 74)];
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (k = 0; k < B.m.length; k++) {
      var mm = B.m[k];
      if (mm.p[0] < -u || mm.p[0] > w + u || mm.p[1] < -u || mm.p[1] > h + u) continue;
      veMui(g, mm, pal);
    }
    return cv;
  }

  /* ── Cây kim bạc ── */
  function veKim(ctx, x, y, ang, Ln, wd, a, u, lo) {
    if (a < 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.globalAlpha = a;
    function hinh(dx, dy) {
      ctx.beginPath();
      ctx.moveTo(Ln / 2 + dx, dy);
      ctx.quadraticCurveTo(Ln * 0.22 + dx, -wd * 0.5 + dy, Ln * 0.02 + dx, -wd * 0.5 + dy);
      ctx.lineTo(-Ln * 0.44 + dx, -wd * 0.5 + dy);
      ctx.arc(-Ln * 0.44 + dx, dy, wd * 0.5, -Math.PI / 2, Math.PI / 2, true);
      ctx.lineTo(Ln * 0.02 + dx, wd * 0.5 + dy);
      ctx.quadraticCurveTo(Ln * 0.22 + dx, wd * 0.5 + dy, Ln / 2 + dx, dy);
      ctx.closePath();
    }
    if (lo) {
      ctx.beginPath();
      ctx.rect(-Ln, -Ln, Ln * (1 + lo[0]), Ln * 2);
      ctx.rect(Ln * lo[1], -Ln, Ln * 2, Ln * 2);
      ctx.clip();
    }
    // bóng đổ (xoay ngược để bóng luôn lệch xuống phải)
    var bx = u * 0.8, by = u * 1.2;
    var c = Math.cos(-ang), s = Math.sin(-ang);
    ctx.fillStyle = 'rgba(70, 48, 30, .2)';
    hinh(bx * c - by * s, bx * s + by * c);
    ctx.fill();
    var gr = ctx.createLinearGradient(0, -wd / 2, 0, wd / 2);
    gr.addColorStop(0, '#6c737d');
    gr.addColorStop(0.32, '#f6f8fb');
    gr.addColorStop(0.55, '#c2c8d0');
    gr.addColorStop(1, '#7d858f');
    ctx.fillStyle = gr;
    hinh(0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 62, 70, .75)';
    ctx.lineWidth = Math.max(0.6, u * 0.07);
    ctx.stroke();
    // lỗ kim
    ctx.beginPath();
    ctx.ellipse(-Ln * 0.37, 0, Ln * 0.055, wd * 0.17, 0, 0, TAU);
    ctx.fillStyle = 'rgba(232, 222, 202, 1)';
    ctx.fill();
    ctx.stroke();
    // ánh bạc
    ctx.strokeStyle = 'rgba(255, 255, 255, .85)';
    ctx.lineCap = 'round';
    ctx.lineWidth = wd * 0.13;
    ctx.beginPath();
    ctx.moveTo(-Ln * 0.28, -wd * 0.2);
    ctx.lineTo(Ln * 0.3, -wd * 0.13);
    ctx.stroke();
    ctx.restore();
  }

  function layOrNew(s, key) {
    var pool = s.pool;
    var i;
    for (i = 0; i < pool.length; i++) if (pool[i].key === key) { pool[i].dung = s.khung; return pool[i]; }
    for (i = 0; i < pool.length; i++) {
      if (pool[i].dung !== s.khung) {
        pool[i].key = key; pool[i].k = -1; pool[i].dung = s.khung;
        return pool[i];
      }
    }
    var c = E.makeCanvas(s.w, s.h);
    var o = { cv: c, g: c.getContext('2d'), key: key, k: -1, dung: s.khung };
    o.g.lineCap = 'round';
    o.g.lineJoin = 'round';
    pool.push(o);
    return o;
  }

  /** Đệm "đã thêu k mũi đầu". */
  function demTheu(s, B, key, k) {
    var o = layOrNew(s, 'S' + key);
    if (o.k < 0 || o.k > k) {
      o.g.clearRect(0, 0, s.w, s.h);
      o.k = 0;
    }
    for (var i = o.k; i < k; i++) veMui(o.g, B.m[i], B.pal);
    o.k = k;
    return o.cv;
  }

  /** Đệm "bộ đầy đủ đã tháo m mũi". */
  function demThao(s, B, key, mm) {
    var o = layOrNew(s, 'U' + key);
    if (o.k < 0 || o.k > mm) {
      o.g.globalCompositeOperation = 'copy';
      o.g.drawImage(B.cv, 0, 0);
      o.g.globalCompositeOperation = 'source-over';
      o.k = 0;
    }
    if (mm > o.k) {
      o.g.globalCompositeOperation = 'destination-out';
      o.g.strokeStyle = '#000';
      for (var i = o.k; i < mm; i++) xoaMui(o.g, B.m[B.thuTu[i]]);
      o.g.globalCompositeOperation = 'source-over';
    }
    o.k = mm;
    return o.cv;
  }

  E.define('theu-tay', {
    dropDuration: DROP * CHAM,
    cham: CHAM,

    layout: function (s) {
      var VT = viTri(s.portrait);
      s.VT = VT;
      s.nen = dungVai(s, VT);
      s.bo = [dungBo(s, VT, 0), dungBo(s, VT, 1), dungBo(s, VT, 2)];
      s.tam = E.makeCanvas(s.w, s.h);
      s.pool = [];
      s.khung = 0;
      // ruy băng chỉ: tham số gốc (mỗi mốc xoay pha theo hash)
      var rb = [];
      var nR = Math.round(9 + 3 * Math.min(1.5, s.density));
      for (var i = 0; i < nR; i++) {
        rb.push({ pha: i / nR * TAU + s.rand() * 0.25, om: 6.6 + s.rand() * 0.9,
          rmin: 0.3 + s.rand() * 0.16, song: s.rand() * TAU, w: 0.65 + s.rand() * 0.45 });
      }
      s.rb = rb;
      // kim cài lúc yên
      s.kimYen = { x: VT.kim[0] * s.w, y: VT.kim[1] * s.h, a: VT.kim[2] };
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w, h = s.h, u = s.u;
      var i, k;
      var drops = ev && ev.drops ? ev.drops : [];
      var goc = ev.dropsGone || 0;
      var n = drops.length;
      var burst = Math.min(1, s.burst);
      var cx = w / 2, cy = h / 2;
      s.khung++;

      ctx.drawImage(s.nen, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // độ "đang chuyển cảnh" (0 lúc yên) — kim cài + ánh lướt lặn đi khi chuyển
      var ban = 0;
      for (i = 0; i < n; i++) {
        var q0 = t - drops[i];
        if (q0 < 0 || q0 > END) continue;
        ban = Math.max(ban, E.smooth(q0 / 0.15) * E.smooth((END - q0) / 0.35));
      }
      var yen = 1 - ban;

      /* ── Các lớp thêu: lớp i do mốc i thêu, bị mốc i+1 gỡ ── */
      var tren = null;
      var thao = [];   // { B, q } lớp đang bị tháo từng mũi → sợi bay
      for (i = -1; i < n; i++) {
        var gi = goc + i + 1;
        var B = s.bo[gi % 3];
        var sq = i < 0 ? 1e9 : t - drops[i];
        if (sq < 0) continue;
        var coSau = i + 1 < n;
        var rq = coSau ? t - drops[i + 1] : -1;
        var xongTruoc = i < 0 || (coSau && drops[i + 1] - drops[i] >= S1 + 0.02);
        if (coSau && xongTruoc && rq >= U1 + 0.02) continue;
        if (coSau && !xongTruoc && rq >= FADE) continue;
        var kk = sq >= S1 + 0.01 ? B.N : demDen(B.tSew, sq);
        if (kk <= 0) continue;
        if (!coSau) {
          if (kk >= B.N) {
            ctx.drawImage(B.cv, 0, 0);
            tren = B.cv;
          } else ctx.drawImage(demTheu(s, B, gi, kk), 0, 0);
        } else if (xongTruoc) {
          var mm = demDen(B.tRemS, rq);
          if (mm <= 0) {
            ctx.drawImage(B.cv, 0, 0);
            tren = B.cv;   // ánh lướt vẫn bám lớp đang tháo, lặn dần theo `yen` — đừng tắt cái rụp
          } else if (mm < B.N) {
            tren = demThao(s, B, gi, mm);
            ctx.drawImage(tren, 0, 0);
          }
          thao.push({ B: B, q: rq });
        } else {
          ctx.globalAlpha = 1 - E.smooth(rq / FADE);
          ctx.drawImage(kk >= B.N ? B.cv : demTheu(s, B, gi, kk), 0, 0);
          ctx.globalAlpha = 1;
        }
      }

      /* ── Ánh sáng lướt trên chỉ thêu (lúc yên) ── */
      if (tren && yen > 0.02) {
        var chu = 9;
        var pha = ((t / chu) % 1) * 1.8 - 0.4;
        var mepS = E.smooth((pha + 0.4) / 0.3) * E.smooth((1.4 - pha) / 0.3);   // dải vào/ra mềm, không cắt
        if (mepS > 0.01) {
          var tg = s.tam.getContext('2d');
          tg.globalCompositeOperation = 'copy';
          tg.drawImage(tren, 0, 0);
          tg.globalCompositeOperation = 'destination-in';
          var L = w + h;
          var lg = tg.createLinearGradient(pha * L - L * 0.18, 0, pha * L + L * 0.18, 0);
          lg.addColorStop(0, 'rgba(0,0,0,0)');
          lg.addColorStop(0.5, 'rgba(0,0,0,1)');
          lg.addColorStop(1, 'rgba(0,0,0,0)');
          tg.save();
          tg.setTransform(0.75, 0.5, -0.5, 0.75, 0, 0);
          tg.fillStyle = lg;
          tg.fillRect(-L, -L, L * 3, L * 3);
          tg.restore();
          tg.globalCompositeOperation = 'source-over';
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = 0.42 * yen * mepS;
          ctx.drawImage(s.tam, 0, 0);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        }
      }

      /* ── Kim cài trên vải lúc yên ── */
      var KY = s.kimYen;
      if (yen > 0.01) {
        var Lk = u * 9;
        var ex = KY.x - Math.cos(KY.a) * Lk * 0.37, ey = KY.y - Math.sin(KY.a) * Lk * 0.37;
        var bo0 = s.bo[(goc + n) % 3];
        var dich = bo0.els[0];
        var dd = Math.sin(t * 0.9) * u * 0.9;
        var tx = (ex + cx) / 2 + (KY.x - cx) * 0.25, ty = ey + u * 6;
        var soiY = quad(ex, ey, tx + dd, ty + dd * 0.6, ex - u * 2 + dd * 0.4, ey + u * 9, 12);
        veSoi(ctx, soiY, u * 0.3, bo0.pal[dich.mau], yen, u * 0.25, u * 0.35);
        void dich;
        veKim(ctx, KY.x, KY.y, KY.a, Lk, u * 0.55, yen, u * 0.4, [0.08, 0.3]);
      }

      /* ── Sợi chỉ bay ra khi tháo ── */
      for (var ti = 0; ti < thao.length; ti++) {
        var TH = thao[ti];
        var so = TH.B.soi;
        for (k = 0; k < so.length; k++) {
          var st = so[k];
          var a = TH.q - st.tr;
          if (a < 0 || a > STRAND_LIFE) continue;
          var al = E.smooth(a / 0.07) * (1 - E.smooth((a - STRAND_LIFE * 0.45) / (STRAND_LIFE * 0.55))) * burst;
          if (al < 0.02) continue;
          var di = st.v * (a + a * a * 1.4);
          var px = st.x + Math.cos(st.dir) * di;
          var py = st.y + Math.sin(st.dir) * di - u * 5 * a * a;
          var ro = st.rot + st.quay * a;
          var Ls2 = st.len * (0.6 + 0.4 * E.smooth(a / 0.2));
          var cr = Math.cos(ro), sr = Math.sin(ro);
          var cg = st.cong * Ls2 * (1 - 0.5 * a);
          var pts = [];
          for (var j = 0; j <= 6; j++) {
            var f = j / 6 - 0.5;
            var lx = f * Ls2, ly = Math.sin(f * Math.PI * 2) * cg * 0.35 + (0.25 - f * f) * cg;
            pts.push(px + lx * cr - ly * sr, py + lx * sr + ly * cr);
          }
          veSoi(ctx, pts, st.w, TH.B.pal[st.c], al, u * 0.4, u * 0.6);
        }
      }
      ctx.globalAlpha = 1;

      /* ── Lốc chỉ màu + kim bạc của từng mốc ── */
      for (i = 0; i < n; i++) {
        var q = t - drops[i];
        if (q < 0 || q > END) continue;
        var gk = goc + i + 1;
        var BN = s.bo[gk % 3];
        var PB = BO[gk % 3];
        var tat = 1;
        if (i + 1 < n && drops[i + 1] - drops[i] < S1 + 0.02) tat = 1 - E.smooth((t - drops[i + 1]) / 0.35);

        // lốc chỉ — ruy băng xoáy
        var envR = E.smooth((q - 0.06) / 0.22) * (1 - E.smooth((q - 0.66) / 0.28)) * burst;
        if (envR > 0.01) {
          var h1 = E.hash2(gk, 3) * TAU;
          var chieu = gk % 2 ? 1 : -1;
          for (k = 0; k < s.rb.length; k++) {
            var R0 = s.rb[k];
            var pr = [];
            for (j = 0; j <= 28; j++) {
              var tau = q - 0.4 * (1 - j / 28);
              if (tau < 0) tau = 0;
              var bump = E.smooth((tau - 0.02) / 0.3) * (1 - E.smooth((tau - 0.42) / 0.3));
              var rad = 1.35 - (1.35 - R0.rmin) * bump + 0.04 * Math.sin(tau * 6 + R0.song);
              var an = h1 + R0.pha + chieu * R0.om * tau;
              pr.push(cx + Math.cos(an) * rad * w * 0.6, cy + Math.sin(an) * rad * h * 0.62);
            }
            var cc = BN.pal[PB.ruy[k % PB.ruy.length]];
            veSoi(ctx, pr, u * R0.w, cc, envR * tat, u * 0.9, u * 1.4);
          }
          ctx.globalAlpha = 1;
        }

        // kim bạc + sợi chỉ dài sau đuôi
        var envK = E.smooth((q - 0.06) / 0.06) * E.smooth((OUT + 0.05 - q) / 0.12) * tat;
        if (envK > 0.01) {
          var Ln = u * 15, wd = u * 0.85;
          var P1 = viTriKim(BN.wp, q), P0 = viTriKim(BN.wp, q - 0.03);
          var ang = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]);
          if (Math.hypot(P1[1] - P0[1], P1[0] - P0[0]) < u * 0.05) ang = -0.6;
          // màu chỉ = phần tử đang thêu
          var el = BN.els[0];
          for (k = 0; k < BN.els.length; k++) if (BN.els[k].t0 <= q) el = BN.els[k];
          var trail = [];
          for (j = 24; j >= 0; j--) {
            var qq = Math.max(0.07, q - j * 0.014);
            var A1 = viTriKim(BN.wp, qq), A0 = viTriKim(BN.wp, qq - 0.03);
            var aa = Math.atan2(A1[1] - A0[1], A1[0] - A0[0]);
            if (Math.hypot(A1[1] - A0[1], A1[0] - A0[0]) < u * 0.05) aa = ang;
            trail.push(A1[0] - Math.cos(aa) * Ln * 0.37, A1[1] - Math.sin(aa) * Ln * 0.37);
          }
          veSoi(ctx, trail, u * 0.42, BN.pal[el.mau], envK, u * 0.8, u * 1.2);
          veKim(ctx, P1[0], P1[1], ang, Ln, wd, envK, u, null);
          ctx.globalAlpha = 1;
        }
      }

      /* ── Nệm vải sáng sau chữ + sậm nhẹ bốn góc ── */
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, s.portrait ? 0.62 : 0.7);
      var Rn = Math.max(w, h) * (s.portrait ? 0.56 : 0.4);
      var nem = ctx.createRadialGradient(0, 0, 0, 0, 0, Rn);
      nem.addColorStop(0, 'rgba(246, 240, 230, .5)');
      nem.addColorStop(0.55, 'rgba(246, 240, 230, .24)');
      nem.addColorStop(1, 'rgba(246, 240, 230, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(-Rn, -Rn, Rn * 2, Rn * 2);
      ctx.restore();
      var vig = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.45, cx, cy, Math.max(w, h) * 0.8);
      vig.addColorStop(0, 'rgba(110, 80, 50, 0)');
      vig.addColorStop(1, 'rgba(110, 80, 50, .16)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
