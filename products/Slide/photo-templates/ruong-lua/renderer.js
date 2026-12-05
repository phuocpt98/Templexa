/*
 * Mẫu slide ảnh cưới "Mùa Lúa Chín" (ruong-lua) — bản slide ảnh của màn thông tin cùng tên (đợt 6 "trưng bày ảnh KHỔ LỚN",
 * 2026-11-11). Nền (trời chạng vạng chàm → hồng → cam, mặt trời lặn sau luỹ tre / mái tranh, đồng lúa chín phối cảnh,
 * thân lúa tiền cảnh) + chuyển cảnh (gió lớn, sóng lúa, đàn cò bay vút) là effect của màn thông tin;
 * assets/js/photo-sao-chung.js lo phần nối.
 *
 * Điểm bán: ẢNH TO như phòng trưng bày giữa đồng, khung là ĐỒ QUÊ MỘC — tre đực, dây cói, vải bố, giấy dó, mái rạ
 * (không phát quang viền, không hình tròn / tim / đa giác):
 *   vai-bo    1 ảnh  tấm vải bố in ảnh căng trên khung tre mộc, dây cói thắt lỗ dọc mép, hai chân tre cắm xuống ruộng,
 *                    bó lúa giắt góc, khóm lúa mọc che chân khung
 *   tran-man  1 ảnh  ảnh gần tràn màn (ngang: cao 84% màn) trong khung nan tre mảnh chỉ vàng, góc buộc cói, nhành lúa
 *                    vắt chéo hai góc
 *   giay-do   1 ảnh  bức tranh cuộn giấy dó treo dây, mở cuộn từ trên xuống; tên đôi viết mực nâu + con dấu son dưới ảnh
 *   day-phoi  2 ảnh  hai tấm ảnh kẹp tre trên dây phơi giữa hai cọc tre, đung đưa trong gió (dọc: hai dây
 *                    trên dưới)
 *   phen-tre  2 ảnh  đôi tấm phên tre đan lồng ảnh, nẹp tre bốn mép, buộc dây cói vào nhau, chân tre cắm ruộng
 *                    (dọc: trên dưới)
 *   ba-gian   3 ảnh  nếp nhà ba gian mái rạ: gian giữa ảnh lớn, hai gian bên ảnh vừa, cột tre, nền đất
 *                    (dọc: gian trên lớn, hai gian dưới)
 *   gian-tre  4 ảnh  giàn tre ô vuông 2 × 2, mỗi nút buộc dây cói, hai bó lúa phơi treo ngược ở đầu sào
 * Số ảnh 6 phần đầu (1, 2, 1, 3, 1, 4) khớp bộ mặc định.
 *
 * ⚠️ CỠ TỪNG TẤM ẢNH (K.slotScale): mọi tấm — bóng, khung, ảnh, trang trí của tấm đó — vẽ trong boc(), phóng quanh TÂM
 *    khung. Ảnh vẽ bằng anhVao() (drawCover thẳng, KHÔNG qua S.anh vì S.anh tự phóng thêm lần nữa).
 *    Đồ dùng chung nhiều tấm (dây phơi, cọc, mái rạ, giàn tre) đứng yên, không phóng theo.
 * ⚠️ Đung đưa = xoay CẢ tấm (khung + ảnh) góc rất nhỏ quanh chỗ treo; ảnh luôn drawCover trong hộp chữ nhật → không méo.
 * ⚠️ Vân vải bố / giấy dó / phên đan / rạ vẽ sẵn một lần trong setup (ô lát gạch), mỗi khung chỉ tô pattern.
 *    Bông lúa chỉ nằm ở mép / góc ngoài vùng 30–55% chiều cao ảnh (chỗ mặt người).
 */
(function (root) {
  'use strict';

  var K = root.SlidePhotoKit;
  var S = root.SlidePhotoSao;
  var TAU = S.TAU;
  var VANG = '255, 196, 110';
  var CAM = '240, 122, 62';
  var KEM = '255, 236, 204';

  /* ── Vân vẽ sẵn (setup) ───────────────────────────────────────────────── */

  /** Giấy dó: nền kem ngà, xơ dó sợi ngắn sợi dài đan lẫn (ô 256, lát được). */
  function veGiay() {
    var s = 256;
    var c = K.makeCanvas(s, s);
    var g = c.getContext('2d');
    g.fillStyle = '#ecdcb8';
    g.fillRect(0, 0, s, s);
    g.lineCap = 'round';
    for (var i = 0; i < 340; i++) {
      var x = K.hash(i * 1.37) * s;
      var y = K.hash(i * 2.91 + 0.3) * s;
      var dai = 4 + K.hash(i * 0.77 + 5) * (i % 9 === 0 ? 46 : 16);
      var goc = K.hash(i * 3.3 + 1) * TAU;
      var sang = i % 3 === 0;
      g.strokeStyle = sang ? 'rgba(255, 250, 236, .55)' : 'rgba(140, 104, 58, ' + (0.08 + K.hash(i + 9) * 0.12).toFixed(3) + ')';
      g.lineWidth = sang ? 1.2 : 0.8;
      // vẽ 3 lần lệch ±s để sợi chạy qua mép ô vẫn liền khi lát
      for (var ox = -1; ox <= 1; ox++) {
        for (var oy = -1; oy <= 1; oy++) {
          var bx = x + ox * s;
          var by = y + oy * s;
          if (bx < -60 || bx > s + 60 || by < -60 || by > s + 60) continue;
          g.beginPath();
          g.moveTo(bx, by);
          g.quadraticCurveTo(bx + Math.cos(goc + 0.6) * dai * 0.5, by + Math.sin(goc + 0.6) * dai * 0.5, bx + Math.cos(goc) * dai, by + Math.sin(goc) * dai);
          g.stroke();
        }
      }
    }
    return c;
  }

  /** Vân vải bố: sợi ngang dọc mảnh (trong suốt, phủ nhẹ lên mặt ảnh in). */
  function veVai() {
    var s = 96;
    var c = K.makeCanvas(s, s);
    var g = c.getContext('2d');
    for (var i = 0; i < s; i += 3) {
      var v = K.hash(i * 0.61);
      g.fillStyle = 'rgba(40, 26, 10, ' + (0.05 + v * 0.05).toFixed(3) + ')';
      g.fillRect(0, i, s, 1);
      g.fillStyle = 'rgba(255, 246, 220, ' + (0.04 + K.hash(i * 1.9) * 0.05).toFixed(3) + ')';
      g.fillRect(i + 1, 0, 1, s);
    }
    return c;
  }

  /** Phên tre đan lóng mốt: nan ngang / nan dọc đè nhau so le (ô 72, lát được). */
  function veDan() {
    var s = 72;
    var n = 6;
    var b = s / n;
    var c = K.makeCanvas(s, s);
    var g = c.getContext('2d');
    g.fillStyle = '#5a3c18';
    g.fillRect(0, 0, s, s);
    for (var r = 0; r < n; r++) {
      for (var q = 0; q < n; q++) {
        var ngang = (r + q) % 2 === 0;
        var x = q * b;
        var y = r * b;
        var gr = ngang ? g.createLinearGradient(0, y, 0, y + b) : g.createLinearGradient(x, 0, x + b, 0);
        var sac = K.hash(r * 7.1 + q * 3.3);
        gr.addColorStop(0, ngang ? '#9c7234' : '#8a622a');
        gr.addColorStop(0.45, sac > 0.5 ? '#e2bf7a' : '#d4ae66');
        gr.addColorStop(1, ngang ? '#7c5624' : '#704c1e');
        g.fillStyle = gr;
        if (ngang) g.fillRect(x - 0.5, y + 1, b + 1, b - 2);
        else g.fillRect(x + 1, y - 0.5, b - 2, b + 1);
      }
    }
    return c;
  }

  /** Rạ lợp mái: sợi rơm xiên dày, vàng sẫm xen nâu (ô 160 × 120). */
  function veRa() {
    var w = 160;
    var h = 120;
    var c = K.makeCanvas(w, h);
    var g = c.getContext('2d');
    g.fillStyle = '#6a4a20';
    g.fillRect(0, 0, w, h);
    g.lineCap = 'round';
    for (var i = 0; i < 520; i++) {
      var x = K.hash(i * 1.13) * w;
      var y = K.hash(i * 2.07 + 0.5) * h;
      var dai = 10 + K.hash(i * 0.9) * 22;
      var v = K.hash(i * 4.4 + 2);
      g.strokeStyle = v > 0.7 ? 'rgba(236, 196, 116, .8)' : v > 0.35 ? 'rgba(186, 140, 66, .75)' : 'rgba(84, 56, 22, .7)';
      g.lineWidth = 1 + K.hash(i * 5.5) * 1.4;
      for (var oy = -1; oy <= 1; oy++) {
        for (var ox = -1; ox <= 1; ox++) {
          var bx = x + ox * w;
          var by = y + oy * h;
          if (bx < -40 || bx > w + 40 || by < -40 || by > h + 40) continue;
          g.beginPath();
          g.moveTo(bx, by);
          g.lineTo(bx + dai * 0.18, by + dai);
          g.stroke();
        }
      }
    }
    return c;
  }

  /** Pattern lát của một vân (tạo một lần cho mỗi renderer). */
  function pat(ctx, R, ten) {
    var p = R.rlPat[ten];
    if (!p) {
      p = ctx.createPattern(R.rlVan[ten], 'repeat');
      R.rlPat[ten] = p;
    }
    return p;
  }

  /* ── Đồ vẽ dùng chung ─────────────────────────────────────────────────── */

  /** Phóng tấm ảnh theo cỡ khách đặt (K.slotScale) quanh tâm khung (cx, cy), rồi vẽ `ve`. */
  function boc(ctx, R, slot, cx, cy, ve) {
    var k = K.slotScale ? K.slotScale(R, slot) : 1;
    ctx.save();
    if (k !== 1) {
      ctx.translate(cx, cy);
      ctx.scale(k, k);
      ctx.translate(-cx, -cy);
    }
    ve();
    ctx.restore();
  }

  /** Ảnh phủ kín hộp (x, y, w, h) bằng drawCover + ken burns nhẹ — không phóng (boc đã phóng). */
  function anhVao(ctx, R, slot, x, y, w, h, lt, dur) {
    var img = slot ? R.image(slot.file) : null;
    if (img) K.drawCover(ctx, img, x, y, w, h, K.kenBurns(slot.index, lt, dur, 0.05));
    else K.drawBlank(ctx, R, x, y, w, h, slot);
  }

  /** Bóng đổ mềm của một tấm (nắng chiều ở bên phải → bóng ngả sang trái, xuống dưới). */
  function bong(ctx, R, x, y, w, h, a) {
    var u = R.u;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.drawImage(R.shadow, x - w * 0.3 - u * 0.8, y - h * 0.3 + u * 1.1, w * 1.6, h * 1.6);
    ctx.restore();
  }

  /**
   * Một cây tre đực khô từ (x0, y0) tới (x1, y1), đường kính d: thân tròn bóng (dải sáng chạy dọc), đốt tre sẫm có gờ
   * sáng, vị trí đốt theo `seed` (cố định giữa các khung).
   */
  function tre(ctx, x0, y0, x1, y1, d, seed) {
    var dx = x1 - x0;
    var dy = y1 - y0;
    var len = Math.sqrt(dx * dx + dy * dy);
    if (len < 1) return;
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(Math.atan2(dy, dx));
    var gr = ctx.createLinearGradient(0, -d / 2, 0, d / 2);
    gr.addColorStop(0, '#3e2810');
    gr.addColorStop(0.2, '#9a7236');
    gr.addColorStop(0.4, '#e8cb8a');
    gr.addColorStop(0.55, '#c9a058');
    gr.addColorStop(0.82, '#7c5626');
    gr.addColorStop(1, '#2e1c0a');
    ctx.fillStyle = gr;
    K.roundRectPath(ctx, 0, -d / 2, len, d, d * 0.35);
    ctx.fill();
    // đốt tre: vòng sẫm + gờ sáng ngay sau
    var buoc = d * 6.5;
    var x = buoc * (0.35 + K.hash(seed * 1.7) * 0.5);
    var n = 0;
    while (x < len - d * 0.8 && n < 40) {
      ctx.fillStyle = 'rgba(46, 28, 10, .6)';
      ctx.fillRect(x - d * 0.08, -d * 0.53, d * 0.16, d * 1.06);
      ctx.fillStyle = 'rgba(255, 232, 180, .5)';
      ctx.fillRect(x + d * 0.08, -d * 0.4, d * 0.07, d * 0.8);
      x += buoc * (0.8 + K.hash(seed + n * 1.31) * 0.45);
      n++;
    }
    ctx.restore();
  }

  /** Nút dây cói chỗ hai cây tre gặp nhau, cỡ s: bốn vòng quấn chéo song song (vòng giữa dài, vòng mép ngắn) + một vòng ngược. */
  function buoc(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.lineCap = 'round';
    for (var lop = 0; lop < 2; lop++) {
      ctx.strokeStyle = lop ? '#dcc28c' : 'rgba(40, 26, 10, .85)';
      ctx.lineWidth = s * (lop ? 0.13 : 0.22);
      ctx.beginPath();
      // vòng ngược nằm dưới
      ctx.moveTo(-s * 0.08, -s * 0.42);
      ctx.lineTo(-s * 0.08, s * 0.42);
      for (var i = -1.5; i <= 1.5; i += 1) {
        var L = s * 0.5 * (1 - Math.abs(i) * 0.2);
        ctx.moveTo(-L, i * s * 0.17);
        ctx.lineTo(L, i * s * 0.17);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Một bông lúa chín: thân mọc từ gốc (x, y) theo góc `goc` (0 = thẳng lên, + = nghiêng phải), dài `dai`; bông hạt
   * trĩu rủ tiếp về phía nghiêng. Lắc nhẹ theo gió (tính từ lt). co = cỡ hạt; ru = độ cong mỗi đốt bông (có dấu, mặc
   * định 0,15 về phía nghiêng).
   */
  function bongLua(ctx, x, y, dai, goc, lt, seed, co, ru) {
    var g = goc + Math.sin(lt * 1.5 + seed * 2.1) * 0.045 + Math.sin(lt * 0.6 + seed * 0.7) * 0.03;
    var sx = Math.sin(g);
    var cy = Math.cos(g);
    var tx = x + sx * dai;
    var ty = y - cy * dai;
    ctx.strokeStyle = '#7a5a24';
    ctx.lineWidth = Math.max(1, co * 0.2);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + sx * dai * 0.55 - cy * dai * 0.04, y - cy * dai * 0.55 - sx * dai * 0.04, tx, ty);
    ctx.stroke();
    // bông: đi tiếp từ ngọn, quay dần về phía nghiêng → rủ xuống; hạt so le hai bên cuống
    var buocRu = ru != null ? ru : (g >= 0 ? 0.15 : -0.15);
    var a = g;
    var px = tx;
    var py = ty;
    var buocDai = co * 0.5;
    var diem = [];
    ctx.beginPath();
    ctx.moveTo(px, py);
    for (var i = 0; i < 16; i++) {
      a += buocRu * 0.82;
      px += Math.sin(a) * buocDai;
      py -= Math.cos(a) * buocDai;
      ctx.lineTo(px, py);
      diem.push(px, py, a);
    }
    ctx.lineWidth = Math.max(1, co * 0.12);
    ctx.stroke();
    for (var lop = 0; lop < 2; lop++) {
      ctx.fillStyle = lop ? '#f3cc68' : '#c48a32';
      ctx.beginPath();
      for (var j = lop; j < 16; j += 2) {
        var lx = diem[j * 3];
        var ly = diem[j * 3 + 1];
        var la = diem[j * 3 + 2];
        var ben = j % 4 < 2 ? 1 : -1;
        var hx = lx + Math.cos(la) * co * 0.3 * ben;
        var hy = ly + Math.sin(la) * co * 0.3 * ben;
        ctx.moveTo(hx + co * 0.5, hy);
        ctx.ellipse(hx, hy, co * 0.22, co * 0.52 * (1 - j / 34), la + ben * 0.45, 0, TAU);
      }
      ctx.fill();
    }
  }

  /** Bó lúa: 5 bông xoè từ nút buộc (x, y) theo hướng `goc`, gốc rạ cắt bằng thò ra phía ngược lại. */
  function boLua(ctx, R, x, y, goc, dai, lt, seed) {
    var u = R.u;
    var co = Math.max(u * 0.45, dai * 0.075);
    var ngx = -Math.sin(goc);
    var ngy = Math.cos(goc);
    // gốc rạ
    ctx.strokeStyle = '#8c6a2c';
    ctx.lineWidth = Math.max(1, u * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (var i = -2; i <= 2; i++) {
      var lx = Math.cos(goc) * i * u * 0.22;
      var ly = Math.sin(goc) * i * u * 0.22;
      ctx.moveTo(x + lx, y + ly);
      ctx.lineTo(x + lx + ngx * dai * 0.22 + lx * 0.6, y + ly + ngy * dai * 0.22 + ly * 0.6);
    }
    ctx.stroke();
    for (var k = 0; k < 5; k++) {
      var lech = (k - 2) * 0.1;
      bongLua(ctx, x, y, dai * (0.86 + K.hash(seed + k * 1.7) * 0.22), goc + lech, lt, seed + k * 2.3, co);
    }
    // lạt buộc
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(goc);
    ctx.fillStyle = '#5c3e18';
    ctx.fillRect(-u * 0.75, -u * 0.32, u * 1.5, u * 0.64);
    ctx.fillStyle = '#d6b478';
    ctx.fillRect(-u * 0.75, -u * 0.18, u * 1.5, u * 0.2);
    ctx.restore();
  }

  /** Bó lúa phơi treo ngược ở (x, y): 7 bông chúc xuống, xoè nhẹ ra hai bên, lạt buộc ở trên. */
  function boTreo(ctx, R, x, y, dai, lt, seed) {
    var u = R.u;
    var co = Math.max(u * 0.45, dai * 0.08);
    var lac = Math.sin(lt * 1.2 + seed) * 0.05;
    for (var k = 0; k < 7; k++) {
      var l = (k - 3) / 3;
      bongLua(ctx, x + l * u * 0.3, y, dai * (0.32 + K.hash(seed + k) * 0.1), Math.PI - l * 0.32 + lac, lt * 0.6, seed + k * 1.9, co, -l * 0.05);
    }
    ctx.fillStyle = '#5c3e18';
    ctx.fillRect(x - u * 0.7, y - u * 0.5, u * 1.4, u * 0.8);
    ctx.fillStyle = '#d6b478';
    ctx.fillRect(x - u * 0.7, y - u * 0.3, u * 1.4, u * 0.22);
  }

  /** Khóm lúa mọc từ mặt ruộng ở (x, y): n bông cao thấp, ngả hai phía. */
  function khomLua(ctx, R, x, y, rong, cao, n, lt, seed) {
    var co = R.u * 0.5;
    for (var i = 0; i < n; i++) {
      var k = n > 1 ? i / (n - 1) : 0.5;
      var bx = x - rong / 2 + rong * k;
      var goc = (k - 0.5) * 0.7 + (K.hash(seed + i * 1.9) - 0.5) * 0.3;
      bongLua(ctx, bx, y, cao * (0.7 + K.hash(seed + i * 3.1) * 0.35), goc, lt, seed + i * 1.37, co);
    }
  }

  /** Hai gờ tối mỏng + một chỉ vàng quanh hộp ảnh (mép ảnh in sắc, không phát quang). */
  function chiVien(ctx, R, x, y, w, h) {
    var u = R.u;
    ctx.strokeStyle = 'rgba(30, 18, 6, .55)';
    ctx.lineWidth = Math.max(1, u * 0.14);
    ctx.strokeRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(' + VANG + ', .55)';
    ctx.lineWidth = Math.max(1, u * 0.06);
    ctx.strokeRect(x - u * 0.22, y - u * 0.22, w + u * 0.44, h + u * 0.44);
  }

  /* ── Bố cục 1 ảnh ─────────────────────────────────────────────────────── */

  /**
   * Tấm vải bố căng khung tre: ảnh (x, y, w, h), mép vải `vien`, khung tre cách mép vải `ho`, dây cói thắt qua khe.
   * chan = y mặt ruộng (hai chân tre cắm xuống). Gọi bên trong boc().
   */
  function vaiBo(ctx, R, slot, x, y, w, h, chan, lt, dur, a) {
    var u = R.u;
    var vien = u * 1.1;
    var ho = u * (R.portrait ? 0.9 : 1.3);
    var thua = u * (R.portrait ? 0.5 : 2.4);   // xà ngang thò quá chân tre
    var d = u * 1.45;
    var vx = x - vien;
    var vy = y - vien;
    var vw = w + vien * 2;
    var vh = h + vien * 2;
    var tx0 = vx - ho - d / 2;
    var tx1 = vx + vw + ho + d / 2;
    var ty0 = vy - ho - d / 2;
    var ty1 = vy + vh + ho + d / 2;
    ctx.globalAlpha = a;
    bong(ctx, R, tx0, ty0, tx1 - tx0, ty1 - ty0, a * 0.7);
    S.quang(ctx, R, x + w * 0.62, y + h * 0.5, Math.max(w, h) * 1.05, a * 0.35);
    ctx.globalAlpha = a;
    // hai chân tre (thân đứng) — từ trên đầu khung cắm thẳng xuống ruộng
    tre(ctx, tx0, ty0 - u * 1.5, tx0, chan, d, 3.1);
    tre(ctx, tx1, ty0 - u * 1.5, tx1, chan, d, 5.7);
    // vải: mép kem có vân sợi, ảnh in lên giữa
    ctx.fillStyle = '#e6d6b2';
    ctx.fillRect(vx, vy, vw, vh);
    ctx.fillStyle = pat(ctx, R, 'vai');
    ctx.fillRect(vx, vy, vw, vh);
    anhVao(ctx, R, slot, x, y, w, h, lt, dur);
    ctx.save();
    ctx.globalAlpha = a * 0.75;
    ctx.fillStyle = pat(ctx, R, 'vai');
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(60, 40, 16, .45)';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.strokeRect(x, y, w, h);
    // dây cói thắt từ lỗ xỏ trên mép vải sang cây tre (kiểu căng da trống)
    var buocKhe = u * 3.4;
    ctx.beginPath();
    var nx = Math.max(2, Math.round(vw / buocKhe));
    for (var i = 0; i <= nx; i++) {
      var lx = vx + vw * i / nx;
      ctx.moveTo(lx, vy + u * 0.35);
      ctx.lineTo(lx + (i % 2 ? u * 0.7 : -u * 0.7), ty0);
      ctx.moveTo(lx, vy + vh - u * 0.35);
      ctx.lineTo(lx + (i % 2 ? u * 0.7 : -u * 0.7), ty1);
    }
    var ny = Math.max(2, Math.round(vh / buocKhe));
    for (var j = 0; j <= ny; j++) {
      var ly = vy + vh * j / ny;
      ctx.moveTo(vx + u * 0.35, ly);
      ctx.lineTo(tx0, ly + (j % 2 ? u * 0.7 : -u * 0.7));
      ctx.moveTo(vx + vw - u * 0.35, ly);
      ctx.lineTo(tx1, ly + (j % 2 ? u * 0.7 : -u * 0.7));
    }
    ctx.strokeStyle = 'rgba(40, 26, 10, .7)';
    ctx.lineWidth = Math.max(1, u * 0.2);
    ctx.stroke();
    ctx.strokeStyle = '#d8bc82';
    ctx.lineWidth = Math.max(1, u * 0.1);
    ctx.stroke();
    // lỗ xỏ dây trên mép vải
    ctx.fillStyle = 'rgba(70, 48, 20, .85)';
    ctx.beginPath();
    for (i = 0; i <= nx; i++) {
      var ox = vx + vw * i / nx;
      ctx.moveTo(ox + u * 0.2, vy + u * 0.35);
      ctx.arc(ox, vy + u * 0.35, u * 0.2, 0, TAU);
      ctx.moveTo(ox + u * 0.2, vy + vh - u * 0.35);
      ctx.arc(ox, vy + vh - u * 0.35, u * 0.2, 0, TAU);
    }
    for (j = 0; j <= ny; j++) {
      var oy = vy + vh * j / ny;
      ctx.moveTo(vx + u * 0.55, oy);
      ctx.arc(vx + u * 0.35, oy, u * 0.2, 0, TAU);
      ctx.moveTo(vx + vw - u * 0.15, oy);
      ctx.arc(vx + vw - u * 0.35, oy, u * 0.2, 0, TAU);
    }
    ctx.fill();
    // hai xà ngang (thò quá chân tre một đoạn), buộc cói bốn góc
    tre(ctx, tx0 - thua, ty0, tx1 + thua, ty0, d, 7.3);
    tre(ctx, tx0 - thua, ty1, tx1 + thua, ty1, d, 9.9);
    buoc(ctx, tx0, ty0, d * 1.25);
    buoc(ctx, tx1, ty0, d * 1.25);
    buoc(ctx, tx0, ty1, d * 1.25);
    buoc(ctx, tx1, ty1, d * 1.25);
  }

  /* ── Bố cục ───────────────────────────────────────────────────────────── */

  var LAYOUTS = {
    /* VẢI BỐ: tấm vải bố in ảnh căng khung tre mộc, cắm giữa ruộng; bó lúa giắt góc trên trái, khóm lúa che chân khung. */
    'vai-bo': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var w = P ? W * 0.78 : H * 0.68 * 1.42;
      var h = P ? w * 1.27 : H * 0.68;
      var cx = P ? W * 0.5 : W * 0.465;
      var y = P ? H * 0.12 : H * 0.125;
      var x = cx - w / 2;
      var a = S.hien(lt, dur, 0);
      var dy = (1 - a) * u * 1.6;
      var chan = P ? H * 0.9 : H * 0.945;
      boc(ctx, R, slot, cx, y + h / 2, function () {
        ctx.translate(0, dy);
        vaiBo(ctx, R, slot, x, y, w, h, chan, lt, dur, a);
        // bó lúa giắt chéo góc trên trái (bông vươn ra ngoài khung)
        // (dọc: hết chỗ bên trái → bó lúa nằm dọc xà trên, bông rủ xuống mép vải)
        var ho = u * (P ? 0.9 : 1.3);
        var vx = x - u * 1.1 - ho - u * 0.7;
        var vy = y - u * 1.1 - ho - u * 0.7;
        if (P) boLua(ctx, R, vx + u * 0.7, vy + u * 0.7, 1.66, u * 7, lt, slot ? slot.index : 1);
        else boLua(ctx, R, vx + u * 1.2, vy + u * 1.2, -1.42, u * 6.5, lt, slot ? slot.index : 1);
        // khóm lúa mọc che hai chân khung
        var tx0 = vx - u * 0.02;
        var tx1 = x + w + u * 1.1 + ho + u * 0.72;
        khomLua(ctx, R, tx0, chan + u * 0.4, u * 7, u * 7.5, 9, lt, 11);
        khomLua(ctx, R, tx1, chan + u * 0.4, u * 7, u * 7.5, 9, lt, 23);
      });
    },

    /* TRÀN MÀN: ảnh gần kín màn trong khung nan tre mảnh chỉ vàng; góc buộc cói, nhành lúa vắt chéo hai góc. */
    'tran-man': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var h = P ? H * 0.66 : H * 0.84;
      var w = P ? W * 0.82 : Math.min(W * 0.78, h * 1.6);
      var cx = W / 2;
      var cy = P ? H * 0.43 : H * 0.49;
      var x = cx - w / 2;
      var y = cy - h / 2;
      var a = S.hien(lt, dur, 0);
      var nan = u * 0.85;
      boc(ctx, R, slot, cx, cy, function () {
        ctx.globalAlpha = a;
        bong(ctx, R, x - nan, y - nan, w + nan * 2, h + nan * 2, a * 0.75);
        S.quang(ctx, R, cx + w * 0.2, cy, Math.max(w, h) * 0.95, a * 0.3);
        ctx.globalAlpha = a;
        anhVao(ctx, R, slot, x, y, w, h, lt, dur);
        // khung nan: bốn thanh tre chẻ dẹt, thò quá góc đan chéo nhau
        var o = nan / 2 + u * 0.12;
        var thua = u * 1.6;
        tre(ctx, x - o - thua, y - o, x + w + o + thua, y - o, nan, 2.2);
        tre(ctx, x - o - thua, y + h + o, x + w + o + thua, y + h + o, nan, 4.4);
        tre(ctx, x - o, y - o - thua, x - o, y + h + o + thua, nan, 6.6);
        tre(ctx, x + w + o, y - o - thua, x + w + o, y + h + o + thua, nan, 8.8);
        ctx.strokeStyle = 'rgba(' + VANG + ', .8)';
        ctx.lineWidth = Math.max(1, u * 0.08);
        ctx.strokeRect(x + u * 0.35, y + u * 0.35, w - u * 0.7, h - u * 0.7);
        ctx.strokeStyle = 'rgba(20, 12, 4, .5)';
        ctx.lineWidth = Math.max(1, u * 0.12);
        ctx.strokeRect(x, y, w, h);
        buoc(ctx, x - o, y - o, nan * 1.5);
        buoc(ctx, x + w + o, y - o, nan * 1.5);
        buoc(ctx, x - o, y + h + o, nan * 1.5);
        buoc(ctx, x + w + o, y + h + o, nan * 1.5);
        // nhành lúa vắt chéo góc trên trái và góc dưới phải (chỉ chạm ~12% mép ảnh)
        var sd = slot ? slot.index : 2;
        boLua(ctx, R, x - o + u * 0.6, y - o, 1.66, u * 8, lt, sd);
        boLua(ctx, R, x + w + o - u * 0.6, y + h + o, -1.66, u * 8, lt, sd + 5);
      });
    },

    /* GIẤY DÓ: tranh cuộn giấy dó treo dây, mở cuộn từ trên xuống; tên đôi mực nâu + dấu son ngay dưới ảnh. */
    'giay-do': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var slot = s.slots[0];
      var h = P ? W * 0.78 * 1.24 : H * 0.67;
      var w = P ? W * 0.78 : h * 1.42;
      var le = u * (P ? 1.8 : 2.1);
      var ro = u * (P ? 0.3 : 0.8);           // trục cuộn thò quá mép giấy                       // lề giấy quanh ảnh
      var vungTen = P ? u * 9.5 : u * 7;    // khoảng giấy dưới ảnh để viết tên
      var gw = w + le * 2;
      var gh = le + h + vungTen;
      var cx = P ? W * 0.5 : W * 0.47;
      var gy = P ? H * 0.11 : H * 0.085;      // mép trên tờ giấy (ngay dưới trục trên)
      var gx = cx - gw / 2;
      var truc = u * 1.15;                    // đường kính trục cuộn
      var moc = gy - truc / 2 - u * (P ? 2.8 : 1.7);      // đinh treo
      var a = S.hien(lt, dur, 0);
      var mo = K.easeInOut ? K.easeInOut((lt - 0.3) / 1.5) : Math.min(1, Math.max(0, (lt - 0.3) / 1.5));
      var hien = gh * (0.06 + 0.94 * mo);     // phần giấy đã mở cuộn
      var goc = Math.sin(lt * 0.55 + 0.8) * 0.004;
      boc(ctx, R, slot, cx, gy + gh / 2, function () {
        ctx.translate(cx, moc);
        ctx.rotate(goc);
        ctx.translate(-cx, -moc);
        ctx.globalAlpha = a;
        bong(ctx, R, gx, gy, gw, hien, a * 0.7);
        S.quang(ctx, R, cx + gw * 0.15, gy + gh * 0.45, Math.max(gw, gh) * 1, a * 0.3);
        ctx.globalAlpha = a;
        // dây treo chữ V lên đinh
        ctx.strokeStyle = 'rgba(46, 28, 12, .9)';
        ctx.lineWidth = Math.max(1, u * 0.14);
        ctx.beginPath();
        ctx.moveTo(gx + gw * 0.12, gy - truc / 2);
        ctx.lineTo(cx, moc);
        ctx.lineTo(gx + gw * 0.88, gy - truc / 2);
        ctx.stroke();
        ctx.fillStyle = '#c99a48';
        ctx.beginPath();
        ctx.arc(cx, moc, u * 0.38, 0, TAU);
        ctx.fill();
        // tờ giấy dó: mép trái / phải xơ dó lởm chởm (cố định theo vị trí, không nhảy)
        ctx.save();
        ctx.beginPath();
        ctx.rect(gx - u, gy, gw + u * 2, hien);
        ctx.clip();
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + gw, gy);
        var n = Math.max(8, Math.round(gh / (u * 1.1)));
        var i;
        for (i = 1; i <= n; i++) ctx.lineTo(gx + gw + (K.hash(i * 1.71) - 0.5) * u * 0.5, gy + gh * i / n);
        for (i = n; i >= 0; i--) ctx.lineTo(gx + (K.hash(i * 2.39 + 7) - 0.5) * u * 0.5, gy + gh * i / n);
        ctx.closePath();
        ctx.fillStyle = pat(ctx, R, 'giay');
        ctx.fill();
        // giấy ngả màu cũ về hai mép
        var gr = ctx.createLinearGradient(gx, 0, gx + gw, 0);
        gr.addColorStop(0, 'rgba(120, 84, 40, .28)');
        gr.addColorStop(0.08, 'rgba(120, 84, 40, 0)');
        gr.addColorStop(0.92, 'rgba(120, 84, 40, 0)');
        gr.addColorStop(1, 'rgba(120, 84, 40, .28)');
        ctx.fillStyle = gr;
        ctx.fill();
        var x = gx + le;
        var y = gy + le;
        anhVao(ctx, R, slot, x, y, w, h, lt, dur);
        ctx.strokeStyle = 'rgba(70, 44, 18, .6)';
        ctx.lineWidth = Math.max(1, u * 0.1);
        ctx.strokeRect(x - u * 0.45, y - u * 0.45, w + u * 0.9, h + u * 0.9);
        // tên đôi viết mực nâu + dấu son đỏ
        var names = K.coupleNames(R.data);
        var ty = y + h + vungTen * 0.5;
        if (names) {
          var en = K.enter(lt, 1.6, 1.1) * K.leave(lt, dur, 0.8);
          var cap = R.text({ text: names, font: R.fonts.name, size: u * (P ? 5.6 : 5), color: '#4a2a10', maxWidth: gw * 0.72 });
          ctx.save();
          K.put(ctx, cap, cx - u * 1.4, ty, a * en, (1 - en) * u * 0.6);
          ctx.restore();
          var dx = cx - u * 1.4 + Math.min(cap.width, gw * 0.72) / 2 + u * 2.4;
          var dc = u * 2.2;
          ctx.save();
          ctx.globalAlpha = a * en;
          ctx.translate(dx, ty);
          ctx.rotate(-0.06);
          ctx.fillStyle = '#b3261c';
          K.roundRectPath(ctx, -dc / 2, -dc / 2, dc, dc, dc * 0.12);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 228, 210, .85)';
          ctx.lineWidth = Math.max(1, u * 0.1);
          ctx.strokeRect(-dc * 0.36, -dc * 0.36, dc * 0.72, dc * 0.72);
          K.heartPath(ctx, 0, dc * 0.02, dc * 0.42, dc * 0.38);
          ctx.fillStyle = 'rgba(255, 232, 214, .92)';
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
        // hai trục cuộn gỗ đầu bịt đồng: trục trên cố định, trục dưới chạy theo phần giấy mở
        ctx.globalAlpha = a;
        [gy - truc * 0.2, gy + hien].forEach(function (ty2, k) {
          var tg = ctx.createLinearGradient(0, ty2 - truc / 2, 0, ty2 + truc / 2);
          tg.addColorStop(0, '#2a160a');
          tg.addColorStop(0.4, '#7a4a24');
          tg.addColorStop(0.6, '#5a3418');
          tg.addColorStop(1, '#1e0e04');
          ctx.fillStyle = tg;
          K.roundRectPath(ctx, gx - ro, ty2 - truc / 2, gw + ro * 2, truc, truc * 0.4);
          ctx.fill();
          ctx.fillStyle = '#d4a854';
          var dau = truc * (k ? 1.25 : 1.1);
          K.roundRectPath(ctx, gx - ro - dau * 0.9, ty2 - dau / 2, dau, dau, dau * 0.35);
          ctx.fill();
          K.roundRectPath(ctx, gx + gw + ro - dau * 0.1, ty2 - dau / 2, dau, dau, dau * 0.35);
          ctx.fill();
        });
      });
    },

    /* DÂY PHƠI: hai tấm ảnh kẹp tre trên dây phơi giữa hai cọc tre, đung đưa trong gió (dọc: hai dây trên dưới). */
    'day-phoi': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var d = u * 1.3;
      var c0 = W * (P ? 0.06 : 0.035);
      var c1 = W - c0;
      var dat = P ? H * 0.95 : H * 0.96;
      var dong = [];   // mỗi dây: [y hai đầu, độ võng, các tấm]
      if (P) {
        dong.push([H * 0.06, H * 0.012, [0]]);
        dong.push([H * 0.5, H * 0.012, [1]]);
      } else {
        dong.push([H * 0.1, H * 0.035, [0, 1]]);
      }
      var a0 = S.hien(lt, dur, 0);
      ctx.save();
      ctx.globalAlpha = a0;
      // cọc tre đứng hai bên (đầu cọc có chạc)
      tre(ctx, c0, dong[0][0] - u * 2.2, c0, dat, d, 1.9);
      tre(ctx, c1, dong[0][0] - u * 2.2, c1, dat, d, 4.6);
      khomLua(ctx, R, c0, dat + u * 0.4, u * 4.5, u * 6, 5, lt, 31);
      khomLua(ctx, R, c1, dat + u * 0.4, u * 4.5, u * 6, 5, lt, 47);
      ctx.restore();
      dong.forEach(function (dy) {
        var y0 = dy[0];
        var vong = dy[1];
        var dayY = function (x) {
          var k = (x - c0) / (c1 - c0);
          return y0 + vong * 4 * k * (1 - k);
        };
        // dây phơi: võng nhẹ, rung theo gió
        var rung = Math.sin(lt * 1.3) * vong * 0.08;
        ctx.save();
        ctx.globalAlpha = a0;
        ctx.strokeStyle = 'rgba(60, 40, 18, .95)';
        ctx.lineWidth = Math.max(1, u * 0.16);
        ctx.beginPath();
        ctx.moveTo(c0, y0);
        ctx.quadraticCurveTo((c0 + c1) / 2, y0 + vong * 2 + rung, c1, y0);
        ctx.stroke();
        ctx.restore();
        var n = dy[2].length;
        dy[2].forEach(function (thu, j) {
          var slot = s.slots[thu];
          if (!slot) return;
          var w = P ? W * 0.76 : W * 0.375;
          var h = P ? H * 0.34 : H * 0.6;
          var mep = u * 0.9;
          var day = u * 2.4;                  // mép dưới giấy ảnh dày hơn
          var cx = n === 1 ? W / 2 : W * (j ? 0.715 : 0.285);
          var top = dayY(cx) + u * 0.3;
          var pw = w + mep * 2;
          var ph = h + mep + day;
          var a = S.hien(lt, dur, thu * 0.18);
          var goc = Math.sin(lt * 1.1 + thu * 1.9) * 0.011 + Math.sin(lt * 0.47 + thu) * 0.006;
          boc(ctx, R, slot, cx, top + ph / 2, function () {
            ctx.translate(cx, top);
            ctx.rotate(goc);
            ctx.translate(-cx, -top);
            ctx.translate(0, -(1 - a) * u * 1.2);
            ctx.globalAlpha = a;
            bong(ctx, R, cx - pw / 2, top, pw, ph, a * 0.7);
            ctx.globalAlpha = a;
            ctx.fillStyle = '#f0e6d0';
            ctx.fillRect(cx - pw / 2, top, pw, ph);
            ctx.fillStyle = pat(ctx, R, 'giay');
            ctx.save();
            ctx.globalAlpha = a * 0.45;
            ctx.fillRect(cx - pw / 2, top, pw, ph);
            ctx.restore();
            anhVao(ctx, R, slot, cx - w / 2, top + mep, w, h, lt, dur);
            ctx.strokeStyle = 'rgba(60, 40, 16, .35)';
            ctx.lineWidth = Math.max(1, u * 0.08);
            ctx.strokeRect(cx - w / 2, top + mep, w, h);
            // hai kẹp tre
            [-1, 1].forEach(function (b) {
              var kx = cx + b * pw * 0.36;
              ctx.save();
              ctx.translate(kx, top);
              ctx.rotate(b * 0.06);
              var kg = ctx.createLinearGradient(-u * 0.5, 0, u * 0.5, 0);
              kg.addColorStop(0, '#7c5626');
              kg.addColorStop(0.5, '#e4c584');
              kg.addColorStop(1, '#6e4a1e');
              ctx.fillStyle = kg;
              K.roundRectPath(ctx, -u * 0.48, -u * 1.5, u * 0.96, u * 3.4, u * 0.3);
              ctx.fill();
              ctx.fillStyle = 'rgba(40, 24, 8, .7)';
              ctx.fillRect(-u * 0.48, -u * 0.12, u * 0.96, u * 0.24);
              ctx.restore();
            });
          });
        });
      });
    },

    /* PHÊN TRE: đôi tấm phên tre đan lồng ảnh, nẹp tre bốn mép, buộc cói vào nhau; ngang: chân tre cắm ruộng. */
    'phen-tre': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var le = u * 2.8;
      var w = P ? W * 0.74 : W * 0.345;
      var h = P ? H * 0.355 : H * 0.62;
      var pw = w + le * 2;
      var ph = h + le * 2;
      var tam = P ? [[W / 2, H * 0.27], [W / 2, H * 0.725]] : [[W * 0.285, H * 0.49], [W * 0.715, H * 0.49]];
      var nghieng = [-0.012, 0.012];
      s.slots.forEach(function (slot, i) {
        var cx = tam[i][0];
        var cy = tam[i][1];
        var a = S.hien(lt, dur, i * 0.2);
        boc(ctx, R, slot, cx, cy, function () {
          ctx.translate(cx, cy + (1 - a) * u * 1.4);
          ctx.rotate(nghieng[i]);
          ctx.translate(-cx, -cy);
          var x = cx - pw / 2;
          var y = cy - ph / 2;
          ctx.globalAlpha = a;
          bong(ctx, R, x, y, pw, ph, a * 0.75);
          S.quang(ctx, R, cx + pw * 0.2, cy, Math.max(pw, ph) * 0.9, a * 0.25);
          ctx.globalAlpha = a;
          ctx.fillStyle = pat(ctx, R, 'dan');
          ctx.fillRect(x, y, pw, ph);
          // nắng chiều hắt chéo lên mặt phên
          var gr = ctx.createLinearGradient(x, y, x + pw, y + ph);
          gr.addColorStop(0, 'rgba(20, 10, 30, .35)');
          gr.addColorStop(0.6, 'rgba(20, 10, 30, 0)');
          gr.addColorStop(1, 'rgba(255, 170, 80, .18)');
          ctx.fillStyle = gr;
          ctx.fillRect(x, y, pw, ph);
          // khe lồng ảnh: viền tối mảnh như mép phên cắt
          ctx.fillStyle = 'rgba(30, 18, 6, .75)';
          ctx.fillRect(cx - w / 2 - u * 0.25, cy - h / 2 - u * 0.25, w + u * 0.5, h + u * 0.5);
          anhVao(ctx, R, slot, cx - w / 2, cy - h / 2, w, h, lt, dur);
          // nẹp tre: hai nẹp ngang (trên, dưới) + hai nẹp dọc mảnh
          var d = u * 1.1;
          tre(ctx, x - u * 0.6, y + d * 0.3, x + pw + u * 0.6, y + d * 0.3, d, 3.3 + i);
          tre(ctx, x - u * 0.6, y + ph - d * 0.3, x + pw + u * 0.6, y + ph - d * 0.3, d, 5.1 + i);
          tre(ctx, x + d * 0.3, y, x + d * 0.3, y + ph, d * 0.8, 7.7 + i);
          tre(ctx, x + pw - d * 0.3, y, x + pw - d * 0.3, y + ph, d * 0.8, 9.2 + i);
          buoc(ctx, x + d * 0.3, y + d * 0.3, d * 1.3);
          buoc(ctx, x + pw - d * 0.3, y + d * 0.3, d * 1.3);
          buoc(ctx, x + d * 0.3, y + ph - d * 0.3, d * 1.3);
          buoc(ctx, x + pw - d * 0.3, y + ph - d * 0.3, d * 1.3);
        });
      });
      // dây cói nối hai tấm + bó lúa treo chỗ nối
      var a2 = S.hien(lt, dur, 0.4);
      if (a2 <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = a2;
      ctx.strokeStyle = '#d4b67c';
      ctx.lineWidth = Math.max(1, u * 0.16);
      ctx.beginPath();
      if (P) {
        var yA = tam[0][1] + ph / 2;
        var yB = tam[1][1] - ph / 2;
        [-0.3, 0.3].forEach(function (k) {
          ctx.moveTo(W / 2 + pw * k, yA - u * 0.4);
          ctx.lineTo(W / 2 + pw * k + u * 0.4, yB + u * 0.4);
        });
        ctx.stroke();
      } else {
        var xA = tam[0][0] + pw / 2;
        var xB = tam[1][0] - pw / 2;
        [-0.3, 0.3].forEach(function (k) {
          ctx.moveTo(xA - u * 0.4, H * 0.49 + ph * k);
          ctx.lineTo(xB + u * 0.4, H * 0.49 + ph * k + u * 0.4);
        });
        ctx.stroke();
        // hai chân tre cắm xuống ruộng dưới mỗi tấm, khóm lúa che chân
        var dat = H * 0.955;
        [tam[0][0] - pw * 0.3, tam[0][0] + pw * 0.3, tam[1][0] - pw * 0.3, tam[1][0] + pw * 0.3].forEach(function (cx, i) {
          tre(ctx, cx, H * 0.49 + ph / 2 - u * 0.5, cx, dat, u * 1.1, 12.3 + i);
          khomLua(ctx, R, cx, dat + u * 0.3, u * 4, u * 5.5, 5, lt, 91 + i * 7);
        });
      }
      ctx.restore();
    },

    /* BA GIAN: nếp nhà ba gian mái rạ — gian giữa ảnh lớn, hai gian bên ảnh vừa (dọc: gian trên lớn, hai gian dưới). */
    'ba-gian': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var a0 = S.hien(lt, dur, 0);
      var o;      // ô ảnh: [x, y, w, h]
      var cot;    // cột tre: [x, y trên, y dưới]
      var mai;    // mái: [nóc trái, nóc phải, y nóc, hiên trái, hiên phải, y hiên]
      var nen;    // nền đất: [x0, x1, y]
      if (P) {
        var wc = W * 0.82;
        var hc = H * 0.385;
        var ws = W * 0.39;
        var hs = H * 0.28;
        var yc = H * 0.145;
        var ys = H * 0.57;
        o = [[W / 2 - wc / 2, yc, wc, hc], [W / 2 - u * 1.3 - ws, ys, ws, hs], [W / 2 + u * 1.3, ys, ws, hs]];
        cot = [[W * 0.06, H * 0.12, H * 0.875], [W * 0.94, H * 0.12, H * 0.875], [W / 2, ys - u * 1.6, H * 0.875]];
        mai = [W * 0.27, W * 0.73, H * 0.045, W * 0.045, W * 0.955, H * 0.122];
        nen = [W * 0.035, W * 0.965, H * 0.875];
      } else {
        var wc2 = W * 0.36;
        var hc2 = H * 0.63;
        var ws2 = W * 0.245;
        var hs2 = H * 0.49;
        var gap = u * 2.6;
        var xc = W / 2 - wc2 / 2;
        o = [[xc, H * 0.24, wc2, hc2], [xc - gap - ws2, H * 0.305, ws2, hs2], [xc + wc2 + gap, H * 0.305, ws2, hs2]];
        cot = [[xc - gap / 2, H * 0.2, H * 0.905], [xc + wc2 + gap / 2, H * 0.2, H * 0.905],
          [xc - gap * 1.5 - ws2, H * 0.2, H * 0.905], [xc + wc2 + gap * 1.5 + ws2, H * 0.2, H * 0.905]];
        mai = [W * 0.21, W * 0.79, H * 0.05, W * 0.035, W * 0.965, H * 0.205];
        nen = [W * 0.03, W * 0.97, H * 0.905];
      }
      ctx.save();
      ctx.globalAlpha = a0;
      // nền đất nện + bậc hè
      var ny = nen[2];
      var ng = ctx.createLinearGradient(0, ny, 0, ny + u * 1.8);
      ng.addColorStop(0, '#8a6034');
      ng.addColorStop(0.3, '#5e3e1e');
      ng.addColorStop(1, '#2e1c0c');
      ctx.fillStyle = ng;
      ctx.fillRect(nen[0], ny, nen[1] - nen[0], u * 1.8);
      // cột tre
      cot.forEach(function (c, i) { tre(ctx, c[0], c[1], c[0], c[2], u * 1.3, 2.7 + i * 1.9); });
      // bóng mái hắt xuống sau cột
      bong(ctx, R, mai[3], mai[2], mai[4] - mai[3], mai[5] - mai[2], a0 * 0.6);
      ctx.restore();
      // ảnh từng gian
      s.slots.forEach(function (slot, i) {
        var b = o[i];
        if (!b) return;
        var a = S.hien(lt, dur, 0.15 + i * 0.12);
        var cx = b[0] + b[2] / 2;
        var cy = b[1] + b[3] / 2;
        boc(ctx, R, slot, cx, cy, function () {
          ctx.translate(0, (1 - a) * u * 1.2);
          ctx.globalAlpha = a;
          bong(ctx, R, b[0], b[1], b[2], b[3], a * 0.55);
          ctx.globalAlpha = a;
          // khung gỗ mít sẫm quanh ô gian
          var k = u * 0.75;
          var gg = ctx.createLinearGradient(b[0] - k, 0, b[0] + b[2] + k, 0);
          gg.addColorStop(0, '#3a2210');
          gg.addColorStop(0.5, '#6e4422');
          gg.addColorStop(1, '#3a2210');
          ctx.fillStyle = gg;
          ctx.fillRect(b[0] - k, b[1] - k, b[2] + k * 2, b[3] + k * 2);
          anhVao(ctx, R, slot, b[0], b[1], b[2], b[3], lt, dur);
          chiVien(ctx, R, b[0], b[1], b[2], b[3]);
        });
      });
      // mái rạ: thân mái hình thang lợp rạ, diềm rạ tua so le ở hiên, bờ nóc
      ctx.save();
      ctx.globalAlpha = a0;
      ctx.translate(0, -(1 - a0) * u * 1.2);
      ctx.beginPath();
      ctx.moveTo(mai[0], mai[2]);
      ctx.lineTo(mai[1], mai[2]);
      ctx.quadraticCurveTo(mai[1] + (mai[4] - mai[1]) * 0.6, mai[2] + (mai[5] - mai[2]) * 0.55, mai[4], mai[5]);
      var tua = Math.max(10, Math.round((mai[4] - mai[3]) / (u * 0.55)));
      for (var t = 1; t <= tua; t++) {
        var tx = mai[4] - (mai[4] - mai[3]) * t / tua;
        var tb = u * 0.55 / 2;
        ctx.lineTo(tx + tb + (K.hash(t * 2.7) - 0.5) * u * 0.4, mai[5] + u * (0.3 + K.hash(t * 1.3) * 1.2));
        ctx.lineTo(tx, mai[5] + u * K.hash(t * 4.1) * 0.25);
      }
      ctx.quadraticCurveTo(mai[3] + (mai[0] - mai[3]) * 0.4, mai[2] + (mai[5] - mai[2]) * 0.55, mai[0], mai[2]);
      ctx.closePath();
      ctx.fillStyle = pat(ctx, R, 'ra');
      ctx.fill();
      var mg = ctx.createLinearGradient(0, mai[2], 0, mai[5] + u);
      mg.addColorStop(0, 'rgba(30, 14, 30, .45)');
      mg.addColorStop(0.55, 'rgba(30, 14, 30, .05)');
      mg.addColorStop(1, 'rgba(255, 160, 70, .2)');
      ctx.fillStyle = mg;
      ctx.fill();
      // nắng chiều hắt mép mái bên phải
      var rg = ctx.createLinearGradient(mai[3], 0, mai[4], 0);
      rg.addColorStop(0, 'rgba(255, 170, 90, 0)');
      rg.addColorStop(0.75, 'rgba(255, 170, 90, 0)');
      rg.addColorStop(1, 'rgba(255, 170, 90, .22)');
      ctx.fillStyle = rg;
      ctx.fill();
      // bờ nóc + dây lạt buộc rạ chạy ngang
      tre(ctx, mai[0] - u * 1.5, mai[2], mai[1] + u * 1.5, mai[2], u * 1.3, 8.1);
      ctx.strokeStyle = 'rgba(70, 46, 18, .7)';
      ctx.lineWidth = Math.max(1, u * 0.18);
      ctx.beginPath();
      var yl = mai[2] + (mai[5] - mai[2]) * 0.55;
      ctx.moveTo(mai[0] + (mai[3] - mai[0]) * 0.55, yl);
      ctx.lineTo(mai[1] + (mai[4] - mai[1]) * 0.55, yl);
      ctx.stroke();
      ctx.restore();
    },

    /* GIÀN TRE: giàn tre ô vuông 2 × 2, nút buộc cói; hai bó lúa phơi treo ngược ở đầu sào (dọc: bó lúa tựa chân giàn). */
    'gian-tre': function (ctx, R, s, lt, dur) {
      var W = R.W;
      var H = R.H;
      var u = R.u;
      var P = R.portrait;
      var w = P ? W * 0.4 : W * 0.29;
      var h = P ? H * 0.27 : H * 0.37;
      var g = u * 2.4;               // khe giữa hai ô (chỗ cây tre)
      var d = u * 1.4;
      var tw = w * 2 + g;
      var th = h * 2 + g;
      var x0 = W / 2 - tw / 2;
      var y0 = (P ? H * 0.47 : H * 0.5) - th / 2;
      var xs = [x0 - g / 2, x0 + w + g / 2, x0 + tw + g / 2];
      var ys = [y0 - g / 2, y0 + h + g / 2, y0 + th + g / 2];
      var a0 = S.hien(lt, dur, 0);
      var sao = P ? 0 : u * 6;       // sào trên thò ra hai đầu để treo lúa
      ctx.save();
      ctx.globalAlpha = a0;
      bong(ctx, R, xs[0], ys[0], xs[2] - xs[0], ys[2] - ys[0], a0 * 0.6);
      S.quang(ctx, R, W * 0.56, H * 0.5, Math.max(tw, th) * 1.0, a0 * 0.28);
      ctx.restore();
      s.slots.forEach(function (slot, i) {
        var x = x0 + (i % 2) * (w + g);
        var y = y0 + Math.floor(i / 2) * (h + g);
        var a = S.hien(lt, dur, 0.12 + i * 0.1);
        boc(ctx, R, slot, x + w / 2, y + h / 2, function () {
          ctx.translate(0, (1 - a) * u * 1.2);
          ctx.globalAlpha = a;
          var m = u * 0.55;
          ctx.fillStyle = '#e8d8b4';
          ctx.fillRect(x - m, y - m, w + m * 2, h + m * 2);
          ctx.fillStyle = pat(ctx, R, 'vai');
          ctx.fillRect(x - m, y - m, w + m * 2, h + m * 2);
          anhVao(ctx, R, slot, x, y, w, h, lt, dur);
          ctx.strokeStyle = 'rgba(50, 32, 12, .45)';
          ctx.lineWidth = Math.max(1, u * 0.1);
          ctx.strokeRect(x, y, w, h);
        });
      });
      ctx.save();
      ctx.globalAlpha = a0;
      // giàn: ba sào ngang, ba cột dọc (thò quá nút một đoạn như tre buộc tay)
      var thua = u * 1.4;
      ys.forEach(function (yy, i) {
        tre(ctx, xs[0] - thua - (i === 0 ? sao : 0), yy, xs[2] + thua + (i === 0 ? sao : 0), yy, d, 1.3 + i * 2.1);
      });
      xs.forEach(function (xx, i) { tre(ctx, xx, ys[0] - thua, xx, ys[2] + thua, d, 2.9 + i * 1.7); });
      xs.forEach(function (xx) { ys.forEach(function (yy) { buoc(ctx, xx, yy, d * 1.3); }); });
      if (!P) {
        // hai bó lúa phơi treo ngược ở đầu sào trên
        [xs[0] - thua - sao * 0.55, xs[2] + thua + sao * 0.55].forEach(function (bx, i) {
          var lac = Math.sin(lt * 1.2 + i * 2) * 0.05;
          var ex = bx + Math.sin(lac) * u * 1.8;
          ctx.strokeStyle = 'rgba(60, 40, 16, .9)';
          ctx.lineWidth = Math.max(1, u * 0.12);
          ctx.beginPath();
          ctx.moveTo(bx, ys[0]);
          ctx.lineTo(ex, ys[0] + u * 1.8);
          ctx.stroke();
          boTreo(ctx, R, ex, ys[0] + u * 2, u * 13, lt, 71 + i * 9);
        });
      } else {
        boLua(ctx, R, xs[2] - u * 1.6, ys[2] + u * 2.6, 0.35, u * 7, lt, 77);
        boLua(ctx, R, xs[0] + u * 1.6, ys[2] + u * 2.6, -0.35, u * 7, lt, 83);
      }
      ctx.restore();
    }
  };

  S.dinh('ruong-lua', {
    effect: 'ruong-lua',
    mau: [VANG, CAM, KEM],
    nen: ['#1c1838', '#5a3466', '#c87a4a'],
    layouts: LAYOUTS,
    setup: function (R) {
      R.rlVan = { giay: veGiay(), vai: veVai(), dan: veDan(), ra: veRa() };
      R.rlPat = {};
    },
    theme: {
      ink: '#fff6e2',
      inkSoft: '#f0dcb4',
      accent: '#ffcf7a',
      accentDeep: '#ffe0a8',
      line: '240, 200, 110',
      metal: [[0, '#fff6dc'], [0.32, '#ffdc8e'], [0.62, '#e8a24c'], [1, '#fff2d2']],
      shine: '255, 238, 200',
      textGlow: 'rgba(255, 170, 70, .4)',
      textHalo: 'rgba(18, 10, 4, .9)',
      paper: '#2c1e14',
      paperStroke: 'rgba(240, 200, 110, .5)',
      printRadius: 0.3,
      blank: '#3a2a20',
      blankLine: '240, 200, 110',
      blankText: '255, 240, 214',
      blankLabel: '240, 222, 196',
      shadow: 'rgba(10, 6, 2, .85)',
      shadowAlpha: 0.6,
      portraitShadowAlpha: 0.6,
      mark: 'heart',
      portrait: 'arch',
      vignette: '14, 8, 18',
      wash: '30, 18, 30'
    }
  });
})(window);
