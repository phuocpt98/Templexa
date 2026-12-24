# Font Library — Thiệp Mời / Invitations

Danh sách font đã kiểm tra hỗ trợ tiếng Việt, dùng cho thiệp mời (cưới, họp lớp, sinh nhật, v.v.)

## Font Thông Dụng (Body/Heading)

| Font | Google Fonts | Vietnamese | Dùng cho |
|------|:---:|:---:|----------|
| Inter | ✅ | ✅ | Body text, UI elements |
| Montserrat | ✅ | ✅ | Heading, body — full Vietnamese subset |
| Noto Sans | ✅ | ✅ | Body — hỗ trợ 55+ ngôn ngữ |
| Poppins | ✅ | ❌ | KHÔNG hỗ trợ Vietnamese — tránh dùng |
| Quicksand | ✅ | ✅ | Body — rounded, friendly |
| Nunito | ✅ | ✅ | Body — rounded, clean |

## Font Viết Tay / Script (Accent/Decorative)

| Font | Google Fonts | Vietnamese | Dùng cho |
|------|:---:|:---:|----------|
| Dancing Script | ✅ | ✅ | Script accent — tên, ngày, label |
| Send Flowers | ✅ | ✅ | Script monoline — dòng chữ tay mở đầu thiệp ("join us to celebrate" / "Mời bạn đến chung vui"); file local `send-flowers.woff2` |
| Meow Script | ✅ | ✅ | Calligraphy — tên, accent text |
| Luxurious Script | ✅ | ✅ | Elegant formal script |
| Caveat | ✅ | ✅ | Viết tay casual — hỗ trợ qua latin-ext |
| Six Hands Chalk Font | ❌ | ❌ | KHÔNG trên Google Fonts, không hỗ trợ Việt |
| Milestone Script | ❌ | ❌ | KHÔNG trên Google Fonts |

## Font Đậm / Display (Banner/Title)

| Font | Google Fonts | Vietnamese | Dùng cho |
|------|:---:|:---:|----------|
| Anton | ✅ | ✅ | Display heading — bold condensed |
| Arvo | ✅ | ❌ | KHÔNG hỗ trợ Vietnamese — tránh dùng |

## Font Local (trong thư mục shared/fonts/)

| File | Font | Vietnamese | Dùng cho |
|------|------|:---:|----------|
| montserrat.woff2 | Montserrat | ✅ | Heading/body offline |
| quicksand.woff2 | Quicksand | ✅ | Body rounded offline |
| great-vibes.woff2 | Great Vibes | ❌ | CHỈ dùng cho tên KHÔNG DẤU |
| cormorant-garamond-regular.woff2 | Cormorant Garamond (variable 300–700) | ✅ | Serif elegant — tiêu đề, ngày giờ, địa chỉ; bật `font-variant-numeric: lining-nums` để số thẳng hàng |
| cormorant-garamond-italic.woff2 | Cormorant Garamond Italic (variable 300–700) | ✅ | Quote, caption nghiêng, dòng RSVP |
| send-flowers.woff2 | Send Flowers | ✅ | Script monoline — dòng chữ tay mở đầu thiệp |
| ms-madi.woff2 | Ms Madi | ✅ | Script monoline nghiêng — "One wildly wonderful year" |
| patrick-hand.woff2 | Patrick Hand | ✅ | Chữ hoa viết tay, nhãn nhỏ (thay Gaegu/Coming Soon — không có tiếng Việt) |
| oswald.woff2 | Oswald (variable 200–700) | ✅ | Sans condensed — ngày giờ, địa chỉ |
| baloo-2.woff2 | Baloo 2 (variable 400–800) | ✅ | Tiêu đề tròn đậm thiệp bé (thay Cabin Sketch/Fredoka/Titan One — không có tiếng Việt) |
| pattaya.woff2 | Pattaya | ✅ | Tiêu đề script đậm kiểu Lobster (Lobster Two không có tiếng Việt) |
| playball.woff2 | Playball | ✅ | Script đậm, bản mảnh hơn Pattaya |
| open-sans.woff2 | Open Sans (variable 300–800) | ✅ | Nội dung, ngày giờ, địa chỉ (Lato thiếu dấu tiếng Việt) |
| bitter.woff2 / bitter-italic.woff2 | Bitter (variable 100–900) | ✅ | Slab serif western/rodeo — 800 tiêu đề, 700 chi tiết (Patua One/Arvo/Zilla Slab không có tiếng Việt) |

> Nguồn đợt 2 (24/12/2026, từ 4 ảnh thiệp mẫu woodland/barnyard/baby shower/rodeo): Google Fonts chính thức, giấy phép SIL OFL 1.1 (file `OFL-*.txt` cùng thư mục), subset Latin + Latin-ext + Vietnamese, đã kiểm glyph dấu khó + render thử tiếng Anh/tiếng Việt.
| windsong.woff2 / windsong-medium.woff2 | WindSong 400/500 | ✅ | Script trang trọng một từ/tiêu đề ngắn ("One!") |
| bevan.woff2 | Bevan | ✅ | Slab display poster rạp xiếc ("STEP RIGHT UP", thêm text-shadow vàng) |
| alfa-slab-one.woff2 | Alfa Slab One | ✅ | Slab display nặng/rộng kiểu poster |
| allura.woff2 | Allura | ✅ | Script calligraphy ("A Baby Shower for Annabelle") |

> Nguồn đợt 3 (24/12/2026, từ 4 ảnh "One!" / "STEP RIGHT UP" / mermaid / baby shower Annabelle): Google Fonts OFL 1.1, subset như trên, kiểm glyph + render thử. Ảnh mermaid dùng Patrick Hand và dòng thông tin Annabelle dùng Open Sans — cả hai đã có sẵn trong thư viện từ đợt trước.

> Nguồn (24/12/2026): Google Fonts chính thức — https://fonts.google.com/specimen/Cormorant+Garamond và https://fonts.google.com/specimen/Send+Flowers (file gốc từ repo `google/fonts`, giấy phép SIL OFL 1.1 — xem `OFL-cormorant-garamond.txt`, `OFL-send-flowers.txt`). File local đã subset Latin + Latin-ext + Vietnamese, giữ nguyên trục weight và tính năng OpenType; đã kiểm glyph (ố ồ ể ễ ữ ợ ầ ẫ ậ Đ đ) và render thử tiếng Việt + tiếng Anh trên trình duyệt. Lưu ý: 2 file Cormorant cũ trong thư mục này thực ra là bản Light/Light Italic chỉ có subset Latin (thiếu dấu tiếng Việt) — đã thay bằng bản variable đủ dấu ở trên, giữ nguyên tên file.
| playfairdisplay.woff2 | Playfair Display | ✅ | Serif heading |
| ergisa.otf | Ergisa | ✅ | Serif display cong mềm — tên cô dâu/chú rể, tiêu đề lớn (381 glyph, đủ dấu tiếng Việt; rộng hơn Great Vibes ~6% nên cần giảm cỡ chữ khi thay) |

## Combo An Toàn Cho Thiệp Mời Tiếng Việt

```html
<!-- Combo 1: Elegant (cưới, kỷ niệm) -->
<link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;500;600;700&family=Montserrat:wght@300;400;500;600;700&display=swap" rel="stylesheet">

<!-- Combo 2: Friendly (họp lớp, sinh nhật) -->
<link href="https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;500;600;700&family=Nunito:wght@400;600;700;800&family=Quicksand:wght@300;400;500;600;700&display=swap" rel="stylesheet">

<!-- Combo 3: Bold (quảng cáo, event) -->
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">

<!-- Combo 4: Calligraphy (thiệp sang) -->
<link href="https://fonts.googleapis.com/css2?family=Meow+Script&family=Montserrat:wght@300;400;500;600&display=swap" rel="stylesheet">

<!-- Combo 5: Script monoline + serif elegant (kiểu "Mason's 1st Birthday") — dùng file local trong shared/fonts/ -->
<style>
@font-face { font-family: 'Send Flowers'; src: url('/products/shared/fonts/send-flowers.woff2') format('woff2'); font-display: swap; }
@font-face { font-family: 'Cormorant Garamond'; src: url('/products/shared/fonts/cormorant-garamond-regular.woff2') format('woff2'); font-weight: 300 700; font-display: swap; }
@font-face { font-family: 'Cormorant Garamond'; src: url('/products/shared/fonts/cormorant-garamond-italic.woff2') format('woff2'); font-weight: 300 700; font-style: italic; font-display: swap; }
body { font-variant-numeric: lining-nums; } /* số thẳng hàng */
</style>
```

## Quy Tắc Chọn Font

1. **Body text (nội dung chính):** Montserrat, Nunito, Quicksand, Noto Sans, Inter
2. **Script/accent (tên, ngày, label ngắn):** Dancing Script, Meow Script, Luxurious Script
3. **Heading/title đậm:** Anton, Montserrat 700-800, Nunito 800
4. **KHÔNG dùng font viết tay cho đoạn text dài** — khó đọc + có thể thiếu ký tự

## Font KHÔNG Dùng Được

| Font | Lý do |
|------|-------|
| Poppins | Không có Vietnamese subset |
| Arvo | Không có Vietnamese subset |
| Six Hands Chalk | Không trên Google Fonts, không hỗ trợ Việt |
| Milestone Script | Không trên Google Fonts |
| Canva Sans | Font riêng Canva, không public |
| Great Vibes | Chỉ Latin — lỗi dấu tiếng Việt |
| Sacramento | Chỉ Latin — lỗi dấu tiếng Việt |
| Fredoka | Thiếu Vietnamese subset |
| Cabin Sketch | Chỉ Latin — tiêu đề vân sketch trong ảnh barnyard; thay bằng Baloo 2 |
| Titan One | Chỉ Latin — thay bằng Baloo 2 |
| Lobster Two | Chỉ Latin — tiêu đề baby shower trong ảnh mẫu; thay bằng Pattaya/Playball |
| Patua One | Chỉ Latin — tiêu đề rodeo trong ảnh mẫu; thay bằng Bitter |
| Arvo / Zilla Slab / Bree Serif / Crete Round | Không có Vietnamese subset — thay bằng Bitter |
| Gaegu / Coming Soon / Schoolbell / Handlee / Short Stack | Thiếu dấu tiếng Việt — chữ hoa viết tay thay bằng Patrick Hand |
| Lato | Chỉ Latin + Latin-ext, thiếu dấu tổ hợp tiếng Việt — thay bằng Open Sans |
| Parisienne / Sacramento / Bilbo Swash Caps / Rouge Script / Petit Formal Script / Herr Von Muellerhoff / Monsieur La Doulaise / Norican / Satisfy / Kristi / Rochester / Engagement / Yesteryear / Zeyada / Julee / League Script / Felipa / Calligraffitti | Script không có subset tiếng Việt, rớt dấu — thay bằng WindSong/Allura/Ms Madi/Send Flowers |
| Ultra / Sancreek / Rye / Smokum / Ribeye / Ewert / Frijole / Vast Shadow / Ranchers / Boogaloo / Kreon / Sanchez / Josefin Slab | Slab/carnival không có tiếng Việt — thay bằng Bevan/Alfa Slab One/Bitter |
| Handlee / Delius / Kalam / Gochi Hand | Hand-lettered thiếu dấu tiếng Việt — thay bằng Patrick Hand |
| Poppins | Thiếu dấu tổ hợp tiếng Việt |
