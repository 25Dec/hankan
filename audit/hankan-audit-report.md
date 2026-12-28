# Báo cáo Kiểm định Toàn diện Hankan (HSK 1–6 ↔ JLPT N5–N4)

- **Dự án:** `D:\Coding\hankan`
- **Ứng dụng:** `http://localhost:3000` (Next.js 16.5.3 `output: 'export'`, React 19, Tailwind CSS v4, FSRS SRS)
- **Ngày hoàn tất:** 2026-12-26
- **Tệp dữ liệu kiểm định đi kèm:**
  - [hankan-audit-ledger.json](file:///d:/Coding/hankan/audit/hankan-audit-ledger.json) (`10.068` dòng tổng hợp, liên kết hai sổ cái chi tiết bên dưới) · [hankan-audit-ledger.csv](file:///d:/Coding/hankan/audit/hankan-audit-ledger.csv)
  - [hsk-vocab-occurrences-ledger.json](file:///d:/Coding/hankan/audit/hsk-vocab-occurrences-ledger.json) (`6.845` lượt xuất hiện từ vựng HSK 1–6, liên kết ngược tới `5.687` mục từ duy nhất) · [hsk-vocab-occurrences-ledger.csv](file:///d:/Coding/hankan/audit/hsk-vocab-occurrences-ledger.csv)
  - [hsk-lessons-summary.md](file:///d:/Coding/hankan/audit/hsk-lessons-summary.md) (bảng chi tiết đủ **399 bài** HSK 1–6)
  - [hanzii-grammar-ledger.json](file:///d:/Coding/hankan/audit/hanzii-grammar-ledger.json) (`1.735` dòng: `1.530` `vip_built` + `1` `vip_duplicate` + `204` `free_excluded`) · [hanzii-grammar-ledger.csv](file:///d:/Coding/hankan/audit/hanzii-grammar-ledger.csv)

> **Nguyên tắc trung thực về phạm vi xác minh:** Báo cáo này tách biệt rõ giữa **“đã rà toàn bộ dữ liệu hiện có trong dự án”** (100% các tệp JSON đã trích xuất và đã build) với **“đã xác minh trực tiếp với nguồn gốc trực tuyến”**. Trong phiên kiểm định này, **không đăng nhập lại Coursera/Hanzii VIP trực tuyến**; toàn bộ xác minh được đối chiếu trên bản trích xuất gốc lưu cục bộ (`data/raw/coursera/`, `data/raw/youtube/slide-knowledge/`, `data/raw/youtube/videos/` gồm đủ 100 tệp `.mp4` + 100 transcript, `data/raw/hanzii-*.json`, `data/raw/mazii-*.json`).

---

## 1. Xác minh 4 nguồn gốc & quy tắc ưu tiên trường dữ liệu

### 1.1 Coursera — *Chinese for HSK 1–6* (Peking University)
7 khóa học tương ứng 6 cấp độ HSK:

| Khóa học | Slug / URL | Bài trong `curriculum.json` | Bài trích từ slide video | Ghi chú nguồn |
| --- | --- | ---: | ---: | --- |
| Chinese for HSK 1 | `hsk-1` — https://www.coursera.org/learn/hsk-1 | 30 | 30 | 30 lecture chính (trong 94 mục gồm cả clip Dialogue/写汉字 phụ) |
| Chinese for HSK 2 | `hsk-2` — https://www.coursera.org/learn/hsk-2 | 24 | 24 | Đủ 24/24 lecture |
| Chinese for HSK 3 PART I | `hsk-3` — https://www.coursera.org/learn/hsk-3 | 30 | 30 | Đủ 30/30 lecture |
| Chinese for HSK 3 PART II | `hsk-3-part2` — https://www.coursera.org/learn/hsk-3-part2 | 21 | 21 | Đủ 21/21 lecture |
| Chinese for HSK 4 | `hsk-4` — https://www.coursera.org/learn/hsk-4 | 46 | 46 | 30 bài kiến thức + 16 bài chiến lược thi |
| Chinese for HSK 5 | `chinese-for-hsk5` — https://www.coursera.org/learn/chinese-for-hsk5 | 104 | 60 | 60 lecture + 44 phần phụ lục từ vựng (`m14`) |
| Chinese for HSK 6 | `chinese-for-hsk-6` — https://www.coursera.org/learn/chinese-for-hsk-6 | 144 | 60 | 60 lecture + 84 phần phụ lục từ vựng (`m14`) |
| **Tổng** | **7 khóa** | **399 bài** | **271 bài slide** | **128 phần phụ lục từ vựng HSK 5–6** |

- **Phạm vi xác minh:** Đã rà 100% dữ liệu trích xuất hiện có (`5.684` từ duy nhất, `6.839` lượt xuất hiện, `518` mục ngữ pháp slide). Chưa re-crawl trực tuyến lại video Coursera; tổng số từ gốc ngoài danh sách phụ lục trên Coursera không có mẫu số độc lập mới nên ghi nhận theo bản lưu cục bộ.

### 1.2 YouTube — Kênh Minato (Minna no Nihongo Bài 1–50, N5–N4)
| Playlist | Playlist ID / URL | Cấp | Loại | Video cục bộ | Dữ liệu trong app |
| --- | --- | --- | --- | ---: | --- |
| Tiếng Nhật Minna 1 - 50 bài từ vựng | `PLbBhikLbVlB3B1O2UU8Fn_cBIbBddxSa5` | N5–N4 | Từ vựng (Bài 1–50) | 50 `.mp4` | N5: 932 lượt (902 từ) · N4: 1.063 lượt (954 từ) |
| Tiếng Nhật Minna 1 - 25 bài ngữ pháp | `PLbBhikLbVlB0GaIO_rfgGtkTqSS70lS_k` | N5 | Ngữ pháp (Bài 1–25) | 25 `.mp4` | 154 mục ngữ pháp |
| NGỮ PHÁP N4 - BẢN MỚI | `PLbBhikLbVlB39YYHU_4J41fd4ZqtugdJn` | N4 | Ngữ pháp (Bài 26–50) | 25 `.mp4` | 128 mục ngữ pháp |

- **Ghi chú:** Toàn bộ dữ liệu N5–N4 hiện tại được trích trực tiếp từ khung hình video (`extractionMethod: video_frames`) trong `data/raw/youtube/slide-knowledge/{n5,n4}/lXX.json`. Một số bài gốc của Minato chứa lỗi chính tả/ngữ pháp trên chính slide (ví dụ: `ガラス` ghi nhầm `ly`, `太い` ghi `ふといな せん`, `おめしあがってください`, `Ngọc Tiệp Pi cát xô`, `勤めます/休みます` trong bảng `尊敬語`) — các mục đã chuẩn hóa đều giữ ghi chú truy nguyên trong trường `note`.

### 1.3 Hanzii (Dữ liệu tiếng Trung)
| Tệp | Số mục | Trạng thái sử dụng |
| --- | ---: | --- |
| `public/data/hanzii-premium/` (201 chủ đề) | 34.073 | Hiển thị trong tab **Thư viện → Chuyên đề Hanzii** (giữ đủ `mJa`) |
| `public/data/hanzii-premium/grammar.json` | 1.530 | **Tệp mồ côi** — có trong `public/data/` nhưng `src/` chưa hiển thị |
| `data/raw/hanzii-hsk.json` | 11.515 | Dùng phụ trợ tra `m_ja` và từng được dùng điền nghĩa gốc khi trích xuất Coursera (nguồn gốc của lỗi ghi đè nghĩa #1) |
| `data/raw/hanzii-tocfl.json` | 7.684 | Chỉ dùng phụ trợ, không đưa vào bài học |
| `data/raw/hanzii-grammar-free.json` / `vip.json` | 204 / 1.531 | Dữ liệu thô ngoài trục Coursera, không đưa vào bài học |

### 1.4 Mazii (Dữ liệu tiếng Nhật)
| Tệp | Số mục | Trạng thái sử dụng |
| --- | ---: | --- |
| `public/data/kanji.json` | 2.229 / 2.229 | Hiển thị trong **Thư viện → Hán tự JLPT** (`N5:79, N4:167, N3:367, N2:373, N1:1243`). 11 chữ không có `hv` là chữ thuần Nhật (kokuji): `込畑枠笹槻柾瑳滉澪椋凪`. Ví dụ giới hạn tối đa 6/chữ (`1.819` chữ có >6 ví dụ trong bản raw). |
| `public/data/jp-extras.json` | 13.877 | `opposite: 7.747`, `vi: 2.567`, `vt: 3.486`, `prt: 77` — **đã vá 12 mục** trống `m` / còn HTML entity |
| `public/data/specialized/` (121 chủ đề) | 77.587 / 77.587 | Hiển thị trong **Thư viện → Chuyên ngành Nhật** — **đã vá 16 mục** trống `m` / còn HTML entity trên 11 chủ đề |
| `data/raw/mazii-jlpt.json` / `mazii-grammar.json` | 7.009 / 2.163 | Dữ liệu thô ngoài trục Minato, không đưa vào bài học |
| `data/raw/strokeorder/` | 3.756 tệp | Đã thay bằng liên kết ngoài `strokeorder.com` |

### 1.5 Quy tắc ưu tiên trường dữ liệu (sau khi sửa gốc)
1. **Bài học HSK (`LessonView`, `HskCourseView`):** Ưu tiên `lessonP` / `lessonM` / `lessonMEn` lấy từ slide bài giảng Coursera (`slide-knowledge/*/*.json`) khi từ đa nghĩa/đa âm xuất hiện ở nhiều bài với nghĩa khác nhau (đã kích hoạt cho **311 lượt xuất hiện**, vd: `只`, `还`, `得`, `地`, `干`, `个人`).
2. **Từ điển chung (`hankan.json`):** Giữ ổn định ID `zh:<w>` và `ja:<w>` (tương thích 100% thẻ SRS & backup cũ); áp dụng `HSK_WORD_FIXES` và bảng Hán-Việt đa âm/phồn thể trong `scripts/audit-overrides.ts` khi build.
3. **Từ vựng JLPT:** `n5-course.json` / `n4-course.json` giữ đúng nghĩa & cách đọc từng bài; `hankan.json` gộp đủ các cách đọc (` / `) và nghĩa (`; `) khác nhau từ nhiều bài (vd: `降ります` → `ふります / おります`, `mưa; xuống (tàu)`).

---

## 2. Kiểm kê trước / sau khi sửa & thống kê theo cấp độ

### 2.1 Tổng quan trước và sau kiểm định
| Chỉ số | Trước khi sửa | Sau khi sửa | Chênh lệch |
| --- | ---: | ---: | ---: |
| Từ HSK duy nhất (`hskCount`) | 5.684 | 5.684 | 0 (giữ nguyên toàn bộ ID) |
| Từ JLPT duy nhất (`jlptCount`) | 1.856 | 1.856 | 0 (`始めに` → `初めに`) |
| Lượt xuất hiện từ N5 / N4 | 933 / 1.063 | 932 / 1.063 | -1 (gỡ trùng `L16#20 体`) |
| Ngữ pháp HSK / JLPT | 518 / 282 | 518 / 282 | 0 |
| Cặp từ vựng (`mappingCount`) | 1.090 | **1.172** | **+82** (gỡ 94, thêm 134, chuẩn hóa lại) |
| — `cognate` (Đồng gốc) | 153 | **156** | +3 (`年↔年`, `家具↔家具`, `猫↔猫`, `台风↔台風`; chuyển `趣味↔趣味` sang `false_friend`) |
| — `false_friend` (Bẫy chữ) | 24 | **24** | 0 (gỡ `年↔年`, `口↔口`; giữ `点↔点`, `丈夫↔丈夫`; chuyển `趣味↔趣味` từ `cognate` sang `false_friend`) |
| — `semantic` (Cùng nghĩa) | 913 | **992** | +79 (theo reason: `m_ja: 354`, `vi_gloss: 504`, `semantic_llm: 134`) |
| Từ HSK đã map / chưa map | 1.078 / 4.606 | **1.162 / 4.522** | +84 mapped |
| Từ JLPT đã map / chưa map | 737 / 1.119 | **837 / 1.019** | +100 mapped |
| Cặp ngữ pháp (`grammarMappingCount`) | 285 | **254** | **-31** (gỡ 31 cặp sai đích / gượng ép) |
| — `equivalent` / `partial` / `contrast` | 128 / 143 / 14 | **67 / 176 / 11** | Hạ cấp các cặp `equivalent` bị thổi phồng sang `partial` |
| Ngữ pháp HSK đã map / chưa map | 276 / 242 | **246 / 272** | -30 |
| Ngữ pháp JLPT đã map / chưa map | 122 / 160 | **110 / 172** | -12 |

### 2.2 Chi tiết theo cấp độ (100% đã rà trên dữ liệu hiện có)
| Cấp độ | Số bài | Từ duy nhất (đã map) | Lượt xuất hiện từ | Ngữ pháp (đã map) | Phạm vi rà |
| --- | ---: | ---: | ---: | ---: | --- |
| **HSK 1** | 30 | 273 (166) | 300 | 72 (55) | 100% dữ liệu + slide JSON |
| **HSK 2** | 24 | 183 (122) | 252 | 65 (42) | 100% dữ liệu + slide JSON |
| **HSK 3** | 51 | 322 (199) | 550 | 84 (45) | 100% dữ liệu + slide JSON |
| **HSK 4** | 46 | 530 (177) | 608 | 122 (47) | 100% dữ liệu + slide JSON |
| **HSK 5** | 104 | 1.496 (278) | 1.921 | 101 (35) | 100% dữ liệu + slide JSON |
| **HSK 6** | 144 | 2.880 (220) | 3.208 | 74 (22) | 100% dữ liệu + slide JSON |
| **JLPT N5** | 25 | 902 (471) | 932 | 154 (68) | 100% dữ liệu + frame JSON |
| **JLPT N4** | 25 | 954 (366) | 1.063 | 128 (42) | 100% dữ liệu + frame JSON |

### 2.3 Tổng kết sổ cái kiểm định (`hankan-audit-ledger.json` / `.csv`)
- **Tổng số dòng:** `10.059`
- **Theo loại:** `hsk_vocab: 5.684`, `jlpt_vocab_occurrence: 1.996` (gồm 1 trùng đã xóa), `hsk_grammar: 518`, `jlpt_grammar: 282`, `vocab_mapping: 1.266` (1.172 còn lại + 94 đã gỡ), `grammar_mapping: 285` (254 còn lại + 31 đã gỡ), `library_mazii: 28`.
- **Theo trạng thái:** `ok: 8.808`, `fixed: 463`, `fixed_rule: 224`, `fixed_note: 182`, `added: 134`, `removed: 126`, `fixed_label: 61`, `flagged_reviewed: 61`.

---

## 3. Các lỗi nghiêm trọng dễ khiến người học nhớ sai nhất & cách sửa gốc

1. **Nghĩa từ điển Hanzii ghi đè nghĩa bài giảng Coursera (nghiêm trọng nhất):**
   - Ví dụ điển hình: `吃药` (*"Bị mắc lừa"* → *"uống thuốc"*), `无动于衷` (*"Bụng cứ rốn..."* → *"dửng dưng, thờ ơ"*), `学会` (*"hội học thuật"* → *"học được, biết làm"*), `吹牛` (*"giỏi, đỉnh"* → *"khoác lác"*), `垂直` (*"liêm khiết"* → *"thẳng đứng, vuông góc"*), `城堡` (*"Nhập thành"* → *"lâu đài"*), `奔驰` (*"Benz"* → *"chạy nhanh"*), `光盘` (*"đĩa cứng"* → *"đĩa CD"*), `舅舅` (*"chú"* → *"cậu"*), `反映` (*"phản ứng"* → *"phản ánh"*), `勿` (*"không quên"* → *"chớ, đừng"*), `团圆` (*"đoàn viên thanh niên"* → *"đoàn tụ"*), `侄子` (*"cháu nội trai"* → *"cháu trai con anh/em trai"*), `尚且` (*"huống hồ"* → *"ngay cả... còn..."*), `不以为然` (tách khỏi nghĩa của `不以为意`), `与其……不如……` (đảo đúng chiều chọn B), `亿` (`hundred billion` → `hundred million`), `车库` (`Accelerator` → `garage`), `苦尽甘来` (`Endless suffering` → `sweetness comes after bitterness`).
   - **Cách sửa:** Curated `HSK_WORD_FIXES` + ưu tiên hiển thị nghĩa từng bài (`lessonP`/`lessonM`/`lessonMEn`) trên `LessonView` và `HskCourseView`.
2. **Sai sót ngữ pháp & từ vựng nghiêm trọng trong Minna N5–N4:**
   - `jg:n5-1-6` (`N1 の N2`): đảo ngược `"N1 của N2"` → **`"N2 của N1"`**.
   - `jg:n5-8-2` (`Aいくないです` → `Aい(bỏ い)くないです`), `jg:n5-14-3` (`仕事を はたらいています` → `仕事を しています / 会社で はたらいています`), `jg:n5-14-4` (thiếu `か`), `jg:n5-5-5` (lệch thì hỏi–đáp), `jg:n5-11-4` (thiếu lượng từ `こ`), `jg:n5-20-5` (thiếu `く`/`に`).
   - `jg:n4-37-5` (lọt chữ tiếng Việt `"Ngọc Tiệp Pi cát xô"` → `"ピカソ によって 描かれた"`), `jg:n4-41-1` (dùng `娘に...もらいました` sai mẫu `いただきました`), `jg:n4-49-1` (nhầm `勤めます/休みます/掛けます/過ごします` là `尊敬語`), `jg:n4-27-4` (`わたしください` → `わたしに ください`).
   - Từ vựng: `L29#22 ガラス` (*"ly"* → *"kính, thủy tinh"*), `L42#26 缶切り` (`かんぎり` → `かんきり`), `L44#14-15 太い/細い` (*"đậm/nhạt"* → *"to, dày / mảnh, nhỏ"*), `L49#6 召し上がります` (bỏ `お` thừa), `L50#7 存じます` (đổi ví dụ từ `ごぞんじですか` sang `ぞんじております`), `L50#19 始めに` → `初めに`.
   - **Cách sửa:** Vá trực tiếp vào `data/raw/youtube/slide-knowledge/{n5,n4}/lXX.json` (kèm ghi chú lưu vết lỗi slide gốc) và đồng bộ sang `public/data/`.
3. **Ví dụ rác, ký tự IPA/HTML entity & Hán-Việt đa âm sai:**
   - Lọc bỏ ví dụ rác (`汉语课堂`, `五级语言点大纲`, `主要内容是`, danh sách từ rời, trùng chuỗi con như `点` trong `一点儿`, `水` trong `水果`, `上任` trong `纸上任意`, `是非` trong `是非常`, `嫌` trong `嫌疑人`).
   - Chuẩn hóa `shéi&#xa0;` và 9 chữ IPA `ɑ` trong pinyin; thêm bảng `HANVIET_CHAR_DEFAULT`, `HANVIET_POLYPHONE`, `HANVIET_TRAD_OVERRIDE`, `HANVIET_WORD_OVERRIDES` (sửa `格→cách`, `率→suất`, `骗→phiến`, `较→giáo`, `扮→phẫn`, `若→nhược`, `乐(yuè)→nhạc`, `数(shù)→số`, `调(tiáo)→điều`, `兴(xīng)→hưng`, `长(zhǎng)→trưởng`, `重(chóng)→trùng`, `干(幹)→cán`, `只(隻)→chích`, `征(徵)→trưng`, `容易→dung dị`...).
4. **Cắt cụt cách đọc đa bài & mất `##` trong thẻ Hán tự (phát hiện khi test live UI):**
   - `LookupView.tsx` và `SrsView.tsx` dùng `.split(' ')[0]` / `.split(' ').slice(0,3).join(' · ')` làm mất cách đọc thứ hai `おります` của `降ります` (`ふります / おります`) và cắt câu ví dụ nhiều khoảng trắng → đã sửa hiển thị đầy đủ `{j.r}` tại 6 vị trí trong `LessonView.tsx`, `LookupView.tsx`, `SrsView.tsx`.
   - `extractKanjiShortMeaning` trong `build-dataset.ts` chưa tách dấu `##` của Mazii (12 chữ Hán như `李`, `亮`, `感`) → đã sửa `.split(/##|[;；]/)[0]`.
5. **Lỗi ghép cặp tự động Trung–Nhật (từ vựng & ngữ pháp):**
   - Gỡ `94` cặp từ vựng sai do trùng nghĩa tiếng Việt ngắn/khác từ loại (`小时↔～弁`, `便宜↔便利`, `必须↔必ず`, `像↔同じ`, `最后↔やっと`, `邻居↔近所`, `排放↔並べます`, `登录↔申し込みます`, `金融↔経済`, `货币↔現金`, `鞭炮↔花火`, `热爱↔熱心`, `私自↔自分で`, `点↔少し`, ...).
   - Bổ sung `134` cặp từ vựng bị bỏ sót (`美国↔アメリカ`, `电视↔テレビ`, `考试↔試験`, `方便↔便利`, `刚才↔さっき`, `巧克力↔チョコレート`, `签证↔ビザ`, `毛巾↔タオル`, `开水↔お湯`, `被子↔布団`, `家具↔家具`...).
   - Bổ sung **182 ghi chú phân biệt phạm vi nghĩa/từ loại/ngữ dụng** hiển thị trực tiếp trên `LessonView`, `LookupView` và `SrsView` (không chỉ giới hạn ở `false_friend`).
   - Sửa `GRAMMAR_CORRESPONDENCES`: gỡ `31` cặp sai target/gượng ép, sửa target sai do `N5_GRAMMAR_REMAP` (`谁`, `能`, `可以`, `还₁`, `杯`, `吧`, `看起来`, `根本`), hạ nhãn `equivalent` thổi phồng xuống `partial` (`equivalent: 128 → 67`).

---

## 4. Ba trường hợp kiểm tra hồi quy bắt buộc

| # | Trường hợp | Kết quả sau sửa | Bằng chứng |
| --- | --- | --- | --- |
| 1 | **`点` (diǎn), HSK 1** | `m: "giờ (chỉ thời gian); (một) chút (trong 一点儿)"`, `mEn: "o'clock; a little (in 一点儿)"`, `example: "现在几点了？"`. Cặp `点↔点` giữ `false_friend` với ghi chú phân biệt `三点` vs `一点儿`. **Đã gỡ `点↔少し`** (giữ `一点儿↔少し` `semantic`). | Đã pass `verify-mapping-accuracy.ts` & xác minh live UI (`Lộ trình` HSK 1 M3L1 + `Tra cứu`). |
| 2 | **`年↔年` & đối chứng `丈夫↔丈夫`** | `年↔年` đổi từ `false_friend` → **`cognate`** (`hanzi_exact`, `0.96`). Cặp đối chứng `丈夫↔丈夫` giữ nguyên **`false_friend`** (`TQ (zhàngfu): chồng ≠ Nhật (じょうぶ): chắc`). | Đã pass `verify-mapping-accuracy.ts` & xác minh live UI (`Tra cứu`). |
| 3 | **`了↔もう`** | Hạ điểm từ `0,93` → **`0,80`** (`semantic`, `m_ja`), kèm ghi chú rõ không thay thế 1-1: `下雨了 (trời bắt đầu mưa) ≈ 雨が降ってきた, khác với もう雨が降っている (trời đã đang mưa rồi).` | Đã pass `verify-mapping-accuracy.ts` & xác minh live UI (`Tra cứu` + `Ôn tập SRS`). |

---

## 5. Tệp thay đổi, kiểm thử & xác minh giao diện

- **Tệp mã & cấu hình sửa chính:**
  - [scripts/audit-overrides.ts](file:///d:/Coding/hankan/scripts/audit-overrides.ts) (tạo mới: bảng vá có kiểm soát, denylist, notes, grammar fixes, guard ví dụ)
  - [scripts/build-dataset.ts](file:///d:/Coding/hankan/scripts/build-dataset.ts) (áp dụng sửa gốc, gộp cách đọc/nghĩa đa bài JLPT, lưu `lessonP`/`lessonM`/`lessonMEn`, sanitize pinyin/example/Hán-Việt, sửa `extractKanjiShortMeaning` tách `##`)
  - [scripts/verify-mapping-accuracy.ts](file:///d:/Coding/hankan/scripts/verify-mapping-accuracy.ts) (thêm assertion hồi quy cho 3 case bắt buộc + các bất biến hệ thống)
  - [src/types/vocab.ts](file:///d:/Coding/hankan/src/types/vocab.ts), [src/components/LessonView.tsx](file:///d:/Coding/hankan/src/components/LessonView.tsx), [src/components/HskCourseView.tsx](file:///d:/Coding/hankan/src/components/HskCourseView.tsx), [src/components/LookupView.tsx](file:///d:/Coding/hankan/src/components/LookupView.tsx), [src/components/SrsView.tsx](file:///d:/Coding/hankan/src/components/SrsView.tsx)
  - Dữ liệu gốc đã vá: 37 tệp trong `data/raw/coursera/slide-knowledge/`, 48 tệp trong `data/raw/youtube/slide-knowledge/{n5,n4}/`, [jp-extras.json](file:///d:/Coding/hankan/public/data/jp-extras.json), 11 tệp `public/data/specialized/*.json`, cùng 6 tệp đầu ra (`hankan.json`, `curriculum.json`, `grammar.json`, `hsk-grammar.json`, `n5-course.json`, `n4-course.json`).
- **Kết quả lệnh kiểm tra:** `pnpm.cmd data:build`, `pnpm.cmd data:verify`, `pnpm.cmd typecheck`, `pnpm.cmd check`, `pnpm.cmd build` đều **PASS (exit 0)**.
- **Kiểm tra live UI (`http://localhost:3000`, `1280×800`, 0 lỗi console/network):**
  - Đã kiểm cả 6 tab: **Lộ trình**, **Học phần HSK**, **Học phần N5–N4**, **Tra cứu**, **Thư viện**, **Ôn tập SRS**.
  - Kiểm chứng xong 3 case hồi quy, đa bài (`只`, `还`, `降ります`), và xóa thẻ SRS thử nghiệm (`0` thẻ tồn dư).

---

## 6. Giới hạn, tài liệu thiếu & điểm tiếp tục

- Chưa đăng nhập lại trực tuyến Coursera / Hanzii VIP / Mazii để đối chiếu từng khung hình trực tiếp trên máy chủ nguồn; trạng thái xác minh hiện tại dựa trên **100% dữ liệu JSON và video/slide cục bộ**.
- `public/data/hanzii-premium/grammar.json` (`1.530` mục) hiện chưa được hiển thị trong giao diện `src/`; cần quyết định giữ lại hay tích hợp vào **Thư viện**.
- **61 mục minor** trong sổ cái (`status: flagged_reviewed`) là các lưu ý nhỏ không làm sai kiến thức cốt lõi (để lại cho lượt tinh chỉnh tiếp theo nếu muốn rà lại cùng video gốc).

---

## 7. Đợt kiểm định bổ sung bằng chứng (Lượt xuất hiện HSK & Ngữ pháp Hanzii)

### 7.1 Giải trình chênh lệch `1.155` lượt xuất hiện từ vựng HSK & đối soát `1.530` mục ngữ pháp Hanzii
- **HSK baseline (trước đợt bổ sung):** `6.839` lượt xuất hiện trong `curriculum.json` − `5.684` mục từ duy nhất trong `hankan.json` = **`1.155`** lượt chênh lệch (tương ứng `989` từ xuất hiện từ 2 bài trở lên). Trước đợt này, **0/6.839 lượt** có dòng bằng chứng riêng cấp lần xuất hiện (`hadIndividualEvidenceBefore: false` trên toàn bộ `6.845` dòng mới).
- **Khôi phục 6 lượt bị rơi từ bản gốc Coursera** (nguyên nhân gốc: `META_STOP` trong [scripts/extract-coursera.ts](file:///d:/Coding/hankan/scripts/extract-coursera.ts) lọc nhầm từ trong phụ lục chính thức `m14` và bỏ qua `*呀` trong bảng 生词 HSK 1 M5L4):
  - HSK 5 `m14` (`vfHUz`, tiêu đề gốc `1300 个`): `1.297` + 3 (`包括`, `词汇`, `以及`) = **`1.300` khớp tuyệt đối** (`系领带` đã được tách sẵn thành `系` + `领带` tại `p16`; sửa typo `领带`: `"cà- vạt, ca-vát"` → `"cà vạt"`).
  - HSK 6 `m14` (`hsXZU`, tiêu đề gốc `2500 个`): `2.498` + 2 (`视频`, `喂（动词）`) = **`2.500` khớp tuyệt đối**.
  - HSK 1 M5L4 (`s4idR` / `hsk1-hsk-1-m05-l25`): khôi phục `*呀` (`1` lượt).
  - **Sau khi khôi phục:** **`6.845` lượt** (`5.687` từ duy nhất: thêm `包括`, `词汇`, `视频`; `991` từ đa bài; chênh lệch **`1.158`**). Cả 6 lượt đều nối vào **cuối chunk hiện có** (`p44`, `p84`, `m05-l25`) nên **0 ID bài học bị dịch chuyển**.
- **Hanzii Grammar (`public/data/hanzii-premium/grammar.json`):**
  - `data/raw/hanzii-grammar-vip.json` (phản hồi API `api2.hanzii.net` giải mã AES-256-CBC nguyên gốc): **`1.531`** bản ghi → **`1.530`** `_id` duy nhất + **`1`** bản ghi trùng `_id` (`3e44c17ca0544def9378e4e78bca3824`, `"签字"`, xuất hiện ở cả `vip[289]` `queryLevel: "HSK 5"` và `vip[1425]` `queryLevel: "Li hợp"`). Đã sửa quy tắc dedup trong [scripts/build-dataset.ts](file:///d:/Coding/hankan/scripts/build-dataset.ts) ưu tiên `level` khớp `queryLevel` → giữ `l: "Li hợp"`.
  - Hai `_id` khác nhau nhưng **trùng hoàn toàn `contents`** trong API gốc: `463d572618114d44a8e9aa1ed58d8dfd` (`HSK 3`, `Cấu trúc với "倍(bèi)"`) và `7a2821a2de5045aabe43cf569bc1d53a` (`HSK 4`, `Lượng từ 倍`).
  - `data/raw/hanzii-grammar-free.json`: **`204`** mục (`HSK 1: 95`, `HSK 2: 109`, `0` trùng `_id` với VIP) — **loại có chủ đích** khỏi `hanzii-premium/grammar.json`, đã kiểm tra tự động và ghi đủ `204` dòng (`excluded_from_premium_build`). Lưu ý bộ free gốc có tới `188/204` mục đặt tiếng Việt trong dấu `/.../` (sẽ cần làm sạch riêng nếu sau này muốn hiển thị).
  - **Không đưa 1.530 mục Hanzii lên giao diện `src/`** theo đúng yêu cầu giữ quyết định hiển thị riêng cho người dùng.

### 7.2 Bảng tổng kết 1 — Lượt xuất hiện từ vựng HSK 1–6 (chi tiết 399 bài xem [hsk-lessons-summary.md](file:///d:/Coding/hankan/audit/hsk-lessons-summary.md))

| Cấp độ | Tổng số lượt | Bằng chứng riêng trước đợt này | Vừa bổ sung | `verified_local_raw` | `extracted_intermediate_only` | `blocked_unverified` | Đã sửa (`fixed`) | Khôi phục (`added_from_raw`) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **HSK 1** | 301 | 0 | 301 | 301 | 0 | 0 | 44 | 1 |
| **HSK 2** | 252 | 0 | 252 | 252 | 0 | 0 | 72 | 0 |
| **HSK 3** | 550 | 0 | 550 | 548 | 2 | 0 | 99 | 0 |
| **HSK 4** | 608 | 0 | 608 | 607 | 1 | 0 | 58 | 0 |
| **HSK 5** | 1.924 | 0 | 1.924 | 1.924 | 0 | 0 | 203 | 3 |
| **HSK 6** | 3.210 | 0 | 3.210 | 3.201 | 9 | 0 | 265 | 2 |
| **Tổng** | **6.845** | **0** | **6.845** | **6.833 (99,82%)** | **12 (0,18%)** | **0** | **741** | **6** |

- **Phân bổ quy tắc tạo lượt (`generationRule`):** `coursera_m14_appendix_chunk30: 3.795`, `coursera_lecture_zh_transcript: 2.073`, `coursera_reading_table: 936`, `coursera_video_slide_visual: 23` (kiểm tra bằng mắt trên ảnh `.jpg` slide cục bộ, gồm `Cl0BJ:过渡` có lỗi đồng âm `过度` ngay trên slide PKU gốc), `coursera_restored_raw_drop: 6`, `slide_knowledge_intermediate_unconfirmed: 12`.
- **Nguồn gốc nghĩa tiếng Việt (`viGlossOrigin`):** `hanzii_dict: 3.267`, `coursera_slide: 3.069`, `hankan_curated_override: 509`.
- **Tỷ lệ xác minh online trực tiếp:** `0%` (`verified_online_source: 0`); `99,82%` xác minh trên **bản gốc lưu cục bộ** (`data/raw/coursera/{slug}.json` hoặc `.jpg` slide). Không có dòng nào tự lấy `public/data/*.json` làm bằng chứng (được khóa tự động bởi `scripts/verify-audit-ledgers.ts`).

**Danh sách đủ 12 lượt còn ở mức `extracted_intermediate_only` (cần mở lại video/transcript trực tuyến Coursera để đối chiếu):**
1. `hsk3-hsk-3-part2-m02-l07#09:zh:节日` (`QJpKX`) — slide chỉ ghi `C 节` / `教师（ ）`.
2. `hsk3-hsk-3-part2-m03-l10#03:zh:爬山` (`8zJoQ`) — slide ghi `我去年秋天爬过这个山`.
3. `hsk4-hsk-4-m08-l04#07:zh:仍然` (`x2AML`) — 4 sheet slide cục bộ chỉ hiển thị `还是`.
4–11. 8 lượt HSK 6 M11 thiếu ảnh `.jpg` cục bộ: `GscuW:顿悟`, `QJ0qO:用武之地`, `QJ0qO:平齐`, `Pg4DL:超纲`, `bgDim:细腻`, `bgDim:液态`, `fmV0w:众生相`, `fmV0w:利与弊`.
12. `hsk6-chinese-for-hsk-6-m12-l02#05:zh:出入` (`ESfkA`) — `ESfkA` không chứa `出入`; từ này thực tế nằm ở bài M12 khác (`ZANb7`).

### 7.3 Bảng tổng kết 2 — Ngữ pháp Hanzii (`1.735` bản ghi raw → `1.530` built)

| Nhóm / Cấp | Tổng dòng | `vip_built` | `vip_duplicate` | `free_excluded` | `verified_local_raw` | `ok` | `fixed` | `duplicate_content_in_source` | `needs_review` | Hiển thị UI |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **HSK 3** (`B1`) | 112 | 112 | 0 | 0 | 112 | 57 | 54 | 1 (`倍`) | 0 | Chưa hiển thị |
| **HSK 4** (`B2`) | 177 | 177 | 0 | 0 | 177 | 85 | 91 | 1 (`倍`) | 0 | Chưa hiển thị |
| **HSK 5** (`C1`) | 298 | 298 | 0 | 0 | 298 | 126 | 172 | 0 | 0 | Chưa hiển thị |
| **HSK 6** (`C2`) | 251 | 251 | 0 | 0 | 251 | 125 | 126 | 0 | 0 | Chưa hiển thị |
| **HSK 7–9** (`高等`) | 255 | 255 | 0 | 0 | 255 | 114 | 140 | 0 | 1 (`敬而远之`) | Chưa hiển thị |
| **Dịch** | 143 | 143 | 0 | 0 | 143 | 95 | 47 | 0 | 1 (`洋货涌入`) | Chưa hiển thị |
| **Li hợp** | 295 | 294 | 1 (`签字`) | 0 | 295 | 54 | 240 | 0 | 0 | Chưa hiển thị |
| **HSK 1 (free)** | 95 | 0 | 0 | 95 | 95 | 0 | 0 | 0 | 0 | Loại khỏi VIP |
| **HSK 2 (free)** | 109 | 0 | 0 | 109 | 109 | 0 | 0 | 0 | 0 | Loại khỏi VIP |
| **Tổng** | **1.735** | **1.530** | **1** | **204** | **1.735 (100% raw cục bộ)** | **656** | **870** | **2** | **2** | **0 trong `src/`** |

- **Tổng số bản vá xác minh nguyên văn từ phản hồi gốc (`scripts/hanzii-grammar-overrides.ts`):** `78` bản vá metadata + `1.559` bản vá dòng `contents` = **`1.637` bản vá** (`0` xung đột, `0` câu hướng dẫn biên tập lọt vào dữ liệu); `8` ghi chú xem xét thêm lưu riêng tại `HANZII_REVIEW_NOTES` (đặc biệt `敬而远之` dòng 4 bị thừa thiếu chữ Hán và `洋货涌入` câu ví dụ gốc bị hỏng).
- **Chênh lệch kiểm kê sau rebuild:** `hankan.json` đạt `hskCount: 5.687` (+3), `mappingCount: 1.174` (`cognate: 155`, `false_friend: 25`, `semantic: 994`, tăng +2 từ `1.172` sau khi `一度↔一度` tự chuyển sang `false_friend`, bổ sung các cặp đúng như `分↔～分`, `画↔絵`, `着急↔心配します`, `稍微↔ちょっと`, `大概↔だいたい`, `根本↔全然`, `开发↔開発します`, `痛快↔気持ちがいい`, `务必↔必ず`, và chặn 4 cặp giả mới phát sinh: `以致↔連れて来ます`, `视频↔映画`, `经过↔渡ります`, `大方↔自然`).

### 7.4 Các lỗi nghiêm trọng nhất vừa phát hiện & sửa trong đợt bổ sung
- **Đa âm / đa nghĩa & từ điển HSK (`scripts/hsk-occurrence-overrides.ts`):**
  - Xóa sạch **26 từ dính dấu chấm giữa `·`** trong pinyin (vd `不见得: bújiàn·dé` → `bújiànde`, `佩服: pèi·fú` → `pèifu`, `挑剔: tiāotì` → `tiāoti`).
  - Sửa nghĩa sai/false-friend dễ nhớ nhầm: `灵感` (*"linh cảm"* → *"cảm hứng"*), `灾难` (*"tai nạn"* → *"tai họa, thảm họa"*), `岩石` (*"nham thạch"* → *"đá, đá tảng"*), `灵敏` (*"nhạy cảm"* → *"nhạy bén"*), `当面` (*"phía trước"* → *"trước mặt, mặt đối mặt"*), `皆` (bỏ *"cũng"*), `遗传` (*"di chuyền"* → *"di truyền"*), `压抑` (*"kiềm nén"* → *"kìm nén"*), `一度` (chuyển `一度↔一度` sang `false_friend`), `固然` (gỡ `固然↔もちろん`), `给` (đảo nhầm nhãn POS động từ/giới từ), `喂` (bổ sung nghĩa động từ HSK 6 *"cho ăn, đút ăn"* + ghi chú `喂↔もしもし`), `分` (*xu* ở HSK 3), `会` (*biết* vs *sẽ* ở HSK 1), `和` (thanh nhẹ `huo` trong `暖和` ở HSK 4).
  - Thêm `98` `lessonSenseOverrides` và `193` `HSK_MULTI_OCC_WORD_FIXES` (đều bảo toàn ID `zh:<w>` và bài học cũ).
- **Ngữ pháp Hanzii VIP (`scripts/hanzii-grammar-overrides.ts`, xây dựng tái lập trong `build-dataset.ts`):**
  - Câu tiếng Trung sai/mất từ khóa làm đổi nghĩa hoàn toàn: `贷款` (thiếu `没` biến *"chưa từng vay"* thành *"đã vay"*; `写字数` → `写字楼`), `连同` (mất hẳn chữ `连同`), `大受` (`古典了团` → `古典乐团` + tiếng Việt nằm trong `/pinyin/`), `鞠躬` (`下脆` → `下跪`), `不…也…` (dùng sai `不有`), `非…即…` (dán nhầm công thức `似A非B`), `加以` (dịch nhầm nghĩa `加之`), `自从` vs `从` (đảo ngược quy tắc), `签字` (sửa nhãn `HSK 5` → `Li hợp` + bỏ tiền tố `c1.`), `从…起` (tiếng Việt nằm trong `/pinyin/`), `他跟我结婚` (dịch ngược chủ–tân).

### 7.5 Lệnh kiểm thử & tệp mã mới/sửa
- **Tệp mới:** [scripts/hsk-occurrence-overrides.ts](file:///d:/Coding/hankan/scripts/hsk-occurrence-overrides.ts), [scripts/hanzii-grammar-overrides.ts](file:///d:/Coding/hankan/scripts/hanzii-grammar-overrides.ts), [scripts/slide-visual-evidence.json](file:///d:/Coding/hankan/scripts/slide-visual-evidence.json), [scripts/generate-audit-ledgers.ts](file:///d:/Coding/hankan/scripts/generate-audit-ledgers.ts), [scripts/verify-audit-ledgers.ts](file:///d:/Coding/hankan/scripts/verify-audit-ledgers.ts).
- **Tệp sửa:** [scripts/extract-coursera.ts](file:///d:/Coding/hankan/scripts/extract-coursera.ts), [scripts/audit-overrides.ts](file:///d:/Coding/hankan/scripts/audit-overrides.ts), [scripts/build-dataset.ts](file:///d:/Coding/hankan/scripts/build-dataset.ts), [scripts/verify-mapping-accuracy.ts](file:///d:/Coding/hankan/scripts/verify-mapping-accuracy.ts), [package.json](file:///d:/Coding/hankan/package.json).
- **Chuỗi kiểm tra tự động (đều PASS, exit 0):** `pnpm.cmd data:build`, `pnpm.cmd data:verify`, `pnpm.cmd audit:build`, `pnpm.cmd audit:verify`, `pnpm.cmd typecheck`, `pnpm.cmd check`, `pnpm.cmd build`.
- **Kiểm tra dữ liệu vs giao diện:**
  - `hanzii-premium/grammar.json` (`1.530` mục) **chỉ kiểm tra qua dữ liệu & phản hồi gốc cục bộ** (chưa mount trên UI `src/`).
  - **Live UI (`http://localhost:3000`, `1280×800`, hard reload, `0` lỗi console, `0/50` lỗi network):**
    - **PASS** HSK 1 M3L1 (`点`: `giờ`, `分`: `phút`), HSK 1 M2L4 vs M6L2 (`会`: `biết` vs `sẽ`), HSK 1 M5L4 (`呀` đã khôi phục, `喂`: `alo`).
    - **PASS** HSK 5 `m14` `p44` (`包括`, `词汇`, `以及`), HSK 6 `m14` `p84` (`视频`, `喂`: `cho ăn, đút ăn`).
    - **PASS** **Tra cứu** (`喂` + ghi chú `喂↔もしもし`, `灵感`: `cảm hứng`, `包括`, 3 hồi quy bắt buộc `点`, `年↔年` vs `丈夫↔丈夫`, `了↔もう` — lưu ý UI chỉ hiển thị badge và ghi chú, không render số điểm `0.80` ra DOM).
    - **PASS** **Ôn tập SRS** (thêm thẻ thử `喂↔もしもし`, lật đáp án đầy đủ, xóa sạch trở về `0` thẻ).
