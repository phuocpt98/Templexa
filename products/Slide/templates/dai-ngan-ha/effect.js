/*
 * Mẫu cưới "Dải Ngân Hà" (dai-ngan-ha) — user gửi ảnh mẫu 2026-10-11: bầu trời vũ trụ sâu thẳm,
 * một dải ngân hà trắng xanh vắt chéo khung, kèm chuyển động của vũ trụ.
 *
 * ⚠️ Đã có mẫu "Vũ trụ" (vu-tru) rồi, nhưng mẫu đó là THIÊN HÀ XOẮN ỐC TÍM HỒNG có hành tinh và
 *    sao chổi — ồn và rực. Ảnh user gửi thì ngược hẳn: gần như đen, TRẦM, chỉ một dải sáng
 *    trắng-xanh vắt chéo. Nên đây là mẫu riêng chứ không sửa mẫu cũ.
 *
 * Nét nhận dạng:
 *   - trời đen ngả chàm, SAO DÀY ĐẶC li ti ở ba tầng sâu;
 *   - một DẢI NGÂN HÀ vắt chéo từ trên phải xuống dưới trái: lõi sáng trắng-xanh, hai mép tan dần,
 *     và quan trọng nhất là mấy VỆT BỤI TỐI cắt ngang lòng dải — thiếu vệt bụi thì chỉ ra một
 *     vệt bôi sáng, không ra ngân hà;
 *   - một dải mờ thứ hai ở góc dưới trái cho khung có chiều sâu;
 *   - giữa khung để trống cho chữ: dải chính bám nửa trên, dải phụ bám góc dưới.
 *
 * CHUYỂN ĐỘNG CỦA VŨ TRỤ (user yêu cầu):
 *   - ba tầng sao TRÔI với tốc độ khác nhau dọc trục dải — tầng gần trôi nhanh hơn tầng xa, mắt
 *     đọc ra chiều sâu (thị sai);
 *   - cả dải ngân hà nghiêng qua lại một góc rất nhỏ, như cả bầu trời đang quay chậm;
 *   - sao lấp lánh so le; một đợt sáng chạy dọc thân dải như mây bụi đang cuộn.
 * Chuyển cảnh: cả dải BỪNG sáng một nhịp và đợt sáng chạy nhanh hơn, kèm vài ngôi sao loé to.
 *
 * ⚠️ Dải ngân hà dựng MỘT LẦN ở ĐỘ PHÂN GIẢI THẤP rồi `drawImage` phóng to — mép tự mềm, mà mỗi
 *    khung chỉ tốn một lượt vẽ. Vẽ nhiễu ở cỡ thật thì tụt hẳn khung hình.
 * ⚠️ Tầng sao trôi phải vẽ LẶP (bốn lượt ở các vị trí đã bọc vòng) — vẽ một lượt là trôi hết sao
 *    thì màn trống trơn.
 * ⚠️ Chỗ nào tô CỘNG SÁNG (`lighter`) phải `save/restore` quanh nó, để sót là mọi thứ vẽ sau đều
 *    sáng rực lên.
 * ⚠️ Mọi chuyển động tính THẲNG từ `t`, không cộng dồn theo khung — video xuất ra phải giống hệt
 *    màn chiếu.
 * ⚠️ Nền TỐI: chữ trắng kem, nệm quanh chữ phải TỐI.
 */
(function () {
  'use strict';

  var E = window.SlideEffect2D;
  var TAU = Math.PI * 2;
  var DROP = 1.2;
  var BUNG = 3.2;          // một nhịp chuyển cảnh kéo dài bấy nhiêu giây
  var TUA = 7;             // tua thêm bấy nhiêu GIÂY đường đi trong một nhịp ấy

  /* Trục dải ngân hà — DÙNG CHUNG cho lớp sáng và cho chỗ rắc sao. Hai bên mà lệch nhau thì sao
     dồn một nơi, ánh sáng một nẻo. */
  var BAND_CONG = 0.2;
  var BAND_LECH = -0.12;

  var TROI_TREN = '#03040c';
  var TROI_GIUA = '#070a1b';
  var TROI_DUOI = '#04050f';

  /** Bọc vòng về khoảng [0, span) — `t` có thể ÂM lúc mở màn, `%` của JS trả số âm. */
  function wrap(v, span) {
    return ((v % span) + span) % span;
  }

  // ── Hình vẽ sẵn ───────────────────────────────────────────────────────────

  /**
   * Một tầng sao.
   *
   * ⚠️ Vẽ bằng `arc()` bán kính dưới 1 là ra một VỆT XÁM NHOÈ, không ra ngôi sao — phóng to lên
   *    soi thì thấy ngay (user báo "sao to quá, chưa chân thật" 2026-10-11). Trời sao thật thì
   *    tuyệt đại đa số là ĐIỂM ẢNH ĐƠN: vẽ `fillRect(x|0, y|0, 1, 1)` cho nét căng, chỉ vài ngôi
   *    sáng nhất mới đủ lớn để thành một chấm tròn có quầng.
   * ⚠️ Độ sáng rải theo LUỸ THỪA CAO (mũ 4): trời thật là hằng hà sa số sao mờ, thỉnh thoảng mới
   *    một ngôi sáng. Rải đều là ra màn hạt tấm.
   */
  function buildStars(W, H, rand, so, sangMax, toNhat, domDai, chiLayDiem) {
    var c = chiLayDiem ? null : E.makeCanvas(W, H);
    var g = c ? c.getContext('2d') : null;
    var ds = [];
    for (var i = 0; i < so; i++) {
      var x, y;
      /* ⚠️ ĐÂY MỚI LÀ THỨ LÀM RA DẢI NGÂN HÀ: dải sáng trên trời thật chính là SAO DÀY ĐẶC dồn
         lại, không phải một lớp sương riêng. Rải sao đều khắp rồi phủ một vệt sáng lên là ra
         mấy vệt khói bôi — user bảo "chưa rõ nét, chưa chân thật". Nên phần lớn sao phải rơi
         vào quanh TRỤC DẢI, càng xa trục càng thưa. */
      if (rand() < domDai) {
        /* ⚠️ Gieo quanh trục thì rất nhiều điểm rơi RA NGOÀI khung. Lần đầu tôi `continue` —
           tức là BỎ LUÔN ngôi đó, nên xin 4200 ngôi mà trên màn chỉ còn chừng một phần ba,
           trời ra lưa thưa. Phải GIEO LẠI tới khi trúng khung. */
        var ok = false;
        for (var thu = 0; thu < 12 && !ok; thu++) {
          var doc = rand();
          // lệch khỏi trục theo hình chuông: cộng ba số ngẫu nhiên là ra gần phân bố chuẩn
          var ng = (rand() + rand() + rand() - 1.5) * 0.4;
          var ux = ng + 1 - Math.sin(doc * 2.7 + 0.5) * BAND_CONG - BAND_LECH;  // u + v
          var uy = 2 * doc - 1;                                                  // u - v
          x = Math.floor((ux + uy) / 2 * W);
          y = Math.floor((ux - uy) / 2 * H);
          ok = x >= 0 && x < W && y >= 0 && y < H;
        }
        if (!ok) { x = Math.floor(rand() * W); y = Math.floor(rand() * H); }
      } else {
        x = Math.floor(rand() * W);
        y = Math.floor(rand() * H);
      }
      var m = Math.pow(rand(), 4);                 // 0 = mờ nhất, 1 = sáng nhất
      /* ⚠️ Phần lớn sao chỉ chiếm ĐÚNG MỘT điểm ảnh — không thể nhỏ hơn được nữa. Nên thứ làm
         cho chúng "khác cỡ nhau" trong mắt người là ĐỘ SÁNG, không phải bán kính. Đo được: 91%
         số sao rộng đúng 1px, mà hồi đó dải sáng hẹp nên nhìn đồng loạt như nhau (user báo
         "kích thước đang bị đều nhau" 2026-10-11). Kéo đuôi dưới xuống thật mờ (0,04) thì mắt
         đọc ra sao gần – sao xa. */
      var a = Math.min(1, (0.04 + m * 1.15) * sangMax);
      // sắc: đa số trắng, ít ngả lam, rất ít ngả hổ phách — đúng kiểu trời sao chụp thật
      var am = rand();
      var mau = am < 0.14 ? '198, 216, 255' : am > 0.93 ? '255, 236, 206' : '248, 250, 255';
      /* ⚠️ LÕI LUÔN LÀ MỘT ĐIỂM ẢNH ĐẶC (`fillRect`). Vẽ ngôi sáng bằng `arc()` bán kính dưới
         1 thì trình duyệt khử răng cưa, độ phủ chưa tới một điểm — ĐO ĐƯỢC: cả khung 1920×1080
         KHÔNG có điểm nào vượt 160/255, trong khi ảnh trời sao thật thì sao sáng chạm 240–255.
         Quầng vẽ TRƯỚC, lõi vẽ ĐÈ LÊN SAU, nếu không quầng làm nhạt mất lõi. */
      /* ⚠️ Chỉ ngôi THẬT sáng mới đủ to thành chấm tròn, và trần phải thấp: để tới 2,45px thì
         kèm quầng 5,4px — nổi cộm hẳn lên giữa một rừng chấm 1px (user báo "sao to quá"). */
      if (chiLayDiem) {
        /* ox/oy: phần lẻ dưới điểm ảnh RIÊNG mỗi ngôi, lấy bằng hàm băm (không ăn vào dãy rand — bầu trời giữ y bố
           cục cũ). Xem veSaoSang. */
        ds.push({ x: x, y: y, ox: E.hash2(i, 71), oy: E.hash2(i, 73), a: a, mau: mau,
          r: m > 0.82 ? 0.7 + (m - 0.82) / 0.18 * toNhat : 0, pha: rand() * TAU, sp: 0.25 + rand() * 0.9 });
        continue;
      }
      if (m > 0.82 && toNhat > 1) {
        var r = 0.7 + (m - 0.82) / 0.18 * toNhat;
        g.fillStyle = 'rgba(' + mau + ', ' + (a * 0.16).toFixed(3) + ')';
        g.beginPath();
        g.arc(x + 0.5, y + 0.5, r * 1.9, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(' + mau + ', ' + (a * 0.5).toFixed(3) + ')';
        g.beginPath();
        g.arc(x + 0.5, y + 0.5, r, 0, TAU);
        g.fill();
      }
      g.fillStyle = 'rgba(' + mau + ', ' + a.toFixed(3) + ')';
      g.fillRect(x, y, 1, 1);
    }
    return chiLayDiem ? ds : c;
  }

  /**
   * Vẽ tầng sao SÁNG từ danh sách điểm, mỗi ngôi tự làm tròn vị trí của mình.
   *
   * ⚠️ Vì sao không blit sẵn như hai tầng kia: muốn lõi sao nét căng thì phải vẽ đúng điểm ảnh,
   *    mà blit rồi làm tròn cả tầng thì CẢ NGHÌN NGÔI NHẢY MỘT ĐIỂM CÙNG LÚC — đo được một cú
   *    nhọn gấp 126× hai khung kề (e2e-chuyen-canh-muot.js). Từng ngôi tự làm tròn thì mỗi lúc
   *    chỉ vài ngôi bước, mắt không thấy gì.
   */
  function veSaoSang(ctx, ds, w, h, dx, dy, t, manh) {
    for (var i = 0; i < ds.length; i++) {
      var n = ds[i];
      /* ⚠️ Toạ độ gốc là SỐ NGUYÊN, cả tầng trôi cùng một độ dời: không có phần lẻ riêng (ox/oy) thì cả nghìn ngôi
         vẫn bước một điểm ảnh trong CÙNG MỘT KHUNG — đo được nhọn 4,5× hai khung kề (2026-10-25). */
      var x = Math.round(wrap(n.x + n.ox + dx, w));
      var y = Math.round(wrap(n.y + n.oy + dy, h));
      // nhấp nháy bằng ĐỘ SÁNG — đó mới là cái làm trời sao có hồn, không phải quầng to
      var a = n.a * manh * (0.68 + 0.32 * Math.sin(t * n.sp + n.pha));
      if (n.r > 0) {
        ctx.fillStyle = 'rgba(' + n.mau + ', ' + (a * 0.16).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(x + 0.5, y + 0.5, n.r * 1.9, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(' + n.mau + ', ' + (a * 0.5).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(x + 0.5, y + 0.5, n.r, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(' + n.mau + ', ' + a.toFixed(3) + ')';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  /**
   * DẢI NGÂN HÀ. Dựng ở ĐỘ PHÂN GIẢI THẤP theo ĐÚNG TỈ LỆ KHUNG rồi phóng to 1:1 lên khung.
   *
   * ⚠️ Lần đầu tôi dựng ở canvas VUÔNG rồi kéo ra gấp đôi đường chéo — dải phình thành một mảng
   *    xám trùm kín khung, không còn ra cái dải nào. Dựng đúng tỉ lệ khung thì hình trong sprite
   *    CHÍNH LÀ hình cuối cùng, chỉnh bao nhiêu thấy bấy nhiêu.
   * ⚠️ Hạt nhiễu lấy bằng `sin(i*12.9898 + j*78.233)` (mẹo quen thuộc) thì ở độ phân giải thấp
   *    phóng to lên NỔI VÂN NGANG rõ mồn một. Phải dùng hàm băm thật (`E.hash2`) — ra nhiễu trắng,
   *    phóng to thành hạt mịn.
   *
   * `day` = bề dày dải (càng nhỏ càng hẹp), `cong` = độ uốn, `lech` = đẩy dải lệch khỏi tâm.
   */
  function buildBand(NW, NH, seed, cong, day, lech) {
    NW = Math.max(1, Math.round(NW) || 1);
    NH = Math.max(1, Math.round(NH) || 1);
    var c = E.makeCanvas(NW, NH);
    var g = c.getContext('2d');
    var img = g.createImageData(NW, NH);
    var d = img.data;
    var i, j, k;

    // mấy vệt bụi tối cắt ngang thân dải — thiếu chúng thì chỉ ra một vệt bôi sáng
    var bui = [];
    for (i = 0; i < 8; i++) {
      bui.push({
        s: E.hash2(seed, i * 7 + 1),
        w: 0.025 + E.hash2(seed, i * 7 + 2) * 0.055,
        sau: 0.5 + E.hash2(seed, i * 7 + 3) * 0.45,
        lech: (E.hash2(seed, i * 7 + 4) - 0.5) * 0.7
      });
    }
    // cục mây sáng/tối rải dọc thân dải
    var cuc = [];
    for (i = 0; i < 90; i++) {
      var ts = E.hash2(seed + 90, i);                  // nằm dọc theo trục dải
      cuc.push({
        t: ts,
        n: (E.hash2(seed + 91, i) - 0.5) * 0.5,        // lệch ngang khỏi trục
        /* ⚠️ Cục mây to là ra mấy vệt khói bôi. Nhỏ và nhiều thì mới thành vân mây của dải. */
        r: 0.016 + E.hash2(seed + 92, i) * 0.03,
        k: (E.hash2(seed + 93, i) - 0.5) * 0.7
      });
    }

    for (j = 0; j < NH; j++) {
      var v = j / (NH - 1);
      for (i = 0; i < NW; i++) {
        var u = i / (NW - 1);
        /* Trục dải: đường chéo từ trên phải xuống dưới trái, uốn nhẹ một nhịp sin.
           `ngang` = lệch khỏi trục, `doc` = đi dọc theo trục. */
        var ngang = u + v - 1 + Math.sin(u * 2.7 + 0.5) * cong + lech;
        var doc = (u - v + 1) / 2;
        var kc = ngang / day;
        var sang = Math.exp(-kc * kc * 2.2);

        for (k = 0; k < cuc.length; k++) {
          var dt = doc - cuc[k].t;
          var dn = (ngang - cuc[k].n * day) / day;
          /* ⚠️ Hệ số 4 trên `dt` kéo cục mây dài ngoẵng dọc trục -> ra VỆT KHÓI BÔI.
             Để gần tròn (1,4) thì thành vân mây, đúng kiểu ảnh ngân hà thật. */
          var dd = (dt * dt * 1.4 + dn * dn * 0.6) / (cuc[k].r * cuc[k].r);
          if (dd < 4) sang *= 1 + cuc[k].k * Math.exp(-dd) * 0.8;
        }
        for (k = 0; k < bui.length; k++) {
          var e = (doc - bui[k].s + bui[k].lech * ngang) / bui[k].w;
          sang *= 1 - bui[k].sau * Math.exp(-e * e);
        }
        if (sang < 0) sang = 0;
        /* ⚠️ Hạt trộn thẳng ở ĐÂY (độ phân giải thấp) rồi phóng to là ra vón cục như phô mai —
           soi 5× thấy rõ. Thân dải để MƯỢT ở đây, hạt mịn rắc riêng bằng một lớp khác ở
           đúng cỡ màn (veHat). */

        var p = (j * NW + i) * 4;
        var am = Math.min(1, Math.abs(kc));
        d[p] = 226 - am * 58;
        d[p + 1] = 234 - am * 36;
        d[p + 2] = 252;
        d[p + 3] = Math.min(1, sang * 1.25) * 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /**
   * Lớp HẠT MỊN của thân dải, dựng ở ĐÚNG CỠ MÀN nên hạt đúng một điểm ảnh — đây là thứ làm nền
   * "rõ nét". Trộn hạt vào lúc dựng dải (độ phân giải thấp) thì phóng to lên là vón cục.
   */
  function buildGrain(W, H, seed) {
    /* ⚠️ Kẹp về ít nhất 1. `E.makeCanvas` có kẹp, nhưng `createImageData` thì KHÔNG — khung chưa
       có kích thước (canvas chưa gắn vào trang) là nó ném "Value is not of type 'long'". */
    W = Math.max(1, Math.round(W) || 1);
    H = Math.max(1, Math.round(H) || 1);
    var c = E.makeCanvas(W, H);
    var g = c.getContext('2d');
    var img = g.createImageData(W, H);
    var d = img.data;
    for (var j = 0; j < H; j++) {
      for (var i = 0; i < W; i++) {
        var v = E.hash2(i + seed, j);
        if (v < 0.86) continue;                      // chỉ 14% điểm có hạt, còn lại trong suốt
        var p = (j * W + i) * 4;
        var a = (v - 0.86) / 0.14;
        d[p] = 236; d[p + 1] = 242; d[p + 2] = 255;
        d[p + 3] = a * a * 90;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  /** Ngôi sao loé: bốn tia chữ thập + quầng tròn, dựng sẵn để loé bao nhiêu ngôi cũng nhẹ. */
  function buildFlare(R) {
    R = Math.max(2, Math.round(R) || 2);   // kẹp: khung chưa có kích thước thì R ra NaN
    var c = E.makeCanvas(R * 2, R * 2);
    var g = c.getContext('2d');
    var q = g.createRadialGradient(R, R, 0, R, R, R);
    q.addColorStop(0, 'rgba(255, 255, 255, .95)');
    q.addColorStop(0.18, 'rgba(214, 232, 255, .5)');
    q.addColorStop(1, 'rgba(180, 210, 255, 0)');
    g.fillStyle = q;
    g.beginPath();
    g.arc(R, R, R, 0, TAU);
    g.fill();
    // bốn tia
    g.globalCompositeOperation = 'lighter';
    [[1, 0], [0, 1]].forEach(function (d) {
      var lg = g.createLinearGradient(R - d[0] * R, R - d[1] * R, R + d[0] * R, R + d[1] * R);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0)');
      lg.addColorStop(0.5, 'rgba(255, 255, 255, .8)');
      lg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      g.fillStyle = lg;
      g.fillRect(R - d[0] * R - d[1] * R * 0.045, R - d[1] * R - d[0] * R * 0.045,
        d[0] * R * 2 + d[1] * R * 0.09, d[1] * R * 2 + d[0] * R * 0.09);
    });
    return c;
  }

  /** Vẽ một tầng sao đã trôi, lặp bốn góc cho liền mạch. */
  function veTang(ctx, anh, w, h, dx, dy, alpha) {
    var ox = wrap(dx, w);
    var oy = wrap(dy, h);
    ctx.globalAlpha = alpha;
    ctx.drawImage(anh, ox - w, oy - h, w, h);
    ctx.drawImage(anh, ox, oy - h, w, h);
    ctx.drawImage(anh, ox - w, oy, w, h);
    ctx.drawImage(anh, ox, oy, w, h);
    ctx.globalAlpha = 1;
  }

  E.define('dai-ngan-ha', {
    dropDuration: DROP,

    layout: function (s) {
      var w = s.w;
      var h = s.h;
      var rand = s.rand;
      var i;
      s.quiet = !!(s.opts && s.opts.quiet);

      /* Ba tầng sao. Tầng xa: nhiều, nhỏ, mờ và trôi chậm. Tầng gần: ít, to, sáng, trôi nhanh.
         Mỗi tầng một canvas cỡ bằng khung để bọc vòng cho liền. */
      var W = Math.round(w);
      var H = Math.round(h);
      var day = 0.55 + s.density * 0.75;
      /* ⚠️ Trời sao thật thì DÀY. Lúc đầu tôi rắc 520/230/70 ngôi — ra một bầu trời lơ thơ,
         nhìn không ra vũ trụ. Ảnh user gửi dày đặc hạt li ti, nên phải lên gấp ba. Tốn thêm một
         lượt dựng canvas lúc mở trang, còn mỗi khung vẫn chỉ ba lượt `drawImage`. */
      /* BỐN tầng sâu (user bảo "chưa có chiều sâu" 2026-10-11). Ba tầng thì mắt vẫn đọc ra
         một tấm phẳng; thêm một tầng CỰC MỜ, CỰC DÀY ở xa nhất thì bầu trời mới có đáy.
         Độ sáng và tốc độ đi cùng chiều: càng xa càng mờ và càng chậm — đó mới là thị sai. */
      s.tang = [
        { anh: buildStars(W, H, rand, Math.round(6200 * day), 0.46, 0, 0.78), toc: 0.18, a: 1 },
        { anh: buildStars(W, H, rand, Math.round(3000 * day), 0.68, 0, 0.7), toc: 0.55, a: 1 },
        { anh: buildStars(W, H, rand, Math.round(1200 * day), 0.9, 1.0, 0.5), toc: 1.35, a: 1 }
      ];
      // tầng gần: ít, sáng — giữ dạng DANH SÁCH ĐIỂM để vẽ từng ngôi, nét căng mà không giật
      s.saoSang = buildStars(W, H, rand, Math.round(520 * day), 1, 1.5, 0.22, true);
      s.hat = buildGrain(W, H, 13);

      /* Hai dải. Dải chính vắt chéo bám nửa trên; dải phụ mờ hơn, lệch xuống góc dưới trái.
         ⚠️ Dựng ở 200×200 rồi phóng to — vẽ ở cỡ thật là mỗi lần đổi khổ màn phải tính lại cả
            triệu điểm, chờ cả giây. */
      var NW = 300;
      var NH = Math.max(40, Math.round(NW * h / w));
      s.bandChinh = buildBand(NW, NH, 7, BAND_CONG, 0.17, BAND_LECH);
      /* ⚠️ Dải phụ lúc đầu uốn NGƯỢC chiều (cong âm) và lệch xa — nó cắt chéo qua dải chính,
         nhìn ra mấy vệt khói đi lung tung chứ không ra một dải ngân hà. Cho nó ĐI CÙNG
         CHIỀU, chỉ lệch sang một bên và mờ hơn nhiều: thành viền bụi của chính dải chính. */
      s.bandPhu = buildBand(NW, NH, 41, BAND_CONG * 0.8, 0.12, BAND_LECH + 0.34);
      s.flare = buildFlare(Math.round(Math.max(26, s.u * 2.4)));
      /* ⚠️ `E.glow(bánKính, chặngMàu)` TRẢ VỀ MỘT SPRITE, không phải lệnh vẽ — phải dựng sẵn ở
         đây rồi `drawImage`. Gọi nó như `E.glow(ctx, x, y, r, màu)` là bán kính nhận nhầm `ctx`,
         ra NaN, và trang nổ "createRadialGradient … non-finite" (đã vấp đúng vậy). */
      /* ⚠️ Quầng sao phải RẤT SÁT. Lúc đầu để bán kính `u * 2.2` → ra mấy cục tròn mờ to như
         bụi dính ống kính, user bảo "xả sáng chưa chân thật". Sao thật chỉ có lõi nhỏ + viền
         quầng hẹp; cái làm nên vẻ thật là ĐỘ SÁNG nhấp nháy, không phải cái quầng to. */
      s.quangSao = E.glow(Math.max(3, Math.round(s.u * 0.42)),
        [[0, 'rgba(255, 255, 255, 1)'], [0.4, 'rgba(214, 230, 255, .35)'], [1, 'rgba(176, 206, 255, 0)']]);

      // mấy ngôi sao lấp lánh riêng, nhịp so le
      var nhay = [];
      for (i = 0; i < (s.portrait ? 16 : 24); i++) {
        nhay.push({ x: rand(), y: rand(), pha: rand() * TAU, sp: 0.4 + rand() * 1.1, r: 0.5 + rand() * 0.9 });
      }
      s.nhay = nhay;
      // vài ngôi loé to khi chuyển cảnh
      var loe = [];
      for (i = 0; i < 5; i++) loe.push({ x: 0.08 + rand() * 0.84, y: 0.06 + rand() * 0.82, tre: rand() * 0.5 });
      s.loe = loe;
    },

    draw: function (ctx, s, t, ev) {
      var w = s.w;
      var h = s.h;
      var i;

      /* ── Nhịp bừng của chuyển cảnh ──
         ⚠️ `(1 - q)²` nhảy từ 0 lên THẲNG 1 ngay khung đầu sau mốc chuyển cảnh — đo được một cú
            vọt 84× mức thường, nhọn gấp 95× hai khung kề (e2e-chuyen-canh-muot.js). Phải có
            đoạn LÊN: smoothstep nên đạo hàm ở 0 cũng bằng 0, không cú nào cả. */
      /* ── CHUYỂN CẢNH = TUA NHANH THỜI GIAN (user đặt hàng 2026-10-11) ──
         Thay vì loé sáng một cái, cả bầu trời chạy nhanh hẳn lên rồi từ từ về nhịp cũ: sao trôi
         vèo, dải ngân hà cuộn, như đang tua băng.
         Cách làm: BẺ CONG ĐỒNG HỒ. Mọi chuyển động đọc `tw` thay cho `t`; mỗi mốc chuyển cảnh
         cộng thêm `TUA` giây đường đi, rải theo một đường cong trơn.
         ⚠️ Phải dùng smoothstep: đạo hàm của nó bằng 0 ở CẢ HAI ĐẦU, nên tốc độ dâng lên rồi hạ
            xuống mượt, không có cú nào. Dùng đường thẳng (hay `clamp01` trần trụi) là vào/ra đều
            khựng một nhịp — đúng cái user kêu "chuyển cảnh chưa mượt".
         ⚠️ `tw` chỉ TĂNG, không bao giờ lùi — đồng hồ bẻ cong vẫn phải là đồng hồ. */
      /* ⚠️ Mốc đã rơi khỏi danh sách (effect-2d chỉ giữ 8 mốc) vẫn phải tính TRỌN quãng tua của nó — bỏ đi là đồng
         hồ lùi lại TUA giây, sao giật ngược về chỗ cũ rồi chạy lại (đo được vọt 43× ở mốc thứ 10, 2026-10-25). */
      var tw = t + TUA * (ev.dropsGone || 0);
      var bung = 0;
      for (i = 0; i < ev.drops.length; i++) {
        var q = E.clamp01((t - ev.drops[i]) / BUNG);
        if (t >= ev.drops[i]) tw += TUA * E.smooth(q);
        // một chút sáng thêm, nhưng rất nhẹ — cái chính là chuyển động
        if (q > 0 && q < 1) bung = Math.max(bung, Math.sin(q * Math.PI));
      }

      // ── trời đêm ──
      var troi = ctx.createLinearGradient(0, 0, w * 0.35, h);
      troi.addColorStop(0, TROI_TREN);
      troi.addColorStop(0.5, TROI_GIUA);
      troi.addColorStop(1, TROI_DUOI);
      ctx.fillStyle = troi;
      ctx.fillRect(0, 0, w, h);

      /* ── DẢI NGÂN HÀ ──
         Cả dải nghiêng qua lại một góc rất nhỏ: đó là "cả bầu trời đang quay chậm". Biên độ phải
         NHỎ (dưới 1°) — to hơn là thành cái cần gạt nước, mắt bắt ngay. */
      var nghieng = Math.sin(tw * 0.045) * 0.011;
      /* Lớp sáng chỉ là CÁI NỀN MỜ; chính SAO mới dựng nên dải. Để lớp này đậm là nó nuốt
         hết sao, trời thành một mảng sương. */
      var tho = 0.34 + Math.sin(tw * 0.07) * 0.04 + bung * 0.16;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(w / 2, h / 2);
      ctx.rotate(nghieng);
      /* Vẽ 1:1 lên khung, chỉ nở thêm 6% để xoay xong không hở bốn góc. */
      var kx = w * 1.06;
      var ky = h * 1.06;
      ctx.globalAlpha = Math.min(1, tho);
      ctx.drawImage(s.bandChinh, -kx / 2, -ky / 2, kx, ky);
      ctx.globalAlpha = Math.min(1, tho * 0.3);
      ctx.drawImage(s.bandPhu, -kx / 2, -ky / 2, kx, ky);
      ctx.restore();

      /* Đợt sáng chạy dọc thân dải — mây bụi đang cuộn. Chuyển cảnh thì chạy nhanh hơn.
         ⚠️ Đừng cộng thẳng `bung` vào pha: pha giật ngược là mắt thấy ngay. Nhân vào TỐC ĐỘ thì
            nó chỉ chạy nhanh lên rồi chậm lại, không bao giờ lùi. */
      var pha = tw * 0.055;
      var song = (wrap(pha, 1) * 2 - 0.5) * (w + h);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var gs = ctx.createLinearGradient(song - w * 0.5, 0, song + w * 0.5, h);
      gs.addColorStop(0, 'rgba(150, 190, 255, 0)');
      gs.addColorStop(0.5, 'rgba(176, 206, 255, ' + (0.055 + bung * 0.1).toFixed(3) + ')');
      gs.addColorStop(1, 'rgba(150, 190, 255, 0)');
      ctx.fillStyle = gs;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      /* ── Ba tầng sao TRÔI ──
         Trôi dọc trục dải (chéo lên phải) với tốc độ khác nhau: tầng gần nhanh hơn tầng xa, mắt
         đọc ra chiều sâu. Kèm một nhịp dạt ngang rất chậm cho khỏi thành băng chuyền thẳng. */
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < s.tang.length; i++) {
        var tg = s.tang[i];
        /* Hai tầng mờ này cứ để trôi mượt (không làm tròn): chúng là lớp sương của dải, nhoè
           nửa điểm ảnh không ai thấy — mà làm tròn thì cả tầng nhảy một điểm cùng lúc. */
        var dx = -tw * tg.toc * s.u * 0.26 + Math.sin(tw * 0.03 + i) * s.u * 1.5;
        var dy = tw * tg.toc * s.u * 0.115;
        veTang(ctx, tg.anh, w, h, dx, dy, Math.min(1, tg.a * (1 + bung * 0.2)));
      }
      // tầng sao SÁNG: vẽ từng ngôi, lõi đúng một điểm ảnh
      veSaoSang(ctx, s.saoSang, w, h,
        -tw * 2.6 * s.u * 0.26 + Math.sin(tw * 0.03 + 2) * s.u * 1.5,
        tw * 2.6 * s.u * 0.115, t, Math.min(1, 1 + bung * 0.15));
      // hạt mịn của thân dải — trôi rất chậm, cũng phải tròn điểm ảnh
      veTang(ctx, s.hat, w, h, -tw * s.u * 0.05, tw * s.u * 0.022, 0.55 + bung * 0.14);
      ctx.restore();

      // ── sao lấp lánh so le ──
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      var Rq = s.quangSao.width / 2;
      for (i = 0; i < s.nhay.length; i++) {
        var n = s.nhay[i];
        var k = 0.5 + 0.5 * Math.sin(tw * n.sp + n.pha);
        var sc = n.r * (0.55 + k * 0.6);
        ctx.globalAlpha = 0.16 + k * k * 0.6;
        ctx.drawImage(s.quangSao, n.x * w - Rq * sc, n.y * h - Rq * sc, Rq * 2 * sc, Rq * 2 * sc);
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // ── vài ngôi loé to khi chuyển cảnh ──
      if (bung > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (i = 0; i < s.loe.length; i++) {
          var l = s.loe[i];
          var kl = E.clamp01((bung - l.tre * 0.3) / 0.7);
          if (kl <= 0) continue;
          var R = s.flare.width / 2;
          var sc = 0.6 + kl * 0.9;
          ctx.globalAlpha = kl * 0.85;
          ctx.drawImage(s.flare, l.x * w - R * sc, l.y * h - R * sc, R * 2 * sc, R * 2 * sc);
        }
        ctx.restore();
      }

      /* ── Nệm tối giữa khung ──
         Chữ nằm giữa, mà giữa khung lại đúng chỗ dải sáng vắt qua. Không có nệm này thì số ngày
         cưới tụt tương phản ngay (xem memory "chữ ngày cưới phải đọc được"). */
      /* ⚠️ Nệm này TRÙM CẢ KHUNG nên nó cắt luôn độ sáng của sao: để 0,66 ở tâm thì đo được cả
         khung 1920×1080 KHÔNG điểm nào vượt 160/255, trời mất hẳn vẻ thật. Thu hẹp lại cho vừa
         khối chữ và hạ độ đậm; chữ đã có nệm riêng của nó (textHalo) lo phần đọc được rồi —
         tương phản số ngày vẫn còn dư xa ngưỡng 4,5 (đo lại sau khi sửa). */
      var nem = ctx.createRadialGradient(w * 0.5, h * 0.52, 0, w * 0.5, h * 0.52, Math.max(w, h) * 0.38);
      nem.addColorStop(0, 'rgba(3, 5, 14, .4)');
      nem.addColorStop(0.6, 'rgba(3, 5, 14, .17)');
      nem.addColorStop(1, 'rgba(3, 5, 14, 0)');
      ctx.fillStyle = nem;
      ctx.fillRect(0, 0, w, h);

      // ── tối bốn góc ──
      var vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.3,
        w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(2, 3, 9, 0)');
      vig.addColorStop(1, 'rgba(2, 3, 9, .52)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
    }
  });
})();
