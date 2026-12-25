# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Cá nhân tự học (người Việt Nam) đang học song song tiếng Trung (HSK 1–6) và tiếng Nhật (JLPT N5–N4), sử dụng ứng dụng trực tiếp trên máy cá nhân để học bài mới, tra cứu chéo và ôn tập ngắt quãng hàng ngày.

## Product Purpose

Hankan giúp người học khai thác sự giao thoa Hán tự giữa tiếng Trung (HSK 1–6) và tiếng Nhật (JLPT N5–N4) trên cùng một không gian học tập. Thành công là người học nắm vững kiến thức cốt lõi theo trục bài giảng HSK 1–6, nhận diện đúng cặp tương đồng và bẫy từ giả (false friends) sang JLPT N5–N4, mở nhanh thứ tự nét chữ Hán trên `strokeorder.com` và duy trì ôn tập SRS liên tục mà không cần chuyển qua lại nhiều công cụ rời rạc.

## Positioning

Lấy trọn bộ 271 bài giảng HSK 1–6 (trích xuất chi tiết từ slide video bài giảng, kèm bảng phụ lục từ mới HSK 5–6) làm xương sống lộ trình, đồng thời đối chiếu có chọn lọc sang 4 playlist JLPT N5–N4 (từ vựng & ngữ pháp) thông qua nhãn phân loại (`cognate`, `false_friend`, `semantic`), liên kết thứ tự nét trực tiếp tới `strokeorder.com` và kho SRS FSRS lưu cục bộ.

## Operating Context

- Môi trường chạy local-first (`next dev` / Next.js static export), không backend, không tài khoản đăng nhập.
- Toàn bộ tiến độ bài học, thẻ SRS, cặp mapping tùy chỉnh và cặp bị ẩn lưu trong IndexedDB trình duyệt (`hankan-v1`), đồng bộ/chuyển máy bằng xuất–nhập file Backup JSON.
- Ưu tiên sử dụng trên desktop và máy tính bảng lớn (đã tối ưu riêng cho Samsung Galaxy Tab S11 Ultra 14.6" 16:10 cả ngang & dọc), vẫn đảm bảo đọc rõ và thao tác được trên màn hình điện thoại.
- Luồng sử dụng chính: theo dõi lộ trình song song (`Lộ trình`), học đọc thuần theo từng cấp HSK & module (`Học phần HSK`), tra cứu chéo (`Tra cứu`), tham khảo bổ trợ (`Thư viện`: Kana, Kanji, ngữ pháp JLPT/HSK, từ vựng chuyên ngành & Hanzii VIP local nếu có), và ôn tập FSRS / xuất Anki TSV (`Ôn tập SRS`).
- UI đã tinh giản: **không hiển thị Hán-Việt** trên giao diện (và không dùng trong tìm kiếm để tránh khớp ngầm), **không còn trình ghép cặp thủ công** (`MappingModal`), và **không còn viewer SVG cục bộ** (chuyển sang link mở tab mới `https://www.strokeorder.com/chinese/<chữ>`).

## Capabilities and Constraints

- **Ràng buộc kỹ thuật:** Next.js 16 static export (`output: 'export'`), React 19, Tailwind CSS v4, shadcn/ui, pnpm, dữ liệu tĩnh dưới `public/data/`, IndexedDB (`idb`) và `ts-fsrs`. Không thêm backend, không đăng nhập, không đưa dữ liệu có trả phí/thô (`public/data/hanzii-premium`, `data/raw/*` trừ `slide-knowledge`) vào git.
- **Hiển thị nguồn Coursera:** ẩn toàn bộ link và nhãn dẫn tới Coursera trong màn học thuần của tab `Học phần HSK`; giữ thông tin nguồn gốc bài học trong tab `Lộ trình` và dữ liệu gốc.
- **Ngôn ngữ & thuật ngữ:** giao diện tiếng Việt; thuật ngữ chuyên biệt thống nhất gồm `Lộ trình`, `Học phần HSK`, `Tra cứu`, `Thư viện`, `Ôn tập SRS`, `Bẫy chữ` (`false_friend`), `Đồng gốc` (`cognate`), `Cùng nghĩa` (`semantic`).
- **Phạm vi mở / chưa hoàn thiện:** độ phủ từ vựng JLPT N5–N4 hiện mới có 483 từ (cần rà soát lại 50 video nguồn); chưa có chiều lộ trình ngược `JLPT N5–N4 → HSK`; chưa có SRS dành riêng cho cặp ngữ pháp; không sao chép đề quiz hay bài thi thử của Coursera.
- **TTS & thứ tự nét:** phát âm dựa vào Web Speech API của trình duyệt (`zh-CN`, `ja-JP`); thứ tự nét chữ Hán mở trực tiếp trên `https://www.strokeorder.com/chinese/<chữ>` (yêu cầu kết nối mạng).

## Brand Commitments

- **Tên hiển thị:** `漢缶 Hankan`.
- **Giọng điệu:** tiếng Việt ngắn gọn, rõ ràng, thực dụng, thiên về học tập nghiêm túc không hoa mỹ hay quảng cáo.
- **Chế độ sáng/tối:** hỗ trợ chuyển đổi sáng/tối tôn trọng thiết lập hệ thống (`color-scheme`).

## Evidence on Hand

- `public/data/hankan.json` (`4.24 MB`): 5,684 từ HSK, 483 từ JLPT, 417 cặp mapping từ vựng (`62` cognate, `16` false_friend, `339` semantic), 285 cặp mapping ngữ pháp.
- `public/data/curriculum.json` (`1.61 MB`): 6 cấp HSK, 399 bài học (`271` bài giảng `Slide` + `128` bài phụ lục HSK 5–6), 6,839 lượt từ vựng, 518 mục ngữ pháp (`276` đã nối JLPT, `242` ngoài phạm vi N5–N4).
- `public/data/grammar.json` (`340` mục ngữ pháp JLPT N5–N4) & `public/data/hsk-grammar.json` (`518` mục ngữ pháp HSK 1–6 kèm `1,103` ví dụ đã kiểm định đối chiếu transcript/slide).
- `data/raw/coursera/slide-knowledge/`: 271 file JSON trích xuất từ slide video Coursera HSK 1–6 (đã lưu trong git).
- `public/data/kanji.json`, `public/data/jp-extras.json`, `public/data/specialized/*.json`: dữ liệu thư viện bổ trợ.
- `public/data/hanzii-premium/` *(chỉ local, gitignored)*: dữ liệu VIP cá nhân không commit.
- Không có dữ liệu người dùng bên ngoài, đánh giá, số liệu doanh thu hay triển khai công khai — không được bịa đặt.

## Product Principles

1. **Lấy trục HSK làm xương sống, đối chiếu JLPT khi thực sự có giá trị:** giữ nguyên toàn bộ kiến thức HSK 1–6 thay vì cắt bỏ phần ngoài phạm vi N5–N4; chỉ nối những cặp từ/ngữ pháp có quan hệ rõ ràng.
2. **Bảo vệ dữ liệu người học tuyệt đối ở cục bộ:** mọi thay đổi schema/IndexedDB phải tương thích ngược và giữ khả năng xuất–nhập Backup JSON trọn vẹn.
3. **Mật độ thông tin gọn, dễ quét khi học lâu:** ưu tiên hiển thị nhanh chữ Hán, Pinyin, nghĩa, ví dụ và thao tác nghe/mở nét viết; giấu chi tiết phụ vào disclosure/tab phù hợp.
4. **Cảnh báo rõ bẫy chữ (`false_friend`):** luôn làm nổi bật sự khác nghĩa giữa chữ Hán Trung–Nhật giống mặt chữ nhưng khác nghĩa.

## Accessibility & Inclusion

- Hỗ trợ điều hướng bàn phím chuẩn (roving tabindex cho thanh tab, focus-visible rõ ràng, tương thích disclosure `<details>`), tôn trọng `prefers-reduced-motion` và `color-scheme` sáng/tối.
- Không dùng màu sắc đơn lẻ để phân biệt trạng thái chọn tab hoặc cảnh báo (kết hợp nhãn chữ và đường gạch chân/viền).
- Giữ nhãn `aria-label` tiếng Việt rõ ràng cho các nút chỉ có biểu tượng (nghe TTS, thứ tự nét, đổi theme).
