/*
 * ============================================
 * WEDDING — Mapping slug → product path + OG meta
 * ============================================
 * Thêm khách mới: thêm 1 entry vào object bên dưới.
 *
 * URL khách nhận: templexa.vn/wedding/{slug}/index.html?id=1
 * → iframe load:  ../../products/Invitation/Wedding/{folder}/index.html?id=1
 *
 * Path dùng relative (../../) từ wedding/{slug}/ → gốc project.
 * Hoạt động cả localhost và production.
 *
 * OG meta (og:title, og:image, og:description) phải hardcode
 * trong mỗi index.html vì Facebook/Zalo crawler không chạy JS.
 */
var WEDDING = {
    'minh-thong-anh-thu': {
        src: '../../products/Invitation/Wedding/khach_minh-thong-anh-thu/index.html',
        title: 'Minh Thông & Anh Thư — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự Lễ Thành Hôn — 05.10.2026 tại Tư Gia, Xã Mỹ Chánh Hòa, Vĩnh Long',
        image: '../../products/Invitation/Wedding/khach_minh-thong-anh-thu/og-cover.jpg',
    },
    'van-tri-ngoc-linh': {
        src: '../../products/Invitation/Wedding/van-tri-ngoc-linh/index.html',
        title: 'Vạn Trí & Ngọc Linh — Thiệp Mời Đính Hôn',
        description: 'Trân trọng kính mời quý khách đến dự Lễ Đính Hôn — 20.09.2026 tại tư gia nhà gái, Buôn Ma Thuột, Đắk Lắk',
        image: '../../products/Invitation/Wedding/van-tri-ngoc-linh/og-cover.jpg',
    },
    'trong-nghia-thu-thuy': {
        src: '../../products/Invitation/Wedding/khach_1_v1/index.html',
        title: 'Trọng Nghĩa & Thu Thuỷ — Wedding Invitation',
        description: 'Trân trọng kính mời bạn tới dự bữa cơm thân mật chung vui cùng gia đình chúng tôi',
        image: '../../products/Invitation/Wedding/khach_1_v1/customer/og-cover.jpg',
    },
    'duc-quan-thanh-tuyen': {
        src: '../../products/Invitation/Wedding/khach_3/index.html',
        title: 'Đức Quân & Thanh Tuyền — Wedding Invitation',
        description: 'Trân trọng kính mời bạn đến hiệp dâng Thánh Lễ Hôn Phối và chung vui Tiệc Cưới cùng gia đình chúng tôi',
        image: '../../products/Invitation/Wedding/khach_3/customer/og-cover.jpg',
    },
    // 'tran-van-b': {
    //     src: '../../products/Invitation/Wedding/khach_2/code.html',
    //     title: 'Văn B & Cô Dâu — Wedding Invitation',
    //     description: 'Trân trọng kính mời...',
    //     image: '../../products/Invitation/Wedding/khach_2/customer/bia.webp',
    // },
    'kim-vuong-quynh-thuong': {
        src: '../../products/Invitation/Wedding/khach_quynhthuong_kimvuong/code.html',
        title: 'Kim Vương & Quỳnh Thương — Wedding Invitation',
        description: 'Trân trọng kính mời bạn đến dự lễ thành hôn của chúng tôi — 24/05/2026 tại Nghệ An',
        image: '../../products/Invitation/Wedding/khach_quynhthuong_kimvuong/og-cover.jpg',
    },
    'thanh-tung-hoai-thu': {
        src: '../../products/Invitation/Wedding/khach_hoaithu_thanhtung/code.html',
        title: 'Thanh Tùng & Hoài Thu — Wedding Invitation',
        description: 'Trân trọng kính mời bạn đến dự lễ thành hôn của chúng tôi — 2026/08/09 tại真的好京漾飯店, New Taipei',
        image: '../../products/Invitation/Wedding/khach_hoaithu_thanhtung/og-cover.jpg',
    },
    'thanh-tung-hoai-thu-zh': {
        src: '../../products/Invitation/Wedding/khach_hoaithu_thanhtung/code-zh.html',
        title: '清松 & 懷秋 — 婚禮邀請卡',
        description: '誠摯邀請您參加我們的婚禮 — 2026/08/09（日）12:00 於真的好京漾飯店，新北',
        image: '../../products/Invitation/Wedding/khach_hoaithu_thanhtung/og-cover.jpg',
    },
    'duy-hiep-anna-le': {
        src: '../../products/Invitation/Wedding/khach_duy-hiep-anna-le/index.html',
        title: 'Duy Hiệp & Anna Lê — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự lễ thành hôn của chúng tôi — 26.07.2026 tại KIM CENTER, Đồng Nai',
        image: '../../products/Invitation/Wedding/khach_duy-hiep-anna-le/og-cover.jpg',
    },
    'cong-minh-ngoc-huyen': {
        src: '../../products/Invitation/Wedding/khach_cong-minh-ngoc-huyen/index.html',
        title: 'Công Minh & Ngọc Huyền — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự lễ thành hôn của chúng tôi — 23.07.2026 tại Nhà hàng Nhung Toại, Phú Thọ',
        image: '../../products/Invitation/Wedding/khach_cong-minh-ngoc-huyen/og-cover.jpg',
    },
    'thien-ngoc-my-dan': {
        src: '../../products/Invitation/Wedding/khach_thien-ngoe-my-dan/index.html',
        title: 'Thiện Ngọc & Mỹ Dân — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự lễ thành hôn của chúng tôi — 26.07.2026 tại Inorta Palace, Lâm Đồng',
        image: '../../wedding/thien-ngoc-my-dan/og-cover.jpg',
    },
    'thinh-quynh': {
        src: '../../products/Invitation/Wedding/gen_225_heritage-illustrated-venue/index.html',
        title: 'Thịnh & Quỳnh — Wedding Invitation',
        description: 'Trân trọng kính mời bạn đến chung vui ngày lễ thành hôn của chúng tôi — 20/06/2026 tại Đắk Lắk',
        image: '../../products/Invitation/Wedding/gen_225_heritage-illustrated-venue/og-cover.jpg',
    },
    'xuan-thinh-ngoc-quynh': {
        src: '../../products/Invitation/Wedding/gen_236_majestic-olive-classic/code.html',
        title: 'Xuân Thịnh & Ngọc Quỳnh — Wedding Invitation',
        description: 'Trân trọng kính mời bạn đến chung vui ngày lễ thành hôn của chúng tôi — 20/06/2026 tại Đắk Lắk',
        image: '../../products/Invitation/Wedding/gen_236_majestic-olive-classic/og-cover.jpg',
    },
    'dang-minh-thuy-linh': {
        src: '../../products/Invitation/Wedding/khach_minh-linh/index.html',
        title: 'Đăng Minh & Thuỳ Linh — Wedding Invitation',
        description: 'Trân trọng kính mời bạn tới dự bữa cơm thân mật mừng hạnh phúc của hai chúng tôi — 13.06.2026 tại Trung Tâm Forevermark, Hà Nội',
        image: '../../products/Invitation/Wedding/khach_minh-linh/customer/anh_doi_1.webp',
    },
    'chu-thuong-ngoc-huyen': {
        src: '../../products/Invitation/Wedding/khach_thuong-huyen/code.html',
        title: 'Chu Thường & Ngọc Huyền — Wedding Invitation',
        description: 'Trân trọng kính mời bạn tới dự lễ cưới của Chu Thường & Ngọc Huyền — 20.06.2026 tại Thanh Oai, Hà Nội',
        image: '../../products/Invitation/Wedding/khach_thuong-huyen/og-cover.jpg',
    },
    'nguyen-bao-uyen-nhi': {
        src: '../../products/Invitation/Wedding/khach_nguyen-bao-uyen-nhi/index.html',
        title: 'Nguyên Bảo & Uyên Nhi — Thiệp Mời (Nhà Trai)',
        description: 'Trân trọng kính mời bạn tới dự lễ cưới của Nguyên Bảo & Uyên Nhi — 03.07.2026 tại Hà Nội',
        image: '../../products/Invitation/Wedding/khach_nguyen-bao-uyen-nhi/og-cover.jpg',
    },
    'uyen-nhi-nguyen-bao': {
        src: '../../products/Invitation/Wedding/khach_uyen-nhi-nguyen-bao/index.html',
        title: 'Nguyên Bảo & Uyên Nhi — Thiệp Mời',
        description: 'Trân trọng kính mời bạn tới dự lễ cưới của Nguyên Bảo & Uyên Nhi — 03.07.2026 tại Hà Nội',
        image: '../../products/Invitation/Wedding/khach_uyen-nhi-nguyen-bao/og-cover.jpg',
    },
    'thien-duc-thuy-dung': {
        src: '../../products/Invitation/Wedding/khach_thuy-dung_thien-duc/index.html',
        title: 'Thiện Đức & Thùy Dung — Wedding Invitation',
        description: 'Trân trọng kính mời bạn đến dự lễ cưới của Thiện Đức & Thùy Dung — 10.07.2026 tại Rạch Giá, An Giang',
        image: '../../products/Invitation/Wedding/khach_thuy-dung_thien-duc/og-cover.jpg',
    },
    'minh-dang-diem-phuc': {
        src: '../../products/Invitation/Wedding/khach_dang-phuc/code.html',
        title: 'Minh Đáng & Diễm Phúc — Wedding Invitation',
        description: 'Trân trọng kính mời bạn đến dự lễ thành hôn của chúng tôi — 02/08/2026 tại Thôn Long Thạnh, Xã Tam Xuân, TP. Đà Nẵng',
        image: '../../products/Invitation/Wedding/khach_dang-phuc/og-cover.jpg',
    },
    'duc-anh-ngoc-trang': {
        src: '../../products/Invitation/Wedding/gen_216_dam-ngo-song-hy/index.html',
        title: 'Đức Anh & Ngọc Trang — Lễ Dạm Ngõ',
        description: 'Trân trọng kính mời bạn đến dự Lễ Dạm Ngõ của Đức Anh & Ngọc Trang — 08.07.2026 tại Nhà hàng Hưng Vân, Nghĩa Lộ, Lào Cai',
        image: '../../products/Invitation/Wedding/gen_216_dam-ngo-song-hy/og-cover.jpg',
    },
    'ba-hung-khanh-nha': {
        src: '../../products/Invitation/Wedding/khach_hung_khanhnha/nha-trai.html',
        title: 'Bá Hưng & Khánh Nhã — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự lễ thành hôn của chúng tôi — 02.08.2026 tại Không Gian, Khánh Hòa',
        image: '../../products/Invitation/Wedding/khach_hung_khanhnha/og-cover.jpg',
    },
    'khanh-nha-ba-hung': {
        src: '../../products/Invitation/Wedding/khach_hung_khanhnha/nha-gai.html',
        title: 'Khánh Nhã & Bá Hưng — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự lễ vu quy của chúng tôi — 01.08.2026 tại Golden Palace, Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_hung_khanhnha/og-cover.jpg',
    },
    'nhat-long-thanh-thuy': {
        src: '../../products/Invitation/Wedding/khach_nhat-long-thanh-thuy/nha-trai.html',
        title: 'Nhật Long & Thanh Thủy — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự lễ thành hôn của chúng tôi — 10.08.2026 tại Huyền My Palace, Quảng Trị',
        image: '../../products/Invitation/Wedding/khach_nhat-long-thanh-thuy/og-cover.jpg',
    },
    'thanh-thuy-nhat-long': {
        src: '../../products/Invitation/Wedding/khach_nhat-long-thanh-thuy/nha-gai.html',
        title: 'Thanh Thủy & Nhật Long — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự lễ vu quy của chúng tôi — 08.08.2026 tại Nhà Cộng Đồng TDP Tứ Chánh, Huế',
        image: '../../products/Invitation/Wedding/khach_nhat-long-thanh-thuy/og-cover.jpg',
    },
    'phuong-dung-thanh-do': {
        src: '../../products/Invitation/Wedding/khach_phuong-dung-thanh-do/index.html',
        title: 'Phương Dung & Thành Đô — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời quý khách đến dự tiệc cưới của chúng tôi — 24.10.2026 tại Nhà hàng Invita Palace, Phan Thiết',
        image: '../../products/Invitation/Wedding/khach_phuong-dung-thanh-do/og-cover.jpg',
    },
    'anh-thu-minh-thong': {
        src: '../../products/Invitation/Wedding/khach_anh-thu-minh-thong/index.html',
        title: 'Anh Thư & Minh Thông — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự Lễ Vu Quy — 04.10.2026 tại Tư Gia, Vĩnh Long',
        image: '../../products/Invitation/Wedding/khach_anh-thu-minh-thong/og-cover.jpg',
    },
    'hien-hoa': {
        src: '../../products/Invitation/Wedding/khach_vinh-hien-hoa/customer/index.html',
        title: 'Nguyễn Vinh Hiển & Nguyễn Thị Hòa — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự Lễ Hôn Phối và Tiệc Cưới — 06.09.2026 tại Thánh Đường Giáo Xứ Tân Bùi',
        image: '../../products/Invitation/Wedding/khach_vinh-hien-hoa/og-cover.jpg',
    },
    'thanh-ngan-cat-tuong': {
        src: '../../products/Invitation/Wedding/khach_ngan-tuong/code.html',
        title: 'Thanh Ngân & Cát Tường — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự Lễ Vu Quy — 30.08.2026 tại Ấp Trung Tín, Xã Trung Thành, Tỉnh Vĩnh Long',
        image: '../../products/Invitation/Wedding/khach_ngan-tuong/og-cover.jpg',
    },
    'khui-kiet-hong-han': {
        src: '../../products/Invitation/Wedding/khach_khui-kiet-hong-han/index.html',
        title: 'Khui Kiệt & Hồng Hân — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự Lễ Thành Hôn — 12.09.2026 tại Diamond Center (Hoàng Lộc 3), Buôn Ma Thuột, Đắk Lắk',
        image: '../../products/Invitation/Wedding/khach_khui-kiet-hong-han/og-cover.jpg',
    },
    'van-hoang-tran-ly': {
        src: '../../products/Invitation/Wedding/van-hoang-tran-ly/index.html',
        title: 'Văn Hoàng & Trần Lý — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự lễ thành hôn của chúng tôi — 26.09.2026 tại Phường Tân Hoà, Phú Thọ',
        image: '../../products/Invitation/Wedding/van-hoang-tran-ly/og-cover.jpg',
    },
    'tra-giang-quoc-truong': {
        src: '../../products/Invitation/Wedding/khach_tra-giang-quoc-truong/index.html',
        title: 'Trà Giang & Quốc Trường — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự Lễ Vu Quy & Tiệc Cưới — 19.09.2026 tại Nhà hàng tiệc cưới Bá Hùng, TP. Hồ Chí Minh',
        image: '../../products/Invitation/Wedding/khach_tra-giang-quoc-truong/og-cover.jpg',
    },
    'anh-quang-tra-my': {
        src: '../../products/Invitation/Wedding/khach_anh-quang-tra-my/index.html',
        title: 'Anh Quang & Trà My — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự Lễ Thành Hôn — 17.10.2026 tại Trung Tâm Tiệc Cưới Long Vĩ, Kim Liên, Hà Nội',
        image: '../../products/Invitation/Wedding/khach_anh-quang-tra-my/hero.webp',
    },
    'tra-my-anh-quang': {
        src: '../../products/Invitation/Wedding/khach_anh-quang-tra-my/tra-my-anh-quang.html',
        title: 'Trà My & Anh Quang — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời Quý khách đến dự Lễ Thành Hôn — 17:30 ngày 17.10.2026 tại Trung Tâm Tiệc Cưới Long Vĩ, Kim Liên, Hà Nội',
        image: '../../products/Invitation/Wedding/khach_anh-quang-tra-my/og-cover.jpg',
    },
    'nhat-tuan-bich-tram': {
        src: '../../products/Invitation/Wedding/khach_nhat-tuan-bich-tram/index.html',
        title: 'Nhật Tuấn & Bích Trâm — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời Quý khách đến dự Lễ Tân Hôn & Tiệc cưới — 17:30 Chủ Nhật 18.10.2026 tại Nhà hàng Cường Vy, Sảnh Celina, Bảo Lộc, Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_nhat-tuan-bich-tram/og-cover.jpg',
    },
    'bich-tram-nhat-tuan': {
        src: '../../products/Invitation/Wedding/khach_nhat-tuan-bich-tram/bich-tram-nhat-tuan.html',
        title: 'Bích Trâm & Nhật Tuấn — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời Quý khách đến dự Lễ Vu Quy & Tiệc cưới — 17:30 Thứ Bảy 17.10.2026 tại Nhà hàng Hồng Phát, Sảnh Vạn Niên Cát, Bảo Lộc, Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_nhat-tuan-bich-tram/og-cover-nha-gai.jpg',
    },
    'hien-thuc-tien-dat': {
        src: '../../products/Invitation/Wedding/khach_hien-thuc-tien-dat/index.html',
        title: 'Hiền Thục & Tiến Đạt — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến chung vui cùng gia đình chúng tôi — Lễ Vu Quy 27.09.2026 tại Nhà hàng Hồng Phát, Bảo Lộc, Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_hien-thuc-tien-dat/og-cover.jpg',
    },
    'thuy-linh-do-thao': {
        src: '../../products/Invitation/Wedding/khach_thuy-linh-do-thao/index.html',
        title: 'Đỗ Thao & Thùy Linh — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự Tiệc cưới & Lễ Thành Hôn — 17 – 18.10.2026 tại Phường Nếnh, TP. Bắc Ninh',
        image: '../../products/Invitation/Wedding/khach_thuy-linh-do-thao/og-cover.jpg',
    },
    'thuy-linh-do-thao-vu-quy': {
        src: '../../products/Invitation/Wedding/khach_thuy-linh-do-thao/vu-quy.html',
        title: 'Thùy Linh & Đỗ Thao — Lễ Vu Quy',
        description: 'Trân trọng kính mời bạn đến dự Tiệc cưới & Lễ Vu Quy — 18.10.2026 tại tư gia nhà gái, Phường Nếnh, TP. Bắc Ninh',
        image: '../../products/Invitation/Wedding/khach_thuy-linh-do-thao/og-cover.jpg',
    },
    'thanh-tam-minh-quyen': {
        src: '../../products/Invitation/Wedding/khach_thanh-tam-minh-quyen/index.html',
        title: 'Thành Tâm & Minh Quyên — Thiệp Mời Cưới',
        description: 'Trân trọng kính mời bạn đến dự Lễ Thành Hôn — Chủ nhật 18.10.2026 tại tư gia, Mỹ Hiệp, Đồng Tháp',
        image: '../../products/Invitation/Wedding/khach_thanh-tam-minh-quyen/og-cover.jpg',
    },
    // Lê Ngọc Yến Nhi - Trương Hoàng Tú · Nhà gái — job 2026-10-16_le-ngoc-yen-nhi-truong-hoang-tu
    'yen-nhi-hoang-tu': {
        src: '../../products/Invitation/Wedding/khach_yen-nhi-hoang-tu/code.html',
        title: 'Yến Nhi & Hoàng Tú — Thiệp Cưới Nhà Gái',
        description: 'Trân trọng kính mời dự lễ vu quy và tiệc cưới 27/11/2026 tại Nhà hàng Diamond Place, TP.HCM',
        image: '../../products/Invitation/Wedding/khach_yen-nhi-hoang-tu/og-cover.jpg',
    },
    // Lê Ngọc Yến Nhi - Trương Hoàng Tú · Nhà trai — job 2026-10-16_le-ngoc-yen-nhi-truong-hoang-tu
    'hoang-tu-yen-nhi': {
        src: '../../products/Invitation/Wedding/khach_hoang-tu-yen-nhi/code.html',
        title: 'Hoàng Tú & Yến Nhi — Thiệp Cưới Nhà Trai',
        description: 'Trân trọng kính mời dự lễ thành hôn và tiệc cưới 29/11/2026 tại Nhà hàng Hera Palace, Phan Rang',
        image: '../../products/Invitation/Wedding/khach_hoang-tu-yen-nhi/og-cover.jpg',
    },
    // le-bich-thuy-tran-dai-vu — job 2026-10-16_le-bich-thuy-tran-dai-vu
    'dai-vu-bich-thuy': {
        src: '../../products/Invitation/Wedding/khach_dai-vu-bich-thuy/index.html',
        title: 'Trần Đại Vũ & Lê Bích Thuỷ — Thiệp Cưới',
        description: 'Trân trọng kính mời dự tiệc cưới 25/10/2026 tại Công Viên Yên Sở, Hà Nội',
        image: '../../products/Invitation/Wedding/khach_dai-vu-bich-thuy/og-cover.jpg',
    },
    // Văn Thức - Thuý Hằng — job 2026-10-22_van-thuc-thuy-hang
    'van-thuc-thuy-hang': {
        src: '../../products/Invitation/Wedding/khach_van-thuc-thuy-hang/index.html',
        title: 'Văn Thức & Thuý Hằng — Thiệp Cưới',
        description: 'Trân trọng kính mời dự bữa cơm thân mật 01/11/2026 tại Kiêu Kỵ, Gia Lâm, Hà Nội',
        image: '../../products/Invitation/Wedding/khach_van-thuc-thuy-hang/og-cover.jpg',
    },
    // Viet An - Jasmine — job-viet-an-jasmine (mẫu 241)
    'viet-an-jasmine': {
        src: '../../products/Invitation/Wedding/khach_viet-an-jasmine/code.html',
        title: 'Viet An & Jasmine — Thiệp Cưới',
        description: 'Trân trọng kính mời dự tiệc mừng cưới — 17:00 thứ Bảy 05/12/2026 tại L7 West Lake Hà Nội, Tây Hồ, Hà Nội',
        image: '../../products/Invitation/Wedding/khach_viet-an-jasmine/og-cover.jpg',
    },
    // Bảo Trăm - Đình Phước — job-bao-tram-dinh-phuoc (mẫu 241)
    'bao-tram-dinh-phuoc': {
        src: '../../products/Invitation/Wedding/khach_bao-tram-dinh-phuoc/code.html',
        title: 'Bảo Trăm & Đình Phước — Thiệp Cưới',
        description: 'Trân trọng kính mời dự Lễ Vu Quy — 08:00 thứ Ba 17/11/2026 tại Tổ 12, Ấp AB, Xã Mỹ Thọ, Đồng Tháp',
        image: '../../products/Invitation/Wedding/khach_bao-tram-dinh-phuoc/og-cover.jpg',
    },
    // Đình Phước - Bảo Trăm — job-dinh-phuoc-bao-tram (mẫu 241, bản nhà trai)
    'dinh-phuoc-bao-tram': {
        src: '../../products/Invitation/Wedding/khach_dinh-phuoc-bao-tram/code.html',
        title: 'Đình Phước & Bảo Trăm — Thiệp Cưới',
        description: 'Trân trọng kính mời dự Lễ Thành Hôn — 11:15 thứ Năm 24/12/2026 tại Nhà Văn Hóa, Thôn Kim Liên, Xã Hải Châu, Nghệ An',
        image: '../../products/Invitation/Wedding/khach_dinh-phuoc-bao-tram/og-cover.jpg',
    },
    // Ánh Thảo - Duy Trí — job-anh-thao-duy-tri (mẫu 241, bản nhà gái)
    'anh-thao-duy-tri': {
        src: '../../products/Invitation/Wedding/khach_anh-thao-duy-tri/code.html',
        title: 'Ánh Thảo & Duy Trí — Thiệp Cưới',
        description: 'Thiệp cưới online của Ánh Thảo ♥ Duy Trí — Trân trọng kính mời dự Tiệc chung vui 11:00 Thứ Bảy 05/12/2026 tại Tư Gia, Thôn Đông Thanh, Xã Hàm Tân, Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_anh-thao-duy-tri/og-cover.jpg?v=3',
    },
    // Minh Tâm - Quỳnh Như — job-minh-tam-quynh-nhu (mẫu 241)
    'minh-tam-quynh-nhu': {
        src: '../../products/Invitation/Wedding/khach_minh-tam-quynh-nhu/code.html',
        title: 'Minh Tâm & Quỳnh Như — Thiệp Cưới',
        description: 'Trân trọng kính mời dự tiệc chung vui — 11:00 Chủ nhật 20/12/2026 tại Nhà hàng BOON BOON, Đường Nguyễn Thị Minh Khai, Xã Lương Sơn, Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_minh-tam-quynh-nhu/og-cover.jpg',
    },
    // Minh Thuận - Ngọc Triệu — job-minh-thuan-ngoc-trieu (mẫu 241, nhà trai)
    'minh-thuan-ngoc-trieu': {
        src: '../../products/Invitation/Wedding/khach_minh-thuan-ngoc-trieu/code.html',
        title: 'Minh Thuận & Ngọc Triệu — Thiệp Cưới',
        description: 'Thiệp cưới online của Minh Thuận ♥ Ngọc Triệu — Trân trọng kính mời dự lễ thành hôn 09:00 Chủ nhật 29/11/2026 tại Tư Gia, Ấp Cầu Vĩ, Xã Mỹ Chánh Hoà, Vĩnh Long',
        image: '../../products/Invitation/Wedding/khach_minh-thuan-ngoc-trieu/og-cover.jpg',
    },
    // Hữu Nên - Thanh Thắm — job-huu-nen-thanh-tham (mẫu 328)
    'huu-nen-thanh-tham': {
        src: '../../products/Invitation/Wedding/khach_huu-nen-thanh-tham/code.html',
        title: 'Hữu Nên & Thanh Thắm — Thiệp Cưới Nhà Trai',
        description: 'Trân trọng kính mời dự lễ tân hôn và tiệc cưới 06/12/2026 tại Nhà hàng Làng Chài Mũi Né, Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_huu-nen-thanh-tham/og-cover.jpg',
    },
    'thanh-tham-huu-nen': {
        src: '../../products/Invitation/Wedding/khach_thanh-tham-huu-nen/code.html',
        title: 'Thanh Thắm & Hữu Nên — Thiệp Cưới Nhà Gái',
        description: 'Trân trọng kính mời dự lễ vu quy và tiệc cưới 04/12/2026 tại Nhà hàng Cường Vy, Bảo Lộc, Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_thanh-tham-huu-nen/og-cover.jpg',
    },
    // Quỳnh Mai - Vũ Trường — job-vu-truong-quynh-mai (mẫu 269)
    'vu-truong-quynh-mai': {
        src: '../../products/Invitation/Wedding/khach_vu-truong-quynh-mai/index.html',
        title: 'Quỳnh Mai & Vũ Trường — Thiệp Cưới',
        description: 'Trân trọng kính mời dự tiệc cưới — 18:00 thứ Bảy 19/12/2026 tại Sảnh Sapphire, Tầng 2, Lotte Legend Hotel Saigon, 2A-4A Tôn Đức Thắng, Phường Sài Gòn, TP. Hồ Chí Minh',
        image: '../../products/Invitation/Wedding/khach_vu-truong-quynh-mai/og-cover.jpg?v=4',
    },
    // Thanh Trúc - Ngọc Quang — job-thanh-truc-ngoc-quang (mẫu 190)
    'thanh-truc-ngoc-quang': {
        src: '../../products/Invitation/Wedding/khach_thanh-truc-ngoc-quang/code.html',
        title: 'Thanh Trúc & Ngọc Quang — Thiệp Cưới',
        description: 'Trân trọng kính mời dự tiệc chung vui — 16:30 Thứ Bảy 16/01/2027 tại Sân Vườn Trúc Giang, Xã Hồng Sơn, Tỉnh Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_thanh-truc-ngoc-quang/og-cover.jpg',
    },
    // Đoàn Minh - Bảo Anh — job-doan-minh-bao-anh (mẫu 198, Sage Green Vintage)
    'doan-minh-bao-anh': {
        src: '../../products/Invitation/Wedding/khach_doan-minh-bao-anh/index.html',
        title: 'Đoàn Minh & Bảo Anh — Thiệp Cưới',
        description: 'Trân trọng kính mời dự tiệc cưới — 16:30 Chủ nhật 27/12/2026 tại Sảnh SAPPHIRE, Tầng 3, Trung tâm Tiệc cưới & Hội nghị The Pride, Lạng Sơn',
        image: '../../products/Invitation/Wedding/khach_doan-minh-bao-anh/customer/og-cover.jpg',
    },
    // Việt Anh - Thảo Vy — job-viet-anh-thao-vy (mẫu 225, Heritage Illustrated Venue)
    'viet-anh-thao-vy': {
        src: '../../products/Invitation/Wedding/khach_viet-anh-thao-vy/index.html',
        title: 'Việt Anh & Thảo Vy — Thiệp Cưới',
        description: 'Trân trọng kính mời dự tiệc mừng — 11:30 Chủ nhật 03/01/2027 tại Nhà hàng Cường Vy — Sảnh Vita, 234 Hoàng Văn Thụ, P1 Bảo Lộc, Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_viet-anh-thao-vy/og-cover.jpg',
    },
    // Hồng Điệp - Lương Nguyên — job-gia-nghia-my-phuong (bản gốc SunWedding trinh-ngoc-test — file zip user gửi 30/11)
    'hong-diep-luong-nguyen': {
        src: '../../products/Invitation/Wedding/khach_hong-diep-luong-nguyen/index.html',
        title: 'Võ Lương Nguyên & Nguyễn Thị Hồng Điệp — Thiệp Cưới',
        description: 'Trân trọng kính mời dự Lễ Vu Quy — 08:00 Chủ nhật 27/12/2026 và tiệc chung vui 16:30 Thứ Bảy 26/12/2026 tại Tư Gia, Thạnh Lộc, An Giang',
        image: '../../products/Invitation/Wedding/khach_hong-diep-luong-nguyen/og-cover.jpg?v=3',
    },
    // Minh Tuấn - Trần Thương — job-minh-tuan-tran-thuong (mẫu 271, Navy Pearl Song Hỷ)
    'minh-tuan-tran-thuong': {
        src: '../../products/Invitation/Wedding/khach_minh-tuan-tran-thuong/index.html',
        title: 'Minh Tuấn & Trần Thương — Thiệp Cưới',
        description: 'Trân trọng kính mời dự Tiệc Cưới — 16:00 Thứ Bảy 02/01/2027 tại thôn Tiên Kha, Phúc Thịnh, Hà Nội',
        image: '../../products/Invitation/Wedding/khach_minh-tuan-tran-thuong/og-cover.jpg',
    },
    // Tường Huy - Thuỳ Dung — job-tuong-huy-thuy-dung (mẫu 315, Greatest Day xám tro)
    'tuong-huy-thuy-dung': {
        src: '../../products/Invitation/Wedding/khach_tuong-huy-thuy-dung/index.html',
        title: 'Tường Huy & Thuỳ Dung — Thiệp Cưới',
        description: 'Trân trọng kính mời dự tiệc chung vui — 11:30 Thứ Bảy 02/01/2027 tại Nhà Hàng Cường Vy, Sảnh Celina, 234 Hoàng Văn Thụ, P1 Bảo Lộc, Tỉnh Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_tuong-huy-thuy-dung/og-cover.jpg',
    },
    // Thuỳ Dung - Tường Huy (nhà gái) — job-tuong-huy-thuy-dung (mẫu 315, Greatest Day xám tro)
    'thuy-dung-tuong-huy': {
        src: '../../products/Invitation/Wedding/khach_thuy-dung-tuong-huy/index.html',
        title: 'Thuỳ Dung & Tường Huy — Thiệp Cưới',
        description: 'Trân trọng kính mời dự tiệc chung vui — 17:30 Thứ Năm 31/12/2026 tại Nhà Hàng Hồng Phát, Sảnh Vàng Son, 26 Lý Tự Trọng, P2 Bảo Lộc, Tỉnh Lâm Đồng',
        image: '../../products/Invitation/Wedding/khach_thuy-dung-tuong-huy/og-cover.jpg',
    },

    // Ngọc Bảo & Khải Dương — job 2026-12-22_ngoc-bao-khai-duong
    'ngoc-bao-khai-duong': {
        src: '../../products/Invitation/Wedding/khach_ngoc-bao-khai-duong/code.html',
        title: 'Thiệp Cưới Ngọc Bảo ♥ Khải Dương',
        description: 'Thiệp cưới online của Ngọc Bảo ♥ Khải Dương — Trân trọng kính mời dự Lễ Tân Hôn 14:30 Chủ Nhật 17/01/2027 và tiệc chung vui 17:00 tại Tư Gia, Thôn Dân Hiệp, Xã Hàm Kiệm, Lâm Đồng.',
        image: '../../products/Invitation/Wedding/khach_ngoc-bao-khai-duong/og-cover.jpg',
    },
    // Vũ Minh & Đỗ Nhài — job vu-minh-do-nhai (mẫu 372 + hero 371, nhà trai)
    'vu-minh-do-nhai': {
        src: '../../products/Invitation/Wedding/khach_vu-minh-do-nhai/index.html',
        title: 'Thiệp Cưới Vũ Minh ♥ Đỗ Nhài',
        description: 'Thiệp cưới online của Vũ Minh ♥ Đỗ Nhài — Trân trọng kính mời quý khách đến dự Lễ Thành Hôn 14:30 Thứ Bảy 09/01/2027 tại Tư Gia Nhà Trai, Xã Dương Hòa, Hà Nội.',
        image: '../../products/Invitation/Wedding/khach_vu-minh-do-nhai/og-cover.jpg',
    },
    // Đỗ Nhài & Vũ Minh — job vu-minh-do-nhai (mẫu 372 + hero 371, nhà gái)
    'do-nhai-vu-minh': {
        src: '../../products/Invitation/Wedding/khach_do-nhai-vu-minh/index.html',
        title: 'Thiệp Cưới Đỗ Nhài ♥ Vũ Minh',
        description: 'Thiệp cưới online của Đỗ Nhài ♥ Vũ Minh — Trân trọng kính mời quý khách đến dự Lễ Vu Quy 09:00 Thứ Bảy 09/01/2027 tại Tư Gia Nhà Gái, Xã Nam Minh, Ninh Bình.',
        image: '../../products/Invitation/Wedding/khach_do-nhai-vu-minh/og-cover.jpg',
    },
    // Thành Đạt & Khánh Bằng — job-thanh-dat-khanh-bang (mẫu 198)
    'thanh-dat-khanh-bang': {
        src: '../../products/Invitation/Wedding/khach_thanh-dat-khanh-bang/index.html',
        title: 'Thiệp Cưới Thành Đạt ♥ Khánh Bằng',
        description: 'Thiệp cưới online của Thành Đạt & Khánh Bằng — Trân trọng kính mời quý khách đến dự Lễ Cưới 17:00 Chủ Nhật 17/01/2027 tại KĐT Quang Minh City, Phường Thuỷ Nguyên, Hải Phòng.',
        image: '../../products/Invitation/Wedding/khach_thanh-dat-khanh-bang/customer/og-cover.jpg',
    },
};
