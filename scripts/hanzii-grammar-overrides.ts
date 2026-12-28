// Verified build-time patches for public/data/hanzii-premium/grammar.json
// Raw source data/raw/hanzii-grammar-vip.json is NEVER mutated.
// Every patch stores the exact verbatim raw `before` substring and is asserted at build time.

export interface HanziiLinePatch {
  id: string;
  lineIndex: number;
  before: string;
  fix: string;
  severity: 'critical' | 'major' | 'minor';
  category: string;
  issue: string;
}

export interface HanziiMetaPatch {
  id: string;
  field: 't' | 'use' | 'kw' | 'l';
  before: string;
  fix: string;
  severity: 'critical' | 'major' | 'minor';
  category: string;
  issue: string;
}

export interface HanziiReviewNote {
  id: string;
  lineIndex?: number;
  field?: string;
  severity: 'critical' | 'major' | 'minor';
  category: string;
  note: string;
}

export const HANZII_REVIEW_NOTES: HanziiReviewNote[] = [
  {
    "id": "5095931f504a49e696f0a06968a99e4d",
    "lineIndex": 3,
    "severity": "major",
    "category": "example_mismatch",
    "note": "Câu ví dụ dùng dạng phủ định '不够勇敢', không minh họa cấu trúc '够 + Tính từ + 的' trong câu khẳng định như đã nêu ở phần giải thích. | Đề xuất xem xét: (Thay bằng câu ví dụ dùng cấu trúc khẳng định '够 + Tính từ + 的', ví dụ: 这道题够难的。 /Zhè dào tí gòu nán de./ Bài này khó thật đấy.)"
  },
  {
    "id": "2c265bd8861142949991727c8d607203",
    "lineIndex": 8,
    "severity": "major",
    "category": "example_mismatch",
    "note": "Mục 3 dạy động từ '顶' nghĩa 'sự cản trở' nhưng ví dụ '顶大的错误' lại dùng phó từ '顶' mang nghĩa 'nhất/cực kỳ'. | Đề xuất xem xét: (Thay bằng ví dụ dùng động từ '顶' nghĩa cản trở/chống đỡ, ví dụ: 他用力顶住了门。 /Tā yònglì dǐngzhù le mén./ Anh ấy dùng sức chống/giữ chặt cánh cửa.)"
  },
  {
    "id": "2165081b4dfe40749555e5e097e06b6c",
    "lineIndex": 4,
    "severity": "major",
    "category": "example_mismatch",
    "note": "Ví dụ dùng động từ '临近' (đến gần), không minh họa cấu trúc giới từ '临……(时/前)'. | Đề xuất xem xét: (Thay bằng ví dụ dùng giới từ '临……(时/前)', ví dụ: 临考前他很紧张。 /Lín kǎo qián tā hěn jǐnzhāng./ Trước khi thi anh ấy rất căng thẳng.)"
  },
  {
    "id": "13413046c63c444991399597f5bff000",
    "lineIndex": 4,
    "severity": "major",
    "category": "example_mismatch",
    "note": "Ví dụ dùng từ '稍微' thay vì từ mục tiêu '稍'. | Đề xuất xem xét: (Thay bằng ví dụ dùng phó từ đơn âm '稍', ví dụ: 今天天气稍冷。 /Jīntiān tiānqì shāo lěng./ Hôm nay trời hơi lạnh.)"
  },
  {
    "id": "66c513ee480043cfbe89a4bdd64f0389",
    "lineIndex": 4,
    "severity": "major",
    "category": "formatting",
    "note": "Dòng bị thừa, lặp lại phiên âm và bản dịch của ví dụ ở dòng 3 nhưng thiếu hẳn câu chữ Hán. | Đề xuất xem xét: (Xóa dòng trùng lặp này vì đã có ví dụ đầy đủ ở dòng trên)"
  },
  {
    "id": "9d5abe0e55dd40fc89eaafcf1a8b93c3",
    "lineIndex": 3,
    "severity": "major",
    "category": "typo_zh",
    "note": "Corrupted/garbled Chinese clause `大量商行开放海盗的名声` (nonsensical wording) and wrong pinyin segmentation `jiālèbǐhǎi dào` (splits `海盗`). | Đề xuất xem xét: Replace with a natural, grammatical Chinese sentence illustrating `洋货进入…` (e.g., `- 随着贸易开放，大量洋货进入中国市场。 /Suízhe màoyì kāifàng, dàliàng yánghuò jìnrù zhōngguó shìchǎng./ Cùng với việc mở cửa thương mại, lượng lớn hàng ngoại đã tràn vào thị trường Trung Quốc.`)."
  },
  {
    "id": "a951f520769749709f610e61cf01a049",
    "lineIndex": 4,
    "severity": "minor",
    "category": "example_mismatch",
    "note": "Example is placed under `(1) Làm vị ngữ:`, but `献身` is functioning as an attributive modifier inside `为国家献身的忠诚誓言`. | Đề xuất xem xét: Move this example under `(2) Làm định ngữ:` (where `献身` modifies `忠诚誓言`)."
  },
  {
    "id": "1110b5091adf45db942c9be352d5bf9d",
    "lineIndex": 4,
    "severity": "major",
    "category": "example_mismatch",
    "note": "Ví dụ L4 (说着笑着) và L5 (哭着闹着) dùng mẫu A着B着 thay vì mẫu lặp A着A着."
  }
];

export const HANZII_META_PATCHES: HanziiMetaPatch[] = [
  {
    "id": "c7511b714eab4a3285a761076b338f46",
    "field": "use",
    "before": "bảy tỏ thái độ",
    "fix": "bày tỏ thái độ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt trong trường use: \"bảy tỏ\" thay vì \"bày tỏ\"."
  },
  {
    "id": "8cd2c74c3249458d884404f9f43f3397",
    "field": "kw",
    "before": "的, 得, 地",
    "fix": "补语, 宾语",
    "severity": "minor",
    "category": "formatting",
    "issue": "Trường kw ghi sai thành \"的, 得, 地\" dù bài này nói về phân biệt Bổ ngữ và Tân ngữ (không hề nhắc tới 的, 得, 地)."
  },
  {
    "id": "8e3a8bf0819548088532dcd621b810c9",
    "field": "use",
    "before": "Mô trạng trạng thái",
    "fix": "Mô tả trạng thái",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi gõ nhầm tiếng Việt trong trường use: \"Mô trạng\" thay vì \"Mô tả\"."
  },
  {
    "id": "a80b12f82eee4402913f8011f67030e5",
    "field": "use",
    "before": "các sự vậy được buộc",
    "fix": "các sự vật được buộc",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt trong trường use: \"sự vậy\" thay vì \"sự vật\"."
  },
  {
    "id": "b4a364239f464aa79e0ae9bb7116a9a9",
    "field": "use",
    "before": "Thể \bhiện thời gian gần đúng",
    "fix": "Thể hiện thời gian gần đúng",
    "severity": "minor",
    "category": "formatting",
    "issue": "Ký tự điều khiển backspace ẩn (`\\u0008` / `\\b`) nằm giữa `Thể` và `hiện` trong trường `use`."
  },
  {
    "id": "4b1b7e9427254a51ac4a08dcc520d44b",
    "field": "use",
    "before": "Cách loại trạng ngữ",
    "fix": "Các loại trạng ngữ",
    "severity": "minor",
    "category": "formatting",
    "issue": "Lỗi chính tả tiếng Việt trong trường `use`: `Cách loại` phải là `Các loại`."
  },
  {
    "id": "62fa9a16ecfd4ab289c9b1e235e36f48",
    "field": "t",
    "before": "Liên kết phân câu hoặc câu",
    "fix": "Liên từ \"可见\" (liên kết phân câu hoặc câu)",
    "severity": "minor",
    "category": "missing_field",
    "issue": "Title omits the target grammar word \"可见\", making it generic and hard to identify."
  },
  {
    "id": "8203ade829a0409a8e881847aa1d3e11",
    "field": "kw",
    "before": "叫, 让, 派, 请",
    "fix": "有, 没有",
    "severity": "major",
    "category": "missing_field",
    "issue": "Keywords '叫, 让, 派, 请' are wrong (copied from a different pivotal-sentence entry); this entry is about 有."
  },
  {
    "id": "2f22896403f04abfaab03c7f4b7f2bf8",
    "field": "t",
    "before": "Danh lượng từ \"棵\"",
    "fix": "Danh lượng từ \"颗\"",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong Chinese character in title/keyword: confuses 棵 (trees/plants) with 颗 (small round/grain-shaped items). All examples correctly use 颗."
  },
  {
    "id": "5fa2de0c049643f1a2a48b06c41bcc88",
    "field": "use",
    "before": "Đùng dể đưa ra giả thiết, giả định",
    "fix": "Dùng để đưa ra giả thiết, giả định",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo in 'use' field: 'Đùng dể' should be 'Dùng để'."
  },
  {
    "id": "9ff3f8dffc2f446684d8fc2ae87b7927",
    "field": "use",
    "before": "Cường điệu tại sao lại không làm gì\n用“怎么都/也+不/没”表示强调",
    "fix": "Nhấn mạnh dù thế nào cũng không làm gì",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "'怎么都/也 + 不/没' does not mean 'tại sao lại không' (why not); it emphasizes 'no matter how / in any way, cannot / did not'. Also contains stray untranslated Chinese line."
  },
  {
    "id": "179d631fff274b7eb5bebbd4797c420a",
    "field": "t",
    "before": "Động từ \"勤奋\"",
    "fix": "Tính từ \"勤奋\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "'勤奋' is an adjective (tính từ), not a verb (động từ)."
  },
  {
    "id": "1c496f43beb84581b178bcda39e3a7c4",
    "field": "t",
    "before": "Động từ \"好 (hǎo)\"",
    "fix": "Phó từ \"好 (hǎo)\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "'好' meaning '便于' (so that / easily) between two verbs is an adverb (phó từ), not a verb (động từ)."
  },
  {
    "id": "468fd07fc18841b58057793f5074d05f",
    "field": "use",
    "before": "giữua",
    "fix": "giữa",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt trong trường 'use': 'giữua' thay vì 'giữa'."
  },
  {
    "id": "5df9adc7e4da44ada16fc2d8c1dcbfeb",
    "field": "use",
    "before": "khoảng thời từ",
    "fix": "khoảng thời gian từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Thiếu chữ 'gian' trong trường 'use' ('khoảng thời từ')."
  },
  {
    "id": "8880daf8448c49428c4e382d268e3cc1",
    "field": "t",
    "before": "Cụm từ bốn chữ \"A来A去，还是\"",
    "fix": "Cấu trúc \"A来A去，还是\"",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "'A来A去，还是' là mẫu câu/cấu trúc chứ không phải cụm từ bốn chữ."
  },
  {
    "id": "2a04e0d67159450882ddf771e6abff91",
    "field": "t",
    "before": "Tính từ \"特地\"",
    "fix": "Phó từ \"特地\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Sai từ loại: '特地' là phó từ, không phải tính từ."
  },
  {
    "id": "314f8b5582cf46ee9e02507733eebb5d",
    "field": "t",
    "before": "Cách biểu đạt \"A把B出来\"",
    "fix": "Cách biểu đạt \"A把B + Động từ + 出来\"",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Cấu trúc câu chữ 把 sai nghiêm trọng: thiếu động từ trước bổ ngữ xu hướng '出来' ('A把B出来' là câu sai ngữ pháp tiếng Trung)."
  },
  {
    "id": "1c446d9b0a9f424c9ba45b3d903d76f6",
    "field": "t",
    "before": "Liên kết phân câu hoặc câu với \"完了\"",
    "fix": "Động từ / bổ ngữ kết quả \"完了\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Tiêu đề dạy cách dùng liên kết câu ('xong rồi, sau đó'), nhưng toàn bộ nội dung và ví dụ chỉ minh họa động từ/bổ ngữ kết quả 'kết thúc/hết/xong'."
  },
  {
    "id": "222837f825b84e06847fe96be03fa698",
    "field": "use",
    "before": "sắp xảy r",
    "fix": "sắp xảy ra",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Trường 'use' bị cắt mất chữ 'a' ở cuối ('sắp xảy r')."
  },
  {
    "id": "5a95a125b8de4104b2d456f334fd7178",
    "field": "t",
    "before": "Số từ \"阵\"",
    "fix": "Lượng từ \"阵\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Title mislabels measure word 阵 as \"Số từ\" (numeral); the entry's own description calls it \"lượng từ\"."
  },
  {
    "id": "23c8283b8af64212aac187d771f991ec",
    "field": "t",
    "before": "Động từ \"诚恳\"",
    "fix": "Tính từ \"诚恳\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "诚恳 is an adjective (tính từ), not a verb (động từ)."
  },
  {
    "id": "afd7b3a313ae4fa2814c63e7b414213c",
    "field": "use",
    "before": "Biểu thị nguyên nhân dẫn đến một hành động, sự vật hay sự việc nào đó",
    "fix": "Biểu thị mục đích của một hành động, sự vật hay sự việc nào đó",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Mislabels purpose pattern 为的是 as expressing cause (nguyên nhân) instead of purpose (mục đích)."
  },
  {
    "id": "b25b6dd235ad4c6284c3272bea4a1299",
    "field": "use",
    "before": "sự vậy sự việc",
    "fix": "sự vật sự việc",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo in use field: sự vậy -> sự vật."
  },
  {
    "id": "882efd6b6858475387ee314fcbf02945",
    "field": "t",
    "before": "Số từ \"套\"",
    "fix": "Lượng từ \"套\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Title mislabels measure word 套 as \"Số từ\" (numeral); the entry's own description calls it \"lượng từ\"."
  },
  {
    "id": "8d839871759647bc831323ef9e2cc44b",
    "field": "t",
    "before": "Danh từ \"整个\"",
    "fix": "Tính từ \"整个\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "整个 is a non-predicative adjective (tính từ / 区别词), not a noun (danh từ)."
  },
  {
    "id": "95a9fa66e24b439ba9657e61cce40f92",
    "field": "use",
    "before": "Dẫn ra mục đích, nguyên nhân",
    "fix": "Biểu thị động tác hoặc tình huống sắp xảy ra",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong use description (copy-paste error): adverb 将 means \"soon/will\", not purpose or reason."
  },
  {
    "id": "97405fc5a4c645829f07f98c8baa34f4",
    "field": "t",
    "before": "Danh từ: \"悠久\"",
    "fix": "Tính từ: \"悠久\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "悠久 is an adjective (tính từ), not a noun (danh từ)."
  },
  {
    "id": "7e354154a1554a8cb9add1161a6d3d44",
    "field": "t",
    "before": "Khác",
    "fix": "Động từ, danh từ \"背\"",
    "severity": "major",
    "category": "missing_field",
    "issue": "Title is just \"Khác\" and omits the target word 背."
  },
  {
    "id": "b95e877961d2485c941efdddd7f1f4f4",
    "field": "use",
    "before": "Câu chữ 被1",
    "fix": "Câu chữ 被 (2)",
    "severity": "minor",
    "category": "level_label",
    "issue": "Use field says \"Câu chữ 被1\" while title is \"Câu bị động (2)\"."
  },
  {
    "id": "61852757566e4e238257b0a0be31ebdb",
    "field": "t",
    "before": "Trạng từ \"而已\"",
    "fix": "Trợ từ ngữ khí \"而已\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "\"而已\" is a sentence-final modal particle (trợ từ ngữ khí), not an adverb (trạng từ). Compare entry id 1045 (HSK 6) which labels it \"Trợ từ '而已'\"."
  },
  {
    "id": "039eefa84d584f1a913bcb3548657235",
    "field": "use",
    "before": "Biểu thị sự so sánh",
    "fix": "Biểu thị sự trách mắng, tức giận hoặc mỉa mai",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Completely wrong usage description: \"好你个……\" expresses anger, scolding, or sarcastic exclamation (\"đồ ... này!\"), not comparison (\"so sánh\")."
  },
  {
    "id": "3b2f0125829541e2993116493c42258a",
    "field": "use",
    "before": "Biểu thị mức độ sâu hơn, tăng thêm",
    "fix": "Biểu thị việc tiến hành, thực hiện một hành động nào đó đối với sự vật (thường dùng trong văn viết)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Top-level use description misdefines 加以 as increasing degree; 加以 introduces a formal disyllabic verb applied to an object (e.g. 加以对比, 加以评论)."
  },
  {
    "id": "238c685077ce4109aceaaa19c00ce4d4",
    "field": "t",
    "before": "Phó từ chỉ thời gian",
    "fix": "Phó từ chỉ thời gian \"早晚\"",
    "severity": "minor",
    "category": "missing_field",
    "issue": "Title omits the target grammar word \"早晚\"."
  },
  {
    "id": "37a0527657404157b26fcee0eb8f96e0",
    "field": "use",
    "before": "Lặp đi lặp lại hành động A theo nhiều cách",
    "fix": "Biểu thị nghĩa \"tất cả, xung quanh\" (thường dùng với sắc thái không tốt)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Top-level use description does not match the structure/explanation of 左A右B (which means \"all / surrounding\", not repeating action A)."
  },
  {
    "id": "321b911d7d8c48acae5d20053d161990",
    "field": "use",
    "before": "Biểu thị gỉa thiết nhượng bộ",
    "fix": "Biểu thị giả thiết nhượng bộ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese tone mark typo: \"gỉa\" -> \"giả\"."
  },
  {
    "id": "328a599e10e44f9894f067ebe18e88d9",
    "field": "use",
    "before": "Mô tả thời điểm trong quá khứ",
    "fix": "Biểu thị làm gì hoặc rút ra điều gì từ trong đó",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong usage summary: 从中 means \"from within / from it\", not a past time expression."
  },
  {
    "id": "7484a8dfe8e74b6d892776a04ff50254",
    "field": "use",
    "before": "Biểu thị không công bằng, phiến diện, thiên vị hoặc lệch lạc chủ đề, trọng tâm, hoặc cố tình làm ngược lại yêu cầu, ý muốn của người khác",
    "fix": "Biểu thị cố tình làm ngược lại yêu cầu, ý muốn của người khác hoặc sự việc diễn ra trái với dự liệu",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Usage conflates the adjective/morpheme \"偏\" (biased/deviating, as in 偏见/偏离) with the modal adverb \"偏\" (Phó từ ngữ khí \"偏\")."
  },
  {
    "id": "f546672a54ac47aaa511084e51e48774",
    "field": "use",
    "before": "Biểu thị khuyên ai đó làm gì",
    "fix": "Dùng trong văn viết, tương đương \"之于\" (đưa vào, đối với, tại), biểu thị hướng hoặc đối tượng của động tác",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "\"V + 诸\" means \"V + 之于\" (into/to/in), not \"advising someone to do something\" (khuyên ai đó làm gì)."
  },
  {
    "id": "b28e4b4931eb4692bc6fce4d0fa7993c",
    "field": "use",
    "before": "Biểu thị nghi vấn tại sao lại như vậy?",
    "fix": "Biểu thị mức độ cao, tương đương \"这么 + Hình dung từ\" (như vậy, thế này)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "\"如此之 + Hình dung từ\" does not express a question/doubt; it expresses high degree (\"so/such\"), as c[0] states."
  },
  {
    "id": "9b478575cb8240618eacef56bb35e7af",
    "field": "use",
    "before": "Biểu thị sự công nhận về một vấn đề nào đó",
    "fix": "Biểu thị làm việc gì đó một cách gượng ép, kiên quyết hoặc bằng mọi cách (nhất quyết, cố sức, cứ thế)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "\"硬是\" does not mean \"acknowledging/recognizing an issue\"; it expresses stubborn persistence, forcing through difficulty, or unexpectedly/insistently doing something."
  },
  {
    "id": "bd16f57d51584a3cb9f1651ddc44aa1b",
    "field": "t",
    "before": "Cụm từ \"桶娄子\"",
    "fix": "Cụm từ \"捅娄子\"",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character in title: \"桶\" (bucket) instead of \"捅\" (poke/cause trouble), contradicting all examples."
  },
  {
    "id": "bd16f57d51584a3cb9f1651ddc44aa1b",
    "field": "kw",
    "before": "桶娄子",
    "fix": "捅娄子",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character in keyword: \"桶\" instead of \"捅\"."
  },
  {
    "id": "eb6a53fd90f34172aaf381609e1f970d",
    "field": "use",
    "before": "Dùng để chỉ từ kết quả tốt dẫn đến kết quả xấu",
    "fix": "Dùng để chỉ nguyên nhân dẫn đến một kết quả (tốt hoặc xấu)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Trường use mô tả sai hoàn toàn và mâu thuẫn trực tiếp với c[0] (\"Có thể dùng để chỉ kết quả tốt lẫn kết quả xấu\")."
  },
  {
    "id": "0695cf801dd646bcb290ff19a0405939",
    "field": "use",
    "before": "Chỉ hành vi sai trái, người bình thường không làm như vậy",
    "fix": "Chỉ tình huống hai bên đều không hài lòng, đứng giữa chịu trách móc từ cả hai phía",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Giải thích sai hoàn toàn nghĩa thành ngữ \"里外不是人\" (nghĩa đúng là làm gì cũng mất lòng cả hai phía, chứ không phải \"hành vi sai trái/phi nhân tính\")."
  },
  {
    "id": "6943a45fd04c4528a4cfd645088627e8",
    "field": "use",
    "before": "Biểu thị rằng trước tiên hãy thừa nhận một sự thật nào đó",
    "fix": "Biểu thị ý nghĩa chẳng qua, chỉ là",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Trường use dán nhầm mô tả của cấu trúc khác (như \"固然\") vào \"无非\", mâu thuẫn hoàn toàn với c[0]."
  },
  {
    "id": "85550002208f4da6b0b53756339988bb",
    "field": "use",
    "before": "Biểu thị không biết làm sao đấy",
    "fix": "Biểu thị không coi, không cho điều gì là như vậy",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Giải thích trong trường use quá mơ hồ và sai sắc thái: \"不以为\" có nghĩa là \"không cho là/không coi là\", không phải \"không biết làm sao đấy\"."
  },
  {
    "id": "40e13e3f404445e98eaf82d197f5a227",
    "field": "t",
    "before": "Phó từ mức độ \"不妨\"",
    "fix": "Phó từ ngữ khí \"不妨\"",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "Phân loại từ loại sai: 不妨 là phó từ ngữ khí biểu thị khuyên nhủ/đề nghị, không phải phó từ mức độ."
  },
  {
    "id": "ff02817c4b824f13b9af3de0180b24b7",
    "field": "t",
    "before": "Phó từ mức độ \"何必\"",
    "fix": "Phó từ ngữ khí \"何必\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "\"何必\" is a rhetorical/modal adverb (语气副词), not a degree adverb (程度副词)."
  },
  {
    "id": "9ad7b9156952414c816df4c99ed60c99",
    "field": "t",
    "before": "Danh từ \"拟物\"",
    "fix": "Biện pháp tu từ \"拟物\"",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "\"拟物\" is a rhetorical device (metaphor/objectification), mislabeled as a noun (\"Danh từ\")."
  },
  {
    "id": "082e145e97634aeebdf9930bece33b20",
    "field": "use",
    "before": "Mô tả việc không thể tự chủ, nằm ngoài dự liệu của người nói",
    "fix": "Mô tả việc không thể tự chủ, không do ai quyết định",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "\"由不得\" means \"not up to someone / unable to help oneself\", not \"beyond the speaker's expectation\" (nằm ngoài dự liệu)."
  },
  {
    "id": "8a5cf50ff1e44489bf500ea24db34925",
    "field": "t",
    "before": "Giới từ \"类似于\"",
    "fix": "Động từ \"类似于\"",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "\"类似于\" functions as a verb (predicate), not a preposition (\"Giới từ\")."
  },
  {
    "id": "bd65f594747e45c9b8b1cc831fc14b85",
    "field": "kw",
    "before": "不, 是, 在于",
    "fix": "不在于, 而在于",
    "severity": "minor",
    "category": "missing_field",
    "issue": "Keyword field lists \"是\" which does not appear in the pattern \"不在于……而在于……\", and omits \"而\"."
  },
  {
    "id": "aca554dcea7943459406a2267359d984",
    "field": "use",
    "before": "A để lại trong lòng B",
    "fix": "B để lại trong lòng A",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Reversed meaning in use field: contradicts c[0] (\"B để lại trong lòng A\") and actual Chinese grammar (A对B的印象 = A's impression of B)."
  },
  {
    "id": "ba352993c4024550b88288e2548922b1",
    "field": "use",
    "before": "Chỉ xếp sau",
    "fix": "Tiếp sau…, sau khi…",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Ambiguous/misleading Vietnamese gloss: \"继……之后\" means \"following/after\", not \"only ranked behind\"."
  },
  {
    "id": "1f7c202365464692bcdb1851c41bb060",
    "field": "use",
    "before": "Khác nhau xa",
    "fix": "Vượt xa…",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Copy-pasted wrong meaning (\"Khác nhau xa\" from 差得很远); 远远超过 means \"far exceed / surpass\"."
  },
  {
    "id": "d8cf24d77160415e863f1bf682606751",
    "field": "use",
    "before": "A giảm xuống còn ...",
    "fix": "A giảm đi ...",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Critical grammar meaning error: \"减少了…%\" means \"decreased BY …%\" (giảm đi), NOT \"decreased TO …%\" (giảm xuống còn, which is 减少到)."
  },
  {
    "id": "6ade6b28c1d746bd97cd1897fa404fb9",
    "field": "use",
    "before": "A và B tiến hành chuyến thăm tới",
    "fix": "A tiến hành chuyến thăm (tới) B",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong meaning: \"A对B进行…访问\" means A visits B, not \"A and B visit\"."
  },
  {
    "id": "0dbe2c99718e45439a12f75e61e9d1cc",
    "field": "use",
    "before": "Điểm xuyết bởi…",
    "fix": "Dưới sự làm nền của B, A…",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Copy-pasted wrong meaning (\"Điểm xuyết bởi…\" from B点缀着A); A在B陪衬下 means \"against the backdrop/foil of B, A…\"."
  },
  {
    "id": "4c057cd1dbb04f1db0bb301768186b39",
    "field": "use",
    "before": "A tùy thuộc vào B",
    "fix": "A chịu sự chi phối / hạn chế của B",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Copy-pasted meaning from A由B来决定; 受……的制约/支配 means \"constrained/governed by\", not just \"depends on\"."
  },
  {
    "id": "9843e08352944cbbac16af47a1f1e8b2",
    "field": "use",
    "before": "A để lại trong lòng B",
    "fix": "A vẫn còn ấn tượng về B (B để lại ấn tượng trong lòng A)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Meaning of `B, A还留有印象…` has A and B reversed (copy-pasted from `A给B留下…印象`). In this pattern, A is the one who holds the impression of B."
  },
  {
    "id": "296cb0f08cb742dba2090b2483a0b3c9",
    "field": "use",
    "before": "Vượt lên…từ…",
    "fix": "Chuyển đổi từ… sang…",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong Vietnamese definition in `use`: `从…过渡到…` means transitioning from... to..., not \"vượt lên... từ...\". Both examples translate it as \"chuyển đổi/chuyển sang\"."
  },
  {
    "id": "4014b9b78c0a47a3a36d59152b72bd8b",
    "field": "t",
    "before": "为…贡献作出一份力量",
    "fix": "为…贡献一份力量",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Ungrammatical Chinese blend of `贡献一份力量` and `作出贡献`. Standard Chinese is `为…贡献一份力量` (or `为…作出贡献`)."
  },
  {
    "id": "665a35be56744db5be3cc3aaff469635",
    "field": "use",
    "before": "Giảm ... so với cùng kỳ tháng trước",
    "fix": "Giảm ... so với tháng trước",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "`环比` means month-over-month (compared to the previous period/month), NOT \"cùng kỳ tháng trước\" (which conflates it with year-over-year `同比`). Both examples correctly say \"so với tháng trước\"."
  },
  {
    "id": "677fbbf957f74e5f9932d0f2905a2a97",
    "field": "use",
    "before": "Điểm xuyết bởi…",
    "fix": "Giao hòa, tôn lên lẫn nhau",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "`交相辉映` means shining/reflecting off and enhancing each other, not \"điểm xuyết bởi…\". Both examples correctly describe mutual shining/enhancement."
  },
  {
    "id": "74a3fea1b8f947a692a530f795e74997",
    "field": "t",
    "before": "高出…之上学佛人应高出平人之上。",
    "fix": "高出…之上",
    "severity": "major",
    "category": "formatting",
    "issue": "Stray example sentence `学佛人应高出平人之上。` concatenated into the entry title `t`."
  },
  {
    "id": "74a3fea1b8f947a692a530f795e74997",
    "field": "kw",
    "before": "之上学佛",
    "fix": "高出",
    "severity": "major",
    "category": "formatting",
    "issue": "Corrupted `kw` field extracted from the stray sentence in title `t`."
  },
  {
    "id": "53173e05615844aea24c2ab182848d3f",
    "field": "use",
    "before": "Tỏ lòng chân thành với…",
    "fix": "Bày tỏ lòng cảm ơn đối với…",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "`道谢` means to thank/express gratitude, not merely \"tỏ lòng chân thành với…\" (missing \"cảm ơn\")."
  },
  {
    "id": "5745c219b9514ac4a1c1b4f593560eee",
    "field": "use",
    "before": "A chuyển lời thăm hỏi ân cần tới B",
    "fix": "A chuyển lời thăm hỏi ân cần của B (tới C)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong argument role in `use`: in `A传达B的亲切问候`, B is the sender whose greetings are conveyed (`của B`), NOT the recipient (`tới B`). Both examples confirm this."
  },
  {
    "id": "2f71c538047c4c659428f02387da7a29",
    "field": "t",
    "before": "以…岗位上",
    "fix": "在…岗位上",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong preposition: Chinese uses `在…岗位上` (\"on the post/position of\"), not `以…岗位上` (`以` pairs with `名义`/`身份`)."
  },
  {
    "id": "2f71c538047c4c659428f02387da7a29",
    "field": "use",
    "before": "Với danh nghĩa",
    "fix": "Trên cương vị…",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong `use` (copy-pasted from `以…名义`). Both examples translate `岗位上` as \"Trên cương vị\"."
  },
  {
    "id": "30a942bcb9ce450f9f251db77285c1d4",
    "field": "t",
    "before": "…作用不能等闲之视",
    "fix": "…作用不能等闲视之",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Reversed character order in fixed idiom: standard Chinese is `等闲视之`, not `等闲之视`."
  },
  {
    "id": "f01ab73a95b24b198b844095459dd0eb",
    "field": "use",
    "before": "Tăng ... so với cùng kỳ tháng trước",
    "fix": "Tăng ... so với tháng trước",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "`环比` means month-over-month (compared to the previous period/month), NOT \"cùng kỳ tháng trước\" (which conflates it with year-over-year `同比`). Both examples correctly say \"so với tháng trước\"."
  },
  {
    "id": "95c41376093844b3bcbf43ccd965cdb6",
    "field": "use",
    "before": "Thu hẹp khoảng cách",
    "fix": "Thu hẹp phạm vi",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "`范围` means \"phạm vi\" (scope/range), NOT \"khoảng cách\" (distance/gap). Both examples translate it as \"phạm vi\"."
  },
  {
    "id": "7ea282ee20b24463bc8790602b2edf80",
    "field": "use",
    "before": "Tiếp xúc (làm việc) với",
    "fix": "Gặp mặt, gặp gỡ với",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "`相见` means simply \"to meet\" (e.g., meeting future mother-in-law in example 2), not specifically \"tiếp xúc (làm việc) với\"."
  },
  {
    "id": "844856916b1e4d699340cdc7c1a2f2b0",
    "field": "use",
    "before": "A tăng lên đến ...",
    "fix": "A tăng thêm ...",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "`增加了` means \"increased BY\" (`tăng thêm`), NOT \"increased TO\" (`tăng lên đến`, which is `增加到`). Both examples correctly show percentage increases by 25% and 220%."
  },
  {
    "id": "a7d6ee3ff8c34bd08521bde3a7b5a261",
    "field": "use",
    "before": "Tỏ lòng chân thành với…",
    "fix": "Bày tỏ lòng cảm ơn đối với…",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "`use` omits \"cảm ơn\" (gratitude/thanks), which is the core meaning of `表示感谢/谢意`."
  },
  {
    "id": "74ab6685ffa24d4fa49648978a93a8eb",
    "field": "kw",
    "before": "起哄 (1)",
    "fix": "起哄",
    "severity": "minor",
    "category": "formatting",
    "issue": "`kw` (\"起哄 (1)\") differs from `t` (\"起哄\")."
  }
];

export const HANZII_LINE_PATCHES: HanziiLinePatch[] = [
  {
    "id": "a192e0da22e54a32b8933dfe386941e5",
    "lineIndex": 3,
    "before": "Bổ ngữ khả năng / Bổ ngữ xu hướng",
    "fix": "Bổ ngữ kết quả / Bổ ngữ xu hướng",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Công thức bị lặp vòng (\"Động từ + 得 + Bổ ngữ khả năng\") thay vì nêu \"Bổ ngữ kết quả\", không khớp với dòng phủ định c[4]."
  },
  {
    "id": "a192e0da22e54a32b8933dfe386941e5",
    "lineIndex": 7,
    "before": "Wǒ tīng dé dǒng.",
    "fix": "Wǒ tīng de dǒng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 trong bổ ngữ khả năng đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "a192e0da22e54a32b8933dfe386941e5",
    "lineIndex": 9,
    "before": "Nǐ tīng dé dǒng tīng bù dǒng?",
    "fix": "Nǐ tīng de dǒng tīng bù dǒng?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 trong bổ ngữ khả năng đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "a192e0da22e54a32b8933dfe386941e5",
    "lineIndex": 10,
    "before": "- 你听懂吗？ /Nǐ tīng dǒng ma?/ Bạn nghe có hiểu không?",
    "fix": "- 你听得懂吗？ /Nǐ tīng de dǒng ma?/ Bạn nghe có hiểu không?",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Câu ví dụ nghi vấn bổ ngữ khả năng bị thiếu chữ 得 (bị biến thành câu hỏi bổ ngữ kết quả thông thường)."
  },
  {
    "id": "a363580b1c7c49909ad66f3f87fffeb5",
    "lineIndex": 1,
    "before": "Cấu trúc: 由于 + Nguyên nhân / Hiệu ứng",
    "fix": "Cấu trúc: 由于 + Nguyên nhân",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "由于 chỉ dẫn nguyên nhân/lý do, không đi với \"Hiệu ứng\" (lỗi dịch máy từ tiếng Anh)."
  },
  {
    "id": "bf0fc36b27d14b78aa044d494ec8f195",
    "lineIndex": 5,
    "before": "/zhèchū xìyǎn dé xiāngdāng chénggōng./",
    "fix": "/Zhè chū xì yǎn de xiāngdāng chénggōng./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 đọc thanh nhẹ \"de\" thay vì \"dé\"; đồng thời tách từ sai \"xìyǎn\" (đúng là \"xì yǎn\")."
  },
  {
    "id": "c3265162bd1b4c22a6e41c26ca12be2a",
    "lineIndex": 3,
    "before": "Jīntiān dào hùi de",
    "fix": "Jīntiān dào huì de",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Đặt sai dấu thanh trong âm tiết \"hui\": phải đặt trên chữ i (\"huì\"), không phải trên chữ u (\"hùi\")."
  },
  {
    "id": "1776f0119f164aafa170620b1f88dd9d",
    "lineIndex": 4,
    "before": "zhíliàng yě bùcuò.",
    "fix": "zhìliàng yě bùcuò.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "质量 đọc thanh 4 \"zhìliàng\", không phải thanh 2 \"zhíliàng\"."
  },
  {
    "id": "1ae67f12aa4647debff4d46905c144c3",
    "lineIndex": 4,
    "before": "xīngfèn dé tíng bù xiàláile.",
    "fix": "xīngfèn de tíng bù xiàláile.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 trong bổ ngữ mức độ đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "1d778247c3664deb8375782e68fc8207",
    "lineIndex": 19,
    "before": "Tā kǎo dé tài hǎole,",
    "fix": "Tā kǎo de tài hǎole,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 trong bổ ngữ mức độ đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "cc5a5e4d652345f0916d8e0f33ff1d42",
    "lineIndex": 0,
    "before": "nghĩa là 'bời vì thế'",
    "fix": "nghĩa là 'bởi vì thế'",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"bời\" thay vì \"bởi\"."
  },
  {
    "id": "cc5a5e4d652345f0916d8e0f33ff1d42",
    "lineIndex": 1,
    "before": "Cấu trúc: Nguyên nhân + 因此 + Hiệu ứng",
    "fix": "Cấu trúc: Nguyên nhân + 因此 + Kết quả",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Dịch máy sai thuật ngữ \"Kết quả\" thành \"Hiệu ứng\"."
  },
  {
    "id": "cc5a5e4d652345f0916d8e0f33ff1d42",
    "lineIndex": 6,
    "before": "khách biệt duy nhất",
    "fix": "khác biệt chính",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"khách biệt\" thay vì \"khác biệt\"."
  },
  {
    "id": "d1c7dfac1e8d4dadb07e6d522d31f60b",
    "lineIndex": 0,
    "before": "một phạm vị nào đó",
    "fix": "một phạm vi nào đó",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"phạm vị\" thay vì \"phạm vi\"."
  },
  {
    "id": "d1c7dfac1e8d4dadb07e6d522d31f60b",
    "lineIndex": 5,
    "before": "được ba vẻn vẹn ba tháng.",
    "fix": "được vẻn vẹn ba tháng.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lặp thừa chữ \"ba\" trong bản dịch tiếng Việt."
  },
  {
    "id": "d1c7dfac1e8d4dadb07e6d522d31f60b",
    "lineIndex": 6,
    "before": "jìu wángōng le.",
    "fix": "jiù wángōng le.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Đặt sai dấu thanh trong âm tiết \"jiu\": phải đặt trên chữ u (\"jiù\"), không phải trên chữ i (\"jìu\")."
  },
  {
    "id": "d8ac8360cae54e00a54c1273bcd5d657",
    "lineIndex": 14,
    "before": "- Động từ/ Tân ngữ + 得 + Bổ ngữ",
    "fix": "- Động từ/ Tính từ + 得 + Bổ ngữ",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Quy tắc ngữ pháp sai nghiêm trọng: trợ từ 得 đứng sau động từ hoặc tính từ, không đứng sau tân ngữ (ví dụ ngay dưới là 高兴得跳起来 dùng tính từ 高兴)."
  },
  {
    "id": "d8ac8360cae54e00a54c1273bcd5d657",
    "lineIndex": 16,
    "before": "/gāoxìng dé tiào qǐlái./",
    "fix": "/gāoxìng de tiào qǐlái./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 đọc thanh nhẹ \"de\", không phải \"dé\" (mâu thuẫn trực tiếp với c[1] ghi \"得(de)\")."
  },
  {
    "id": "d8ae9d17a3c1473695dcf644794a53d0",
    "lineIndex": 0,
    "before": "Mẫu câu “thưở nhỏ thường…”",
    "fix": "Mẫu câu “thuở nhỏ thường…”",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"thưở\" thay vì \"thuở\"."
  },
  {
    "id": "d8ae9d17a3c1473695dcf644794a53d0",
    "lineIndex": 4,
    "before": "Tôi thủa nhỏ quyết tâm",
    "fix": "Tôi thuở nhỏ quyết tâm",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"thủa\" thay vì \"thuở\"."
  },
  {
    "id": "d8ae9d17a3c1473695dcf644794a53d0",
    "lineIndex": 5,
    "before": "Anh ta thủa nhỏ rất nghịch ngợm",
    "fix": "Anh ta thuở nhỏ rất nghịch ngợm",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"thủa\" thay vì \"thuở\"."
  },
  {
    "id": "d911c291c03c46fcb07b575dffec0428",
    "lineIndex": 4,
    "before": "chéngkè jìu liánmáng ràngzuò.",
    "fix": "chéngkè jiù liánmáng ràngzuò.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Đặt sai dấu thanh trong âm tiết \"jiu\": phải là \"jiù\", không phải \"jìu\"."
  },
  {
    "id": "dc47af9068504c5b89c3277835192e68",
    "lineIndex": 3,
    "before": "yībiān xiǎng kàn diànshì.",
    "fix": "yībiān kàn diànshì.",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin bị thừa chữ \"xiǎng\" không hề có trong câu tiếng Trung (一边看电视)."
  },
  {
    "id": "e50f360beb82464c8480dc2721da9ca3",
    "lineIndex": 7,
    "before": "kàn shàngqù gēng niánqīng.",
    "fix": "kàn shàngqù gèng niánqīng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "更 mang nghĩa \"hơn, càng\" đọc thanh 4 \"gèng\", không phải thanh 1 \"gēng\"."
  },
  {
    "id": "e6a967e1d72e42e4b8c4247ac0d7be19",
    "lineIndex": 7,
    "before": "Vì cấu trúc này biểu thị sự tăng tiến,",
    "fix": "Vì cấu trúc này biểu thị quan hệ đẳng lập (cùng tồn tại),",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Ghi sai loại câu phức: 又…又… là câu phức đẳng lập (tương ứng tiêu đề), không phải tăng tiến."
  },
  {
    "id": "e6dff6eb34c84762941f1cf9363c65b7",
    "lineIndex": 5,
    "before": "sử dụng cho điều kiện cần và đủ, dịch nghĩa là “Khi và chỉ khi”.",
    "fix": "sử dụng cho điều kiện cần, dịch nghĩa là “Chỉ khi… mới…”.",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "只有…才… biểu thị điều kiện cần (khớp với c[1]), không phải \"điều kiện cần và đủ\" (khi và chỉ khi)."
  },
  {
    "id": "e8b6ff29edbf4afbb4e7a8aecf6a692a",
    "lineIndex": 2,
    "before": "- 朝 + Động từ",
    "fix": "- 朝 + Phương hướng / Địa điểm + Động từ",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Giới từ 朝 không đứng trực tiếp trước động từ mà phải kèm phương hướng/địa điểm/đối tượng."
  },
  {
    "id": "e918ab09f9134efc8892e6fa6acb82e6",
    "lineIndex": 3,
    "before": "túrán yòu tùle chūlái.",
    "fix": "tūrán yòu tùle chūlái.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "突然 đọc thanh 1 \"tūrán\", không phải thanh 2 \"túrán\"."
  },
  {
    "id": "f17e15294ec247a8b3d0faab6dccff6b",
    "lineIndex": 4,
    "before": "- 老师的话你听得懂吗？(Những lời thầy nói bạn nghe có hiểu không? )",
    "fix": "- 老师的话你听得懂吗？ /Lǎoshī de huà nǐ tīng de dǒng ma?/ (Những lời thầy nói bạn nghe có hiểu không?)",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Câu ví dụ đầy đủ bị thiếu phiên âm /pinyin/."
  },
  {
    "id": "f17e15294ec247a8b3d0faab6dccff6b",
    "lineIndex": 11,
    "before": "/Néng xuéhǎo = xuédé hǎo = néngxuédé hǎo/",
    "fix": "/Néng xuéhǎo = xué de hǎo = néng xué de hǎo/",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 trong bổ ngữ khả năng đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "f17e15294ec247a8b3d0faab6dccff6b",
    "lineIndex": 12,
    "before": "- 可以写错 = 写的错 = 可以写的错 (có thể viết sai)",
    "fix": "- 可以写错 = 写得错 = 可以写得错 /Kěyǐ xiě cuò = xiě de cuò = kěyǐ xiě de cuò/ (có thể viết sai)",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Viết sai chữ 的 thay vì 得 trong bổ ngữ khả năng, đồng thời thiếu /pinyin/ (ngoài ra trong tiếng Trung tự nhiên hiếm dùng 写得错 ở dạng khẳng định)."
  },
  {
    "id": "f17e15294ec247a8b3d0faab6dccff6b",
    "lineIndex": 13,
    "before": "- 我可以进去吗？(Tôi có thể vào không? )",
    "fix": "- 我可以进去吗？ /Wǒ kěyǐ jìnqù ma?/ (Tôi có thể vào không?)",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Câu ví dụ đầy đủ bị thiếu phiên âm /pinyin/."
  },
  {
    "id": "f17e15294ec247a8b3d0faab6dccff6b",
    "lineIndex": 14,
    "before": "- 他们正在开会，你不能进去。(Họ đang họp, bạn không thể vào đâu. )",
    "fix": "- 他们正在开会，你不能进去。 /Tāmen zhèngzài kāihuì, nǐ bù néng jìnqù./ (Họ đang họp, bạn không thể vào đâu.)",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Câu ví dụ đầy đủ bị thiếu phiên âm /pinyin/."
  },
  {
    "id": "c833448e4bf040a2aa35333df22b5a72",
    "lineIndex": 9,
    "before": "- Phải mang theo tân ngữ (động từ cập vật) làm biến đổi trạng thái, tính chất của tân ngữ.",
    "fix": "- Phải là động từ cập vật (ngoại động từ) có tác động làm biến đổi trạng thái, tính chất hoặc vị trí của tân ngữ đứng sau 把.",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Diễn đạt sai: trong câu chữ 把, tân ngữ được đưa lên trước động từ chứ không phải động từ mang tân ngữ theo sau."
  },
  {
    "id": "d212be14182e45c3abfa4391c19f6f9b",
    "lineIndex": 3,
    "before": "hái méi láidéjí kàn",
    "fix": "hái méi láidejí kàn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 trong 来得及 đọc thanh nhẹ \"de\" (láidejí), không phải \"dé\"."
  },
  {
    "id": "e06450abbd7a400c9a35d1625b2bb4f8",
    "lineIndex": 2,
    "before": "Tā shǒuxiān shi zuòjiā,",
    "fix": "Tā shǒuxiān shì zuòjiā,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Thiếu dấu thanh trên \"shi\" (đúng là \"shì\")."
  },
  {
    "id": "e06450abbd7a400c9a35d1625b2bb4f8",
    "lineIndex": 2,
    "before": "Ông ấy trước kia là một nhà văn, sau đấy mới là nhà khoa học.",
    "fix": "Trước tiên ông ấy là một nhà văn, sau đó mới là nhà khoa học.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai sắc thái của 首先…然后才…: ở đây nêu vai trò chính/thứ tự ưu tiên (\"trước tiên… sau đó mới…\"), không phải mốc quá khứ \"trước kia\"."
  },
  {
    "id": "08ed487d794849fd8a2dfa9b2de0537c",
    "lineIndex": 4,
    "before": "chân anh ta bị bong gân rồi.",
    "fix": "chân anh ta bị chuột rút rồi.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "抽筋 (chōujīn) nghĩa là \"chuột rút\", không phải \"bong gân\" (扭伤)."
  },
  {
    "id": "0bdbfb05183d4e71b15645c21e0538a4",
    "lineIndex": 3,
    "before": "/3 fēn zhī 2/",
    "fix": "/sān fēn zhī èr/",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Dùng chữ số 3, 2 thay vì phiên âm \"sān\", \"èr\" trong phần cách đọc phân số."
  },
  {
    "id": "0bdbfb05183d4e71b15645c21e0538a4",
    "lineIndex": 4,
    "before": "/3 fēn zhī 5 /",
    "fix": "/sān fēn zhī wǔ/",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Dùng chữ số 3, 5 thay vì phiên âm \"sān\", \"wǔ\" trong phần cách đọc phân số."
  },
  {
    "id": "42fe8d40451049c191745ba342fdf23e",
    "lineIndex": 3,
    "before": "Nǐ shì bù shì běijīng rén ma?",
    "fix": "Nǐ bù shì běijīng rén ma?",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin bị thừa chữ \"shì\" không khớp với câu tiếng Trung 你不是北京人吗？."
  },
  {
    "id": "42fe8d40451049c191745ba342fdf23e",
    "lineIndex": 3,
    "before": "Cậu có phải người Bắc Kinh không thế?",
    "fix": "Cậu chẳng phải là người Bắc Kinh sao?",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch thành câu hỏi có/không thông thường, làm mất hoàn toàn sắc thái phản vấn của cấu trúc 不是…吗？."
  },
  {
    "id": "5f091d8fa0d3425f981ba4b304de226f",
    "lineIndex": 3,
    "before": "/Cấu trúc này thường dùng chi thời gian và địa điểm./",
    "fix": "/Cóng jīntiān qǐ, wǒmen kāishǐ xuéxí dì shísān kè./ Từ hôm nay trở đi, chúng ta bắt đầu học bài số 13.",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Đặt ghi chú tiếng Việt (và còn lỗi chính tả \"chi\" thay vì \"chỉ\") vào giữa dấu gạch chéo /pinyin/, đồng thời thiếu phiên âm và bản dịch tiếng Việt cho câu ví dụ."
  },
  {
    "id": "5f091d8fa0d3425f981ba4b304de226f",
    "lineIndex": 5,
    "before": "/Cóng wǒ dǒng qǐ,",
    "fix": "/Cóng wǒ dǒngshì qǐ,",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin bị rớt âm tiết \"shì\" của chữ 事 trong 从我懂事起."
  },
  {
    "id": "8d0904dc8d454e8584c6adc134b708b1",
    "lineIndex": 5,
    "before": "bù zhùdì diǎntóu.",
    "fix": "bùzhù de diǎntóu.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 地 đọc thanh nhẹ \"de\", không phải \"dì\"."
  },
  {
    "id": "8d0904dc8d454e8584c6adc134b708b1",
    "lineIndex": 6,
    "before": "bù zhùdì diǎntóu.",
    "fix": "bùzhù de diǎntóu.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 地 đọc thanh nhẹ \"de\", không phải \"dì\"."
  },
  {
    "id": "8d0904dc8d454e8584c6adc134b708b1",
    "lineIndex": 10,
    "before": "tân ngữ của của có thể",
    "fix": "tân ngữ của 向 có thể",
    "severity": "minor",
    "category": "formatting",
    "issue": "Lặp chữ \"của của\" và bị thiếu chữ 向."
  },
  {
    "id": "8d0904dc8d454e8584c6adc134b708b1",
    "lineIndex": 11,
    "before": "tân ngữ của thường biểu thị",
    "fix": "tân ngữ của 往 thường biểu thị",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "Bị thiếu chữ 往 sau chữ \"của\"."
  },
  {
    "id": "8d0904dc8d454e8584c6adc134b708b1",
    "lineIndex": 21,
    "before": "刚才我讲玩的，不要往心里去。 /Gāngcái wǒ jiǎng wán de,",
    "fix": "刚才我讲着玩的，不要往心里去。 /Gāngcái wǒ jiǎngzhe wán de,",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Thiếu chữ 着 trong cụm \"讲着玩的\" (nói đùa thôi)."
  },
  {
    "id": "33ae9b8a23ab4474a32f23ec88690300",
    "lineIndex": 4,
    "before": "shì gànle lèi.",
    "fix": "shì gānle lèi.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "干 trong 拭干 (lau khô) đọc thanh 1 \"gān\", không phải thanh 4 \"gàn\"."
  },
  {
    "id": "33ae9b8a23ab4474a32f23ec88690300",
    "lineIndex": 5,
    "before": "mǎshàng dū yào chídàole,",
    "fix": "mǎshàng dōu yào chídàole,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "都 mang nghĩa \"đều/đã\" đọc \"dōu\", không phải \"dū\" (thủ đô)."
  },
  {
    "id": "33ae9b8a23ab4474a32f23ec88690300",
    "lineIndex": 5,
    "before": "Tôi sắp muộn mất rồi, ăn sáng mau lên.",
    "fix": "Cậu sắp muộn mất rồi, ăn sáng mau lên.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Dịch sai chủ ngữ: câu tiếng Trung dùng 你 (\"bạn/cậu\"), bản dịch lại ghi \"Tôi\"."
  },
  {
    "id": "72e16b92389841afbe2a0a3c672755dc",
    "lineIndex": 3,
    "before": "Trời lúc nắng lúc mưa.",
    "fix": "Trời lúc nắng lúc âm u.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "阴 nghĩa là \"âm u, râm, nhiều mây\", không phải \"mưa\" (雨)."
  },
  {
    "id": "7810dcd711c64e99a9be6b9fa8e0252a",
    "lineIndex": 3,
    "before": "Nǐ bìng dé hěn zhòng,",
    "fix": "Nǐ bìng de hěn zhòng,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "7810dcd711c64e99a9be6b9fa8e0252a",
    "lineIndex": 4,
    "before": "chúng ta mai mau xuất phát đi",
    "fix": "chúng ta mau xuất phát đi",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi thừa từ/gõ nhầm tiếng Việt: \"mai mau\"."
  },
  {
    "id": "7810dcd711c64e99a9be6b9fa8e0252a",
    "lineIndex": 5,
    "before": "tàu sắp khời hành rồi.",
    "fix": "tàu sắp khởi hành rồi.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"khời hành\" thay vì \"khởi hành\"."
  },
  {
    "id": "1c7871dd70874b5b9b04b0e9f9184d31",
    "lineIndex": 4,
    "before": "zǒu déliǎo ma?",
    "fix": "zǒu deliǎo ma?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ 得 trong bổ ngữ khả năng 走得了 đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "1c7871dd70874b5b9b04b0e9f9184d31",
    "lineIndex": 5,
    "before": "chī déliǎo ma?",
    "fix": "chī deliǎo ma?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ 得 trong bổ ngữ khả năng 吃得了 đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "1c7871dd70874b5b9b04b0e9f9184d31",
    "lineIndex": 14,
    "before": "wǒ bān dé dòng.",
    "fix": "wǒ bān de dòng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ 得 trong bổ ngữ khả năng 搬得动 đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "1c7871dd70874b5b9b04b0e9f9184d31",
    "lineIndex": 15,
    "before": "Đã leo hơn một tiếng rồi,",
    "fix": "Đã leo nửa tiếng rồi,",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Câu tiếng Trung ghi 半个小时 (nửa tiếng / 30 phút), bản dịch ghi sai thành \"hơn một tiếng\"."
  },
  {
    "id": "1c7871dd70874b5b9b04b0e9f9184d31",
    "lineIndex": 20,
    "before": "zìjǐ zuò dé hǎo.",
    "fix": "zìjǐ zuò de hǎo.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ 得 trong bổ ngữ khả năng 做得好 đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "1c7871dd70874b5b9b04b0e9f9184d31",
    "lineIndex": 24,
    "before": "Wǒ jìdé zhù tā de diànhuà hàomǎ.",
    "fix": "Wǒ jìde zhù tā de diànhuà hàomǎ.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ 得 trong 记得住 đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "1c7871dd70874b5b9b04b0e9f9184d31",
    "lineIndex": 30,
    "before": "kěndìng mǎi dé qǐ.",
    "fix": "kěndìng mǎi de qǐ.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ 得 trong bổ ngữ khả năng 买得起 đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "1ff7698a368a40dda110a5dcc2071d95",
    "lineIndex": 10,
    "before": "Tôi kết hôn với anh ấy.",
    "fix": "Anh ấy kết hôn với tôi.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Đảo ngược chủ ngữ và tân ngữ: 他跟我结婚 nghĩa là \"Anh ấy kết hôn với tôi\", không phải \"Tôi kết hôn với anh ấy\"."
  },
  {
    "id": "1ff7698a368a40dda110a5dcc2071d95",
    "lineIndex": 17,
    "before": "jiéhūn jié dé hěn zǎo.",
    "fix": "jiéhūn jié de hěn zǎo.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "1ff7698a368a40dda110a5dcc2071d95",
    "lineIndex": 18,
    "before": "4. Trợ từ động thái “着”，“过” và số lượng từ nên đặt giữa động từ li hợp biểu thị hành động đã xảy ra.",
    "fix": "4. Trợ từ động thái “了”, “着”, “过” và số lượng từ nên đặt giữa động từ li hợp (“了”, “过” biểu thị hành động đã xảy ra; “着” biểu thị trạng thái đang tiếp diễn).",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Bỏ sót “了” (dù ví dụ ngay dưới dùng 结了婚) và mô tả sai “着” là biểu thị hành động đã xảy ra."
  },
  {
    "id": "4762258155684433b10a1377fd88db8e",
    "lineIndex": 17,
    "before": "/Wǒ jiù yì běn/",
    "fix": "/Wǒ jiù yì běn hànyǔ shū./",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Phiên âm bị cắt cụt, thiếu \"hànyǔ shū.\" cho cụm 汉语书."
  },
  {
    "id": "4762258155684433b10a1377fd88db8e",
    "lineIndex": 17,
    "before": "Tôi chỉ có 1 cuốn cách tiếng Trung.",
    "fix": "Tôi chỉ có 1 cuốn sách tiếng Trung.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"cách\" thay vì \"sách\"."
  },
  {
    "id": "4762258155684433b10a1377fd88db8e",
    "lineIndex": 19,
    "before": "7. Mang nghĩa \"chính là\"",
    "fix": "6. Mang nghĩa \"chính là\"",
    "severity": "minor",
    "category": "formatting",
    "issue": "Đánh số mục bị nhảy từ 5. sang 7. (mục 8. ở c[23] cũng cần đổi thành 7.)."
  },
  {
    "id": "4762258155684433b10a1377fd88db8e",
    "lineIndex": 21,
    "before": "/Tā jiù shì wǒ de péng you/",
    "fix": "/Tā jiùshì wǒ péngyou./",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin thừa chữ \"de\" không có trong câu tiếng Trung 他就是我朋友."
  },
  {
    "id": "4762258155684433b10a1377fd88db8e",
    "lineIndex": 22,
    "before": "这就是你必要做好的事。 /Zhè jiùshì nǐ bìyào zuò hǎo de shì./",
    "fix": "这就是你必须做好的事。 /Zhè jiùshì nǐ bìxū zuò hǎo de shì./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Dùng sai từ loại: 必要 (bìyào, tính từ \"cần thiết\") thay vì 必须 (bìxū, phó từ \"phải\")."
  },
  {
    "id": "4762258155684433b10a1377fd88db8e",
    "lineIndex": 25,
    "before": "- 这件衣服太贵了，再看看吧。 /Zhè jiàn yī fu tài gùi le, zài kàn kàn ba./ Cái áo này mắc quá.",
    "fix": "- 这件衣服太贵了，再看看吧。 /Zhè jiàn yīfu tài guì le, zài kànkan ba./ Cái áo này mắc quá, xem thêm đi.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Câu ví dụ không chứa từ mục tiêu 就 (chỉ là câu dẫn cho c[26]) và bản dịch bỏ sót vế \"再看看吧\"."
  },
  {
    "id": "49a016780b6e44369ba3eb943944d6cd",
    "lineIndex": 4,
    "before": "wénzhāng xiě dé bǐjiào hǎo.",
    "fix": "wénzhāng xiě de bǐjiào hǎo.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 đọc thanh nhẹ \"de\", không phải \"dé\"."
  },
  {
    "id": "66a48d1cadda4b1b93d23777f4a49eef",
    "lineIndex": 11,
    "before": "- 自从 có thể được sử dụng để biểu thị điểm bắt đầu tại địa điểm và thời gian, trong khi 从 chỉ có thể được sử dụng để thể hiện thời điểm bắt đầu.",
    "fix": "- 从 có thể được sử dụng để biểu thị điểm bắt đầu tại địa điểm và thời gian, trong khi 自从 chỉ có thể được sử dụng để thể hiện thời điểm bắt đầu.",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Quy tắc ngữ pháp bị đảo ngược hoàn toàn: 从 dùng cho cả địa điểm và thời gian, còn 自从 chỉ dùng cho thời gian."
  },
  {
    "id": "eabe877905bc44bcb662381f38a1bb0b",
    "lineIndex": 5,
    "before": "hǎohăo xuéxí,",
    "fix": "hǎohǎo xuéxí,",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Chữ \"ă\" thứ hai dùng dấu trăng (Unicode breve U+0103) của tiếng Việt thay vì dấu thanh 3 \"ǎ\" (U+01CE)."
  },
  {
    "id": "ef880c8f5b5d4baabba11d442455ea63",
    "lineIndex": 2,
    "before": "/Jiānchí jiùshì shènglì\"shì tā de zuòyòumíng./",
    "fix": "/\"Jiānchí jiùshì shènglì\" shì tā de zuòyòumíng./",
    "severity": "minor",
    "category": "formatting",
    "issue": "Pinyin thiếu ngoặc kép mở và dính ngoặc kép đóng với chữ \"shì\"."
  },
  {
    "id": "f12177322eb44d0d80330f2cb423225a",
    "lineIndex": 4,
    "before": "zhǔnquè dì biǎodáchūlái,",
    "fix": "zhǔnquè de biǎodáchūlái,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 地 đọc thanh nhẹ \"de\", không phải \"dì\"."
  },
  {
    "id": "9da562c899f74bcd81955c8cbcc378e7",
    "lineIndex": 5,
    "before": "Tôi rất có hứng thú với bóng đá.",
    "fix": "Anh ấy rất có hứng thú với bóng đá.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Dịch sai chủ ngữ: câu tiếng Trung dùng 他 (\"anh ấy\"), bản dịch lại ghi \"Tôi\"."
  },
  {
    "id": "9da562c899f74bcd81955c8cbcc378e7",
    "lineIndex": 6,
    "before": "我对电子游戏没感兴趣。 /Wǒ duì diànzǐ yóuxì méi gǎn xìngqù./",
    "fix": "我对电子游戏不感兴趣。 /Wǒ duì diànzǐ yóuxì bù gǎn xìngqù./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Dùng sai phó từ phủ định: 感兴趣 phủ định bằng 不 (不感兴趣), không dùng 没 (没 mâu thuẫn với công thức c[2]: 不感兴趣 / 没(有)兴趣)."
  },
  {
    "id": "a1fcd62e639844bdb54e0e12aa84ff55",
    "lineIndex": 0,
    "before": "chỉ các các vật thể phẳng",
    "fix": "chỉ các vật thể phẳng",
    "severity": "minor",
    "category": "formatting",
    "issue": "Lặp thừa từ \"các các\"."
  },
  {
    "id": "a1fcd62e639844bdb54e0e12aa84ff55",
    "lineIndex": 3,
    "before": "Xin hay đưa tôi một tờ giấy trắng.",
    "fix": "Xin hãy đưa tôi một tờ giấy trắng.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả thiếu dấu thanh: \"Xin hay\" thay vì \"Xin hãy\"."
  },
  {
    "id": "b42657fbe62f48d19ffc297847727686",
    "lineIndex": 6,
    "before": "Tối qua tôi đã ăn rất nhiều cá.",
    "fix": "Hôm qua tôi đã ăn rất nhiều cá.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "昨天 nghĩa là \"Hôm qua\", không phải \"Tối qua\" (昨晚/昨天晚上)."
  },
  {
    "id": "b42657fbe62f48d19ffc297847727686",
    "lineIndex": 10,
    "before": "trợ từ động thái \"了 là hình dung từ",
    "fix": "trợ từ động thái \"了\" là hình dung từ",
    "severity": "minor",
    "category": "formatting",
    "issue": "Thiếu dấu ngoặc kép đóng sau chữ 了."
  },
  {
    "id": "fe1e50a317bf4d419c8319a8475ca8f4",
    "lineIndex": 13,
    "before": "- 我从他借一本书。 /Wǒ cóng tā jiè yī běn shū./",
    "fix": "- 我从他那儿借一本书。 /Wǒ cóng tā nàr jiè yī běn shū./",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Trong tiếng Trung chuẩn, 从 đi với đại từ chỉ người phải kèm từ chỉ vị trí như 那儿/这里 (tương tự cần bổ sung chú thích ở công thức c[3])."
  },
  {
    "id": "004792055088404ba33213ab57000478",
    "lineIndex": 5,
    "before": "yě dé gàn diǎn shíshì ba.",
    "fix": "yě děi gàn diǎn shíshì ba.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 mang nghĩa \"phải/cần phải\" đọc \"děi\" (thanh 3), không phải \"dé\"."
  },
  {
    "id": "9a1e8f453b2d4882a89bfbf5932c4711",
    "lineIndex": 8,
    "before": "- 我们需要买些东西。 /Wǒmen xū yāo mǎi xiē dōngxi./ Chúng ta cần mua một chút đồ.",
    "fix": "- 我们需要买些东西。 /Wǒmen xūyào mǎi xiē dōngxi./ Chúng ta cần mua một chút đồ.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu và tách âm tiết từ mục tiêu 需要: `xū yāo` (thanh 1) phải là `xūyào` (thanh 4)."
  },
  {
    "id": "7c2a47e909674936abd2c7a898906bc0",
    "lineIndex": 0,
    "before": "giống như trong tiếng, khi chúng ta nói:",
    "fix": "giống như trong tiếng Việt, khi chúng ta nói:",
    "severity": "minor",
    "category": "missing_vi",
    "issue": "Thiếu chữ \"Việt\" trong cụm \"trong tiếng, khi chúng ta nói\"."
  },
  {
    "id": "86732cc0d44b40b094042630ad5a961c",
    "lineIndex": 5,
    "before": "Đã tám giờ rồi, nhanh dậy đi thôi./",
    "fix": "Đã tám giờ rồi, nhanh dậy đi thôi.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Thừa dấu gạch chéo `/` cuối bản dịch tiếng Việt."
  },
  {
    "id": "b7f8bef19c6347ba8745779f022ce26d",
    "lineIndex": 10,
    "before": "- 他跟我结婚。 /Tā gēn wǒ jiéhūn./ Tôi kết hôn với anh ấy. (Không được nói: 他结婚我。)",
    "fix": "- 他跟我结婚。 /Tā gēn wǒ jiéhūn./ Anh ấy kết hôn với tôi. (Không được nói: 他结婚我。)",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Đảo ngược chủ ngữ và tân ngữ trong bản dịch: `他跟我结婚` nghĩa là \"Anh ấy kết hôn với tôi\", không phải \"Tôi kết hôn với anh ấy\"."
  },
  {
    "id": "b7f8bef19c6347ba8745779f022ce26d",
    "lineIndex": 16,
    "before": "/Tā jiéhūn jié dé hěn zǎo./",
    "fix": "/Tā jiéhūn jié de hěn zǎo./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "b7f8bef19c6347ba8745779f022ce26d",
    "lineIndex": 17,
    "before": "- Trợ từ động thái “着”，“过” và số lượng từ nên đặt giữa động từ li hợp biểu thị hành động đã xảy ra.",
    "fix": "- Trợ từ động thái “了”，“过” và số lượng từ nên đặt giữa động từ li hợp biểu thị hành động đã xảy ra.",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Giải thích ghi `“着”，“过”` nhưng định nghĩa nói \"hành động đã xảy ra\" và ví dụ ngay bên dưới lại dùng `结了婚` (了) và `结过婚` (过); 着 biểu thị trạng thái tiếp diễn, không phải đã xảy ra."
  },
  {
    "id": "b90b57ac01674302b598f096178aad6a",
    "lineIndex": 2,
    "before": "- Nếu thành phầnđứng giữa “能” và “吗” có hình thức phủ định thì cách diễn đạt này mang nghĩa khẳng định.",
    "fix": "- Nếu thành phần đứng giữa “能” và “吗” có hình thức phủ định thì cách diễn đạt này mang nghĩa khẳng định.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Dính chữ `thành phầnđứng` (thiếu dấu cách)."
  },
  {
    "id": "bb0502d9eb704461aa5c6c496211214e",
    "lineIndex": 1,
    "before": "Cấu trúc: 立即 + Động từ / Tính từ",
    "fix": "Cấu trúc: 立刻 + Động từ / Tính từ",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Sai từ mục tiêu trong công thức ngữ pháp: bài học về `立刻` nhưng lại viết `立即`."
  },
  {
    "id": "48bc2b3406104a29805d5bd597093c0b",
    "lineIndex": 0,
    "before": "Giới từ \"除了\" biểu thi: nghĩa \"ngoài ra\", có thể thêm \"外，以外，之外，而外\", phía sau có \"都\" biểu thi: tính đồng nhất, đă: c biê: t (Ví dụ trong mô: t pha: m vi, trừ A thì có BCD đều có cùng tình huống. ).",
    "fix": "Giới từ \"除了\" biểu thị nghĩa \"ngoài ra\", có thể thêm \"外，以外，之外，而外\", phía sau có \"都\" biểu thị tính đồng nhất, đặc biệt (Ví dụ trong một phạm vi, trừ A thì có BCD đều có cùng tình huống).",
    "severity": "major",
    "category": "formatting",
    "issue": "Lỗi mã hóa dấu tiếng Việt thành dấu hai chấm (`biểu thi:`, `đă: c biê: t`, `mô: t pha: m vi`)."
  },
  {
    "id": "48bc2b3406104a29805d5bd597093c0b",
    "lineIndex": 6,
    "before": "/Tā chúle shēngbìng, měitiān dū lái shàngkè./",
    "fix": "/Tā chúle shēngbìng, měitiān dōu lái shàngkè./",
    "severity": "critical",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm của từ mục tiêu 都: viết `dū` (thủ đô) thay vì `dōu` (đều)."
  },
  {
    "id": "9d6990b5901643dea4037e11442e9d71",
    "lineIndex": 7,
    "before": "/Wǒmen zhèngzài děng nǐ, nǐ láidé zhènghǎo./",
    "fix": "/Wǒmen zhèngzài děng nǐ, nǐ lái de zhènghǎo./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "9d6990b5901643dea4037e11442e9d71",
    "lineIndex": 8,
    "before": "/Qián gěi dé zhènghǎo, bù duō bù shǎo./",
    "fix": "/Qián gěi de zhènghǎo, bù duō bù shǎo./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "9ec35640c3e144ce802a8289073aaeab",
    "lineIndex": 6,
    "before": "/Wǒmen suǒyǒu de gōngzuò dōu dé àn jìhuà jìnxíng, bùrán jiù wán bùchéng rènwù./",
    "fix": "/Wǒmen suǒyǒu de gōngzuò dōu děi àn jìhuà jìnxíng, bùrán jiù wán bùchéng rènwù./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm của 得 mang nghĩa \"phải\": `dōu dé` phải là `dōu děi`."
  },
  {
    "id": "9ec35640c3e144ce802a8289073aaeab",
    "lineIndex": 7,
    "before": "/Àn dàolǐ shuō, dōngtiān bù yìng gāi zhème rè./",
    "fix": "/Àn dàolǐ shuō, dōngtiān bù yīnggāi zhème rè./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm của 应该: viết `yìng gāi` (đáp ứng) thay vì `yīnggāi` (nên)."
  },
  {
    "id": "a1a92d467c204aa19be8425ffa643502",
    "lineIndex": 5,
    "before": "- 什么样的人说什么样的话。 /Shénme yàng de rén shuō shénme yàng dehuà./ Loại người này chỉ nói những câu như vậy thôi.",
    "fix": "- 我说什么也不会放弃。 /Wǒ shuō shénme yě bù huì fàngqì./ Dù nói gì đi nữa tôi cũng sẽ không từ bỏ.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Ví dụ là thành ngữ `什么样的人说什么样的话`, không minh họa cấu trúc `说什么……` (\"nói thế nào cũng...\"), và bản dịch tiếng Việt cũng sai nghĩa câu tục ngữ gốc (\"Người nào lời nấy\")."
  },
  {
    "id": "a1a92d467c204aa19be8425ffa643502",
    "lineIndex": 6,
    "before": "- 你说什么，他都不在心。 /Nǐ shuō shénme, tā dōu bùzài xīn./ Bạn nói gì anh ấy cũng không để ý đâu.",
    "fix": "- 你说什么，他都不在意。 /Nǐ shuō shénme, tā dōu bù zàiyì./ Bạn nói gì anh ấy cũng không để ý đâu.",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Dùng sai từ tiếng Trung `不在心`; diễn đạt đúng là `不在意` (hoặc `不放在心上`)."
  },
  {
    "id": "a7bc4d2ab3d84f00b010267fdb46a8e8",
    "lineIndex": 3,
    "before": "- 连 + Chủ ngữ + Tân ngữ + 也 /都 + 不/ 没 + Động từ",
    "fix": "- Chủ ngữ + 连 + Tân ngữ + 也 /都 + 不/ 没 + Động từ (hoặc: 连 + Tân ngữ + Chủ ngữ + 也 /都 + 不/ 没 + Động từ)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Sai trật tự cấu trúc câu chữ 连 khi nhấn mạnh tân ngữ (đưa 连 trước cả chủ ngữ và tân ngữ). Ví dụ ở line 7 và 8 đều dùng `Chủ ngữ + 连 + Tân ngữ + 也/都...` hoặc `连 + Tân ngữ + 也/都...`."
  },
  {
    "id": "a7bc4d2ab3d84f00b010267fdb46a8e8",
    "lineIndex": 8,
    "before": "/Nǐ tài lìhàile, lián zhòng wén bàozhǐ dōu kàn dé dǒng./",
    "fix": "/Nǐ tài lìhàile, lián Zhōngwén bàozhǐ dōu kàn de dǒng./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Hai lỗi thanh điệu: `zhòng wén` (nặng) phải là `Zhōngwén` (tiếng Trung), và trợ từ bổ ngữ khả năng `kàn dé dǒng` phải là `kàn de dǒng`."
  },
  {
    "id": "b1e6b51bb8b94137af7d8ef361cb182b",
    "lineIndex": 0,
    "before": "phù hợp với yêu cầu cầu về thời gian.",
    "fix": "phù hợp với yêu cầu về thời gian.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Lặp từ tiếng Việt `yêu cầu cầu`."
  },
  {
    "id": "b4a364239f464aa79e0ae9bb7116a9a9",
    "lineIndex": 3,
    "before": "- 我五点前后出发。 /Wǒ wǔ diǎn qiánhòu chūfā./ Tôi sẽ xuất phát vào lúc năm giờ.",
    "fix": "- 我五点前后出发。 /Wǒ wǔ diǎn qiánhòu chūfā./ Tôi sẽ xuất phát vào khoảng năm giờ.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Bản dịch bỏ sót nghĩa \"khoảng / tầm\" của từ mục tiêu `前后`, khiến mất đúng ý nghĩa ngữ pháp đang dạy."
  },
  {
    "id": "b6931de04c2b4c808d950fb6673f8ebd",
    "lineIndex": 5,
    "before": "/Zuótiān dēngshān lèile, wǎnshàng shuì dé géwài xiāngtián./",
    "fix": "/Zuótiān dēngshān lèile, wǎnshàng shuì de géwài xiāngtián./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "ba0bf8d29717416c967bb777960d7319",
    "lineIndex": 0,
    "before": "Cấu trúc \"不……也……(bù…yě…)\" diễn đạt ý nghĩa \"không… cũng…\" hoặc \"dù không… nhưng cũng…\", thường được sử dụng khi muốn nhấn mạnh sự khác biệt hoặc sự trái ngược giữa hai vấn đề, tình huống hoặc tính chất.",
    "fix": "Cấu trúc \"不……也不……(bù…yě bù…)\" diễn đạt ý nghĩa \"không… cũng không…\", thường dùng để đồng thời phủ định hai đặc điểm hoặc tình huống cùng loại.",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Giải thích mô tả nghĩa nhượng bộ/trái ngược (`不……也……`: dù không... cũng...), nhưng cả hai ví dụ trong bài đều là cấu trúc phủ định song song `不……也不……` (\"không... cũng không...\")."
  },
  {
    "id": "ba0bf8d29717416c967bb777960d7319",
    "lineIndex": 3,
    "before": "- 这部电影不有趣，也不有教育意义。 /Zhè bù diànyǐng bù yǒuqù, yě bù yǒu jiàoyù yìyì./ Bộ phim này không thú vị, cũng không có ý nghĩa giáo dục.",
    "fix": "- 这部电影不精彩，也不感人。 /Zhè bù diànyǐng bù jīngcǎi, yě bù gǎnrén./ Bộ phim này không đặc sắc, cũng không cảm động.",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Câu tiếng Trung sai ngữ pháp nghiêm trọng: `有` bắt buộc phủ định bằng `没`, tuyệt đối không dùng `不有`."
  },
  {
    "id": "bbe1db9d91544b55abe0d8d68f94d378",
    "lineIndex": 4,
    "before": "rán ér zhǐyào yǒu juéxīn, kùn nàn jiù kěyǐ kèfú de./",
    "fix": "rán'ér zhǐyào yǒu juéxīn, kùnnán jiù kěyǐ kèfú de./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ `困难`: lần đầu viết đúng `kùnnán` nhưng lần sau lại viết `kùn nàn` (thanh 4 `nàn` nghĩa là tai nạn)."
  },
  {
    "id": "bd7360c0a6ba488caa98e477c597511c",
    "lineIndex": 0,
    "before": "dùng trong vế câu thứ hai dể diễn tả thông tin bổ sung",
    "fix": "dùng trong vế câu thứ hai để diễn tả thông tin bổ sung",
    "severity": "minor",
    "category": "formatting",
    "issue": "Lỗi chính tả tiếng Việt: `dể` phải là `để`."
  },
  {
    "id": "c1e39de6305440acbc6c832f6e91fbcb",
    "lineIndex": 2,
    "before": "- 一卷席子 /yī juàn xízi/ một cuốn chiếu",
    "fix": "- 一卷席子 /yī juǎn xízi/ một cuốn chiếu",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu lượng từ chỉ vật cuộn lại `卷`: chính giải thích ở line 0 ghi `卷(juǎn)` và line 3 ghi `juǎnr`, nhưng ở đây lại viết `juàn` (thanh 4: quyển sách/bài thi)."
  },
  {
    "id": "c6d673feacdc46a29d92b0d12c98c402",
    "lineIndex": 3,
    "before": "- 光有决心还不行，必须付诸于行动。 /Guāng yǒu juéxīn hái bùxíng, bìxū fù zhū yú xíngdòng./ Chỉ có quyết tâm thì không được, phải hành động.",
    "fix": "- 光有决心还不行，必须付诸行动。 /Guāng yǒu juéxīn hái bùxíng, bìxū fù zhū xíngdòng./ Chỉ có quyết tâm thì không được, phải hành động.",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "Thừa giới từ `于` trong thành ngữ `付诸行动` (vì `诸` đã mang nghĩa `之于`)."
  },
  {
    "id": "c8ee47aeec6f4d158de9ffb8b5754b17",
    "lineIndex": 3,
    "before": "- 一手好菜。 /Yīshǒu hào cài./ Một món ăn ngon.",
    "fix": "- 一手好菜。 /Yīshǒu hǎo cài./ Một món ăn ngon.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm của `好`: viết `hào` (thích, thanh 4) thay vì `hǎo` (ngon/tốt, thanh 3)."
  },
  {
    "id": "c8ee47aeec6f4d158de9ffb8b5754b17",
    "lineIndex": 4,
    "before": "- 一手好字。 /Yīshǒu hào zì./ Một nét chữ đẹp.",
    "fix": "- 一手好字。 /Yīshǒu hǎo zì./ Một nét chữ đẹp.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm của `好`: viết `hào` (thích, thanh 4) thay vì `hǎo` (đẹp/tốt, thanh 3)."
  },
  {
    "id": "c98e1671469344998ec58f0dd229f4dd",
    "lineIndex": 3,
    "before": "/Měitiān zuò chūzū chē lái shàngkè, nǐ zuò dé qǐ ma?/",
    "fix": "/Měitiān zuò chūzū chē lái shàngkè, nǐ zuò de qǐ ma?/",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ bổ ngữ khả năng 得 trong `坐得起` phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "c98e1671469344998ec58f0dd229f4dd",
    "lineIndex": 5,
    "before": "/Fángzū měitiān yì bǎi yuán yǐxià de huà hái zhù dé qǐ./ Tiền thuê nhà mỗi ngày 100 tệ thì vẫn ở được.",
    "fix": "/Fángzū měitiān yì bǎi yuán yǐxià de huà hái zhù de qǐ./ Tiền thuê nhà mỗi ngày dưới 100 tệ thì vẫn ở được.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ 得 trong `住得起` phải là `de`, không phải `dé`; đồng thời bản dịch tiếng Việt bỏ sót nghĩa \"dưới\" của `以下`."
  },
  {
    "id": "10dae5dcbdcf4711856a2856a0b904a1",
    "lineIndex": 3,
    "before": "/Wǒ jiǎng wánliǎo nǐ jiē zhuó jiǎng xiàqù./",
    "fix": "/Wǒ jiǎng wánle nǐ jiēzhe jiǎng xiàqù./",
    "severity": "critical",
    "category": "pinyin_tone",
    "issue": "Hai lỗi âm đa âm nghiêm trọng: `完了` phải là `wánle` (không phải `wánliǎo`) và từ mục tiêu `接着` phải là `jiēzhe` (không phải `jiē zhuó`)."
  },
  {
    "id": "10dae5dcbdcf4711856a2856a0b904a1",
    "lineIndex": 4,
    "before": "/Zhè běn shū, nǐ kàn wánliǎo wǒ jiēzhe kàn./",
    "fix": "/Zhè běn shū, nǐ kàn wánle wǒ jiēzhe kàn./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm trợ từ 了: `kàn wánliǎo` phải là `kàn wánle`."
  },
  {
    "id": "ca0189cb3fb040a9be20a1cdab305627",
    "lineIndex": 7,
    "before": "Cháu đừng viết nghuệch ngoạc khắp nơi vậy",
    "fix": "Cháu đừng vẽ nguệch ngoạc khắp nơi vậy",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả `nghuệch ngoạc` (đúng là `nguệch ngoạc`) và dịch `画` thành `viết` thay vì `vẽ`."
  },
  {
    "id": "ca0189cb3fb040a9be20a1cdab305627",
    "lineIndex": 8,
    "before": "/Xiǎo háizi de wánjù rēng dédào chù dōu shì./",
    "fix": "/Xiǎo háizi de wánjù rēng de dàochù dōu shì./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu và tách sai từ: `rēng dédào chù` ghép nhầm `得+到` thành động từ `dédào` (đạt được), đúng phải là `rēng de dàochù`."
  },
  {
    "id": "cc52964693f5455eb66eede4c684d1ee",
    "lineIndex": 0,
    "before": "Trung tâm ngữ thường là động từ, cụm động từ hay bổ ngữ.",
    "fix": "Trung tâm ngữ thường là động từ, cụm động từ hoặc tính từ.",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "Sau trợ từ trạng ngữ `地` không phải là `bổ ngữ` (ngược với chính mục Lưu ý line 5 ghi động từ/cụm động từ)."
  },
  {
    "id": "c254c8692c9e4a798a9167284059c75d",
    "lineIndex": 16,
    "before": "- 我会叫他来向你抱歉。 /Wǒ huì jiào tā lái xiàng nǐ bàoqiàn./ Tôi sẽ gọi anh ấy để xin lỗi bạn.",
    "fix": "- 我会叫他来向你道歉。 /Wǒ huì jiào tā lái xiàng nǐ dàoqiàn./ Tôi sẽ gọi anh ấy đến xin lỗi bạn.",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Dùng sai từ tiếng Trung `向你抱歉`; động từ diễn đạt \"xin lỗi ai\" phải là `向你道歉` (`dàoqiàn`). Bản dịch cũng thiếu \"đến\" (`来`)."
  },
  {
    "id": "c254c8692c9e4a798a9167284059c75d",
    "lineIndex": 17,
    "before": "5. Vị trí của từ kiêm ngữ cũng có thể là hình dung từ. Vị ngữ của từ kiêm ngữ cũng có thể mang bổ ngữ.",
    "fix": "5. Vị ngữ của từ kiêm ngữ cũng có thể là hình dung từ hoặc mang bổ ngữ.",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Sai thuật ngữ ngữ pháp: từ kiêm ngữ (tân ngữ của V1/chủ ngữ của V2) không phải là hình dung từ; chính **vị ngữ của từ kiêm ngữ** mới có thể là hình dung từ hoặc mang bổ ngữ."
  },
  {
    "id": "c254c8692c9e4a798a9167284059c75d",
    "lineIndex": 19,
    "before": "/Tā yǒu yīgè dìdi dǎ gāo’ěrfū qiú dǎ dé hěn lìhài./",
    "fix": "/Tā yǒu yīgè dìdi dǎ gāo’ěrfū qiú dǎ de hěn lìhài./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "d66aae5b9edd4e5081e49408c73244d2",
    "lineIndex": 5,
    "before": "Nói tóm lại, nghe, nói, đọc, viết, bài tập về nhà nào cũng rất quan trọng và bạn phải học thật tốt.",
    "fix": "Nói tóm lại, nghe, nói, đọc, viết, môn học nào cũng rất quan trọng và bạn phải học thật tốt.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai từ `功课` thành \"bài tập về nhà\" (`作业`); trong ngữ cảnh nghe/nói/đọc/viết phải là \"môn học\"."
  },
  {
    "id": "d66aae5b9edd4e5081e49408c73244d2",
    "lineIndex": 8,
    "before": "/Zǒngzhī shì chī dé tài duōle./",
    "fix": "/Zǒngzhī shì chī de tài duōle./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "d66aae5b9edd4e5081e49408c73244d2",
    "lineIndex": 9,
    "before": "/Zǒngzhī wǒ bù gān le!/",
    "fix": "/Zǒngzhī wǒ bù gàn le!/",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm của `干`: trong `不干了` (không làm nữa) phải đọc `gàn` (thanh 4), không phải `gān` (khô, thanh 1)."
  },
  {
    "id": "e0df7c5d9ae24fdeaddbf83d5703a8a0",
    "lineIndex": 6,
    "before": "Anh ta không những không tự làm, nên mạng sao chép, thậm chí còn uy hiếp tôi.",
    "fix": "Anh ta không những không tự làm, lên mạng tìm kiếm, thậm chí còn uy hiếp tôi.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi gõ tiếng Việt `nên mạng` (đúng là `lên mạng`) và dịch sai `搜` thành `sao chép` (đúng là `tìm kiếm`)."
  },
  {
    "id": "e0df7c5d9ae24fdeaddbf83d5703a8a0",
    "lineIndex": 7,
    "before": "/Tā shènzhì méiyǒu gǎndào shī hé lěng, yīnwèi tā ān ānwěn wěn de shuìzhele./",
    "fix": "/Tā shènzhì méiyǒu gǎndào shī hé lěng, yīnwèi tā ān'ān wěnwěn de shuìzháole./",
    "severity": "critical",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm của `着` trong `睡着了` (ngủ thiếp đi): phải là `shuìzháole` (thanh 2), không phải `shuìzhele` (thanh nhẹ)."
  },
  {
    "id": "ed69713a7d584dcd818b910627d58e70",
    "lineIndex": 3,
    "before": "- 我从来只有两个爱好：一是吃，二是睡。 Đó giờ tôi chỉ có hai sở thích: một là ăn, hai là ngủ.",
    "fix": "- 我从来只有两个爱好：一是吃，二是睡。 /Wǒ cónglái zhǐyǒu liǎng gè àihào: yī shì chī, èr shì shuì./ Đó giờ tôi chỉ có hai sở thích: một là ăn, hai là ngủ.",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Thiếu hoàn toàn phần `/pinyin/` trên câu ví dụ đầy đủ."
  },
  {
    "id": "fdd24aa084594c078943b4298a098ffb",
    "lineIndex": 4,
    "before": "- 展览会即将闭幕。 /Zhǎnlǎnhuì jíjiāng bìmù./ Zhǎnlǎnhùi jíjiāng bìmù. Triển lãm sắp bế mạc.",
    "fix": "- 展览会即将闭幕。 /Zhǎnlǎnhuì jíjiāng bìmù./ Triển lãm sắp bế mạc.",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Lặp lại pinyin ngoài dấu gạch chéo và sai vị trí dấu thanh (`Zhǎnlǎnhùi` thay vì `Zhǎnlǎnhuì`)."
  },
  {
    "id": "fdd24aa084594c078943b4298a098ffb",
    "lineIndex": 5,
    "before": "- 度假日即将到来，她兴奋的不能自己。 /Dùjià rì jíjiāng dàolái, tā xīngfèn de bùnéng zìjǐ./ Kỳ nghỉ sắp tới, cô ấy vui tới không kiềm chế được.",
    "fix": "- 度假日即将到来，她兴奋得不能自已。 /Dùjià rì jíjiāng dàolái, tā xīngfèn de bùnéng zìyǐ./ Kỳ nghỉ sắp tới, cô ấy vui tới không kiềm chế được.",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Sai chữ Hán trong thành ngữ: `不能自己` (`zìjǐ` = bản thân) phải là `不能自已` (`zìyǐ` = không kiềm chế nổi); đồng thời `兴奋的` phải là `兴奋得`."
  },
  {
    "id": "c62182ce03fe4776bfb677b3ca445f0e",
    "lineIndex": 6,
    "before": "- 不管 + Chủ ngữ + Động từ / Tính từ + 不 + Động từ / Tính từ Chủ ngữ, Chủ ngữ + 都 / 也",
    "fix": "- 不管 + Chủ ngữ + Động từ / Tính từ + 不 + Động từ / Tính từ, Chủ ngữ + 都 / 也",
    "severity": "minor",
    "category": "formatting",
    "issue": "Thừa chữ `Chủ ngữ` bị lặp ngay trước dấu phẩy."
  },
  {
    "id": "c62182ce03fe4776bfb677b3ca445f0e",
    "lineIndex": 12,
    "before": "/Bùguǎn duō nàn, wǒ dōu bù huì fàngqì./",
    "fix": "/Bùguǎn duō nán, wǒ dōu bù huì fàngqì./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm của `难`: viết `nàn` (tai nạn, thanh 4) thay vì `nán` (khó, thanh 2)."
  },
  {
    "id": "c6c98251179a4ff998880e1f5d5510f4",
    "lineIndex": 4,
    "before": "- 热情地打招呼 /Rèqíng de dǎzhāohū/ Nhiệt tình chào hỏi",
    "fix": "- 热情地笑 /Rèqíng de xiào/ Cười một cách nhiệt tình",
    "severity": "minor",
    "category": "example_mismatch",
    "issue": "Quy tắc line 1-2 yêu cầu \"động từ đơn âm tiết\" nhưng ví dụ lại dùng cụm động từ 3 âm tiết `打招呼` (không bắt buộc có `地`)."
  },
  {
    "id": "c6c98251179a4ff998880e1f5d5510f4",
    "lineIndex": 5,
    "before": "- 细心地照顾 /xìxīn de zhàogù/ Tận tâm chăm sóc",
    "fix": "- 细心地看 /Xìxīn de kàn/ Xem một cách cẩn thận",
    "severity": "minor",
    "category": "example_mismatch",
    "issue": "Quy tắc line 1-2 yêu cầu \"động từ đơn âm tiết\" nhưng ví dụ lại dùng động từ 2 âm tiết `照顾` (không bắt buộc có `地`)."
  },
  {
    "id": "c9cf9005b54a4fc681661ccca701029c",
    "lineIndex": 2,
    "before": "- 他常常生病了。 /Tā chángcháng shēngbìng le./ Anh ấy thường xuyên bị ốm rồi.",
    "fix": "- (Câu sai) 他常常生病了。 -> (Câu đúng) 他常常生病。 /Tā chángcháng shēngbìng./ Anh ấy thường xuyên bị ốm.",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Đưa câu SAI ngữ pháp ra làm ví dụ dưới mục \"Những trường hợp không dùng 了\" mà không hề đánh dấu là câu sai (✗ / Câu sai), gây hiểu nhầm nghiêm trọng cho người học."
  },
  {
    "id": "c9cf9005b54a4fc681661ccca701029c",
    "lineIndex": 3,
    "before": "- 我每天都上课了。 /Wǒ měitiān dōu shàngkè le./ Tôi ngày nào cũng đi học rồi.",
    "fix": "- (Câu sai) 我每天都上课了。 -> (Câu đúng) 我每天都上课。 /Wǒ měitiān dōu shàngkè./ Tôi ngày nào cũng đi học.",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Câu SAI ngữ pháp nhưng không đánh dấu là câu sai, khiến người học ghi nhớ nhầm."
  },
  {
    "id": "c9cf9005b54a4fc681661ccca701029c",
    "lineIndex": 5,
    "before": "- 没吃了。",
    "fix": "- (Câu sai) 没吃了。 -> (Câu đúng) 没吃。 /Méi chī./ Vẫn chưa ăn.",
    "severity": "critical",
    "category": "missing_pinyin",
    "issue": "Vừa không đánh dấu câu sai ngữ pháp, vừa thiếu hoàn toàn `/pinyin/` và bản dịch tiếng Việt."
  },
  {
    "id": "c9cf9005b54a4fc681661ccca701029c",
    "lineIndex": 6,
    "before": "- 还没起床了。 /Hái méi qǐchuáng le./ Vẫn chưa dậy rồi.",
    "fix": "- (Câu sai) 还没起床了。 -> (Câu đúng) 还没起床。 /Hái méi qǐchuáng./ Vẫn chưa dậy.",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Câu SAI ngữ pháp nhưng không đánh dấu là câu sai, khiến người học ghi nhớ nhầm."
  },
  {
    "id": "ca5a75f15b1b4365b009126e266c164c",
    "lineIndex": 3,
    "before": "/Xiǎo hóng yīnwèi āile pīpíng ér shēngqì bù gān le./",
    "fix": "/Xiǎo Hóng yīnwèi āile pīpíng ér shēngqì bù gàn le./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm của `干`: trong `不干了` (bỏ việc) phải là `gàn` (thanh 4), không phải `gān` (khô, thanh 1)."
  },
  {
    "id": "ca5a75f15b1b4365b009126e266c164c",
    "lineIndex": 5,
    "before": "- 他因怕得感冒而不停的喝水。",
    "fix": "- 他因怕得感冒而不停地喝水。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Dùng sai trợ từ kết cấu `的` trước động từ `喝水`; đúng phải là `不停地喝水` (`地`)."
  },
  {
    "id": "da21f5e763d2417795ad2c4c562c10d0",
    "lineIndex": 3,
    "before": "/Xuě xià dé yuè lái yuè dà, kàn lái míngtiān bùnéng qù páshānle./",
    "fix": "/Xuě xià de yuè lái yuè dà, kàn lái míngtiān bùnéng qù páshānle./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "da21f5e763d2417795ad2c4c562c10d0",
    "lineIndex": 5,
    "before": "/Kàn lái nǐ wán dé bù gāoxìng, zěnme zhème zǎo jiù huíláile?/",
    "fix": "/Kàn lái nǐ wán de bù gāoxìng, zěnme zhème zǎo jiù huíláile?/",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "e14aa1fb224a45eda0a26f9776879ba0",
    "lineIndex": 2,
    "before": "- 他一说累，就坐下了。 /Tā yī shuō lèi, jiù zuò xiàle./ Anh ta một nói mệt, liền ngồi xuống.",
    "fix": "- 他说累就坐下了。 /Tā shuō lèi jiù zuò xiàle./ Anh ta vừa nói mệt là ngồi xuống ngay.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Ví dụ dùng cấu trúc `一……就……` (`一说……就……`) thay vì `说……就……`, đồng thời dịch máy sai tự nhiên (\"một nói mệt\")."
  },
  {
    "id": "e14aa1fb224a45eda0a26f9776879ba0",
    "lineIndex": 3,
    "before": "- 我一说要走，他就哭了。 /Wǒ yī shuō yào zǒu, tā jiù kūle./ Tôi một nói muốn đi, anh ấy liền khóc.",
    "fix": "- 他说哭就哭了。 /Tā shuō kū jiù kūle./ Anh ấy nói khóc là khóc ngay.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Ví dụ dùng cấu trúc `一……就……` (`一说……就……`) thay vì `说……就……`, đồng thời dịch máy sai tự nhiên (\"một nói muốn đi\")."
  },
  {
    "id": "033e341ba40f412a869df2f356d9ef46",
    "lineIndex": 3,
    "before": "Vài ngàn tệ một chiếc máy mà hễ mua là mua tận 18 chiếc.",
    "fix": "Vài chục triệu tệ một chiếc máy mà hễ mua là mua tận 18 chiếc.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai nghiêm trọng con số `几千万元` (vài chục triệu tệ) thành \"vài ngàn tệ\" (sai lệch 10.000 lần)."
  },
  {
    "id": "07ce4f48d5964119ac8541708d06a301",
    "lineIndex": 5,
    "before": "cuối câu xuất hiện thường xuất hiện từ “嘛”",
    "fix": "cuối câu thường xuất hiện từ “嘛”",
    "severity": "minor",
    "category": "formatting",
    "issue": "Lặp cụm từ tiếng Việt `xuất hiện thường xuất hiện`."
  },
  {
    "id": "0dba4e0cb49e4b52a477b9bd9a8831ea",
    "lineIndex": 6,
    "before": "/Tāmen hùxiāng kànle yīyǎn, shǒu wǎn zhuóshǒu./",
    "fix": "/Tāmen hùxiāng kànle yīyǎn, shǒu wǎn zhe shǒu./",
    "severity": "critical",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm nghiêm trọng của `着` trong `手挽着手`: viết `zhuóshǒu` (bắt tay vào làm) thay vì `zhe shǒu` (khoác tay nhau)."
  },
  {
    "id": "0df3e29e5ad2453895526b2ecea693b4",
    "lineIndex": 3,
    "before": "/Zhè piān gǎojiàn wǒ hái méi láidéjí shěnchá, bùnéng fā chūqù./",
    "fix": "/Zhè piān gǎojiàn wǒ hái méi láidejí shěnchá, bùnéng fā chūqù./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ mục tiêu `来得及`: phải đọc thanh nhẹ `láidejí` (khớp giải thích line 0), không phải `láidéjí`."
  },
  {
    "id": "0df3e29e5ad2453895526b2ecea693b4",
    "lineIndex": 4,
    "before": "/Wǒ zǒu dé tài cōngcù, méi láidéjí hé tā dàobié./",
    "fix": "/Wǒ zǒu de tài cōngcù, méi láidejí hé tā dàobié./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Cả hai chữ `得` trong `走得` và từ mục tiêu `来得及` đều phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "0df3e29e5ad2453895526b2ecea693b4",
    "lineIndex": 5,
    "before": "/Huǒchē shí diǎn zhōng kāi, nǐ mǎshàng qù hái láidéjí./",
    "fix": "/Huǒchē shí diǎn zhōng kāi, nǐ mǎshàng qù hái láidejí./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ mục tiêu `来得及`: phải là `láidejí`, không phải `láidéjí`."
  },
  {
    "id": "3f8a6a7e5976486bb0f6e94d380d1853",
    "lineIndex": 4,
    "before": "/Wǒ suǒ xūyào de dōngxī, nǐ mǎi dé qǐ ma?/",
    "fix": "/Wǒ suǒ xūyào de dōngxī, nǐ mǎi de qǐ ma?/",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ bổ ngữ khả năng 得 trong `买得起` phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "3fe60756beee4395ad73a0ae57a878c4",
    "lineIndex": 5,
    "before": "/Zhè cì wǒ díquè méi xiǎngdào tāmen jìng néng zuò dé zhème hǎo./",
    "fix": "/Zhè cì wǒ díquè méi xiǎngdào tāmen jìng néng zuò de zhème hǎo./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "3ffe530746e14242a07c1b5695872aa7",
    "lineIndex": 2,
    "before": "Cấu trúc: 像 /跟/ 好像、跟 + Tân ngữ + 似的",
    "fix": "Cấu trúc: 像 /跟/ 好像 + Tân ngữ + 似的",
    "severity": "minor",
    "category": "formatting",
    "issue": "Lặp từ `跟` trong công thức cấu trúc."
  },
  {
    "id": "3ffe530746e14242a07c1b5695872aa7",
    "lineIndex": 6,
    "before": "/Tā shuō dé gēn zhēn de shì de, wǒ chàdiǎnr jiù xìnle./",
    "fix": "/Tā shuō de gēn zhēn de shì de, wǒ chàdiǎnr jiù xìnle./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "48a195defbc04033a836d9cb255b4c58",
    "lineIndex": 6,
    "before": "- 他们俩同时去了手。 /Tāmen liǎ tóngshí qùle shǒu./ Hai người bọn họ giơ tay cùng lúc.",
    "fix": "- 他们俩同时举了手。 /Tāmen liǎ tóngshí jǔle shǒu./ Hai người bọn họ giơ tay cùng lúc.",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Sai chữ Hán nghiêm trọng (cả pinyin theo lỗi): `去了手` (`qùle shǒu`) phải là `举了手` (`jǔle shǒu` = giơ tay)."
  },
  {
    "id": "4b1b7e9427254a51ac4a08dcc520d44b",
    "lineIndex": 11,
    "before": "- Mục đích - Thời gian - Nơi chốn - Trạng thái hoặc mức độ - đối tượng.",
    "fix": "- Mục đích - Thời gian - Nơi chốn - Đối tượng - Trạng thái hoặc mức độ.",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Sai thứ tự trạng ngữ: trạng ngữ chỉ đối tượng (给/跟/对) thường đứng trước trạng ngữ chỉ mức độ/trạng thái (vd: `对妈妈非常热情`, `给他热情地做饭`), không đứng sau mức độ."
  },
  {
    "id": "4be032332d5d483bb818b1cbfb522fb7",
    "lineIndex": 3,
    "before": "/Wǒmen xuéxiào qiánhòu gè yǒuyī jiāzhōng cānguǎn./",
    "fix": "/Wǒmen xuéxiào qiánhòu gè yǒu yī jiā Zhōngcānguǎn./",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Tách dính sai ranh giới từ: `jiāzhōng cānguǎn` dính `家` với `中` thành `家中`."
  },
  {
    "id": "4be032332d5d483bb818b1cbfb522fb7",
    "lineIndex": 4,
    "before": "/Wǒmen cūnzi qiánhòu dōu shì yùmǐ de./",
    "fix": "/Wǒmen cūnzi qiánhòu dōu shì yùmǐ dì./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai âm đa âm của `地` trong `玉米地` (ruộng ngô): phải đọc `dì` (thanh 4), không phải trợ từ `de`."
  },
  {
    "id": "5978f5b2a7b6429681234c7e45681481",
    "lineIndex": 1,
    "before": "Cấu trúc: 首先……, 其次 / 然后… +",
    "fix": "Cấu trúc: 首先……, 其次 / 然后……",
    "severity": "minor",
    "category": "formatting",
    "issue": "Thừa dấu `+` vô nghĩa ở cuối công thức cấu trúc."
  },
  {
    "id": "5b2d468e18904612b1ac016838142379",
    "lineIndex": 5,
    "before": "/Zhè háizi zhǎng dé guài kě ài de./",
    "fix": "/Zhè háizi zhǎng de guài kě'ài de./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ `de`, không phải `dé`."
  },
  {
    "id": "5bc352fead334d828aadb073ca0bdeae",
    "lineIndex": 4,
    "before": "- 在技术方面，他是专家。: Zài jìshù fāngmiàn, tā shì zhuānjiā. / Khi nói đến công nghệ, anh ấy là một chuyên gia.",
    "fix": "- 在技术方面，他是专家。 /Zài jìshù fāngmiàn, tā shì zhuānjiā./ Khi nói đến công nghệ, anh ấy là một chuyên gia.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Thiếu dấu gạch chéo `/` mở trước pinyin (dùng `: ` thay vì ` /`)."
  },
  {
    "id": "5d302b5c29984eae86875a09a5fde4c6",
    "lineIndex": 5,
    "before": "/Nǐ zǒu guòlái gēn wǒ yīqǐ zuò./",
    "fix": "/Nǐ zǒu guòlái gēn wǒ yīqǐ zuò ba./",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Pinyin bỏ sót chữ `吧` (`ba`) ở cuối câu `你走过来跟我一起坐吧。`."
  },
  {
    "id": "5e5b33588b9343e18c03e4b053711772",
    "lineIndex": 10,
    "before": "xiě dé zhème rènzhēn guò",
    "fix": "xiě de zhème rènzhēn guo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Pinyin marks structural particle 得 as 2nd tone dé (obtain) instead of neutral de; also 过 is aspect particle guo, not guò."
  },
  {
    "id": "603d1397cedf428bbbfa49ba3284736c",
    "lineIndex": 9,
    "before": "- 他既然已经同意，你就别再担心了。/Nếu anh ấy đã đồng ý rồi, thì bạn không cần lo lắng nữa.",
    "fix": "- 他既然已经同意，你就别再担心了。 /Tā jìrán yǐjīng tóngyì, nǐ jiù bié zài dānxīn le./ Nếu anh ấy đã đồng ý rồi, thì bạn không cần lo lắng nữa.",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Example line is missing /pinyin/ and has a stray slash before the Vietnamese translation."
  },
  {
    "id": "619a3a87576349c9928193372f1dcf4c",
    "lineIndex": 2,
    "before": "hái dé fùchū nǔlì.",
    "fix": "hái děi fùchū nǔlì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 meaning 'must / have to' in 还得付出努力 is pronounced děi, not dé."
  },
  {
    "id": "62fa9a16ecfd4ab289c9b1e235e36f48",
    "lineIndex": 3,
    "before": "可见他已经回来了。",
    "fix": "可见她已经回来了。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Gender pronoun mismatch: first clause uses 她 (she) and Vietnamese says 'cô ấy', but second clause uses 他 (he)."
  },
  {
    "id": "65a4bf13376d4c7687ef6892eed5452b",
    "lineIndex": 0,
    "before": "thường đi với động từ (bản thân không thể khống chế được)",
    "fix": "thường đi với động từ biểu thị hành động có chủ đích lặp lại (như 告诉, 批评, 强调…)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Incorrect rule: 一再 typically pairs with controllable/intentional repeated actions (e.g. 告诉, 批评, 强调), not uncontrollable verbs ('bản thân không thể khống chế được')."
  },
  {
    "id": "67bc35a404134797a9ac94f41f46825c",
    "lineIndex": 0,
    "before": "thường dùng để chỉ suy nghĩ hoặc đặt giả thiết về những chuyện đã xảy ra trong quá khứ.",
    "fix": "thường dùng để đưa ra suy nghĩ hoặc giả thiết về một tình huống chưa xảy ra hoặc không có thật (quá khứ, hiện tại hoặc tương lai).",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Incorrect rule: 假如……，就…… introduces general hypothetical conditions (past, present, or future), not specifically past events ('những chuyện đã xảy ra trong quá khứ'), contradicting the entry's own examples."
  },
  {
    "id": "67bc35a404134797a9ac94f41f46825c",
    "lineIndex": 3,
    "before": "chéngjī",
    "fix": "chéngjì",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "成绩 in standard Mainland/HSK Mandarin is chéngjì (4th tone), not chéngjī (1st tone)."
  },
  {
    "id": "819fc51b6c9f4901960742955a92ee89",
    "lineIndex": 3,
    "before": "zěnme yě dé huán gěi wǒ.",
    "fix": "zěnme yě děi huán gěi wǒ.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 meaning 'must' in 怎么也得 is pronounced děi, not dé (contradicts entry's own c[0] 'zěnme yě děi')."
  },
  {
    "id": "819fc51b6c9f4901960742955a92ee89",
    "lineIndex": 3,
    "before": "Tiền mày mượn tao mày, dù thế nào mày cũng phải trả.",
    "fix": "Tiền mày mượn tao, dù thế nào mày cũng phải trả.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Redundant pronoun 'mày' in Vietnamese translation."
  },
  {
    "id": "819fc51b6c9f4901960742955a92ee89",
    "lineIndex": 4,
    "before": "zěnme yě dé fùxí yīxià ba.",
    "fix": "zěnme yě děi fùxí yīxià ba.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 meaning 'must' in 怎么也得 is pronounced děi, not dé."
  },
  {
    "id": "819fc51b6c9f4901960742955a92ee89",
    "lineIndex": 5,
    "before": "xiǎoshíliǎo, dànshì nǐ zěnme yě dé lái.",
    "fix": "xiǎoshí le, dànshì nǐ zěnme yě děi lái.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Two polyphone errors: 了 particle is le (not liǎo) and 得 meaning 'must' is děi (not dé)."
  },
  {
    "id": "81d255a7783547a5a27056119787fd24",
    "lineIndex": 3,
    "before": "由于 + Nguyên nhân / Hiệu ứng，因此 / 所以",
    "fix": "由于 + Nguyên nhân / Lý do，因此 / 所以",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Mistranslated 'effect' as 'Hiệu ứng' — 由于 introduces a cause (nguyên nhân/lý do), never an effect/result."
  },
  {
    "id": "8203ade829a0409a8e881847aa1d3e11",
    "lineIndex": 5,
    "before": "piàoliang dé hěn.",
    "fix": "piàoliang de hěn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 得 in 漂亮得很 is neutral de, not 2nd tone dé."
  },
  {
    "id": "8203ade829a0409a8e881847aa1d3e11",
    "lineIndex": 5,
    "before": "Tôi có một người chị rất xinh đẹp.",
    "fix": "Tôi có một người em gái rất xinh đẹp.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "妹妹 means younger sister (em gái), not older sister (chị)."
  },
  {
    "id": "845e8ac94d534c63b8de65c805f5c520",
    "lineIndex": 0,
    "before": "rất aco.",
    "fix": "rất cao.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'rất aco' should be 'rất cao'."
  },
  {
    "id": "988ab0291d6c4f6aa1fbfd01ae53b24d",
    "lineIndex": 8,
    "before": "Wǒ běnlái shì yào cānjiā wǎnhuì de, méi xiǎngdào gǎnmàole. /Wǒ běnlái shì yào cānjiā wǎnhuì de, méixiǎngdào gǎnmào le. W ǒ b ě nl á i sh ì y à o c ā nji ā w ǎ nhu ì de, m é i xi ǎ ngd à o g ǎ nm à ole./",
    "fix": " /Wǒ běnlái shì yào cānjiā wǎnhuì de, méi xiǎngdào gǎnmào le./",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Pinyin is severely garbled: repeated three times with an unslashed copy and a spaced-out copy."
  },
  {
    "id": "98d031d7b0a84329b58b05ee6cd09bc1",
    "lineIndex": 5,
    "before": "jìn kuài",
    "fix": "jǐnkuài",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "尽快 is jǐnkuài (3rd tone jǐn), not jìn kuài (4th tone jìn); contradicts c[0]."
  },
  {
    "id": "98d031d7b0a84329b58b05ee6cd09bc1",
    "lineIndex": 6,
    "before": "jìn kuài",
    "fix": "jǐnkuài",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "尽快 is jǐnkuài (3rd tone jǐn), not jìn kuài (4th tone jìn); contradicts c[0]."
  },
  {
    "id": "98d031d7b0a84329b58b05ee6cd09bc1",
    "lineIndex": 7,
    "before": "jìn kuài",
    "fix": "jǐnkuài",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "尽快 is jǐnkuài (3rd tone jǐn), not jìn kuài (4th tone jìn); contradicts c[0]."
  },
  {
    "id": "98d031d7b0a84329b58b05ee6cd09bc1",
    "lineIndex": 8,
    "before": "Lưu ý: Không thể sử dụng trong câu cầu khiến.",
    "fix": "Lưu ý: Có thể dùng trong câu cầu khiến để thúc giục, yêu cầu (ví dụ: 请尽快回复！).",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "False note: 尽快 IS routinely used in imperative sentences (e.g. 请尽快回复!), and c[1] explicitly states it expresses urging/requesting someone to act quickly."
  },
  {
    "id": "995b8062e02d44ab94d415f92eeac200",
    "lineIndex": 8,
    "before": "zhǒng zháo",
    "fix": "zhòngzhe",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Double polyphone error: 种 meaning 'to plant' is zhòng (not zhǒng) and aspect particle 着 is zhe (not zháo)."
  },
  {
    "id": "2637759cb58c428593f53d80774a99a2",
    "lineIndex": 4,
    "before": "dádào liǎo",
    "fix": "dádào le",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 达到了 is neutral le, not liǎo."
  },
  {
    "id": "2c5bfb2de44a425baaddd830ab62e2e8",
    "lineIndex": 3,
    "before": "bệnh viên này",
    "fix": "bệnh viện này",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'bệnh viên' should be 'bệnh viện'."
  },
  {
    "id": "2c5bfb2de44a425baaddd830ab62e2e8",
    "lineIndex": 4,
    "before": "khoảng hơn mười nghìn",
    "fix": "khoảng mười nghìn",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "左右 means 'around/approximately' (more or less), not 'khoảng hơn' (more than), contradicting c[0]."
  },
  {
    "id": "2f22896403f04abfaab03c7f4b7f2bf8",
    "lineIndex": 0,
    "before": "Lượng từ “棵(kē) ”",
    "fix": "Lượng từ “颗(kē)”",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong Chinese character in explanation: uses 棵 (trees/plants) instead of 颗 (small round/grain-shaped items) matching the examples."
  },
  {
    "id": "7d090e53f93243809cd071971ecd7345",
    "lineIndex": 8,
    "before": "chéngjī",
    "fix": "chéngjì",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "成绩 in standard Mainland/HSK Mandarin is chéngjì (4th tone), not chéngjī (1st tone)."
  },
  {
    "id": "7d26c82be4f44434b484a39bf0f1027f",
    "lineIndex": 1,
    "before": "+ (的)\"",
    "fix": "+ (的)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray closing quotation mark at end of structure line."
  },
  {
    "id": "1fa2e4521da74d9bbcb49cf37c676a3e",
    "lineIndex": 2,
    "before": "fèng wánliǎo",
    "fix": "féng wán le",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Two polyphone errors: 缝 (verb 'sew') is 2nd tone féng (not 4th tone fèng 'seam') and aspect particle 了 is le (not liǎo)."
  },
  {
    "id": "1fa2e4521da74d9bbcb49cf37c676a3e",
    "lineIndex": 2,
    "before": "của chiếc váy này.",
    "fix": "của chiếc áo này.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "衣服 means clothing/shirt (chiếc áo / bộ quần áo), not 'chiếc váy' (dress/skirt = 裙子)."
  },
  {
    "id": "23579d4a7a1342bea74621d1d96f765c",
    "lineIndex": 3,
    "before": "hěn nàn xiāngxìn.",
    "fix": "hěn nán xiāngxìn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "难 meaning 'difficult' is 2nd tone nán, not 4th tone nàn (disaster/calamity)."
  },
  {
    "id": "3683fc27200d4d3dae702a6e9bff5d42",
    "lineIndex": 5,
    "before": "tiānqì tài gàn.",
    "fix": "tiānqì tài gān.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "干 meaning 'dry' is 1st tone gān, not 4th tone gàn (to do/trunk)."
  },
  {
    "id": "379072cd0bb944a881d556d38a53d6ad",
    "lineIndex": 4,
    "before": "Tôi nghĩ rằng cả thế giới đang chống lại cô ấy.",
    "fix": "Cô ấy cảm thấy cả thế giới đang chống lại mình.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong subject pronoun: 她觉得 means 'Cô ấy nghĩ/cảm thấy', not 'Tôi nghĩ rằng'."
  },
  {
    "id": "4a662cae216e433b8eddab56eb128262",
    "lineIndex": 4,
    "before": "Shíjiānguò dé zhēn kuài",
    "fix": "Shíjiān guò de zhēn kuài",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 得 in 过得真快 is neutral de, not 2nd tone dé."
  },
  {
    "id": "4a662cae216e433b8eddab56eb128262",
    "lineIndex": 4,
    "before": "树木的苹果",
    "fix": "树上的苹果",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Unnatural Chinese phrase 树木的苹果 ('tree's apples'); should be 树上的苹果."
  },
  {
    "id": "4a662cae216e433b8eddab56eb128262",
    "lineIndex": 5,
    "before": "shuìzhele.",
    "fix": "shuìzháole.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "着 in 睡着 (fall asleep) is zháo, not neutral zhe."
  },
  {
    "id": "4d010952d4e14f7dae63fe710f4e03ab",
    "lineIndex": 3,
    "before": "chéngjī",
    "fix": "chéngjì",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "成绩 in standard Mainland/HSK Mandarin is chéngjì (4th tone), not chéngjī (1st tone)."
  },
  {
    "id": "7691536b6c4a48d881b288731eb91ce9",
    "lineIndex": 3,
    "before": "biàn dé wàixiàng kāilǎng.",
    "fix": "biàn de wàixiàng kāilǎng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 得 in 变得 is neutral de, not 2nd tone dé."
  },
  {
    "id": "7691536b6c4a48d881b288731eb91ce9",
    "lineIndex": 3,
    "before": "Hóa ra trước đây anh ấy rất hướng nội",
    "fix": "Trước đây anh ấy rất hướng nội",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "原来 here means 'originally/formerly' (trước đây/ban đầu), not 'Hóa ra trước đây' (mixing two senses of 原来)."
  },
  {
    "id": "718d90125c584033a410f40181c9b1ee",
    "lineIndex": 0,
    "before": "为，做，为，当，是…",
    "fix": "为，做，当，是…",
    "severity": "minor",
    "category": "formatting",
    "issue": "Duplicate '为' in verb list."
  },
  {
    "id": "718d90125c584033a410f40181c9b1ee",
    "lineIndex": 10,
    "before": "为， 做, ，为， 当， 是…",
    "fix": "为，做，当，是…",
    "severity": "minor",
    "category": "formatting",
    "issue": "Duplicate '为' and double comma in verb list."
  },
  {
    "id": "507cd2c4057d4b46b408b21861459986",
    "lineIndex": 4,
    "before": "bù chóng yào,",
    "fix": "bù zhòngyào,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "重 in 重要 (important) is zhòng, not chóng (repeat); the same sentence correctly writes zhòngyào right after."
  },
  {
    "id": "55777d712c45457eb16f66cbf0a4825c",
    "lineIndex": 5,
    "before": "méiyǒu juédé xīngfèn hé kuàilè, xiāngfǎn, wǒ juédé yǒudiǎn er shāngxīn.",
    "fix": "méiyǒu juéde xīngfèn hé kuàilè, xiāngfǎn, wǒ juéde yǒudiǎnr shāngxīn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "觉得 is pronounced juéde (neutral de), not juédé (occurs twice in this sentence)."
  },
  {
    "id": "55fb1c3f045c458d8d9bd060220adee8",
    "lineIndex": 5,
    "before": "anh định thế nào? - 她半天不做声",
    "fix": "anh định thế nào?\n- 她半天不做声",
    "severity": "minor",
    "category": "formatting",
    "issue": "Two separate example sentences are merged onto one line."
  },
  {
    "id": "55fb1c3f045c458d8d9bd060220adee8",
    "lineIndex": 7,
    "before": "Anh không thể muốn làm gì thì làm?",
    "fix": "Anh không thể muốn làm gì thì làm.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Vietnamese translation ends with '?' even though the sentence is a statement, not a question."
  },
  {
    "id": "e34f1cc271124e9297aa5f2afc545887",
    "lineIndex": 6,
    "before": "nên mạng sao chép,",
    "fix": "lên mạng sao chép,",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'nên mạng' should be 'lên mạng'."
  },
  {
    "id": "e34f1cc271124e9297aa5f2afc545887",
    "lineIndex": 7,
    "before": "wéi le guójiā",
    "fix": "wèile guójiā",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "为了 (for/in order to) is wèile (4th tone), not wéi le (2nd tone)."
  },
  {
    "id": "f81a8d3fbad24570bf65da1007f123f5",
    "lineIndex": 2,
    "before": "người rất nghiêm.",
    "fix": "người rất nghiêm túc.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Truncated Vietnamese translation for 严肃: 'rất nghiêm.' should be 'rất nghiêm túc.'."
  },
  {
    "id": "f81a8d3fbad24570bf65da1007f123f5",
    "lineIndex": 4,
    "before": "gàn dé hěn yǐnmì",
    "fix": "gàn de hěn yǐnmì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 得 in 干得很隐秘 is neutral de, not 2nd tone dé."
  },
  {
    "id": "a3a157d696ae4730981467f3575d2a0c",
    "lineIndex": 3,
    "before": "yīn wéi rénjiā",
    "fix": "yīnwèi rénjiā",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "因为 is yīnwèi (4th tone wèi), not yīn wéi (2nd tone wéi)."
  },
  {
    "id": "a4447872bf77424da4c6301807020860",
    "lineIndex": 7,
    "before": "vậy thông tin nội bộ của công ty anh sẽ không được làm lộ .",
    "fix": "vậy thông tin nội bộ của công ty không tiện tiết lộ cho anh nữa.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong meaning/agent reversal: '公司的内部信息就不方便再给你透露了' means it is not convenient to disclose company info TO you anymore, not that you are forbidden from leaking it."
  },
  {
    "id": "a8608607a5124d4c9ed52e81efe8ab7f",
    "lineIndex": 3,
    "before": "biàn dé miáotiáo le",
    "fix": "biàn de miáotiáo le",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 得 in 变得苗条了 is neutral de, not 2nd tone dé."
  },
  {
    "id": "ae15291db5ec4045a051037b13703691",
    "lineIndex": 3,
    "before": "lời anh ta nói.",
    "fix": "lời cô ta nói.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Pronoun mismatch: Chinese uses 她 (she), Vietnamese translates 'anh ta' (he)."
  },
  {
    "id": "ae6343f99c7f4a65ae0e9210a094ddea",
    "lineIndex": 0,
    "before": "biểu đạt quan hệ nhân quả, mệnh đề phụ giải thích nguyên nhân, mệnh đề chính biểu đạt kết quả.",
    "fix": "biểu đạt quan hệ nhượng bộ giả thiết, mệnh đề phụ nêu tình huống giả định, mệnh đề chính nêu kết quả không thay đổi.",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong grammatical relation: 即使……也…… expresses concession (nhượng bộ / giả thiết nhượng bộ), not cause-and-effect (quan hệ nhân quả)."
  },
  {
    "id": "ae6343f99c7f4a65ae0e9210a094ddea",
    "lineIndex": 3,
    "before": "đều là bên trên cả.",
    "fix": "đều là ghế ở rìa / bên cạnh cả.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong translation: 边儿上的 means side/edge seats (ở rìa / bên cạnh), not 'bên trên' (above/on top)."
  },
  {
    "id": "b4e137555c10462db96ac22d2c8dd0e1",
    "lineIndex": 10,
    "before": "无论天气多槽糕，我都坚持去跑步。 /Wúlùn tiānqì duō cáo gāo, wǒ dōu jiānchí qù pǎobù./",
    "fix": "无论天气多糟糕，我都坚持去跑步。 /Wúlùn tiānqì duō zāogāo, wǒ dōu jiānchí qù pǎobù./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character and pinyin: 槽糕 (cáo gāo) should be 糟糕 (zāogāo, terrible/bad)."
  },
  {
    "id": "b4e137555c10462db96ac22d2c8dd0e1",
    "lineIndex": 10,
    "before": "Cho dù thời tiết có ra sao,",
    "fix": "Cho dù thời tiết có tồi tệ đến đâu,",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Translation drops the meaning of 糟糕 ('tồi tệ')."
  },
  {
    "id": "fa4b28140eee4077a7d2312af1ea72d7",
    "lineIndex": 8,
    "before": "- 老师评评我们不努力学习。 /Lǎoshī píng píng wǒmen bù nǔlì xuéxí./ Giáo viên nhận xét rằng chúng tôi không học tập chăm chỉ.",
    "fix": "- 老师批评我们不努力学习。 /Lǎoshī pīpíng wǒmen bù nǔlì xuéxí./ Giáo viên phê bình chúng tôi không học tập chăm chỉ.",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Typo character/pinyin/translation: 评评 (píng píng) should be 批评 (pīpíng, criticize), matching kw and c[10]."
  },
  {
    "id": "034be2ee45534e9198d8969a30200e86",
    "lineIndex": 0,
    "before": "có nghĩa là hơn nữa.",
    "fix": "có nghĩa là đồng thời, cùng lúc (hơn nữa).",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Incomplete definition: 同时 primarily means 'đồng thời, cùng lúc' (as well as 'hơn nữa'), not just 'hơn nữa'."
  },
  {
    "id": "0441d1daeec24b6fa24c323a91f1e431",
    "lineIndex": 7,
    "before": "1. Câu phức đẳng lập(Câu phức đẳng lập)",
    "fix": "1. Câu phức đẳng lập (并列复句)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Chinese name inside parentheses was overwritten with duplicate Vietnamese."
  },
  {
    "id": "0441d1daeec24b6fa24c323a91f1e431",
    "lineIndex": 8,
    "before": "1. Câu phức tiếp nối (Câu phức tiếp nối)",
    "fix": "1. Câu phức tiếp nối (承接复句)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Chinese name inside parentheses was overwritten with duplicate Vietnamese."
  },
  {
    "id": "0441d1daeec24b6fa24c323a91f1e431",
    "lineIndex": 9,
    "before": "1. Câu phức tăng tiến (Câu phức tăng tiến)",
    "fix": "1. Câu phức tăng tiến (递进复句)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Chinese name inside parentheses was overwritten with duplicate Vietnamese."
  },
  {
    "id": "0441d1daeec24b6fa24c323a91f1e431",
    "lineIndex": 10,
    "before": "1. Câu phức lựa chọn (Câu phức lựa chọn)",
    "fix": "1. Câu phức lựa chọn (选择复句)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Chinese name inside parentheses was overwritten with duplicate Vietnamese."
  },
  {
    "id": "0441d1daeec24b6fa24c323a91f1e431",
    "lineIndex": 12,
    "before": "2. Câu phức chuyển ngoặt (Câu phức chuyển ngoặt)",
    "fix": "2. Câu phức chuyển ngoặt (转折复句)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Chinese name inside parentheses was overwritten with duplicate Vietnamese."
  },
  {
    "id": "0441d1daeec24b6fa24c323a91f1e431",
    "lineIndex": 13,
    "before": "2. Câu phức nhượng bộ ( Câu phức nhượng bộ)",
    "fix": "2. Câu phức nhượng bộ (让步复句)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Chinese name inside parentheses was overwritten with duplicate Vietnamese."
  },
  {
    "id": "0441d1daeec24b6fa24c323a91f1e431",
    "lineIndex": 14,
    "before": "2. Câu phức mục đích ( Câu phức mục đích)",
    "fix": "2. Câu phức mục đích (目的复句)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Chinese name inside parentheses was overwritten with duplicate Vietnamese."
  },
  {
    "id": "0441d1daeec24b6fa24c323a91f1e431",
    "lineIndex": 15,
    "before": "2. Câu phức giả thiết (Câu phức giả thiết)",
    "fix": "2. Câu phức giả thiết (假设复句)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Chinese name inside parentheses was overwritten with duplicate Vietnamese."
  },
  {
    "id": "0441d1daeec24b6fa24c323a91f1e431",
    "lineIndex": 16,
    "before": "2. Câu phức điều kiện ( Câu phức điều kiện)",
    "fix": "2. Câu phức điều kiện (条件复句)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Chinese name inside parentheses was overwritten with duplicate Vietnamese."
  },
  {
    "id": "0441d1daeec24b6fa24c323a91f1e431",
    "lineIndex": 17,
    "before": "2. Câu phức nhân quả ( Câu phức nhân quả)",
    "fix": "2. Câu phức nhân quả (因果复句)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Chinese name inside parentheses was overwritten with duplicate Vietnamese."
  },
  {
    "id": "059e83e169044a7fa0cf941df78cfe96",
    "lineIndex": 16,
    "before": "- 他们谁都不说话谁。 /Tāmen shéi dōu bù shuōhuà shéi./",
    "fix": "- 他们谁都不理谁。 /Tāmen shéi dōu bù lǐ shéi./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Ungrammatical Chinese: 说话 is a separable verb and cannot take a direct object 谁. Use a transitive verb like 理 to fit the pattern '谁 + 都/也 + 不 + V + 谁'."
  },
  {
    "id": "067ff05ca82a48b9bfafe8edcf5285b1",
    "lineIndex": 3,
    "before": "shí fèn",
    "fix": "shífēn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "分 in 十分 (extremely) is 1st tone fēn, not 4th tone fèn; c[4] and c[5] write shífēn."
  },
  {
    "id": "067ff05ca82a48b9bfafe8edcf5285b1",
    "lineIndex": 4,
    "before": "讲的十分清楚",
    "fix": "讲得十分清楚",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Wrong structural particle before degree complement: 讲的十分清楚 should be 讲得十分清楚."
  },
  {
    "id": "8e6f5ad49d7e4fb1812bd52ed2bb9500",
    "lineIndex": 4,
    "before": "bù míngbái dì dìfāng",
    "fix": "bù míngbái de dìfāng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 in 不明白的地方 is neutral de, not 4th tone dì."
  },
  {
    "id": "8e6f5ad49d7e4fb1812bd52ed2bb9500",
    "lineIndex": 5,
    "before": "gè er zi lái",
    "fix": "gè érzi lái",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Missing tone mark on 儿子: should be érzi, not er zi."
  },
  {
    "id": "952df24ff1224ca7845e342c19ada33e",
    "lineIndex": 3,
    "before": "Thường thì báo sẽ được đặt nhiều vào giai đoạn mới xuất bản.",
    "fix": "Nói chung, tạp chí được xuất bản định kỳ.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Completely wrong translation: 杂志定时出版 means magazines are published on a regular schedule, not 'newspapers are ordered heavily when newly published'."
  },
  {
    "id": "952df24ff1224ca7845e342c19ada33e",
    "lineIndex": 4,
    "before": "yīng yŭ",
    "fix": "yīngyǔ",
    "severity": "minor",
    "category": "formatting",
    "issue": "Non-pinyin breve character 'ŭ' (U+016D) used instead of caron 'ǔ' (U+01D4) in yīng yǔ."
  },
  {
    "id": "7863d91d1ea046d684fc9e621d504390",
    "lineIndex": 8,
    "before": "Khi 相反 làm bổ ngữ cho danh từ",
    "fix": "Khi 相反 làm định ngữ cho danh từ",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "Terminology error: a modifier before a noun is an attribute (định ngữ), not a complement (bổ ngữ)."
  },
  {
    "id": "8773d85f5e5449078119ef65b46eed09",
    "lineIndex": 0,
    "before": "cách nhìn khách quan của cá nhân.",
    "fix": "cách nhìn chủ quan của cá nhân.",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "Contradictory phrasing: a personal viewpoint is subjective (chủ quan), not objective (khách quan)."
  },
  {
    "id": "8773d85f5e5449078119ef65b46eed09",
    "lineIndex": 7,
    "before": "nǐ bù láile,",
    "fix": "nǐ bù lái,",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Pinyin has extra 'le' not present in the Chinese sentence 你不来."
  },
  {
    "id": "bb88638de95d47be8aa34d5b2422019e",
    "lineIndex": 3,
    "before": "- 按照+ Động từ + Câu",
    "fix": "- 按照 + Cụm danh từ/mệnh đề tiêu chuẩn + Câu",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "Preposition 按照 normally takes a noun phrase/standard (or nominalized clause), not a bare verb."
  },
  {
    "id": "bb88638de95d47be8aa34d5b2422019e",
    "lineIndex": 7,
    "before": "hái chà dé yuǎn.",
    "fix": "hái chà de yuǎn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 得 in 差得远 is neutral de, not 2nd tone dé."
  },
  {
    "id": "bded1229766a4da78bbe5d874aa774c9",
    "lineIndex": 2,
    "before": "phải đừng trước",
    "fix": "phải đứng trước",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'đừng trước' should be 'đứng trước'."
  },
  {
    "id": "bded1229766a4da78bbe5d874aa774c9",
    "lineIndex": 3,
    "before": "khác nhau ở chỗ\"",
    "fix": "khác nhau ở chỗ:",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray closing quotation mark at end of line."
  },
  {
    "id": "bded1229766a4da78bbe5d874aa774c9",
    "lineIndex": 5,
    "before": "- 无论……，也 + (Chỉ hình thức phủ định)",
    "fix": "- 无论……，也 + (thường dùng dạng phủ định, nhưng cũng dùng được dạng khẳng định với 要/会/能)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Overstated/incorrect rule: 无论……，也…… can also be used in affirmative sentences (especially with 要/会/能, e.g. 无论你去哪儿，他也要跟着 is grammatical Chinese, not wrong)."
  },
  {
    "id": "bded1229766a4da78bbe5d874aa774c9",
    "lineIndex": 7,
    "before": "nǎér",
    "fix": "nǎr",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Erhua 哪儿 is nǎr, not nǎér."
  },
  {
    "id": "bded1229766a4da78bbe5d874aa774c9",
    "lineIndex": 8,
    "before": "- 无论你去哪儿，他都要跟着。(Đúng)",
    "fix": "- 无论你去哪儿，他都要跟着。 /Wúlùn nǐ qù nǎr, tā dōu yào gēnzhe./ Bất kể bạn đi đâu, anh ta đều đi theo. (Đúng)",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Full example sentence is missing /pinyin/ and Vietnamese translation."
  },
  {
    "id": "3e44c17ca0544def9378e4e78bca3824",
    "lineIndex": 0,
    "before": "c1. Mang nghĩa: kí tên; ký; chữ ký",
    "fix": "1. Mang nghĩa: kí tên; ký; chữ ký",
    "severity": "major",
    "category": "formatting",
    "issue": "Stray prefix 'c1.' on the first numbered section instead of '1.'."
  },
  {
    "id": "3e44c17ca0544def9378e4e78bca3824",
    "lineIndex": 15,
    "before": "Dự luật sẽ không có hiệu lực cho đến khi người lãnh đạo ký tên vào.",
    "fix": "Hóa đơn sẽ không có hiệu lực cho đến khi người lãnh đạo ký tên vào.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "'账单' means 'hóa đơn' (bill/invoice), mistranslated as 'Dự luật' (legislative bill) from English ambiguity."
  },
  {
    "id": "3e44c17ca0544def9378e4e78bca3824",
    "lineIndex": 21,
    "before": "mǎnyì dì xiàole.",
    "fix": "mǎnyì de xiàole.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Adverbial particle '地' in '满意地笑了' must be pronounced neutral tone 'de', not 'dì'."
  },
  {
    "id": "3e44c17ca0544def9378e4e78bca3824",
    "lineIndex": 22,
    "before": "Đoản ngữ đố lượng",
    "fix": "Đoản ngữ số lượng",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'đố lượng' should be 'số lượng'."
  },
  {
    "id": "9dc3ee068eb048f4b57c37a23ee1922b",
    "lineIndex": 3,
    "before": "- 微风吹过，花瓣纷纷飘落了下来。 /Wéifēng chuīguò, huābàn fēnfēn piāoluòle xiàlái./ Gió thổi qua, cánh hoa lả tả rơi xuống.",
    "fix": "- 台下观众议论纷纷。 /Táixià guānzhòng yìlùn fēnfēn./ Khán giả dưới sân khấu bàn tán xôn xao.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Example uses adverbial '纷纷 + 飘落' (point 2) instead of the formula 'Động từ / Tính từ + 纷纷' stated in line 1."
  },
  {
    "id": "9dc3ee068eb048f4b57c37a23ee1922b",
    "lineIndex": 8,
    "before": "也纷纷的寻找筑巢的稻草去了。",
    "fix": "也纷纷地寻找筑巢的稻草去了。",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Adverbial modifier before verb '寻找' should use '地', not '的'."
  },
  {
    "id": "9f31e2a10b3c4b27b124d8c2bc8397dc",
    "lineIndex": 4,
    "before": "留下了眼泪。",
    "fix": "流下了眼泪。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong homophone character: '留下' means 'leave behind'; shedding tears is '流下' (flow down)."
  },
  {
    "id": "9f4a7eaa57ff4f00b98d3c77e833f947",
    "lineIndex": 8,
    "before": "Tội bị mẹ mắng một trận.",
    "fix": "Tôi bị mẹ mắng một trận.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'Tội' should be 'Tôi'."
  },
  {
    "id": "9f4a7eaa57ff4f00b98d3c77e833f947",
    "lineIndex": 13,
    "before": "xem Câu chữ 被 (1).",
    "fix": "xem Câu bị động (2) / Câu chữ 被 (2).",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "Entry itself is Câu bị động (1), yet directs learners to see 'Câu chữ 被 (1)'."
  },
  {
    "id": "9ff3f8dffc2f446684d8fc2ae87b7927",
    "lineIndex": 0,
    "before": "để cường điệu tại sao lại không …",
    "fix": "để nhấn mạnh \"dù thế nào cũng không… / không thể nào…\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong meaning explanation: '怎么都/也 + 不/没' expresses 'no matter how, not', not 'why not'."
  },
  {
    "id": "9ff3f8dffc2f446684d8fc2ae87b7927",
    "lineIndex": 2,
    "before": "Sao cô ấy lại không nghĩ đến thất bại của mình nhỉ.",
    "fix": "Cô ấy dù thế nào cũng không ngờ đến thất bại của mình.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Translation turns a declarative emphatic sentence into a rhetorical 'why not?' question, corrupting the grammar meaning."
  },
  {
    "id": "9ff3f8dffc2f446684d8fc2ae87b7927",
    "lineIndex": 3,
    "before": "Anh ta sao lại không đoán được ai đến thăm mình.",
    "fix": "Anh ta có nghĩ thế nào cũng không đoán ra được ai sẽ đến thăm mình.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Translation turns an emphatic negative statement into a 'why not?' question."
  },
  {
    "id": "a2a338dda5d9499b8da908ef12919e9e",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'dộng' should be 'động'."
  },
  {
    "id": "a2a338dda5d9499b8da908ef12919e9e",
    "lineIndex": 3,
    "before": "Chúng ta cần một nắm chắc được chiến thắng trong cuộc khiêu chiến.",
    "fix": "Chúng ta cần một thử thách mà mình nắm chắc phần thắng.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Garbled Vietnamese ('một nắm chắc được chiến thắng'). Also note '有把握的挑战' is attributive ('的' + noun) rather than '有把握 + Động từ'."
  },
  {
    "id": "a2a338dda5d9499b8da908ef12919e9e",
    "lineIndex": 4,
    "before": "我没有把握这件事所以没有做。 /Wǒ méiyǒu bǎwò zhè jiàn shì suǒyǐ méiyǒu zuò./",
    "fix": "我对这件事没有把握，所以没有做。 /Wǒ duì zhè jiàn shì méiyǒu bǎwò, suǒyǐ méiyǒu zuò./",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Ungrammatical Chinese: '有把握' cannot take a noun object directly ('没有把握这件事'); requires '对…没有把握' or '没有把握 + Verb' ('没有把握做好这件事')."
  },
  {
    "id": "aa64492e01914c67a7c3c549931f2be3",
    "lineIndex": 2,
    "before": "đến mực khiến người ta cảm thấy đau tim",
    "fix": "đến mức khiến người ta cảm thấy đau tim",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'đến mực' should be 'đến mức'."
  },
  {
    "id": "a775f759309a4c239af68029c6438ace",
    "lineIndex": 6,
    "before": "đến mực khiến người ta cảm thấy đau tim",
    "fix": "đến mức khiến người ta cảm thấy đau tim",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'đến mực' should be 'đến mức'."
  },
  {
    "id": "b094b66ff2ee42109399715a76587b6e",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'dộng' should be 'động'."
  },
  {
    "id": "b18010d1f40b4cc58e4a5be760c9e8ad",
    "lineIndex": 2,
    "before": "Lơi của ông chủ",
    "fix": "Lời của ông chủ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'Lơi' should be 'Lời'."
  },
  {
    "id": "c502b4a84b59420eb70880a55f4c1e30",
    "lineIndex": 5,
    "before": "zhǒngzhe sháoyào huā, júhuā, jià zhú táo",
    "fix": "zhòngzhe sháoyào huā, júhuā, jiāzhútáo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Two tone errors: verb '种着' (planted with) is 'zhòngzhe' (not 'zhǒngzhe'), and '夹竹桃' (oleander) is 'jiāzhútáo' (not 'jià zhú táo')."
  },
  {
    "id": "c543b68c5f3246569f23b84064873d31",
    "lineIndex": 5,
    "before": "bù zhòng yòng de rén.",
    "fix": "bù zhōngyòng de rén.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "In Mainland Mandarin, '中用' (useful) is 'zhōngyòng' (1st tone), not 'zhòng yòng'."
  },
  {
    "id": "09d4dd001afa4fbfbc3a78df3791d53b",
    "lineIndex": 3,
    "before": "không chì hoãn nữa.",
    "fix": "không trì hoãn nữa.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'chì hoãn' should be 'trì hoãn'."
  },
  {
    "id": "c957c7a4f4194bfb847af1042b94b837",
    "lineIndex": 2,
    "before": "Xem con thành thật như vậy,",
    "fix": "Nể tình con chăm chỉ như vậy,",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "'认真' means 'chăm chỉ / nghiêm túc' (diligent/serious), not 'thành thật' (honest)."
  },
  {
    "id": "c957c7a4f4194bfb847af1042b94b837",
    "lineIndex": 3,
    "before": "/Kàn zài nǐ shì chūfàn de,",
    "fix": "/Kàn nǐ shì chūfàn de,",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin contains extra 'zài' not present in the Chinese sentence '看你是初犯的'."
  },
  {
    "id": "191aad81a1df46b89d5262a252136d92",
    "lineIndex": 2,
    "before": "中国东临承平洋。 /Zhōngguó dōng lín chéngpíng yáng./",
    "fix": "中国东临太平洋。 /Zhōngguó dōng lín Tàipíngyáng./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong Chinese character and pinyin: '承平洋' ('chéngpíng yáng') instead of '太平洋' ('Tàipíngyáng', Pacific Ocean)."
  },
  {
    "id": "16de40dbfabb4cdfb8946cfc5c02726b",
    "lineIndex": 3,
    "before": "赵先生打心理感激",
    "fix": "赵先生打心里感激",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese character: '打心理' (psychology) instead of '打心里' (from the bottom of one's heart)."
  },
  {
    "id": "16de40dbfabb4cdfb8946cfc5c02726b",
    "lineIndex": 4,
    "before": "zhǒng shù, zhǒng yīgè xīngqī/",
    "fix": "zhòng shù, zhòng yīgè xīngqī./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Verb '种' (to plant trees) is 4th tone 'zhòng' in both places, not 3rd tone 'zhǒng'. Also missing trailing period inside pinyin slashes."
  },
  {
    "id": "179d631fff274b7eb5bebbd4797c420a",
    "lineIndex": 0,
    "before": "Động từ\"勤奋 (qínfèn)\"",
    "fix": "Tính từ \"勤奋 (qínfèn)\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "'勤奋' is misclassified as a verb instead of an adjective."
  },
  {
    "id": "179d631fff274b7eb5bebbd4797c420a",
    "lineIndex": 5,
    "before": "hào xuéshēng.",
    "fix": "hǎo xuéshēng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "'好学生' (good student) is 'hǎo xuéshēng' (3rd tone), not 'hào xuéshēng' (4th tone 'fond of')."
  },
  {
    "id": "1ac459bfa0a24bf29019943c9e336a62",
    "lineIndex": 6,
    "before": "/“Ba líng Hòu”men",
    "fix": "/“Bālínghòu”men",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Missing tone mark on 'Ba' (should be 'Bā') and erratic capitalization/spacing in '“Ba líng Hòu”'."
  },
  {
    "id": "1b2c1e0c446e4a83a4895731dc9a329c",
    "lineIndex": 3,
    "before": "So với mấy chục năm,",
    "fix": "So với mấy chục năm trước,",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Missing 'trước' for '几十年前'."
  },
  {
    "id": "1c496f43beb84581b178bcda39e3a7c4",
    "lineIndex": 0,
    "before": "Động từ \"好 (hǎo)\"",
    "fix": "Phó từ \"好 (hǎo)\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "'好' in this purpose construction (= 便于) is an adverb, not a verb."
  },
  {
    "id": "24b46775f2d44174b02e9172a49a8167",
    "lineIndex": 3,
    "before": "(láo xược, nhiều chuyện, …)",
    "fix": "(lải nhải, nhiều lời, …)",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "'唠叨' means 'lải nhải, cằn nhằn' (nagging/garrulous), not 'láo xược' (insolent/rude)."
  },
  {
    "id": "24b46775f2d44174b02e9172a49a8167",
    "lineIndex": 7,
    "before": "\"Để đó đi, không cần… (làm gì đó). \"",
    "fix": "\"Không (làm gì đó) thì thôi!\"",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "'不 + V + 就算了' means 'if not V, then forget it' (e.g., 你不去就算了), not 'Để đó đi, không cần…'."
  },
  {
    "id": "4efd652d8c214365a9b12649777379ac",
    "lineIndex": 5,
    "before": "biểu thị nghi ngờ đối phương nhất định đã làm ra hành động gì đó.",
    "fix": "biểu thị sự nghi ngờ hoặc không tin đối phương có thể làm ra hành động gì đó.",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "'你不会……吧?' expresses disbelief/doubt that someone did something, not certainty that they definitely did ('nhất định đã làm')."
  },
  {
    "id": "ccc9e871f60c41fa8ed11299de09bef0",
    "lineIndex": 7,
    "before": "yīhuǐr.",
    "fix": "yīhuìr.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "In Mainland Mandarin (HSK), '一会儿' is 'yīhuìr' (4th tone), not 'yīhuǐr'."
  },
  {
    "id": "bf6a22e220304cbcbde3b39c5ea164ae",
    "lineIndex": 3,
    "before": "biểu thị sự không chịu đựng nổi tình hình hiện tại và muốn tìm một cách thoải mái hơn, thường sử dụng khi ai đó đang làm gì đó mà cảm thấy không thoải mái, không kiên nhẫn và muốn thay đổi hoàn cảnh.",
    "fix": "biểu thị sự bực bội, mất kiên nhẫn, muốn đuổi đối phương đi chỗ khác để khỏi làm phiền.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "'一边待着去 (凉快去)' tells the other person to go away / stop bothering you, not that the speaker wants to find a more comfortable way or change the situation."
  },
  {
    "id": "d29a6829471f4c1993265d754c9ba5f0",
    "lineIndex": 3,
    "before": "bù hǎo hào xuéxí.",
    "fix": "bù hǎohǎo xuéxí.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "'好好学习' is pronounced 'hǎohǎo' (or 'hǎohāo'), not 'hǎo hào' (4th tone 'hào')."
  },
  {
    "id": "d3de9f609d88499792bf1281dab40108",
    "lineIndex": 6,
    "before": "ér biàn dé zìyóu.",
    "fix": "ér biànde zìyóu.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Resultative '得' in '变得' is neutral tone 'de', not 'dé'."
  },
  {
    "id": "d3de9f609d88499792bf1281dab40108",
    "lineIndex": 7,
    "before": "YuēNán",
    "fix": "Yuènán",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "'越南' (Vietnam) is 'Yuènán' (4th tone 'Yuè', lowercase 'n'), not 'YuēNán' (1st tone 'Yuē')."
  },
  {
    "id": "d3de9f609d88499792bf1281dab40108",
    "lineIndex": 9,
    "before": "ô nhiễm khi ở thành phố Hồ Chí Minh",
    "fix": "ô nhiễm không khí ở thành phố Hồ Chí Minh",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'ô nhiễm khi' should be 'ô nhiễm không khí'."
  },
  {
    "id": "d3de9f609d88499792bf1281dab40108",
    "lineIndex": 12,
    "before": "成为擅长最热销的商品。 /Suízhe dōngtiān de dàolái, miányī hé yǔróngfú chéngwéi shàncháng zuì rè xiāo de shāngpǐn./",
    "fix": "成为商场最热销的商品。 /Suízhe dōngtiān de dàolái, miányī hé yǔróngfú chéngwéi shāngchǎng zuì rè xiāo de shāngpǐn./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong Chinese character and pinyin: '擅长' ('shàncháng', good at) instead of '商场' ('shāngchǎng', shopping mall)."
  },
  {
    "id": "d3de9f609d88499792bf1281dab40108",
    "lineIndex": 13,
    "before": "fǎ zhǎn,",
    "fix": "fāzhǎn,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "'发展' is 'fāzhǎn' (1st tone 'fā'), not 'fǎ zhǎn' (3rd tone 'fǎ')."
  },
  {
    "id": "d8bec50571f1461f9f36ab1cb42973f2",
    "lineIndex": 3,
    "before": "Tướng quân ta đã thưởng công sai, tiểu nhân nào dám nhận!",
    "fix": "Tướng quân đại nhân quá khen rồi, tiểu nhân thật không dám nhận!",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "'谬奖了' means 'quá khen rồi' (flattered/undeservedly praised), not 'đã thưởng công sai' (rewarded wrongly)."
  },
  {
    "id": "dad3d0172729468cb71fac5986ec1ecc",
    "lineIndex": 4,
    "before": "bàodào dé zhème",
    "fix": "bàodào de zhème",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle '得' in '报道得' must be neutral tone 'de', not 'dé'."
  },
  {
    "id": "dad3d0172729468cb71fac5986ec1ecc",
    "lineIndex": 5,
    "before": "một bản báo cáo giải quyết vấn đề phiến diện.",
    "fix": "một phương án giải quyết vấn đề phiến diện.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "'解决方案' means 'giải pháp / phương án giải quyết' (solution), not 'bản báo cáo' (report)."
  },
  {
    "id": "dbf8801716b24bbd98bd7a0f1be77efd",
    "lineIndex": 2,
    "before": "qì dé wǒ kū",
    "fix": "qì de wǒ kū",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle '得' in '气得我' must be neutral tone 'de', not 'dé'."
  },
  {
    "id": "dc293a4bdc624e32ac0e165c38a4edee",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'dộng' should be 'động'."
  },
  {
    "id": "dc293a4bdc624e32ac0e165c38a4edee",
    "lineIndex": 4,
    "before": "我没比她那么有自信去做这件事。 /Wǒ méi bǐ tā nàme yǒu zìxìn qù zuò zhè jiàn shì./",
    "fix": "我没有她那么有信心去做这件事。 /Wǒ méiyǒu tā nàme yǒu xìnxīn qù zuò zhè jiàn shì./",
    "severity": "minor",
    "category": "example_mismatch",
    "issue": "Target pattern is '(没)有信心', but example uses unnatural '没比她那么有自信'."
  },
  {
    "id": "e319a3fe7c264547a67511f229da07b9",
    "lineIndex": 4,
    "before": "/bǐcǐ liáojiě/",
    "fix": "/bǐcǐ liǎojiě/",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "'了解' is 'liǎojiě' (3rd tone 'liǎo'), not 'liáojiě' (2nd tone)."
  },
  {
    "id": "e6093827e4384feab0949ca8fe04864d",
    "lineIndex": 2,
    "before": "cố gắng phấn,",
    "fix": "cố gắng phấn đấu,",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Missing word 'đấu' in Vietnamese ('phấn đấu' for '奋斗')."
  },
  {
    "id": "e6093827e4384feab0949ca8fe04864d",
    "lineIndex": 3,
    "before": "就现在就去，否则为时已晚。 /Wǒmen gǎnkuài xíngdòng, jiù xiànzài jiù qù, fǒuzé wéi shí yǐ wǎn./ Chúng ta phải mau chóng hành động thì hiện tại phải đi luôn, nếu không thì quá muộn.",
    "fix": "现在就去，否则为时已晚。 /Wǒmen gǎnkuài xíngdòng, xiànzài jiù qù, fǒuzé wéi shí yǐ wǎn./ Chúng ta mau chóng hành động, bây giờ đi luôn, nếu không thì quá muộn.",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Duplicated/garbled '就' in '就现在就去' (also echoed as awkward 'thì hiện tại phải đi luôn' in Vietnamese)."
  },
  {
    "id": "e8711f191f21493089e3fd23e99fcf8d",
    "lineIndex": 4,
    "before": "qīnshǒu wéi wǒ zuò de.",
    "fix": "qīnshǒu wèi wǒ zuò de.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Preposition '为' in '为我' (for me) is 4th tone 'wèi', not 2nd tone 'wéi'."
  },
  {
    "id": "e8711f191f21493089e3fd23e99fcf8d",
    "lineIndex": 5,
    "before": "qīnshǒu zhǒng de.",
    "fix": "qīnshǒu zhòng de.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Verb '种' (to plant) is 4th tone 'zhòng', not 3rd tone 'zhǒng'."
  },
  {
    "id": "ea53d753a55542a298f757cdf37686ac",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'dộng' should be 'động'."
  },
  {
    "id": "f09c2662c15c4dd6867d2f54b489b0f7",
    "lineIndex": 14,
    "before": "gǎndòng dé kū qǐlái.",
    "fix": "gǎndòng de kū qǐlái.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle '得' in '感动得哭起来' must be neutral tone 'de', not 'dé'."
  },
  {
    "id": "fe2488381fd04889bf19c441ed4ba69c",
    "lineIndex": 11,
    "before": "shuō dé bùcuò,",
    "fix": "shuō de bùcuò,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle '得' in '说得不错' must be neutral tone 'de', not 'dé'."
  },
  {
    "id": "feb01ad83a0f455298427844a476eba1",
    "lineIndex": 2,
    "before": "加上基礎也差，",
    "fix": "加上基础也差，",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Traditional Chinese characters '基礎' mixed into a Simplified Chinese sentence; should be '基础'."
  },
  {
    "id": "feb01ad83a0f455298427844a476eba1",
    "lineIndex": 3,
    "before": "- 她往咖啡里加上奶油和糖。 /Tā wǎng kāfēi lǐjiā shàng nǎiyóu hé táng./ Cô ấy thêm kem và đường vào cà phê.",
    "fix": "- 外面下雨了，加上天黑，路很难走。 /Wàimiàn xiàyǔle, jiāshàng tiān hēi, lù hěn nán zǒu./ Bên ngoài trời mưa rồi, cộng thêm trời tối, đường rất khó đi.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Entry teaches conjunction '加上' (moreover), but '往咖啡里加上' uses verb + complement '加+上' ('add into'). Also has spacing error 'lǐjiā shàng'."
  },
  {
    "id": "c2c143ce3ebc45358115f9ed4f8721b9",
    "lineIndex": 2,
    "before": "tígōng bàogào.",
    "fix": "tíjiāo bàogào.",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Wrong pinyin word: sentence says '提交' ('tíjiāo', submit), not 'tígōng' ('提供', provide)."
  },
  {
    "id": "ca10241226cf4561bfd2bb534082a7b2",
    "lineIndex": 3,
    "before": "yǒu mèngxiǎng dì dìfāng.",
    "fix": "yǒu mèngxiǎng de dìfāng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle '的' before '地方' must be neutral tone 'de', not 'dì'."
  },
  {
    "id": "ccda3d20ba3e47cba9b0090e511f9320",
    "lineIndex": 0,
    "before": "một quyến sách",
    "fix": "một quyển sách",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'quyến sách' should be 'quyển sách'."
  },
  {
    "id": "d4710ed26b724f1b841b343aa2e8d33f",
    "lineIndex": 4,
    "before": "zǒu dé zhème yuǎn.",
    "fix": "zǒu de zhème yuǎn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle '得' in '走得这么远' must be neutral tone 'de', not 'dé'."
  },
  {
    "id": "de92efcbc78c47038eb2feb1fb914148",
    "lineIndex": 4,
    "before": "他撞见一堵墙。 /Tā zhuàngjiàn yī dǔ qiáng./",
    "fix": "他撞上一堵墙。 /Tā zhuàngshàng yī dǔ qiáng./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong verb complement: '撞见' means 'bump into / happen to see someone', not 'collide with a wall' ('撞上' or '撞到')."
  },
  {
    "id": "df6723e9d5664adda6d4127c022b840c",
    "lineIndex": 0,
    "before": "biể̀u thị việc làm và kết quả chưa tương ứng.",
    "fix": "biểu thị hai sự việc/phương diện tách biệt nhau (cái nào ra cái nấy, không trộn lẫn).",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "'X归X，Y归Y' means keeping X and Y separate ('X is X, Y is Y'), not 'actions and results not matching'. Also contains combining diacritic glitch in 'biể̀u'."
  },
  {
    "id": "df6723e9d5664adda6d4127c022b840c",
    "lineIndex": 4,
    "before": "/Yǒu guī péngyǒu,",
    "fix": "/Péngyǒu guī péngyǒu,",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin dropped 'péng' from '朋友归朋友', rendering 'Yǒu guī péngyǒu'."
  },
  {
    "id": "007785b01bf843b9b7729136e2d59881",
    "lineIndex": 5,
    "before": "Sài Gòn là nơi mà chúng tôi đã khao khát đến thăm từ lâu.",
    "fix": "Tangier là nơi mà chúng tôi đã khao khát đến thăm từ lâu.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "'丹吉尔' is Tangier (Morocco), completely mistranslated as 'Sài Gòn' (西贡)."
  },
  {
    "id": "007785b01bf843b9b7729136e2d59881",
    "lineIndex": 5,
    "before": "xiàngwǎng yǐ jiǔ dì dìfāng.",
    "fix": "xiàngwǎng yǐ jiǔ de dìfāng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle '的' before '地方' must be neutral tone 'de', not 'dì'."
  },
  {
    "id": "0274d4cbd7144a099195e5fcc115b4af",
    "lineIndex": 6,
    "before": "Hay là tôi không đi đến đó nữa.",
    "fix": "Nếu không thì tôi sẽ không đi đến đó đâu.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "In '要不然我是不会去那的。', '要不然' means 'otherwise' (nếu không thì), not 'or else let's' (hay là)."
  },
  {
    "id": "0fbada44b2fe42aea0b72f25ca32acda",
    "lineIndex": 2,
    "before": "Hãy du trì nó",
    "fix": "Hãy duy trì nó",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'du trì' should be 'duy trì'."
  },
  {
    "id": "0fbada44b2fe42aea0b72f25ca32acda",
    "lineIndex": 4,
    "before": "xiàngmù dì xiànzhì.",
    "fix": "xiàngmù de xiànzhì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle '的' in '项目的限制' must be neutral tone 'de', not 'dì'."
  },
  {
    "id": "37ff41edab6443878ba029d7c772de30",
    "lineIndex": 2,
    "before": "- 物价始终保持稳定。 /Wùjià shǐzhōng bǎochí wěndìng./ Vật giá vẫn luôn giữ được mức ổn định.",
    "fix": "- 他有一份稳定的工作。 /Tā yǒu yī fèn wěndìng de gōngzuò./ Anh ấy có một công việc ổn định.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Target pattern is attributive '稳定的 + Noun (工作/生活/关系/收入)', but all three examples (c[2]–c[4]) use '稳定' as a predicate/verb without '的'."
  },
  {
    "id": "38104133d0374673be0c3f1e43e5c49f",
    "lineIndex": 4,
    "before": "- 她马上公开发表对这个问题的看法。 /Tā mǎshàng gōngkāi fābiǎo duì zhège wèntí de kànfǎ./ Cô ngay lập tức bày tỏ công khai quan điểm của mình về vấn đề này.",
    "fix": "- 公司正在开发一款新软件。 /Gōngsī zhèngzài kāifā yī kuǎn xīn ruǎnjiàn./ Công ty đang phát triển một phần mềm mới.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "False substring match: '公开发表' is '公开' (publicly) + '发表' (publish), not the target word '开发' (develop)."
  },
  {
    "id": "384a022990f340b4be4226de1e4234cd",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: 'dộng' should be 'động'."
  },
  {
    "id": "388e6f40095c42d7be6c5ed1152aee2c",
    "lineIndex": 3,
    "before": "yìng shuō jìdé wǒ de shēngrì.",
    "fix": "yìng shuō jìde wǒ de shēngrì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "'记得' is pronounced 'jìde' (neutral tone 'de'), not 'jìdé'."
  },
  {
    "id": "388e6f40095c42d7be6c5ed1152aee2c",
    "lineIndex": 6,
    "before": "无论天气如何，硬挺传递货。 /Kuàidì yuán de gōngzuò hěn xīnkǔ, wúlùn tiānqì rúhé, yìngtǐng chuándì huò./ Người chuyển phát nhanh làm việc rất chăm chỉ, bất kể thời tiết như thế nào anh ấy đều sẽ giao hàng.",
    "fix": "无论天气如何，他都硬挺着送货。 /Kuàidì yuán de gōngzuò hěn xīnkǔ, wúlùn tiānqì rúhé, tā dōu yìngtǐngzhe sòng huò./ Công việc của người chuyển phát nhanh rất vất vả, bất kể thời tiết thế nào anh ấy cũng cố gắng gồng mình giao hàng.",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Unnatural/broken Chinese '硬挺传递货' (missing subject and '传递货' is not idiomatic for delivering parcels) and '辛苦' mistranslated as 'chăm chỉ'."
  },
  {
    "id": "3bfd4ed0de0849b09a470293926ec3fd",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: 'dộng từ' thay vì 'động từ'."
  },
  {
    "id": "3f9b0d88f84349ae88e037e36e3112f2",
    "lineIndex": 3,
    "before": "chuông ra khỏi lớp",
    "fix": "chuông tan học",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch máy cứng nhắc từ '下课铃声': nên là 'chuông tan học' thay vì 'chuông ra khỏi lớp'."
  },
  {
    "id": "3ce1adbfa17d4ab3b82dd97dcc0b492b",
    "lineIndex": 5,
    "before": "wùzhí",
    "fix": "wùzhì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu pinyin chuẩn Phổ thông (HSK) của '物质': phải là 'wùzhì' (thanh 4), không phải 'wùzhí'."
  },
  {
    "id": "437215fd4c694acf92f249e2b0eae5d3",
    "lineIndex": 6,
    "before": "Cái thác nước này",
    "fix": "Cái tháp nước này",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai nghĩa từ '水塔': 'tháp nước', không phải 'thác nước' (瀑布)."
  },
  {
    "id": "437215fd4c694acf92f249e2b0eae5d3",
    "lineIndex": 7,
    "before": "喊我是他孙子。",
    "fix": "喊我是她孙子。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Sai đại từ nhân xưng chữ Hán: chủ thể là '女人' (phụ nữ) nên phải dùng '她' thay vì '他'."
  },
  {
    "id": "437215fd4c694acf92f249e2b0eae5d3",
    "lineIndex": 7,
    "before": "một người phụ nữ 50 tuổi",
    "fix": "một người phụ nữ khoảng 50 tuổi",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Bản dịch tiếng Việt bỏ sót nghĩa 'khoảng' của điểm ngữ pháp mục tiêu '上下'."
  },
  {
    "id": "437bb5b8382647418058b1c9a72a4262",
    "lineIndex": 0,
    "before": "bỗng dung",
    "fix": "bỗng dưng",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: 'bỗng dung' thay vì 'bỗng dưng'."
  },
  {
    "id": "458b378dd0a74d2a822325a04568ec2c",
    "lineIndex": 5,
    "before": "lā mó",
    "fix": "lā mò",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ đa âm '磨' trong '拉磨' (kéo cối xay): phải là 'mò' (thanh 4), không phải 'mó'."
  },
  {
    "id": "468fd07fc18841b58057793f5074d05f",
    "lineIndex": 3,
    "before": "không thể tránh khỏi.",
    "fix": "không thể tránh khỏi miệng cọp (cảnh nguy hiểm).",
    "severity": "minor",
    "category": "missing_vi",
    "issue": "Bản dịch tiếng Việt bỏ sót nghĩa của '虎口' (miệng cọp / hiểm cảnh)."
  },
  {
    "id": "468fd07fc18841b58057793f5074d05f",
    "lineIndex": 5,
    "before": "wán er yīhuìr",
    "fix": "wánr yīhuìr",
    "severity": "minor",
    "category": "formatting",
    "issue": "Pinyin âm cuốn lưỡi '玩儿' viết tách rời 'wán er', nên thống nhất viết 'wánr'."
  },
  {
    "id": "468fd07fc18841b58057793f5074d05f",
    "lineIndex": 6,
    "before": "Bạn mua gì để mua giúp cho",
    "fix": "Bạn cần gì để tôi mang về giúp cho",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Bản dịch tiếng Việt sai/thiếu chủ ngữ ('带回来' là mang về, '你要什么' là bạn cần gì)."
  },
  {
    "id": "48727c47da9a4bff8dc87c18c9dd32f8",
    "lineIndex": 2,
    "before": "节省纪录和指挥的时间",
    "fix": "节省记录和指挥的时间",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Sai chữ Hán đồng âm: động từ ghi chép là '记录', không phải danh từ '纪录' (kỷ lục)."
  },
  {
    "id": "48727c47da9a4bff8dc87c18c9dd32f8",
    "lineIndex": 2,
    "before": "hướng dẫn và ghi hình",
    "fix": "ghi chép và chỉ huy",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch sai nghĩa '记录和指挥': phải là 'ghi chép và chỉ huy', không phải 'hướng dẫn và ghi hình'."
  },
  {
    "id": "4a09adac5e814cff8facea5f20b36489",
    "lineIndex": 3,
    "before": "bìng dé lián",
    "fix": "bìng de lián",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "4a09adac5e814cff8facea5f20b36489",
    "lineIndex": 4,
    "before": "lěng dé wǒ",
    "fix": "lěng de wǒ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "4a09adac5e814cff8facea5f20b36489",
    "lineIndex": 5,
    "before": "dòng dé lián",
    "fix": "dòng de lián",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "4a979ea3112d40419655d12a6be982b0",
    "lineIndex": 3,
    "before": "最有名的一个地方之一。 /Shànghǎi shì zhōngguó zuì yǒumíng de yīgè dìfāng zhī yī./",
    "fix": "最有名的地方之一。 /Shànghǎi shì Zhōngguó zuì yǒumíng de dìfāng zhī yī./",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Cấu trúc tiếng Trung bị thừa/lặp: không dùng đồng thời '一个' và '之一'."
  },
  {
    "id": "4ae73cbd32204bd9a3d8aa35d52aa48b",
    "lineIndex": 1,
    "before": "1. 把心放到肚子里去吧",
    "fix": "1. 把心放到肚子里去吧 /Bǎ xīn fàng dào dùzi lǐ qù ba/",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Thiếu pinyin cho câu ví dụ."
  },
  {
    "id": "4ae73cbd32204bd9a3d8aa35d52aa48b",
    "lineIndex": 3,
    "before": "2. 这下可以放心了。",
    "fix": "2. 这下可以放心了。 /Zhèxià kěyǐ fàngxīn le./",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Thiếu pinyin cho câu ví dụ."
  },
  {
    "id": "4ae73cbd32204bd9a3d8aa35d52aa48b",
    "lineIndex": 5,
    "before": "3. 长舒一口气",
    "fix": "3. 长舒一口气 /Cháng shū yī kǒu qì/",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Thiếu pinyin cho câu/cụm ví dụ."
  },
  {
    "id": "5095931f504a49e696f0a06968a99e4d",
    "lineIndex": 3,
    "before": "对自 己要求太高",
    "fix": "对自己要求太高",
    "severity": "minor",
    "category": "formatting",
    "issue": "Có khoảng trắng thừa giữa hai chữ của từ '自己'."
  },
  {
    "id": "557b41fbe66d46ee9aa656d9d4e1a63f",
    "lineIndex": 3,
    "before": "dāyìng",
    "fix": "dāying",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Trong '答应' (đồng ý/hứa), âm tiết thứ hai đọc thanh nhẹ 'dāying', không phải 'dāyìng'."
  },
  {
    "id": "557b41fbe66d46ee9aa656d9d4e1a63f",
    "lineIndex": 3,
    "before": "Trừ khi cậu đồng ý với điều kiện của tớ, tớ sẽ nói cho cậu, còn không thì tớ sẽ không nói.",
    "fix": "Chỉ khi cậu đồng ý với điều kiện của tớ thì tớ mới nói cho cậu, còn không thì tớ sẽ không nói.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dùng sai từ 'Trừ khi' làm ngược/mâu thuẫn nghĩa tiếng Việt: '除非 A，才 B' mang nghĩa 'Chỉ khi A mới B'."
  },
  {
    "id": "557b41fbe66d46ee9aa656d9d4e1a63f",
    "lineIndex": 4,
    "before": "他才会去，，否则他不去。 /Chúfēi nǐ hé tā yīqǐ qù, tā cái huì qù,, fǒuzé tā bù qù./",
    "fix": "他才会去，否则他不去。 /Chúfēi nǐ hé tā yīqǐ qù, tā cái huì qù, fǒuzé tā bù qù./",
    "severity": "minor",
    "category": "formatting",
    "issue": "Bị lặp hai dấu phẩy liên tiếp ở cả chữ Hán và pinyin."
  },
  {
    "id": "557b41fbe66d46ee9aa656d9d4e1a63f",
    "lineIndex": 4,
    "before": "Anh ấy sẽ đi trừ khi cậu đi cùng anh ấy, nếu không anh ấy không đi.",
    "fix": "Chỉ khi cậu đi cùng anh ấy thì anh ấy mới đi, nếu không anh ấy sẽ không đi.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch '除非……才……' thành 'sẽ đi trừ khi' làm đảo ngược nghĩa điều kiện trong tiếng Việt."
  },
  {
    "id": "59f5d442442f42789b1535506befe1c5",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: 'dộng từ' thay vì 'động từ'."
  },
  {
    "id": "5a87972343b3443e8049462e98f59b34",
    "lineIndex": 0,
    "before": "(…… yě…… bùdé, Y yě Y bùdé)",
    "fix": "(X yě X bùdé, Y yě Y bùdé)\"",
    "severity": "minor",
    "category": "formatting",
    "issue": "Placeholder pinyin sai ('……' thay vì 'X') và thiếu dấu ngoặc kép đóng."
  },
  {
    "id": "5a87972343b3443e8049462e98f59b34",
    "lineIndex": 4,
    "before": "chóu dé tā",
    "fix": "chóu de tā",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "5d775b8bc37d4e278b94186e8130eedf",
    "lineIndex": 2,
    "before": "shāngxīn dì dìfāng",
    "fix": "shāngxīn de dìfāng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '的': phải đọc thanh nhẹ 'de', không phải 'dì'."
  },
  {
    "id": "5d775b8bc37d4e278b94186e8130eedf",
    "lineIndex": 2,
    "before": "những thương tâm",
    "fix": "những chuyện/điều thương tâm",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Câu dịch tiếng Việt thiếu danh từ trung tâm sau 'những'."
  },
  {
    "id": "5d775b8bc37d4e278b94186e8130eedf",
    "lineIndex": 4,
    "before": "wǒ dū rènwéi",
    "fix": "wǒ dōu rènwéi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ đa âm '都' (đều): phải đọc 'dōu', không phải 'dū' (đô thành)."
  },
  {
    "id": "5df9adc7e4da44ada16fc2d8c1dcbfeb",
    "lineIndex": 0,
    "before": "khoảng thời từ",
    "fix": "khoảng thời gian từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Thiếu chữ 'gian' trong phần giải thích ('khoảng thời từ')."
  },
  {
    "id": "5fdaef587f5b4409a355d5c7d58083e7",
    "lineIndex": 1,
    "before": "Chủ ngữ ( 这件事情 / 他的伤 ) + Vị ngữ +不要紧",
    "fix": "Chủ ngữ (这件事情 / 他的伤) + 不要紧",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Sai công thức cấu trúc: '不要紧' tự đóng vai trò vị ngữ, không có thêm thành phần 'Vị ngữ' chen trước nó."
  },
  {
    "id": "5fdaef587f5b4409a355d5c7d58083e7",
    "lineIndex": 5,
    "before": "bu yào jǐn",
    "fix": "bùyàojǐn",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Thiếu dấu thanh điệu trên chữ 'bu' (phải là 'bù')."
  },
  {
    "id": "6088cbacb87d4b38ae9bc9f68de2f1af",
    "lineIndex": 4,
    "before": "yīqiè jǐn zài",
    "fix": "yīqiè jìn zài",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ đa âm '尽' (toàn bộ/tất cả) trong '尽在': phải là 'jìn' (thanh 4), không phải 'jǐn' (thanh 3)."
  },
  {
    "id": "646067e7c71b4ed995a443b1751fe696",
    "lineIndex": 8,
    "before": "Zhèjǐtiānhái búsuàn tàilěng.",
    "fix": "Zhè jǐ tiān hái bù suàn tài lěng.",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Pinyin dính liền nhiều từ không tách khoảng trắng."
  },
  {
    "id": "664e219f22cd4d06ba191ebf908f785b",
    "lineIndex": 4,
    "before": "xiǎng dé dào shì",
    "fix": "xiǎng de dàoshì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "664e219f22cd4d06ba191ebf908f785b",
    "lineIndex": 6,
    "before": "rất lịch sự.",
    "fix": "rất trang nhã.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch sai nghĩa tính từ '雅致' (trang nhã, thanh nhã) thành 'lịch sự'."
  },
  {
    "id": "664e219f22cd4d06ba191ebf908f785b",
    "lineIndex": 7,
    "before": "bùjiàn dé.",
    "fix": "bùjiànde.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ '得' trong '不见得' (chưa chắc): phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "67ebba6ead76458c839b0417a1ad374c",
    "lineIndex": 2,
    "before": "Ở đây không có đồ trang sức",
    "fix": "Ở đó không có đồ trang sức",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai '那儿' (ở đó/ở kia) thành 'Ở đây' (这儿)."
  },
  {
    "id": "81a4f373ee654d7b874979ac7755a18c",
    "lineIndex": 2,
    "before": "wéi rào zhuó",
    "fix": "wéiràozhe",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ động thái '着': phải đọc thanh nhẹ 'zhe', không phải 'zhuó'."
  },
  {
    "id": "81a4f373ee654d7b874979ac7755a18c",
    "lineIndex": 3,
    "before": "jǐ zìjǐ",
    "fix": "gěi zìjǐ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai phát âm chữ đa âm '给' (cho): phải đọc 'gěi', không phải 'jǐ'."
  },
  {
    "id": "81a4f373ee654d7b874979ac7755a18c",
    "lineIndex": 3,
    "before": "yīxīnyīyì dì",
    "fix": "yīxīnyīyì de",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '地': phải đọc thanh nhẹ 'de', không phải 'dì'."
  },
  {
    "id": "82aa0ebcb98b48d7bbae92e5cb431807",
    "lineIndex": 3,
    "before": "è dé dùzi téng.",
    "fix": "è de dùzi téng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "82aa0ebcb98b48d7bbae92e5cb431807",
    "lineIndex": 4,
    "before": "rè dé rén tóuténg.",
    "fix": "rè de rén tóuténg.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "82aa0ebcb98b48d7bbae92e5cb431807",
    "lineIndex": 5,
    "before": "dé lè guànjūn, bà mā lèdé",
    "fix": "déle guànjūn, bà mā lè de",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Hai lỗi pinyin nghiêm trọng: trợ từ '了' phải là 'le' (không phải 'lè'); trợ từ kết cấu '得' trong '乐得' phải là 'de' (không phải 'dé')."
  },
  {
    "id": "84343e85fbb24623ac16e9097bbab9e4",
    "lineIndex": 0,
    "before": "Phò từ",
    "fix": "Phó từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: 'Phò từ' thay vì 'Phó từ'."
  },
  {
    "id": "8880daf8448c49428c4e382d268e3cc1",
    "lineIndex": 3,
    "before": "không giải quyết được. /",
    "fix": "không giải quyết được.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Dư dấu '/' ở cuối dòng ví dụ."
  },
  {
    "id": "8d44a8a5cf694cf99209f53dd29170ff",
    "lineIndex": 2,
    "before": "有一个道河拦住了去路。 /Qiánmiàn yǒu yīgè dào hé lánzhùle qùlù./",
    "fix": "有一道河拦住了去路。 /Qiánmiàn yǒu yī dào hé lánzhùle qùlù./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Dùng thừa/lặp hai lượng từ '个' và '道' trong '一个道河'."
  },
  {
    "id": "91704570477b4a8b9e9b00c38ddea9cb",
    "lineIndex": 2,
    "before": "shīwàng dé bù dé liǎo.",
    "fix": "shīwàng de bùdéliǎo.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "91704570477b4a8b9e9b00c38ddea9cb",
    "lineIndex": 3,
    "before": "gāoxìng dé bù dé liǎo, bùyóudé",
    "fix": "gāoxìng de bùdéliǎo, bùyóude",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得' trong '高兴得' và '不由得': phải là 'de', không phải 'dé'."
  },
  {
    "id": "91704570477b4a8b9e9b00c38ddea9cb",
    "lineIndex": 4,
    "before": "nếu xảy ra thì sẽ là một chuyện vô cùng lớn.",
    "fix": "nếu làm ầm lên (trở nên nghiêm trọng) thì nguy to.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai ý '闹大了可不得了' (làm ầm lên/trở nên nghiêm trọng thì nguy to)."
  },
  {
    "id": "91a214c7a09f47e5859ac29599e825d3",
    "lineIndex": 0,
    "before": "dé huāng",
    "fix": "de huāng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '得' trong bổ ngữ '得慌': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "91a214c7a09f47e5859ac29599e825d3",
    "lineIndex": 3,
    "before": "chǎo dé huāng",
    "fix": "chǎo de huāng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "91a214c7a09f47e5859ac29599e825d3",
    "lineIndex": 4,
    "before": "diān dé huāng",
    "fix": "diān de huāng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "91a214c7a09f47e5859ac29599e825d3",
    "lineIndex": 5,
    "before": "jǐ dé huāng",
    "fix": "jǐ de huāng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "921bd6f85ed94486af3ae5905ac0b99a",
    "lineIndex": 4,
    "before": "yīn wéi shēngbìng",
    "fix": "yīnwèi shēngbìng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '为' trong '因为' (bởi vì): phải là 'yīnwèi' (thanh 4), không phải 'yīn wéi'."
  },
  {
    "id": "95a506725abb4c4fa96c5072a1375e9b",
    "lineIndex": 2,
    "before": "hái zǐ huán méi",
    "fix": "háizi hái méi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ đa âm '还' (vẫn/chưa): phải là 'hái', không phải 'huán' (trả lại)."
  },
  {
    "id": "9862c6ae49b44b16a2f01071d31c41e2",
    "lineIndex": 5,
    "before": "bị xúc phạm.",
    "fix": "rất tủi thân / ấm ức.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch '很委屈' thành 'bị xúc phạm' bị lệch nghĩa từ mục tiêu '委屈' (tủi thân, ấm ức, oan ức)."
  },
  {
    "id": "23bc1f23a2bf4ed1911e96bda00705a8",
    "lineIndex": 3,
    "before": "xià dé dàshēng",
    "fix": "xià de dàshēng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "23bc1f23a2bf4ed1911e96bda00705a8",
    "lineIndex": 4,
    "before": "掉到河里去了正在喊叫。",
    "fix": "掉到河里去了，正在喊叫。",
    "severity": "minor",
    "category": "formatting",
    "issue": "Thiếu dấu phẩy ở câu chữ Hán (trong khi pinyin và tiếng Việt đều có)."
  },
  {
    "id": "23bc1f23a2bf4ed1911e96bda00705a8",
    "lineIndex": 5,
    "before": "tòng dé hǎnjiào",
    "fix": "tòng de hǎnjiào",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "28359ec0a649410d9fde7a2d9715e3ac",
    "lineIndex": 5,
    "before": "Wó zǎo shàng bèi yí zhèn cáo zá de shēng yīn cháo xǐng le",
    "fix": "Wǒ zǎoshang bèi yī zhèn cáozá de shēngyīn chǎo xǐng le",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Ghi biến điệu nói thay vì thanh điệu từ điển chuẩn Hanyu Pinyin ('cháo xǐng' gây nhầm từ mục tiêu '吵' là cháo thay vì chǎo)."
  },
  {
    "id": "29d33b07192349f9bda4fe39369b842f",
    "lineIndex": 4,
    "before": "有三个孩子要扶养。 /Tā yǒusān gè háizi yào fúyǎng./",
    "fix": "有三个孩子要抚养。 /Tā yǒu sān gè háizi yào fǔyǎng./",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Nhầm lẫn '扶养' (cấp dưỡng pháp lý) với '抚养' (nuôi nấng con nhỏ)."
  },
  {
    "id": "2a04e0d67159450882ddf771e6abff91",
    "lineIndex": 0,
    "before": "Tính từ \"特地 (tèdì)\"",
    "fix": "Phó từ \"特地 (tèdì)\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Sai từ loại trong phần giải thích: '特地' là phó từ, không phải tính từ."
  },
  {
    "id": "2a04e0d67159450882ddf771e6abff91",
    "lineIndex": 3,
    "before": "đưa tôi đến Bắc Kinh",
    "fix": "đưa tôi đặc biệt đến Bắc Kinh",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Bản dịch tiếng Việt bỏ sót nghĩa của từ mục tiêu '特地'."
  },
  {
    "id": "2ba55d13d2354928b5e8033aa66a0713",
    "lineIndex": 0,
    "before": "1. 形象 (xíngxiàng) mang nghĩa là \"hình ảnh\".",
    "fix": "1. 形象 (xíngxiàng) mang nghĩa là \"sinh động, giàu hình tượng\".",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Định nghĩa nghĩa 1 ('hình ảnh' - danh từ) bị ngược/không khớp với ví dụ ngay dưới (dùng làm tính từ/trạng ngữ '生动形象地描述')."
  },
  {
    "id": "2ba55d13d2354928b5e8033aa66a0713",
    "lineIndex": 1,
    "before": "khung cảnh của làn sóng biển.",
    "fix": "khung cảnh khi thủy triều dâng.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai '大海涨潮' (thủy triều dâng) thành 'làn sóng biển'."
  },
  {
    "id": "2ba55d13d2354928b5e8033aa66a0713",
    "lineIndex": 2,
    "before": "2. 形象 (xíngxiàng) mang nghĩa là \"hình tượng (văn học, nghệ thuật)\".",
    "fix": "2. 形象 (xíngxiàng) mang nghĩa là \"hình ảnh, hình tượng\".",
    "severity": "minor",
    "category": "example_mismatch",
    "issue": "Ví dụ đầu tiên dưới mục 2 ('学校的形象') mang nghĩa 'hình ảnh' chứ không phải hình tượng văn học/nghệ thuật (bị đảo với mục 1)."
  },
  {
    "id": "2c265bd8861142949991727c8d607203",
    "lineIndex": 5,
    "before": "25 jīn zhòng dōngxī",
    "fix": "30 jīn zhòng dōngxi",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin ghi sai số lượng '25' (chữ Hán là '30斤', tiếng Việt là '15kg') và sai thanh điệu 'dōngxī' (đồ vật phải là thanh nhẹ 'dōngxi')."
  },
  {
    "id": "2ced639cc8d84667b657f9bae26112df",
    "lineIndex": 1,
    "before": "1. 心里的一块石头落了地",
    "fix": "1. 心里的一块石头落了地 /Xīnlǐ de yī kuài shítou luò le dì/",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Thiếu pinyin cho câu ví dụ."
  },
  {
    "id": "2ced639cc8d84667b657f9bae26112df",
    "lineIndex": 3,
    "before": "2. 心里踏实了(有底了)。",
    "fix": "2. 心里踏实了(有底了)。 /Xīnlǐ tāshi le (yǒu dǐ le)./",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Thiếu pinyin cho câu ví dụ."
  },
  {
    "id": "2ced639cc8d84667b657f9bae26112df",
    "lineIndex": 5,
    "before": "3. 已经脑有成竹了",
    "fix": "3. 已经胸有成竹了 /Yǐjīng xiōng yǒu chéng zhú le/",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Sai chữ Hán trong thành ngữ: phải là '胸有成竹' (ngực/lòng), không phải '脑有成竹' (não), đồng thời thiếu pinyin."
  },
  {
    "id": "314f8b5582cf46ee9e02507733eebb5d",
    "lineIndex": 0,
    "before": "Cấu trúc \"A把B出来 (A bǎ B chūlái)\"",
    "fix": "Cấu trúc \"A把B + Động từ + 出来 (A bǎ B + V + chūlái)\"",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Giải thích cấu trúc sai ngữ pháp: thiếu vị ngữ động từ bắt buộc trong câu chữ 把 trước '出来'."
  },
  {
    "id": "314f8b5582cf46ee9e02507733eebb5d",
    "lineIndex": 2,
    "before": "我把计划出来给董事长进行评估。 /Wǒ bǎ jìhuà chūlái gěi dǒngshì zhǎng jìnxíng pínggū./",
    "fix": "我把计划拿出来给董事长进行评估。 /Wǒ bǎ jìhuà ná chūlái gěi dǒngshì zhǎng jìnxíng pínggū./",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Câu ví dụ sai ngữ pháp tiếng Trung: thiếu động từ trước '出来' (cần '拿出来/交出来')."
  },
  {
    "id": "314f8b5582cf46ee9e02507733eebb5d",
    "lineIndex": 3,
    "before": "要把报告结果出来。 /Tā zài zhōumò zhīqián yào bǎ bàogào jiéguǒ chūlái./",
    "fix": "要把报告结果拿出来。 /Tā zài zhōumò zhīqián yào bǎ bàogào jiéguǒ ná chūlái./",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Câu ví dụ sai ngữ pháp tiếng Trung: thiếu động từ trước '出来' (cần '拿出来/交出来/做出来')."
  },
  {
    "id": "314f8b5582cf46ee9e02507733eebb5d",
    "lineIndex": 4,
    "before": "把这个信息出来通知大家。 /Tāmen bǎ zhège xìnxī chūlái tōngzhī dàjiā./",
    "fix": "把这个信息发出来通知大家。 /Tāmen bǎ zhège xìnxī fā chūlái tōngzhī dàjiā./",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Câu ví dụ sai ngữ pháp tiếng Trung: thiếu động từ trước '出来' (cần '发出来/公布出来')."
  },
  {
    "id": "31faebe1e9eb4f69a4a471fbc0d27e23",
    "lineIndex": 2,
    "before": "Zhōng bù zhòng",
    "fix": "Zhōng bù zhōng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ '中' thứ hai (Trung Hoa): phải đọc 'zhōng' (thanh 1), không phải 'zhòng' (thanh 4)."
  },
  {
    "id": "31faebe1e9eb4f69a4a471fbc0d27e23",
    "lineIndex": 3,
    "before": "dǎbàn dé nán",
    "fix": "dǎbàn de nán",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "354acfc7c89646fc9a35c5351aa40c70",
    "lineIndex": 3,
    "before": "2. 左思右想也决定不下来。",
    "fix": "2. 左思右想也决定不下来。 /Zuǒsī yòuxiǎng yě juédìng bù xiàlái./",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Thiếu pinyin cho câu ví dụ."
  },
  {
    "id": "354acfc7c89646fc9a35c5351aa40c70",
    "lineIndex": 5,
    "before": "3. 前怕狼后怕虎",
    "fix": "3. 前怕狼后怕虎 /Qián pà láng hòu pà hǔ/",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Thiếu pinyin cho thành ngữ ví dụ."
  },
  {
    "id": "6d0bfea9f1464213aa6c398d96a5667f",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: 'dộng từ' thay vì 'động từ'."
  },
  {
    "id": "6d0bfea9f1464213aa6c398d96a5667f",
    "lineIndex": 3,
    "before": "cái cái luận văn",
    "fix": "cái luận văn",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lặp từ thừa trong tiếng Việt: 'cái cái'."
  },
  {
    "id": "7020f1cf32144e01847f946ffda07d87",
    "lineIndex": 3,
    "before": "trừ khi bạn đi cùng anh ấy.",
    "fix": "chỉ có cách bạn đi cùng anh ấy.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch '除非' thành 'trừ khi' làm sai nghĩa điều kiện trong tiếng Việt ('Nếu muốn... trừ khi...' là nghịch nghĩa)."
  },
  {
    "id": "7020f1cf32144e01847f946ffda07d87",
    "lineIndex": 4,
    "before": "trừ khi bạn tự mình đi điều tra.",
    "fix": "chỉ có cách bạn tự mình đi điều tra.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch '除非' thành 'trừ khi' làm sai nghĩa điều kiện trong tiếng Việt ('Để có được... trừ khi...' là nghịch nghĩa)."
  },
  {
    "id": "71432cb1c150424bbe900d69f7099b72",
    "lineIndex": 0,
    "before": "của của vật",
    "fix": "của vật",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lặp từ thừa trong tiếng Việt: 'của của'."
  },
  {
    "id": "71432cb1c150424bbe900d69f7099b72",
    "lineIndex": 4,
    "before": "Bù yāo jī suì",
    "fix": "Bùyào jī suì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '要' trong '不要' (đừng): phải là 'yào' (thanh 4), không phải 'yāo' (thanh 1)."
  },
  {
    "id": "71432cb1c150424bbe900d69f7099b72",
    "lineIndex": 5,
    "before": "chia cắt chúng ta thành từng mảnh.",
    "fix": "làm chúng ta tan xương nát thịt.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch lệch nghĩa thành ngữ '粉身碎骨' (tan xương nát thịt / thịt nát xương tan)."
  },
  {
    "id": "73eb09d4daa04125989cfb83ca5d9edf",
    "lineIndex": 3,
    "before": "áp đặt ý kiến của bạn áp đặt lên người khác.",
    "fix": "áp đặt ý kiến của bạn lên người khác.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lặp từ 'áp đặt' trong bản dịch tiếng Việt."
  },
  {
    "id": "764daa3fdf1c4c4ab9e44adee8efde86",
    "lineIndex": 2,
    "before": "xiàngbǐ",
    "fix": "xiāngbǐ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '相' trong '相比': phải là 'xiāngbǐ' (thanh 1), không phải 'xiàngbǐ' (thanh 4)."
  },
  {
    "id": "778d355c6dba468ba6a2871e74b0c445",
    "lineIndex": 5,
    "before": "xiǎn dé nàme",
    "fix": "xiǎnde nàme",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '得' trong '显得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "79addb2bf3904f0894b2cafd6d29f95c",
    "lineIndex": 0,
    "before": "(quá trình này dễ dàng, nhẹ nhàng, không phức tạp)",
    "fix": "(quá trình này thường lâu dài, khó khăn hoặc vất vả)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Giải thích sai ngược hoàn toàn sắc thái ngữ nghĩa của '总算': từ này biểu thị kết quả đạt được sau quá trình vất vả/lâu dài (nhẹ nhõm vì cuối cùng cũng xong), không phải quá trình dễ dàng."
  },
  {
    "id": "79addb2bf3904f0894b2cafd6d29f95c",
    "lineIndex": 2,
    "before": "Zhè fēn bàogào",
    "fix": "Zhè fèn bàogào",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu lượng từ '份' (bản báo cáo): phải là 'fèn' (thanh 4), không phải 'fēn' (thanh 1)."
  },
  {
    "id": "79addb2bf3904f0894b2cafd6d29f95c",
    "lineIndex": 3,
    "before": "dān zǒngsuàn guòle.",
    "fix": "dàn zǒngsuàn guòle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu liên từ '但' (nhưng): phải là 'dàn' (thanh 4), không phải 'dān' (thanh 1)."
  },
  {
    "id": "12b5024357524898854596271abf700f",
    "lineIndex": 3,
    "before": "tôi đã sắp đến giới hạn.",
    "fix": "tôi chỉ nói/dừng ở mức vừa phải thôi.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai nghĩa thành ngữ '点到为止' (gợi ý/làm vừa phải rồi dừng đúng lúc), không phải 'sắp đến giới hạn'."
  },
  {
    "id": "162ecd2ee9ad431b8fd99d8fba02d804",
    "lineIndex": 2,
    "before": "待在放屋里。 /Cóng tā lǎo gōng lí kāi tā yǐ hòu , tā zhěng tiān méi shuō méi xiào dì dài zài fàng wū lǐ./",
    "fix": "待在房屋里。 /Cóng tā lǎogōng líkāi tā yǐhòu, tā zhěngtiān méi shuō méi xiào de dāi zài fángwū lǐ./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Sai chữ Hán '放屋' (đúng là '房屋'), đồng thời sai pinyin 'dì' (đúng là 'de') và 'dài' (chữ '待' nghĩa ở lại là 'dāi')."
  },
  {
    "id": "162ecd2ee9ad431b8fd99d8fba02d804",
    "lineIndex": 3,
    "before": "tính từ từ trái nghĩa, chủ yếu chỉ ra rằng sự khác biệt không khác nhau.",
    "fix": "tính từ trái nghĩa, chủ yếu chỉ sự khác biệt không rõ ràng.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lặp từ 'từ từ' và diễn đạt lỗi 'sự khác biệt không khác nhau'."
  },
  {
    "id": "162ecd2ee9ad431b8fd99d8fba02d804",
    "lineIndex": 5,
    "before": "không sâu không cạn",
    "fix": "ăn nói thiếu chừng mực, không biết nông sâu",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch sát chữ '没深没浅' làm mất nghĩa thực tế (nói năng thiếu suy nghĩ/chừng mực)."
  },
  {
    "id": "173ce1561d514097a578dd204b8d8dc6",
    "lineIndex": 2,
    "before": "dāng zuò zìjǐ",
    "fix": "dàngzuò zìjǐ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '当作/当做' (coi như): phải là 'dàngzuò' (thanh 4), không phải 'dāng zuò'."
  },
  {
    "id": "173ce1561d514097a578dd204b8d8dc6",
    "lineIndex": 3,
    "before": "dāng zuò shēnghuó",
    "fix": "dàngzuò shēnghuó",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '当做' (coi như): phải là 'dàngzuò' (thanh 4), không phải 'dāng zuò'."
  },
  {
    "id": "173ce1561d514097a578dd204b8d8dc6",
    "lineIndex": 4,
    "before": "dāng zuò yīqiè.",
    "fix": "dàngzuò yīqiè.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '当做' (coi như): phải là 'dàngzuò' (thanh 4), không phải 'dāng zuò'."
  },
  {
    "id": "1c446d9b0a9f424c9ba45b3d903d76f6",
    "lineIndex": 4,
    "before": "hết bài tập rồi.",
    "fix": "hết bài khóa rồi.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch sai '课文' (bài khóa/văn bản) thành 'bài tập' (作业)."
  },
  {
    "id": "2165081b4dfe40749555e5e097e06b6c",
    "lineIndex": 0,
    "before": "sự vật việc",
    "fix": "sự việc",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi đánh máy tiếng Việt: 'sự vật việc'."
  },
  {
    "id": "1010145fba9e4015a2a645164f5f8659",
    "lineIndex": 2,
    "before": "Tāmen bù bùshí pèngtóu",
    "fix": "Tāmen bùshí pèngtóu",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin bị lặp thừa âm tiết 'bù' ('bù bùshí')."
  },
  {
    "id": "1010145fba9e4015a2a645164f5f8659",
    "lineIndex": 4,
    "before": "biàn dé jīdòng",
    "fix": "biànde jīdòng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '得' trong '变得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "1110b5091adf45db942c9be352d5bf9d",
    "lineIndex": 1,
    "before": "Công thức: Động từ 1+ 着 + Động từ 2+ 着+ Động từ 3.",
    "fix": "Công thức: Động từ 1 + 着 + Động từ 1 + 着 + (就 +) Động từ 2.",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Sai công thức: cấu trúc 'A着A着' lặp lại cùng một động từ (V1着V1着), không phải hai động từ khác nhau V1着V2着."
  },
  {
    "id": "13413046c63c444991399597f5bff000",
    "lineIndex": 3,
    "before": "guà dé shāo gāo",
    "fix": "guà de shāo gāo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "11966a7392774d49a3b8c22b6f2efe2c",
    "lineIndex": 2,
    "before": "shi\"fēngrùn",
    "fix": "shì \"fēngrùn",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Thiếu dấu thanh điệu trên 'shì'."
  },
  {
    "id": "11966a7392774d49a3b8c22b6f2efe2c",
    "lineIndex": 3,
    "before": "xuán guān dì fàngzhì",
    "fix": "xuán guān de fàngzhì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu trợ từ kết cấu '的': phải đọc thanh nhẹ 'de', không phải 'dì'."
  },
  {
    "id": "11966a7392774d49a3b8c22b6f2efe2c",
    "lineIndex": 3,
    "before": "dìzhí biànqiān shuō he",
    "fix": "dìzhì biànqiān shuō hé",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chuẩn Phổ thông '地质' ('dìzhì', thanh 4, không phải 'dìzhí') và thiếu dấu thanh trên 'hé' (和)."
  },
  {
    "id": "391585779e86474d95fa1186b33a204f",
    "lineIndex": 0,
    "before": "(xiǎndé)",
    "fix": "(xiǎnde)",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '得' trong '显得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "391585779e86474d95fa1186b33a204f",
    "lineIndex": 2,
    "before": "xiǎn dé tè bié qīng chè",
    "fix": "xiǎnde tèbié qīngchè",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '得' trong '显得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "391585779e86474d95fa1186b33a204f",
    "lineIndex": 3,
    "before": "xiǎndé tèbié dī.",
    "fix": "xiǎnde tèbié dī.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '得' trong '显得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "391585779e86474d95fa1186b33a204f",
    "lineIndex": 4,
    "before": "xiǎn dé tè bié gāo",
    "fix": "xiǎnde tèbié gāo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '得' trong '显得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "3e5a08d18b32483c99266a85f232cc4c",
    "lineIndex": 7,
    "before": "bà lājī",
    "fix": "bǎ lājī",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu giới từ '把': phải đọc 'bǎ' (thanh 3), không phải 'bà' (thanh 4)."
  },
  {
    "id": "468508255b024b6ebe3caead3ad54eb4",
    "lineIndex": 4,
    "before": "wéi shēnghuó",
    "fix": "wèi shēnghuó",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu giới từ '为' (vì/cho): phải đọc 'wèi' (thanh 4), không phải 'wéi' (thanh 2)."
  },
  {
    "id": "468508255b024b6ebe3caead3ad54eb4",
    "lineIndex": 5,
    "before": "biàn dé yǒuxiē",
    "fix": "biànde yǒuxiē",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu '得' trong '变得': phải đọc thanh nhẹ 'de', không phải 'dé'."
  },
  {
    "id": "4b89677e851949fa976f3df41eacc40e",
    "lineIndex": 6,
    "before": "房顶漏，雨漏进来了。",
    "fix": "房顶漏了，雨漏进来了。",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Thiếu chữ '了' trong câu chữ Hán (pinyin ghi 'lòule' và bản dịch tiếng Việt ghi 'thủng rồi')."
  },
  {
    "id": "4b89677e851949fa976f3df41eacc40e",
    "lineIndex": 9,
    "before": "Chuông chiều đã cạn",
    "fix": "Đồng hồ nước đã cạn, chuông đã điểm",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch nhầm nghĩa '漏' (đồng hồ nước) với '钟' (chuông)."
  },
  {
    "id": "4b89677e851949fa976f3df41eacc40e",
    "lineIndex": 12,
    "before": "vô ý mà nói ra.",
    "fix": "chưa đánh đã tự khai.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch lệch nghĩa thành ngữ '不打自招' (chưa đánh đã tự khai)."
  },
  {
    "id": "70058296e3bd4c4cab539e4a2acd8f80",
    "lineIndex": 2,
    "before": "zhòng guó bàozhǐ",
    "fix": "Zhōngguó bàozhǐ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ '中' trong '中国': phải đọc 'Zhōngguó' (thanh 1), không phải 'zhòng guó' (thanh 4)."
  },
  {
    "id": "72ec52f3c49d4352a79f5a56a1705e6a",
    "lineIndex": 4,
    "before": "shuō bu zhīdào",
    "fix": "shuō bù zhīdào",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Missing tone mark on 不 (bu -> bù) in pinyin."
  },
  {
    "id": "5292fe7b7d074654963d07c17cc67381",
    "lineIndex": 5,
    "before": "bù mǎn er shí de jìyì",
    "fix": "bù mǎn ér shí de jìyì",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Missing tone mark on 儿 (er -> ér) in 儿时."
  },
  {
    "id": "539773e19123421eb95c1645aab55c67",
    "lineIndex": 4,
    "before": "Cuộc họp sẽ bị hủy trừ khi tuyết rơi dày vào ngày mai.",
    "fix": "Chỉ khi ngày mai tuyết rơi dày, cuộc họp mới bị hủy.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Vietnamese translation reverses the condition of 除非……，才…… (\"only if\", not \"unless\")."
  },
  {
    "id": "5580dc2f7a36438da45f871b16ae7bc9",
    "lineIndex": 4,
    "before": "tiāo qǐle",
    "fix": "tiǎo qǐle",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on polyphone 挑 in 挑起 (\"provoke/stir up\" is tiǎo, not tiāo)."
  },
  {
    "id": "23c8283b8af64212aac187d771f991ec",
    "lineIndex": 0,
    "before": "Động từ: \"诚恳 (chéngkěn)\"",
    "fix": "Tính từ: \"诚恳 (chéngkěn)\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "诚恳 is an adjective (tính từ), not a verb (động từ)."
  },
  {
    "id": "23c8283b8af64212aac187d771f991ec",
    "lineIndex": 5,
    "before": "chéngkěn dì",
    "fix": "chéngkěn de",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of adverbial particle 地 (de, not dì)."
  },
  {
    "id": "24a34c81f3084a43bfe27086cedf4fdf",
    "lineIndex": 3,
    "before": "何必抄的脸红脖子粗。 /Jiùshì yīdiǎnr xiǎoshì, hébì chāo de liǎnhóng bózi cū./",
    "fix": "何必吵得脸红脖子粗。 /Jiùshì yīdiǎnr xiǎoshì, hébì chǎo de liǎnhóng bózi cū./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong characters 抄的 for 吵得 (吵 = quarrel, chǎo; 得 = degree complement particle), with wrong pinyin chāo instead of chǎo."
  },
  {
    "id": "26b4a89c52aa41f886467fe687c08d01",
    "lineIndex": 9,
    "before": "chéngzhì dì wéi tā",
    "fix": "chéngzhì de wèi tā",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciations for polyphones 地 (adverbial particle: de, not dì) and 为 (\"for\": wèi, not wéi)."
  },
  {
    "id": "26b4a89c52aa41f886467fe687c08d01",
    "lineIndex": 11,
    "before": "- 目: 表谢意",
    "fix": "- 目: 为表谢意",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Omits 为 from the example's purpose adverbial 为表谢意."
  },
  {
    "id": "29930ac1576c491ebe33f2b476b21b01",
    "lineIndex": 7,
    "before": "yóng gǎn de jiù chū le suó yǒu rén",
    "fix": "yǒnggǎn de jiù chū le suǒyǒu rén",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Writes spoken 3rd-tone sandhi instead of standard lexical tones on 勇敢 (yǒnggǎn, not yóng gǎn) and 所有 (suǒyǒu, not suó yǒu)."
  },
  {
    "id": "2d7e1b5c368643faac3f4e7c21085bda",
    "lineIndex": 5,
    "before": "liǎo jiè",
    "fix": "liǎojiě",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on 解 in 了解 (liǎojiě, not liǎo jiè)."
  },
  {
    "id": "0e0cbecc61fc4bb1a54970a44a840443",
    "lineIndex": 5,
    "before": "bèn qua đây tra xem có chuyện gì.",
    "fix": "bèn qua đó tra xem có chuyện gì.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "过去 means \"go over there\" (qua đó), not \"come over here\" (qua đây)."
  },
  {
    "id": "416547b2f1b34ad7ac7b3bce32ab7190",
    "lineIndex": 3,
    "before": "đồi phương",
    "fix": "đối phương",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: đồi phương -> đối phương."
  },
  {
    "id": "93b8a82a098f461d8ba4c60163ff3963",
    "lineIndex": 5,
    "before": "hàng động",
    "fix": "hành động",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: hàng động -> hành động."
  },
  {
    "id": "93b8a82a098f461d8ba4c60163ff3963",
    "lineIndex": 6,
    "before": "4. 都 + Hình dung từ/ Động từ + 都 + Hình dung từ/ Động từ",
    "fix": "",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Stray, unexplained formula that does not express impatience (不耐烦)."
  },
  {
    "id": "cc1027d3462c4258857d3d39a88c9a45",
    "lineIndex": 3,
    "before": "Ban có thêm mắm thêm muối không đó?",
    "fix": "Bạn có thêm mắm thêm muối không đó?",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: Ban -> Bạn."
  },
  {
    "id": "6706135c3b6b45ceb7171d355ba03bac",
    "lineIndex": 10,
    "before": "第三届文学奖获的小说 《平凡的世界》出版于1986年。 /Dì sān jiè wénxué jiǎng huò de xiǎoshuō “píngfán de shìjiè” chūbǎn yú 1986 nián./",
    "fix": "第三届获文学奖的小说 《平凡的世界》出版于1986年。 /Dì sān jiè huò wénxué jiǎng de xiǎoshuō “Píngfán de Shìjiè” chūbǎn yú 1986 nián./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Garbled Chinese word order 文学奖获的小说 (should be 获文学奖的小说)."
  },
  {
    "id": "6706135c3b6b45ceb7171d355ba03bac",
    "lineIndex": 12,
    "before": "phuơng diện",
    "fix": "phương diện",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: phuơng -> phương."
  },
  {
    "id": "e2a945aefec24d5da7d738e1330183d0",
    "lineIndex": 2,
    "before": "yī zhǐ fēngniǎo",
    "fix": "yī zhī fēngniǎo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on polyphone 只 (measure word for animals/birds is zhī, not zhǐ)."
  },
  {
    "id": "e2da5fbc92ff4fcea3a1a624968e0957",
    "lineIndex": 3,
    "before": "wè nǐ hǎo",
    "fix": "wèi nǐ hǎo",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Missing letter \"i\" in pinyin for 为 (wè -> wèi)."
  },
  {
    "id": "e2da5fbc92ff4fcea3a1a624968e0957",
    "lineIndex": 4,
    "before": "dū yào",
    "fix": "dōu yào",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of polyphone 都 (\"all/still\" is dōu, not dū)."
  },
  {
    "id": "e980c96a249940468f8a86c421dce42d",
    "lineIndex": 0,
    "before": "mang nghĩa có thể là, thật là",
    "fix": "mang nghĩa thật là, quả là",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "Emphatic adverb 可 does not mean \"có thể là\" (maybe/could be)."
  },
  {
    "id": "e980c96a249940468f8a86c421dce42d",
    "lineIndex": 7,
    "before": "chàng dé",
    "fix": "chàng de",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of structural particle 得 after verb (de, not dé)."
  },
  {
    "id": "e980c96a249940468f8a86c421dce42d",
    "lineIndex": 8,
    "before": "Dùng trong câu cảm thán sẽ càng làm tăng phần ngữ khí của câu.",
    "fix": "Dùng trong câu phản vấn (câu hỏi tu từ) sẽ càng làm tăng phần ngữ khí của câu.",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Rule says \"câu cảm thán\" (exclamation), but both following examples are rhetorical questions ending with \"？\"."
  },
  {
    "id": "ea2e74227469460185026bb26d90fa44",
    "lineIndex": 2,
    "before": "jiàng jìn",
    "fix": "jiāngjìn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on polyphone 将 in 将近 (jiāngjìn, not jiàng jìn; contradicts c[0], c[3], c[4])."
  },
  {
    "id": "eb0a232a23f34a4c967428d5ba00f8e1",
    "lineIndex": 2,
    "before": "mười hai tuổi",
    "fix": "mười bốn tuổi",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong number in Vietnamese translation: 十四岁 is 14 years old, not 12 (mười hai)."
  },
  {
    "id": "eb0a232a23f34a4c967428d5ba00f8e1",
    "lineIndex": 11,
    "before": "Anh ấy nói xong là đi ngay.",
    "fix": "Anh ấy ăn xong là đi ngay.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong verb in Vietnamese translation: 吃完 means \"ăn xong\" (finish eating), not \"nói xong\" (finish speaking)."
  },
  {
    "id": "eb0a232a23f34a4c967428d5ba00f8e1",
    "lineIndex": 14,
    "before": "zhānzài",
    "fix": "zhànzài",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on 站 in 站在 (zhànzài, not zhānzài)."
  },
  {
    "id": "eb0a232a23f34a4c967428d5ba00f8e1",
    "lineIndex": 18,
    "before": "vẹn vẹn",
    "fix": "vỏn vẹn",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: vẹn vẹn -> vỏn vẹn."
  },
  {
    "id": "f57a856f0f0d4fbda2f2aa50a6f8f980",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: dộng từ -> động từ."
  },
  {
    "id": "f57a856f0f0d4fbda2f2aa50a6f8f980",
    "lineIndex": 4,
    "before": "gēng shēnrù dì",
    "fix": "gèng shēnrù de",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tones on polyphones 更 (\"more\": gèng, not gēng) and 地 (adverbial particle: de, not dì)."
  },
  {
    "id": "9d6445487fc249be86871630f78ae07a",
    "lineIndex": 0,
    "before": "(dé/ bùdé)",
    "fix": "(de/ bùdé)",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Potential complement particle 得 in V得 is neutral tone de, not dé."
  },
  {
    "id": "9d6445487fc249be86871630f78ae07a",
    "lineIndex": 4,
    "before": "chī dé",
    "fix": "chī de",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Potential complement particle 得 in 吃得 is neutral tone de, not dé."
  },
  {
    "id": "9fc228c9458f4b8ca8895ad2697a7aa9",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: dộng từ -> động từ."
  },
  {
    "id": "9fc228c9458f4b8ca8895ad2697a7aa9",
    "lineIndex": 2,
    "before": "qīngchu dì jìdé",
    "fix": "qīngchu de jìde",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation on particle 地 (de, not dì) and neutral tone in 记得 (jìde, not jìdé)."
  },
  {
    "id": "9fc228c9458f4b8ca8895ad2697a7aa9",
    "lineIndex": 3,
    "before": "我有希望她会取得奖学金。",
    "fix": "我希望她会取得奖学金。",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Ungrammatical Chinese: 有希望 cannot take a separate-subject clause directly (use 我希望她会… or 她有希望取得奖学金)."
  },
  {
    "id": "9fc228c9458f4b8ca8895ad2697a7aa9",
    "lineIndex": 4,
    "before": "妈妈有希望孩子会展示自己的能力。",
    "fix": "妈妈希望孩子会展示自己的能力。",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Ungrammatical Chinese: 有希望 cannot take a separate-subject clause directly (use 妈妈希望孩子会… or 孩子有希望展示自己的能力)."
  },
  {
    "id": "a5794409e14f4e00b3102a39f921d45c",
    "lineIndex": 3,
    "before": "zhèg rén",
    "fix": "zhège rén",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Missing vowel \"e\" in pinyin for 个 (zhèg -> zhège)."
  },
  {
    "id": "a5fd941498b6489086acb77d38884192",
    "lineIndex": 3,
    "before": "晒衣架用来挂衣服晾晒的架子",
    "fix": "晒衣架是用来挂衣服晾晒的架子",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Missing copula 是 in the Chinese definition sentence."
  },
  {
    "id": "a7ef8e8e3b9d46908e99985a16215108",
    "lineIndex": 4,
    "before": "đồ chua cay",
    "fix": "đồ cay",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "辛辣 means \"spicy/pungent\" (cay), not \"sour and spicy\" (chua cay = 酸辣)."
  },
  {
    "id": "aa9e870cca1041a486003159133ea12b",
    "lineIndex": 0,
    "before": "chỉ gần đây, thời gian vừa qua, thể hiện",
    "fix": "thể hiện",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Contradictory/wrong definition: 一向 means \"all along/always up to now\", not \"gần đây, thời gian vừa qua\" (recently)."
  },
  {
    "id": "ab8ba1f2c3ad4072a65c751813302ab1",
    "lineIndex": 3,
    "before": "Chủ ngữ + (Động từ) + 肯 + 吗?",
    "fix": "Chủ ngữ + 肯 + Động từ + 吗?",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Reversed word order in question pattern: 肯 must precede the verb (e.g., 他肯帮我吗？), not follow it."
  },
  {
    "id": "ab8ba1f2c3ad4072a65c751813302ab1",
    "lineIndex": 8,
    "before": "ô ấy nói",
    "fix": "Cô ấy nói",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Missing leading letter \"C\" in Vietnamese translation (ô ấy -> Cô ấy)."
  },
  {
    "id": "abd8e5902ecf4c99b5f219a5f036701b",
    "lineIndex": 7,
    "before": "dū shì",
    "fix": "dōu shì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of polyphone 都 (\"all\" is dōu, not dū)."
  },
  {
    "id": "ace3bf5907ea457fb3efc1991d7ebc9b",
    "lineIndex": 1,
    "before": "轮流 + Tân ngữ",
    "fix": "轮流 + Động từ",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "The listed examples (驾船/休息/照看) are verbs, not objects (tân ngữ); 轮流 is an adverbial verb followed by a verb/VP."
  },
  {
    "id": "afd7b3a313ae4fa2814c63e7b414213c",
    "lineIndex": 0,
    "before": "biểu thị nguyên nhân dẫn đến một hành động, sự vật hay sự việc nào đó. Đồng nghĩa với “是为了”, mang nghĩa ‘là vì, bởi vì”",
    "fix": "biểu thị mục đích của một hành động, sự vật hay sự việc nào đó. Đồng nghĩa với “是为了”, mang nghĩa “là để, mục đích là để”",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Explanation conflates purpose (mục đích, \"là để\") with cause (nguyên nhân, \"bởi vì\"), contradicting the title and synonym 是为了."
  },
  {
    "id": "b25b6dd235ad4c6284c3272bea4a1299",
    "lineIndex": 3,
    "before": "miáoxiě dé",
    "fix": "miáoxiě de",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of structural particle 得 (de, not dé)."
  },
  {
    "id": "b4f2a3dca7ef437eb057cc01589c7272",
    "lineIndex": 3,
    "before": "bú zhīdào",
    "fix": "bù zhīdào",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone sandhi on 不 before 1st-tone zhī (bù zhīdào, not bú zhīdào)."
  },
  {
    "id": "b4f2a3dca7ef437eb057cc01589c7272",
    "lineIndex": 7,
    "before": "Zuóyè de fēng",
    "fix": "Zuóyè lǐ de fēng",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Pinyin omits 里 (lǐ) present in the Chinese sentence 昨夜里的风."
  },
  {
    "id": "001bdb6edeb4459f80c5cd93f74388bd",
    "lineIndex": 2,
    "before": "huòzhě chī mìfàn",
    "fix": "huòzhě chī mǐfàn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on 米 in 米饭 (mǐfàn, not mìfàn)."
  },
  {
    "id": "001bdb6edeb4459f80c5cd93f74388bd",
    "lineIndex": 2,
    "before": "午饭或者吃饺子，或者吃米饭。",
    "fix": "午饭或是吃饺子，或是吃米饭。",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Example uses 或者……，或者…… instead of the target pattern 或是……，或是……."
  },
  {
    "id": "8a933fda11064d2988855d321b5f19fa",
    "lineIndex": 0,
    "before": "tính huống, số lượng hoặc tình huống nào đó",
    "fix": "số lượng hoặc tình huống nào đó",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo (\"tính huống\" -> \"tình huống\") and duplicate phrase."
  },
  {
    "id": "8b459860e0eb4534ac0d327b1eb4d0fe",
    "lineIndex": 4,
    "before": "我支支吾语，终究说了出来。 /Wǒ gāng zǒu jìn jiāmén, māma jiù xúnwèn qǐlái, wǒ zhī zhī wú yǔ, zhōngjiù shuōle chūlái./",
    "fix": "我支支吾吾，终究说了出来。 /Wǒ gāng zǒu jìn jiāmén, māma jiù xúnwèn qǐlái, wǒ zhīzhī wúwú, zhōngjiù shuōle chūlái./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character in idiom: 支支吾语 (zhī zhī wú yǔ) should be 支支吾吾 (zhīzhī wúwú)."
  },
  {
    "id": "882efd6b6858475387ee314fcbf02945",
    "lineIndex": 4,
    "before": "- 他有一双套鞋。 /Tā yǒu yīshuāng tàoxié./ Anh ấy có một đôi giày bao ngoài.",
    "fix": "- 他有一套新房子。 /Tā yǒu yī tào xīn fángzi./ Anh ấy có một căn nhà mới.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Example uses the noun 套鞋 (overshoes) with measure word 双, not the target measure word 套 (Số từ + 套 + Danh từ)."
  },
  {
    "id": "8bbf7c80e5aa4720b28e0da81d275f7a",
    "lineIndex": 3,
    "before": "yòu dàng xuéshēng",
    "fix": "yòu dāng xuéshēng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on polyphone 当 (\"serve as/be\" is dāng, not dàng; second occurrence in same sentence correctly says dāng)."
  },
  {
    "id": "8d839871759647bc831323ef9e2cc44b",
    "lineIndex": 4,
    "before": "Trời mưa liên tục trong suốt buổi chiều.",
    "fix": "Trời mưa rào ngắt quãng suốt buổi chiều.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslates 断断续续 (\"intermittently\") as \"liên tục\" (continuously), reversing the meaning."
  },
  {
    "id": "95737c8f8cfa4af7b54ef1d42f2bdc4b",
    "lineIndex": 2,
    "before": "kāixīn dé bù dé liǎo",
    "fix": "kāixīn de bùdéliǎo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of structural particle 得 (de, not dé)."
  },
  {
    "id": "95737c8f8cfa4af7b54ef1d42f2bdc4b",
    "lineIndex": 3,
    "before": "lèi dé huāng",
    "fix": "lèi de huāng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of structural particle 得 (de, not dé)."
  },
  {
    "id": "95737c8f8cfa4af7b54ef1d42f2bdc4b",
    "lineIndex": 3,
    "before": "Tôi chỉ mệt mỏi và bối rối",
    "fix": "Tôi chỉ mệt quá thôi",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslates degree complement 得慌 in 累得慌 as \"bối rối\" (confused); it intensifies 累 (\"extremely tired\")."
  },
  {
    "id": "95737c8f8cfa4af7b54ef1d42f2bdc4b",
    "lineIndex": 4,
    "before": "Tīng shuō yào dǎzhēn, tā hàipà de lìhài. /Tīngshuō yào dǎzhēn, tā hàipà dé lìhài. T ī ng shu ō y à o d ǎ zh ē n, t ā h à ip à de l ì h à i./",
    "fix": "/Tīngshuō yào dǎzhēn, tā hàipà de lìhài./",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Pinyin is duplicated three times (once outside slashes, once inside with wrong dé, and once spaced-out inside slashes)."
  },
  {
    "id": "95a9fa66e24b439ba9657e61cce40f92",
    "lineIndex": 4,
    "before": "他将明天来。 /Tā jiāng míngtiān lái./",
    "fix": "他明天将来。 /Tā míngtiān jiāng lái./",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong word order: time word 明天 must precede adverb 将, not follow it."
  },
  {
    "id": "95cc14d7b1024a59b14804ced58cfad4",
    "lineIndex": 2,
    "before": "说的这么地道",
    "fix": "说得这么地道",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Should use degree complement particle 得 (not 的) after verb 说."
  },
  {
    "id": "95cc14d7b1024a59b14804ced58cfad4",
    "lineIndex": 3,
    "before": "干得活儿真地道。 /Tā gàn dé huór zhēn dìdào./",
    "fix": "干的活儿真地道。 /Tā gàn de huór zhēn dìdào./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong particle 得 for 的 before noun 活儿, and wrong pinyin dé for de."
  },
  {
    "id": "97405fc5a4c645829f07f98c8baa34f4",
    "lineIndex": 0,
    "before": "Danh từ: \"悠久 (yōujiǔ)\"",
    "fix": "Tính từ: \"悠久 (yōujiǔ)\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "悠久 is an adjective (tính từ), not a noun (danh từ)."
  },
  {
    "id": "97405fc5a4c645829f07f98c8baa34f4",
    "lineIndex": 1,
    "before": "Cấu trúc: Danh từ 悠久的",
    "fix": "Cấu trúc: Tính từ 悠久的",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "悠久 is an adjective (tính từ), not a noun (danh từ)."
  },
  {
    "id": "984520078e134f1ab79dd02513c42b6d",
    "lineIndex": 1,
    "before": "Cấu trúc: Động từ 平静的",
    "fix": "Cấu trúc: Tính từ 平静的",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Mislabels adjective 平静 as a verb (Động từ), contradicting the title \"Tính từ\"."
  },
  {
    "id": "9a9be57c8377431f83d96af52c64c744",
    "lineIndex": 4,
    "before": "我喜欢乡下的那片宁静，胜过于都市的车水马龙。 /Wǒ xǐhuān xiāngxià de nà piàn níngjìng, shèng guòyú dūshì de chēshuǐmǎlóng./ Tôi thích sự yên bình của nông thôn hơn là giao thông quá mức nhộn nhịp của thành thị.",
    "fix": "你的担心过于多余了。 /Nǐ de dānxīn guòyú duōyú le./ Sự lo lắng của bạn quá dư thừa rồi.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "In 胜过于, 过于 is not the target adverb 过于 (\"excessively\"); it is 胜过 (surpass) + preposition 于 (than). The Vietnamese also wrongly inserts \"quá mức\"."
  },
  {
    "id": "7a3d285971de48399d8583c719e1b629",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: dộng từ -> động từ."
  },
  {
    "id": "7a3d285971de48399d8583c719e1b629",
    "lineIndex": 2,
    "before": "Ban chủ nhiệm",
    "fix": "Giáo viên chủ nhiệm",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Mistranslates 班主任 (homeroom teacher) as \"Ban chủ nhiệm\" (management committee)."
  },
  {
    "id": "7e354154a1554a8cb9add1161a6d3d44",
    "lineIndex": 0,
    "before": "\"背 (bèi)\" chỉ bộ phận lưng, đằng sau hoặc tựa lưng vào, quay lưng lại. Cũng có nghĩa là học thuộc, mang vác, võng.",
    "fix": "\"背 (bèi/bēi)\" chỉ bộ phận lưng, đằng sau hoặc tựa lưng vào, quay lưng lại (bèi). Cũng có nghĩa là học thuộc (bèi), mang vác, cõng (bēi).",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Omits 1st-tone reading bēi for the \"carry on one's back\" sense, and has Vietnamese typo \"võng\" for \"cõng\"."
  },
  {
    "id": "872de00b5d294aeeadbb2127bfeea59b",
    "lineIndex": 0,
    "before": "Cụm dộng từ",
    "fix": "Cụm động từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: dộng từ -> động từ."
  },
  {
    "id": "872de00b5d294aeeadbb2127bfeea59b",
    "lineIndex": 3,
    "before": "dāngzhōng duìzhǎng",
    "fix": "dāng zhōngduìzhǎng",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Wrong pinyin word boundary splits 中队长 (zhōngduìzhǎng) into dāngzhōng (\"in the middle\") + duìzhǎng."
  },
  {
    "id": "b7b13367f4b447c997f54eda9fe9616b",
    "lineIndex": 5,
    "before": "Qí zhòng sān fēn zhī yī de huàzuò zuòzhě méiyǒu qiānmíng, ér qíyú de zé biǎomíngliǎo shēnfèn.",
    "fix": "Qízhōng sān fēn zhī yī de huàzuò zuòzhě méiyǒu qiānmíng, ér qíyú de zé biǎomíngle shēnfèn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciations on polyphones 其中 (zhōng, not zhòng) and 表明了 (le, not liǎo)."
  },
  {
    "id": "b95e877961d2485c941efdddd7f1f4f4",
    "lineIndex": 11,
    "before": "Marry bị ướt như chuột lột.",
    "fix": "Mary bị ướt như chuột lột.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Misspells name 玛丽 (Mary) as \"Marry\"."
  },
  {
    "id": "b95e877961d2485c941efdddd7f1f4f4",
    "lineIndex": 12,
    "before": "Shǒujī jiào rén tōu zǒu le",
    "fix": "Shǒujī bèi rén tōu zǒu le",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin says jiào (叫) instead of bèi for the Chinese character 被 in 手机被人偷走了."
  },
  {
    "id": "b95e877961d2485c941efdddd7f1f4f4",
    "lineIndex": 16,
    "before": "/ ：Bạn trai lái xe đạp của tôi đi rồi.",
    "fix": "/ Bạn trai lái xe đạp của tôi đi rồi.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray full-width colon after closing pinyin slash."
  },
  {
    "id": "b95e877961d2485c941efdddd7f1f4f4",
    "lineIndex": 17,
    "before": "/ ：Tiểu Vương mượn sách của tôi mất rồi.",
    "fix": "/ Tiểu Vương mượn sách của tôi mất rồi.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray full-width colon after closing pinyin slash."
  },
  {
    "id": "ba8b5739807544a7a22bb84b4d48335d",
    "lineIndex": 2,
    "before": "- 不屑 (于) + Động từ + Động từ song âm tiết",
    "fix": "- 不屑 (于) + Động từ / Động từ song âm tiết",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Formula wrongly requires two consecutive verbs after 不屑(于)."
  },
  {
    "id": "ba8b5739807544a7a22bb84b4d48335d",
    "lineIndex": 6,
    "before": "lù chū liǎo",
    "fix": "lù chū le",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of aspect particle 了 in 露出了 (le, not liǎo)."
  },
  {
    "id": "ba8b5739807544a7a22bb84b4d48335d",
    "lineIndex": 7,
    "before": "bu xiè",
    "fix": "bùxiè",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Missing tone mark on 不 (bu -> bù)."
  },
  {
    "id": "bc6a8ffa3a7043eb9bd25f10ae840090",
    "lineIndex": 3,
    "before": "Không có trí thức thì sẽ không có ước mơ.",
    "fix": "Không có tri thức thì sẽ không có ước mơ.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"知识\" means \"tri thức\" (knowledge), not \"trí thức\" (intellectuals)."
  },
  {
    "id": "bc72235ef0714c42b9ff3379d9f43533",
    "lineIndex": 2,
    "before": "xiāngchǔ dé fēicháng zhī hǎo",
    "fix": "xiāngchǔ de fēicháng zhī hǎo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle \"得\" should be neutral tone \"de\", not \"dé\"."
  },
  {
    "id": "bc72235ef0714c42b9ff3379d9f43533",
    "lineIndex": 3,
    "before": "xiāngchǔ dé bù hǎo",
    "fix": "xiāngchǔ de bù hǎo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle \"得\" should be neutral tone \"de\", not \"dé\"."
  },
  {
    "id": "bd59c958a9884089b2cd6cb636c758b7",
    "lineIndex": 2,
    "before": "Xà phòng không tạo bọt nhiều trong nước.",
    "fix": "Xà phòng không tạo được nhiều bọt trong nước cứng.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese translation omits \"硬\" (hard) from \"硬水\" (nước cứng / hard water)."
  },
  {
    "id": "5d012f503c0640808c0f83f1d5cf02f8",
    "lineIndex": 6,
    "before": "nhằm châm biến nguyện vọng",
    "fix": "nhằm châm biếm nguyện vọng",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"châm biến\" instead of \"châm biếm\"."
  },
  {
    "id": "63180bfde5bf4c5aa68808d2369c4ced",
    "lineIndex": 8,
    "before": "别人都不说，骗你说，看把你能的。 /Biérén dōu bù shuō, piàn nǐ shuō, kàn bǎ nǐ néng de./ Người khác không nói, lừa bạn nói, xem ra bạn được đó.",
    "fix": "别人都不说，偏你说，看把你能的。 /Biérén dōu bù shuō, piān nǐ shuō, kàn bǎ nǐ néng de./ Người khác đều không nói, cứ mỗi mình bạn khăng khăng nói, xem cậu giỏi chưa kìa.",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Homophone typo \"骗\" (piàn, deceive) instead of \"偏\" (piān, insistently/contrarily), which also corrupted the pinyin and Vietnamese translation. Also \"看把你能的\" is sarcastic (\"xem cậu giỏi chưa kìa\"), not \"xem ra bạn được đó\"."
  },
  {
    "id": "63180bfde5bf4c5aa68808d2369c4ced",
    "lineIndex": 12,
    "before": "méi jiànguò shèn me cái shì",
    "fix": "méi jiànguò shénme cái shì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on \"什么\": \"shèn me\" (4th tone) instead of \"shénme\" (2nd tone + neutral)."
  },
  {
    "id": "9d253cc1368c4176bbe0e296201ac04a",
    "lineIndex": 3,
    "before": "好象一群陌生人",
    "fix": "好像一群陌生人",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Non-standard character variant \"好象\"; standard simplified Chinese spelling is \"好像\"."
  },
  {
    "id": "9e0e5a836f5a41afb5c594db23a6eceb",
    "lineIndex": 3,
    "before": "huí dào jiāxiāng zhǒng shù",
    "fix": "huí dào jiāxiāng zhòng shù",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone tone for \"种\" as verb \"to plant\": should be \"zhòng\" (4th tone), not \"zhǒng\" (3rd tone, noun \"seed/type\")."
  },
  {
    "id": "a196130bf42847d59902ced9c4281462",
    "lineIndex": 3,
    "before": "xiānghù huàn zhuó yīfú chuān",
    "fix": "xiānghù huàn zhe yīfu chuān",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle \"着\" is pronounced neutral \"zhe\", not \"zhuó\". Also \"衣服\" is normally \"yīfu\"."
  },
  {
    "id": "a196130bf42847d59902ced9c4281462",
    "lineIndex": 5,
    "before": "trao đổi chút thương thức liên lạc nhé.",
    "fix": "trao đổi chút phương thức liên lạc nhé.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"thương thức\" instead of \"phương thức\"."
  },
  {
    "id": "ac446d3473a74b179945376e4864b144",
    "lineIndex": 4,
    "before": "Chủ đề này nhìn thì đơn giản, không làm thì không biết, làm rồi thì thật sự không làm được!",
    "fix": "Bài này nhìn thì đơn giản, không làm thì không biết, làm rồi thì thật sự không làm được!",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"题目\" means problem/question/exercise (\"đề bài/bài này\"), not \"chủ đề\" (topic/theme)."
  },
  {
    "id": "a7db50eceff144bf91f2dadaa4397b70",
    "lineIndex": 5,
    "before": "这件衣服漂亮就漂亮，但也太贵了。 /Zhè jiàn yīfu piàoliang jiù piàoliang, dàn yě tài guìle./",
    "fix": "这件衣服漂亮是漂亮，但也太贵了。 /Zhè jiàn yīfu piàoliang shì piàoliang, dàn yě tài guìle./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character/pinyin for the target grammar pattern \"……是……\": uses \"就/jiù\" instead of \"是/shì\"."
  },
  {
    "id": "b48b326ebf9441ee9b4fb62c8a6fed0f",
    "lineIndex": 2,
    "before": "nhưng cô ấy vẫn tiếp tục trợ giúp.",
    "fix": "nhưng cô ấy vẫn đang gắng gượng chống đỡ.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong Vietnamese translation: \"支撑\" means to hold on / endure / support oneself, not \"trợ giúp\" (help others; confused with \"支援\")."
  },
  {
    "id": "b48b326ebf9441ee9b4fb62c8a6fed0f",
    "lineIndex": 4,
    "before": "Suīrán nǐ de chéngjī hěn hǎo",
    "fix": "Suīrán nǐ de chéngjì hěn hǎo",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Standard HSK/mainland pronunciation of \"成绩\" is \"chéngjì\" (4th tone), not \"chéngjī\" (1st tone)."
  },
  {
    "id": "ba4f2e6d3c4b491686cef3cb754d57e1",
    "lineIndex": 3,
    "before": "/Rénmen chángcháng shuō, tóngniánshídài de shēnghuó wúyōuwúlǜ, lìngrén huáiniàn./ Rénmen chángcháng shuō, tóngnián shídài de shēnghuó wú yōu wú lǜ, lìng rén huáiniàn. Người ta thường nói",
    "fix": "/Rénmen chángcháng shuō, tóngniánshídài de shēnghuó wúyōuwúlǜ, lìngrén huáiniàn./ Người ta thường nói",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Entire pinyin sentence is duplicated right after the closing slash before the Vietnamese translation."
  },
  {
    "id": "bf400d875153426f8b9ba935e80a5499",
    "lineIndex": 3,
    "before": "Lǎo píng zhǎng dé biétí duō",
    "fix": "Lǎo Píng zhǎng de biétí duō",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle \"得\" should be neutral tone \"de\", not \"dé\"."
  },
  {
    "id": "bf400d875153426f8b9ba935e80a5499",
    "lineIndex": 4,
    "before": "他的护片丢了，别提多着急了. /Tā de hù piàn diūle",
    "fix": "他的护照丢了，别提多着急了。 /Tā de hùzhào diūle",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese character \"护片\" (hù piàn) instead of \"护照\" (hùzhào, passport)."
  },
  {
    "id": "bf400d875153426f8b9ba935e80a5499",
    "lineIndex": 5,
    "before": "/Wǒ de méiguī huā kāile",
    "fix": "/Wǒ jiā de méiguī huā kāile",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin omits \"jiā\" for \"家\" in \"我家的玫瑰花开了\"."
  },
  {
    "id": "c059baafc73c4d20ba6738397299c103",
    "lineIndex": 5,
    "before": "ra vào bàng phương tiện xe đạp.",
    "fix": "ra vào bằng phương tiện xe đạp.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"bàng\" instead of \"bằng\"."
  },
  {
    "id": "c16dbe1858ba4218a60a14f1658d4aee",
    "lineIndex": 7,
    "before": "连起码的信任的都没有，怎么结婚啊？ /Lián qǐmǎ de xìnrèn de dōu méiyǒu",
    "fix": "连起码的信任都没有，怎么结婚啊？ /Lián qǐmǎ de xìnrèn dōu méiyǒu",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Stray duplicate particle \"的\" after \"信任\" in both Hanzi and pinyin."
  },
  {
    "id": "c2e64cd5050d4fd1a53dc0cbb46f68ce",
    "lineIndex": 4,
    "before": "自已人，不必客气嘛。",
    "fix": "自己人，不必客气嘛。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese character \"已\" (yǐ) instead of \"己\" (jǐ) in \"自己人\"."
  },
  {
    "id": "c3f4d612f59e43a4b9e65a2c91014624",
    "lineIndex": 1,
    "before": "Cấu trúc: 置… 而不顾",
    "fix": "Cấu trúc: 置… 于不顾 / 置… 而不顾",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "Structure line lists only \"置…而不顾\", omitting the title pattern \"置…于不顾\" used in the first example."
  },
  {
    "id": "c4fa03b4a793418f943b394d2e29aac2",
    "lineIndex": 3,
    "before": "Cuộc sống không đến nỗi khiến bạn gặp phải những chuyện không may, mà nó do chính những quan niệm bi quan của bạn mang lại.",
    "fix": "Trong cuộc sống, thay vì nói rằng bạn có những chuyện không may xảy ra, chi bằng nói rằng điều đó do chính những quan niệm bi quan của bạn mang lại.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslates \"与其说你有不幸的事实存在\" as \"không đến nỗi khiến bạn gặp phải những chuyện không may\", breaking the \"与其说……倒不如说……\" comparison meaning."
  },
  {
    "id": "c9baf93ba3e2440988c930d77dc52f4b",
    "lineIndex": 4,
    "before": "wǔdǎo jiā dàng chǎng gěi dàjiā",
    "fix": "wǔdǎo jiā dāngchǎng gěi dàjiā",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target grammar word \"当场\": should be \"dāngchǎng\" (1st tone), not \"dàng chǎng\" (4th tone)."
  },
  {
    "id": "10f9624689c74ab4b091d669a52dc87f",
    "lineIndex": 0,
    "before": "Phó từ \"不由得 (bùyóudé)\" mang nghĩa \"đành phải, không nhịn được\".",
    "fix": "Phó từ \"不由得 (bùyóude)\" mang nghĩa \"không khỏi, không nhịn được\".",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Two errors on target word: \"得\" in \"不由得\" is neutral tone \"de\" (not \"dé\"), and meaning is \"không khỏi/không kìm được\", not \"đành phải\" (which is 不得不/只好)."
  },
  {
    "id": "10f9624689c74ab4b091d669a52dc87f",
    "lineIndex": 3,
    "before": "háizimen dōu bùyóudé dà jiào qǐlái",
    "fix": "háizimen dōu bùyóude dà jiào qǐlái",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "\"得\" in \"不由得\" is neutral tone \"de\", not \"dé\"."
  },
  {
    "id": "10f9624689c74ab4b091d669a52dc87f",
    "lineIndex": 4,
    "before": "wáng xiǎojiě bùyóudé yǒudiǎn dānxīn",
    "fix": "Wáng xiǎojiě bùyóude yǒudiǎn dānxīn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "\"得\" in \"不由得\" is neutral tone \"de\", not \"dé\"."
  },
  {
    "id": "10f9624689c74ab4b091d669a52dc87f",
    "lineIndex": 5,
    "before": "tā yě bùyóudé gēnzhe tiào qǐwǔ lái",
    "fix": "tā yě bùyóude gēnzhe tiào qǐ wǔ lái",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "\"得\" in \"不由得\" is neutral tone \"de\", not \"dé\"."
  },
  {
    "id": "12e6d4c8050a455e96c0eae8004a05c2",
    "lineIndex": 0,
    "before": "Hâ: u tố \"~者\" đứng sau danh từ đóng vai trò làm bổ ngữ. Hâ: u tố \"~者\"",
    "fix": "Hậu tố \"~者\" đứng sau danh từ đóng vai trò làm bổ ngữ. Hậu tố \"~者\"",
    "severity": "major",
    "category": "formatting",
    "issue": "Garbled OCR/encoding text \"Hâ: u tố\" appears twice instead of \"Hậu tố\"."
  },
  {
    "id": "12e6d4c8050a455e96c0eae8004a05c2",
    "lineIndex": 0,
    "before": "đứng sau danh từ đóng vai trò làm bổ ngữ.",
    "fix": "đứng sau động từ, tính từ hoặc cụm từ để tạo thành danh từ chỉ người.",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Incorrect grammar rule: \"~者\" attaches to verbs/adjectives/phrases (like 读, 患, 劳动, 志愿 in the examples) to nominalize them into nouns denoting people, not after nouns as a complement (bổ ngữ)."
  },
  {
    "id": "12e6d4c8050a455e96c0eae8004a05c2",
    "lineIndex": 2,
    "before": "- 读者 /dúzhě/ đọc giả",
    "fix": "- 读者 /dúzhě/ độc giả",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese spelling typo: \"đọc giả\" instead of \"độc giả\"."
  },
  {
    "id": "13dabd7c735347d28eabb9eeaf82550b",
    "lineIndex": 2,
    "before": "Cấu trúc:",
    "fix": "",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray duplicate empty \"Cấu trúc:\" line right after the populated structure line."
  },
  {
    "id": "141aea8067d5487b9a5289321f0b2e19",
    "lineIndex": 4,
    "before": "nghe hhay không thì tùy",
    "fix": "nghe hay không thì tùy",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"hhay\" instead of \"hay\"."
  },
  {
    "id": "15d36fe4faa64215993ce43e3a3ce916",
    "lineIndex": 0,
    "before": "sự việc đó đã hoàng thành",
    "fix": "sự việc đó đã hoàn thành",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"hoàng thành\" instead of \"hoàn thành\"."
  },
  {
    "id": "15d36fe4faa64215993ce43e3a3ce916",
    "lineIndex": 3,
    "before": "先在一个别班进行实验，进而在全校推广。 /Xīn de jiàoxué fǎ xiān zài yīgè bié bān jìnxíng shíyàn",
    "fix": "先在个别班进行实验，进而在全校推广。 /Xīn de jiàoxué fǎ xiān zài gèbié bān jìnxíng shíyàn",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Extra \"一\" before \"个别班\" splits \"个别\" into ungrammatical \"一个别班\" (/yīgè bié bān/)."
  },
  {
    "id": "1d0a476e7b4c4bddac99fbf7e9ae2ea8",
    "lineIndex": 1,
    "before": "Cấu trúc: 未免 + Động từ/ Hình dùng từ",
    "fix": "Cấu trúc: 未免 + Động từ/ Hình dung từ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"Hình dùng từ\" instead of \"Hình dung từ\"."
  },
  {
    "id": "1d0a476e7b4c4bddac99fbf7e9ae2ea8",
    "lineIndex": 4,
    "before": "tā juédé nàyàng wèimiǎn",
    "fix": "tā juéde nàyàng wèimiǎn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Standard pronunciation of \"觉得\" is \"juéde\" (neutral tone on \"de\"), not \"juédé\"."
  },
  {
    "id": "4a80eb2e15fb46629c8b8003591e7149",
    "lineIndex": 5,
    "before": "恰巧我要做的车来了。",
    "fix": "恰巧我要坐的车来了。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese character \"做\" (to do/make) instead of \"坐\" (to ride/take a vehicle)."
  },
  {
    "id": "4a80eb2e15fb46629c8b8003591e7149",
    "lineIndex": 7,
    "before": "Phó từ \"恰巧\" mang nghĩa \"vừa khéo, đúng lúc\"",
    "fix": "",
    "severity": "minor",
    "category": "formatting",
    "issue": "Duplicate heading and structure block inserted in the middle of the entry's examples (merged duplicate entry)."
  },
  {
    "id": "cef65a54349b45758007cc499dbbd882",
    "lineIndex": 6,
    "before": "xiàngzhele mó shì de",
    "fix": "xiàng zháole mó shì de",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone pronunciation for \"着\" in \"着了魔\" (possessed by): should be \"zháo\" (2nd tone), not \"zhe\"."
  },
  {
    "id": "cef65a54349b45758007cc499dbbd882",
    "lineIndex": 7,
    "before": "giống dì tôi quá.",
    "fix": "giống cô tôi quá.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"姑姑\" is paternal aunt (\"cô\"), not maternal aunt (\"dì\", 阿姨)."
  },
  {
    "id": "cef65a54349b45758007cc499dbbd882",
    "lineIndex": 9,
    "before": "Měngrán jiān, yī zhǐ bàozi",
    "fix": "Měngrán jiān, yī zhī bàozi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on measure word \"只\" for animals: should be \"zhī\" (1st tone), not \"zhǐ\" (3rd tone, \"only\")."
  },
  {
    "id": "eefca0e90e024d17ae8827eaacf45f97",
    "lineIndex": 2,
    "before": "Zhèngfǔ bù yìng gāi guòyú",
    "fix": "Zhèngfǔ bù yīnggāi guòyú",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on \"应\" in \"应该\" (should): must be \"yīnggāi\" (1st tone), not \"yìng gāi\" (4th tone, \"respond\")."
  },
  {
    "id": "eefca0e90e024d17ae8827eaacf45f97",
    "lineIndex": 3,
    "before": "Fùmǔ bù yìng gāi guòyú zhòngshì háizi de xuéxí chéngjī",
    "fix": "Fùmǔ bù yīnggāi guòyú zhòngshì háizi de xuéxí chéngjì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on \"应该\" (\"yìng gāi\" -> \"yīnggāi\") and non-mainland tone on \"成绩\" (\"chéngjī\" -> \"chéngjì\")."
  },
  {
    "id": "d55cebb897f547f58b0f7a8ef292b8b9",
    "lineIndex": 3,
    "before": "yǐ dàliàng de shìshí wèi lùnjù zhèngmíngliǎo zìjǐ de jiélùn",
    "fix": "yǐ dàliàng de shìshí wéi lùnjù zhèngmíngle zìjǐ de jiélùn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Two polyphone tone errors: aspect particle \"了\" in \"证明了\" must be \"le\" (not \"liǎo\"), and \"为\" in \"以…为…\" (take as) is standard \"wéi\" (2nd tone, not \"wèi\")."
  },
  {
    "id": "d55cebb897f547f58b0f7a8ef292b8b9",
    "lineIndex": 5,
    "before": "Yǐ xiānjìn kējì wèi shǒuduàn, yǐ fāzhǎn shēngchǎnlì wèi mùbiāo.",
    "fix": "Yǐ xiānjìn kējì wéi shǒuduàn, yǐ fāzhǎn shēngchǎnlì wéi mùbiāo.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "In \"以A为B\" meaning \"take A as B\", \"为\" is standard \"wéi\" (2nd tone), not \"wèi\" (4th tone, \"for\")."
  },
  {
    "id": "d78c00f2cff84dfbbc4ae46f3c87f24d",
    "lineIndex": 3,
    "before": "Bọn họ đi dọc đông đi dọc tây cuối cùng cũng lập ra đội ngũ này.",
    "fix": "Bọn họ làm chỗ này một chút, chỗ kia một chút, cuối cùng cũng lập ra được một đội ngũ.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"东一搞，西一搞\" means doing things here and there (\"làm chỗ này một chút, chỗ kia một chút\"), not literally walking east and west (\"đi dọc đông đi dọc tây\")."
  },
  {
    "id": "d78c00f2cff84dfbbc4ae46f3c87f24d",
    "lineIndex": 4,
    "before": "dàochù gānyù hǎo dé duō",
    "fix": "dàochù gānyù hǎo de duō",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle \"得\" should be neutral tone \"de\", not \"dé\"."
  },
  {
    "id": "d97687090329401fb9e8777d5acd502c",
    "lineIndex": 14,
    "before": "váng không ra sáng, tối không ra tối",
    "fix": "sáng không ra sáng, tối không ra tối",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"váng\" instead of \"sáng\"."
  },
  {
    "id": "d97687090329401fb9e8777d5acd502c",
    "lineIndex": 20,
    "before": "không bỏ cái cũ thì không xây dựng được cái mới",
    "fix": "không bịt chặn thì không khơi thông được",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong Vietnamese translation copy-pasted from \"不破不立\"; \"不塞不流\" means \"without blocking (the wrong), (the right) will not flow\"."
  },
  {
    "id": "d97687090329401fb9e8777d5acd502c",
    "lineIndex": 21,
    "before": "không bỏ cái cũ thì không xây dựng được cái mới",
    "fix": "không ngăn chặn thì không thể tiến hành được",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong Vietnamese translation copy-pasted from \"不破不立\"; \"不止不行\" means \"without stopping (the wrong), (the right) cannot proceed\"."
  },
  {
    "id": "de0e369abfd34c579b50c468cd5ab5d4",
    "lineIndex": 3,
    "before": "Đến mức tại sao lại làm như vậy, vẫn không có ai đưa ra câu trả lời rõ ràng.",
    "fix": "Còn về việc tại sao lại nên làm như vậy, vẫn chưa có ai đưa ra câu trả lời rõ ràng.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Misplaced under sense 1 (\"đến mức\") and mistranslated: \"至于\" here introduces a topic (sense 2, \"còn về / về phần\"), not a degree (\"đến mức\")."
  },
  {
    "id": "de0e369abfd34c579b50c468cd5ab5d4",
    "lineIndex": 7,
    "before": "tā xiànzài rìziguò dé bùcuò",
    "fix": "tā xiànzài rìzi guò de bùcuò",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle \"得\" should be neutral tone \"de\", not \"dé\"."
  },
  {
    "id": "e11d205faa5a4c4da643733db900a497",
    "lineIndex": 3,
    "before": "不只是蓝领工人失去了工作，而是每一个人。 /Bù zhǐshì lánlǐng gōngrén shīqùle gōngzuò, ér shì měi yīgè rén./",
    "fix": "不只是蓝领工人失去了工作，而且是每一个人。 /Bù zhǐshì lánlǐng gōngrén shīqùle gōngzuò, érqiě shì měi yīgè rén./",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Example pairs \"不只是\" with contrastive \"而是\" (used with \"不是\") instead of progressive \"而且是/也是\", mismatching the entry's target pattern \"不只是……，(而且)也是……\"."
  },
  {
    "id": "e11d205faa5a4c4da643733db900a497",
    "lineIndex": 4,
    "before": "它不只是给穷人钱，而是努力教育人们，为他们提供脱贫所需的工具。 /Tā bù zhǐshì gěi qióngrén qián, ér shì nǔlì jiàoyù rénmen, wèi tāmen tígōng tuōpín suǒ xū de gōngjù./",
    "fix": "它不只是给穷人钱，而且是努力教育人们，为他们提供脱贫所需的工具。 /Tā bù zhǐshì gěi qióngrén qián, érqiě shì nǔlì jiàoyù rénmen, wèi tāmen tígōng tuōpín suǒ xū de gōngjù./",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Example pairs \"不只是\" with contrastive \"而是\" instead of progressive \"而且是/也是\", mismatching the entry's target pattern."
  },
  {
    "id": "e28e0031aec747779932f79979c9dc2d",
    "lineIndex": 3,
    "before": "trong thời gian rãnh rỗi",
    "fix": "trong thời gian rảnh rỗi",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese spelling typo: \"rãnh rỗi\" instead of \"rảnh rỗi\"."
  },
  {
    "id": "e33a39ac28e34321a20c28654b641f7e",
    "lineIndex": 5,
    "before": "viết tiểu thuyết chủ là sở thích của anh ấy mà thôi.",
    "fix": "viết tiểu thuyết chỉ là sở thích của anh ấy mà thôi.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"chủ\" instead of \"chỉ\"."
  },
  {
    "id": "f198c47b49254c639b68c05d292b5955",
    "lineIndex": 2,
    "before": "gāi kāimén jiù dé kāimén",
    "fix": "gāi kāimén jiù děi kāimén",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Modal verb \"得\" meaning \"must/have to\" is pronounced \"děi\" (3rd tone), not \"dé\" (2nd tone)."
  },
  {
    "id": "f2eb4977dc8c4b0e8a6d76d295f7eda5",
    "lineIndex": 5,
    "before": "这岂不是大顺从他了吗 ? /Duì zhàngfū dehuà nǐ cónglái bu shuō bàn gè bù zì, zhè qǐ bùshì dà shùncóng tāle ma?/ Bạn không bao giờ nói không với chồng, đó chẳng phải là một sự phục tùng tuyệt vời đối với anh ấy sao?",
    "fix": "这岂不是太顺从他了吗？ /Duì zhàngfū dehuà nǐ cónglái bù shuō bàn gè bù zì, zhè qǐ bùshì tài shùncóng tāle ma?/ Bạn không bao giờ nói không với chồng, đó chẳng phải là quá phục tùng anh ấy sao?",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Typo \"大顺从\" (dà shùncóng) instead of \"太顺从\" (tài shùncóng, too submissive), which also caused the wrong translation \"một sự phục tùng tuyệt vời\"."
  },
  {
    "id": "f2eb4977dc8c4b0e8a6d76d295f7eda5",
    "lineIndex": 6,
    "before": "Bạn sẽ không làm anh ấy xấu hổ bằng cách chỉ ra lời nói dối của anh ấy trước mặt mọi người chứ?",
    "fix": "Bạn chỉ ra lời nói dối của anh ấy trước mặt mọi người chẳng phải sẽ khiến anh ấy rất xấu hổ sao?",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Rhetorical question \"岂不使他很尴尬?\" asserts that he WILL be embarrassed; the Vietnamese phrasing flips the implication (\"will you not embarrass him?\")."
  },
  {
    "id": "f2eb4977dc8c4b0e8a6d76d295f7eda5",
    "lineIndex": 7,
    "before": "Zhèyàng zuò qǐ bù gēng hǎo?",
    "fix": "Zhèyàng zuò qǐ bù gèng hǎo?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on \"更\" (\"even more\"): should be \"gèng\" (4th tone), not \"gēng\" (1st tone, \"change\")."
  },
  {
    "id": "dcb3dd767c7e46bda5b947c1ec97d4b3",
    "lineIndex": 0,
    "before": "Trợ từ \"啦 (lā)\" là kết hợp của hai chữ 了 và 啊",
    "fix": "Trợ từ \"啦 (la)\" là kết hợp của hai chữ 了 và 啊",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sentence-final modal particle \"啦\" is neutral tone \"la\", not 1st tone \"lā\"."
  },
  {
    "id": "dcb3dd767c7e46bda5b947c1ec97d4b3",
    "lineIndex": 2,
    "before": "duó dé guàn jūn lā!",
    "fix": "duó dé guànjūn la!",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sentence-final modal particle \"啦\" is neutral tone \"la\", not 1st tone \"lā\"."
  },
  {
    "id": "dcb3dd767c7e46bda5b947c1ec97d4b3",
    "lineIndex": 2,
    "before": "Môn cờ vua lại đoạt được hạng nhất rồi!",
    "fix": "Môn cờ vây lại đoạt chức vô địch rồi!",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"围棋\" is Go (\"cờ vây\"), not chess (\"cờ vua\", 国际象棋)."
  },
  {
    "id": "dcb3dd767c7e46bda5b947c1ec97d4b3",
    "lineIndex": 3,
    "before": "bié zài shuō huà lā!",
    "fix": "bié zài shuōhuà la!",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sentence-final modal particle \"啦\" is neutral tone \"la\", not 1st tone \"lā\"."
  },
  {
    "id": "dcb3dd767c7e46bda5b947c1ec97d4b3",
    "lineIndex": 4,
    "before": "tái fēng jiù yào lái lā!",
    "fix": "táifēng jiù yào lái la!",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sentence-final modal particle \"啦\" is neutral tone \"la\", not 1st tone \"lā\"."
  },
  {
    "id": "d502525cb6a3445aba3b79b1206fe11c",
    "lineIndex": 3,
    "before": "Wǒmen yìng běnzhe",
    "fix": "Wǒmen yīng běnzhe",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on modal verb \"应\" (\"should\"): must be \"yīng\" (1st tone), not \"yìng\" (4th tone, \"respond\")."
  },
  {
    "id": "d70521d2c2214733b1f80814d9f09fe9",
    "lineIndex": 1,
    "before": "Cấu trúc: 似 A 非 B",
    "fix": "Cấu trúc: 非 A 即 B",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Completely wrong formula copy-pasted from a different grammar point (\"似A非B\") instead of \"非A即B\"."
  },
  {
    "id": "d70521d2c2214733b1f80814d9f09fe9",
    "lineIndex": 3,
    "before": "非奸即盜 /fēi jiān jí dào/ không gian dâm cũng trộm cắp",
    "fix": "非奸即盗 /fēi jiān jí dào/ không gian trá thì cũng trộm cắp",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Uses traditional character \"盜\" instead of simplified \"盗\", and mistranslates \"奸\" (wicked/treacherous) as \"gian dâm\" (adultery)."
  },
  {
    "id": "db9ecf31965d4c5ba250d6d7db536a26",
    "lineIndex": 7,
    "before": "Sức khỏe của Đại Lý rất tốt",
    "fix": "Sức khỏe của Đại Lực rất tốt",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Name \"大力\" is \"Đại Lực\", not \"Đại Lý\" (大理)."
  },
  {
    "id": "039eefa84d584f1a913bcb3548657235",
    "lineIndex": 0,
    "before": "có nghĩa \"bạn giống như là…\".",
    "fix": "có nghĩa \"đồ … này! / cái đồ … nhà ngươi!\" (dùng để mắng mỏ, tức giận hoặc mỉa mai).",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong explanation contradicting both Chinese usage and the entry's own examples (\"tên trộm này\", \"tên lừa đảo\")."
  },
  {
    "id": "039eefa84d584f1a913bcb3548657235",
    "lineIndex": 2,
    "before": "我送你去警察！ /Hǎo nǐ gè xiǎotōur, gǎn tōu wǒ de dōngxi, wǒ sòng nǐ qù jǐngchá!/",
    "fix": "我送你去警察局！ /Hǎo nǐ gè xiǎotōur, gǎn tōu wǒ de dōngxi, wǒ sòng nǐ qù jǐngchájú!/",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Missing \"局\" after \"警察\"; \"送你去警察\" is ungrammatical because \"警察\" is a person, not a place (\"警察局\", police station)."
  },
  {
    "id": "06531c6294ce46fe86ad64d2cd05bd75",
    "lineIndex": 5,
    "before": "况且又不贵,，你就买下吧！",
    "fix": "况且又不贵，你就买下吧！",
    "severity": "minor",
    "category": "formatting",
    "issue": "Double comma \",，\" (half-width followed by full-width)."
  },
  {
    "id": "3ae833d8fe114ec59e400e74d8b3becc",
    "lineIndex": 10,
    "before": "bǎ tā jí dǎo zài dì",
    "fix": "bǎ tā jī dǎo zài dì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for 击 (jī, 1st tone) in 击倒; written as jí (2nd tone)."
  },
  {
    "id": "3b2f0125829541e2993116493c42258a",
    "lineIndex": 0,
    "before": "\"ngoài ra, hơn thế nữa\"",
    "fix": "\"tiến hành, thực hiện, xử lý (đối với sự vật nào đó)\"",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Definition gives \"ngoài ra, hơn thế nữa\" (confusing 加以 with 加之/此外) instead of its actual verbal meaning."
  },
  {
    "id": "3f63f0f6bdae4726a6944e331cc30811",
    "lineIndex": 3,
    "before": "yán chóng yǐngxiǎngle",
    "fix": "yánzhòng yǐngxiǎngle",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong initial and tone for 重 in 严重: written as chóng instead of zhòng."
  },
  {
    "id": "3dc3bf5b40474357a321b82e3c2ff4b7",
    "lineIndex": 2,
    "before": "jiànkāng wèi dàijià",
    "fix": "jiànkāng wéi dàijià",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone tone for 为 in 以……为代价: should be wéi (2nd tone), inconsistent with c[3] which correctly uses wéi."
  },
  {
    "id": "3dc3bf5b40474357a321b82e3c2ff4b7",
    "lineIndex": 4,
    "before": "qīngchūn wèi dàijià",
    "fix": "qīngchūn wéi dàijià",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone tone for 为 in 以……为代价: should be wéi (2nd tone), inconsistent with c[3] which correctly uses wéi."
  },
  {
    "id": "3e2b11fdb6814766ad30ac579b8b755d",
    "lineIndex": 2,
    "before": "说慌",
    "fix": "说谎",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese character: 慌 (panic) instead of 谎 (lie) in 说谎."
  },
  {
    "id": "3e2b11fdb6814766ad30ac579b8b755d",
    "lineIndex": 2,
    "before": "shuō huāng, tā zìjǐ què zhào shuō bu wù",
    "fix": "shuō huǎng, tā zìjǐ què zhào shuō bù wù",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for 谎 (huǎng, 3rd tone; written as huāng following the typo 说慌) and missing tone mark on 不 (bu -> bù)."
  },
  {
    "id": "3e2b11fdb6814766ad30ac579b8b755d",
    "lineIndex": 5,
    "before": "她也照跑不误",
    "fix": "他也照跑不误",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Pronoun mismatch within the same sentence: first clause uses 他 (\"ông ấy\") but second clause switches to 她."
  },
  {
    "id": "453fe8d9c8ea40608f556b4d5aac2bb4",
    "lineIndex": 4,
    "before": "jí yǔ nín",
    "fix": "jǐyǔ nín",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for 给 in 给予: written as jí (2nd tone) instead of jǐ (3rd tone)."
  },
  {
    "id": "453fe8d9c8ea40608f556b4d5aac2bb4",
    "lineIndex": 5,
    "before": "thương không có chủ ngữ",
    "fix": "thường không có chủ ngữ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"thương\" instead of \"thường\"."
  },
  {
    "id": "4cdd38b9031c426fa2de5e7440dcb298",
    "lineIndex": 3,
    "before": "她却走了",
    "fix": "他却走了",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Pronoun mismatch within the same sentence: 需要他的时候 uses 他 but the next clause switches to 她 (Vietnamese translates both as \"anh ấy\")."
  },
  {
    "id": "4d3087b81657475998b4cf209df5b7ff",
    "lineIndex": 5,
    "before": "他爱吃的菜",
    "fix": "她爱吃的菜",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Pronoun mismatch: refers to 女儿 (daughter) with 他 instead of 她."
  },
  {
    "id": "4d93f55fce5c405bb16bf7ec93e617c2",
    "lineIndex": 4,
    "before": "Chúng tôi luyện tập thể dụng nhiều vì để tổt cho sức khỏe.",
    "fix": "Vì sức khỏe của chúng ta mà hãy luyện tập thể dục nhiều hơn.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Multiple Vietnamese typos (\"thể dụng\" -> \"thể dục\", \"tổt\" -> \"tốt\") and mistranslates the subjectless imperative/hortatory clause."
  },
  {
    "id": "51a20db99aa740d2a4df34b9b6eae6ec",
    "lineIndex": 2,
    "before": "Làm thế nào là nó dễ dàng để nhờ ai đó giúp đỡ?",
    "fix": "Nhờ người khác giúp đỡ đâu có dễ dàng gì?",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Broken machine-translated Vietnamese that obscures the rhetorical meaning of 谈何容易."
  },
  {
    "id": "5f78118828464944a0531ce655cae144",
    "lineIndex": 3,
    "before": "quá chớn",
    "fix": "quá trớn",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese spelling typo: \"quá chớn\" -> \"quá trớn\"."
  },
  {
    "id": "65cd019f862342c0ab3a84a636b0940f",
    "lineIndex": 2,
    "before": "sẽ có gia hạn tốc độ mới",
    "fix": "sẽ có quy định giới hạn tốc độ mới",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong Vietnamese translation: 限速规定 means \"quy định giới hạn tốc độ\", not \"gia hạn tốc độ\" (speed extension/renewal)."
  },
  {
    "id": "65cd019f862342c0ab3a84a636b0940f",
    "lineIndex": 3,
    "before": "Theo mọt quan chức",
    "fix": "Theo một quan chức",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"mọt\" -> \"một\"."
  },
  {
    "id": "675196466e7e401995eef71f95d268ad",
    "lineIndex": 3,
    "before": "不将就穿",
    "fix": "不讲究穿",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong word replacing the target grammar word: 将就 (make do) instead of 讲究 (be particular about), which also contradicts 什么都行."
  },
  {
    "id": "675196466e7e401995eef71f95d268ad",
    "lineIndex": 3,
    "before": "bù jiāng jiù chuān",
    "fix": "bù jiǎngjiu chuān",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pinyin following typo 将就 instead of target word 讲究 (jiǎngjiu)."
  },
  {
    "id": "675196466e7e401995eef71f95d268ad",
    "lineIndex": 3,
    "before": "Anh ấy có thể mặc bất cứ thứ gì anh ấy muốn.",
    "fix": "Anh ấy không cầu kỳ chuyện ăn mặc, mặc gì cũng được.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese translation drops the meaning of 不讲究 (\"không cầu kỳ chuyện ăn mặc\")."
  },
  {
    "id": "675196466e7e401995eef71f95d268ad",
    "lineIndex": 5,
    "before": "中文美食讲究色、香、味俱全。 /Zhōngwén měishí",
    "fix": "中国美食讲究色、香、味俱全。 /Zhōngguó měishí",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese word: 中文 means Chinese language, not Chinese cuisine (should be 中国美食 / 中华美食)."
  },
  {
    "id": "6757dd8638a44378ad9ac49b57f3bd12",
    "lineIndex": 5,
    "before": "他年纪和没有经验。 /Wǒmen yīngdāng tǐliàng tā niánjì hé",
    "fix": "他年纪小和没有经验。 /Wǒmen yīngdāng tǐliàng tā niánjì xiǎo hé",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Missing adjective 小 in 他年纪小 (translated as \"sự non nớt\" in Vietnamese); 他年纪和没有经验 is ungrammatical."
  },
  {
    "id": "6757dd8638a44378ad9ac49b57f3bd12",
    "lineIndex": 5,
    "before": "Chung ta nên thông cảm",
    "fix": "Chúng ta nên thông cảm",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"Chung ta\" -> \"Chúng ta\"."
  },
  {
    "id": "685f5a8d5fd44330bd9f72c4b772f8d1",
    "lineIndex": 0,
    "before": "trìu tượng, mãi không không bằng",
    "fix": "trừu tượng, mãi không bằng",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo (\"trìu tượng\" -> \"trừu tượng\") and duplicated word (\"không không bằng\")."
  },
  {
    "id": "83f5cdd8eca44e7f87ee40554c56432c",
    "lineIndex": 3,
    "before": "fǎ zhǎn",
    "fix": "fāzhǎn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for 发 in 发展: written as fǎ (3rd tone) instead of fā (1st tone)."
  },
  {
    "id": "86048a10a6814e588c92cfcade98ed5c",
    "lineIndex": 3,
    "before": "xiěyè zhōng",
    "fix": "xuèyè zhōng",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Non-standard mainland HSK pronunciation for 血液: should be xuèyè, not xiěyè."
  },
  {
    "id": "9340ab09be1b4730aee6947fda7a0c7d",
    "lineIndex": 4,
    "before": "bạn bạn nghĩ gì thì nó là vậy chắc?",
    "fix": "bạn nghĩ gì thì nó là vậy chắc?",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Duplicated word \"bạn bạn\" in Vietnamese translation."
  },
  {
    "id": "9b8e51b69cfc435ba67e68a7d7a01c99",
    "lineIndex": 0,
    "before": "Danh lượng từ \"番 (fān )\" dành cho cho",
    "fix": "Động lượng từ \"番 (fān)\" dành cho",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong classifier category contradicting title (番 is a verbal classifier/động lượng từ, not danh lượng từ) and duplicated word \"cho cho\"."
  },
  {
    "id": "2b9a2dce9e424c5990d7d07220b5d23f",
    "lineIndex": 3,
    "before": "jiǔ gànle",
    "fix": "jiǔ gānle",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone tone for 干 in 把酒干了 (\"drink dry\"): should be gān (1st tone), not gàn (4th tone)."
  },
  {
    "id": "34ade36bd69744648a89c4bad25d9a1b",
    "lineIndex": 3,
    "before": "nà lí yǐ biàn yú néng jí shí cān jiā kāi mù dián lǐ",
    "fix": "nàlǐ yǐ biàn yú néng jí shí cān jiā kāi mù diǎnlǐ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Two tone errors: 那里 written as nà lí (should be nàlǐ) and 典礼 written as dián lǐ (should be diǎnlǐ)."
  },
  {
    "id": "37a0527657404157b26fcee0eb8f96e0",
    "lineIndex": 3,
    "before": "yǒu shé me kùnnán",
    "fix": "yǒu shénme kùnnán",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Misspelled/wrong pinyin for 什么: written as \"shé me\" instead of \"shénme\"."
  },
  {
    "id": "6d613c16683e426d8e3aa53872fc13c4",
    "lineIndex": 5,
    "before": "Tā yào dì nà běn shū",
    "fix": "Tā yào de nà běn shū",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone reading for structural particle 的: written as dì (4th tone) instead of de."
  },
  {
    "id": "6d613c16683e426d8e3aa53872fc13c4",
    "lineIndex": 5,
    "before": "yêu cầu.Phó từ",
    "fix": "yêu cầu.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray text \"Phó từ\" glued onto the end of the Vietnamese translation."
  },
  {
    "id": "6e1900ec505b4fdfb23479b979fe9de3",
    "lineIndex": 4,
    "before": "hầu hết những người dưới 30 tuổi đều nghĩ rằng",
    "fix": "mọi người dưới 30 tuổi không ai không nghĩ rằng",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"hầu hết\" (most) contradicts 凡是…无一不 (all without exception), weakening the core grammar point."
  },
  {
    "id": "6fd717d1712e4dd1b8e59df69125b412",
    "lineIndex": 7,
    "before": "khoảng chừng ba mươi tuổi",
    "fix": "nhiều nhất là ba mươi tuổi",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese omits the core meaning of 至多 (\"nhiều nhất / tối đa\"), translating it loosely as \"khoảng chừng\" (approximately)."
  },
  {
    "id": "70e8ec04328f461788b913426e56bf5e",
    "lineIndex": 5,
    "before": "Wǒ dū hènbudé",
    "fix": "Wǒ dōu hènbudé",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone pronunciation for 都 (\"even/already\"): written as dū (capital) instead of dōu."
  },
  {
    "id": "7b67f43d4b2f477ea6529a4fe9812162",
    "lineIndex": 6,
    "before": "Lấy mô:t ví du: là đủ",
    "fix": "Lấy một ví dụ là đủ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Garbled Vietnamese diacritics: \"mô:t ví du:\" -> \"một ví dụ\"."
  },
  {
    "id": "0b757b4906364706a34268912942d860",
    "lineIndex": 4,
    "before": "Yǒu shé me yìjiàn",
    "fix": "Yǒu shénme yìjiàn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Misspelled/wrong pinyin for 什么: written as \"shé me\" instead of \"shénme\"."
  },
  {
    "id": "0f3f248dae584664a36c6eab93fa8a79",
    "lineIndex": 4,
    "before": "fùcái lùntán",
    "fix": "cáifù lùntán",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Reversed pinyin syllables for 财富: written as fùcái instead of cáifù."
  },
  {
    "id": "32cf27a59379456e80e4cde1001b6a88",
    "lineIndex": 0,
    "before": "Danh lượng từ \"声 (shēng)\"",
    "fix": "Động lượng từ \"声 (shēng)\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong classifier category contradicting title (声 in 说一声/喊了一声 is a động lượng từ, not danh lượng từ)."
  },
  {
    "id": "342db9b16d1d4de69ed4c805ea6158a3",
    "lineIndex": 2,
    "before": "hái yǒu shé me hǎoshuō de",
    "fix": "hái yǒu shénme hǎoshuō de",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Misspelled/wrong pinyin for 什么: written as \"shé me\" instead of \"shénme\"."
  },
  {
    "id": "4dc519c0d8be4a139ecbe54cefd17c87",
    "lineIndex": 3,
    "before": "/Tā de bìng zuìjìn jǐ tiān rì jiàn hǎozhuǎn, zuótiān zhōngyú kāngfù chūyuànle./",
    "fix": "/Yánzhòng de jíbìng shǐ Lǎo Zhāng yuánběn jiànzhuàng de shēntǐ rì jiàn shuāiruò qǐlái./",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Completely wrong pinyin copy-pasted from the previous example sentence (c[2])."
  },
  {
    "id": "6bf1a356196440d0ad83d7f9fd56604c",
    "lineIndex": 4,
    "before": "古典了团",
    "fix": "古典乐团",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong Chinese character: 了 instead of 乐 in 乐团 (orchestra)."
  },
  {
    "id": "6bf1a356196440d0ad83d7f9fd56604c",
    "lineIndex": 4,
    "before": "/Đoàn kịch cổ điển Trung Quốc này lần đầu tiên biểu diễn ở nước ngoài, kết quả được đánh giá rất cao./",
    "fix": "/Zhè zhī Zhōngguó gǔdiǎn yuètuán shǒucì zài guówài yǎnchū, jiéguǒ dà shòu hǎopíng./ Dàn nhạc cổ điển Trung Quốc này lần đầu tiên biểu diễn ở nước ngoài, kết quả được đánh giá rất cao.",
    "severity": "critical",
    "category": "missing_pinyin",
    "issue": "Vietnamese translation is placed inside /pinyin/ slashes with no pinyin at all, and mistranslates 乐团 (dàn nhạc) as \"đoàn kịch\" (theater troupe)."
  },
  {
    "id": "76f9b5794dd54d4b9a47c0724e3ea6e9",
    "lineIndex": 4,
    "before": "不象来时的匆忙",
    "fix": "不像来时的匆忙",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Non-standard simplified character variant 象 instead of 像 in 不像."
  },
  {
    "id": "702fd67693894c518a1cb09e921c6b39",
    "lineIndex": 4,
    "before": "Cậu tử thử trước nhé",
    "fix": "Cậu tự thử trước nhé",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"tử\" -> \"tự\"."
  },
  {
    "id": "70e28f237ece4d2189562a84c7d4a548",
    "lineIndex": 4,
    "before": "shì zhǐ niǎo",
    "fix": "shì zhī niǎo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone tone for classifier 只 (bird): should be zhī (1st tone), not zhǐ (3rd tone)."
  },
  {
    "id": "74f0607f76524d61af6939a2856eed4b",
    "lineIndex": 3,
    "before": "Có chút không xuống sân khấu được.",
    "fix": "Có chút khó xử / bẽ mặt.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Overly literal translation of the idiom 下不来台 that hides its actual meaning (\"khó xử / bẽ mặt\")."
  },
  {
    "id": "4def5c54f3be49bda99e84843f867a6b",
    "lineIndex": 5,
    "before": "jílì dì bù ràng",
    "fix": "jílì de bù ràng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone reading for adverbial particle 地: written as dì (4th tone) instead of de."
  },
  {
    "id": "50e31971d729426885ce365fe8a07a0a",
    "lineIndex": 6,
    "before": "/Yángé lái jiǎng, jiàocái de nèiróng bìng bù duō, duō jiù duō zài dàliàng de liànxí tí./",
    "fix": "/Yángé lái jiǎng, jiàocái de nèiróng bìng bù duō, duō jiù duō zài dàliàng de liànxí tí./ Nói một cách nghiêm ngặt thì nội dung giáo trình không nhiều, nhiều là ở lượng bài tập lớn.",
    "severity": "major",
    "category": "missing_vi",
    "issue": "Missing Vietnamese translation after /pinyin/."
  },
  {
    "id": "51eaf47e66544f1e87225649c1e40fdf",
    "lineIndex": 2,
    "before": "Ông chủ có một cuộc sống",
    "fix": "Nhân vật chính có một cuộc sống",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong Vietnamese translation: 主人公 means \"nhân vật chính\" (protagonist), not \"ông chủ\" (boss)."
  },
  {
    "id": "51eaf47e66544f1e87225649c1e40fdf",
    "lineIndex": 2,
    "before": "Zhǔréngōngguòzhe",
    "fix": "Zhǔréngōng guòzhe",
    "severity": "minor",
    "category": "formatting",
    "issue": "Missing word boundary space between 主人公 and 过着 in pinyin."
  },
  {
    "id": "5209e6e1d4c74599b509bbfb74cd5650",
    "lineIndex": 2,
    "before": "shì ba le.",
    "fix": "shì bàle.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Missing tone mark on 罢 in 罢了 (should be bàle, matching c[3])."
  },
  {
    "id": "549d56a9a4c04e3cbcad9c1c9524fd63",
    "lineIndex": 5,
    "before": "biết ơi sự giúp đỡ",
    "fix": "biết ơn sự giúp đỡ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"biết ơi\" -> \"biết ơn\"."
  },
  {
    "id": "59c7961098da47b0929a90198bda6f53",
    "lineIndex": 3,
    "before": "nòng gàn ba, shěngdé",
    "fix": "nòng gān ba, shěngde",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone tone for 干 in 弄干 (\"dry\"): should be gān (1st tone), not gàn (4th tone); and neutral tone on 得 in 省得 (shěngde)."
  },
  {
    "id": "59c7961098da47b0929a90198bda6f53",
    "lineIndex": 4,
    "before": "Shěngdé gǎnmào",
    "fix": "Shěngde gǎnmào",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "得 in 省得 is neutral tone (shěngde), not 2nd tone (shěngdé)."
  },
  {
    "id": "59c7961098da47b0929a90198bda6f53",
    "lineIndex": 5,
    "before": "Shěngdé chídào",
    "fix": "Shěngde chídào",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "得 in 省得 is neutral tone (shěngde), not 2nd tone (shěngdé)."
  },
  {
    "id": "5b1360fc624d4fcbac03d93114cf10a8",
    "lineIndex": 3,
    "before": "这个展览的正题以当代艺术为主。 /Zhège zhǎnlǎn de zhèngtí",
    "fix": "这个展览的主题以当代艺术为主。 /Zhège zhǎnlǎn de zhǔtí",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "\"正题\" (main topic/thesis) is unnatural here and conflicts with the Vietnamese \"chủ đề chính\"; it should be \"主题\" (theme)."
  },
  {
    "id": "5b86a3a6e22841abab2ad8719035a25b",
    "lineIndex": 5,
    "before": "yú gàn",
    "fix": "yúgān",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone tone for \"干\" in \"鱼干\" (dried fish): should be 1st tone \"gān\" (dry), not 4th tone \"gàn\" (do/trunk)."
  },
  {
    "id": "238def94c7db4b799b0a2ce8d114cb49",
    "lineIndex": 3,
    "before": "wèi qǐdiǎn",
    "fix": "wéi qǐdiǎn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone tone for \"为\" in \"以……为起点\" (\"take ... as ...\"): should be 2nd tone \"wéi\", not 4th tone \"wèi\"."
  },
  {
    "id": "238def94c7db4b799b0a2ce8d114cb49",
    "lineIndex": 3,
    "before": "Chúng tôi khởi đầu bằng việc kinh doanh.",
    "fix": "Lấy mục tiêu kinh doanh làm điểm xuất phát.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese translation drops \"目标\" (mục tiêu) and invents \"Chúng tôi\" which is not in the Chinese sentence."
  },
  {
    "id": "238def94c7db4b799b0a2ce8d114cb49",
    "lineIndex": 4,
    "before": "wèi qǐdiǎn",
    "fix": "wéi qǐdiǎn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone tone for \"为\" in \"以……为起点\" (\"take ... as ...\"): should be 2nd tone \"wéi\", not 4th tone \"wèi\"."
  },
  {
    "id": "2708b7bf809d48b58b010f15e53c1991",
    "lineIndex": 7,
    "before": "Một số loại thảm họa tự nhiên đã khiến cho quần thể khủng long tuyệt chủng.",
    "fix": "Một loại thảm họa tự nhiên nào đó đã khiến quần thể khủng long ở khu vực này chết.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"某种\" is \"một loại ... nào đó\" (not \"một số loại\"), \"死亡\" is \"chết\" (not \"tuyệt chủng\"/灭绝), and \"该地区的\" is omitted."
  },
  {
    "id": "29b456cc2a8c4ecea2eb6c17c1c20351",
    "lineIndex": 5,
    "before": "hǔnluàn",
    "fix": "hùnluàn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for \"混\" in \"混乱\" (chaos): should be 4th tone \"hùn\", not 3rd tone \"hǔn\"."
  },
  {
    "id": "2bac465a4bf745ba9481792570a6f554",
    "lineIndex": 1,
    "before": "A + (不+) + 适用于 B",
    "fix": "A + (不) + 适用于 B",
    "severity": "minor",
    "category": "formatting",
    "issue": "Duplicate stray \"+\" inside parentheses in formula."
  },
  {
    "id": "2bac465a4bf745ba9481792570a6f554",
    "lineIndex": 3,
    "before": "juédé",
    "fix": "juéde",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for \"得\" in \"觉得\" (feel/think): should be neutral tone \"de\", not 2nd tone \"dé\"."
  },
  {
    "id": "2bac465a4bf745ba9481792570a6f554",
    "lineIndex": 3,
    "before": "Bạn nói điều này, áp dụng cho tất cả mọi người.",
    "fix": "Tôi thấy đạo lý bạn nói này thích hợp áp dụng cho tất cả mọi người.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese translation omits \"道理\" (đạo lý) and \"我觉得\" (tôi thấy)."
  },
  {
    "id": "2c6d04c8882b4bc0b82282e763261f49",
    "lineIndex": 3,
    "before": "Họ phải hối lộ thị trưởng trước thì kế hoạch của họ mới có thể được thực hiện.",
    "fix": "Chắc chắn là đã mua chuộc thị trưởng rồi thì kế hoạch của họ mới có thể được thực hiện.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"一定是\" expresses deduction (\"chắc chắn là đã\"), not obligation (\"phải ... trước\")."
  },
  {
    "id": "2f01d337b95c42aabf5a71b651463828",
    "lineIndex": 2,
    "before": "成心 + 跟 + chủ ngữ + 过不去",
    "fix": "成心 + 跟 + tân ngữ + 过不去",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "The slot after \"跟\" is the object (tân ngữ, e.g., 我 in \"成心跟我过不去\"), not the subject (\"chủ ngữ\")."
  },
  {
    "id": "2f01d337b95c42aabf5a71b651463828",
    "lineIndex": 3,
    "before": "成心 + 给 + chủ ngữ + 找麻烦",
    "fix": "成心 + 给 + tân ngữ + 找麻烦",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "The slot after \"给\" is the object (tân ngữ, e.g., 我们 in \"成心给我们找麻烦\"), not the subject (\"chủ ngữ\")."
  },
  {
    "id": "2f01d337b95c42aabf5a71b651463828",
    "lineIndex": 4,
    "before": "成心 + 让 + chủ ngữ + động từ",
    "fix": "成心 + 让 + tân ngữ + động từ",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "The slot after \"让\" is the object/pivot (tân ngữ, e.g., 你 in \"成心让你出丑\"), not the subject (\"chủ ngữ\")."
  },
  {
    "id": "2f01d337b95c42aabf5a71b651463828",
    "lineIndex": 6,
    "before": "có phải bạn có cố ý làm khó tôi không?",
    "fix": "có phải bạn cố ý làm khó tôi không?",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Redundant duplicated \"có\" in Vietnamese question phrasing."
  },
  {
    "id": "16f7df2a2aec43f782e6c4b3757b7932",
    "lineIndex": 4,
    "before": "Cô ấy trông rất đẹp trong bộ váy này.",
    "fix": "Bạn mặc bộ quần áo này cực kỳ đẹp.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong pronoun and noun: \"你\" is \"bạn\" (not \"cô ấy\"/她), and \"衣服\" is \"quần áo\" (not \"váy\"/裙子)."
  },
  {
    "id": "7484a8dfe8e74b6d892776a04ff50254",
    "lineIndex": 0,
    "before": "Cấu trúc: 偏 (偏) + Động từ/ Cụm động từ / Tính từ/ Danh từ",
    "fix": "Cấu trúc: Chủ ngữ + 偏 (偏) + Động từ / Cụm động từ / Tính từ",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Modal adverb \"偏\" does not directly modify a noun (\"+ Danh từ\")."
  },
  {
    "id": "7484a8dfe8e74b6d892776a04ff50254",
    "lineIndex": 2,
    "before": "- 他偏离了主题。 /Tā piānlíle zhǔtí./ Anh ấy lạc đề rồi.",
    "fix": "- 不让他去，他偏要去。 /Bù ràng tā qù, tā piān yào qù./ Không cho anh ấy đi, anh ấy cứ cố tình đi.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "\"偏离\" is a compound verb meaning \"deviate from\", not an example of the modal adverb \"偏\"."
  },
  {
    "id": "7484a8dfe8e74b6d892776a04ff50254",
    "lineIndex": 3,
    "before": "- 放弃你的偏见。 /Fàngqì nǐ de piānjiàn./ Hãy từ bỏ định kiến của bạn đi.",
    "fix": "- 外面下着大雨，他偏偏要出门。 /Wàimiàn xiàzhe dàyǔ, tā piānpiān yào chūmén./ Ngoài trời mưa to, anh ấy lại cứ nhất quyết ra ngoài.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "\"偏见\" is a noun meaning \"prejudice\", not an example of the modal adverb \"偏\"."
  },
  {
    "id": "e4b42e6860304ac7b54f6248bc02628e",
    "lineIndex": 3,
    "before": "- 公司坚持以人为本的指导思想，博纳贤才。/Gōng sī jiān chí yǐ rén wéi běn de zhí dǎo sī xiǎng, bó nà xián cái./",
    "fix": "- 公司坚持以人为本的指导思想，博纳贤才。 /Gōngsī jiānchí yǐ rén wéi běn de zhǐdǎo sīxiǎng, bónà xiáncái./ Công ty kiên trì tư tưởng chỉ đạo lấy con người làm gốc, rộng mở thu hút nhân tài.",
    "severity": "critical",
    "category": "missing_vi",
    "issue": "Missing Vietnamese translation after /pinyin/ on example line."
  },
  {
    "id": "ed3cc7b87fce49a8a93eec2fa9b2c9c4",
    "lineIndex": 4,
    "before": "lớ n",
    "fix": "lớn",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray space splitting Vietnamese word \"lớn\"."
  },
  {
    "id": "ed3cc7b87fce49a8a93eec2fa9b2c9c4",
    "lineIndex": 5,
    "before": "Phương pháp này áp dụng tất cả mọi nơi.",
    "fix": "Phương pháp này áp dụng ở khắp mọi nơi đều đúng.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Translation drops \"准\" (đúng/chuẩn), which is the predicate modified by the target adverb \"皆\"."
  },
  {
    "id": "ef4b035725a843ef8ab24901a6e7124d",
    "lineIndex": 3,
    "before": "fǎ yán",
    "fix": "fāyán",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for \"发\" in \"发言\" (speech): should be 1st tone \"fā\", not 3rd tone \"fǎ\"."
  },
  {
    "id": "f546672a54ac47aaa511084e51e48774",
    "lineIndex": 3,
    "before": "jiāngyào",
    "fix": "yào",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Pinyin has \"jiāngyào\" (将要) but the Hanzi only has \"要\"."
  },
  {
    "id": "f546672a54ac47aaa511084e51e48774",
    "lineIndex": 5,
    "before": "hǔnluàn",
    "fix": "hùnluàn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for \"混\" in \"混乱\" (chaos): should be 4th tone \"hùn\", not 3rd tone \"hǔn\"."
  },
  {
    "id": "f74db7bbb71a4cc29ca549592f93221e",
    "lineIndex": 2,
    "before": "- 倘若 + Chủ ngữ +…, (那、那么) Chủ ngữ 2 + 就……",
    "fix": "- 假若 + Chủ ngữ +…, (那、那么) Chủ ngữ 2 + 就……",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Structure uses \"倘若\" instead of the entry's target conjunction \"假若\" (copy-paste error)."
  },
  {
    "id": "f74db7bbb71a4cc29ca549592f93221e",
    "lineIndex": 3,
    "before": "- Chủ ngữ + 倘若 +…, (那、那么) Chủ ngữ 2 + 就……",
    "fix": "- Chủ ngữ + 假若 +…, (那、那么) Chủ ngữ 2 + 就……",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Structure uses \"倘若\" instead of the entry's target conjunction \"假若\" (copy-paste error)."
  },
  {
    "id": "f74db7bbb71a4cc29ca549592f93221e",
    "lineIndex": 5,
    "before": "- 倘若你不信，就亲自去看看吧。 /Tǎngruò nǐ bùxìn,",
    "fix": "- 假若你不信，就亲自去看看吧。 /Jiǎruò nǐ bùxìn,",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Example uses \"倘若\" instead of the target grammar word \"假若\"."
  },
  {
    "id": "f74db7bbb71a4cc29ca549592f93221e",
    "lineIndex": 6,
    "before": "- 她倘若不愿意，那么你也别勉强她。 /Tā tǎngruò bù yuànyì,",
    "fix": "- 她假若不愿意，那么你也别勉强她。 /Tā jiǎruò bù yuànyì,",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Example uses \"倘若\" instead of the target grammar word \"假若\"."
  },
  {
    "id": "f74db7bbb71a4cc29ca549592f93221e",
    "lineIndex": 7,
    "before": "- 天气倘若暖和了，我们就去野餐，好不好？ /Tiānqì tǎngruò nuǎnhuole,",
    "fix": "- 天气假若暖和了，我们就去野餐，好不好？ /Tiānqì jiǎruò nuǎnhuole,",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Example uses \"倘若\" instead of the target grammar word \"假若\"."
  },
  {
    "id": "a09d75861f064036b38eecd4c5d78250",
    "lineIndex": 3,
    "before": "xiǎndé",
    "fix": "xiǎnde",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for \"得\" in \"显得\" (appear/seem): should be neutral tone \"de\", not 2nd tone \"dé\"."
  },
  {
    "id": "a09d75861f064036b38eecd4c5d78250",
    "lineIndex": 4,
    "before": "dì hē kāfēi",
    "fix": "de hē kāfēi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for adverbial structural particle \"地\" before verb \"喝\": should be neutral \"de\", not 4th tone \"dì\"."
  },
  {
    "id": "a1903ec13a874bf6871aa5ace942b68c",
    "lineIndex": 7,
    "before": "wéixiǎn",
    "fix": "wēixiǎn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for \"危\" in \"危险\" (danger): standard HSK/Mainland pronunciation is 1st tone \"wēixiǎn\", not 2nd tone \"wéixiǎn\"."
  },
  {
    "id": "ab6d3c7e02f749599e289921c3d09037",
    "lineIndex": 5,
    "before": "急急忙忙的迎面跑来",
    "fix": "急急忙忙地迎面跑来",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Adverbial modifier before verb \"迎面跑来\" should use structural particle \"地\", not \"的\"."
  },
  {
    "id": "ac164789e2cc4f73acb18d0f4ef29619",
    "lineIndex": 3,
    "before": "bìng liǎo",
    "fix": "bìng le",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone pronunciation for aspect particle \"了\" in \"病了\": should be \"le\", not \"liǎo\"."
  },
  {
    "id": "ac164789e2cc4f73acb18d0f4ef29619",
    "lineIndex": 5,
    "before": "qì dé fāhuǒ",
    "fix": "qì de fāhuǒ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for complement particle \"得\" in \"气得发火\": should be neutral \"de\", not 2nd tone \"dé\"."
  },
  {
    "id": "acd79c57da6e468bbec3eb42345c776b",
    "lineIndex": 2,
    "before": "yí ge rén de yí miàn",
    "fix": "yí ge rén tè shū de yí miàn",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin omits \"特殊\" (\"tè shū\") from the Chinese sentence \"一个人特殊的一面\"."
  },
  {
    "id": "fa1872f6d94544ce93782de84eb2d23e",
    "lineIndex": 3,
    "before": "/Jiānchí jiùshì shènglì\"shì",
    "fix": "/\"Jiānchí jiùshì shènglì\" shì",
    "severity": "minor",
    "category": "formatting",
    "issue": "Missing opening quote and space around quotation mark inside pinyin."
  },
  {
    "id": "fb61994c3b514df4a8ab338f2e27b21a",
    "lineIndex": 3,
    "before": "ba cây bút chì",
    "fix": "ba cây bút máy",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"钢笔\" means \"bút máy/bút mực\" (fountain pen), not \"bút chì\" (pencil/铅笔)."
  },
  {
    "id": "fce3b2a304aa4bf2b34c77a8a0795ce7",
    "lineIndex": 3,
    "before": "jié de píngguǒ",
    "fix": "jiē de píngguǒ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone tone for \"结\" meaning \"to bear fruit\" (树上结的苹果): should be 1st tone \"jiē\", not 2nd tone \"jié\"."
  },
  {
    "id": "fe82d42b38834e03a81f8ad140c530f8",
    "lineIndex": 6,
    "before": "wèi yuányīn suǒzài",
    "fix": "wéi yuányīn suǒzài",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone tone for \"为\" meaning \"is/to be\" (equivalent to 是): should be 2nd tone \"wéi\", not 4th tone \"wèi\"."
  },
  {
    "id": "0141a95b0354462b9287b1b1a18299f7",
    "lineIndex": 3,
    "before": "jìnìan yóupìao",
    "fix": "jìniàn yóupiào",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Tone marks placed on the wrong vowel (\"i\" instead of \"a\") in \"jìnìan\" and \"yóupìao\"."
  },
  {
    "id": "05a88fd970c34f018914401a1d2f898c",
    "lineIndex": 3,
    "before": "jín guán nǐ de xiáng fá",
    "fix": "jǐn guǎn nǐ de xiǎng fǎ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tones for \"尽管\" (\"jǐn guǎn\", not \"jín guán\") and \"想法\" (\"xiǎng fǎ\", not \"xiáng fá\") — incorrectly altered to 2nd-2nd tone."
  },
  {
    "id": "8a7ce4b69bbb4ad1bce5ed7cafd59ece",
    "lineIndex": 7,
    "before": "jī zǐ",
    "fix": "jīzi",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Noun suffix \"子\" in \"机子\" (device/machine) should be neutral tone \"zi\", not 3rd tone \"zǐ\"."
  },
  {
    "id": "8ca10a8ebbc6487a85834a5d3aee8c7e",
    "lineIndex": 0,
    "before": "Danh lượng từ \"趟 (tàng)\"",
    "fix": "Động lượng từ \"趟 (tàng)\"",
    "severity": "minor",
    "category": "grammar_rule",
    "issue": "Explanation mislabels \"趟\" as nominal measure word (\"Danh lượng từ\") contradicting the title (\"Động lượng từ\") and its usage."
  },
  {
    "id": "9361a43bd8564e7f8d6be7e474b7bade",
    "lineIndex": 3,
    "before": "tìm kiếm khắp nơi, cuối cùng thì tìm thấy trên người đứa trẻ.",
    "fix": "điều tra đi điều tra lại, cuối cùng lại điều tra đến tận đầu đứa trẻ (nghi ngờ sang đứa trẻ).",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"查到小孩子头上来了\" means investigation/suspicion landed on the child, not that they found the lost item on the child."
  },
  {
    "id": "9361a43bd8564e7f8d6be7e474b7bade",
    "lineIndex": 4,
    "before": "你谁去欺负，现在竟然欺负到他头上了。 /Nǐ shéi qù qīfù,",
    "fix": "你谁都欺负，现在竟然欺负到他头上了。 /Nǐ shéi dōu qīfù,",
    "severity": "major",
    "category": "typo_zh",
    "issue": "\"你谁去欺负\" is ungrammatical/missing \"都\" (should be \"你谁都欺负\" to match \"Ai mày cũng đi bắt nạt\")."
  },
  {
    "id": "940dda7f21b34dc48ee255e539d1af66",
    "lineIndex": 7,
    "before": "shēn jiā le",
    "fix": "cānjiā le",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone pronunciation for \"参\" in \"参加\" (participate): should be \"cānjiā\", not \"shēn jiā\"."
  },
  {
    "id": "946343a2b2bc47fba9f405dd03393c79",
    "lineIndex": 5,
    "before": "shé me",
    "fix": "shénme",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Missing \"n\" and wrong tone in \"什么\": should be \"shénme\", not \"shé me\" (next example writes \"méishénme\")."
  },
  {
    "id": "946343a2b2bc47fba9f405dd03393c79",
    "lineIndex": 6,
    "before": "Nếu bạn có ý kiến",
    "fix": "Nếu bạn không có ý kiến",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Reversed negation: Chinese has \"没有意见的话\" (\"nếu ... không có ý kiến\"), but Vietnamese omits \"không\"."
  },
  {
    "id": "9b478575cb8240618eacef56bb35e7af",
    "lineIndex": 0,
    "before": "\"硬是 (yìngshì)\" mang nghĩa “quả thật là, thế là”.",
    "fix": "\"硬是 (yìngshì)\" mang nghĩa \"nhất quyết, khăng khăng, cố sức làm bằng được, cứ thế\".",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "\"quả thật là, thế là\" fails to explain the forceful/stubborn nuance of \"硬是\" illustrated in the examples."
  },
  {
    "id": "9b74e7caab8d41b7802e04871ff5ca82",
    "lineIndex": 3,
    "before": "tôi không tha thứ cho anh ấy.",
    "fix": "tôi cũng không tha thứ cho anh ấy.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Missing \"cũng\" corresponding to the target correlative \"也\" in \"就算……也……\"."
  },
  {
    "id": "819f1839245244d2837e303eef51e14b",
    "lineIndex": 4,
    "before": "chúng ta đừng ép anh ấy",
    "fix": "bạn đừng ép anh ấy nữa",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong pronoun: \"你\" is \"bạn/cậu\", not \"chúng ta\" (我们)."
  },
  {
    "id": "838f3b3e97e64a5090e985658aabf523",
    "lineIndex": 4,
    "before": "uồng.",
    "fix": "luồng.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo: missing \"l\" in \"luồng\"."
  },
  {
    "id": "868b25e0668d493db2a5b292e40cc22a",
    "lineIndex": 4,
    "before": "shèngzhe jiǔ",
    "fix": "chéngzhe jiǔ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone pronunciation for \"盛\" meaning \"hold/contain (in a bowl)\": should be \"chéng\", not \"shèng\"."
  },
  {
    "id": "868b25e0668d493db2a5b292e40cc22a",
    "lineIndex": 4,
    "before": "dì lúnliú",
    "fix": "de lúnliú",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for adverbial structural particle \"地\" before verb \"轮流喝着\": should be neutral \"de\", not 4th tone \"dì\"."
  },
  {
    "id": "b8f7bf11966e49bda3f2314704c27b35",
    "lineIndex": 2,
    "before": "cháng xiāng",
    "fix": "zhǎngxiàng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone pronunciation for \"长相\" (looks/appearance): should be \"zhǎngxiàng\", not \"cháng xiāng\"."
  },
  {
    "id": "b9560b0c288b43139e55253ca25eb2aa",
    "lineIndex": 3,
    "before": "jí dé yàomìng",
    "fix": "jí de yàomìng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for complement particle \"得\" in \"急得要命\": should be neutral \"de\", not 2nd tone \"dé\"."
  },
  {
    "id": "b9560b0c288b43139e55253ca25eb2aa",
    "lineIndex": 4,
    "before": "tòng dé yàomìng",
    "fix": "tòng de yàomìng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for complement particle \"得\" in \"痛得要命\": should be neutral \"de\", not 2nd tone \"dé\"."
  },
  {
    "id": "b9560b0c288b43139e55253ca25eb2aa",
    "lineIndex": 5,
    "before": "jǐn dé yàomìng",
    "fix": "jǐn de yàomìng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for complement particle \"得\" in \"紧得要命\": should be neutral \"de\", not 2nd tone \"dé\"."
  },
  {
    "id": "bbf0dd91b05e4dd1bc32bf67eb9bec41",
    "lineIndex": 0,
    "before": "(…… jiù…… ba)mang nghĩa \"…thì…\"\"",
    "fix": "(…… jiù…… ba) mang nghĩa \"…thì…\"",
    "severity": "minor",
    "category": "formatting",
    "issue": "Missing space after \")\" and extra trailing quotation mark."
  },
  {
    "id": "278a149362e5428ab5f5cbbf731e3a88",
    "lineIndex": 3,
    "before": "anh ấy không giống phần đông những người khuyết tật khác.",
    "fix": "anh ấy là một người khuyết tật khác với đa số chúng ta.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslated \"跟我们大多数人不一样的残疾人\" (a disabled person different from most of us) as \"not like most other disabled people\"."
  },
  {
    "id": "9d95521ba26544698e5cba5384f59c3d",
    "lineIndex": 4,
    "before": "/ - Anh ấy",
    "fix": "/ Anh ấy",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray \"- \" prefix before Vietnamese translation."
  },
  {
    "id": "a96e9411bbcd4f1cb32e0a809e369517",
    "lineIndex": 2,
    "before": "ngon đèn dầu",
    "fix": "ngọn đèn dầu",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: missing dot tone in \"ngọn\"."
  },
  {
    "id": "a96e9411bbcd4f1cb32e0a809e369517",
    "lineIndex": 2,
    "before": "tòu guòmén fèng",
    "fix": "tòuguò ménfèng",
    "severity": "minor",
    "category": "formatting",
    "issue": "Wrong word-boundary grouping in pinyin (\"透过门缝\" split as \"tòu guòmén fèng\")."
  },
  {
    "id": "a96e9411bbcd4f1cb32e0a809e369517",
    "lineIndex": 3,
    "before": "mào dé hěn lìhài",
    "fix": "mào de hěn lìhài",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for complement particle \"得\" in \"冒得很厉害\": should be neutral \"de\", not 2nd tone \"dé\"."
  },
  {
    "id": "ac44eb1d973649178dbc28c8636e6ad3",
    "lineIndex": 4,
    "before": "chī wánliǎo",
    "fix": "chī wán le",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone pronunciation for aspect particle \"了\" in \"吃完了\": should be \"le\", not \"liǎo\"."
  },
  {
    "id": "a6c1a92332c740a09ee143af1f59a4bb",
    "lineIndex": 3,
    "before": "nhân nhượng cho nhau.\"",
    "fix": "nhân nhượng cho nhau.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray trailing quotation mark at end of Vietnamese translation."
  },
  {
    "id": "b00952339408407f892ed1557e3533bd",
    "lineIndex": 2,
    "before": "qì yè",
    "fix": "qǐyè",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for \"企\" in \"企业\" (enterprise): should be 3rd tone \"qǐ\", not 4th tone \"qì\"."
  },
  {
    "id": "b00952339408407f892ed1557e3533bd",
    "lineIndex": 2,
    "before": "sān fēn zhī yī",
    "fix": "sān fēn zhī èr",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Fraction mismatch: Chinese says \"2/3\" (matching Vietnamese \"2/3\"), but pinyin reads \"sān fēn zhī yī\" (1/3)."
  },
  {
    "id": "b2750f893e2044afbd929b5e73424d6c",
    "lineIndex": 2,
    "before": "jǐ zìjǐ",
    "fix": "gěi zìjǐ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone pronunciation for preposition \"给\" in \"给自己找不自在\": should be \"gěi\", not \"jǐ\"."
  },
  {
    "id": "b2a5264078f44b829a1d8651eb011fb6",
    "lineIndex": 2,
    "before": "- 专家们的预言也不过如此。 /Zhuānjiāmen de yùyán yě bùguò rúcǐ./ Dự đoán của chuyên gia cũng chỉ thế thôi.",
    "fix": "- 专家们的预言再准也不过如此。 /Zhuānjiāmen de yùyán zài zhǔn yě bùguò rúcǐ./ Dự đoán của chuyên gia có chuẩn đến đâu cũng chỉ thế thôi.",
    "severity": "minor",
    "category": "example_mismatch",
    "issue": "None of the three examples (c[2]–c[4]) contain \"再\" even though the target structure is \"再…也不过如此\"."
  },
  {
    "id": "b7d2ca25b8164ea585062da8a068603c",
    "lineIndex": 2,
    "before": "你万千别相信他。 /Tā shuō dehuà bàn zhēn bàn jiǎ, nǐ wàn qiān bié xiāngxìn tā./",
    "fix": "你千万别相信他。 /Tā shuō dehuà bàn zhēn bàn jiǎ, nǐ qiān wàn bié xiāngxìn tā./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Reversed characters: \"万千\" (myriad) is a typo for \"千万\" (by all means / definitely don't) before \"别\"."
  },
  {
    "id": "bd16f57d51584a3cb9f1651ddc44aa1b",
    "lineIndex": 0,
    "before": "\"桶娄子\" mang nghĩa \"gây rắc rối\"",
    "fix": "\"捅娄子\" mang nghĩa \"gây rắc rối\"",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character in explanation: \"桶\" instead of \"捅\"."
  },
  {
    "id": "bd16f57d51584a3cb9f1651ddc44aa1b",
    "lineIndex": 4,
    "before": "Tiểu Minh đã cố để gây rắc rối cho cả lớp.",
    "fix": "Tiểu Minh cứ toàn gây rắc rối cho cả lớp.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"尽\" (jǐn) means \"only/always/constantly\", not \"đã cố để\" (tried hard to)."
  },
  {
    "id": "c149bbbd730549a3b0fe0954e82d78ab",
    "lineIndex": 2,
    "before": "bí zǐ",
    "fix": "bízi",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Noun suffix \"子\" in second \"鼻子\" should be neutral tone \"zi\" (matching first \"bízi\"), not 3rd tone \"zǐ\"."
  },
  {
    "id": "c149bbbd730549a3b0fe0954e82d78ab",
    "lineIndex": 2,
    "before": "nước chuyện",
    "fix": "nói chuyện",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo: \"nước chuyện\" instead of \"nói chuyện\"."
  },
  {
    "id": "c40e8bd649a8499ea65208c8c8c2c347",
    "lineIndex": 2,
    "before": "một khoang tàu hỏa.",
    "fix": "một chuyến tàu hỏa.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"一列火车\" means \"một chuyến/đoàn tàu hỏa\", not \"một khoang tàu hỏa\" (train carriage/compartment)."
  },
  {
    "id": "1827339125de44f4865ac643876c6d72",
    "lineIndex": 3,
    "before": "kāngfù dé hěn hǎo",
    "fix": "kāngfù de hěn hǎo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for complement particle \"得\" in \"康复得很好\": should be neutral \"de\", not 2nd tone \"dé\"."
  },
  {
    "id": "1a2ad1540b7c49869263d59301ed5d19",
    "lineIndex": 4,
    "before": "shuō dé xiàng",
    "fix": "shuō de xiàng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for complement particle \"得\" in \"说得像真的一样\": should be neutral \"de\", not 2nd tone \"dé\"."
  },
  {
    "id": "1a2ad1540b7c49869263d59301ed5d19",
    "lineIndex": 5,
    "before": "không nghe thấy?",
    "fix": "không nhận ra (qua lời nói) chứ?",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"听不出来\" means \"fail to tell/recognize from listening\", not \"cannot hear\" (听不见)."
  },
  {
    "id": "1fb8d8a876444cc5bda80dff49d91a17",
    "lineIndex": 4,
    "before": "chūxiàn zài wǒ de miànqián yěshì",
    "fix": "chūxiàn shì",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin contains extra words \"zài wǒ de miànqián yě\" (在我的面前也) that do not appear in the Hanzi sentence."
  },
  {
    "id": "211b040ad94b4af9b1193cd205e46885",
    "lineIndex": 2,
    "before": "chǎo dé bùkě kāijiāo",
    "fix": "chǎo de bùkě kāijiāo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for complement particle \"得\" in \"吵得不可开交\": should be neutral \"de\", not 2nd tone \"dé\"."
  },
  {
    "id": "211b040ad94b4af9b1193cd205e46885",
    "lineIndex": 3,
    "before": "máng dé bùkě kāijiāo",
    "fix": "máng de bùkě kāijiāo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for complement particle \"得\" in \"忙得不可开交\": should be neutral \"de\", not 2nd tone \"dé\"."
  },
  {
    "id": "d699bf2235204309a2bd475195dc7536",
    "lineIndex": 3,
    "before": "hãy mua cho hộ tôi một cây bút.",
    "fix": "hãy mua hộ tôi một cây bút.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lặp/thừa từ trong tiếng Việt (\"mua cho hộ tôi\")."
  },
  {
    "id": "dca48f20725948fcad580c4bb0d039ef",
    "lineIndex": 3,
    "before": "这不过推迟了帐单送来的时日而已。",
    "fix": "这不过推迟了账单送来的时日而已。",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Dùng chữ dị thể không chuẩn \"帐单\" thay vì chữ chuẩn \"账单\"."
  },
  {
    "id": "df2ceb39bfaa45a7b6cfe3f129fd241e",
    "lineIndex": 3,
    "before": "Tā de chéngjī shí hǎo shí huài",
    "fix": "Tā de chéngjì shí hǎo shí huài",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu pinyin \"成绩\": chuẩn Phổ thông/HSK là chéngjì (thanh 4), không phải chéngjī."
  },
  {
    "id": "dff513133da54a5c91cf53df99a4697f",
    "lineIndex": 3,
    "before": "chú cǐ zhī wài shénme dōu mò dài.",
    "fix": "chú cǐ zhī wài shénme dōu méi dài.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai âm đọc đa âm \"没\": ở đây mang nghĩa \"không có\" nên phải đọc là méi, không phải mò."
  },
  {
    "id": "e010f9f108e44327bdeceaa2edcea945",
    "lineIndex": 2,
    "before": "- 你或者今天去做，或者明天去做，总之这两天必须把这件事办成。 /Nǐ huòzhě jīntiān qù zuò, huòzhě míngtiān qù zuò,",
    "fix": "- 你或今天去做，或明天去做，总之这两天必须把这件事办成。 /Nǐ huò jīntiān qù zuò, huò míngtiān qù zuò,",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Điểm ngữ pháp là \"或……，或……\" nhưng ví dụ lại dùng \"或者……，或者……\"."
  },
  {
    "id": "e010f9f108e44327bdeceaa2edcea945",
    "lineIndex": 3,
    "before": "- 或者学韩语或者学英语，哪个都行。 /Huòzhě xué hányǔ huòzhě xué yīngyǔ,",
    "fix": "- 或学韩语或学英语，哪个都行。 /Huò xué hányǔ huò xué yīngyǔ,",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Điểm ngữ pháp là \"或……，或……\" nhưng ví dụ lại dùng \"或者……，或者……\"."
  },
  {
    "id": "e0e03f9e627a4d119973eecb0c74cc8a",
    "lineIndex": 3,
    "before": "bùyǐwéirán dì piēle piēzuǐ, shuō\"zhè suàn shénme bǎobèi? Sòng gěi wǒ wǒ dōu bùyào.",
    "fix": "bùyǐwéirán de piěle piězuǐ, shuō \"zhè suàn shénme bǎobèi? Sòng gěi wǒ wǒ dōu bùyào.\"",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ trạng ngữ \"地\" đọc sai thành dì (phải là de), và \"撇嘴\" đọc sai thành piē (phải là piě); thiếu dấu ngoặc kép đóng."
  },
  {
    "id": "e0e03f9e627a4d119973eecb0c74cc8a",
    "lineIndex": 4,
    "before": "Giáo viên rất phản cảm với thái độ không tán thành bạn.",
    "fix": "Giáo viên rất phản cảm với thái độ không tán thành của bạn.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Thiếu chữ \"của\" làm sai nghĩa câu (\"không tán thành bạn\" thay vì \"thái độ không tán thành của bạn\")."
  },
  {
    "id": "e17c22289b744dc78657d95f3fd38d89",
    "lineIndex": 3,
    "before": "jiānchí bùxiè dì nǔlì,",
    "fix": "jiānchí bùxiè de nǔlì,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ trạng ngữ \"地\" bị ghi sai pinyin thành dì (phải là de)."
  },
  {
    "id": "ea88f5c6c7d1484f9b1002980dc8a467",
    "lineIndex": 3,
    "before": "zhèngzài rènzhēn dì liànxí xiě hànzì.",
    "fix": "zhèngzài rènzhēn de liànxí xiě hànzì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ trạng ngữ \"地\" bị ghi sai pinyin thành dì (phải là de)."
  },
  {
    "id": "eb6a53fd90f34172aaf381609e1f970d",
    "lineIndex": 2,
    "before": "这次的地铁事故是由 很多理由引发。 /Zhè cì dì dìtiě shìgù shì yóu hěnduō lǐyóu yǐnfā./",
    "fix": "这次的地铁事故是由很多原因引发的。 /Zhè cì de dìtiě shìgù shì yóu hěnduō yuányīn yǐnfā de./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ định ngữ \"的\" ghi sai pinyin thành dì (phải là de); ngoài ra dùng \"理由\" chưa tự nhiên (nên là \"原因\") và thiếu \"的\" cuối câu \"是由…引发的\"."
  },
  {
    "id": "f68aa24fd69b4e389b8960918d079c1c",
    "lineIndex": 2,
    "before": "/Jiéshù zhàn dǒu zhīhòu, bùduì jí chèhuí shānqū./ Sau khi chiến đấu,",
    "fix": "/Jiéshù zhàndòu zhīhòu, bùduì jí chèhuí shānqū./ Sau khi kết thúc chiến đấu,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "\"战斗\" ghi sai thanh điệu pinyin thành zhàn dǒu (phải là zhàndòu, thanh 4); bản dịch cũng bỏ sót \"结束\" (kết thúc)."
  },
  {
    "id": "fa43604c62bc438f9e672d1e1ae4da80",
    "lineIndex": 2,
    "before": "会危害人类的健康危害人，甚而至于类的生命 。 /Zhèxiē bèi wūrǎn de shuǐ, huì wéihài rénlèi de jiànkāng wéihài rén, shèn'ér zhìyú lèi de shēngmìng./",
    "fix": "会危害人类的健康，甚而至于危害人类的生命。 /Zhèxiē bèi wūrǎn de shuǐ, huì wéihài rénlèi de jiànkāng, shèn'ér zhìyú wéihài rénlèi de shēngmìng./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Chữ Hán và pinyin bị đảo/cắt sai cụm \"危害人类\" vắt qua dấu phẩy và \"甚而至于\"."
  },
  {
    "id": "ff35bc05328f44d6b601ae7f1c7bc55e",
    "lineIndex": 5,
    "before": "Dù có đủ thứ đau khổ cũng đừng bao giờ nói ra.",
    "fix": "Dù có đủ thứ đau khổ cũng chưa bao giờ nói ra.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"从来不说\" là câu trần thuật (\"chưa bao giờ nói ra\"), bản dịch nhầm sang câu cầu khiến (\"đừng bao giờ nói ra\")."
  },
  {
    "id": "75959bb2cc1e412da564b04b07f45275",
    "lineIndex": 1,
    "before": "没想到 / 想不到… …))))",
    "fix": "没想到 / 想不到……)",
    "severity": "minor",
    "category": "formatting",
    "issue": "Thừa 3 dấu ngoặc đơn đóng \"))))\"."
  },
  {
    "id": "75959bb2cc1e412da564b04b07f45275",
    "lineIndex": 4,
    "before": "Tuyệt đối không ngờ tối anh ấy là người như vậy.",
    "fix": "Tuyệt đối không ngờ tới anh ấy là người như vậy.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"tối\" thay vì \"tới\"."
  },
  {
    "id": "c228d520191241deaad47b5718587918",
    "lineIndex": 3,
    "before": "shū jiù néng dú dé hái bùcuò.",
    "fix": "shū jiù néng dú de hái bùcuò.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ bổ ngữ trạng thái \"得\" bị ghi sai pinyin thành dé (phải là de)."
  },
  {
    "id": "c481db6e3efa4a5da4745f0f61e5b7ac",
    "lineIndex": 3,
    "before": "Những nhân vật hóa trong bộ phim hoạt hình này rất thú vị",
    "fix": "Những nhân vật nhân hóa trong bộ phim hoạt hình này rất thú vị",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Thiếu từ \"nhân\" trong \"nhân vật nhân hóa\"."
  },
  {
    "id": "c99410af3587453085da0bcfa65f6056",
    "lineIndex": 0,
    "before": "\"顶呱呱 (dǐngguāgū)\"",
    "fix": "\"顶呱呱 (dǐngguāguā)\"",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai pinyin từ mục tiêu: theo Hiện đại Hán ngữ Từ điển, \"顶呱呱\" đọc là dǐngguāguā (không phải dǐngguāgū)."
  },
  {
    "id": "c99410af3587453085da0bcfa65f6056",
    "lineIndex": 2,
    "before": "tā shì dǐngguāgū de yīgè.",
    "fix": "tā shì dǐngguāguā de yīgè.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai pinyin \"顶呱呱\": phải là dǐngguāguā, không phải dǐngguāgū."
  },
  {
    "id": "c99410af3587453085da0bcfa65f6056",
    "lineIndex": 3,
    "before": "- 浸过蒸过后，臭短袜气味顶呱呱。/Jìnguò zhēng guòhòu, chòu duǎn wà qìwèi dǐngguāgū./",
    "fix": "- 浸过蒸过后，臭短袜气味顶呱呱。 /Jìnguò zhēng guòhòu, chòu duǎn wà qìwèi dǐngguāguā./ Sau khi ngâm và hấp qua, đôi tất hôi có mùi thật \"tuyệt vời\".",
    "severity": "major",
    "category": "missing_vi",
    "issue": "Thiếu hoàn toàn bản dịch tiếng Việt sau /pinyin/, đồng thời sai pinyin dǐngguāgū (phải là dǐngguāguā) và câu ví dụ tiếng Trung kỳ quặc."
  },
  {
    "id": "c99410af3587453085da0bcfa65f6056",
    "lineIndex": 4,
    "before": "zhìliàng zhēnshi dǐngguāgū!",
    "fix": "zhìliàng zhēnshi dǐngguāguā!",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai pinyin \"顶呱呱\": phải là dǐngguāguā, không phải dǐngguāgū."
  },
  {
    "id": "c9eae62a198b467eaf5b7df0722deb84",
    "lineIndex": 3,
    "before": "Bên cho vay phải đảm bảo tài sản cá nhân một cách trung thực.",
    "fix": "Người vay phải cung cấp tài sản cá nhân bảo đảm một cách trung thực.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai cả vai trò lẫn động từ: \"贷款人\" trong ngữ cảnh cung cấp tài sản đảm bảo là người vay (dù tiếng Trung chuẩn pháp lý nên dùng 借款人), và \"提供个人财产担保\" là cung cấp tài sản đảm bảo, không phải \"đảm bảo tài sản cá nhân\"."
  },
  {
    "id": "d0d4b2a9e9414e55a59fc8abb096b685",
    "lineIndex": 2,
    "before": "他拥有一幅完美的游泳选手的体格.",
    "fix": "他拥有一副完美的游泳选手的体格。",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Dùng sai lượng từ: đi với \"体格\" (vóc dáng) phải là \"副\" (一副体格), không phải \"幅\" (dùng cho tranh/ảnh); dùng dấu chấm nửa độ rộng thay vì \"。\"."
  },
  {
    "id": "d0d4b2a9e9414e55a59fc8abb096b685",
    "lineIndex": 3,
    "before": "gāi xìtǒng de chénggōng yìngyòng wéi xuéxiào de cáiwù fèiyòng guǎnlǐ tígōngle fāngbiàn.",
    "fix": "gāi xìtǒng de chénggōng yìngyòng wèi xuéxiào de cáiwù fèiyòng guǎnlǐ tígōngle fāngbiàn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Giới từ \"为\" (cho/vì) đọc sai thành wéi (phải là wèi, thanh 4)."
  },
  {
    "id": "d386e7851e414063bf6e69e84c14b6ac",
    "lineIndex": 3,
    "before": "tán liànài yě hǎo, dānshēn yě hǎo,",
    "fix": "tán liàn'ài yě bà, dānshēn yě bà,",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin không khớp chữ Hán: câu tiếng Trung là \"也罢…也罢…\" nhưng pinyin lại ghi \"yě hǎo…yě hǎo…\"."
  },
  {
    "id": "dc90695487f947bcaa094240371830fe",
    "lineIndex": 2,
    "before": "nǐ dé nàixīn yīdiǎn er.",
    "fix": "nǐ děi nàixīn yīdiǎnr.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "\"得\" ở đây là động từ năng nguyện (\"phải\"), phải đọc là děi (thanh 3), không phải dé (thanh 2)."
  },
  {
    "id": "dc977180c2184491a282cc4f77c037bf",
    "lineIndex": 2,
    "before": "Zhè jiàn yīfu zàng dàojiāle.",
    "fix": "Zhè jiàn yīfu zāng dàojiāle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "\"脏\" mang nghĩa \"bẩn\" phải đọc là zāng (thanh 1), không phải zàng (thanh 4, nghĩa nội tạng)."
  },
  {
    "id": "e1323b4ed8b44b7ca64b42868321e193",
    "lineIndex": 3,
    "before": "zhīshì fēnzǐ dōu cān jiā liǎo cǐ cì huìyì.",
    "fix": "zhīshì fēnzǐ dōu cānjiāle cǐ cì huìyì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ động thái \"了\" trong \"参加了\" bị ghi sai pinyin thành liǎo (phải là le)."
  },
  {
    "id": "0695cf801dd646bcb290ff19a0405939",
    "lineIndex": 0,
    "before": "\"里外不是人\" mang nghĩa \"trong ngoài không phải người, không phải người (chỉ một hành vi sai trái, người bình thường không thể như vậy)\"",
    "fix": "\"里外不是人\" mang nghĩa \"làm gì cũng bị cả hai phía trách móc, đứng giữa khó xử, hai bên đều không hài lòng\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Giải thích sai hoàn toàn nghĩa của \"里外不是人\"."
  },
  {
    "id": "0695cf801dd646bcb290ff19a0405939",
    "lineIndex": 2,
    "before": "thật sự không phải người.",
    "fix": "khiến cả hai phía đều trách móc/mất lòng cả hai bên.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch nghĩa đen sai thành ngữ \"里外不是人\" thành \"thật sự không phải người\"."
  },
  {
    "id": "06cc92330ef348b9a15883697e93f08e",
    "lineIndex": 3,
    "before": "中国农村经管妈叫娘，管爸叫爹。 /Zhōngguó nóngcūn jīngguǎn mā jiào niáng, guǎn bà jiào diē../",
    "fix": "中国农村经常管妈叫娘，管爸叫爹。 /Zhōngguó nóngcūn jīngcháng guǎn mā jiào niáng, guǎn bà jiào diē./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Thiếu chữ \"常\" trong \"经常管\" khiến thành \"经管\" (jīngguǎn), đồng thời thừa dấu chấm \"..\" cuối pinyin."
  },
  {
    "id": "0a3bc28739774ff2b98bdabc00fc76a0",
    "lineIndex": 3,
    "before": "鞋底有拈拈的黑土，由此可见凶手是从城郊那面过来的。 /Xié dǐ yǒu niānniān de hēi tǔ, yóu cǐ kě jiàn xiōngshǒu shì cóng chéngjiāo nà miàn guò lái de./ Đế giày có một nhúm đất đen,",
    "fix": "鞋底有黏黏的黑土，由此可见凶手是从城郊那面过来的。 /Xié dǐ yǒu niánnián de hēi tǔ, yóu cǐ kě jiàn xiōngshǒu shì cóng chéngjiāo nà miàn guò lái de./ Đế giày có đất đen dính ẩm,",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Gõ nhầm chữ \"黏黏\" (niánnián, dính ẩm) thành \"拈拈\" (niānniān, nhón bằng ngón tay) làm sai cả pinyin và bản dịch tiếng Việt (\"một nhúm đất đen\")."
  },
  {
    "id": "0e1351faf9bd4a3eb54ce37d3d79ae41",
    "lineIndex": 2,
    "before": "lǐ sān céng wài sān céng dì wéile gè shuǐxièbùtōng.",
    "fix": "lǐ sān céng wài sān céng de wéile gè shuǐxièbùtōng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ trạng ngữ \"地\" bị ghi sai pinyin thành dì (phải là de)."
  },
  {
    "id": "0fa53718647d4091bffe486f79013c07",
    "lineIndex": 3,
    "before": "学生 的无理取闸，叫那位顽皮的学生愧得无话可说。 /Lǎoshī chéngxīn chéngyì duìdài xuéshēng de wúlǐ qǔ zhá, jiào nà wèi wánpí de xuéshēng kuì dé wú huà kě shuō./ Cô giáo chân thành đối xử với hành động rút lui vô lý của học sinh",
    "fix": "学生的无理取闹，叫那位顽皮的学生愧得无话可说。 /Lǎoshī chéngxīn chéngyì duìdài xuéshēng de wúlǐ qǔnào, jiào nà wèi wánpí de xuéshēng kuì de wú huà kě shuō./ Cô giáo chân thành đối xử với sự gây rối vô lý của học sinh",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Lỗi OCR/gõ sai nghiêm trọng: \"无理取闹\" thành \"无理取闸\" (wúlǐ qǔ zhá), kéo theo dịch sai thành \"hành động rút lui vô lý\"; đồng thời trợ từ \"得\" trong \"愧得\" ghi sai thành dé (phải là de)."
  },
  {
    "id": "37e087bdc8614bf9a8a44d16d2913acd",
    "lineIndex": 3,
    "before": "Yéyé zài jiù shèhuì yīn wéi jiā qióng",
    "fix": "Yéyé zài jiù shèhuì yīnwèi jiā qióng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "\"因为\" (vì) bị ghi sai pinyin thành yīn wéi (phải là yīnwèi, thanh 4)."
  },
  {
    "id": "3f04170c91b04e39bea1fb2576b1be7b",
    "lineIndex": 2,
    "before": "且十分责任，",
    "fix": "且十分有责任心，",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Câu tiếng Trung sai ngữ pháp: \"十分责任\" thiếu động từ (\"有\") hoặc tính từ (\"负责任\"/\"有责任心\")."
  },
  {
    "id": "3f04170c91b04e39bea1fb2576b1be7b",
    "lineIndex": 3,
    "before": "- 这条街又脏又脏，总是很潮湿，且一年四季总有一种古怪气味。 /Zhè tiáo jiē yòu zàng yòu zàng,",
    "fix": "- 这条街又脏又小，总是很潮湿，且一年四季总有一种古怪气味。 /Zhè tiáo jiē yòu zāng yòu xiǎo,",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Lặp lỗi chữ \"又脏又脏\" (bản dịch là \"vừa bẩn vừa nhỏ\" -> phải là \"又脏又小\"), đồng thời sai thanh điệu \"脏\" thành zàng thay vì zāng."
  },
  {
    "id": "3ff4a09dd3814b1e9af52f6b81a130dc",
    "lineIndex": 3,
    "before": "我们尝尝说我们是“龙的传人”。",
    "fix": "我们常常说我们是“龙的传人”。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Gõ nhầm chữ \"常常\" (thường xuyên) thành \"尝尝\" (nếm thử)."
  },
  {
    "id": "3ff4a09dd3814b1e9af52f6b81a130dc",
    "lineIndex": 4,
    "before": "圆圆的月亮是团员的象征",
    "fix": "圆圆的月亮是团圆的象征",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Gõ nhầm chữ \"团圆\" (đoàn viên) thành \"团员\" (đoàn viên thanh niên/thành viên); cuối dòng cũng thừa dấu \"."
  },
  {
    "id": "4478a23e6cf0427ea3ac026edcb5cc96",
    "lineIndex": 0,
    "before": "Phó từphạm vi \"凡 (fán)\"",
    "fix": "Phó từ phạm vi \"凡 (fán)\"",
    "severity": "minor",
    "category": "formatting",
    "issue": "Thiếu khoảng trắng giữa \"từ\" và \"phạm\"."
  },
  {
    "id": "46b9a5479a9c448d88c04464cc77ca19",
    "lineIndex": 2,
    "before": "/Kàngjí yìqíng rén rén yǒu zé./",
    "fix": "/Kàngjī yìqíng rén rén yǒu zé./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ mục tiêu \"抗击\": phải là kàngjī (thanh 1), không phải kàngjí (thanh 2)."
  },
  {
    "id": "46b9a5479a9c448d88c04464cc77ca19",
    "lineIndex": 3,
    "before": "/Wǒmen kàngjí dírén bǎowèi guójiā./",
    "fix": "/Wǒmen kàngjī dírén bǎowèi guójiā./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ mục tiêu \"抗击\": phải là kàngjī (thanh 1), không phải kàngjí (thanh 2)."
  },
  {
    "id": "46f58de2ace049ce88ed592f0066ca73",
    "lineIndex": 3,
    "before": "xiànzài de fǎxíng, wǒ xiǎng huàngè xīn fǎxíng.",
    "fix": "xiànzài de fàxíng, wǒ xiǎng huàn gè xīn fàxíng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "\"发型\" (kiểu tóc) bị ghi sai thanh điệu thành fǎxíng ở cả 2 vị trí (phải là fàxíng, thanh 4)."
  },
  {
    "id": "4a0b4319ae2c4227ab2da9a435c2e383",
    "lineIndex": 6,
    "before": "曾代表本校参加乒乓球、蓝球等一系列体育活动。",
    "fix": "曾代表本校参加乒乓球、篮球等一系列体育活动。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Gõ nhầm chữ \"篮球\" (bóng rổ) thành \"蓝球\" (bóng xanh)."
  },
  {
    "id": "53eab1f877314c759a163b9e88e84239",
    "lineIndex": 3,
    "before": "/Rén tā shì shénme gāo zhí de rén,",
    "fix": "/Rèn tā shì shénme gāo zhí de rén,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ mục tiêu \"任\": phải là Rèn (thanh 4), không phải Rén (thanh 2)."
  },
  {
    "id": "5a9652ee237743819a2c92c0861644f2",
    "lineIndex": 2,
    "before": "然后选出最好一家最好的，花你的血汗钱最值的饭馆。 /Shénme cānguǎn dōu qù shì yī shì, ránhòu xuǎn chū zuì hǎo yī jiā zuì hǎo de,",
    "fix": "然后选出一家最好的，花你的血汗钱最值的饭馆。 /Shénme cānguǎn dōu qù shì yī shì, ránhòu xuǎn chū yī jiā zuì hǎo de,",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Lặp thừa cụm \"最好\" ở cả chữ Hán và pinyin (\"选出最好一家最好的\")."
  },
  {
    "id": "5ab0d6015c2a4d4b8c8a9aec7e0a0534",
    "lineIndex": 4,
    "before": "báibái dì xīshēng le.",
    "fix": "báibái de xīshēngle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ trạng ngữ \"地\" bị ghi sai pinyin thành dì (phải là de)."
  },
  {
    "id": "5ab0d6015c2a4d4b8c8a9aec7e0a0534",
    "lineIndex": 5,
    "before": "báibái dì sòng gěi nǐ de.",
    "fix": "báibái de sòng gěi nǐ de.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ trạng ngữ \"地\" bị ghi sai pinyin thành dì (phải là de)."
  },
  {
    "id": "5c83d2e6bb944e4a8f2b0f40b89e4f9d",
    "lineIndex": 3,
    "before": "nán hái zǐ tǐgé chéngxíng dé bǐ nǚhái wǎn.",
    "fix": "nán hái zǐ tǐgé chéngxíng de bǐ nǚhái wǎn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ bổ ngữ trạng thái \"得\" bị ghi sai pinyin thành dé (phải là de)."
  },
  {
    "id": "630d02467130475ea5250859400f3582",
    "lineIndex": 2,
    "before": "měitiān dū qù wàimiàn sànbù,",
    "fix": "měitiān dōu qù wàimiàn sànbù,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Phó từ \"都\" (đều) ghi sai âm đọc thành dū (âm nghĩa \"thủ đô\"), phải là dōu."
  },
  {
    "id": "630d02467130475ea5250859400f3582",
    "lineIndex": 3,
    "before": "yīcì yīcì dì chóng dù cǐshēngle.",
    "fix": "yīcì yīcì de chóng dù cǐshēngle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ trạng ngữ \"地\" bị ghi sai pinyin thành dì (phải là de)."
  },
  {
    "id": "63eaf985fc644db59f2599994a46b069",
    "lineIndex": 2,
    "before": "dàyáodàbǎi dì zǒu jìn xiǎoqū lǐ",
    "fix": "dàyáodàbǎi de zǒu jìn xiǎoqū lǐ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ trạng ngữ \"地\" bị ghi sai pinyin thành dì (phải là de)."
  },
  {
    "id": "64e878badd01425aa2ee12f14f4f8147",
    "lineIndex": 0,
    "before": "Phó từ\"怪不得 (guàibùdé)\"",
    "fix": "Phó từ \"怪不得 (guàibude)\"",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Theo Hiện đại Hán ngữ Từ điển/HSK, phó từ \"怪不得\" đọc thanh nhẹ guàibude (thiếu khoảng trắng trước dấu ngoặc kép); lỗi tương tự lặp lại ở c[2] và c[3]."
  },
  {
    "id": "68e923f6e9014586b33ac1f31bfc4213",
    "lineIndex": 0,
    "before": "có thể bổ nghĩa cho tính từ, phó từ và động từ và không bổ nghĩa cho danh từ,",
    "fix": "có thể bổ nghĩa cho tính từ và một số động từ (đặc biệt là động từ tâm lý), không bổ nghĩa cho danh từ hay phó từ,",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Phó từ chỉ mức độ \"极为\" không bổ nghĩa cho phó từ khác; tác giả nhầm giữa \"phó từ\" và \"trạng ngữ\"."
  },
  {
    "id": "68e923f6e9014586b33ac1f31bfc4213",
    "lineIndex": 3,
    "before": "(Bổ nghĩa cho phó từ.)",
    "fix": "(Bổ nghĩa cho tính từ \"迅速\" làm trạng ngữ.)",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "\"迅速\" là tính từ, không phải phó từ."
  },
  {
    "id": "6a542434401742ac87c03117bd1b5f70",
    "lineIndex": 0,
    "before": "- \"……，以至于 (yǐ zhìyú)……\" có nghĩa là \"…, cho nên /\"… …, yǐzhìyú (y ǐ zh ì y ú) … …\"c ó ngh ĩ a l à\"…, cho n ê n/ vì vậy…\".",
    "fix": "- \"……，以至于 (yǐ zhìyú)……\" có nghĩa là \"…, cho nên / vì vậy…\".",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Định nghĩa bị lặp và giãn chữ lỗi (y ǐ zh ì y ú, c ó ngh ĩ a l à...)."
  },
  {
    "id": "6a542434401742ac87c03117bd1b5f70",
    "lineIndex": 3,
    "before": "Shìqíng fāzhǎn dé tài kuài,",
    "fix": "Shìqíng fāzhǎn de tài kuài,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ bổ ngữ trạng thái \"得\" bị ghi sai pinyin thành dé (phải là de)."
  },
  {
    "id": "6a542434401742ac87c03117bd1b5f70",
    "lineIndex": 4,
    "before": "以至于全文都能背的出来。",
    "fix": "以至于全文都能背得出来。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Bổ ngữ khả năng phải dùng \"得\" (\"背得出来\"), không dùng \"的\"."
  },
  {
    "id": "6ccfd52069884c0f9768093877e7f0fe",
    "lineIndex": 2,
    "before": "Tāmen cónglái bù dàngzhe háizimen de miàn zhēngchǎo.",
    "fix": "Tāmen cónglái bù dāngzhe háizimen de miàn zhēngchǎo.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ mục tiêu \"当着\": phải là dāngzhe (thanh 1), không phải dàngzhe (thanh 4)."
  },
  {
    "id": "8678a488a86b4c8c94fec266664c9262",
    "lineIndex": 3,
    "before": "duōbàn shì gōngzuò dé tài lèile.",
    "fix": "duōbàn shì gōngzuò de tài lèile.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ bổ ngữ trạng thái \"得\" bị ghi sai pinyin thành dé (phải là de)."
  },
  {
    "id": "8678a488a86b4c8c94fec266664c9262",
    "lineIndex": 3,
    "before": "Bố về nhà dến cơm cũng không muốn ăn,",
    "fix": "Bố về nhà đến cơm cũng không muốn ăn,",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"dến\" thay vì \"đến\"."
  },
  {
    "id": "8a11bcc7cc2e40dab95ee2121c4c8362",
    "lineIndex": 3,
    "before": "Jǐ gè xiǎo hái'ér xià dé lián kū dài jiào.",
    "fix": "Jǐ gè xiǎo hái'ér xià de lián kū dài jiào.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ bổ ngữ trạng thái \"得\" bị ghi sai pinyin thành dé (phải là de)."
  },
  {
    "id": "8a11bcc7cc2e40dab95ee2121c4c8362",
    "lineIndex": 4,
    "before": "tā gāoxìng dé lián bèng dài tiào.",
    "fix": "tā gāoxìng de lián bèng dài tiào.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ bổ ngữ trạng thái \"得\" bị ghi sai pinyin thành dé (phải là de)."
  },
  {
    "id": "8c34c0b2257748659ef0c67a95d0be57",
    "lineIndex": 3,
    "before": "zhè zhǒng wùzhí, nàme wǒmen",
    "fix": "zhè zhǒng wùzhì, nàme wǒmen",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu \"物质\": chuẩn Phổ thông/HSK là wùzhì (thanh 4), không phải wùzhí (thanh 2)."
  },
  {
    "id": "94d4767c603a4d62af43ed3021572148",
    "lineIndex": 3,
    "before": "这个比赛十六到十九岁的男性青少年皆可报名参加。Zhège bǐsài shíliù dào shíjiǔ suì de nánxìng qīngshàonián jiē kě bàomíng cānjiā. /Zhège bǐsài shíliù dào shíjiǔsuì de nánxìng qīngshàonián jiē kě bàomíng cānjiā. Zh è ge b ǐ s à i sh í li ù d à o sh í ji ǔ su ì de n á nx ì ng q ī ngsh à oni á n ji ē k ě b à om í ng c ā nji ā./",
    "fix": "这个比赛十六到十九岁的男性青少年皆可报名参加。 /Zhège bǐsài shíliù dào shíjiǔ suì de nánxìng qīngshàonián jiē kě bàomíng cānjiā./",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Pinyin bị lặp 3 lần, gồm một bản ngoài dấu gạch chéo và một bản bị giãn cách từng ký tự (Zh è ge b ǐ s à i...)."
  },
  {
    "id": "98f1ca4e3f9547b6a80f7d0ba00f97fb",
    "lineIndex": 5,
    "before": "/Hǎo zài tā bìng dé bù chóng, yīnggāi mǎshàng jiù néng shàngbān./",
    "fix": "/Hǎo zài tā bìng de bù zhòng, yīnggāi mǎshàng jiù néng shàngbān./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Hai lỗi pinyin liên tiếp: trợ từ \"得\" ghi sai thành dé (phải là de) và \"重\" (nặng) ghi sai thành chóng (phải là zhòng)."
  },
  {
    "id": "27138e77208b44d99a0111666a060dc7",
    "lineIndex": 2,
    "before": "diànshì yán chóng yǐngxiǎngle",
    "fix": "diànshì yánzhòng yǐngxiǎngle",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu và cách đọc đa âm từ 重 trong 严重 (zhòng, không phải chóng)."
  },
  {
    "id": "27138e77208b44d99a0111666a060dc7",
    "lineIndex": 3,
    "before": "míngxiǎn dì túpò",
    "fix": "míngxiǎn de túpò",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 的 bị ghi sai thành dì thay vì thanh nhẹ de."
  },
  {
    "id": "27ebc871dbb94b2f8e3ee6e0b5e93da1",
    "lineIndex": 3,
    "before": "ít nhất 9 đặc vụ đã chuyển thông tin cho chúng ta.",
    "fix": "ít nhất 9 đại lý đã chuyển thông tin cho chúng ta.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai 代理商 (đại lý/nhà phân phối) thành \"đặc vụ\"."
  },
  {
    "id": "2ce67ce1d25b4de6a4b11da9d9cb0a87",
    "lineIndex": 2,
    "before": "Wǒ néng wéi tā shuō jù huà ma?",
    "fix": "Wǒ néng wèi tā shuō jù huà ma?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ 为 với nghĩa \"thay mặt/giúp cho\" (wèi, thanh 4, không phải wéi). Không nhất quán với phần giải thích và ví dụ còn lại."
  },
  {
    "id": "346ef3152c4d4ed19d08242b961842ad",
    "lineIndex": 3,
    "before": "- 他笑着说：”“我怎敢高攀?”/Tā xiàozhe shuō:”“Wǒ zěn gǎn gāopān?”/",
    "fix": "- 他笑着说：“我怎敢高攀？” /Tā xiàozhe shuō: “Wǒ zěn gǎn gāopān?”/",
    "severity": "minor",
    "category": "formatting",
    "issue": "Thừa và đảo ngược dấu ngoặc kép đóng trước câu thoại trong cả chữ Hán và pinyin, thiếu dấu cách trước dấu gạch chéo."
  },
  {
    "id": "6dca69f23af04a229bc05e3d4f4bb3ba",
    "lineIndex": 2,
    "before": "kǒngjù dé liánlián hòutuì",
    "fix": "kǒngjù de liánlián hòutuì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ de, không phải dé."
  },
  {
    "id": "6dca69f23af04a229bc05e3d4f4bb3ba",
    "lineIndex": 3,
    "before": "zuòwén xiě dé hǎo",
    "fix": "zuòwén xiě de hǎo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ de, không phải dé."
  },
  {
    "id": "6e0edad775054ed9bf2af67e8b4a47c6",
    "lineIndex": 4,
    "before": "miǎndé guòhòu wàngjì",
    "fix": "miǎnde guòhòu wàngjì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Từ 免得 đọc thanh nhẹ ở âm tiết thứ hai (miǎnde), không phải miǎndé."
  },
  {
    "id": "6e69d547beae4e76a3fd81abbf69beea",
    "lineIndex": 0,
    "before": "mang nghĩa \"Không phải A thì B \".",
    "fix": "mang nghĩa \"Không phải A thì là B\".",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Thiếu từ \"là\" trong nghĩa tiếng Việt của cấu trúc."
  },
  {
    "id": "6f0ab1a907b6486c823529680c60ecb0",
    "lineIndex": 2,
    "before": "/Shībài nǎi chénggōng zhīmǔ。/",
    "fix": "/Shībài nǎi chénggōng zhīmǔ./",
    "severity": "minor",
    "category": "formatting",
    "issue": "Dùng dấu chấm toàn chiều rộng tiếng Trung \"。\" bên trong pinyin."
  },
  {
    "id": "6fcd93803e0a4e82b2a79b13b9be420f",
    "lineIndex": 2,
    "before": "những sau khi suy nghĩ lại",
    "fix": "nhưng sau khi suy nghĩ lại",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"những\" thay vì \"nhưng\"."
  },
  {
    "id": "75d4b646a59d406a8f025fb141ed83e5",
    "lineIndex": 2,
    "before": "vợ vì chuyện này mà hễ tức giận bỏ đi ngay",
    "fix": "vợ vì chuyện này mà tức giận bỏ đi ngay",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch máy móc chữ \"hễ\" từ giải thích cấu trúc làm câu tiếng Việt sai nghĩa (\"一怒而去\" là tức giận rồi bỏ đi ngay)."
  },
  {
    "id": "75d4b646a59d406a8f025fb141ed83e5",
    "lineIndex": 3,
    "before": "Tiểu Minh đẫ nhịn đói mấy ngày",
    "fix": "Tiểu Minh đã nhịn đói mấy ngày",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"đẫ\" thay vì \"đã\"."
  },
  {
    "id": "75ee8752705b4733b106457d02e19fe6",
    "lineIndex": 3,
    "before": "pǒ shòu huānyíng",
    "fix": "pō shòu huānyíng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ 颇 theo chuẩn phổ thông Đại lục/HSK (pō, thanh 1; không phải pǒ). Mâu thuẫn với ví dụ trước trong cùng mục (pō wéi)."
  },
  {
    "id": "77b5682642124cba921c8054af10d856",
    "lineIndex": 3,
    "before": "Tā chàng dé mán hǎo tīng de.",
    "fix": "Tā chàng de mán hǎotīng de.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ de, không phải dé."
  },
  {
    "id": "77b5682642124cba921c8054af10d856",
    "lineIndex": 5,
    "before": "chūn juàn mán hǎo chī de",
    "fix": "chūnjuǎn mán hǎochī de",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu 春卷 (chūnjuǎn, thanh 3 nghĩa là cuốn/nem; juàn thanh 4 dùng cho bài thi/tập sách)."
  },
  {
    "id": "7df02684e15d425cbb032a21ada7ceb2",
    "lineIndex": 3,
    "before": "bié gēn tā jìjiàoliǎo.",
    "fix": "bié gēn tā jìjiàole.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ ngữ khí 了 phải đọc là le, bị ghi sai thành liǎo."
  },
  {
    "id": "7fce0772c68748d99237a326266e5455",
    "lineIndex": 7,
    "before": "yán chóng yǐngxiǎng dào",
    "fix": "yánzhòng yǐngxiǎng dào",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu và cách đọc đa âm từ 重 trong 严重 (zhòng, không phải chóng)."
  },
  {
    "id": "7fce0772c68748d99237a326266e5455",
    "lineIndex": 7,
    "before": "ảnh hưởng nghiệm trọng đến cuộc sống của người dân.",
    "fix": "ảnh hưởng nghiêm trọng đến cuộc sống của người dân.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"nghiệm trọng\" thay vì \"nghiêm trọng\"."
  },
  {
    "id": "1287ca61e4794fc996efea28666d346b",
    "lineIndex": 2,
    "before": "jiù bēnzhe jiéhūn qù",
    "fix": "jiù bènzhe jiéhūn qù",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ đích 奔着 (bènzhe, thanh 4 nghĩa là hướng thẳng tới/nhắm tới mục tiêu; bēn thanh 1 là chạy nhanh)."
  },
  {
    "id": "1287ca61e4794fc996efea28666d346b",
    "lineIndex": 3,
    "before": "Xīnlǐ shì bēnzhe jiǎndān qù",
    "fix": "Xīnlǐ shì bènzhe jiǎndān qù",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ đích 奔着 (bènzhe, thanh 4, không phải bēnzhe)."
  },
  {
    "id": "1287ca61e4794fc996efea28666d346b",
    "lineIndex": 4,
    "before": "Bēnzhe mùbiāo ér qù",
    "fix": "Bènzhe mùbiāo ér qù",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ đích 奔着 (Bènzhe, thanh 4, không phải Bēnzhe)."
  },
  {
    "id": "12c790bac78345e1a6585d96bc5f5adc",
    "lineIndex": 4,
    "before": "Wǒmen yìng tōnglì hézuò.",
    "fix": "Wǒmen yīng tōnglì hézuò.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ 应 với nghĩa \"nên/phải\" (yīng, thanh 1; yìng thanh 4 mang nghĩa đáp ứng/ứng phó)."
  },
  {
    "id": "16aab1b2ae8245b895803ed5c4adc722",
    "lineIndex": 2,
    "before": "Tā xīngfèn dé hěn",
    "fix": "Tā xīngfèn de hěn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ de, không phải dé."
  },
  {
    "id": "19a152dac5124bccb36aeac09f107daa",
    "lineIndex": 2,
    "before": "zàidù bèi píng wèi",
    "fix": "zàidù bèi píng wéi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ 为 trong 评为 (wéi, thanh 2, nghĩa là được bình chọn là; không phải wèi)."
  },
  {
    "id": "203498c8c6134f5bb484480d88fe6f17",
    "lineIndex": 2,
    "before": "/Wén wáng jì méi , wén bù zài zī hū ?《 lún yǔ. zi hǎn 》",
    "fix": "/Wénwáng jì mò, wén bù zài zī hū? 《Lúnyǔ·Zǐhǎn》",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trong văn ngôn 文王既没, chữ 没 nghĩa là qua đời (= 殁), đọc mò (không phải méi); tên thiên 子罕 đọc Zǐhǎn (không phải zi hǎn)."
  },
  {
    "id": "205ef17644dd43bc891a33eb90602ccb",
    "lineIndex": 3,
    "before": "sǎole gè gàn gānjìng jìng.",
    "fix": "sǎole ge gāngānjìngjìng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu 干干净净: 干 mang nghĩa \"sạch sẽ\" đọc gān (thanh 1), không phải gàn (thanh 4)."
  },
  {
    "id": "205ef17644dd43bc891a33eb90602ccb",
    "lineIndex": 4,
    "before": "wàngle gè gàn gānjìng jìng.",
    "fix": "wàngle ge gāngānjìngjìng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu 干干净净: 干 mang nghĩa \"sạch sẽ\" đọc gān (thanh 1), không phải gàn (thanh 4)."
  },
  {
    "id": "0ade78bf8d9c449188be7a1501319150",
    "lineIndex": 4,
    "before": "- 天不在下雨了，就意味着飞机可以正常起飞了。",
    "fix": "- 天不再下雨了，就意味着飞机可以正常起飞了。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Sai chữ Hán: \"不在\" (không ở) thay vì \"不再\" (không còn nữa)."
  },
  {
    "id": "0ade78bf8d9c449188be7a1501319150",
    "lineIndex": 8,
    "before": "- Biểu thị biểu thị một kết quả nào đó.",
    "fix": "- Biểu thị một kết quả nào đó.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Lặp từ tiếng Việt \"Biểu thị biểu thị\"."
  },
  {
    "id": "0d97965f377747cc95b7757fecfd053f",
    "lineIndex": 3,
    "before": "nányǐ bòfàng",
    "fix": "nányǐ bōfàng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ 播放 theo chuẩn phổ thông Đại lục/HSK (bōfàng, thanh 1; không phải bòfàng)."
  },
  {
    "id": "139311e7f323482b8e7542ffc6511f6b",
    "lineIndex": 4,
    "before": "tương tương với \"Bổ ngữ+地+Động từ\".",
    "fix": "tương đương với \"Bổ ngữ+地+Động từ\".",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"tương tương\" thay vì \"tương đương\"."
  },
  {
    "id": "3162f07a43e04ea9aeeef1835f8c5e7c",
    "lineIndex": 0,
    "before": "Lượng từ \"通 (tōng)\" được sử dụng cho:",
    "fix": "Lượng từ \"通 (tòng)\" được sử dụng cho:",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu của lượng từ 通 (điện báo, văn kiện, hồi trống, mắng/nói một hồi) phải là thanh 4 tòng, không phải tōng."
  },
  {
    "id": "3162f07a43e04ea9aeeef1835f8c5e7c",
    "lineIndex": 4,
    "before": "- 一通文书。/ Một kiện văn thư.",
    "fix": "- 一通文书。 /Yītòng wénshū./ Một kiện văn thư.",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Thiếu phiên âm pinyin cho câu ví dụ."
  },
  {
    "id": "3162f07a43e04ea9aeeef1835f8c5e7c",
    "lineIndex": 5,
    "before": "- 手书两通。/ Hai bức thư tay.",
    "fix": "- 手书两通。 /Shǒushū liǎng tòng./ Hai bức thư tay.",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Thiếu phiên âm pinyin cho câu ví dụ."
  },
  {
    "id": "3162f07a43e04ea9aeeef1835f8c5e7c",
    "lineIndex": 7,
    "before": "/Dǎle sān tōng gǔ./",
    "fix": "/Dǎle sān tòng gǔ./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu lượng từ 通 (phải là tòng, thanh 4, không phải tōng)."
  },
  {
    "id": "3162f07a43e04ea9aeeef1835f8c5e7c",
    "lineIndex": 8,
    "before": "/Suǒnà yǐjīng chuīguò liǎng tōng./",
    "fix": "/Suǒnà yǐjīng chuīguò liǎng tòng./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu lượng từ 通 (phải là tòng, thanh 4, không phải tōng)."
  },
  {
    "id": "3aa65613d32c479f8b17fb24342dfe10",
    "lineIndex": 3,
    "before": "ānjìng dì dìfāng, ér tā zé bùtóng, tā xǐhuān rén duō rènào dì dìfāng.",
    "fix": "ānjìng de dìfāng, ér tā zé bùtóng, tā xǐhuān rén duō rènào de dìfāng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Hai trợ từ kết cấu 的 đều bị ghi sai thành dì (nhầm theo chữ 地 phía sau) thay vì de."
  },
  {
    "id": "40e13e3f404445e98eaf82d197f5a227",
    "lineIndex": 0,
    "before": "\"không bằng, không ảnh hưởng gì cả\"",
    "fix": "\"chi bằng, ngại gì không, không ảnh hưởng gì cả\"",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai nghĩa cốt lõi: \"không bằng\" tiếng Việt nghĩa là kém hơn (不如), còn 不妨 là \"chi bằng / ngại gì không\"."
  },
  {
    "id": "40e13e3f404445e98eaf82d197f5a227",
    "lineIndex": 5,
    "before": "không bằng chúng ta cho anh ấy đi.",
    "fix": "chi bằng chúng ta cho anh ấy đi.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dùng sai \"không bằng\" thay vì \"chi bằng\" cho 不妨."
  },
  {
    "id": "40e13e3f404445e98eaf82d197f5a227",
    "lineIndex": 6,
    "before": "Không bằng bây giờ bạn nói với anh ấy luôn đi.",
    "fix": "Chi bằng bây giờ bạn nói với anh ấy luôn đi.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dùng sai \"Không bằng\" thay vì \"Chi bằng\" cho 不妨."
  },
  {
    "id": "47f4dd75429d4cea90cf61b771e62efc",
    "lineIndex": 3,
    "before": "những vấn đề không liên quan.",
    "fix": "những vấn đề không quan trọng.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch sai 无关紧要 (\"không quan trọng\") thành \"không liên quan\" (无关)."
  },
  {
    "id": "4931d38e8f994772b9ed1493471fd07f",
    "lineIndex": 7,
    "before": "GIống với \"不\".",
    "fix": "Giống với \"不\".",
    "severity": "minor",
    "category": "formatting",
    "issue": "Lỗi viết hoa chữ cái thứ hai \"GIống\"."
  },
  {
    "id": "4931d38e8f994772b9ed1493471fd07f",
    "lineIndex": 10,
    "before": "/Wèi wèi jiǎnyì./",
    "fix": "/Wèi wéi jiǎnyì./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ 为 trong 未为简易 (wéi, thanh 2 nghĩa là \"là/được coi là\"; không phải wèi)."
  },
  {
    "id": "4931d38e8f994772b9ed1493471fd07f",
    "lineIndex": 15,
    "before": "hánméizhe huā wèi?",
    "fix": "hánméi zhuó huā wèi?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trong câu thơ 寒梅著花未 của Vương Duy, 著 nghĩa là nở hoa/đơm hoa, đọc zhuó (không phải trợ từ zhe)."
  },
  {
    "id": "4931d38e8f994772b9ed1493471fd07f",
    "lineIndex": 15,
    "before": "Ngày ấy anh đến, che chắn trước cửa sổ/ Cây mai mùa đông đã nở hoa chưa?",
    "fix": "Ngày anh đến trước khung cửa sổ chạm hoa, cây mai mùa đông đã nở hoa chưa?",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai hoàn toàn câu thơ 来日绮窗前 (绮窗 là cửa sổ chạm hoa/the gấm, không phải \"che chắn trước cửa sổ\") và còn thừa dấu gạch chéo \"/\"."
  },
  {
    "id": "5f7ca0269c8e4ce99108549c06ec360d",
    "lineIndex": 10,
    "before": "- 她富有漂亮，而且看起来永不显老。 /Tā fùyǒu piàoliang, érqiě kàn qǐlái yǒng bù xiǎn lǎo./",
    "fix": "- 她又富有又漂亮，而且看起来永不显老。 /Tā yòu fùyǒu yòu piàoliang, érqiě kàn qǐlái yǒng bù xiǎn lǎo./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Câu tiếng Trung sai ngữ pháp do ghép trực tiếp hai tính từ \"富有漂亮\" không có liên từ (nên dùng \"又富有又漂亮\" hoặc \"富有而漂亮\")."
  },
  {
    "id": "601daae24e4e42148900524b08fdcab2",
    "lineIndex": 3,
    "before": "tā juédé hěn hòuhuǐ",
    "fix": "tā juéde hěn hòuhuǐ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Từ 觉得 đọc thanh nhẹ ở âm tiết hai (juéde), không phải juédé."
  },
  {
    "id": "6374953700964a819cbc960afafe2478",
    "lineIndex": 4,
    "before": "anh ấy đều muốn nước ngoài học tập.",
    "fix": "anh ấy đều muốn ra nước ngoài học tập.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Thiếu động từ \"ra\" trong bản dịch tiếng Việt."
  },
  {
    "id": "64629a20860645f1b6be6e11f1c1d241",
    "lineIndex": 4,
    "before": "huòqǔ de yīxiē wùzhí tóngshàng",
    "fix": "huòqǔ de yīxiē wùzhì tóng shàng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu từ 物质 theo chuẩn phổ thông Đại lục/HSK (wùzhì, thanh 4; không phải wùzhí)."
  },
  {
    "id": "6b50d218ab7042f6a17cde17440e9ca2",
    "lineIndex": 1,
    "before": "với với yêu cầu khách quan hoặc tình hình khác quan.",
    "fix": "với yêu cầu khách quan hoặc tình hình khách quan.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lặp từ \"với với\" và sai chính tả \"khác quan\" thay vì \"khách quan\"."
  },
  {
    "id": "6b50d218ab7042f6a17cde17440e9ca2",
    "lineIndex": 7,
    "before": "jīntiān piānpiān yào chénggōng.",
    "fix": "jīntiān piānpiān zuì chénggōng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai chữ trong pinyin: câu chữ Hán là 最成功 (zuì chénggōng), nhưng pinyin lại ghi yào chénggōng."
  },
  {
    "id": "72a1a76d3ed74fdf9900183f841a1959",
    "lineIndex": 3,
    "before": "Rén dōu zhǎng dé zhème dàle",
    "fix": "Rén dōu zhǎng de zhème dàle",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ de, không phải dé."
  },
  {
    "id": "50909645999b44d29ec232529f45ac9b",
    "lineIndex": 3,
    "before": "phải xin lỗi anh ấy,",
    "fix": "phải xin lỗi cô ấy,",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Sai đại từ nhân xưng: câu chữ Hán là 她 (cô ấy), bản dịch ghi \"anh ấy\"."
  },
  {
    "id": "50909645999b44d29ec232529f45ac9b",
    "lineIndex": 4,
    "before": "yào duō nàn yǒu duō nàn",
    "fix": "yào duō nán yǒu duō nán",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ 难 mang nghĩa \"khó\" (nán, thanh 2; nàn thanh 4 là tai nạn/đổ lỗi)."
  },
  {
    "id": "50909645999b44d29ec232529f45ac9b",
    "lineIndex": 5,
    "before": "Wǒ chàng dé yào duō nàn tīng yǒu duō nàn tīng",
    "fix": "Wǒ chàng de yào duō nántīng yǒu duō nántīng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai hai lỗi thanh điệu: trợ từ 得 phải là de (không phải dé), và 难听 phải là nántīng (thanh 2, không phải nàn tīng)."
  },
  {
    "id": "50909645999b44d29ec232529f45ac9b",
    "lineIndex": 5,
    "before": "Tôi hát rất đớ nên",
    "fix": "Tôi hát rất dở nên",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"đớ\" thay vì \"dở\"."
  },
  {
    "id": "54e0c38166714743b0f5a880a138ca01",
    "lineIndex": 2,
    "before": "Cậu đừng ở đó có sao nói vậy nữa",
    "fix": "Cậu đừng ở đó vừa nghe được đã đem ra khoe nữa",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Dịch sai nghĩa thành ngữ 现买现卖 (\"có sao nói vậy\" mang nghĩa thẳng thắn, trái với nghĩa vừa học/nghe được đã đem ra nói khoe)."
  },
  {
    "id": "54e0c38166714743b0f5a880a138ca01",
    "lineIndex": 3,
    "before": "học sao nói thế, tôi liền thực hành với bạn mình.",
    "fix": "vừa học được đã đem ra khoe ngay với bạn mình.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch sai sắc thái của 现学现卖...向朋友卖弄 (mang nghĩa khoe khoang, không phải \"học sao nói thế, thực hành\")."
  },
  {
    "id": "574015aeddd945aa99970581701a87eb",
    "lineIndex": 2,
    "before": "de rén yù wèi xiàndài",
    "fix": "de rén yù wéi xiàndài",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ 为 trong 誉为 (wéi, thanh 2, nghĩa là mệnh danh là; không phải wèi)."
  },
  {
    "id": "574015aeddd945aa99970581701a87eb",
    "lineIndex": 3,
    "before": "Xiānggǎng bèi yù wèi zuì shòu",
    "fix": "Xiānggǎng bèi yù wéi zuì shòu",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ 为 trong 誉为 (wéi, thanh 2, không phải wèi). Không nhất quán với ví dụ dòng 4 (yù wéi)."
  },
  {
    "id": "5de100f000a14ac6bac19113a16ddd2e",
    "lineIndex": 3,
    "before": "muốn gì đó có.",
    "fix": "muốn gì có nấy.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả/trật tự từ tiếng Việt: \"muốn gì đó có\" thay vì \"muốn gì có nấy\"."
  },
  {
    "id": "231999fb35a84616bfe9d92ee64edd9e",
    "lineIndex": 0,
    "before": "phân câu trước những cũng không phủ nhận",
    "fix": "phân câu trước nhưng cũng không phủ nhận",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"những\" thay vì \"nhưng\"."
  },
  {
    "id": "231999fb35a84616bfe9d92ee64edd9e",
    "lineIndex": 3,
    "before": "也是我难过。 /Tā dehuà gùrán gěi wǒ ānwèi, yěshì wǒ nánguò./",
    "fix": "也使我难过。 /Tā de huà gùrán gěi wǒ ānwèi, yě shǐ wǒ nánguò./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Sai chữ Hán và pinyin: \"也是\" (cũng là) thay vì \"也使\" (cũng khiến cho), làm sai ngữ pháp câu."
  },
  {
    "id": "25cde95512d04b2bb9db4e62d49dd4bd",
    "lineIndex": 6,
    "before": "Thậm trí đến chết chúng ta còn không sợ",
    "fix": "Thậm chí đến chết chúng ta còn không sợ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi chính tả tiếng Việt: \"Thậm trí\" thay vì \"Thậm chí\"."
  },
  {
    "id": "2bb15d3cdfdc4a5ca7dafe93095034ed",
    "lineIndex": 2,
    "before": "yǐzi fàng dé bùshì dìfāng.",
    "fix": "yǐzi fàng de bùshì dìfāng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ de, không phải dé."
  },
  {
    "id": "2fb4095cdc6d4a16804bcb9a46fb12cf",
    "lineIndex": 4,
    "before": "cái chuyện đó nói ra cũng được, hỏi cũng không được.",
    "fix": "cái chuyện đó nói ra cũng không được, hỏi cũng không được.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Thiếu từ phủ định \"không\" làm đảo ngược hoàn toàn nghĩa của \"说也说不得\"."
  },
  {
    "id": "ed0b9136324a4ee5ae6828bbd64a2962",
    "lineIndex": 0,
    "before": "\"A得够呛 (dé gòuqiàng)\"",
    "fix": "\"A得够呛 (de gòuqiàng)\"",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ de, không phải dé."
  },
  {
    "id": "ed0b9136324a4ee5ae6828bbd64a2962",
    "lineIndex": 2,
    "before": "lèi dé gòuqiàng.",
    "fix": "lèi de gòuqiàng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ de, không phải dé."
  },
  {
    "id": "ed0b9136324a4ee5ae6828bbd64a2962",
    "lineIndex": 3,
    "before": "máng dé gòuqiàng,",
    "fix": "máng de gòuqiàng,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 得 phải đọc thanh nhẹ de, không phải dé."
  },
  {
    "id": "f3e3c7e272d04eb0a0fd307d6f2d88d5",
    "lineIndex": 3,
    "before": "việc phát hiện về loài cá mũi nhọn thế kỷ trước.",
    "fix": "việc phát hiện mang tính thế kỷ về loài cá vây tay.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Dịch sai \"世纪性的大发现\" (phát hiện mang tính thế kỷ) thành \"thế kỷ trước\" và dịch sai 矛尾鱼 (cá vây tay) thành \"cá mũi nhọn\"."
  },
  {
    "id": "9cff472ca100457ea56ce085f60d9232",
    "lineIndex": 3,
    "before": "Xiàngmù dì tuījìn",
    "fix": "Xiàngmù de tuījìn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ kết cấu 的 bị ghi sai thành dì thay vì thanh nhẹ de."
  },
  {
    "id": "9e4862ff7117403d870eadeddd133c95",
    "lineIndex": 5,
    "before": "bùyóuzìzhǔ dì chàndǒu",
    "fix": "bùyóuzìzhǔ de chàndǒu",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Trợ từ trạng ngữ 地 bị ghi sai thành dì thay vì thanh nhẹ de."
  },
  {
    "id": "a347f50bdfef4d44b4e214ba0b1c1bf8",
    "lineIndex": 2,
    "before": "yě nàn yǒu chéngjiù.",
    "fix": "yě nán yǒu chéngjiù.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ 难 mang nghĩa \"khó\" (nán, thanh 2; không phải nàn thanh 4)."
  },
  {
    "id": "a347f50bdfef4d44b4e214ba0b1c1bf8",
    "lineIndex": 3,
    "before": "Zhè jiàn shì zòngróng bù hǎo,",
    "fix": "Zhè jiàn shì zòngrán bù hǎo,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai hẳn phiên âm của từ ngữ pháp đích 纵然 (zòngrán) thành zòngróng (纵容 = dung túng)."
  },
  {
    "id": "b06858ff2f7a4917895103e4dd36bf2c",
    "lineIndex": 2,
    "before": "dòu dà de zì shì bùliǎo jǐ kuāng.",
    "fix": "dǒu dà de zì shí bùliǎo jǐ kuāng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Hai lỗi đọc đa âm từ: 斗 trong 斗大的字 (lớn bằng cái đấu) đọc dǒu (thanh 3, không phải dòu), và 识 đọc shí (thanh 2, không phải shì)."
  },
  {
    "id": "b223bbeeef7b474f92ff70c0bba1bfac",
    "lineIndex": 3,
    "before": "chỗ nãy cùng không thoải mái",
    "fix": "chỗ này cũng không thoải mái",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Lỗi dấu thanh tiếng Việt: \"nãy cùng\" thay vì \"này cũng\"."
  },
  {
    "id": "fb47537523784d9b901963b04b6173aa",
    "lineIndex": 3,
    "before": "Zhōngguó hé yuènán dū yǒu jǐ gè",
    "fix": "Zhōngguó hé Yuènán dōu yǒu jǐ gè",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sai thanh điệu chữ 都 với nghĩa \"đều\" (dōu, thanh 1; dū là đô thành/thủ đô)."
  },
  {
    "id": "ff02817c4b824f13b9af3de0180b24b7",
    "lineIndex": 3,
    "before": "/Hébì yīn wéi yīcì chéngjī bù hǎo jiù xiǎngbùkāi ne?/",
    "fix": "/Hébì yīnwèi yīcì chéngjì bù hǎo jiù xiǎngbùkāi ne?/",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tones in pinyin: 因为 is yīnwèi (not yīn wéi) and 成绩 is chéngjì in mainland HSK standard (not chéngjī)."
  },
  {
    "id": "ff02817c4b824f13b9af3de0180b24b7",
    "lineIndex": 5,
    "before": "Sao phải đi taxi, gần vây mà!",
    "fix": "Sao phải đi taxi, gần vậy mà!",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo: \"vây\" should be \"vậy\"."
  },
  {
    "id": "9ad7b9156952414c816df4c99ed60c99",
    "lineIndex": 0,
    "before": "hoặc mượn đôi cánh của loài vật này miêu tả cho loài vật khác.",
    "fix": "hoặc coi sự vật này là sự vật khác để miêu tả.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Garbled/mistranslated definition: \"拟物\" treats one object/thing as another (此物拟作彼物), not \"borrowing the wings of one animal\"."
  },
  {
    "id": "9ad7b9156952414c816df4c99ed60c99",
    "lineIndex": 3,
    "before": "- 坦克后面，“老虎团”的士兵嗷叫着冲了过来。（谢雪畴《“老虎团”的结局》）",
    "fix": "- 坦克后面，“老虎团”的士兵嗷叫着冲了过来。（谢雪畴《“老虎团”的结局》） /Tǎnkè hòumiàn, “lǎohǔtuán” de shìbīng áojiào zhe chōng le guòlái. (Xiè Xuěchóu 《“Lǎohǔtuán” de jiéjú》)/ Phía sau xe tăng, binh lính của “Trung đoàn Hổ” gầm rú lao tới. (Tạ Tuyết Trù — “Kết cục của Trung đoàn Hổ”)",
    "severity": "major",
    "category": "missing_vi",
    "issue": "Example line is missing both /pinyin/ and Vietnamese translation."
  },
  {
    "id": "9ad7b9156952414c816df4c99ed60c99",
    "lineIndex": 4,
    "before": "- 还有一问，是：“公理”几块钱一斤？（鲁迅《“公理”之所在》）",
    "fix": "- 还有一问，是：“公理”几块钱一斤？（鲁迅《“公理”之所在》） /Hái yǒu yī wèn, shì: “gōnglǐ” jǐ kuài qián yī jīn? (Lǔ Xùn 《“Gōnglǐ” zhī suǒzài》)/ Còn một câu hỏi nữa là: “công lý” mấy đồng một cân? (Lỗ Tấn — “Nơi tồn tại của công lý”)",
    "severity": "major",
    "category": "missing_vi",
    "issue": "Example line is missing both /pinyin/ and Vietnamese translation."
  },
  {
    "id": "02dd34ec3ebd4f529a3cfd570a39bb3c",
    "lineIndex": 2,
    "before": "他既然考试了北大。 /Zài zhě, zhídé zhùyì de shì, tā jìrán kǎoshìle běidà./",
    "fix": "他居然考上了北大。 /Zàizhě, zhídé zhùyì de shì, tā jūrán kǎoshàngle běidà./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Broken Chinese in example: \"既然考试了北大\" is ungrammatical; should be \"居然考上了北大\" (or \"考上了北大\")."
  },
  {
    "id": "02dd34ec3ebd4f529a3cfd570a39bb3c",
    "lineIndex": 3,
    "before": "chiếc máy tính bản",
    "fix": "bảng viết tay",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo (\"máy tính bản\" for \"máy tính bảng\") and slight mistranslation of 手写板 (handwriting tablet/pad)."
  },
  {
    "id": "05585bee3c0b44f08b06b9cc5506f8fd",
    "lineIndex": 2,
    "before": "láo dāole",
    "fix": "láodaole",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "唠叨 is pronounced láodao (neutral tone on 叨) in standard Mandarin, not láo dāo."
  },
  {
    "id": "0612471532e94709bf3d31d3581ba4ee",
    "lineIndex": 4,
    "before": "bù zuò zuo yè",
    "fix": "bù zuò zuòyè",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Missing tone mark on 作 in 作业 (zuo yè -> zuòyè)."
  },
  {
    "id": "082e145e97634aeebdf9930bece33b20",
    "lineIndex": 3,
    "before": "/Zhè jiàn shìyóu bu dé tāmen./",
    "fix": "/Zhè jiàn shì yóubude tāmen./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Word boundary merged shì+yóu (\"shìyóu\") and wrong tone on 得 (neutral tone de in 由不得, not dé)."
  },
  {
    "id": "082e145e97634aeebdf9930bece33b20",
    "lineIndex": 3,
    "before": "Điều này nằm ngoài dự liệu của bọn họ.",
    "fix": "Chuyện này không do bọn họ quyết định.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslation: \"这件事由不得他们\" means \"This matter is not up to them / not theirs to decide\", not \"beyond their expectations\"."
  },
  {
    "id": "082e145e97634aeebdf9930bece33b20",
    "lineIndex": 4,
    "before": "yóubudé",
    "fix": "yóubude",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "得 in 由不得 is neutral tone de (yóubude), not dé."
  },
  {
    "id": "082e145e97634aeebdf9930bece33b20",
    "lineIndex": 5,
    "before": "yóubudé",
    "fix": "yóubude",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "得 in 由不得 is neutral tone de (yóubude), not dé."
  },
  {
    "id": "082e145e97634aeebdf9930bece33b20",
    "lineIndex": 6,
    "before": "/Zhè jiàn shìyóu bu dé nǐ lái juédìng./",
    "fix": "/Zhè jiàn shì yóubude nǐ lái juédìng./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Word boundary merged shì+yóu (\"shìyóu\") and wrong tone on 得 (neutral tone de in 由不得, not dé)."
  },
  {
    "id": "08422a8473864364aa5ff7b0fba63ff2",
    "lineIndex": 3,
    "before": "sau đó mới hiểu được./",
    "fix": "sau đó mới hiểu được.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray trailing slash \"/\" at the end of the Vietnamese translation."
  },
  {
    "id": "090f4631fe494c05b94756512fe817ee",
    "lineIndex": 3,
    "before": "/Gēnbiérénbǐqǐlái,tādegōngzuòháobùxùnsè./",
    "fix": "/Gēn biérén bǐ qǐlái, tā de gōngzuò háo bù xùnsè./",
    "severity": "major",
    "category": "pinyin_garbled",
    "issue": "Pinyin has no spaces between any words or after the comma, making it hard to read."
  },
  {
    "id": "090f4631fe494c05b94756512fe817ee",
    "lineIndex": 4,
    "before": "chéngjī",
    "fix": "chéngjì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone in mainland HSK standard: 成绩 is chéngjì (4th tone), not chéngjī."
  },
  {
    "id": "8a5cf50ff1e44489bf500ea24db34925",
    "lineIndex": 3,
    "before": "de\"rénzào xìbāo/",
    "fix": "de \"rénzào xìbāo\"./",
    "severity": "minor",
    "category": "formatting",
    "issue": "Missing space before quote, missing closing quote, and missing period at end of pinyin."
  },
  {
    "id": "9196a37861b04b528130f3eebc4bbd4c",
    "lineIndex": 4,
    "before": "wán dé hěn kāixīn",
    "fix": "wán de hěn kāixīn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "90d19fdd36724f95a1b3b4906627fda9",
    "lineIndex": 0,
    "before": "\"因\", \"因为\", \"由于;",
    "fix": "\"因\", \"因为\", \"由于\";",
    "severity": "minor",
    "category": "formatting",
    "issue": "Missing closing quotation mark after 由于."
  },
  {
    "id": "90d8b92d9dab485d96b1870c1accd431",
    "lineIndex": 3,
    "before": "shì yīn wéi",
    "fix": "shì yīnwèi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on 为 in 因为: should be yīnwèi (4th tone), not yīn wéi."
  },
  {
    "id": "913a6db31b1540af9c4d8d32260a4fd7",
    "lineIndex": 3,
    "before": "心跳的忽快忽慢。",
    "fix": "心跳得忽快忽慢。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong structural particle: should be complement particle 得 (心跳得忽快忽慢), not 的."
  },
  {
    "id": "97cf276ec9e449ebb6470fd9ea1cef77",
    "lineIndex": 6,
    "before": "他的病性好发现得早",
    "fix": "他的病幸好发现得早",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese character: typo 性好 instead of target grammar word 幸好."
  },
  {
    "id": "97cf276ec9e449ebb6470fd9ea1cef77",
    "lineIndex": 6,
    "before": "fāxiàn dé zǎo",
    "fix": "fāxiàn de zǎo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "97cf276ec9e449ebb6470fd9ea1cef77",
    "lineIndex": 7,
    "before": "dài zhuó shǒujī",
    "fix": "dàizhe shǒujī",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 着 is pronounced neutral tone zhe (dàizhe), not zhuó."
  },
  {
    "id": "994fd9bff080415c9672b82175bb5515",
    "lineIndex": 3,
    "before": "lèi dé yīshēn hàn",
    "fix": "lèi de yīshēn hàn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "79b2af7f9a35434995d53a3768628366",
    "lineIndex": 2,
    "before": "瞧你那内样 /Qiáo nǐ nà nèi yàng/",
    "fix": "瞧你那样 /Qiáo nǐ nà yàng/",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Duplicated demonstrative: \"那内样\" combines 那 and its colloquial variant 内; should be 瞧你那样 (or 瞧你内样)."
  },
  {
    "id": "7a295e3ecc84405eac45050cb17d759d",
    "lineIndex": 5,
    "before": "幸亏下雨得不大",
    "fix": "幸亏雨下得不大",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Ungrammatical word order: verb-object 下雨 cannot take 得 directly; should be 雨下得不大."
  },
  {
    "id": "7a295e3ecc84405eac45050cb17d759d",
    "lineIndex": 5,
    "before": "xià yǔ dé bù dà",
    "fix": "yǔ xià de bù dà",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 is neutral tone de (not dé), matching corrected word order 雨下得不大."
  },
  {
    "id": "7a295e3ecc84405eac45050cb17d759d",
    "lineIndex": 6,
    "before": "línzhe",
    "fix": "línzháo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of polyphone 着 in resultative 被淋着 (get rained on): should be línzháo, not línzhe."
  },
  {
    "id": "7a295e3ecc84405eac45050cb17d759d",
    "lineIndex": 7,
    "before": "fāxiàn dé zǎo",
    "fix": "fāxiàn de zǎo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "7d3cdd0388bf465bbb2b377c1ab4a779",
    "lineIndex": 2,
    "before": "jiǎndān dé bùnéng",
    "fix": "jiǎndān de bùnéng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "7d3cdd0388bf465bbb2b377c1ab4a779",
    "lineIndex": 3,
    "before": "bèn dé bùnéng",
    "fix": "bèn de bùnéng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "80b546c52eb646c5bc08f05eb0fee4d3",
    "lineIndex": 4,
    "before": "- 家具未到之前，这只箱子只好权且当椅子用。Trước khi đồ gia dụng về thì chỉ có thể dùng tạm cái hòm này làm ghế.",
    "fix": "- 家具未到之前，这只箱子只好权且当椅子用。 /Jiājù wèi dào zhīqián, zhè zhī xiāngzi zhǐhǎo quánqiě dāng yǐzi yòng./ Trước khi đồ gia dụng về thì chỉ có thể dùng tạm cái hòm này làm ghế.",
    "severity": "minor",
    "category": "missing_pinyin",
    "issue": "Full sentence example is missing /pinyin/."
  },
  {
    "id": "838fdea56dcf47a99430597e58e153f6",
    "lineIndex": 3,
    "before": "/shì chóu fēi chóu/",
    "fix": "/sì chóu fēi chóu/",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of target grammar word 似: in 似……非…… it is pronounced sì, not shì."
  },
  {
    "id": "838fdea56dcf47a99430597e58e153f6",
    "lineIndex": 4,
    "before": "/shì lán fēi lán/",
    "fix": "/sì lán fēi lán/",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of target grammar word 似: in 似……非…… it is pronounced sì, not shì."
  },
  {
    "id": "766fcdf334be4f319013b3f296389009",
    "lineIndex": 8,
    "before": "miǎnqiáng",
    "fix": "miǎnqiǎng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on polyphone 强 in 勉强: should be miǎnqiǎng (3rd tone), not miǎnqiáng."
  },
  {
    "id": "a3cc2a4ddd7c468fb92532402a1dbdc2",
    "lineIndex": 2,
    "before": "为德国输送原油尽快向中国关系靠拢。",
    "fix": "为确保原油供应，德国正尽快向中国靠拢。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Ungrammatical/garbled Chinese sentence (\"输送原油...向中国关系靠拢\" makes no sense as a subject-predicate structure)."
  },
  {
    "id": "b203f6e2b05040bfa003368669ac1bd2",
    "lineIndex": 0,
    "before": "\"与… 共同努力\" là cấu trúc mang ý nghĩa \"与… 共同努力\".",
    "fix": "\"与… 共同努力\" là cấu trúc mang ý nghĩa \"Cùng nhau nỗ lực với…\".",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Vietnamese explanation repeats the untranslated Chinese phrase instead of giving its Vietnamese meaning."
  },
  {
    "id": "ba352993c4024550b88288e2548922b1",
    "lineIndex": 0,
    "before": "\"继……之后\" là cấu trúc mang ý nghĩa \"Chỉ xếp sau\".",
    "fix": "\"继……之后\" là cấu trúc mang ý nghĩa \"Tiếp sau…, sau khi…\".",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Ambiguous/misleading Vietnamese gloss: \"继……之后\" means \"following/after\", not \"only ranked behind\"."
  },
  {
    "id": "c442228807d1431d9df504426128a5b8",
    "lineIndex": 0,
    "before": "là cấu trúc mang ý nghĩa à cấu trúc mang ý nghĩa \"Đóng góp nhỏ bé cho\".",
    "fix": "là cấu trúc mang ý nghĩa \"Đóng góp nhỏ bé cho\".",
    "severity": "major",
    "category": "formatting",
    "issue": "Duplicated corrupted phrase \"à cấu trúc mang ý nghĩa\" inside the definition line."
  },
  {
    "id": "1f7c202365464692bcdb1851c41bb060",
    "lineIndex": 0,
    "before": "\"(悬殊)远远超过…\" là cấu trúc mang ý nghĩa \"Khác nhau xa\".",
    "fix": "\"(悬殊)远远超过…\" là cấu trúc mang ý nghĩa \"Vượt xa…\".",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Copy-pasted wrong meaning (\"Khác nhau xa\" from 差得很远); 远远超过 means \"far exceed / surpass\"."
  },
  {
    "id": "d373e7d756754d7a944a8df7339a9f4c",
    "lineIndex": 2,
    "before": "zhōngyú le què le",
    "fix": "zhōngyú liǎoquè le",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of target grammar word 了却: 了 is liǎo (3rd tone), not neutral tone le."
  },
  {
    "id": "d373e7d756754d7a944a8df7339a9f4c",
    "lineIndex": 3,
    "before": "le què le tā",
    "fix": "liǎoquè le tā",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of target grammar word 了却: 了 is liǎo (3rd tone), not neutral tone le."
  },
  {
    "id": "d8cf24d77160415e863f1bf682606751",
    "lineIndex": 0,
    "before": "\"A + 减少了……%\" là cấu trúc mang ý nghĩa \"A giảm xuống còn…\".",
    "fix": "\"A + 减少了……%\" là cấu trúc mang ý nghĩa \"A giảm đi…\".",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Critical grammar meaning error: \"减少了…%\" means \"decreased BY …%\" (giảm đi), NOT \"decreased TO …%\" (giảm xuống còn, which is 减少到)."
  },
  {
    "id": "e7a18048c93f4724870e49f56e3f123b",
    "lineIndex": 2,
    "before": "tóngguǎnyuè qūzhōng",
    "fix": "tóngguǎn yuèqǔ zhōng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone and word boundary on 乐曲: 曲 (melody) is qǔ (3rd tone), not qū (1st tone)."
  },
  {
    "id": "6ade6b28c1d746bd97cd1897fa404fb9",
    "lineIndex": 0,
    "before": "\"A对B进行…访问\" là cấu trúc mang ý nghĩa \"A và B tiến hành chuyến thăm tới\".",
    "fix": "\"A对B进行…访问\" là cấu trúc mang ý nghĩa \"A tiến hành chuyến thăm (tới) B\".",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong meaning: \"A对B进行…访问\" means A visits B, not \"A and B visit\"."
  },
  {
    "id": "6ade6b28c1d746bd97cd1897fa404fb9",
    "lineIndex": 3,
    "before": "kāishǐ yīng yuènán guójiā zhǔxí",
    "fix": "kāishǐ yìng yuènán guójiā zhǔxí",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on polyphone 应 in 应……的邀请 (\"at the invitation of\"): should be yìng (4th tone), not yīng."
  },
  {
    "id": "c29d9c440bd84f94991c831dc00a185b",
    "lineIndex": 2,
    "before": "由高中主办的的有效的强制性项目是解决这一严重问题的唯一办法。 /Yóu gāozhōng zhǔbàn de de yǒuxiào de",
    "fix": "由高中主办的有效的强制性项目是解决这一严重问题的唯一办法。 /Yóu gāozhōng zhǔbàn de yǒuxiào de",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Duplicated particle 的 (\"主办的的\", \"de de\") in both Chinese and pinyin."
  },
  {
    "id": "d0217c6e6567484a9f18ed3df8c56da0",
    "lineIndex": 2,
    "before": "/Duō mó sǒngréntīngwén de shì!",
    "fix": "/Duōme sǒngréntīngwén de shì!",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pronunciation of 多么/多麽: should be duōme (neutral tone), not duō mó."
  },
  {
    "id": "d520981489b0467f85ee09f2b77872df",
    "lineIndex": 3,
    "before": "学校今天举行了隆重的开学典礼。",
    "fix": "学校今天举行了隆重的开学仪式。",
    "severity": "minor",
    "category": "example_mismatch",
    "issue": "Example uses 典礼 instead of the target pattern keyword 仪式."
  },
  {
    "id": "03848f908b0f457e820ebf945c348c1a",
    "lineIndex": 2,
    "before": "kuāngjià nèi",
    "fix": "kuàngjià nèi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target word 框架: standard Mandarin is kuàngjià (4th tone), not kuāngjià."
  },
  {
    "id": "0d3c2a06b01b475691833670aa43af94",
    "lineIndex": 2,
    "before": "chàdé hěn yuǎn",
    "fix": "chà de hěn yuǎn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "0d3c2a06b01b475691833670aa43af94",
    "lineIndex": 3,
    "before": "chàdé hěn yuǎn",
    "fix": "chà de hěn yuǎn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "0dbe2c99718e45439a12f75e61e9d1cc",
    "lineIndex": 0,
    "before": "\"A在B陪衬下…\" là cấu trúc mang ý nghĩa \"Điểm xuyết bởi…\".",
    "fix": "\"A在B陪衬下…\" là cấu trúc mang ý nghĩa \"Dưới sự làm nền của B, A…\".",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Copy-pasted wrong meaning (\"Điểm xuyết bởi…\" from B点缀着A); A在B陪衬下 means \"against the backdrop/foil of B, A…\"."
  },
  {
    "id": "0dbe2c99718e45439a12f75e61e9d1cc",
    "lineIndex": 2,
    "before": "- 在表现手法上，则灵活地运用了陪衬和反衬。 /Zài biǎoxiànshǒufǎ shàng, zé línghuó dì yùnyòng le péichèn hé fǎnchèn./ Về thủ pháp biểu đạt, tác giả đã vận dụng linh hoạt cách làm nền và đối lập.",
    "fix": "- 在绿叶的陪衬下，红花显得更加鲜艳。 /Zài lǜyè de péichèn xià, hónghuā xiǎnde gèngjiā xiānyàn./ Dưới sự làm nền của lá xanh, hoa đỏ càng thêm rực rỡ.",
    "severity": "minor",
    "category": "example_mismatch",
    "issue": "Example only mentions the noun 陪衬 and does not illustrate the target pattern \"A在B陪衬下…\"."
  },
  {
    "id": "3c1f567e9c894c2cac57c3b98e36f0e6",
    "lineIndex": 2,
    "before": "xiǎoǎi rénwéi zhǔtí",
    "fix": "xiǎo'ǎirén wéi zhǔtí",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Merged word boundary: 小矮人 + 为 is grouped as \"xiǎoǎi rénwéi\" (reading as 人为)."
  },
  {
    "id": "4c057cd1dbb04f1db0bb301768186b39",
    "lineIndex": 0,
    "before": "\"A受B的制约 / 支配\" là cấu trúc mang ý nghĩa \" A tùy thuộc vào B\".",
    "fix": "\"A受B的制约 / 支配\" là cấu trúc mang ý nghĩa \"A chịu sự chi phối / hạn chế của B\".",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Copy-pasted meaning from A由B来决定; 受……的制约/支配 means \"constrained/governed by\", not just \"depends on\"."
  },
  {
    "id": "660739b6fadc407ab8773616c8c1884a",
    "lineIndex": 2,
    "before": "- 月23日上午，越南国家主席武文赏在主席府为韩国总统尹锡悦举行最高规格的欢迎仪式。 /Yuè 23 rì shàngwǔ,",
    "fix": "- 6月23日上午，越南国家主席武文赏在主席府为韩国总统尹锡悦举行最高规格的欢迎仪式。 /6 yuè 23 rì shàngwǔ,",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Missing month number \"6\" before 月23日上午 (refers to June 23, 2023 state visit)."
  },
  {
    "id": "660739b6fadc407ab8773616c8c1884a",
    "lineIndex": 2,
    "before": "Sáng ngày 23, Chủ tịch nước",
    "fix": "Sáng ngày 23/6, Chủ tịch nước",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Missing month \"/6\" in Vietnamese translation matching the truncated \"月23日\" in the Chinese sentence."
  },
  {
    "id": "296cb0f08cb742dba2090b2483a0b3c9",
    "lineIndex": 0,
    "before": "\"从…过渡到…\" là cấu trúc mang ý nghĩa \"Vượt lên…từ…\".",
    "fix": "\"从…过渡到…\" là cấu trúc mang ý nghĩa \"Chuyển đổi từ… sang…\".",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong Vietnamese definition repeated in `c[0]`."
  },
  {
    "id": "0e430d355123424da58de69c310734b5",
    "lineIndex": 2,
    "before": "dìyīng",
    "fix": "de yìng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Double pinyin error: adverbial particle `地` should be `de` (not `dì`), and `应` in `应…邀请` (\"in response to an invitation\") is 4th tone `yìng` (not `yīng`). Also missing space between words."
  },
  {
    "id": "0e430d355123424da58de69c310734b5",
    "lineIndex": 3,
    "before": "dìyīng",
    "fix": "de yìng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Double pinyin error: adverbial particle `地` should be `de` (not `dì`), and `应` in `应…邀请` (\"in response to an invitation\") is 4th tone `yìng` (not `yīng`). Also missing space between words."
  },
  {
    "id": "101924116a514aecba208f1551647aef",
    "lineIndex": 3,
    "before": "zǒu wánzhěng gè chángchéng",
    "fix": "zǒu wán zhěnggè chángchéng",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Wrong word segmentation in pinyin: `走完 整个 长城` (\"walk all of the Great Wall\") is segmented as `wánzhěng gè` (完整 + 个)."
  },
  {
    "id": "4014b9b78c0a47a3a36d59152b72bd8b",
    "lineIndex": 0,
    "before": "\"为…贡献作出一份力量\" là cấu trúc mang ý nghĩa \"Đóng góp nhỏ bé cho\".",
    "fix": "\"为…贡献一份力量\" là cấu trúc mang ý nghĩa \"Đóng góp một phần sức lực cho\".",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Ungrammatical Chinese formula repeated in `c[0]`."
  },
  {
    "id": "4014b9b78c0a47a3a36d59152b72bd8b",
    "lineIndex": 2,
    "before": "为振兴中华贡献做出一份力量。 /Yǒuyuǎnjiàn de rén, wèi zhènxīngzhōnghuá gòngxiàn zuòchū yīfèn lìliàng./",
    "fix": "为振兴中华贡献一份力量。 /Yǒuyuǎnjiàn de rén, wèi zhènxīng zhōnghuá gòngxiàn yīfèn lìliàng./",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Example contains the ungrammatical blend `贡献做出一份力量`."
  },
  {
    "id": "4014b9b78c0a47a3a36d59152b72bd8b",
    "lineIndex": 3,
    "before": "为祖国的繁荣富强贡献做出一份力量。 /Dǐlì pǐngé, wèi zǔguó de fánróngfùqiáng gòngxiàn zuòchū yīfèn lìliàng./",
    "fix": "为祖国的繁荣富强贡献一份力量。 /Dǐlì pǐngé, wèi zǔguó de fánróng fùqiáng gòngxiàn yīfèn lìliàng./",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Example contains the ungrammatical blend `贡献做出一份力量`."
  },
  {
    "id": "63b5b7680ba3429a87efb6ef0c1ce6e8",
    "lineIndex": 3,
    "before": "- 取得的成绩和赵广忠在主持四川省气象局工作期间所做出的贡献给予高度的评价和赞扬。",
    "fix": "- 对取得的成绩和赵广忠在主持四川省气象局工作期间所做出的贡献给予高度的评价和赞扬。",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Truncated Chinese sentence missing leading `对` before `取得的成绩…给予高度的评价`, and it uses `所做出的贡献` rather than the target structure `为…做出贡献`."
  },
  {
    "id": "665a35be56744db5be3cc3aaff469635",
    "lineIndex": 0,
    "before": "\"Giảm… so với cùng kỳ tháng trước\"",
    "fix": "\"Giảm… so với tháng trước\"",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Incorrect \"cùng kỳ tháng trước\" definition repeated in `c[0]`."
  },
  {
    "id": "66c68044f5ff4168bfc8e668ec4cbec0",
    "lineIndex": 2,
    "before": "- 我们从他的态度来推断，他对这次测验很满意。 /Wǒmen cóng tā de tàidù lái tuīduàn, tā duì zhècì cèyàn hěn mǎnyì./",
    "fix": "- 我们从他的态度来推断，他对这次测验感到很满意。 /Wǒmen cóng tā de tàidù lái tuīduàn, tā duì zhècì cèyàn gǎndào hěn mǎnyì./",
    "severity": "minor",
    "category": "example_mismatch",
    "issue": "Example omits the target word `感到` from `对……感到满意`."
  },
  {
    "id": "73e02f3412b14737bf7cca8acf081706",
    "lineIndex": 2,
    "before": "- 你一直都在我心里。",
    "fix": "- 你一直都在我心里留下了美好的回忆。",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Example does not include `留下…` from the target grammar structure `A在B的心里/心目中/头脑里留下…`."
  },
  {
    "id": "73e02f3412b14737bf7cca8acf081706",
    "lineIndex": 3,
    "before": "在我的心目中，你是我们所有中华儿女的母亲！",
    "fix": "在我的心目中，你留下了无比温暖的印象！",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Example does not include `留下…` from the target grammar structure `A在B的心里/心目中/头脑里留下…`."
  },
  {
    "id": "4f7c67049ad64a18bff4bf7dc947ebc2",
    "lineIndex": 3,
    "before": "野*粟，互相映衬, 美丽醒目。 /Yěmài dìlǐ, yòu jiāzázhe xīngxīngdiǎndiǎn hónghóngde yě * sù,",
    "fix": "野谷粟，互相映衬, 美丽醒目。 /Yěmài dìlǐ, yòu jiāzázhe xīngxīngdiǎndiǎn hónghóngde yě gǔsù,",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Stray asterisk `*` in `野*粟` and pinyin `yě * sù` (likely OCR/filter artifact corrupting the plant name)."
  },
  {
    "id": "53173e05615844aea24c2ab182848d3f",
    "lineIndex": 0,
    "before": "\"向…道谢",
    "fix": "\"向…道谢\" là cấu trúc mang ý nghĩa \"Bày tỏ lòng cảm ơn đối với…\".",
    "severity": "minor",
    "category": "formatting",
    "issue": "Line `c[0]` is prematurely split mid-sentence before the closing quote (rest sits in `c[1]`), and repeats the inaccurate `use` gloss."
  },
  {
    "id": "5745c219b9514ac4a1c1b4f593560eee",
    "lineIndex": 0,
    "before": "\"A chuyển lời thăm hỏi ân cần tới B\"",
    "fix": "\"A chuyển lời thăm hỏi ân cần của B (tới C)\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Same wrong role (`tới B` instead of `của B`) repeated in `c[0]`."
  },
  {
    "id": "262f741d744b4deab3b526a53454b06b",
    "lineIndex": 3,
    "before": "100 nghìn tỉ người",
    "fix": "10 nghìn tỉ người",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Number conversion error: `100000亿` = 10^5 × 10^8 = 10^13 = 10 nghìn tỉ (`10.000 tỉ`), not 100 nghìn tỉ (off by 10x)."
  },
  {
    "id": "2a6b096350714907b09ed03e51e3d9f5",
    "lineIndex": 2,
    "before": "jǐnmì dì liánxì zài yìqǐ",
    "fix": "jǐnmì de liánxì zài yìqǐ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pinyin `dì` instead of `de` for adverbial particle `地`."
  },
  {
    "id": "2a6b096350714907b09ed03e51e3d9f5",
    "lineIndex": 3,
    "before": "jǐnmì dì liánxì zài yìqǐ",
    "fix": "jǐnmì de liánxì zài yìqǐ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pinyin `dì` instead of `de` for adverbial particle `地`."
  },
  {
    "id": "2f71c538047c4c659428f02387da7a29",
    "lineIndex": 0,
    "before": "\"以…岗位上\" là cấu trúc mang ý nghĩa \"Với danh nghĩa\".",
    "fix": "\"在…岗位上\" là cấu trúc mang ý nghĩa \"Trên cương vị…\".",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Repeats both the wrong preposition `以` and wrong gloss `Với danh nghĩa`."
  },
  {
    "id": "2f71c538047c4c659428f02387da7a29",
    "lineIndex": 2,
    "before": "以总经理的岗位上，他为公司制定了长远发展规划。 /Yǐ zǒngjīnglǐ de gǎngwèi shàng,",
    "fix": "在总经理的岗位上，他为公司制定了长远发展规划。 /Zài zǒngjīnglǐ de gǎngwèi shàng,",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Ungrammatical `以总经理的岗位上`; should be `在总经理的岗位上`."
  },
  {
    "id": "2f71c538047c4c659428f02387da7a29",
    "lineIndex": 3,
    "before": "她以顾问的岗位上，为公司提供战略建议。 /Tā yǐ gùwèn de gǎngwèi shàng,",
    "fix": "她在顾问的岗位上，为公司提供战略建议。 /Tā zài gùwèn de gǎngwèi shàng,",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Ungrammatical `以顾问的岗位上`; should be `在顾问的岗位上`."
  },
  {
    "id": "30a942bcb9ce450f9f251db77285c1d4",
    "lineIndex": 0,
    "before": "\"…作用不能等闲之视\"",
    "fix": "\"…作用不能等闲视之\"",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Reversed idiom `等闲之视` repeated in `c[0]`."
  },
  {
    "id": "30a942bcb9ce450f9f251db77285c1d4",
    "lineIndex": 2,
    "before": "等闲之视。 /Jīnqián de zuòyòng bùnéng děngxián zhīshì./",
    "fix": "等闲视之。 /Jīnqián de zuòyòng bùnéng děngxián shìzhī./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Reversed idiom `等闲之视` and pinyin `zhīshì` instead of `等闲视之` (`shìzhī`)."
  },
  {
    "id": "30a942bcb9ce450f9f251db77285c1d4",
    "lineIndex": 3,
    "before": "等闲之视，在现代社会中建立人际关系至关重要。 /Shèjiāo jìqiǎo de zhòngyàoxìng bùnéng děngxián zhīshì,",
    "fix": "等闲视之，在现代社会中建立人际关系至关重要。 /Shèjiāo jìqiǎo de zhòngyàoxìng bùnéng děngxián shìzhī,",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Reversed idiom `等闲之视` and pinyin `zhīshì` instead of `等闲视之` (`shìzhī`)."
  },
  {
    "id": "57576706e86449d4babcdcca80aa3102",
    "lineIndex": 2,
    "before": "LG电子应该向客户提供受助。 /LG diànzi yīnggāi xiàng kèhù tígōng shòuzhù./",
    "fix": "LG电子应该向客户提供援助。 /LG diànzǐ yīnggāi xiàng kèhù tígōng yuánzhù./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese word `受助` (\"receive aid\") instead of `援助` (\"aid/assistance\")—`提供受助` is nonsensical and misses the target grammar word. Also `diànzi` should be `diànzǐ`."
  },
  {
    "id": "757cf5396f7849658a8c2aa2e7617607",
    "lineIndex": 1,
    "before": "shùnlì dì róngrù dāngdì shèhuì",
    "fix": "shùnlì de róngrù dāngdì shèhuì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pinyin `dì` instead of `de` for adverbial particle `地`."
  },
  {
    "id": "e42de7867d2347dab6ce138047cc7173",
    "lineIndex": 3,
    "before": "- 他对这件事的真实性表示怀疑",
    "fix": "- 他对这件事的真实性表示怀疑。 /Tā duì zhè jiàn shì de zhēnshíxìng biǎoshì huáiyí./ Anh ấy bày tỏ sự nghi ngờ đối với tính chân thực của chuyện này.",
    "severity": "major",
    "category": "missing_vi",
    "issue": "Example line is completely missing both `/pinyin/` and Vietnamese translation (and trailing period `。`)."
  },
  {
    "id": "a8b6b4dc5ffc4cab9fe474fbac0c0166",
    "lineIndex": 2,
    "before": "- 司将积极落实员工福利政策。 /Sījiāng jījí luòshí yuángōngfúlì zhèngcè./",
    "fix": "- 公司将积极落实员工福利政策。 /Gōngsī jiāng jījí luòshí yuángōng fúlì zhèngcè./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Missing first character `公` in `公司` (`司将` instead of `公司将`, `Sījiāng` instead of `Gōngsī jiāng`)."
  },
  {
    "id": "f01ab73a95b24b198b844095459dd0eb",
    "lineIndex": 0,
    "before": "\"Tăng… so với cùng kỳ tháng trước\"",
    "fix": "\"Tăng… so với tháng trước\"",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Incorrect \"cùng kỳ tháng trước\" definition repeated in `c[0]`."
  },
  {
    "id": "95c41376093844b3bcbf43ccd965cdb6",
    "lineIndex": 0,
    "before": "\"Thu hẹp khoảng cách\"",
    "fix": "\"Thu hẹp phạm vi\"",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong definition \"Thu hẹp khoảng cách\" repeated in `c[0]`."
  },
  {
    "id": "844856916b1e4d699340cdc7c1a2f2b0",
    "lineIndex": 0,
    "before": "\"A tăng lên đến…\"",
    "fix": "\"A tăng thêm…\"",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Same `增加了` (\"increased by\") vs `增加到` (\"increased to\") error repeated in `c[0]`."
  },
  {
    "id": "873f54ff2e3846f889fd3430b3c24875",
    "lineIndex": 2,
    "before": "bānlǐ de dìyìmíng",
    "fix": "bānlǐ de dì yī míng",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Tone sandhi error on ordinal number: `一` in `第一名` stays 1st tone `yī`, not `yì`."
  },
  {
    "id": "a951f520769749709f610e61cf01a049",
    "lineIndex": 15,
    "before": "wéi jiù shòuzāi de bǎixìng xiànle shēn",
    "fix": "wèi jiù shòuzāi de bǎixìng xiànle shēn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone for `为`: when meaning \"for / in order to\", `为` is 4th tone `wèi`, not 2nd tone `wéi`."
  },
  {
    "id": "aa717117001e40479606a2d5636bcecd",
    "lineIndex": 25,
    "before": "đển nay",
    "fix": "đến nay",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese: `đển nay` instead of `đến nay`."
  },
  {
    "id": "ac51b7e4387d412b889d1d3c2456a6ff",
    "lineIndex": 4,
    "before": "có thể chăm sóc tốt em trai rồi!",
    "fix": "phải chăm sóc tốt cho em trai đấy!",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "`要好好儿照顾弟弟啊` is an exhortation/duty (\"must take good care of\"), NOT ability (\"có thể... rồi\")."
  },
  {
    "id": "ac51b7e4387d412b889d1d3c2456a6ff",
    "lineIndex": 14,
    "before": "dǒngshì dì gàosù lǎoshī",
    "fix": "dǒngshì de gàosù lǎoshī",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pinyin `dì` instead of `de` for adverbial particle `地`."
  },
  {
    "id": "afaaf6624027450c8d8eabedc4c6ea61",
    "lineIndex": 14,
    "before": "Đừng nhụt chí, tiếp tục nỗ lực, cậu nhất định sẽ thành công.",
    "fix": "Đừng làm mọi người nhụt chí, tiếp tục nỗ lực, nhất định sẽ thành công.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Translation drops `大伙的` (\"everyone's\"), obscuring the exact inserted possessive modifier this example is demonstrating."
  },
  {
    "id": "b0c67b77f7334aa4bc4a7e4a37b55dea",
    "lineIndex": 7,
    "before": "Suīrán lí dé bǐjiào yuǎn",
    "fix": "Suīrán lí de bǐjiào yuǎn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pinyin `dé` instead of `de` for structural/complement particle `得`."
  },
  {
    "id": "b0c67b77f7334aa4bc4a7e4a37b55dea",
    "lineIndex": 11,
    "before": "Kàn zhuó yǎnqián záluàn de jǐngxiàng",
    "fix": "Kànzhe yǎnqián záluàn de jǐngxiàng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pinyin `zhuó` instead of `zhe` for aspect particle `着`."
  },
  {
    "id": "b1a3be51f07f4e6db3922ff450ca4cd3",
    "lineIndex": 7,
    "before": "Nhật Bran",
    "fix": "Nhật Bản",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese: `Nhật Bran` instead of `Nhật Bản`."
  },
  {
    "id": "b4811ac83fe143d1841d7cd255a2ff81",
    "lineIndex": 17,
    "before": "Dírén shàng liǎo dàng",
    "fix": "Dírén shàngle dàng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pinyin `liǎo` instead of `le` for aspect particle `了`."
  },
  {
    "id": "b4811ac83fe143d1841d7cd255a2ff81",
    "lineIndex": 21,
    "before": "shàngle yī huí dāng",
    "fix": "shàngle yī huí dàng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone `dāng` instead of `dàng` for `当` in `上当`."
  },
  {
    "id": "b5065ac3be7c4cffa2cb1da5752f76d4",
    "lineIndex": 22,
    "before": "Trợ tù động thái",
    "fix": "Trợ từ động thái",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese: `Trợ tù` instead of `Trợ từ`."
  },
  {
    "id": "b5065ac3be7c4cffa2cb1da5752f76d4",
    "lineIndex": 27,
    "before": "nhưng điều như vậy, ốt hơn hãy đến",
    "fix": "những điều như vậy, tốt hơn hãy đến",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Two typos in Vietnamese: `nhưng điều` → `những điều` and `ốt hơn` → `tốt hơn`."
  },
  {
    "id": "b5065ac3be7c4cffa2cb1da5752f76d4",
    "lineIndex": 31,
    "before": "张大爷去县里高了他们一状。 /Zhāng dàyé qù xiàn lǐ gāole tāmen yī zhuàng./",
    "fix": "张大爷去县里告了他们一状。 /Zhāng dàyé qù xiàn lǐ gàole tāmen yī zhuàng./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong Chinese character `高` (`gāole`) instead of target verb `告` (`gàole`, from `告状`)."
  },
  {
    "id": "b60959447a13480cbafe87ec04762153",
    "lineIndex": 29,
    "before": "Anh ất bị cảm cúm rồi, tối vẫn luôn sốt cao.",
    "fix": "Anh ấy bị cảm cúm rồi, tối lại sốt cao.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"Anh ất\" instead of \"Anh ấy\", and \"又\" means \"lại\", not \"vẫn luôn\"."
  },
  {
    "id": "b60959447a13480cbafe87ec04762153",
    "lineIndex": 32,
    "before": "- 去年他过一次高烧，差点儿烧坏了脑子。 /Qùnián tā tāguò yīcì gāoshāo, chàdiǎnr shāo huàile nǎozi./",
    "fix": "- 去年他发过一次高烧，差点儿烧坏了脑子。 /Qùnián tā fāguò yīcì gāoshāo, chàdiǎnr shāo huàile nǎozi./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Missing target verb 发 in Chinese (\"他过\" instead of \"他发过\") and garbled duplicated pinyin \"tā tāguò\" instead of \"tā fāguò\"."
  },
  {
    "id": "b60959447a13480cbafe87ec04762153",
    "lineIndex": 35,
    "before": "Tối qua anh ấy sốt cao một lần.",
    "fix": "Tối qua anh ấy sốt cao cả đêm.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"一夜\" means \"cả đêm\" (all night), not \"một lần\" (once)."
  },
  {
    "id": "b60959447a13480cbafe87ec04762153",
    "lineIndex": 38,
    "before": "Tối qua anh ấy sốt cao một lần, hôm nay đã đỡ hơn nhiều rồi.",
    "fix": "Tối qua anh ấy sốt cao cả đêm, sáng nay đã đỡ hơn nhiều rồi.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"一夜\" means \"cả đêm\" (not \"một lần\"), and \"今早\" means \"sáng nay\" (not \"hôm nay\")."
  },
  {
    "id": "b83bafb80b26434f81e1a517a7617200",
    "lineIndex": 4,
    "before": "mệt mài",
    "fix": "miệt mài",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"mệt mài\" instead of \"miệt mài\"."
  },
  {
    "id": "b83bafb80b26434f81e1a517a7617200",
    "lineIndex": 5,
    "before": "(3) Làm trạng ngữ:",
    "fix": "(2) Làm trạng ngữ:",
    "severity": "minor",
    "category": "formatting",
    "issue": "Section numbering jumps from (1) to (3)."
  },
  {
    "id": "b83bafb80b26434f81e1a517a7617200",
    "lineIndex": 7,
    "before": "bù zě me",
    "fix": "bù zěnme",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Missing \"n\" in pinyin for 怎么 (\"zě me\" instead of \"zěnme\")."
  },
  {
    "id": "b9e48f6ba0a34b7e982371d7a872beff",
    "lineIndex": 10,
    "before": "Thanh niên nên từ bỏ tất cả và chiến đấu hết mình",
    "fix": "Thanh niên nên mạnh dạn phấn đấu hết mình.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "In 放手 (2), 放手拼搏 means \"mạnh dạn phấn đấu\", not \"từ bỏ tất cả\" (misleading literal translation)."
  },
  {
    "id": "b9e48f6ba0a34b7e982371d7a872beff",
    "lineIndex": 14,
    "before": "很定能行。 /Bié yóuyùle, fàng kāi shǒu dàdǎn qù gàn, hěn dìng néng xíng./",
    "fix": "肯定能行。 /Bié yóuyùle, fàng kāi shǒu dàdǎn qù gàn, kěndìng néng xíng./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese character \"很定\" instead of \"肯定\", with matching wrong pinyin \"hěn dìng\"."
  },
  {
    "id": "bd9eed8396734523a14e3f4f3669f159",
    "lineIndex": 4,
    "before": "zhè zhòng zhíwù",
    "fix": "zhè zhǒng zhíwù",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 种 meaning \"kind/type\" is 3rd tone zhǒng, not 4th tone zhòng (\"to plant\")."
  },
  {
    "id": "bd9eed8396734523a14e3f4f3669f159",
    "lineIndex": 8,
    "before": "Anh ấy rất đi học rất chăm chỉ.",
    "fix": "Anh ấy đi học rất chăm chỉ.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Duplicated word \"rất\" in Vietnamese translation."
  },
  {
    "id": "bd9eed8396734523a14e3f4f3669f159",
    "lineIndex": 12,
    "before": "/Xuéxí shìfǒu yòngle xīn, zhǐyǒu zìjǐ zhīdào./ Có để tâm học hành",
    "fix": "/Xuéxí shìfǒu yòngle xīn, zhǐyǒu zìjǐ zhīdào./ Có để tâm học hành hay không, chỉ có bản thân mình mới biết.",
    "severity": "major",
    "category": "missing_vi",
    "issue": "Vietnamese translation is truncated and drops the entire second clause."
  },
  {
    "id": "be1029e88a6a4884a1d0c587087d0764",
    "lineIndex": 4,
    "before": "biànzhí.",
    "fix": "biànzhì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target word 变质: 质 is 4th tone zhì, not 2nd tone zhí."
  },
  {
    "id": "be1029e88a6a4884a1d0c587087d0764",
    "lineIndex": 7,
    "before": "biànzhí de shuǐguǒ",
    "fix": "biànzhì de shuǐguǒ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target word 变质: 质 is 4th tone zhì, not 2nd tone zhí."
  },
  {
    "id": "be1029e88a6a4884a1d0c587087d0764",
    "lineIndex": 10,
    "before": "biànzhí./ Khi vượt quá thời hạn bảo hành, những hàng hóa này sẽ bị biến chất.",
    "fix": "biànzhì./ Khi vượt quá hạn sử dụng, những hàng hóa này sẽ bị biến chất.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Two defects: wrong tone biànzhí for biànzhì, and 保质期 means \"hạn sử dụng\" (shelf life), not \"thời hạn bảo hành\" (warranty period)."
  },
  {
    "id": "be7430cc2e964d83a3dc1f126db174ea",
    "lineIndex": 7,
    "before": "dào qí shíjiān",
    "fix": "dàoqī shíjiān",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Standard Mandarin tone for 期 in 到期 is 1st tone qī, not 2nd tone qí (also inconsistent with sǐqī and huán kuǎn qī in the same entry)."
  },
  {
    "id": "be7430cc2e964d83a3dc1f126db174ea",
    "lineIndex": 14,
    "before": "jièkuǎn qíxiàn",
    "fix": "jièkuǎn qīxiàn",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Standard Mandarin tone for 期限 is qīxiàn (1st tone qī), not qíxiàn (inconsistent with huán kuǎn qī in the same sentence)."
  },
  {
    "id": "c08acd5ccc2048f599d3a99fe7eb73e7",
    "lineIndex": 7,
    "before": "Cô ấy đang làm việc chăm chỉ học trong lớp.",
    "fix": "Cô ấy đang học hành chăm chỉ trong lớp.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Awkward garbled wording \"làm việc chăm chỉ học\"."
  },
  {
    "id": "c4ce27c287794a38afc3203846593dc4",
    "lineIndex": 17,
    "before": "nǎshàng dé le tái?",
    "fix": "nǎ shàng deliǎo tái?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "In potential complement 上得了台, 得了 is pronounced deliǎo (not dé le)."
  },
  {
    "id": "c81af2722dbc40ae8503bec806132e14",
    "lineIndex": 18,
    "before": "Cô ấy và con gái đã cùng đến thăm nhà chúng tôi một lần.",
    "fix": "Cô ấy muốn cùng con gái đến nhà chúng tôi chơi một lần.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"想\" means \"muốn\" (wants to), not \"đã\" (past completed action)."
  },
  {
    "id": "c81af2722dbc40ae8503bec806132e14",
    "lineIndex": 19,
    "before": "Tớ từng đến thăm nhà thầy Vương 2 lần rồi.",
    "fix": "Tớ từng đến thăm nhà thầy Lâm 2 lần rồi.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"林老师\" is \"thầy Lâm\", not \"thầy Vương\"."
  },
  {
    "id": "c97b19487410429db0da524c534ebd13",
    "lineIndex": 26,
    "before": "fǎ bùliǎo cáile",
    "fix": "fā bùliǎo cáile",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 发: 发财 is 1st tone fā, not 3rd tone fǎ."
  },
  {
    "id": "c97b19487410429db0da524c534ebd13",
    "lineIndex": 36,
    "before": "fā liǎo bù shǎo cái",
    "fix": "fāle bùshǎo cái",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 is neutral tone le, not liǎo."
  },
  {
    "id": "c97b19487410429db0da524c534ebd13",
    "lineIndex": 37,
    "before": "nhưng nó không thể làm giàu cho đất nước.",
    "fix": "nhưng không thể kiếm tiền nhờ quốc nạn (trục lợi từ thảm họa đất nước).",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Opposite meaning: 发国难财 means profiteering from national disaster, not \"làm giàu cho đất nước\" (enriching the country)."
  },
  {
    "id": "10a8bcd6037743b29c16cecef22dd9d6",
    "lineIndex": 8,
    "before": "dǎjí",
    "fix": "dǎjī",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone in 打击: 击 is 1st tone jī, not 2nd tone jí."
  },
  {
    "id": "10a8bcd6037743b29c16cecef22dd9d6",
    "lineIndex": 22,
    "before": "他这次翻了死罪，后悔已经来不及了。 /Tā zhè cì fānle sǐzuì,",
    "fix": "他这次犯了死罪，后悔已经来不及了。 /Tā zhè cì fànle sǐzuì,",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong Chinese character \"翻了\" (overturned) instead of target verb \"犯了\" (committed), with wrong pinyin fānle."
  },
  {
    "id": "10a8bcd6037743b29c16cecef22dd9d6",
    "lineIndex": 23,
    "before": "他翻了贩卖毒品罪，被逮捕了。 /Tā fānle fànmài dúpǐn zuì,",
    "fix": "他犯了贩卖毒品罪，被逮捕了。 /Tā fànle fànmài dúpǐn zuì,",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong Chinese character \"翻了\" instead of target verb \"犯了\", with wrong pinyin fānle."
  },
  {
    "id": "15d09a1c1368447aba4284c22394b3fd",
    "lineIndex": 4,
    "before": "bāchéng yǐshàng dū rènwéi",
    "fix": "bāchéng yǐshàng dōu rènwéi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 都 meaning \"all\" is dōu, not dū."
  },
  {
    "id": "15d09a1c1368447aba4284c22394b3fd",
    "lineIndex": 13,
    "before": "tiểu Trang",
    "fix": "Tiểu Trương",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"小张\" is \"Tiểu Trương\", not \"tiểu Trang\"."
  },
  {
    "id": "15d09a1c1368447aba4284c22394b3fd",
    "lineIndex": 17,
    "before": "Hai người học ly hôn từ lâu rồi.",
    "fix": "Hai người họ ly hôn từ lâu rồi.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"học\" instead of \"họ\"."
  },
  {
    "id": "15d09a1c1368447aba4284c22394b3fd",
    "lineIndex": 27,
    "before": "hai lân.",
    "fix": "hai lần.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"lân\" instead of \"lần\"."
  },
  {
    "id": "15f18fb165dc4195aac44be18ddac1ac",
    "lineIndex": 7,
    "before": "那是可不能的。 /Nǐ bié chuīniúle, wǒmen dōu zhīdào nà shì kě bùnéng de./",
    "fix": "那是不可能的。 /Nǐ bié chuīniúle, wǒmen dōu zhīdào nà shì bù kěnéng de./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Character order typo \"可不能\" instead of \"不可能\", with matching wrong pinyin."
  },
  {
    "id": "15f18fb165dc4195aac44be18ddac1ac",
    "lineIndex": 13,
    "before": "láizì yú zì lè",
    "fix": "lái zìyú zìlè",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Wrong word segmentation turns 来 + 自娱自乐 into 来自 + 娱自乐."
  },
  {
    "id": "15f18fb165dc4195aac44be18ddac1ac",
    "lineIndex": 23,
    "before": "把自已该做的事情做好吧。 /Tā chuī shénme niú a, xiān hǎohǎor bǎ zìyǐ",
    "fix": "把自己该做的事情做好吧。 /Tā chuī shénme niú a, xiān hǎohǎor bǎ zìjǐ",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese character \"自已\" (yǐ) instead of \"自己\" (jǐ), with matching wrong pinyin zìyǐ."
  },
  {
    "id": "15f18fb165dc4195aac44be18ddac1ac",
    "lineIndex": 26,
    "before": "zìjǐ dì dìwèi",
    "fix": "zìjǐ de dìwèi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 is neutral tone de, not dì."
  },
  {
    "id": "1f0d94f8b4dc4beebb0ec7d067c96bec",
    "lineIndex": 14,
    "before": "lĩnh vực đó",
    "fix": "khu vực đó",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"地区\" means \"khu vực\" (region/area), not \"lĩnh vực\" (field/domain)."
  },
  {
    "id": "1f0d94f8b4dc4beebb0ec7d067c96bec",
    "lineIndex": 15,
    "before": "đã thông qua hiệp định thương mại mười năm trước.",
    "fix": "đã từng giao thương qua lại từ mười năm trước.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Target separable verb 通过商 (通商 + 过, \"have traded\") was misparsed as 通过 (\"passed a trade agreement\")."
  },
  {
    "id": "cb18730aa0f54abd85e62efb7d013782",
    "lineIndex": 10,
    "before": "这样资料使用起来方便多了。 /Jīngguò fèn lèi, zhèyàng zīliào",
    "fix": "这些资料使用起来方便多了。 /Jīngguò fēnlèi, zhèxiē zīliào",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone fèn lèi instead of fēnlèi (分 = 1st tone), and typo \"这样资料\" instead of \"这些资料\"."
  },
  {
    "id": "cb18730aa0f54abd85e62efb7d013782",
    "lineIndex": 37,
    "before": "然后再根据旧估算价格。 /Zhèxiē jiùshū xūyào xiān fēnchéng sān lèi, ránhòu zài gēnjù jiù gūsuàn jiàgé./",
    "fix": "然后再根据新旧估算价格。 /Zhèxiē jiùshū xūyào xiān fēnchéng sān lèi, ránhòu zài gēnjù xīnjiù gūsuàn jiàgé./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Missing character 新 in \"根据旧估算\" (should be \"根据新旧估算\")."
  },
  {
    "id": "cb18730aa0f54abd85e62efb7d013782",
    "lineIndex": 43,
    "before": "把这下文件分成大类，然后再做系统分析。 /Wǒmen xūyào xiān bǎ zhè xià wénjiàn",
    "fix": "把这些文件分成大类，然后再做系统分析。 /Wǒmen xūyào xiān bǎ zhèxiē wénjiàn",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Typo \"这下文件\" instead of \"这些文件\", with wrong pinyin \"zhè xià\"."
  },
  {
    "id": "cb18730aa0f54abd85e62efb7d013782",
    "lineIndex": 46,
    "before": "- 新书分成极小类以后，读者可以根据分类快递查索道图书。 /Xīnshū fēnchéng jí xiǎo lèi yǐhòu, dúzhě kěyǐ gēnjù fēnlèi kuàidì chá suǒdào túshū./",
    "fix": "- 新书分成几小类以后，读者可以根据分类快速查找到图书。 /Xīnshū fēnchéng jǐ xiǎo lèi yǐhòu, dúzhě kěyǐ gēnjù fēnlèi kuàisù cházhǎo dào túshū./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Three severe character typos in one sentence: 极小类→几小类, 快递→快速, 查索道→查找到 (or 检索到), with matching wrong pinyin."
  },
  {
    "id": "cbeeda9d06cd42ca9809f1aa1530b7b9",
    "lineIndex": 10,
    "before": "bù gān fànfǎ",
    "fix": "bù gàn fànfǎ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 干 meaning \"to do\" is 4th tone gàn, not 1st tone gān (\"dry\")."
  },
  {
    "id": "cbeeda9d06cd42ca9809f1aa1530b7b9",
    "lineIndex": 21,
    "before": "Chúng ta đều không anh ấy đã phạm luật gì?",
    "fix": "Chúng ta đều không biết anh ấy đã phạm luật gì.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Missing verb \"biết\" in Vietnamese translation (also declarative sentence shouldn't end with \"?\")."
  },
  {
    "id": "ce21a009bfe94ecd91110deecce17397",
    "lineIndex": 10,
    "before": "(1) Trợ từ động thái: 过",
    "fix": "(1) Trợ từ động thái: 了",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Section lists aspect particle 过, but its examples only use 了 (谱了曲) and bare 谱曲, never 过."
  },
  {
    "id": "ce21a009bfe94ecd91110deecce17397",
    "lineIndex": 19,
    "before": "Tôi muốn nhơd anh ấy viết nhạc cho lời ca này./",
    "fix": "Tôi muốn nhờ anh ấy viết nhạc cho lời ca này.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"nhơd\" instead of \"nhờ\", plus stray trailing \"/\"."
  },
  {
    "id": "ce788f977adb4aaf9314f00eee79b08b",
    "lineIndex": 13,
    "before": "yánlì dǎjí xīdú",
    "fix": "yánlì dǎjī xīdú",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone in 打击: 击 is 1st tone jī, not 2nd tone jí."
  },
  {
    "id": "ce788f977adb4aaf9314f00eee79b08b",
    "lineIndex": 21,
    "before": "ài dé fēngkuáng",
    "fix": "ài de fēngkuáng",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 is neutral tone de, not 2nd tone dé."
  },
  {
    "id": "d012fa68541140eaa95881e98c8c3b7b",
    "lineIndex": 4,
    "before": "Đại học điện ảnh",
    "fix": "Đại học Phát thanh Truyền hình (đại học từ xa)",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"电视大学\" means \"TV/distance university\", not \"Đại học điện ảnh\" (film academy)."
  },
  {
    "id": "d012fa68541140eaa95881e98c8c3b7b",
    "lineIndex": 13,
    "before": "/Jīnnián wǒ xiǎng shēnqǐng rùxué, tígāo xià zìjǐ de yīngyǔ shuǐpíng./ Jīnnián wǒ xiǎng shēnqǐng rùxué, tígāo xià zìjǐ de yīngyǔ shuǐpíng.",
    "fix": "/Jīnnián wǒ xiǎng shēnqǐng rùxué, tígāo xià zìjǐ de yīngyǔ shuǐpíng./ Năm nay tôi muốn đăng ký nhập học để nâng cao trình độ tiếng Anh của mình.",
    "severity": "critical",
    "category": "missing_vi",
    "issue": "Pinyin is duplicated in place of the Vietnamese translation."
  },
  {
    "id": "d1379280e68e46d09cd39fe292e6f85e",
    "lineIndex": 4,
    "before": "- 这种瓜果对肥料要求很高，今年要施肥4~5次。",
    "fix": "- 施肥是提高庄稼产量的重要措施。 (example where 施肥 acts as subject)",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Placed under \"(1) Làm chủ ngữ:\", but 施肥 is a predicate verb phrase (要施肥4~5次), not the subject."
  },
  {
    "id": "d1379280e68e46d09cd39fe292e6f85e",
    "lineIndex": 33,
    "before": "měi mǔ de yào",
    "fix": "měi mǔ dì yào",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 地 meaning \"land/field\" is 4th tone dì, not neutral de."
  },
  {
    "id": "d185a4ca1a3841c8a587b4f157564f5e",
    "lineIndex": 10,
    "before": "chịu đừng gian khổ",
    "fix": "chịu đựng gian khổ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"chịu đừng\" instead of \"chịu đựng\"."
  },
  {
    "id": "d185a4ca1a3841c8a587b4f157564f5e",
    "lineIndex": 26,
    "before": "nên với thành ra như vậy",
    "fix": "nên mới thành ra như vậy",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"với\" instead of \"mới\"."
  },
  {
    "id": "d185a4ca1a3841c8a587b4f157564f5e",
    "lineIndex": 33,
    "before": "- 她是吃了一番苦才成功的。/Tā shì chīle yī fān kǔ cái chénggōng de./",
    "fix": "- 她是吃了一番苦才成功的。 /Tā shì chīle yī fān kǔ cái chénggōng de./ Cô ấy đã phải chịu một phen gian khổ mới thành công được.",
    "severity": "critical",
    "category": "missing_vi",
    "issue": "Completely missing Vietnamese translation after /pinyin/."
  },
  {
    "id": "d185a4ca1a3841c8a587b4f157564f5e",
    "lineIndex": 39,
    "before": "chī jǐnle kǔ",
    "fix": "chī jìnle kǔ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 尽 meaning \"exhaust/all\" is 4th tone jìn, not 3rd tone jǐn (\"as much as possible\")."
  },
  {
    "id": "d25b2a58e40d4bb8a58984eab51bbcb9",
    "lineIndex": 10,
    "before": "- 主治人刚报完幕，接着又是一阵鼓掌。 /Zhǔzhì rén gāng bào wán mù, jiēzhe yòu shì yīzhèn gǔzhǎng./ Người chủ trì vừa tuyên bố hạ màn,",
    "fix": "- 主持人刚报完幕，接着又是一阵鼓掌。 /Zhǔchí rén gāng bào wán mù, jiēzhe yòu shì yīzhèn gǔzhǎng./ Người dẫn chương trình vừa giới thiệu tiết mục xong,",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Typo \"主治人\" (attending physician) instead of \"主持人\" (MC/host), with wrong pinyin Zhǔzhì rén; also \"报幕\" means introducing the next act, not \"tuyên bố hạ màn\" (announcing the curtain fall)."
  },
  {
    "id": "d25b2a58e40d4bb8a58984eab51bbcb9",
    "lineIndex": 18,
    "before": "bắt đầu tuyên bố hạ màn.",
    "fix": "bắt đầu giới thiệu tiết mục.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"报幕\" means announcing/introducing the next program act, not \"tuyên bố hạ màn\" (closing the curtain)."
  },
  {
    "id": "d25b2a58e40d4bb8a58984eab51bbcb9",
    "lineIndex": 24,
    "before": "在鼓一回掌吧",
    "fix": "再鼓一回掌吧",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Character typo \"在\" instead of \"再\" (again)."
  },
  {
    "id": "d63aff0932cb42289d5502e90acf5bf0",
    "lineIndex": 7,
    "before": "(1) Trợ từ động thái: 过",
    "fix": "(1) Bổ ngữ xu hướng: 过……来",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "In the example \"他笑着伸过手来\", 过 is part of the directional complement 过……来, not the experiential aspect particle 过."
  },
  {
    "id": "dd0585daf7144496be4c94bcab1c2af9",
    "lineIndex": 5,
    "before": "动身退回上海。 /Zhè wèi zhuānjiā dì èr tiān xiàwǔ jiù yào dòngshēn tuìhuí shànghǎi./",
    "fix": "动身返回上海。 /Zhè wèi zhuānjiā dì èr tiān xiàwǔ jiù yào dòngshēn fǎnhuí shànghǎi./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese word \"退回\" (return/refund/retreat) instead of \"返回\" (return to a place), with matching wrong pinyin."
  },
  {
    "id": "dd0585daf7144496be4c94bcab1c2af9",
    "lineIndex": 11,
    "before": "(1) Trợ từ động thái: 过",
    "fix": "(1) Trợ từ động thái: 了",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Section header states 过, but the example sentence uses 了 (动了身), not 过."
  },
  {
    "id": "dd0585daf7144496be4c94bcab1c2af9",
    "lineIndex": 13,
    "before": "yě dū jǐn gēnzhe",
    "fix": "yě dōu jǐn gēnzhe",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 都 meaning \"all/also\" is dōu, not dū."
  },
  {
    "id": "dd0585daf7144496be4c94bcab1c2af9",
    "lineIndex": 19,
    "before": "xià dé tài dàle, kàn lái wǒmen jīntiān dòng bùliǎo shēnle./ Mưa to quá, xem ra sáng nay chúng ta không xuất phát được rồi.",
    "fix": "xià de tài dàle, kàn lái wǒmen jīntiān dòng bùliǎo shēnle./ Mưa to quá, xem ra hôm nay chúng ta không xuất phát được rồi.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"今天\" means \"hôm nay\" (today), not \"sáng nay\" (this morning); also complement particle 得 is neutral de, not dé."
  },
  {
    "id": "dd919674db6341b7aca46d561d944d83",
    "lineIndex": 2,
    "before": "(1) Làm ngữ:",
    "fix": "(1) Làm trạng ngữ:",
    "severity": "minor",
    "category": "formatting",
    "issue": "Truncated label \"Làm ngữ:\" (missing \"trạng\" / \"vị\"; example \"插嘴说道\" uses 插嘴 as adverbial/serial verb)."
  },
  {
    "id": "e21bbe9a5c72422482c7d821949b06c5",
    "lineIndex": 7,
    "before": "dàodá mùdì de.",
    "fix": "dàodá mùdìdì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "In 目的地, final 地 is 4th tone dì (\"place\"), not neutral de."
  },
  {
    "id": "e21bbe9a5c72422482c7d821949b06c5",
    "lineIndex": 10,
    "before": "Zài háng jūn lùshàng",
    "fix": "Zài xíngjūn lùshàng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone on target verb 行军: 行 is xíng (\"march\"), not háng."
  },
  {
    "id": "e21bbe9a5c72422482c7d821949b06c5",
    "lineIndex": 18,
    "before": "/Měi xíng yīcì jūn, tā jiù duō chī yīcì kǔ./",
    "fix": "/Tā dāngnián dāngbīng shí, céngjīng xíngguò liǎng cì jūn./",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Pinyin was copy-pasted from the previous example sentence instead of matching \"他当年当兵时，曾经行过两次军。\"."
  },
  {
    "id": "e28767aa9ef54f08b4805c17fad10bd3",
    "lineIndex": 7,
    "before": "一场又预谋的凶杀案。 /Bàn'àn mínjǐng jiāng zhè qǐ ànjiàn dìngxìng wéi yī chǎng yòu yùmóu",
    "fix": "一场有预谋的凶杀案。 /Bàn'àn mínjǐng jiāng zhè qǐ ànjiàn dìngxìng wéi yī chǎng yǒu yùmóu",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Character typo \"又预谋\" instead of \"有预谋\" (premeditated), with wrong pinyin yòu."
  },
  {
    "id": "e28767aa9ef54f08b4805c17fad10bd3",
    "lineIndex": 17,
    "before": "dìng dì xìng",
    "fix": "dìng de xìng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 is neutral tone de, not dì."
  },
  {
    "id": "e2fe02b5d74a403a913dddbd61c08c9b",
    "lineIndex": 4,
    "before": "一定会安排的付款。 /Tā shì hěn jiǎng xìnyù de, yīdìng huì ānpái de fùkuǎn./",
    "fix": "一定会安排付款。 /Tā shì hěn jiǎng xìnyù de, yīdìng huì ānpái fùkuǎn./",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Stray erroneous 的 inside \"安排的付款\" (should be \"安排付款\")."
  },
  {
    "id": "e2fe02b5d74a403a913dddbd61c08c9b",
    "lineIndex": 22,
    "before": "môht cách",
    "fix": "một cách",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"môht\" instead of \"một\"."
  },
  {
    "id": "e2fe02b5d74a403a913dddbd61c08c9b",
    "lineIndex": 27,
    "before": "首府/ 救济",
    "fix": "首付 / 救济",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese word \"首府\" (capital city) instead of \"首付\" (down payment)."
  },
  {
    "id": "e2fe02b5d74a403a913dddbd61c08c9b",
    "lineIndex": 30,
    "before": "了+很多 / 不少……",
    "fix": "的 + 是 + 什么",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Formula after colon (\"了+很多 / 不少……\") was copy-pasted from a wrong rule and contradicts both the Vietnamese label and the example \"付的是什么款？\"."
  },
  {
    "id": "e35986d4d2664befb86525b7ee456e57",
    "lineIndex": 10,
    "before": "纳税纳税的公民表示感谢。 /Zhèngfǔ xiàng guǎngdà nàshuì nàshuì de gōngmín",
    "fix": "纳税的公民表示感谢。 /Zhèngfǔ xiàng guǎngdà nàshuì de gōngmín",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Duplicated target word \"纳税纳税\" (and duplicated pinyin)."
  },
  {
    "id": "e35986d4d2664befb86525b7ee456e57",
    "lineIndex": 18,
    "before": "xiāngzhèn qì yè",
    "fix": "xiāngzhèn qǐyè",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone in 企业: 企 is 3rd tone qǐ, not 4th tone qì."
  },
  {
    "id": "e38a27b6fee440898e1b241601a9b385",
    "lineIndex": 4,
    "before": "Qǐngjià dé xiān xiě jiàtiáo.",
    "fix": "Qǐngjià děi xiān xiě jiàtiáo.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 得 meaning \"must/have to\" is 3rd tone děi, not 2nd tone dé."
  },
  {
    "id": "e38a27b6fee440898e1b241601a9b385",
    "lineIndex": 19,
    "before": "Anh ấy đã được nghỉ phép. /",
    "fix": "(remove stray orphan line)",
    "severity": "major",
    "category": "formatting",
    "issue": "Stray orphan Vietnamese fragment with trailing slash left after the preceding example line."
  },
  {
    "id": "e38a27b6fee440898e1b241601a9b385",
    "lineIndex": 23,
    "before": "Tā qǐng wánjiǎ",
    "fix": "Tā qǐng wán jià",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target word 假 (\"leave\"): 4th tone jià, not 3rd tone jiǎ."
  },
  {
    "id": "e38a27b6fee440898e1b241601a9b385",
    "lineIndex": 26,
    "before": "Không nay cô ấy nghỉ ốm rồi",
    "fix": "Hôm nay cô ấy nghỉ ốm rồi",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"Không nay\" instead of \"Hôm nay\"."
  },
  {
    "id": "e38a27b6fee440898e1b241601a9b385",
    "lineIndex": 32,
    "before": "qǐng yītiān jiǎ.",
    "fix": "qǐng yītiān jià.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target word 假 (\"leave\"): 4th tone jià, not 3rd tone jiǎ."
  },
  {
    "id": "e38a27b6fee440898e1b241601a9b385",
    "lineIndex": 33,
    "before": "qǐngle sì tiān jiǎ qùle yúnnán./ Anh ấy xin nghỉ 4 ngày để đến Vân Nam.",
    "fix": "qǐngle sì tiān jià qùle yúnnán./ Cô ấy xin nghỉ 4 ngày để đến Vân Nam.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone jiǎ for 假 (jià) and pronoun mismatch (\"她\" = Cô ấy, not Anh ấy)."
  },
  {
    "id": "e38a27b6fee440898e1b241601a9b385",
    "lineIndex": 36,
    "before": "qǐngle sì cì jiǎle./ Tháng này cô ấy đã xin nghỉ 4 ngày rồi.",
    "fix": "qǐngle sì cì jiàle./ Tháng này cô ấy đã xin nghỉ 4 lần rồi.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"四次假\" means \"4 lần\" (4 times), not \"4 ngày\" (4 days); also wrong tone jiǎle instead of jiàle."
  },
  {
    "id": "e42ed54e70194c2c8148d377a6b7a2a9",
    "lineIndex": 4,
    "before": "bù yìng gāi zuò de shìqíng./ Có những người không giữ được bình tĩnh nên đã làm ra những chuyện không lên làm.",
    "fix": "bù yīnggāi zuò de shìqíng./ Có những người không giữ được bình tĩnh nên đã làm ra những chuyện không nên làm.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone yìng gāi instead of yīnggāi (应 = 1st tone), plus Vietnamese typo \"không lên làm\" → \"không nên làm\"."
  },
  {
    "id": "e42ed54e70194c2c8148d377a6b7a2a9",
    "lineIndex": 8,
    "before": "Khi làm việc một mình,",
    "fix": "Khi một người làm việc,",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"一个人做事\" means \"a person doing things\", not specifically \"doing things alone\" (một mình)."
  },
  {
    "id": "e7edca7e3eee4ff0bc6c7ba555ac3c86",
    "lineIndex": 27,
    "before": "chūle yīgè yuè de chài.",
    "fix": "chūle yīgè yuè de chāi.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target word 差 (出差): 1st tone chāi, not 4th tone chài."
  },
  {
    "id": "e9c225f97abf4ed2b1e92f52204af2a4",
    "lineIndex": 4,
    "before": "Hầu hết các cuộc tạo phản đều bị dập tắt.",
    "fix": "Hầu hết các cuộc tạo phản đều là bị bức ép mà nổ ra.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Contradictory translation: \"被逼出来\" means \"forced/driven into rebellion\", not \"bị dập tắt\" (crushed/suppressed)."
  },
  {
    "id": "e9c225f97abf4ed2b1e92f52204af2a4",
    "lineIndex": 14,
    "before": "zàoguò fǎn dí shìbīng",
    "fix": "zàoguò fǎn de shìbīng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 is neutral tone de, not dí."
  },
  {
    "id": "e9c225f97abf4ed2b1e92f52204af2a4",
    "lineIndex": 18,
    "before": "/Nǐ zhèyàng zuò bùshì zài zào wǒ de fǎn ma?/ Nǐ zhèyàng zuò bùshì zài zào wǒ de fǎn ma?/",
    "fix": "/Nǐ zhèyàng zuò bùshì zài zào wǒ de fǎn ma?/",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Pinyin sentence is duplicated twice with an extra slash."
  },
  {
    "id": "eac03ede8e5b40718a146fb6c6fc6b51",
    "lineIndex": 0,
    "before": "1. Mang nghĩa: liều mạng",
    "fix": "1. Mang nghĩa: gay go, nghiêm trọng, đáng sợ / muốn lấy mạng, bức tử",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Wrong definition: \"liều mạng\" is 拼命, not 要命. All examples use 要命 to mean frustrating/critical/deadly."
  },
  {
    "id": "eac03ede8e5b40718a146fb6c6fc6b51",
    "lineIndex": 4,
    "before": "Người này thật là liều mạng, đến bây giờ còn chưa tới!",
    "fix": "Người này thật là tệ quá / hết nói nổi, đến bây giờ còn chưa tới!",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Follows the wrong definition \"liều mạng\" instead of expressing frustration (\"要命\")."
  },
  {
    "id": "eac03ede8e5b40718a146fb6c6fc6b51",
    "lineIndex": 14,
    "before": "投資方",
    "fix": "投资方",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Traditional Chinese characters \"投資方\" mixed into a Simplified Chinese sentence."
  },
  {
    "id": "f1ab968b99e34a78bc54bba97f615fc7",
    "lineIndex": 8,
    "before": "rất nhiều ngườiliên tục",
    "fix": "rất nhiều người liên tục",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Missing space between \"người\" and \"liên\"."
  },
  {
    "id": "f2556c9e0e5b4649996de5dd9e18073d",
    "lineIndex": 10,
    "before": "21万元 美元的赔款。 /Jílín yījiā shòu sǔn qín ròu chūkǒu qǐyè gòng huòdé bǎoxiǎn gōngsī 21 wàn yuán měiyuán",
    "fix": "21万美元的赔款。 /Jílín yījiā shòu sǔn qín ròu chūkǒu qǐyè gòng huòdé bǎoxiǎn gōngsī 21 wàn měiyuán",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Redundant currency unit \"元\" before \"美元\" in both Chinese and pinyin."
  },
  {
    "id": "f2556c9e0e5b4649996de5dd9e18073d",
    "lineIndex": 15,
    "before": "(2) Bổ ngữ kết quả:",
    "fix": "(2) Bổ ngữ kết quả: 完",
    "severity": "minor",
    "category": "formatting",
    "issue": "Missing complement character \"完\" after colon."
  },
  {
    "id": "f2556c9e0e5b4649996de5dd9e18073d",
    "lineIndex": 18,
    "before": "一笔、笔……",
    "fix": "一笔、两笔……",
    "severity": "minor",
    "category": "formatting",
    "issue": "Missing numeral \"两\" in \"一笔、笔……\"."
  },
  {
    "id": "f2556c9e0e5b4649996de5dd9e18073d",
    "lineIndex": 23,
    "before": "/Zhè cì wǒmen gōngsī péile yī bǐ jù kuǎn cái jiějuéle zhè jiàn shì./ Lần này công ty chúng tôi đã trả một khoản tiền lớn để giải quyết vấn đề.",
    "fix": "/Yóuyú bàisù, gōngchǎng xūyào péi zǒng gōngsī yī bǐ jùkuǎn zuòwéi bǔcháng./ Do thua kiện, nhà máy phải bồi thường cho tổng công ty một khoản tiền lớn.",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Both pinyin and Vietnamese translation were copy-pasted from the previous example sentence instead of matching \"由于败诉，工厂需要赔总公司一笔巨款作为补偿。\"."
  },
  {
    "id": "eafc922747e64d2b8f14e3c97b362d32",
    "lineIndex": 11,
    "before": "một chút./",
    "fix": "một chút.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray trailing slash at end of line."
  },
  {
    "id": "eafc922747e64d2b8f14e3c97b362d32",
    "lineIndex": 14,
    "before": "xiáng jià, yìwèizhe wǒ fāng yǒu kěnéng sǔnshī shàng bǎi wàn yuán./ Các thương nhân nước ngoài yêu cầu giảm giá, có nghĩa là chúng ta có thể mất hàng triệu USD.",
    "fix": "jiàngjià, yìwèizhe wǒfāng yǒu kěnéng sǔnshī shàng bǎi wàn yuán./ Các thương nhân nước ngoài yêu cầu giảm giá, có nghĩa là chúng ta có thể mất hàng triệu nhân dân tệ.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphone xiáng instead of jiàng (降价), and \"上百万元\" is CNY (nhân dân tệ), not USD."
  },
  {
    "id": "eafc922747e64d2b8f14e3c97b362d32",
    "lineIndex": 26,
    "before": "- 这些图书降了(一)点儿价就很快卖完了。Zhèxiē túshū jiàngle (yī) diǎnr jià jiù hěn kuài mài wánle. /Zhèxiē túshū jiàng le (yī) diǎnér jià jiù hěnkuài màiwán le. Zh è xi ē t ú sh ū ji à ngle (y ī) di ǎ nr ji à ji ù h ě n ku à i m à i w á nle./",
    "fix": "- 这些图书降了(一)点儿价就很快卖完了。 /Zhèxiē túshū jiàngle (yī) diǎnr jià jiù hěn kuài mài wánle./",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Pinyin appears three times: once outside slashes, once inside slashes, and once severely spaced out (\"Zh è xi ē t ú sh ū ...\")."
  },
  {
    "id": "eafc922747e64d2b8f14e3c97b362d32",
    "lineIndex": 29,
    "before": "肯能不止降一次价。 /Yǒuxiē shāngpǐn wèile cùxiāo, kěn néng bùzhǐ xiáng yīcì jià./",
    "fix": "可能不止降一次价。 /Yǒuxiē shāngpǐn wèile cùxiāo, kěnéng bùzhǐ jiàng yīcì jià./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Typo \"肯能\" instead of \"可能\" (with wrong pinyin kěn néng) and wrong polyphone xiáng instead of jiàng (降)."
  },
  {
    "id": "ec0c9d0238724832a825e847adf842c7",
    "lineIndex": 34,
    "before": "zuòguò shèn me mèng?",
    "fix": "zuòguò shénme mèng?",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Wrong tone in 什么: 什 is 2nd tone shén, not 4th tone shèn."
  },
  {
    "id": "ec128f13e3cd440c8dd5dbf7ce67de5d",
    "lineIndex": 5,
    "before": "(3) Làm định ngữ:",
    "fix": "(2) Làm định ngữ:",
    "severity": "minor",
    "category": "formatting",
    "issue": "Section numbering jumps from (1) to (3)."
  },
  {
    "id": "f03137ff152942acadf396184fbeb83d",
    "lineIndex": 10,
    "before": "khó khắn",
    "fix": "khó khăn",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"khó khắn\" instead of \"khó khăn\"."
  },
  {
    "id": "f03137ff152942acadf396184fbeb83d",
    "lineIndex": 17,
    "before": "Nǐ láidé zhènghǎo, wǒ zhèng fāzhe chóu ne./ Bạn đến đúc lúc quá",
    "fix": "Nǐ lái de zhènghǎo, wǒ zhèng fāzhe chóu ne./ Bạn đến đúng lúc quá",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"đúc lúc\" instead of \"đúng lúc\", and complement particle 得 is neutral de instead of dé."
  },
  {
    "id": "f03137ff152942acadf396184fbeb83d",
    "lineIndex": 21,
    "before": "在难办的事",
    "fix": "再难办的事",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Character typo \"在\" instead of \"再\" (meaning \"no matter how hard\")."
  },
  {
    "id": "f7cacdf9edbe4979a9e8aeb8b5d00bd2",
    "lineIndex": 7,
    "before": "Dìzhèn jǐ rénmen",
    "fix": "Dìzhèn gěi rénmen",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 给 meaning \"to/for\" is gěi, not jǐ."
  },
  {
    "id": "f8468b5dd37f478bbb2232b6b94d030d",
    "lineIndex": 14,
    "before": "rấi ít người",
    "fix": "rất ít người",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"rấi ít\" instead of \"rất ít\"."
  },
  {
    "id": "f93d8f65273148d993dcca265a602ed1",
    "lineIndex": 4,
    "before": "是一项祟尚的荣誉。 /Jù liǎojiě, xiǎo xíngxīng de mìngmíng jùyǒu guójì xìng hé yǒngjiǔ xìng, shì yī xiàng suì shàng de róngyù./",
    "fix": "是一项崇高的荣誉。 /Jù liǎojiě, xiǎo xíngxīng de mìngmíng jùyǒu guójì xìng hé yǒngjiǔ xìng, shì yī xiàng chónggāo de róngyù./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "OCR typo \"祟尚\" (suìshàng, \"haunt/evil spirit\") instead of \"崇高\" (chónggāo, \"lofty/high honor\") or \"崇尚\" (chóngshàng), with wrong pinyin suì shàng."
  },
  {
    "id": "fc0bd55c2ed44bcd90ea58d5fd8f7c1b",
    "lineIndex": 9,
    "before": "gāole guǐ, shìqíng cái huì biàn chéng zhèyàng de./ Chắc chắc là",
    "fix": "gǎole guǐ, shìqíng cái huì biànchéng zhèyàng de./ Chắc chắn là",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 搞: 3rd tone gǎo, not 1st tone gāo; also Vietnamese typo \"Chắc chắc\" → \"Chắc chắn\"."
  },
  {
    "id": "fc0bd55c2ed44bcd90ea58d5fd8f7c1b",
    "lineIndex": 12,
    "before": "chắc chắc là",
    "fix": "chắc chắn là",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"chắc chắc\" instead of \"chắc chắn\"."
  },
  {
    "id": "fc0bd55c2ed44bcd90ea58d5fd8f7c1b",
    "lineIndex": 15,
    "before": "nǐ jiù dé qīnzì qù kàn kàn.",
    "fix": "nǐ jiù děi qīnzì qù kànkàn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 得 meaning \"must\" is 3rd tone děi, not 2nd tone dé."
  },
  {
    "id": "fc935dc309d94811ae40fc76dff1a07b",
    "lineIndex": 13,
    "before": "zǎn liǎo bù shǎo qián",
    "fix": "zǎnle bùshǎo qián",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 is neutral tone le, not liǎo."
  },
  {
    "id": "fc935dc309d94811ae40fc76dff1a07b",
    "lineIndex": 17,
    "before": "ông ấy từng kinh doanh ở vùng biển.",
    "fix": "ông ấy từng ra làm kinh doanh tư nhân (hạ hải kinh doanh).",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Idiom \"下海\" means leaving government/academia to enter private business, not doing business \"at the seaside/sea region\"."
  },
  {
    "id": "fe98daa1b6a44d70babdc43de224a2f3",
    "lineIndex": 11,
    "before": "- 湖南省把防汛航早作为当前的重要任务来抓。 /Húnán shěng bǎ fángxùn háng zǎo zuòwéi dāngqián de zhòngyào rènwù lái zhuā./ Tỉnh Hồ Nam coi công tác phòng chống lũ lụt và điều hướng là một nhiệm vụ quan trọng hiện nay.",
    "fix": "- 湖南省把防汛抗旱作为当前的重要任务来抓。 /Húnán shěng bǎ fángxùn kànghàn zuòwéi dāngqián de zhòngyào rènwù lái zhuā./ Tỉnh Hồ Nam coi công tác phòng chống lũ lụt và chống hạn là một nhiệm vụ quan trọng hiện nay.",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Severe OCR error \"航早\" (háng zǎo) instead of \"抗旱\" (kànghàn, drought control), causing wrong pinyin and wrong translation \"điều hướng\" (navigation)."
  },
  {
    "id": "ff6eb0121e3f40d8b24e314b9b2597b2",
    "lineIndex": 10,
    "before": "dá dào liǎo bǎifēnzhībǎi",
    "fix": "dádàole bǎifēnzhībǎi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 is neutral tone le, not liǎo."
  },
  {
    "id": "ff6eb0121e3f40d8b24e314b9b2597b2",
    "lineIndex": 13,
    "before": "申请入学,，学校应给予接收。 /Fǎlǜ guīdìng, értóng yóu qí fùmǔ huò qítā jiānhùrén shēnqǐng rùxué,, xuéxiào",
    "fix": "申请入学，学校应给予接收。 /Fǎlǜ guīdìng, értóng yóu qí fùmǔ huò qítā jiānhùrén shēnqǐng rùxué, xuéxiào",
    "severity": "minor",
    "category": "formatting",
    "issue": "Duplicate punctuation \",，\" in Chinese and \",,\" in pinyin."
  },
  {
    "id": "94a3c691bff74fa3899775f3c9c0486d",
    "lineIndex": 11,
    "before": "nǐ ān dì shénme xīn?",
    "fix": "nǐ ān de shénme xīn?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 is neutral tone de, not dì."
  },
  {
    "id": "94a3c691bff74fa3899775f3c9c0486d",
    "lineIndex": 14,
    "before": "nǐ dàodǐ ān dì shì shénme xīn?",
    "fix": "nǐ dàodǐ ān de shì shénme xīn?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 is neutral tone de, not dì."
  },
  {
    "id": "b7900faa558c475b8232140a3d1432d1",
    "lineIndex": 4,
    "before": "- 招手可以表示叫人来，也可以表示跟人打招呼。/Zhāoshǒu kěyǐ biǎoshì jiào rén lái, yě kěyǐ biǎoshì gēn rén dǎzhāohū./ (2) Làm vị ngữ:",
    "fix": "- 招手可以表示叫人来，也可以表示跟人打招呼。 /Zhāoshǒu kěyǐ biǎoshì jiào rén lái, yě kěyǐ biǎoshì gēn rén dǎzhāohū./ Vẫy tay có thể biểu thị gọi người khác đến, cũng có thể biểu thị chào hỏi người khác. (split \"(2) Làm vị ngữ:\" onto next line)",
    "severity": "critical",
    "category": "missing_vi",
    "issue": "Missing Vietnamese translation and next section header \"(2) Làm vị ngữ:\" merged onto the same line."
  },
  {
    "id": "b7900faa558c475b8232140a3d1432d1",
    "lineIndex": 10,
    "before": "zhāo zhuóshǒu dì nà wèi",
    "fix": "zhāozhe shǒu de nà wèi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong polyphones: 着 aspect particle is zhe (not zhuó) and 的 is de (not dì)."
  },
  {
    "id": "be26670077f74d809a554c4df22f10ea",
    "lineIndex": 12,
    "before": "wǒ dū hé xiǎo yáng yīqǐ liànxí pǎobù./ Mỗi sáng tôi đều tập chạy với mọi người.",
    "fix": "wǒ dōu hé Xiǎo Yáng yīqǐ liànxí pǎobù./ Mỗi sáng tôi đều tập chạy với Tiểu Dương.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"小杨\" is \"Tiểu Dương\" (person's name), not \"mọi người\" (everyone); also 都 is dōu, not dū."
  },
  {
    "id": "c2bc04cfae1e4e80b5f6fbcf480ff1a4",
    "lineIndex": 15,
    "before": "(2) Bổ ngữ động lượng + Định ngữ mang tính sửa đổi: 了+很多 / 不少……",
    "fix": "(2) Bổ ngữ động lượng + Định ngữ mang tính sửa đổi: 几次 + 小小的",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Copy-pasted wrong formula (\"了+很多 / 不少……\") does not match the example sentence (\"捣几次小小的蛋\")."
  },
  {
    "id": "c2bc04cfae1e4e80b5f6fbcf480ff1a4",
    "lineIndex": 17,
    "before": "yīběnzhèngjīng dì cuī",
    "fix": "yīběnzhèngjīng de cuī",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Adverbial particle 地 is neutral tone de, not dì."
  },
  {
    "id": "c3af236700304939920c6d9ac4ddf32e",
    "lineIndex": 10,
    "before": "Trong lĩnh vực này,",
    "fix": "Ở khu vực này,",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "\"地区\" means \"khu vực\" (region/area), not \"lĩnh vực\" (field/domain)."
  },
  {
    "id": "c3af236700304939920c6d9ac4ddf32e",
    "lineIndex": 14,
    "before": "- 哪个公司以前漏过税，但现在都补交上了。 /Nǎge gōngsī yǐqián lóuguò shuì, dàn xiànzài dōu bǔ jiāo shàngle./ Công ty này hồi trước từng trốn thuế, nhưng hiện tại tất cả đã được đền bù rồi.",
    "fix": "- 那个公司以前漏过税，但现在都补交上了。 /Nàge gōngsī yǐqián lòuguò shuì, dàn xiànzài dōu bǔ jiāo shàngle./ Công ty đó trước đây từng trốn thuế, nhưng hiện tại đều đã nộp bù xong rồi.",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Three defects: typo 哪个 (nǎge, \"which\") instead of 那个 (nàge, \"that\"), wrong tone lóuguò instead of lòuguò (漏 = 4th tone), and 补交 means \"nộp bù\" (pay back taxes), not \"đền bù\" (compensate)."
  },
  {
    "id": "c935472efb4045c89345ec4e80d7e1b4",
    "lineIndex": 15,
    "before": "thì nó cũng có thể khép lại rồi.",
    "fix": "thì cuối cùng cũng đã hàn khẩu (khép kín đoạn đê vỡ) rồi.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"终于合龙了\" means \"finally closed/sealed the breach\" (completed fact), not \"cũng có thể khép lại\" (might close)."
  },
  {
    "id": "c9f454da03bd4aaaa2e276ffdd52d00c",
    "lineIndex": 7,
    "before": "anh ấy đã đi du học Mỹ.",
    "fix": "cô ấy đã đi du học Mỹ.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Pronoun mismatch: Chinese uses \"她\" (cô ấy), not \"他\" (anh ấy)."
  },
  {
    "id": "c9f454da03bd4aaaa2e276ffdd52d00c",
    "lineIndex": 13,
    "before": "/Zhè cì liúxué de míng'é yǒuxiàn, dàjiā dōu zài jījí zhēngqǔ./",
    "fix": "/Zài liúxué yǔ gōngzuò zhījiān, tā zuìzhōng xuǎnzéle liúxué./",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Pinyin was copy-pasted from the previous example sentence instead of matching \"在留学与工作之间，她最终选择了留学。\"."
  },
  {
    "id": "cae2fd3b7e3048e0ac5f57030b91ca2f",
    "lineIndex": 6,
    "before": "(1) Trợ từ động thái: 过、过",
    "fix": "(1) Trợ từ động thái: 了、过",
    "severity": "minor",
    "category": "formatting",
    "issue": "Duplicate \"过、过\" instead of \"了、过\" (the first example uses 了)."
  },
  {
    "id": "cf2a53d5ec1b4bf1a18fe41d0e3da814",
    "lineIndex": 10,
    "before": "zhǔyào shi zhēnduì nàxiē bù wùshí fēnzǐ de.",
    "fix": "zhǔyào shì zhēnduì nàxiē bù wùshí fènzǐ de.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 分子 meaning \"elements/types of people\" is fènzǐ (4th tone fèn), not fēnzǐ (molecule); also \"shi\" missing tone mark shì."
  },
  {
    "id": "cf2a53d5ec1b4bf1a18fe41d0e3da814",
    "lineIndex": 17,
    "before": "yùn háng qíngkuàng",
    "fix": "yùnxíng qíngkuàng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 运行 is yùnxíng, not yùn háng."
  },
  {
    "id": "cf2a53d5ec1b4bf1a18fe41d0e3da814",
    "lineIndex": 20,
    "before": "dí dàng wù zhī jí.",
    "fix": "de dāngwùzhījí.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Two tone errors: 的 is de (not dí) and 当 in 当务之急 is 1st tone dāng (not 4th tone dàng)."
  },
  {
    "id": "cf2a53d5ec1b4bf1a18fe41d0e3da814",
    "lineIndex": 29,
    "before": "整一下军才行。 /Xiànzài guānbīng jìlǜ huànsàn, wǒmen yǒu bìyào zhěng yīxià jūn cái xíng./",
    "fix": "整一下军风才行。 /Xiànzài guānbīng jìlǜ huànsàn, wǒmen yǒu bìyào zhěng yīxià jūn fēng cái xíng./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Missing target noun 风 in \"整一下军\" (should be \"整一下军风\", matching the Vietnamese \"chấn chỉnh lại tác phong quân đội\")."
  },
  {
    "id": "d07722b40def4c92b0be4931353ca742",
    "lineIndex": 7,
    "before": "anh ấy nói: \"Anh ấy sẽ cố gắng dành chút thời gian tới.\"",
    "fix": "anh ấy nói: \"Tôi sẽ cố gắng dành chút thời gian tới.\"",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Direct quote translates first-person \"我\" as third-person \"Anh ấy\"."
  },
  {
    "id": "d687be619e2a466ca870527d72930203",
    "lineIndex": 14,
    "before": "仍在发着火。 /Nà kuài shāo hóng de tiě réng zài fāzhe huǒ./",
    "fix": "仍在发着热。 /Nà kuài shāo hóng de tiě réng zài fāzhe rè./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character \"火\" (fire) instead of target noun \"热\" (heat), matching the Vietnamese \"tỏa nhiệt\" and entry title 发热."
  },
  {
    "id": "da0f96c961b84b608a8630c0b1c819f6",
    "lineIndex": 4,
    "before": "yánqí zàochéngle",
    "fix": "yánqī zàochéngle",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Standard Mandarin tone for 期 in 延期 is 1st tone qī (yánqī), not 2nd tone qí (inconsistent with yánle qī at line 17)."
  },
  {
    "id": "da0f96c961b84b608a8630c0b1c819f6",
    "lineIndex": 7,
    "before": "yīn wéi tiānqì yuányīn yánqíle.",
    "fix": "yīnwèi tiānqì yuányīn yánqīle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "因为 is yīnwèi (4th tone wèi, not 2nd tone wéi), and 延期 is yánqī."
  },
  {
    "id": "da0f96c961b84b608a8630c0b1c819f6",
    "lineIndex": 10,
    "before": "暫緩 公布，具体延期 的时间还不清楚。 /Xuǎnjǔ jiéguǒ kěnéng yīnwèi fǎlǜ wèntí ér zhànhuǎn gōngbù, jùtǐ yánqí",
    "fix": "暂缓公布，具体延期的时间还不清楚。 /Xuǎnjǔ jiéguǒ kěnéng yīnwèi fǎlǜ wèntí ér zhànhuǎn gōngbù, jùtǐ yánqī",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Traditional Chinese \"暫緩\" mixed into Simplified sentence, plus non-standard tone yánqí for yánqī."
  },
  {
    "id": "da0f96c961b84b608a8630c0b1c819f6",
    "lineIndex": 13,
    "before": "yánqí.",
    "fix": "yánqī.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Non-standard tone yánqí for yánqī."
  },
  {
    "id": "da0f96c961b84b608a8630c0b1c819f6",
    "lineIndex": 20,
    "before": "yán bùliǎo qí de.",
    "fix": "yán bùliǎo qī de.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Non-standard tone qí for qī (inconsistent with yánle qī at line 17)."
  },
  {
    "id": "da3e157ae5d84f7f89c0d505b19504fb",
    "lineIndex": 4,
    "before": "biểu hiệ n",
    "fix": "biểu hiện",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo with stray space inside \"biểu hiệ n\"."
  },
  {
    "id": "dc53f439a8ac4019b4c4f153e84c8676",
    "lineIndex": 4,
    "before": "就很许多记者围上来采访。 /Zhè wèi míngxīng yī lùmiàn, jiù hěn xǔduō jìzhě",
    "fix": "就有许多记者围上来采访。 /Zhè wèi míngxīng yī lùmiàn, jiù yǒu xǔduō jìzhě",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Character typo \"就很许多\" instead of \"就有许多\", with wrong pinyin hěn."
  },
  {
    "id": "dc53f439a8ac4019b4c4f153e84c8676",
    "lineIndex": 14,
    "before": "jì zhù chāo dài huì shànglùle gè miàn.",
    "fix": "jìzhě zhāodàihuì shàng lùle gè miàn.",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Garbled pinyin for 记者招待会: \"jì zhù chāo dài huì\" instead of \"jìzhě zhāodàihuì\"."
  },
  {
    "id": "dc53f439a8ac4019b4c4f153e84c8676",
    "lineIndex": 17,
    "before": "lùle yī xiàmiàn.",
    "fix": "lùle yīxià miàn.",
    "severity": "minor",
    "category": "pinyin_garbled",
    "issue": "Mis-segmented pinyin makes 一下 + 面 look like 下面 (\"below\")."
  },
  {
    "id": "df587d84261b40aea2163b27f1e55209",
    "lineIndex": 4,
    "before": "lèi dé yàomìng.",
    "fix": "lèi de yàomìng.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "df587d84261b40aea2163b27f1e55209",
    "lineIndex": 8,
    "before": "téng dé wǒ",
    "fix": "téng de wǒ",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "df587d84261b40aea2163b27f1e55209",
    "lineIndex": 11,
    "before": "téng dé chàdiǎnr",
    "fix": "téng de chàdiǎnr",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "e1ea0437b6b747bba78ec0a763225990",
    "lineIndex": 14,
    "before": "即使连一辈子，恐怕也到不了底。 /Tā de zhè shēn juéjì chángrén shì liàn bù lái de, jíshǐ lián yībèizi,",
    "fix": "即使练一辈子，恐怕也到不了底。 /Tā de zhè shēn juéjì chángrén shì liàn bù lái de, jíshǐ liàn yībèizi,",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Character typo \"连一辈子\" instead of \"练一辈子\" (practice), with matching wrong pinyin lián."
  },
  {
    "id": "00e6add3e88a418ea867217608a32386",
    "lineIndex": 13,
    "before": "kàn lái hái dé láo nín dàjià.",
    "fix": "kàn lái hái děi láo nín dàjià.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 得 meaning \"must\" is 3rd tone děi, not 2nd tone dé."
  },
  {
    "id": "017a227dfa9449f9a36f8ff3275db1f4",
    "lineIndex": 17,
    "before": "Cô ấy không chỉ tiết kiệm tiền cho người dì đó,",
    "fix": "Cô ấy không chỉ gửi tiền tiết kiệm cho người dì đó,",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"给那个阿姨存了款\" means depositing money into an account for her, not \"tiết kiệm tiền\" (saving money for her)."
  },
  {
    "id": "01800b528a9447b7bb6e321f2f32ebcf",
    "lineIndex": 23,
    "before": "/Qǐng yòng\"xǐhuān\"zào (yī) gèjù./ Qǐng yòng “xǐhuān” zào (yī) gè jù. Hãy dùng từ \"thích\" để đặt câu.",
    "fix": "/Qǐng yòng “xǐhuān” zào (yī) gè jù./ Hãy dùng từ \"thích\" để đặt câu.",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Pinyin sentence is duplicated outside the slashes before the Vietnamese translation."
  },
  {
    "id": "01b9af081b3e4c38b6d45c37497d9436",
    "lineIndex": 21,
    "before": "đã thay đổi chút có kinh ngạc.",
    "fix": "đã chuyển sang vẻ kinh ngạc hơi biến dạng.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Garbled Vietnamese phrasing \"thay đổi chút có kinh ngạc\" misses the meaning of 变了点儿形的惊讶相."
  },
  {
    "id": "04dc0c0324184eefab096f36307e297e",
    "lineIndex": 14,
    "before": "hái yào zhòng lù yīcì.",
    "fix": "hái yào chóng lù yīcì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 重 in 重录 (\"re-record\") is 2nd tone chóng, not 4th tone zhòng (\"heavy\")."
  },
  {
    "id": "04dc0c0324184eefab096f36307e297e",
    "lineIndex": 23,
    "before": "- 录像设备坏了，今天录不了音了。 /Lùxiàng shèbèi huàile,",
    "fix": "- 录音设备坏了，今天录不了音了。 /Lùyīn shèbèi huàile,",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong word \"录像设备\" (video recording equipment) instead of \"录音设备\" (audio recording equipment, matching the Vietnamese and target verb 录音)."
  },
  {
    "id": "04dc0c0324184eefab096f36307e297e",
    "lineIndex": 26,
    "before": "Zhège bòyīn yuán yīgòng lái wǒmen gōngsī lùguò sān huíyīn.",
    "fix": "Zhège bōyīnyuán yīgòng lái wǒmen gōngsī lùguò sān huí yīn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on 播 (1st tone bō, not 4th tone bò), and mis-segmented \"sān huíyīn\" (looks like 回音 \"echo\") instead of \"sān huí yīn\"."
  },
  {
    "id": "073e2c0e94f24ffa8e3b6a98aafafd88",
    "lineIndex": 20,
    "before": "guǎnlǐ hǔnluàn",
    "fix": "guǎnlǐ hùnluàn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone in 混乱: 混 is 4th tone hùn, not 3rd tone hǔn."
  },
  {
    "id": "080b75f23ae549759420322c4fbb8907",
    "lineIndex": 10,
    "before": "néng ná dé ānxīn ma?",
    "fix": "néng ná de ānxīn ma?",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "080b75f23ae549759420322c4fbb8907",
    "lineIndex": 18,
    "before": "nǐ ān déliǎo xīn ma?",
    "fix": "nǐ ān deliǎo xīn ma?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "In potential complement 安得了心, 得 is neutral tone de, not dé."
  },
  {
    "id": "092facf308d94065889ff57cbf81136b",
    "lineIndex": 23,
    "before": "等锅热了在放油。",
    "fix": "等锅热了再放油。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Character typo \"在\" instead of \"再\" (then)."
  },
  {
    "id": "092facf308d94065889ff57cbf81136b",
    "lineIndex": 26,
    "before": "在这个荒草地理点(一)把火，草可以燃烧。 /Zài zhège huāngcǎo dìlǐ diǎn (yī) bǎ huǒ, cǎo kěyǐ ránshāo./ Ở nơi đồng không mông quạnh này nhó, lửa,",
    "fix": "在这个荒草地里点(一)把火，草可以燃烧。 /Zài zhège huāngcǎo dì lǐ diǎn (yī) bǎ huǒ, cǎo kěyǐ ránshāo./ Ở nơi đồng không mông quạnh này nhóm lửa,",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Character typo \"荒草地理\" instead of \"荒草地里\", plus Vietnamese typo \"nhó, lửa\" → \"nhóm lửa\"."
  },
  {
    "id": "09ef3669b16d4988a5e010f57b1d6a41",
    "lineIndex": 15,
    "before": "(1) Trợ từ động thái: 了",
    "fix": "(1) Trợ từ động thái: 过",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Header says 了, but the example sentence uses 过 (吃过亏), not 了."
  },
  {
    "id": "09ef3669b16d4988a5e010f57b1d6a41",
    "lineIndex": 27,
    "before": "chī liǎo bù shǎo kuī.",
    "fix": "chīle bùshǎo kuī.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 is neutral tone le, not liǎo."
  },
  {
    "id": "09ef3669b16d4988a5e010f57b1d6a41",
    "lineIndex": 32,
    "before": "zhè cì kě dé gèngjiā zhùyìle.",
    "fix": "zhè cì kě děi gèngjiā zhùyìle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 得 meaning \"must\" is 3rd tone děi, not 2nd tone dé."
  },
  {
    "id": "09ef3669b16d4988a5e010f57b1d6a41",
    "lineIndex": 36,
    "before": "biàn dé cōngmíng qǐlái de.",
    "fix": "biàn de cōngmíng qǐlái de.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 is neutral tone de, not dé."
  },
  {
    "id": "0affccf9899a424bb01dec9c08a71995",
    "lineIndex": 23,
    "before": "chū bùliǎo yuànle./",
    "fix": "chū bùliǎo yuànle.”/",
    "severity": "minor",
    "category": "formatting",
    "issue": "Missing closing quotation mark inside pinyin sentence."
  },
  {
    "id": "0b715bfc94f44aa3b92750afbe5f2071",
    "lineIndex": 7,
    "before": "可是却说到了放手的时候了。",
    "fix": "可是他却说到了放手的时候了。",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Missing subject \"他\" before 却说 (making it read awkwardly after \"我让他别松手\")."
  },
  {
    "id": "0f6275dde89c4d7f8322c2aa38c0357a",
    "lineIndex": 5,
    "before": "yīn wéi dé le",
    "fix": "yīnwèi déle",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone in 因为: 为 is 4th tone wèi, not 2nd tone wéi."
  },
  {
    "id": "0f6275dde89c4d7f8322c2aa38c0357a",
    "lineIndex": 17,
    "before": "yīn wéi dé le",
    "fix": "yīnwèi déle",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone in 因为: 为 is 4th tone wèi, not 2nd tone wéi."
  },
  {
    "id": "3a4ab4d5bc69443891714ab96b467eea",
    "lineIndex": 4,
    "before": "/Bòyīn shì",
    "fix": "/Bōyīn shì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 播音: 播 is 1st tone bō, not 4th tone bò."
  },
  {
    "id": "3a4ab4d5bc69443891714ab96b467eea",
    "lineIndex": 7,
    "before": "jiǔ diǎn bò yīn.",
    "fix": "jiǔ diǎn bōyīn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 播音: 播 is 1st tone bō, not 4th tone bò."
  },
  {
    "id": "3a4ab4d5bc69443891714ab96b467eea",
    "lineIndex": 10,
    "before": "xuéxí bòyīn de jìqiǎo.",
    "fix": "xuéxí bōyīn de jìqiǎo.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 播音: 播 is 1st tone bō, not 4th tone bò."
  },
  {
    "id": "3a4ab4d5bc69443891714ab96b467eea",
    "lineIndex": 13,
    "before": "xuéxí bòyīn.",
    "fix": "xuéxí bōyīn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 播音: 播 is 1st tone bō, not 4th tone bò."
  },
  {
    "id": "3a4ab4d5bc69443891714ab96b467eea",
    "lineIndex": 21,
    "before": "shì tā bò de yīn,",
    "fix": "shì tā bō de yīn,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 播音: 播 is 1st tone bō, not 4th tone bò."
  },
  {
    "id": "3a4ab4d5bc69443891714ab96b467eea",
    "lineIndex": 31,
    "before": "bò guò liǎng cì yīn.",
    "fix": "bōguò liǎng cì yīn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 播音: 播 is 1st tone bō, not 4th tone bò."
  },
  {
    "id": "3c5765d401684c74a8def93dd8a35b9b",
    "lineIndex": 10,
    "before": "phẩu thuật",
    "fix": "phẫu thuật",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"phẩu thuật\" instead of \"phẫu thuật\"."
  },
  {
    "id": "3c5765d401684c74a8def93dd8a35b9b",
    "lineIndex": 17,
    "before": "dàole méi.",
    "fix": "dǎole méi.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 倒霉: 3rd tone dǎo, not 4th tone dào."
  },
  {
    "id": "3c5765d401684c74a8def93dd8a35b9b",
    "lineIndex": 20,
    "before": "dào de méi jiù yuè dà./ Chuyện này, càng nhiều người không biết thì rủi ro càng lớn.",
    "fix": "dǎo de méi jiù yuè dà./ Chuyện này, càng là người không quen biết thì xui xẻo càng lớn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone dào instead of dǎo (倒霉), and \"越是不认识的人\" means \"the less acquainted a person is\", not \"the more people who don't know\"."
  },
  {
    "id": "3c5765d401684c74a8def93dd8a35b9b",
    "lineIndex": 26,
    "before": "wǒ dào dà méile.",
    "fix": "wǒ dǎo dà méile.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 倒霉: 3rd tone dǎo, not 4th tone dào."
  },
  {
    "id": "3c5765d401684c74a8def93dd8a35b9b",
    "lineIndex": 27,
    "before": "suànshì dàole dà méi.",
    "fix": "suànshì dǎole dà méi.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 倒霉: 3rd tone dǎo, not 4th tone dào."
  },
  {
    "id": "3f1f661fed67443fa14a3f7243441e3e",
    "lineIndex": 8,
    "before": "Lê Minh",
    "fix": "Lý Minh",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "\"李明\" is \"Lý Minh\", not \"Lê Minh\"."
  },
  {
    "id": "3c9c7923a9f54ff8b8e4a4154de6e793",
    "lineIndex": 7,
    "before": "Tòa bộ hệ thống phát điện",
    "fix": "Toàn bộ hệ thống phát điện",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo \"Tòa bộ\" instead of \"Toàn bộ\"."
  },
  {
    "id": "3c9c7923a9f54ff8b8e4a4154de6e793",
    "lineIndex": 14,
    "before": "- 云何云之间的摩擦会发出点。 /Yún hé yún zhī jiān de mócā huì fāchū diǎn./",
    "fix": "- 云和云之间的摩擦会发出电。 /Yún hé yún zhī jiān de mócā huì fāchū diàn./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Two homophone typos: \"何\" instead of \"和\" (\"and\"), and \"点\" (diǎn, \"point\") instead of target noun \"电\" (diàn, \"electricity\")."
  },
  {
    "id": "3c9c7923a9f54ff8b8e4a4154de6e793",
    "lineIndex": 17,
    "before": "6立平方米左右的沼气可以发12度电。 /6 Lì píngfāng mǐ zuǒyòu",
    "fix": "6立方米左右的沼气可以发12度电。 /6 lìfāngmǐ zuǒyòu",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong unit \"立平方米\" (merged cubic/square meter) instead of \"立方米\" (cubic meter), with matching wrong pinyin."
  },
  {
    "id": "3c9c7923a9f54ff8b8e4a4154de6e793",
    "lineIndex": 20,
    "before": "fǎ bùliǎo diànle.",
    "fix": "fā bùliǎo diànle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong tone on target verb 发电: 1st tone fā, not 3rd tone fǎ."
  },
  {
    "id": "3d099f6bcbed4f73a9d542d75e97b6b6",
    "lineIndex": 4,
    "before": "wánchéng dé bùcuò",
    "fix": "wánchéng de bùcuò",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 should be neutral tone de, not dé."
  },
  {
    "id": "3d099f6bcbed4f73a9d542d75e97b6b6",
    "lineIndex": 13,
    "before": "chū xiàn liǎo bùtóng",
    "fix": "chūxiànle bùtóng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 出现了 should be neutral tone le, not liǎo."
  },
  {
    "id": "3d099f6bcbed4f73a9d542d75e97b6b6",
    "lineIndex": 20,
    "before": "xiángxì dì fēnle",
    "fix": "xiángxì de fēnle",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Adverbial particle 地 in 详细地 should be neutral tone de, not dì."
  },
  {
    "id": "3e1792e5056c414fb9ecb242da4e86fc",
    "lineIndex": 5,
    "before": "(3) Làm định ngữ:",
    "fix": "(2) Làm định ngữ:",
    "severity": "minor",
    "category": "formatting",
    "issue": "Section numbering skips (2) and jumps from (1) to (3)."
  },
  {
    "id": "3e1792e5056c414fb9ecb242da4e86fc",
    "lineIndex": 8,
    "before": "(4) Làm trạng ngữ:",
    "fix": "(3) Làm trạng ngữ:",
    "severity": "minor",
    "category": "formatting",
    "issue": "Section numbering is shifted due to missing (2)."
  },
  {
    "id": "3e1792e5056c414fb9ecb242da4e86fc",
    "lineIndex": 12,
    "before": "(1) Trợ từ động thái: 过",
    "fix": "(1) Trợ từ động thái: 了、过",
    "severity": "minor",
    "category": "example_mismatch",
    "issue": "Lists only 过, while the example on line 14 uses 了 (带了头)."
  },
  {
    "id": "3e1792e5056c414fb9ecb242da4e86fc",
    "lineIndex": 18,
    "before": "(3) Bổ ngữ khả năng: 好",
    "fix": "(3) Bổ ngữ kết quả: 好",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "In 带好头, 好 is a result complement (bổ ngữ kết quả), not a potential complement (bổ ngữ khả năng)."
  },
  {
    "id": "3e1792e5056c414fb9ecb242da4e86fc",
    "lineIndex": 20,
    "before": "vùng duyên hải Đông Nam Bộ phải làm đầu tàu cho sự phát triển kinh tế của vùng Trung Bộ và Tây Nguyên.",
    "fix": "vùng duyên hải Đông Nam phải làm đầu tàu cho vùng miền Trung và miền Tây (Trung Quốc).",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslates China's 东南沿海地区 / 中西部地区 using Vietnamese regions (Đông Nam Bộ, Trung Bộ và Tây Nguyên)."
  },
  {
    "id": "426fd1017f9c4f7bb83b8233a932467c",
    "lineIndex": 4,
    "before": "在于歹徒搏斗时，他负伤了。 /Zàiyú dǎitú bódòu shí, tā fùshāngle./",
    "fix": "在与歹徒搏斗时，他负伤了。 /Zài yǔ dǎitú bódòu shí, tā fùshāngle./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong Chinese character 于 (in) instead of 与 (with), with matching wrong pinyin Zàiyú."
  },
  {
    "id": "426fd1017f9c4f7bb83b8233a932467c",
    "lineIndex": 7,
    "before": "付上的战士仍然没有倒下。 /Fù shàng de zhànshì réngrán méiyǒu dào xià./",
    "fix": "负伤的战士仍然没有倒下。 /Fùshāng de zhànshì réngrán méiyǒu dǎoxià./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Target word 负伤 is mistyped as 付上 (wrong characters and pinyin), and 倒下 should be dǎoxià, not dào xià."
  },
  {
    "id": "426fd1017f9c4f7bb83b8233a932467c",
    "lineIndex": 11,
    "before": "我也付了伤，晕过期了。 /Běnlái wǒ kěyǐ jiù tā de, bùxìng de shì wǒ yě fùle shāng, yūn guòqíle./",
    "fix": "我也负了伤，晕过去了。 /Běnlái wǒ kěyǐ jiù tā de, bùxìng de shì wǒ yě fùle shāng, yūn guòqùle./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Two typos: 付了伤 should be 负了伤, and 晕过期了 (expired) should be 晕过去了 (fainted) with pinyin guòqùle."
  },
  {
    "id": "426fd1017f9c4f7bb83b8233a932467c",
    "lineIndex": 12,
    "before": "付过伤。 /Tāmen zài zhànchǎng shàng dū liúguò xuè, fùguò shāng./",
    "fix": "负过伤。 /Tāmen zài zhànchǎng shàng dōu liúguò xuè, fùguò shāng./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Target word 负过伤 is mistyped as 付过伤, and 都 should be dōu instead of dū."
  },
  {
    "id": "426fd1017f9c4f7bb83b8233a932467c",
    "lineIndex": 15,
    "before": "bị thương khi đánh nhau.",
    "fix": "bị thương khi đánh trận.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "打仗 means fighting in a war/battle, not ordinary brawling (đánh nhau)."
  },
  {
    "id": "426fd1017f9c4f7bb83b8233a932467c",
    "lineIndex": 18,
    "before": "他们身负这种伤，但仍然在顽强的抵抗。 /Tāmen shēn fù zhè zhǒng shāng, dàn réngrán zài wánqiáng de dǐkàng./ Họ chịu loại thương tích này, nhưng họ vẫn ngoan cường chống cự.",
    "fix": "他们身负重伤，但仍然在顽强地抵抗。 /Tāmen shēn fù zhòngshāng, dàn réngrán zài wánqiáng de dǐkàng./ Họ bị trọng thương, nhưng vẫn ngoan cường chống cự.",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Likely typo/mismatch 这种伤 for 重伤 (rule lists 重、轻), and adverbial 的 should be 地 in 顽强地抵抗."
  },
  {
    "id": "426fd1017f9c4f7bb83b8233a932467c",
    "lineIndex": 19,
    "before": "đã bị thương nặng./",
    "fix": "đã bị thương nặng.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray trailing slash after Vietnamese translation."
  },
  {
    "id": "45ed7c54d8094196bc208d7ef719d44d",
    "lineIndex": 10,
    "before": "huī xīndì duì wǒ shuō:“Zhè jiàn shì bù kěnéng chénggōngle./",
    "fix": "huīxīn de duì wǒ shuō: “Zhè jiàn shì bù kěnéng chénggōngle.”/",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Adverbial particle 地 in 灰心地 should be de, not dì; also missing closing quotation mark in pinyin."
  },
  {
    "id": "46b93e2379d54466abf971a112914be8",
    "lineIndex": 18,
    "before": "bīng mā?",
    "fix": "bīng ma?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Question particle 吗 should be neutral tone ma, not mā."
  },
  {
    "id": "46b93e2379d54466abf971a112914be8",
    "lineIndex": 19,
    "before": "那个证滑着冰的人",
    "fix": "那个正滑着冰的人",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character 证 (certificate) instead of 正 (currently/in the middle of)."
  },
  {
    "id": "489edb82086441c181dd865892045083",
    "lineIndex": 13,
    "before": "Mèo còn thích tắm rửa.",
    "fix": "Mèo con thích tắm rửa.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese translation: 小猫 means 'mèo con', not 'mèo còn'."
  },
  {
    "id": "495f03ba17f949b79bcf789e44f62b18",
    "lineIndex": 21,
    "before": "hái hěn zhǎng.",
    "fix": "hái hěn cháng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 长 (long) in 路还很长 is cháng, not zhǎng (grow)."
  },
  {
    "id": "495f03ba17f949b79bcf789e44f62b18",
    "lineIndex": 24,
    "before": "yáo yáohuàng huǎng de.",
    "fix": "yáoyáo huànghuàng de.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Tone error and spacing in 摇摇晃晃: 晃 is huàng, not huǎng."
  },
  {
    "id": "495f03ba17f949b79bcf789e44f62b18",
    "lineIndex": 27,
    "before": "đây là vấn đề lớn đối với xí nghiệp của chúng ta sau này.",
    "fix": "đây là vấn đề lớn về việc xí nghiệp chúng ta sau này sẽ đi theo con đường nào.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Translation omits 走什么路 (what path to take), which is the target grammar insertion being illustrated."
  },
  {
    "id": "495f03ba17f949b79bcf789e44f62b18",
    "lineIndex": 36,
    "before": "měi dàngyè wǎn yīgèrén zǒu zhè tiáo lù shí, wǒ dū hěn hàipà.",
    "fix": "měi dāng yèwǎn yīgèrén zǒu zhè tiáo lù shí, wǒ dōu hěn hàipà.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone errors: 每当夜晚 should be dāng yèwǎn (not dàngyè wǎn) and 都 should be dōu (not dū)."
  },
  {
    "id": "495f03ba17f949b79bcf789e44f62b18",
    "lineIndex": 45,
    "before": "wǒ dū lèi huàile.",
    "fix": "wǒ dōu lèi huàile.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "都 (all/already) should be dōu, not dū."
  },
  {
    "id": "4af0745168be468797393aec56309330",
    "lineIndex": 18,
    "before": "shuì dé tài wǎn",
    "fix": "shuì de tài wǎn",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 in 睡得太晚 should be neutral tone de, not dé."
  },
  {
    "id": "4c6f917363dd4a4fa0dbf26add9f79c0",
    "lineIndex": 16,
    "before": "déliǎo zhòngbìng",
    "fix": "déle zhòngbìng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 得了重病 should be le, not liǎo."
  },
  {
    "id": "4c6f917363dd4a4fa0dbf26add9f79c0",
    "lineIndex": 23,
    "before": "fù fà ér zhù",
    "fix": "fùfā ér zhù",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 发 in 复发 (relapse/recur) is fā, not fà (hair)."
  },
  {
    "id": "4fecc9c53f874fb3a60a69fa69865ca2",
    "lineIndex": 8,
    "before": "dū qù shàngbān.",
    "fix": "dōu qù shàngbān.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "都 should be dōu, not dū."
  },
  {
    "id": "4fecc9c53f874fb3a60a69fa69865ca2",
    "lineIndex": 25,
    "before": "dōu dé shàng wǎn bān.",
    "fix": "dōu děi shàng wǎn bān.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 得 meaning 'must/have to' is děi, not dé."
  },
  {
    "id": "4fecc9c53f874fb3a60a69fa69865ca2",
    "lineIndex": 28,
    "before": "Làm một công việc là sẽ làm ra thêm một công việc khác.",
    "fix": "Làm một ca thì phải làm xong khối lượng công việc của một ca.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslates 上一个班就要干出一个班的活来."
  },
  {
    "id": "4fecc9c53f874fb3a60a69fa69865ca2",
    "lineIndex": 31,
    "before": "bìng dé lìhài",
    "fix": "bìng de lìhài",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 in 病得厉害 should be neutral tone de, not dé. (Also Vietnamese uses 'cô ấy' for 他.)"
  },
  {
    "id": "501c3eb6299442f887f8d8cd667909dc",
    "lineIndex": 21,
    "before": "cậi giận cái gì chứ?",
    "fix": "cậu giận cái gì chứ?",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese translation: 'cậi' -> 'cậu'."
  },
  {
    "id": "501c3eb6299442f887f8d8cd667909dc",
    "lineIndex": 24,
    "before": "/Hǎoduānduān dì, nǐ zěnme yòu shēngqǐ qì láile?/ Ngoan nào, sao em lại tức giận rồi?",
    "fix": "/Hǎoduānduān de, nǐ zěnme yòu shēngqǐ qì láile?/ Đang yên đang lành, sao em lại tức giận nữa rồi?",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "好端端的 means 'for no reason / everything was fine', not 'ngoan nào'; also 的 should be de, not dì."
  },
  {
    "id": "501c3eb6299442f887f8d8cd667909dc",
    "lineIndex": 38,
    "before": "Định ngữ mang tính sửa đổ",
    "fix": "Định ngữ mang tính sửa đổi",
    "severity": "minor",
    "category": "formatting",
    "issue": "Typo in Vietnamese grammar label: 'sửa đổ' -> 'sửa đổi'."
  },
  {
    "id": "519e5e7e18824a3795dececbea210a4b",
    "lineIndex": 4,
    "before": "Sau giờ học buổi chiều hôm đó",
    "fix": "Sau giờ học buổi trưa hôm đó",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "中午 means noon/midday (buổi trưa), not afternoon (buổi chiều)."
  },
  {
    "id": "519e5e7e18824a3795dececbea210a4b",
    "lineIndex": 12,
    "before": "等你下课我们再聊。 /Nǐ xiānjìn jiàoshì shàngkè ba, děng nǐ xiàkè wǒmen zài liáo./",
    "fix": "等你下了课我们再聊。 /Nǐ xiānjìn jiàoshì shàngkè ba, děng nǐ xiàle kè wǒmen zài liáo./",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Section (1) illustrates inserting 了 between 下 and 课, but the example omits 了."
  },
  {
    "id": "519e5e7e18824a3795dececbea210a4b",
    "lineIndex": 15,
    "before": "Một lớp học mà bọn trẻ không muốn tham gia đang diễn ra trong lớp học của tòa nhà chính.",
    "fix": "Một tiết học mà bọn trẻ không muốn tan đang diễn ra tại phòng học tòa nhà chính.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Reverses the meaning of 不愿意下的课 (a class so engaging kids don't want it to end)."
  },
  {
    "id": "59adaf9d995a4b9e99ffbbe47b5eb726",
    "lineIndex": 11,
    "before": "- 大家都宣誓，签了名。 /Dàjiā dōu xuānshì, qiānle míng./ Mọi người đã tuyên thệ và ký tên.",
    "fix": "- 大家都宣了誓，签了名。 /Dàjiā dōu xuānle shì, qiānle míng./ Mọi người đều đã tuyên thệ và ký tên.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Section (1) illustrates inserting 过/了 inside 宣誓, but 宣誓 is not split here."
  },
  {
    "id": "59adaf9d995a4b9e99ffbbe47b5eb726",
    "lineIndex": 12,
    "before": "- 我们宣誓，一定要完成任务。 /Wǒmen xuānshì, yīdìng yào wánchéng rènwù./ Chúng tôi thề rằng chúng tôi phải hoàn thành nhiệm vụ.",
    "fix": "- 我们宣过誓，一定要完成任务。 /Wǒmen xuānguò shì, yīdìng yào wánchéng rènwù./ Chúng tôi đã từng tuyên thệ, nhất định phải hoàn thành nhiệm vụ.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Section (1) illustrates inserting 过/了 inside 宣誓, but neither appears in this example."
  },
  {
    "id": "5a84f11f414f4e8bb104fce025fd709b",
    "lineIndex": 4,
    "before": "giảm 10%/",
    "fix": "giảm 10%.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray trailing slash instead of period at end of translation."
  },
  {
    "id": "5a84f11f414f4e8bb104fce025fd709b",
    "lineIndex": 7,
    "before": "vả sản lượng giảm sút.",
    "fix": "và gây giảm sản lượng.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese translation: 'vả' -> 'và'."
  },
  {
    "id": "5accb5e26aa34816a17cb13e0dedb634",
    "lineIndex": 4,
    "before": "hào xuéshēng, měi táng kè dōu rènzhēn dì tīngjiǎng.",
    "fix": "hǎo xuéshēng, měi táng kè dōu rènzhēn de tīngjiǎng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone errors: 好学生 should be hǎo (not hào), and adverbial 地 should be de (not dì)."
  },
  {
    "id": "5accb5e26aa34816a17cb13e0dedb634",
    "lineIndex": 7,
    "before": "/Tā shìgè hào xuéshēng, měi táng kè dōu rènzhēn dì tīngjiǎng./",
    "fix": "/Zhè cì yántǎohuì shàng, tīngjiǎng de rén dōu shì xiē dàxuéshēng./",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Pinyin is copy-pasted from the previous example (line 4) and does not match the Chinese sentence at all."
  },
  {
    "id": "680c2e88f0cd45e28212bce628e49f61",
    "lineIndex": 17,
    "before": "我知道他撒了慌，因为每次撒谎他都会脸红。 /Wǒ zhīdào tā sāle huāng, yīnwèi měi cì sāhuǎng tā dūhuì liǎnhóng./",
    "fix": "我知道他撒了谎，因为每次撒谎他都会脸红。 /Wǒ zhīdào tā sāle huǎng, yīnwèi měi cì sāhuǎng tā dōu huì liǎnhóng./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Target character 谎 (lie) is mistyped as 慌 (panic) with wrong pinyin huāng; also 都 should be dōu, not dū."
  },
  {
    "id": "680c2e88f0cd45e28212bce628e49f61",
    "lineIndex": 20,
    "before": "wèi liǎo bù chūmài",
    "fix": "wèile bù chūmài",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "了 in 为了 should be neutral tone le, not liǎo."
  },
  {
    "id": "680c2e88f0cd45e28212bce628e49f61",
    "lineIndex": 23,
    "before": "Tā juédé sā",
    "fix": "Tā juéde sā",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "得 in 觉得 should be neutral tone de, not dé."
  },
  {
    "id": "680c2e88f0cd45e28212bce628e49f61",
    "lineIndex": 38,
    "before": "他在警察面前撒了谎，人家问什么他就会老老实实答什么。 /Tā zài jǐngchá miànqián sāle huǎng, rénjiā wèn shénme tā jiù huì lǎo lǎoshí shí dá shénme./ Anh ta nói dối trước mặt cảnh sát, người ta hỏi gì anh ta đều thành thật trả lời.",
    "fix": "他在警察面前撒不了谎，人家问什么他就会老老实实答什么。 /Tā zài jǐngchá miànqián sā bùliǎo huǎng, rénjiā wèn shénme tā jiù huì lǎolǎoshíshí dá shénme./ Anh ta không thể nói dối trước mặt cảnh sát, người ta hỏi gì anh ta đều thành thật trả lời.",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Missing 不: section (8) is for potential complement 不了、得了, and 撒了谎 contradicts the second clause (answering honestly)."
  },
  {
    "id": "680c2e88f0cd45e28212bce628e49f61",
    "lineIndex": 42,
    "before": "bú shūfú",
    "fix": "bù shūfu",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Tone sandhi error: 不 stays 4th tone bù before 1st tone shū (not bú)."
  },
  {
    "id": "6ab3795127654ef28ac14bb4dd52fd91",
    "lineIndex": 4,
    "before": "Lúc đến chỗ đó thì ăn cơm còn chưa biết là ăn món gì.",
    "fix": "Thời trước kia, việc ăn cơm còn chẳng dám bàn đến chuyện ăn món gì.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslates 过去那时候 (in the past) as 'Lúc đến chỗ đó' (when arriving there)."
  },
  {
    "id": "6c4b811c76824947b2a651359ca18126",
    "lineIndex": 11,
    "before": "学生大都开了学，地里的的活也多了起来。 /Guòle nián, xuéshēng dàdū kāile xué, dì li de de huó yě duōle qǐlái/ Qua năm mới, học sinh đã quay trở lại trường học, nơi đây đã bắt đầu náo nhiệt trở lại.",
    "fix": "学生大都开了学，地里的活也多了起来。 /Guòle nián, xuéshēng dàdōu kāile xué, dì li de huó yě duōle qǐlái./ Qua năm mới, phần lớn học sinh đều đã nhập học, công việc đồng áng cũng nhiều lên.",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Duplicated 的 in 地里的的活, wrong pinyin dàdū (should be dàdōu), and mistranslated second clause ('náo nhiệt trở lại' instead of 'công việc đồng áng cũng nhiều lên')."
  },
  {
    "id": "6cfc21eefa5b40338d5873e7197213f5",
    "lineIndex": 7,
    "before": "jiàng zài jīnnián",
    "fix": "jiāng zài jīnnián",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 将 meaning 'will/shall' is jiāng, not jiàng (general/fall)."
  },
  {
    "id": "816e93988fbf46ed87e8d2dc8f387dda",
    "lineIndex": 18,
    "before": "jīng lì liǎo wúshù",
    "fix": "jīnglìle wúshù",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 经历了 should be neutral tone le, not liǎo."
  },
  {
    "id": "816e93988fbf46ed87e8d2dc8f387dda",
    "lineIndex": 21,
    "before": "你还但什么心呀？ /Jiù zhème yī jiàn xiǎoshìr, nǐ hái dàn shénme xīn ya?/",
    "fix": "你还担什么心呀？ /Jiù zhème yī jiàn xiǎoshìr, nǐ hái dān shénme xīn ya?/",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Target character 担 (carry/worry) is mistyped as 但 (but) with wrong pinyin dàn."
  },
  {
    "id": "816e93988fbf46ed87e8d2dc8f387dda",
    "lineIndex": 24,
    "before": "dān jǐnle xīn.",
    "fix": "dān jìnle xīn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 尽 in 担尽了心 (exhaust all) is jìn, not jǐn (limit/as much as possible)."
  },
  {
    "id": "8314a46bb8a34a76a792bdb2387e9dde",
    "lineIndex": 10,
    "before": "Wǒ dé xiān bànlǐ",
    "fix": "Wǒ děi xiān bànlǐ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 得 meaning 'must/have to' is děi, not dé."
  },
  {
    "id": "8314a46bb8a34a76a792bdb2387e9dde",
    "lineIndex": 14,
    "before": "là đủ./",
    "fix": "là đủ.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray trailing slash after Vietnamese translation."
  },
  {
    "id": "8314a46bb8a34a76a792bdb2387e9dde",
    "lineIndex": 17,
    "before": "tā dé kāidāo.",
    "fix": "tā děi kāidāo.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 得 meaning 'must/have to' is děi, not dé."
  },
  {
    "id": "83fdbfd11e454d8088a444f0760b1aaa",
    "lineIndex": 14,
    "before": "mǎi dé shūxīn, mǎi dé fàngxīn.",
    "fix": "mǎi de shūxīn, mǎi de fàngxīn.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 should be neutral tone de, not dé (twice)."
  },
  {
    "id": "83fdbfd11e454d8088a444f0760b1aaa",
    "lineIndex": 25,
    "before": "(4) Bổ ngữ khả năng: 可不，得不",
    "fix": "(4) Bổ ngữ khả năng: 不下、得下",
    "severity": "critical",
    "category": "grammar_rule",
    "issue": "Garbled/nonsense grammar formula 可不，得不; should be 不下、得下 (as illustrated by 放不下心)."
  },
  {
    "id": "8413f03a5b684bdaa60f1791975f00c0",
    "lineIndex": 11,
    "before": "mười mấy năm",
    "fix": "mười năm",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "十年 means 'ten years' (mười năm), not 'over ten years' (mười mấy năm)."
  },
  {
    "id": "85029d3cf7554341880f592fd033e6e7",
    "lineIndex": 8,
    "before": "分三批晕倒灾区 /Zhèxiē wùzī jiāngfēn sānpī yūndǎo zāiqū/",
    "fix": "分三批运到灾区。 /Zhèxiē wùzī jiāng fēn sān pī yùndào zāiqū./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "OCR typo: 晕倒 (faint/pass out, yūndǎo) instead of 运到 (transport to, yùndào)."
  },
  {
    "id": "8832065e9ea44422b3e1bc81d937bc67",
    "lineIndex": 25,
    "before": "wǒ dū juédé hěn lèi.",
    "fix": "wǒ dōu juéde hěn lèi.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "都 should be dōu (not dū) and 得 in 觉得 should be neutral tone de (not dé)."
  },
  {
    "id": "891dde6b32d34fa6bfa6cec59ec7dd29",
    "lineIndex": 23,
    "before": "tôi muốn đổi ca gác.",
    "fix": "tôi muốn đứng gác thêm một ca nữa.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslates 再站一班岗 (stand one more guard shift) as 'đổi ca gác' (swap shifts)."
  },
  {
    "id": "89526321148d49e4907f9924f17eafbf",
    "lineIndex": 4,
    "before": "khiến tôi không thể thoát khỏi đám đông.",
    "fix": "khiến tôi không còn đường lui / vô cùng khó xử trước mọi người.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Literal mistranslation of 在众人面前没办法下台 (unable to save face / back down gracefully in front of everyone)."
  },
  {
    "id": "8a3fb7cdd65844a3905b73d56c45fc76",
    "lineIndex": 10,
    "before": "jiéhūn dì nà yītiān",
    "fix": "jiéhūn de nà yītiān",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 should be neutral tone de, not dì."
  },
  {
    "id": "8b326f66b1724e8e8b81f1210a913ecc",
    "lineIndex": 4,
    "before": "Shàngkè jiù dé yǒu",
    "fix": "Shàngkè jiù děi yǒu",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 得 meaning 'must/should' is děi, not dé."
  },
  {
    "id": "8b326f66b1724e8e8b81f1210a913ecc",
    "lineIndex": 21,
    "before": "rất hiệu quả.",
    "fix": "rất không hiệu quả.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Opposite meaning: 很不好 is translated as 'rất hiệu quả' (very effective), dropping the negation."
  },
  {
    "id": "8b326f66b1724e8e8b81f1210a913ecc",
    "lineIndex": 25,
    "before": "英语/ 听了… …",
    "fix": "英语 / 听力……",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Typo 听了 (heard) instead of 听力 (listening comprehension), as used in the example 汉语听力课."
  },
  {
    "id": "8b326f66b1724e8e8b81f1210a913ecc",
    "lineIndex": 28,
    "before": "英语 / 听了… …",
    "fix": "英语 / 听力……",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Typo 听了 instead of 听力, matching 汉语听力课 in the example."
  },
  {
    "id": "8fbabfaf546a4cbaa65af38811ac9fc7",
    "lineIndex": 4,
    "before": "gèng dà de fǎ zhǎn.",
    "fix": "gèng dà de fāzhǎn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Tone error: 发 in 发展 is fā, not fǎ."
  },
  {
    "id": "93592605e84b48cdb50d5859e6826417",
    "lineIndex": 7,
    "before": "là giờ giưới nghiêm.",
    "fix": "là giờ giới nghiêm.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese translation: 'giưới nghiêm' -> 'giới nghiêm'."
  },
  {
    "id": "93592605e84b48cdb50d5859e6826417",
    "lineIndex": 13,
    "before": "rào háng zhǔnbèi.",
    "fix": "ràoxíng zhǔnbèi.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 行 in 绕行 (detour) is xíng, not háng."
  },
  {
    "id": "955186a624e845d79374b776e3d06fc4",
    "lineIndex": 4,
    "before": "yǒngjiǔ dì bǎoliú",
    "fix": "yǒngjiǔ de bǎoliú",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Adverbial particle 地 in 永久地 should be de, not dì."
  },
  {
    "id": "955186a624e845d79374b776e3d06fc4",
    "lineIndex": 15,
    "before": "zhǎngdé hěn hǎokàn",
    "fix": "zhǎng de hěn hǎokàn",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 in 长得 should be de, not dé."
  },
  {
    "id": "955186a624e845d79374b776e3d06fc4",
    "lineIndex": 19,
    "before": "zhào le xiāng,",
    "fix": "zhàole xiàng,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Target word 相 (photo) is xiàng (4th tone), not xiāng (1st tone)."
  },
  {
    "id": "955186a624e845d79374b776e3d06fc4",
    "lineIndex": 20,
    "before": "zhàoguò xiāng le.",
    "fix": "zhàoguò xiàng le.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Target word 相 (photo) is xiàng, not xiāng."
  },
  {
    "id": "955186a624e845d79374b776e3d06fc4",
    "lineIndex": 23,
    "before": "lǐzhào de xiāng, wǒ jīntiān xǐchūlái le, měi yīzhāng dōu zhàodé tèbié hǎo.",
    "fix": "lǐ zhào de xiàng, wǒ jīntiān xǐchūlái le, měi yī zhāng dōu zhào de tèbié hǎo.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Target word 相 is xiàng (not xiāng), and complement 得 should be de (not dé)."
  },
  {
    "id": "955186a624e845d79374b776e3d06fc4",
    "lineIndex": 26,
    "before": "zhàowán xiāngzài chīfàn.",
    "fix": "zhào wán xiàng zài chīfàn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Target word 相 is xiàng (not xiāng); spacing should separate xiàng and zài."
  },
  {
    "id": "955186a624e845d79374b776e3d06fc4",
    "lineIndex": 29,
    "before": "jìniàn xiāngqù le.",
    "fix": "jìniàn xiàng qù le.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Target word 相 is xiàng, not xiāng."
  },
  {
    "id": "955186a624e845d79374b776e3d06fc4",
    "lineIndex": 32,
    "before": "zhèzhāng xiāngshí,",
    "fix": "zhè zhāng xiàng shí,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Target word 相 is xiàng, not xiāng."
  },
  {
    "id": "955186a624e845d79374b776e3d06fc4",
    "lineIndex": 35,
    "before": "zhàogè xiāng ba.",
    "fix": "zhào gè xiàng ba.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Target word 相 is xiàng, not xiāng."
  },
  {
    "id": "955186a624e845d79374b776e3d06fc4",
    "lineIndex": 36,
    "before": "zhàozhāng xiāng ba.",
    "fix": "zhào zhāng xiàng ba.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Target word 相 is xiàng, not xiāng."
  },
  {
    "id": "955186a624e845d79374b776e3d06fc4",
    "lineIndex": 37,
    "before": "jǐzhāng xiāng.",
    "fix": "jǐ zhāng xiàng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Target word 相 is xiàng, not xiāng."
  },
  {
    "id": "9a12e1adecb444a390b562c7844361cf",
    "lineIndex": 10,
    "before": "Đôi bản trẻ ấy",
    "fix": "Đôi bạn trẻ ấy",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese translation: 'bản trẻ' -> 'bạn trẻ'."
  },
  {
    "id": "9a12e1adecb444a390b562c7844361cf",
    "lineIndex": 23,
    "before": "一次 / 两层……",
    "fix": "一次 / 两次……",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character 层 (floor/layer) instead of 次 (time/occurrence)."
  },
  {
    "id": "9ac32cd1b5874492b7cd0fb0fdd8ebbf",
    "lineIndex": 14,
    "before": "Nếu cậu chỉ muốn làm sếp của chính mình,",
    "fix": "Nếu cậu chỉ nghĩ đến việc làm quan vì bản thân mình,",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslates 为了自己当官 (seeking office for one's own benefit) as 'làm sếp của chính mình' (be your own boss)."
  },
  {
    "id": "9b03b5a55f404c65bd5629bcc546cad7",
    "lineIndex": 7,
    "before": "fǎ bìng lǜ hěn gāo.",
    "fix": "fābìnglǜ hěn gāo.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Tone error on target character 发 in 发病率: fā, not fǎ."
  },
  {
    "id": "9b03b5a55f404c65bd5629bcc546cad7",
    "lineIndex": 21,
    "before": "(了 / 或+)一次、几次……",
    "fix": "(了 / 过+)一次、几次……",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Typo 或 (or) instead of aspect particle 过."
  },
  {
    "id": "9b03b5a55f404c65bd5629bcc546cad7",
    "lineIndex": 23,
    "before": "dū yào fā yīcì bìng.",
    "fix": "dōu yào fā yīcì bìng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "都 should be dōu, not dū."
  },
  {
    "id": "2636afd311f647a2b67efc5d8d43e3e4",
    "lineIndex": 4,
    "before": "一件的事。 /Guònián hǎo! Guònián shì zhōngguó rén shēnghuó zhōng de yī jiàn de shì./ Chúc mừng năm !",
    "fix": "一件大事。 /Guònián hǎo! Guònián shì zhōngguó rén shēnghuó zhōng de yī jiàn dà shì./ Chúc mừng năm mới!",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character 的 instead of 大 in 一件大事, and missing 'mới' in 'Chúc mừng năm mới!'."
  },
  {
    "id": "2636afd311f647a2b67efc5d8d43e3e4",
    "lineIndex": 15,
    "before": "(1) Trợ từ động thái: 的",
    "fix": "(1) Trợ từ kết cấu: 的",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "的 is a structural particle (trợ từ kết cấu), not an aspect particle (trợ từ động thái)."
  },
  {
    "id": "2636afd311f647a2b67efc5d8d43e3e4",
    "lineIndex": 20,
    "before": "农村们打算欢欢喜喜过(一)个年。 /Nóngcūnmen",
    "fix": "农民们打算欢欢喜喜过(一)个年。 /Nóngmínmen",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong word 农村们 (villages) instead of 农民们 (farmers), matching the Vietnamese translation."
  },
  {
    "id": "2b18e74248a1438bb76023ad6f3b0349",
    "lineIndex": 14,
    "before": "qióng dé hěn,",
    "fix": "qióng de hěn,",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 in 穷得很 should be neutral tone de, not dé."
  },
  {
    "id": "2c6671552fd74285b0fe98fd578bffc0",
    "lineIndex": 4,
    "before": "gèrén fà zhǎn guàgōule",
    "fix": "gèrén fāzhǎn guàgōule",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Tone error: 发 in 发展 is fā, not fà."
  },
  {
    "id": "2c6671552fd74285b0fe98fd578bffc0",
    "lineIndex": 8,
    "before": "到哪里做推销去了。 /Tāmen shì tóng shēnzhèn de yījiā gōngsī guàle gōu, dào nǎlǐ zuò tuīxiāo qùle./",
    "fix": "到那里做推销去了。 /Tāmen shì tóng shēnzhèn de yījiā gōngsī guàle gōu, dào nàlǐ zuò tuīxiāo qùle./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character 哪里 (where, nǎlǐ) instead of 那里 (there, nàlǐ)."
  },
  {
    "id": "2c6671552fd74285b0fe98fd578bffc0",
    "lineIndex": 14,
    "before": "一是学艺，而是跟吴老板挂个钩。 /Tā lái zhèlǐ de mùdì yī shì xué yì, ér shì gēn wú lǎobǎn guà gè gōu./",
    "fix": "一是学艺，二是跟吴老板挂个钩。 /Tā lái zhèlǐ de mùdì yī shì xué yì, èr shì gēn wú lǎobǎn guà gè gōu./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character 而是 (but rather) instead of 二是 (secondly), matching 一是……二是……."
  },
  {
    "id": "2c6671552fd74285b0fe98fd578bffc0",
    "lineIndex": 23,
    "before": "xiǎndé gèng zhòngdàle.",
    "fix": "xiǎnde gèng zhòngdàle.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "得 in 显得 should be neutral tone de, not dé."
  },
  {
    "id": "2e33ae8d0f73478a97a6a5f1432249e7",
    "lineIndex": 17,
    "before": "附贈",
    "fix": "附赠",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Traditional character 贈 mixed into simplified Chinese sentence."
  },
  {
    "id": "2e33ae8d0f73478a97a6a5f1432249e7",
    "lineIndex": 18,
    "before": "(3) Bổ ngữ kết quả (+ Số từ):",
    "fix": "(3) Bổ ngữ kết quả (+ Số từ): 成 (+ 一)",
    "severity": "minor",
    "category": "missing_field",
    "issue": "Missing inserted word specification after colon."
  },
  {
    "id": "2f4bee96af094fa381957d715735e5c9",
    "lineIndex": 4,
    "before": "là vinh quanh.",
    "fix": "là vinh quang.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese translation: 'vinh quanh' -> 'vinh quang'."
  },
  {
    "id": "2f4bee96af094fa381957d715735e5c9",
    "lineIndex": 16,
    "before": "(1) Trợ từ động ：了、过",
    "fix": "(1) Trợ từ động thái: 了、过",
    "severity": "minor",
    "category": "missing_field",
    "issue": "Missing 'thái' in 'Trợ từ động thái'."
  },
  {
    "id": "31ac982f81e24321827612bd9e545010",
    "lineIndex": 14,
    "before": "带了三年业了。 /Cóng bìyè dào xiànzài, wǒ yǐjīng dàile sān nián yèle./",
    "fix": "待了三年业了。 /Cóng bìyè dào xiànzài, wǒ yǐjīng dàile sān nián yèle./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Target character 待 (wait) is mistyped as 带 (bring/lead)."
  },
  {
    "id": "37984877f1b041ca83dfe99efd1485d7",
    "lineIndex": 17,
    "before": "fēikuài dì chuānyī",
    "fix": "fēikuài de chuānyī",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Adverbial particle 地 in 飞快地 should be de, not dì."
  },
  {
    "id": "37984877f1b041ca83dfe99efd1485d7",
    "lineIndex": 18,
    "before": "dōu juédé xīnqí.",
    "fix": "dōu juéde xīnqí.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "得 in 觉得 should be neutral tone de, not dé."
  },
  {
    "id": "37baf314de2d4da4b44fad8bc180dfc7",
    "lineIndex": 4,
    "before": "yě dū gēnzhe",
    "fix": "yě dōu gēnzhe",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "都 should be dōu, not dū."
  },
  {
    "id": "37baf314de2d4da4b44fad8bc180dfc7",
    "lineIndex": 29,
    "before": "/Tā zhān jǐnle guāng, nánguài zhème kāixīn./ Anh ta được hưởng lại,",
    "fix": "/Tā zhān jìnle guāng, nánguài zhème kāixīn./ Anh ta được hưởng hết lợi,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error 尽 should be jìnle (not jǐnle), and Vietnamese typo 'hưởng lại' should be 'hưởng hết lợi'."
  },
  {
    "id": "37baf314de2d4da4b44fad8bc180dfc7",
    "lineIndex": 32,
    "before": "zhān jǐnle xiǎo wáng de guāng.",
    "fix": "zhān jìnle xiǎo wáng de guāng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 尽 in 沾尽了 should be jìn, not jǐn."
  },
  {
    "id": "6d1e0a56975747ae82c1fec5f40dba40",
    "lineIndex": 18,
    "before": "她证化着妆时",
    "fix": "她正化着妆时",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character 证 (certificate) instead of 正 (currently/in the process of)."
  },
  {
    "id": "6d1e0a56975747ae82c1fec5f40dba40",
    "lineIndex": 19,
    "before": "jīngxīn dì huàguò zhuāng.",
    "fix": "jīngxīn de huàguò zhuāng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Adverbial particle 地 in 精心地 should be de, not dì."
  },
  {
    "id": "6eb0f04cc2ee445da783b2dfbc5f549a",
    "lineIndex": 24,
    "before": "nǐ dé xiān fā",
    "fix": "nǐ děi xiān fā",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 得 meaning 'must/have to' is děi, not dé."
  },
  {
    "id": "70e5010972544a199f4f17ffff594d0a",
    "lineIndex": 20,
    "before": "wǒ dōu jìdé, suǒyǐ zhè cì wǒ dé bāng tā",
    "fix": "wǒ dōu jìde, suǒyǐ zhè cì wǒ děi bāng tā",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone errors: 记得 is jìde (not jìdé) and 得 meaning 'must' is děi (not dé)."
  },
  {
    "id": "70e5010972544a199f4f17ffff594d0a",
    "lineIndex": 23,
    "before": "bāng dé shàng máng.",
    "fix": "bāng de shàng máng.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Potential complement particle 得 in 帮得上 should be neutral tone de, not dé."
  },
  {
    "id": "70e5010972544a199f4f17ffff594d0a",
    "lineIndex": 54,
    "before": "đã giúp anh ta một .",
    "fix": "đã vô tình gây rắc rối / làm hỏng việc của anh ta.",
    "severity": "major",
    "category": "missing_vi",
    "issue": "Truncated Vietnamese translation missing the meaning of 帮倒忙 (make things worse while trying to help)."
  },
  {
    "id": "7106f1b20bc3469d89826bd887c03e76",
    "lineIndex": 4,
    "before": "我们去老师拜年吧。 /Wǒmen qù lǎoshī bàinián ba./",
    "fix": "我们去给老师拜年吧。 /Wǒmen qù gěi lǎoshī bàinián ba./",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Missing preposition 给 (or 家) before 老师: separable verb 拜年 cannot take a person directly as 去老师拜年."
  },
  {
    "id": "7106f1b20bc3469d89826bd887c03e76",
    "lineIndex": 13,
    "before": "Chúc Tết là là một trong",
    "fix": "Chúc Tết là một trong",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Duplicated word 'là là' in Vietnamese translation."
  },
  {
    "id": "7330158ebc2e44c089ccb48c0779ab7b",
    "lineIndex": 7,
    "before": "cái thói không chịu thua kém đó của bố con!",
    "fix": "cái tính kém cỏi / không nên thân đó của bố con!",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Opposite meaning: 不争气 means 'good-for-nothing / lacking drive', not 'không chịu thua kém'."
  },
  {
    "id": "7330158ebc2e44c089ccb48c0779ab7b",
    "lineIndex": 14,
    "before": "dào zhāo shù,",
    "fix": "dàozhe shǔ,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Double polyphone error in 倒着数: 着 is neutral tone zhe (not zhāo), and 数 (count) is shǔ (not shù)."
  },
  {
    "id": "7584a1e5da824a70a4b7dcbaf0fc3458",
    "lineIndex": 7,
    "before": "yínháng xíng cháng xínghuì",
    "fix": "yínháng hángzhǎng xínghuì",
    "severity": "critical",
    "category": "pinyin_tone",
    "issue": "Double polyphone error in 行长 (bank president): hángzhǎng, not xíng cháng."
  },
  {
    "id": "7584a1e5da824a70a4b7dcbaf0fc3458",
    "lineIndex": 8,
    "before": "xiàng shì cháng xínghuì",
    "fix": "xiàng shìzhǎng xínghuì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error in 市长 (mayor): zhǎng, not cháng."
  },
  {
    "id": "7584a1e5da824a70a4b7dcbaf0fc3458",
    "lineIndex": 11,
    "before": "行賄",
    "fix": "行贿",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Traditional character 賄 mixed into simplified Chinese sentence."
  },
  {
    "id": "7584a1e5da824a70a4b7dcbaf0fc3458",
    "lineIndex": 16,
    "before": "wèishēng jú jú cháng xíngguò huì.",
    "fix": "wèishēngjú júzhǎng xíngguò huì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error in 局长 (bureau chief): zhǎng, not cháng."
  },
  {
    "id": "7584a1e5da824a70a4b7dcbaf0fc3458",
    "lineIndex": 22,
    "before": "bàn dé shùnlì xiē.",
    "fix": "bàn de shùnlì xiē.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 in 办得 should be neutral tone de, not dé."
  },
  {
    "id": "7685e99b4cd9498e96b1bc3f7afb2bd6",
    "lineIndex": 10,
    "before": "shājùn xiāodú dí zuòyòng.",
    "fix": "shājūn xiāodú de zuòyòng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Standard PRC pinyin for 杀菌 is shājūn (not shājùn), and 的 should be de (not dí)."
  },
  {
    "id": "7685e99b4cd9498e96b1bc3f7afb2bd6",
    "lineIndex": 14,
    "before": "dìngqí xiāodú.",
    "fix": "dìngqī xiāodú.",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Standard PRC pinyin for 定期 is dìngqī (1st tone), not dìngqí."
  },
  {
    "id": "7685e99b4cd9498e96b1bc3f7afb2bd6",
    "lineIndex": 19,
    "before": "xiāoguò dú dí xì shāzi./ Những đồ vật chìm bị phủ cát đã được khử trùng.",
    "fix": "xiāoguò dú de xì shāzi./ Dưới đáy hộp trải cát mịn đã được khử trùng.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong pinyin dí (should be de) and badly mistranslates 箱底铺着消过毒的细沙子 as 'những đồ vật chìm bị phủ cát'."
  },
  {
    "id": "7685e99b4cd9498e96b1bc3f7afb2bd6",
    "lineIndex": 20,
    "before": "sát trùng da bằng nước.",
    "fix": "sát trùng da bằng dung dịch thuốc.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "药水 means medicated solution/liquid medicine, not plain water (nước)."
  },
  {
    "id": "7914a24f2f294bae8b96546fc8186511",
    "lineIndex": 4,
    "before": "gōngsī de fǎ zhǎn yǒu",
    "fix": "gōngsī de fāzhǎn yǒu",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Tone error: 发 in 发展 is fā, not fǎ."
  },
  {
    "id": "7914a24f2f294bae8b96546fc8186511",
    "lineIndex": 7,
    "before": "của ngày 30 tháng 10.",
    "fix": "vào ngày 30 tháng 10.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese preposition: 'của ngày 30' -> 'vào ngày 30'."
  },
  {
    "id": "7ef4f6918855471daecd305819e68cb7",
    "lineIndex": 4,
    "before": "liú zhǎng fā de nánrén",
    "fix": "liú chángfà de nánrén",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Double polyphone error in 长发 (long hair): chángfà, not zhǎng fā."
  },
  {
    "id": "803d0e31db0f47179690a2c80694ca58",
    "lineIndex": 22,
    "before": "- 他十八岁的时候得过一场病。/Tā shíbā suì de shíhòu déguò yī chǎng bìng./",
    "fix": "- 他十八岁的时候得过一场病。 /Tā shíbā suì de shíhòu déguò yī chǎng bìng./ Năm mười tám tuổi, anh ấy đã từng mắc một trận bệnh.",
    "severity": "major",
    "category": "missing_vi",
    "issue": "Completely missing Vietnamese translation after /pinyin/."
  },
  {
    "id": "1b4a6bf5e00d45a98064ed65ab5932d4",
    "lineIndex": 18,
    "before": "把我提醒了。 /Tā tǎng zài chuángshàng, túrán fānle gè shēn, bǎ wǒ tíxǐngle./",
    "fix": "把我惊醒了。 /Tā tǎng zài chuángshàng, túrán fānle gè shēn, bǎ wǒ jīngxǐngle./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong word 提醒 (remind) instead of 惊醒/吵醒 (wake someone up), contradicting the Vietnamese translation."
  },
  {
    "id": "1b4a6bf5e00d45a98064ed65ab5932d4",
    "lineIndex": 19,
    "before": "(7) Trợ từ động thái + Bổ ngữ động lượng:",
    "fix": "(3) Trợ từ động thái + Bổ ngữ động lượng:",
    "severity": "minor",
    "category": "formatting",
    "issue": "Section numbering jumps from (2) directly to (7)."
  },
  {
    "id": "1b4a6bf5e00d45a98064ed65ab5932d4",
    "lineIndex": 21,
    "before": "干脆做起来看书了。 /Tā fānle jǐ cì shēn yě shuì bùzháo, gāncuì zuò qǐlái kànshūle./",
    "fix": "干脆坐起来看书了。 /Tā fānle jǐ cì shēn yě shuì bùzháo, gāncuì zuò qǐlái kànshūle./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character 做 (do/make) instead of 坐 (sit up)."
  },
  {
    "id": "1b6ef1a2f60045caa424eb608bb30f6e",
    "lineIndex": 5,
    "before": "bié zhāo liáng le.",
    "fix": "bié zháoliáng le.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 着凉: zháoliáng, not zhāo liáng."
  },
  {
    "id": "1b6ef1a2f60045caa424eb608bb30f6e",
    "lineIndex": 12,
    "before": "shēntǐzhele liáng.",
    "fix": "shēntǐ zháole liáng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 着了凉: zháole, not zhele."
  },
  {
    "id": "1b6ef1a2f60045caa424eb608bb30f6e",
    "lineIndex": 15,
    "before": "zhuó diǎn er liáng jiù gǎnmàole./ Sức khoẻ của tiểu Vương không tốt,",
    "fix": "zháo diǎnr liáng jiù gǎnmàole./ Sức khoẻ của Tiểu Ngọc không tốt,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 着 (zháo, not zhuó), and 小玉 is mistranslated as 'tiểu Vương' instead of 'Tiểu Ngọc'."
  },
  {
    "id": "1ba1414854b74bae83c52e46b0e4fe55",
    "lineIndex": 8,
    "before": "gànle bēi,",
    "fix": "gānle bēi,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 干杯 (empty the glass): gān (1st tone), not gàn (4th tone, do/work)."
  },
  {
    "id": "1ba1414854b74bae83c52e46b0e4fe55",
    "lineIndex": 11,
    "before": "gàn yībēi!",
    "fix": "gān yībēi!",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 干: gān, not gàn."
  },
  {
    "id": "1ba1414854b74bae83c52e46b0e4fe55",
    "lineIndex": 12,
    "before": "gàn sān bēi,",
    "fix": "gān sān bēi,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 干: gān, not gàn."
  },
  {
    "id": "1ba1414854b74bae83c52e46b0e4fe55",
    "lineIndex": 15,
    "before": "gànle dì yī bēi,",
    "fix": "gānle dì yī bēi,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 干: gān, not gàn."
  },
  {
    "id": "1ba1414854b74bae83c52e46b0e4fe55",
    "lineIndex": 18,
    "before": "gàn wán dì sān bēi,",
    "fix": "gān wán dì sān bēi,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 干: gān, not gàn."
  },
  {
    "id": "1ba1414854b74bae83c52e46b0e4fe55",
    "lineIndex": 21,
    "before": "gàn shàng yībēi!",
    "fix": "gān shàng yībēi!",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 干: gān, not gàn."
  },
  {
    "id": "1ba1414854b74bae83c52e46b0e4fe55",
    "lineIndex": 24,
    "before": "Gàn wán zhè bēi",
    "fix": "Gān wán zhè bēi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 干: gān, not gàn."
  },
  {
    "id": "1ba1414854b74bae83c52e46b0e4fe55",
    "lineIndex": 25,
    "before": "Định ngữ mang tính xác :",
    "fix": "Định ngữ mang tính xác định:",
    "severity": "minor",
    "category": "formatting",
    "issue": "Missing 'định' in grammar label."
  },
  {
    "id": "1ba1414854b74bae83c52e46b0e4fe55",
    "lineIndex": 27,
    "before": "Gànle zhè bēi",
    "fix": "Gānle zhè bēi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 干: gān, not gàn."
  },
  {
    "id": "1c7bdb0d57474b979f2e4864f73f2943",
    "lineIndex": 28,
    "before": "Tôi đi đăng lý trước",
    "fix": "Tôi đi đăng ký trước",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese translation: 'đăng lý' -> 'đăng ký'."
  },
  {
    "id": "1cc197efeda44f699106412a0f68a48a",
    "lineIndex": 14,
    "before": "xué jiào zhèngshì kāile kè./ Ngày 1 tháng 9, trườngng sẽ chính thức khai giảng.",
    "fix": "xuéxiào zhèngshì kāile kè./ Ngày 1 tháng 9, trường sẽ chính thức khai giảng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 学校 is xuéxiào (not xué jiào); also Vietnamese typo 'trườngng'."
  },
  {
    "id": "22ed96792a784c9bbab94823810405b5",
    "lineIndex": 14,
    "before": "biàn dé gèngjiā",
    "fix": "biàn de gèngjiā",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 in 变得 should be neutral tone de, not dé."
  },
  {
    "id": "22ed96792a784c9bbab94823810405b5",
    "lineIndex": 20,
    "before": "不是容易，即要照顾老的，又要照顾小的。 /Dāng zhège jiā kě zhēn bùshì róngyì, jí yào zhàogù",
    "fix": "不容易，既要照顾老的，又要照顾小的。 /Dāng zhège jiā kě zhēn bù róngyì, jì yào zhàogù",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character 即 (immediately, jí) instead of 既 (both...and, jì) in 既要……又要……, and 不是容易 should be 不容易."
  },
  {
    "id": "0b35100276b3477bbce7b8ae2e1550e2",
    "lineIndex": 23,
    "before": "每两行只能把一个韵。 /Xiě shī de shíhòu nǐ yào zhùyì měi liǎng xíng zhǐ néng bǎ yīgè yùn./",
    "fix": "每两行只能押一个韵。 /Xiě shī de shíhòu nǐ yào zhùyì měi liǎng háng zhǐ néng yā yīgè yùn./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Target word 押 is mistyped as 把, and 行 (line of poetry) is háng, not xíng."
  },
  {
    "id": "0b35100276b3477bbce7b8ae2e1550e2",
    "lineIndex": 26,
    "before": "měi liǎng xíng yào yā",
    "fix": "měi liǎng háng yào yā",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 行 (line of poetry) is háng, not xíng."
  },
  {
    "id": "0e734c09545b4a8ca16c53835131f1d8",
    "lineIndex": 11,
    "before": "fà shēng le shénme shì.",
    "fix": "fāshēngle shénme shì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Tone error: 发 in 发生 is fā, not fà."
  },
  {
    "id": "0e734c09545b4a8ca16c53835131f1d8",
    "lineIndex": 12,
    "before": "zàishuō shénmeliǎo.",
    "fix": "zài shuō shénme le.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Sentence-final particle 了 in 说什么了 should be neutral tone le, not liǎo."
  },
  {
    "id": "0fa27ef14b50413388fb794dd6050e60",
    "lineIndex": 10,
    "before": "dé xià xīngqí yī",
    "fix": "děi xià xīngqí yī",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 得 meaning 'must/have to' is děi, not dé."
  },
  {
    "id": "0fa27ef14b50413388fb794dd6050e60",
    "lineIndex": 13,
    "before": "ghét phải học.",
    "fix": "ghét phải học bù.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Missing target word 'bù' in Vietnamese translation for 补课."
  },
  {
    "id": "0fa27ef14b50413388fb794dd6050e60",
    "lineIndex": 33,
    "before": "Trợ từ đọng thái",
    "fix": "Trợ từ động thái",
    "severity": "minor",
    "category": "formatting",
    "issue": "Typo in Vietnamese label: 'đọng thái' -> 'động thái'."
  },
  {
    "id": "0fa27ef14b50413388fb794dd6050e60",
    "lineIndex": 40,
    "before": "Anh ấy cần học bù một môn khác nếu trượt môn này.",
    "fix": "Anh ấy cần học thêm một bài học về cách đối mặt với thất bại.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslates 如何面对失败的课 (a lesson on how to face failure) as 'nếu trượt môn này' (if he fails this course)."
  },
  {
    "id": "33dbcc00fc984e0aafbf727044ef43fa",
    "lineIndex": 24,
    "before": "吐过山现假种子，一般就是罚(一)点儿款。 /Zài piānyuǎn shānqū, tǔguò shān xiàn jiǎ zhǒngzǐ, yībān jiùshì fá (yī) diǎnr kuǎn./ Ở miền núi xa xôi nếu gieo những hạt giống giả",
    "fix": "如果出现假种子，一般就是罚(一)点儿款。 /Zài piānyuǎn shānqū, rúguǒ chūxiàn jiǎ zhǒngzǐ, yībān jiùshì fá (yī) diǎnr kuǎn./ Ở miền núi xa xôi nếu xuất hiện hạt giống giả",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Two OCR typos: 吐过 for 如果 and 山现 for 出现 (with matching garbled pinyin), plus Vietnamese says 'gieo' instead of 'xuất hiện'."
  },
  {
    "id": "34015dfe807442cebc997bea61b976b0",
    "lineIndex": 4,
    "before": "kě wú dì huà.",
    "fix": "kěwú de huà.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 should be neutral tone de, not dì."
  },
  {
    "id": "34015dfe807442cebc997bea61b976b0",
    "lineIndex": 10,
    "before": "Wǎnshàng yǒu zhuānmén",
    "fix": "Wǎngshàng yǒu zhuānmén",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong word in pinyin: 网上 (online) is wǎngshàng, not wǎnshàng (evening)."
  },
  {
    "id": "36f4516aa57548be8ff9cf441a31e79d",
    "lineIndex": 8,
    "before": "zǔzhī le yīcháng gǎnrén",
    "fix": "zǔzhīle yī chǎng gǎnrén",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Polyphone error: measure word 场 in 一场 is chǎng, not cháng."
  },
  {
    "id": "3a5ba5763d844c539fc56a04cb4696d0",
    "lineIndex": 11,
    "before": "bèi háile yuán.",
    "fix": "bèi huánle yuán.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 还 (restore): huán, not hái (still)."
  },
  {
    "id": "3a5ba5763d844c539fc56a04cb4696d0",
    "lineIndex": 14,
    "before": "换不了原了。 /Érzi bǎ wánjù chāi kāi, dàn zěnme yě huàn bùliǎo yuánle./",
    "fix": "还不了原了。 /Érzi bǎ wánjù chāi kāi, dàn zěnme yě huán bùliǎo yuánle./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Target character 还 (restore, huán) is mistyped as 换 (exchange, huàn)."
  },
  {
    "id": "3c8d257815c54dcb90068b7738f98e8a",
    "lineIndex": 14,
    "before": "xiǎngxiàng de yāo yánzhòng.",
    "fix": "xiǎngxiàng de yào yánzhòng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 要 meaning 'will/going to' is yào, not yāo (demand/waist)."
  },
  {
    "id": "3c8d257815c54dcb90068b7738f98e8a",
    "lineIndex": 25,
    "before": "(6) Trợ từ động thái + Động từ phán đoán + Định ngữ mang tính sửa đổi: 的 + 是 + 轻 / 重",
    "fix": "(6) Trợ từ kết cấu + Động từ phán đoán + Định ngữ mang tính sửa đổi: 的 + 是 + 轻 / 重",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "的 is a structural particle (trợ từ kết cấu), not an aspect particle (trợ từ động thái)."
  },
  {
    "id": "3f67e48ad3714d819da54887eaca790c",
    "lineIndex": 11,
    "before": "xe qua nhanh, sẽ cón lúc phanh không thề dừng xe lại được.",
    "fix": "xe quá nhanh, sẽ có lúc phanh không thể dừng xe lại được.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Multiple Vietnamese typos: 'qua' -> 'quá', 'cón' -> 'có', 'thề' -> 'thể'."
  },
  {
    "id": "3f67e48ad3714d819da54887eaca790c",
    "lineIndex": 17,
    "before": "shìgù de fǎ shēng.",
    "fix": "shìgù de fāshēng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Tone error: 发 in 发生 is fā, not fǎ."
  },
  {
    "id": "4060c8d3d670490f98ece1c773027b40",
    "lineIndex": 18,
    "before": "执了十年致。 /Zhège zhèngdǎng zài huànjiè xuǎnjǔ qián zhíle shí nián zhì./",
    "fix": "执了十年政。 /Zhège zhèngdǎng zài huànjiè xuǎnjǔ qián zhíle shí nián zhèng./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Target character 政 (governance) is mistyped as 致 (cause/deliver) with wrong pinyin zhì."
  },
  {
    "id": "41c0a7f156954bd29dea47a44dff04f4",
    "lineIndex": 5,
    "before": "chảng ai tìm thấy,",
    "fix": "chẳng ai tìm thấy,",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese translation: 'chảng' -> 'chẳng'."
  },
  {
    "id": "41c0a7f156954bd29dea47a44dff04f4",
    "lineIndex": 9,
    "before": "zhè xià zǐ kě méiliǎo zhéle.",
    "fix": "zhè xiàzi kě méile zhé le.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone/tone errors: 子 suffix should be neutral zi (not zǐ), and 了 in 没了辙 should be le (not liǎo)."
  },
  {
    "id": "4319964ad2794e0a91ac810abaef315d",
    "lineIndex": 10,
    "before": "Rénmíng yínháng",
    "fix": "Rénmín yínháng",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Typo in pinyin: 人民 (people) is Rénmín, not Rénmíng."
  },
  {
    "id": "4319964ad2794e0a91ac810abaef315d",
    "lineIndex": 18,
    "before": "今年可以在集资一次。",
    "fix": "今年可以再集资一次。",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong character 在 (at/in) instead of 再 (again)."
  },
  {
    "id": "464497bb12264792893d043b6f3f0de5",
    "lineIndex": 8,
    "before": "qǐle hōng,",
    "fix": "qǐle hòng,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 哄 in 起哄: hòng (4th tone), not hōng (1st tone)."
  },
  {
    "id": "464497bb12264792893d043b6f3f0de5",
    "lineIndex": 11,
    "before": "qǐ shénme hōng a?",
    "fix": "qǐ shénme hòng a?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 哄 in 起哄: hòng (4th tone), not hōng (1st tone)."
  },
  {
    "id": "472a51976b1f4424a2825e34f7c7d32b",
    "lineIndex": 7,
    "before": "nǐ kè yīdìng yào",
    "fix": "nǐ kě yīdìng yào",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Tone error: emphatic 可 is kě (3rd tone), not kè (4th tone)."
  },
  {
    "id": "472a51976b1f4424a2825e34f7c7d32b",
    "lineIndex": 20,
    "before": "bí mật mà tôi khó giữa nhất.",
    "fix": "bí mật mà tôi khó giữ nhất.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Typo in Vietnamese translation: 'khó giữa' -> 'khó giữ'."
  },
  {
    "id": "47fd855a61a94cfdad6970f284d7fcd6",
    "lineIndex": 23,
    "before": "Nói dối có gì là hay ho.",
    "fix": "Nói dối một câu cũng chẳng có gì to tát đâu.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslates 没什么大不了的 (no big deal) as 'có gì là hay ho' (what's so great about it)."
  },
  {
    "id": "47fd855a61a94cfdad6970f284d7fcd6",
    "lineIndex": 35,
    "before": "他说了什么慌，大家根本不在乎。 /Tā shuōle shénme huāng,",
    "fix": "他说了什么谎，大家根本不在乎。 /Tā shuōle shénme huǎng,",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Target character 谎 (lie, huǎng) is mistyped as 慌 (panic, huāng)."
  },
  {
    "id": "47fd855a61a94cfdad6970f284d7fcd6",
    "lineIndex": 38,
    "before": "他在这件事情上说了大荒。 /Tā zài zhè jiàn shìqíng shàng shuōle dàhuāng./",
    "fix": "他在这件事情上说了大谎。 /Tā zài zhè jiàn shìqíng shàng shuōle dàhuǎng./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Target character 谎 (lie, huǎng) is mistyped as 荒 (wasteland, huāng)."
  },
  {
    "id": "4bd6992955744033a0f0b08a327df37d",
    "lineIndex": 4,
    "before": "zhī yī le/ . Những",
    "fix": "zhī yī le./ Những",
    "severity": "minor",
    "category": "formatting",
    "issue": "Period placed after closing slash instead of inside /pinyin/."
  },
  {
    "id": "62a443bcbb3a4802a59cbf62dd794769",
    "lineIndex": 8,
    "before": "yǎn dé tài hǎole,",
    "fix": "yǎn de tài hǎole,",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 in 演得 should be neutral tone de, not dé."
  },
  {
    "id": "62a443bcbb3a4802a59cbf62dd794769",
    "lineIndex": 11,
    "before": "lā dé gēng shǐjìnle,",
    "fix": "lā de gèng shǐjìnle,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone/tone errors: 得 is neutral de (not dé), and 更 (more) is gèng (not gēng)."
  },
  {
    "id": "62a443bcbb3a4802a59cbf62dd794769",
    "lineIndex": 21,
    "before": "kàn dé gèng qīngchǔ,",
    "fix": "kàn de gèng qīngchǔ,",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 in 看得 should be neutral tone de, not dé."
  },
  {
    "id": "62a443bcbb3a4802a59cbf62dd794769",
    "lineIndex": 27,
    "before": "Từ Lệ dường như",
    "fix": "Từ Lực dường như",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Name 徐力 (Xú Lì) is transliterated as 'Từ Lệ' instead of 'Từ Lực'."
  },
  {
    "id": "640b6a044979436a8c6a2e8d8538873b",
    "lineIndex": 15,
    "before": "Sau khi ăn uống no say. Tiểu người đã im lặng",
    "fix": "Sau khi ăn uống no say, Tiểu Kim đã im lặng",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Mistranslates proper name 小金 (Tiểu Kim) as 'Tiểu người'."
  },
  {
    "id": "640b6a044979436a8c6a2e8d8538873b",
    "lineIndex": 21,
    "before": "xué dé bù hǎo,",
    "fix": "xué de bù hǎo,",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 in 学得 should be neutral tone de, not dé."
  },
  {
    "id": "642f606a64c3414c94068d43e189f613",
    "lineIndex": 7,
    "before": "今年没人分红五万六。 /Wǒmen gōngsī měinián dōu fēnhóng, jīnnián méi rén fēnhóng wǔ wàn liù./ Mỗi năm công ty đều chia lợi nhuận, năm nay không ai được chia 56000.",
    "fix": "今年每人分红五万六。 /Wǒmen gōngsī měinián dōu fēnhóng, jīnnián měi rén fēnhóng wǔ wàn liù./ Mỗi năm công ty đều chia lợi nhuận, năm nay mỗi người được chia 56.000.",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Typo 没人 (nobody, méi rén) for 每人 (everyone, měi rén) completely inverts the meaning and translation."
  },
  {
    "id": "642f606a64c3414c94068d43e189f613",
    "lineIndex": 17,
    "before": "méiyǒu fèn guò hóng.",
    "fix": "méiyǒu fēnguò hóng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error on target word 分 (divide/share): fēn (1st tone), not fèn (4th tone)."
  },
  {
    "id": "642f606a64c3414c94068d43e189f613",
    "lineIndex": 20,
    "before": "gōngzuò dé shǎo,",
    "fix": "gōngzuò de shǎo,",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Complement particle 得 in 工作得 should be neutral tone de, not dé."
  },
  {
    "id": "642f606a64c3414c94068d43e189f613",
    "lineIndex": 24,
    "before": "(7) Trợ từ động thái + Định ngữ mang tính sửa đổi:",
    "fix": "(4) Trợ từ động thái + Định ngữ mang tính sửa đổi:",
    "severity": "minor",
    "category": "formatting",
    "issue": "Section numbering jumps from (3) directly to (7)."
  },
  {
    "id": "642f606a64c3414c94068d43e189f613",
    "lineIndex": 26,
    "before": "dōu fēn liǎo bù shǎo hóng.",
    "fix": "dōu fēnle bùshǎo hóng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 分了不少红 should be neutral tone le, not liǎo."
  },
  {
    "id": "655a9a4eeee04165bace062c75ac1b53",
    "lineIndex": 10,
    "before": "zǒngdé jiǎnglǐ ba.",
    "fix": "zǒngděi jiǎnglǐ ba.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone error: 得 meaning 'must/should' is děi, not dé."
  },
  {
    "id": "65f2df2496134d52befdbce63e503d90",
    "lineIndex": 8,
    "before": "Cuối cùng, cô ấy được đề cử Nữ diễn viên chính xuất sắc nhất.",
    "fix": "Cuối cùng, cô ấy đạt giải thưởng đề cử màn trình diễn xuất sắc nhất.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "最佳表演提名奖 means \"giải thưởng đề cử màn trình diễn xuất sắc nhất\", not \"được đề cử Nữ diễn viên chính xuất sắc nhất\"."
  },
  {
    "id": "65f2df2496134d52befdbce63e503d90",
    "lineIndex": 11,
    "before": "huò dé liǎo cǐ cì",
    "fix": "huòdéle cǐ cì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 获得了 must be neutral tone `le`, not `liǎo`."
  },
  {
    "id": "65f2df2496134d52befdbce63e503d90",
    "lineIndex": 15,
    "before": "giải thưởng học viện",
    "fix": "Giải thưởng Kim Tượng",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "金像奖 is the Hong Kong Film Awards (\"Giải thưởng Kim Tượng\"), not \"giải thưởng học viện\"."
  },
  {
    "id": "6b563d5b5daa4f4b87233c14653426e9",
    "lineIndex": 4,
    "before": "微波炉理",
    "fix": "微波炉里",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 理 instead of 里 (\"inside the microwave\")."
  },
  {
    "id": "6b563d5b5daa4f4b87233c14653426e9",
    "lineIndex": 7,
    "before": "-加热指示灯还没有亮。 /Jiārè zhǐshì dēng hái méiyǒu liàng./ Đèn sưởi vẫn chưa sáng.",
    "fix": "- 加热指示灯还没有亮。 /Jiārè zhǐshì dēng hái méiyǒu liàng./ Đèn báo làm nóng vẫn chưa sáng.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "加热指示灯 means \"đèn báo làm nóng / đèn báo gia nhiệt\", not \"đèn sưởi\" (also missing space after leading hyphen)."
  },
  {
    "id": "6b563d5b5daa4f4b87233c14653426e9",
    "lineIndex": 10,
    "before": "可以有下杀菌、除菌。 /Zhè zhǒng yíqì tōngguò jiārè, lěngquè, kěyǐ yǒu xià shājùn, chú jūn./",
    "fix": "可以有效杀菌、除菌。 /Zhè zhǒng yíqì tōngguò jiārè, lěngquè, kěyǐ yǒuxiào shājūn, chú jūn./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 有下 for 有效 (\"effectively\"), plus wrong tone `shājùn` instead of `shājūn` for 杀菌."
  },
  {
    "id": "6c38fa4a0b734f289c38f14f0a585346",
    "lineIndex": 4,
    "before": "中国与美国与1979年建交。 /Zhōngguó yǔ měiguó yǔ 1979 nián jiànjiāo./",
    "fix": "中国与美国于1979年建交。 /Zhōngguó yǔ měiguó yú 1979 nián jiànjiāo./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Second 与 should be preposition 于 (\"in 1979\"), with pinyin `yú` instead of `yǔ`."
  },
  {
    "id": "6c82fa5b41644ced83a42287e8b78395",
    "lineIndex": 5,
    "before": "如果經常超速行驶",
    "fix": "如果经常超速行驶",
    "severity": "minor",
    "category": "typo_zh",
    "issue": "Traditional Chinese 經常 mixed into Simplified Chinese corpus; should be 经常."
  },
  {
    "id": "6c82fa5b41644ced83a42287e8b78395",
    "lineIndex": 10,
    "before": "(1) Trợ từ động thái:",
    "fix": "(1) Trợ từ động thái: 了",
    "severity": "minor",
    "category": "missing_field",
    "issue": "Missing target particle 了 after colon in section header."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 4,
    "before": "/Lǐfǎ,",
    "fix": "/Lǐfà,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 meaning \"hair\" in 理发 is 4th tone `fà`, not 3rd tone `fǎ`."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 7,
    "before": "lǐfǎle.",
    "fix": "lǐfàle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 meaning \"hair\" in 理发 is 4th tone `fà`, not 3rd tone `fǎ`."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 10,
    "before": "lǐfǎ diàn",
    "fix": "lǐfà diàn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 meaning \"hair\" in 理发店 is 4th tone `fà`, not 3rd tone `fǎ`."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 14,
    "before": "lǐle fā jiù",
    "fix": "lǐle fà jiù",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 meaning \"hair\" is 4th tone `fà`, not 1st tone `fā`."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 15,
    "before": "zhènglǐzhe fā ne./ Hôm qua bạn gọi cho tôi, tôi đang nghe điện thoại này.",
    "fix": "zhèng lǐzhe fà ne./ Hôm qua lúc bạn gọi điện cho tôi, tôi đang cắt tóc đấy.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Completely wrong translation (\"tôi đang nghe điện thoại này\" instead of \"tôi đang cắt tóc đấy\") and wrong tone `fā` instead of `fà` for 发 (\"hair\")."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 18,
    "before": "lǐ de fǎ, wūhēi fǎ liàng.",
    "fix": "lǐ de fà, wūhēi fāliàng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Polyphone tone errors: 理的发 (\"hair\") is `fà` (4th tone) and 乌黑发亮 (\"emit shine\") is `fāliàng` (1st tone), both wrongly written `fǎ`."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 19,
    "before": "(3) Bổ ngữ kết : 完、好",
    "fix": "(3) Bổ ngữ kết quả: 完、好",
    "severity": "minor",
    "category": "missing_field",
    "issue": "Missing word `quả` in Vietnamese grammar label \"Bổ ngữ kết quả\"."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 21,
    "before": "lǐ wán fā jiù",
    "fix": "lǐ wán fà jiù",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 meaning \"hair\" is 4th tone `fà`, not 1st tone `fā`."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 24,
    "before": "lǐ gè fā.",
    "fix": "lǐ gè fà.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 meaning \"hair\" is 4th tone `fà`, not 1st tone `fā`."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 25,
    "before": "lǐle gè fā.",
    "fix": "lǐle gè fà.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 meaning \"hair\" is 4th tone `fà`, not 1st tone `fā`."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 28,
    "before": "Lǐ yīcì fā yào",
    "fix": "Lǐ yīcì fà yào",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 meaning \"hair\" is 4th tone `fà`, not 1st tone `fā`."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 29,
    "before": "lǐfǎ diàn lǐguò sāncì fā.",
    "fix": "lǐfà diàn lǐguò sāncì fà.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 meaning \"hair\" must be 4th tone `fà`, not `fǎ` or `fā`."
  },
  {
    "id": "6d44c86b9a764f12a31f65f97615cb64",
    "lineIndex": 32,
    "before": "lǐfǎ shī kàn lái shìgè xīnshǒu, lǐle bàntiān fā, hái méi lǐ hǎo./ Hình như anh thợ cắt tóc này là người mới, cắt cả nữa ngày vẫn chưa cắt xong.",
    "fix": "lǐfà shī kàn lái shìgè xīnshǒu, lǐle bàntiān fà, hái méi lǐ hǎo./ Hình như anh thợ cắt tóc này là người mới, cắt cả nửa ngày vẫn chưa cắt xong.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 meaning \"hair\" must be `fà` (not `fǎ`/`fā`), plus Vietnamese typo `nữa ngày` -> `nửa ngày`."
  },
  {
    "id": "70b348707fa44822aa6521f68547886d",
    "lineIndex": 8,
    "before": "他们正在眼球安装拐弯索道的方法。 /Tāmen zhèngzài yǎnqiú ānzhuāng guǎiwān suǒdào de fāngfǎ./",
    "fix": "他们正在研究安装拐弯索道的方法。 /Tāmen zhèngzài yánjiū ānzhuāng guǎiwān suǒdào de fāngfǎ./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong characters 眼球 (\"eyeball\") instead of 研究 (\"research/study\"), with matching wrong pinyin `yǎnqiú`."
  },
  {
    "id": "70b348707fa44822aa6521f68547886d",
    "lineIndex": 15,
    "before": "他全部知道。 /Tā zuò zài chē lǐ jiù shuìzhele, chēzi shénme shíhòu jiǎn de sù, guǎi de wān, tā quánbù zhīdào./",
    "fix": "他全不知道。 /Tā zuò zài chē lǐ jiù shuìzhele, chēzi shénme shíhòu jiǎn de sù, guǎi de wān, tā quán bù zhīdào./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 部 for 不 flips meaning to \"he knows all of it\", contradicting both context (fell asleep) and Vietnamese (\"anh ấy không biết\")."
  },
  {
    "id": "6ec314078e1c4d0981e603103c50c460",
    "lineIndex": 4,
    "before": "hút phải khí độc",
    "fix": "sử dụng ma túy",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "吸毒 means \"sử dụng / hút ma túy\" (take drugs), not \"hút phải khí độc\" (inhale toxic gas)."
  },
  {
    "id": "6ec314078e1c4d0981e603103c50c460",
    "lineIndex": 11,
    "before": "tā déliǎo yī chǎng",
    "fix": "tā déle yī chǎng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 得了一场大病 is neutral `le`, not `liǎo`."
  },
  {
    "id": "6e2629cd086d4a9f8b7d9c03c818d643",
    "lineIndex": 12,
    "before": "流了下来。 /Xiǎngdào yǒu nàme duō de xuéshēng zài děngzhe tā, tā hěnzhe xīn liúle xiàlái./",
    "fix": "留了下来。 /Xiǎngdào yǒu nàme duō de xuéshēng zài děngzhe tā, tā hěnzhe xīn liúle xiàlái./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 流 (\"flow\") instead of 留 (\"stay behind\")."
  },
  {
    "id": "6e2629cd086d4a9f8b7d9c03c818d643",
    "lineIndex": 18,
    "before": "可以见他的面，善良的我总狠不下心来。 /Jǐ cì xiǎng hé tā fēnshǒu, kěyǐ jiàn tā de miàn,",
    "fix": "可一见他的面，善良的我总狠不下心来。 /Jǐ cì xiǎng hé tā fēnshǒu, kě yī jiàn tā de miàn,",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 可以见 (\"can see\") instead of 可一见 (\"but as soon as I see\"), with matching wrong pinyin `kěyǐ jiàn`."
  },
  {
    "id": "4fdb7fe6526245ceb849c1dacc763173",
    "lineIndex": 11,
    "before": "3. Thành phần xen giữa: 、了",
    "fix": "3. Thành phần xen giữa:",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray characters `、了` appended to section heading."
  },
  {
    "id": "4fdb7fe6526245ceb849c1dacc763173",
    "lineIndex": 23,
    "before": "gàn wánliǎo./",
    "fix": "gàn wán le./",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 干完了 is `le`, not `liǎo`."
  },
  {
    "id": "51440408b02c49b0b949657e6a9db9bb",
    "lineIndex": 8,
    "before": "buôn lậi",
    "fix": "buôn lậu",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo `buôn lậi` for `buôn lậu`."
  },
  {
    "id": "57bc7da752734423b2f816367a064536",
    "lineIndex": 10,
    "before": "Xe cần đồ xăng rồi.",
    "fix": "Xe cần đổ xăng rồi.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo `đồ xăng` for `đổ xăng`."
  },
  {
    "id": "57bc7da752734423b2f816367a064536",
    "lineIndex": 18,
    "before": "两百多里有没油了？ /Zhè cì qìchē jiā de yóu hǎoxiàng méi wèntí, zěnme cái pǎo liǎng bǎi duō li yǒu méi yóule?/ Lần đổ xăng vừa rồi hình như không có vấn đề gì, sao mới chạy có 200 cây số đã hết xăng rồi?",
    "fix": "两百多里又没油了？ /Zhè cì qìchē jiā de yóu hǎoxiàng méi wèntí, zěnme cái pǎo liǎng bǎi duō lǐ yòu méi yóule?/ Lần đổ xăng vừa rồi hình như không có vấn đề gì, sao mới chạy có hơn 200 dặm đã hết xăng rồi?",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 有 for 又 (\"again/already\"), pinyin `li yǒu` missing tone and wrong word for `lǐ yòu`, and Vietnamese translates 里 (Chinese li ≈ 0.5 km) as \"cây số\" (km)."
  },
  {
    "id": "59ddf6d7c56b4fa39b8df910a1467e59",
    "lineIndex": 14,
    "before": "wéi nǐ érzi",
    "fix": "wèi nǐ érzi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Preposition 为 (\"for\") is 4th tone `wèi`, not 2nd tone `wéi`."
  },
  {
    "id": "59ddf6d7c56b4fa39b8df910a1467e59",
    "lineIndex": 20,
    "before": "bạn đã lo xong chuyện này.",
    "fix": "tôi đã lo xong chuyện này.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Subject pronoun reversed: 我已经把事情办好了 means \"tôi đã lo xong\", not \"bạn đã lo xong\"."
  },
  {
    "id": "5a040aa6bd4b486c8d8fde0ae7513a6f",
    "lineIndex": 7,
    "before": "jīnglǐ fǎ huǒ le.",
    "fix": "jīnglǐ fāhuǒ le.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 in 发火 is 1st tone `fā`, not 3rd tone `fǎ`."
  },
  {
    "id": "5a040aa6bd4b486c8d8fde0ae7513a6f",
    "lineIndex": 21,
    "before": "发一阵火酒没事了。 /Bùyào dānxīn, lǎo lǐ fā yīzhèn huǒ jiǔ méishìle./",
    "fix": "发一阵火就没事了。 /Bùyào dānxīn, lǎo lǐ fā yīzhèn huǒ jiù méishìle./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 酒 (\"alcohol\") for 就 (\"then\"), with matching wrong pinyin `jiǔ`."
  },
  {
    "id": "5a71387a72cc4f52bbce09654c7009c9",
    "lineIndex": 17,
    "before": "xiàng yī zhǐ chīle jīng de xiǎo tùzǐ.",
    "fix": "xiàng yī zhī chīle jīng de xiǎo tùzi.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Measure word 只 in 一只小兔子 is 1st tone `zhī`, not 3rd tone `zhǐ` (and 子 in 兔子 is neutral `zi`)."
  },
  {
    "id": "5ac5e00b8773455890b8dbe11e6e783f",
    "lineIndex": 13,
    "before": "shāngxīn dì líkāile jiā.",
    "fix": "shāngxīn de líkāile jiā.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Adverbial particle 地 must be neutral `de`, not `dì`."
  },
  {
    "id": "5ac5e00b8773455890b8dbe11e6e783f",
    "lineIndex": 24,
    "before": "Anh ấy đã rất đau lòng.",
    "fix": "Anh ấy đã làm mọi người đau lòng.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Completely reverses subject and object: 他伤了大伙的心 means \"he hurt everyone's feelings\", not \"he was very heartbroken\"."
  },
  {
    "id": "24eb8577cad743c7a4c26d178b7270a3",
    "lineIndex": 4,
    "before": "Zhè hái chà cóngxiǎo",
    "fix": "Zhè háizi cóngxiǎo",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Garbled/wrong pinyin `hái chà` for 孩子 (should be `háizi`)."
  },
  {
    "id": "27e3b8e34b974fa686fcc44f3fdc74d2",
    "lineIndex": 4,
    "before": "fēnqí yǒu wǔ gè jiēduàn.",
    "fix": "fēnqī yǒu wǔ gè jiēduàn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "分期 (\"phase/period/installment\") is `fēnqī` (1st tone), not `fēnqí` (2nd tone, 分歧 \"divergence\")."
  },
  {
    "id": "27e3b8e34b974fa686fcc44f3fdc74d2",
    "lineIndex": 7,
    "before": "cháodài fēnqí de.",
    "fix": "cháodài fēnqī de.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "分期 is `fēnqī` (1st tone), not `fēnqí`."
  },
  {
    "id": "27e3b8e34b974fa686fcc44f3fdc74d2",
    "lineIndex": 10,
    "before": "fēnqí fùkuǎn de",
    "fix": "fēnqī fùkuǎn de",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "分期 is `fēnqī` (1st tone), not `fēnqí`."
  },
  {
    "id": "27e3b8e34b974fa686fcc44f3fdc74d2",
    "lineIndex": 11,
    "before": "fēnqí huà rù gōngsī.",
    "fix": "fēnqī huà rù gōngsī.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "分期 is `fēnqī` (1st tone), not `fēnqí`."
  },
  {
    "id": "27e3b8e34b974fa686fcc44f3fdc74d2",
    "lineIndex": 15,
    "before": "- 这个工程要分期在五年内完成。 /Zhège gōngchéng yào fēnqí zài wǔ niánnèi wánchéng./ Dự án này được phân chia giai đoạn để hoàn thành trong 5 năm.",
    "fix": "- 这个工程要分几期在五年内完成。 /Zhège gōngchéng yào fēn jǐ qī zài wǔ niánnèi wánchéng./ Dự án này cần chia thành mấy giai đoạn để hoàn thành trong 5 năm.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Section (1) demonstrates inserting numerals 两、几 between 分 and 期, but example omits 几 (and has wrong tone `fēnqí` instead of `fēnqī`)."
  },
  {
    "id": "2835b428ad44483b9dd2216b34f0e8a3",
    "lineIndex": 17,
    "before": "kāi cài dìxiàshuǐ.",
    "fix": "kāicǎi dìxiàshuǐ.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "开采 (\"extract/mine\") is `kāicǎi` (3rd tone), not `kāi cài` (4th tone)."
  },
  {
    "id": "2835b428ad44483b9dd2216b34f0e8a3",
    "lineIndex": 21,
    "before": "损害,，违了法",
    "fix": "损害，违了法",
    "severity": "minor",
    "category": "formatting",
    "issue": "Mixed half-width and full-width duplicate comma `,，` (also `sǔnhài,,` in pinyin)."
  },
  {
    "id": "292b3368e2b44efe83438fa78c4eaa09",
    "lineIndex": 20,
    "before": "wéi zāiqū juān (yī) bǐ kuǎn.",
    "fix": "wèi zāiqū juān (yī) bǐ kuǎn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Preposition 为 (\"for\") is 4th tone `wèi`, not 2nd tone `wéi`."
  },
  {
    "id": "292b3368e2b44efe83438fa78c4eaa09",
    "lineIndex": 21,
    "before": "wéi zāiqū juānle (yī) bǐ kuǎn.",
    "fix": "wèi zāiqū juānle (yī) bǐ kuǎn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Preposition 为 (\"for\") is 4th tone `wèi`, not 2nd tone `wéi`."
  },
  {
    "id": "2ffb9dce102540abb079eb8d08efdef1",
    "lineIndex": 20,
    "before": "lớp trường đã thay",
    "fix": "lớp trưởng đã thay",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo `lớp trường` for `lớp trưởng`."
  },
  {
    "id": "3010656498d04966a6e78a9fcc2d408b",
    "lineIndex": 10,
    "before": "dé tōngfēngle.",
    "fix": "děi tōngfēngle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 meaning \"must/need to\" is `děi` (3rd tone), not `dé`."
  },
  {
    "id": "30f7a5062e604bf4b89e2fdc0a7cfa7b",
    "lineIndex": 15,
    "before": "shōu dào yāomǎi de dōngxī.",
    "fix": "shōudào yào mǎi de dōngxī.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "要 (\"want to\") in 要买 is 4th tone `yào`, not 1st tone `yāo`."
  },
  {
    "id": "30f7a5062e604bf4b89e2fdc0a7cfa7b",
    "lineIndex": 16,
    "before": "Tôi là chuyển tiền rồi",
    "fix": "Tôi đã chuyển tiền rồi",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo `là` for `đã`."
  },
  {
    "id": "e212170b1dfd4bf5b03e244cd1c8b8a2",
    "lineIndex": 4,
    "before": "yǐn qǐ liǎo bù xiǎo",
    "fix": "yǐnqǐle bù xiǎo",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 引起了 is `le`, not `liǎo`."
  },
  {
    "id": "e212170b1dfd4bf5b03e244cd1c8b8a2",
    "lineIndex": 10,
    "before": "他想上司交了一份辞职报告。 /Tā xiǎng shàngsi jiāole yī fèn cízhí bàogào./ Anh ấy muốn gửi báo cáo nghỉ việc cho sếp.",
    "fix": "他向上司交了一份辞职报告。 /Tā xiàng shàngsi jiāole yī fèn cízhí bàogào./ Anh ấy đã nộp một bản báo cáo từ chức cho cấp trên.",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 想 (\"want\") instead of 向 (\"to\"), which also corrupted the pinyin and Vietnamese translation (\"muốn gửi\")."
  },
  {
    "id": "e212170b1dfd4bf5b03e244cd1c8b8a2",
    "lineIndex": 13,
    "before": "公司总理突然宣布辞职。 /Zuótiān, gōngsī zǒnglǐ túrán xuānbù cízhí./",
    "fix": "公司总经理突然宣布辞职。 /Zuótiān, gōngsī zǒngjīnglǐ túrán xuānbù cízhí./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong term 公司总理 (\"prime minister\") instead of 公司总经理 (\"general manager\"), matching Vietnamese \"tổng giám đốc công ty\"."
  },
  {
    "id": "e212170b1dfd4bf5b03e244cd1c8b8a2",
    "lineIndex": 23,
    "before": "chức vụ đội trường.",
    "fix": "chức vụ đội trưởng.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo `đội trường` for `đội trưởng`."
  },
  {
    "id": "e3715db6c85941e3929c87a4f42a2328",
    "lineIndex": 5,
    "before": "(3) Làm trạng ngữ:",
    "fix": "(2) Làm trạng ngữ:",
    "severity": "minor",
    "category": "formatting",
    "issue": "Section numbering jumps from (1) straight to (3), skipping (2) (subsequent (4) should become (3))."
  },
  {
    "id": "e3715db6c85941e3929c87a4f42a2328",
    "lineIndex": 10,
    "before": "nǐ dé duō liúxīn.",
    "fix": "nǐ děi duō liúxīn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 meaning \"must/need to\" is `děi`, not `dé`."
  },
  {
    "id": "e64022de33ee43c4a14ea7c6eb1e7212",
    "lineIndex": 4,
    "before": "jiéguǒle.",
    "fix": "jiēguǒle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Per 现代汉语词典, 结果 meaning \"bear fruit\" is 1st tone `jiē`, not 2nd tone `jié` (same `jié` error appears in all 10 examples of this entry: lines 4, 7, 11, 14, 17, 20, 23, 24, 27, 30)."
  },
  {
    "id": "e64022de33ee43c4a14ea7c6eb1e7212",
    "lineIndex": 7,
    "before": "jiéguǒ, wǔ nián zhǐ jiéguò",
    "fix": "jiēguǒ, wǔ nián zhǐ jiēguò",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "结 meaning \"bear fruit\" is 1st tone `jiē`, not 2nd tone `jié`."
  },
  {
    "id": "e64022de33ee43c4a14ea7c6eb1e7212",
    "lineIndex": 11,
    "before": "shù dōu jiéle guǒ.",
    "fix": "shù dōu jiēle guǒ.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "结 meaning \"bear fruit\" is 1st tone `jiē`, not 2nd tone `jié`."
  },
  {
    "id": "e64022de33ee43c4a14ea7c6eb1e7212",
    "lineIndex": 14,
    "before": "jīnnián jié de guǒ",
    "fix": "jīnnián jiē de guǒ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "结 meaning \"bear fruit\" is 1st tone `jiē`, not 2nd tone `jié`."
  },
  {
    "id": "e64022de33ee43c4a14ea7c6eb1e7212",
    "lineIndex": 17,
    "before": "jié shénme guǒ,",
    "fix": "jiē shénme guǒ,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "结 meaning \"bear fruit\" is 1st tone `jiē`, not 2nd tone `jié`."
  },
  {
    "id": "e64022de33ee43c4a14ea7c6eb1e7212",
    "lineIndex": 20,
    "before": "这几颗桃树总结不了果。 /Bùzhī wèishénme, zhè jǐ kē táo shù zǒngjié bùliǎo guǒ./",
    "fix": "这几棵桃树总结不了果。 /Bùzhī wèishénme, zhè jǐ kē táoshù zǒng jiē bùliǎo guǒ./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong measure word 颗 instead of 棵 for trees, plus 结 (\"bear fruit\") should be `jiē` not `jié` (and spaced away from 总 to avoid reading 总结 \"summarize\")."
  },
  {
    "id": "e64022de33ee43c4a14ea7c6eb1e7212",
    "lineIndex": 23,
    "before": "zhǐ jié yīcì guǒ.",
    "fix": "zhǐ jiē yīcì guǒ.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "结 meaning \"bear fruit\" is 1st tone `jiē`, not 2nd tone `jié`."
  },
  {
    "id": "e64022de33ee43c4a14ea7c6eb1e7212",
    "lineIndex": 24,
    "before": "这颗果树都已经十年了，但只结过一次果。 /Zhè kē guǒshù dōu yǐjīng shí niánle, dàn zhǐ jiéguò yīcì guǒ./",
    "fix": "这棵果树都已经十年了，但只结过一次果。 /Zhè kē guǒshù dōu yǐjīng shí niánle, dàn zhǐ jiēguò yīcì guǒ./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong measure word 颗 instead of 棵 for trees, plus `jiéguò` should be `jiēguò` (1st tone `jiē`)."
  },
  {
    "id": "e64022de33ee43c4a14ea7c6eb1e7212",
    "lineIndex": 27,
    "before": "jiéle hěnduō guǒ.",
    "fix": "jiēle hěnduō guǒ.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "结 meaning \"bear fruit\" is 1st tone `jiē`, not 2nd tone `jié`."
  },
  {
    "id": "e64022de33ee43c4a14ea7c6eb1e7212",
    "lineIndex": 30,
    "before": "jiéle èrshí nián guǒle.",
    "fix": "jiēle èrshí nián guǒle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "结 meaning \"bear fruit\" is 1st tone `jiē`, not 2nd tone `jié`."
  },
  {
    "id": "e8ba7a0c057c499c8cee26dbf22310f2",
    "lineIndex": 4,
    "before": "但不能与故人硬拼。 /Bàochóu shì yīnggāi de, dàn bùnéng yǔ gùrén yìng pīn./",
    "fix": "但不能与敌人硬拼。 /Bàochóu shì yīnggāi de, dàn bùnéng yǔ dírén yìng pīn./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 故人 (\"old friend / deceased\") instead of 敌人 (\"enemy\"), with matching wrong pinyin `gùrén`."
  },
  {
    "id": "e8ba7a0c057c499c8cee26dbf22310f2",
    "lineIndex": 7,
    "before": "wéi zhànyǒumen bàochóu.",
    "fix": "wèi zhànyǒumen bàochóu.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Preposition 为 (\"for\") is 4th tone `wèi`, not 2nd tone `wéi`."
  },
  {
    "id": "e8ba7a0c057c499c8cee26dbf22310f2",
    "lineIndex": 14,
    "before": "战友们最有替连长报了仇。 /Zhànyǒumen zuì yǒu tì lián zhǎng bàole chóu./",
    "fix": "战友们最后替连长报了仇。 /Zhànyǒumen zuìhòu tì lián zhǎng bàole chóu./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 最有 (\"most have\") instead of 最后 (\"finally\"), with matching wrong pinyin `zuì yǒu`."
  },
  {
    "id": "e96394f328224f7087ae9185177818d3",
    "lineIndex": 10,
    "before": "tīng dé hěn rènzhēn",
    "fix": "tīng de hěn rènzhēn",
    "severity": "minor",
    "category": "pinyin_tone",
    "issue": "Structural complement particle 得 in 听得很认真 is neutral `de`, not `dé` (same issue in line 13: `kàn dé` -> `kàn de`). Also line 10 starts Vietnamese with stray `. `."
  },
  {
    "id": "e96394f328224f7087ae9185177818d3",
    "lineIndex": 18,
    "before": "(2) Đại từ nghi : 什么",
    "fix": "(2) Đại từ nghi vấn: 什么",
    "severity": "minor",
    "category": "missing_field",
    "issue": "Missing word `vấn` in \"Đại từ nghi vấn\"."
  },
  {
    "id": "e96394f328224f7087ae9185177818d3",
    "lineIndex": 23,
    "before": "dāi dāi dì chū qǐ shén lái",
    "fix": "dāi dāi de chū qǐ shén lái",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Adverbial particle 地 in 呆呆地 is neutral `de`, not `dì`."
  },
  {
    "id": "ea6dc91b337e49e599ec8c71b5d60585",
    "lineIndex": 16,
    "before": "yǒu shé me bànfǎ!",
    "fix": "yǒu shénme bànfǎ!",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "什么 is `shénme`, not `shé me`."
  },
  {
    "id": "eae9e15312bb4b788113645bb22b996d",
    "lineIndex": 37,
    "before": "连续打了三年张，经济连三年下滑。 /Zhège guójiā yǐjīng liánxù dǎle sān nián zhāng,",
    "fix": "连续打了三年仗，经济连三年下滑。 /Zhège guójiā yǐjīng liánxù dǎle sān nián zhàng,",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 张 (`zhāng`) instead of 仗 (`zhàng`, \"war/battle\")."
  },
  {
    "id": "eae9e15312bb4b788113645bb22b996d",
    "lineIndex": 40,
    "before": "zuò hào zhàndòu zhǔnbèi",
    "fix": "zuòhǎo zhàndòu zhǔnbèi",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "好 in 做好 (\"prepare well\") is 3rd tone `hǎo`, not 4th tone `hào`."
  },
  {
    "id": "eae9e15312bb4b788113645bb22b996d",
    "lineIndex": 48,
    "before": "dǎ di piàoliang zhàng.",
    "fix": "dǎ de piàoliang zhàng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 is neutral `de`, not `di`."
  },
  {
    "id": "eae9e15312bb4b788113645bb22b996d",
    "lineIndex": 51,
    "before": "shuàilǐng tā dí shìbīng",
    "fix": "shuàilǐng tā de shìbīng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 is neutral `de`, not `dí`."
  },
  {
    "id": "ef1a956621074f0cb6ec787f7f3ec0d4",
    "lineIndex": 4,
    "before": "Nǐ dé xiān qù lùxiàng,",
    "fix": "Nǐ děi xiān qù lùxiàng,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 meaning \"must/need to\" is `děi`, not `dé`."
  },
  {
    "id": "ef1a956621074f0cb6ec787f7f3ec0d4",
    "lineIndex": 20,
    "before": "huā bù le duō cháng shíjiān, máfan nín pèihé wǒmen yīxià ba./ Ghi hình cần rất nhiều thời gian, làm phiền mọi người hợp tác với chúng tôi.",
    "fix": "huā bùliǎo duō cháng shíjiān, máfan nín pèihé wǒmen yīxià ba./ Ghi hình không tốn nhiều thời gian đâu, làm phiền ngài hợp tác với chúng tôi một chút.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Meaning completely reversed (\"cần rất nhiều thời gian\" instead of \"không tốn nhiều thời gian đâu\"), and potential complement 不了 is `bùliǎo`, not `bù le`."
  },
  {
    "id": "ef1a956621074f0cb6ec787f7f3ec0d4",
    "lineIndex": 27,
    "before": "- 明天我们去演播室录了一次像。 /Míngtiān wǒmen qù yǎnbò shì lùle yīcì xiàng./ Ngày mai chúng tôi đến trường quay để ghi hình một lần.",
    "fix": "- 昨天我们去演播室录了一次像。 /Zuótiān wǒmen qù yǎnbò shì lùle yīcì xiàng./ Hôm qua chúng tôi đến trường quay ghi hình một lần.",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "Time word 明天 (future) contradicts completed aspect 录了一次像 (should be 昨天 \"yesterday\")."
  },
  {
    "id": "f0bc0953f1534e85b34f1b9ab5eb1d26",
    "lineIndex": 7,
    "before": "bìxū dé duō liúshén.",
    "fix": "bìxū děi duō liúshén.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 meaning \"must\" is `děi`, not `dé`."
  },
  {
    "id": "f0bc0953f1534e85b34f1b9ab5eb1d26",
    "lineIndex": 11,
    "before": "kě dé duōliú diǎn er shén a!",
    "fix": "kě děi duōliú diǎnr shén a!",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 meaning \"must\" is `děi`, not `dé`."
  },
  {
    "id": "f0bc0953f1534e85b34f1b9ab5eb1d26",
    "lineIndex": 14,
    "before": "wǒ yào dì nà běn shū.",
    "fix": "wǒ yào de nà běn shū.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 is neutral `de`, not `dì`."
  },
  {
    "id": "f1d5e049998c4f329332bd073d44ab46",
    "lineIndex": 10,
    "before": "shàngxué dì nà duàn shíguāng.",
    "fix": "shàngxué de nà duàn shíguāng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 is neutral `de`, not `dì`."
  },
  {
    "id": "f1d5e049998c4f329332bd073d44ab46",
    "lineIndex": 13,
    "before": "bùxiǎng zàijiā zhòng de.",
    "fix": "bùxiǎng zàijiā zhòng dì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "地 (\"land/field\") in 种地 is 4th tone `dì`, not neutral `de`."
  },
  {
    "id": "f6775ea49c81426685ab1337c7d43e2a",
    "lineIndex": 7,
    "before": "Nhưng người nông dân",
    "fix": "Những người nông dân",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo `Nhưng` for `Những`."
  },
  {
    "id": "f6d4456bc80d4dc9a11efa9430fc8ae8",
    "lineIndex": 4,
    "before": "dū shì hǎoshì.",
    "fix": "dōu shì hǎoshì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Adverb 都 (\"all\") is `dōu`, not `dū`."
  },
  {
    "id": "f6d4456bc80d4dc9a11efa9430fc8ae8",
    "lineIndex": 13,
    "before": "yīn wéi chūle míng",
    "fix": "yīnwèi chūle míng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "因为 (\"because\") is `yīnwèi` (4th tone), not `yīn wéi`."
  },
  {
    "id": "f6d4456bc80d4dc9a11efa9430fc8ae8",
    "lineIndex": 22,
    "before": "成了国家队的呈力，这下她可出了大名了。 /15 suì jiù chéngle guójiā duì de chéng lì,",
    "fix": "成了国家队的主力，这下她可出了大名了。 /15 suì jiù chéngle guójiā duì de zhǔlì,",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 呈力 for 主力 (\"key/main player\"), with matching wrong pinyin `chéng lì`."
  },
  {
    "id": "9ec34b59993d4da78d942e864287fe43",
    "lineIndex": 4,
    "before": "Mỗi ngày mẹ tôi đều dạy lúc 5 giờ",
    "fix": "Mỗi ngày mẹ tôi đều dậy lúc 5 giờ",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo `dạy` (\"teach\") for `dậy` (\"wake up\")."
  },
  {
    "id": "9ec34b59993d4da78d942e864287fe43",
    "lineIndex": 6,
    "before": "(1) Bổ ngữ khả năng: 不了、得来、不了、得了",
    "fix": "(1) Bổ ngữ khả năng: 不来、得来、不了、得了",
    "severity": "minor",
    "category": "formatting",
    "issue": "Duplicate `不了` and missing `不来` (which the example 起不来身 actually uses)."
  },
  {
    "id": "a5df40b3b49e4ebdb0e99afbd90536dd",
    "lineIndex": 7,
    "before": "cónglái bu kuàngkè táoxué./ Tiểu Tiền trước giừo chưa từng trốn học.",
    "fix": "cónglái bù kuàngkè táoxué./ Tiểu Tiền trước giờ chưa từng trốn học.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo `giừo` for `giờ`, and missing tone mark on `bu` -> `bù`."
  },
  {
    "id": "a5f4bd58481f4790be381b802bbd961f",
    "lineIndex": 7,
    "before": "wǒ dé dài tā qù yīyuàn.",
    "fix": "wǒ děi dài tā qù yīyuàn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 meaning \"must/have to\" is `děi`, not `dé`."
  },
  {
    "id": "a5f4bd58481f4790be381b802bbd961f",
    "lineIndex": 10,
    "before": "他需要照着生病的妻子。 /Tā xūyào zhàozhe shēngbìng de qīzi./",
    "fix": "他需要照顾生病的妻子。 /Tā xūyào zhàogù shēngbìng de qīzi./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong word 照着 instead of 照顾 (\"take care of\"), with matching wrong pinyin `zhàozhe`."
  },
  {
    "id": "a5f4bd58481f4790be381b802bbd961f",
    "lineIndex": 16,
    "before": "zhèng shēng zhuó bìng,",
    "fix": "zhèng shēngzhe bìng,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 着 must be neutral `zhe`, not `zhuó`."
  },
  {
    "id": "ab43115df803408b95e4bf5a56b9745d",
    "lineIndex": 32,
    "before": "/ . Đơn vị của chúng tôi rất bận, tôi phải trực ba lần một tuần",
    "fix": "/ Đơn vị của chúng tôi rất bận, tôi phải trực ba lần một tuần.",
    "severity": "minor",
    "category": "formatting",
    "issue": "Stray leading period `. ` before Vietnamese translation (and missing final period)."
  },
  {
    "id": "ade4e0da0b574a299978c48865820511",
    "lineIndex": 0,
    "before": "1. Mang nghĩa:",
    "fix": "1. Mang nghĩa: ngủ; đi ngủ",
    "severity": "major",
    "category": "missing_field",
    "issue": "Definition after `1. Mang nghĩa:` is completely empty."
  },
  {
    "id": "ade4e0da0b574a299978c48865820511",
    "lineIndex": 4,
    "before": "Vì nh ấy chưa xem hết",
    "fix": "Vì anh ấy chưa xem hết",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo `nh ấy` for `anh ấy`."
  },
  {
    "id": "ade4e0da0b574a299978c48865820511",
    "lineIndex": 22,
    "before": "(4) Sô từ: 一",
    "fix": "(4) Số từ: 一",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Minor Vietnamese typo `Sô từ` for `Số từ`."
  },
  {
    "id": "ade4e0da0b574a299978c48865820511",
    "lineIndex": 24,
    "before": "shuì yī jué,",
    "fix": "shuì yī jiào,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "觉 meaning \"a nap/sleep\" is `jiào`, not `jué`."
  },
  {
    "id": "ade4e0da0b574a299978c48865820511",
    "lineIndex": 27,
    "before": "shuì hǎo jué cáinéng",
    "fix": "shuì hǎo jiào cáinéng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "觉 meaning \"sleep\" is `jiào`, not `jué`."
  },
  {
    "id": "ade4e0da0b574a299978c48865820511",
    "lineIndex": 28,
    "before": "(6) Trợ từ động thái + Bổ ngữ thời :",
    "fix": "(6) Trợ từ động thái + Bổ ngữ thời lượng:",
    "severity": "minor",
    "category": "missing_field",
    "issue": "Missing word `lượng` in \"Bổ ngữ thời lượng\"."
  },
  {
    "id": "ade4e0da0b574a299978c48865820511",
    "lineIndex": 37,
    "before": "Shuì wán zhè yī jué,",
    "fix": "Shuì wán zhè yī jiào,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "觉 meaning \"sleep\" is `jiào`, not `jué`."
  },
  {
    "id": "af3648bf960c40418b3c23a9d6f47975",
    "lineIndex": 17,
    "before": "各级政府都在韵苑群众抗大旱、保春苗。 /Miàn duì yánjùn de gānhàn xíngshì, gè jí zhèngfǔ dōu zài yùn yuàn qúnzhòng kàng dà hàn, bǎochūn miáo./ Đối mặt với tình hình hạn hán nghiêm trọng, chính quyền các cấp cùng người dân ở Vận Uyển đang cố hết sức để chống hạn hán và bảo tồn cây giống.",
    "fix": "各级政府都在动员群众抗大旱、保春苗。 /Miànduì yánjùn de gānhàn xíngshì, gè jí zhèngfǔ dōu zài dòngyuán qúnzhòng kàng dàhàn, bǎo chūnmiáo./ Đối mặt với tình hình hạn hán nghiêm trọng, chính quyền các cấp đều đang huy động quần chúng chống hạn hán lớn, bảo vệ mầm xuân.",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Garbled OCR typo 韵苑 (\"yùn yuàn\") instead of 动员 (\"dòngyuán\", mobilize), causing the Vietnamese to hallucinate a place name \"ở Vận Uyển\"."
  },
  {
    "id": "b085836be2124584a3767aa734cd8427",
    "lineIndex": 4,
    "before": "Luyện binh ngàn năm, dùng một giờ.",
    "fix": "Luyện binh ngàn ngày, dùng binh một giờ.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "千日 is \"ngàn ngày\" (1,000 days), not \"ngàn năm\" (1,000 years)."
  },
  {
    "id": "b293c599b3344469b17775bf5630cbe0",
    "lineIndex": 7,
    "before": "kǒngpà gān bù wán.",
    "fix": "kǒngpà gàn bù wán.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "干 meaning \"do/work\" is 4th tone `gàn`, not 1st tone `gān`."
  },
  {
    "id": "b293c599b3344469b17775bf5630cbe0",
    "lineIndex": 23,
    "before": "- 我昨晚加班了，今天上午休息。 /Wǒ zuó wǎn jiābānle, jīntiān shàngwǔ xiūxi./ Tối qua tớ tăng ca nên sáng nay được nghỉ.",
    "fix": "- 我昨晚加晚班了，今天上午休息。 /Wǒ zuó wǎn jiā wǎnbān le, jīntiān shàngwǔ xiūxi./ Tối qua tớ tăng ca tối nên sáng nay được nghỉ.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Section (3) illustrates inserting 白/夜/晚 between 加 and 班, but example uses unsplit 加班."
  },
  {
    "id": "b293c599b3344469b17775bf5630cbe0",
    "lineIndex": 38,
    "before": "jiāle yī sù de bān./ Hôm qua tôi đã làm tăng ca một mình ở công ty.",
    "fix": "jiāle yī xiǔ de bān./ Hôm qua tôi đã làm tăng ca một mình cả đêm ở công ty.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "宿 meaning \"night/overnight\" in 一宿 is `xiǔ`, not `sù`; Vietnamese also drops \"cả đêm\"."
  },
  {
    "id": "b400f3f068904db1b8b3ddd54d5338ad",
    "lineIndex": 17,
    "before": "Công trình này tháng 3 năm nay sẽ thi công.",
    "fix": "Công trình này được thi công vào tháng 3 năm nay.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "是今年3月施的工 is past tense focus (是...的), not future \"sẽ thi công\"."
  },
  {
    "id": "f9d228fcd42b4c9b9c73af1e5614c88b",
    "lineIndex": 10,
    "before": "hao công tổn chí",
    "fix": "hao công tốn sức",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo `hao công tổn chí` for `hao công tốn sức`."
  },
  {
    "id": "f9d228fcd42b4c9b9c73af1e5614c88b",
    "lineIndex": 20,
    "before": "它们费了不少力也没办成。 /Zhè jiàn shì zhēn nán bàn, tāmen fèi liǎo bù shǎo lìyě méi bàn chéng./ Đó là một việc rất khó thực hiện, và họ đã tốn không ít công để hoàn thành nó.",
    "fix": "他们费了不少力也没办成。 /Zhè jiàn shì zhēn nán bàn, tāmen fèile bù shǎo lì yě méi bànchéng./ Chuyện này thật khó làm, họ tốn không ít công sức mà cũng không làm xong.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "Three defects on one line: wrong pronoun 它们 instead of 他们; `liǎo` instead of `le` for 了; and Vietnamese reverses 也没办成 (\"không làm xong\") into \"để hoàn thành nó\"."
  },
  {
    "id": "fb1e09412aa04549ab223939ac6d86c0",
    "lineIndex": 17,
    "before": "小马闹得事还小吗？连警察都来了！ /Xiǎo Mǎ nào dé shì hái xiǎo ma?",
    "fix": "小马闹的事还小吗？连警察都来了！ /Xiǎo Mǎ nào de shì hái xiǎo ma?",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Wrong particle 得 (`dé`) instead of structural particle 的 (`de`) for section `(2) Trợ từ kết cấu: 的`."
  },
  {
    "id": "fb1e09412aa04549ab223939ac6d86c0",
    "lineIndex": 20,
    "before": "就没用让他出去。 /Lǎo wáng pà érzi nào chūshì lái, jiù méi yòng ràng tā chūqù./",
    "fix": "就没有让他出去。 /Lǎo wáng pà érzi nào chūshì lái, jiù méiyǒu ràng tā chūqù./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 没用 (\"useless\") instead of 没有 (\"did not\"), with matching wrong pinyin `méi yòng`."
  },
  {
    "id": "fb1e09412aa04549ab223939ac6d86c0",
    "lineIndex": 38,
    "before": "nào chū liǎo shì,",
    "fix": "nào chūle shì,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 闹出了事 is `le`, not `liǎo`."
  },
  {
    "id": "fb5544595a064b2a986d55bdc050020b",
    "lineIndex": 27,
    "before": "张大夫士专家，找他看病要挂专家号。 /Zhāng dàfū shì zhuānjiā,",
    "fix": "张大夫是专家，找他看病要挂专家号。 /Zhāng dàifu shì zhuānjiā,",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 士 instead of 是 (\"is\"), and 大夫 (\"doctor\") is `dàifu`, not `dàfū`."
  },
  {
    "id": "fb5544595a064b2a986d55bdc050020b",
    "lineIndex": 30,
    "before": "khám với chuyện gia",
    "fix": "khám với chuyên gia",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo `chuyện gia` for `chuyên gia` (and pinyin `bu` missing tone -> `bù`)."
  },
  {
    "id": "fb5544595a064b2a986d55bdc050020b",
    "lineIndex": 33,
    "before": "- 在有的大医院里，挂(一)个专家号特别难。 /Zài yǒu de dà yīyuàn lǐ, guà (yī) gè zhuānjiā hào tèbié nán./ Ở những bệnh viện lớn, thì việc đăng ký lấy số của những bác sĩ chuyên gia là việc rất là khó khăn.",
    "fix": "- 他今天挂了很多号。 /Tā jīntiān guàle hěnduō hào./ Hôm nay anh ấy đã lấy rất nhiều số khám.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Section (7) specifies inserting 了 + 很多 / 不少, but example uses 挂(一)个专家号 instead."
  },
  {
    "id": "fe1fe375608146de96b100aaa51c9b54",
    "lineIndex": 27,
    "before": "他每个星期都要游三次冰。 /Tā měi gè xīngqí dōu yào yóu sāncì bīng./",
    "fix": "他每个星期都要游三次泳。 /Tā měi gè xīngqí dōu yào yóu sāncì yǒng./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 冰 (`bīng`, \"ice\") instead of 泳 (`yǒng`, \"swim\")."
  },
  {
    "id": "fe1fe375608146de96b100aaa51c9b54",
    "lineIndex": 30,
    "before": "- 我们现游会儿泳，然后再回家。/Wǒmen xiàn yóu huìr yǒng, ránhòu zài huí jiā./",
    "fix": "- 我们先游会儿泳，然后再回家。 /Wǒmen xiān yóu huìr yǒng, ránhòu zài huí jiā./ Chúng ta bơi một lát trước, rồi mới về nhà.",
    "severity": "critical",
    "category": "missing_vi",
    "issue": "Wrong character 现 (`xiàn`) instead of 先 (`xiān`, \"first\"), AND completely missing Vietnamese translation after `/pinyin/`."
  },
  {
    "id": "ff55d541885648dfb4ac973ada2ae70c",
    "lineIndex": 17,
    "before": "háishì chū liǎo shì.",
    "fix": "háishì chūle shì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 出了事 is `le`, not `liǎo`."
  },
  {
    "id": "ff55d541885648dfb4ac973ada2ae70c",
    "lineIndex": 30,
    "before": "xué jiào zhǔn bǎ",
    "fix": "xuéxiào zhǔn bǎ",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "学校 (\"school\") is `xuéxiào`, not `xué jiào`."
  },
  {
    "id": "ff55d541885648dfb4ac973ada2ae70c",
    "lineIndex": 34,
    "before": "Định ngữ mang tính xác :",
    "fix": "Định ngữ mang tính xác định:",
    "severity": "minor",
    "category": "missing_field",
    "issue": "Missing word `định` in \"Định ngữ mang tính xác định\"."
  },
  {
    "id": "ff55d541885648dfb4ac973ada2ae70c",
    "lineIndex": 36,
    "before": "/Zhǐyào rénxīn qí, shēngchǎn kěndìng chū bùliǎo shì./ Xảy ra chuyện như cậy, tôi thấy mất mặt lắm.",
    "fix": "/Chūle zhè zhǒng shì, wǒ juéde hěn diūliǎn./ Xảy ra chuyện như vậy, tôi thấy mất mặt lắm.",
    "severity": "critical",
    "category": "pinyin_garbled",
    "issue": "Completely wrong pinyin pasted from previous example (`Zhǐyào rénxīn qí...` is from line 33), plus Vietnamese typo `cậy` for `vậy`."
  },
  {
    "id": "ff55d541885648dfb4ac973ada2ae70c",
    "lineIndex": 37,
    "before": "(8) Trợ tình động thái",
    "fix": "(8) Trợ từ động thái",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Vietnamese typo `Trợ tình` for `Trợ từ`."
  },
  {
    "id": "ff55d541885648dfb4ac973ada2ae70c",
    "lineIndex": 39,
    "before": "Từ nhỏ đến lớn anh ấy chưa từng gặp sự cố gì.",
    "fix": "Từ nhỏ đến lớn anh ấy chỉ từng xảy ra sự cố một lần.",
    "severity": "critical",
    "category": "wrong_vi",
    "issue": "只出过一次事 means \"only happened ONCE\", contradicting Vietnamese \"chưa từng gặp sự cố gì\" (\"never happened\")."
  },
  {
    "id": "74ab6685ffa24d4fa49648978a93a8eb",
    "lineIndex": 14,
    "before": "qǐzhe hōng, nǚháimen zuò zài jiàoshì lǐ shuōzhe, xiàozhe./ (2) Đại từ nghi vấn: 什么",
    "fix": "qǐzhe hòng, nǚháimen zuò zài jiàoshì lǐ shuōzhe, xiàozhe./ Sau giờ học, mấy cậu con trai chạy tới chạy lui hò reo gây ồn, còn mấy cô con gái ngồi trong lớp nói nói cười cười.",
    "severity": "critical",
    "category": "missing_vi",
    "issue": "Missing Vietnamese translation; section header `(2) Đại từ nghi vấn: 什么` was accidentally concatenated onto this line (should be its own entry); also 起哄 is 4th tone `hòng`, not `hōng`."
  },
  {
    "id": "74ab6685ffa24d4fa49648978a93a8eb",
    "lineIndex": 16,
    "before": "qǐ shénme hōng a?",
    "fix": "qǐ shénme hòng a?",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "起哄 is 4th tone `hòng`, not 1st tone `hōng`."
  },
  {
    "id": "74ab6685ffa24d4fa49648978a93a8eb",
    "lineIndex": 19,
    "before": "qǐle yīzhèn hōng,",
    "fix": "qǐle yīzhèn hòng,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "起哄 is 4th tone `hòng`, not 1st tone `hōng`."
  },
  {
    "id": "74ab6685ffa24d4fa49648978a93a8eb",
    "lineIndex": 22,
    "before": "qǐ yīcì hōng,",
    "fix": "qǐ yīcì hòng,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "起哄 is 4th tone `hòng`, not 1st tone `hōng`."
  },
  {
    "id": "00b8466551ff459b9193b1d08057c36c",
    "lineIndex": 4,
    "before": "Xiàozhǎng de fǎ yán",
    "fix": "Xiàozhǎng de fāyán",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 in 发言 is 1st tone `fā`, not 3rd tone `fǎ`."
  },
  {
    "id": "044c47bbce7c4265a55003330158e90b",
    "lineIndex": 14,
    "before": "rồi cú đầu lần lượt rời đi.",
    "fix": "rồi cúi đầu lần lượt rời đi.",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo `cú đầu` for `cúi đầu`."
  },
  {
    "id": "044c47bbce7c4265a55003330158e90b",
    "lineIndex": 17,
    "before": "xué huì liǎo rúhé",
    "fix": "xuéhuìle rúhé",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 学会了 is `le`, not `liǎo`."
  },
  {
    "id": "044c47bbce7c4265a55003330158e90b",
    "lineIndex": 23,
    "before": "他给王大爷敬了不少先队礼。 /Tā gěi wáng dàyé jìng liǎo bù shàoxiānduì lǐ./",
    "fix": "他给王大爷敬了不少少先队礼。 /Tā gěi wáng dàyé jìngle bùshǎo shàoxiānduì lǐ./",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Dropped character 少 in 少先队礼 (reads 不少先队礼 instead of 不少少先队礼), plus `liǎo` instead of `le` for 了 and merged `bù shàoxiānduì`."
  },
  {
    "id": "08a78ca418b34dbcbe865ca750fbfaa0",
    "lineIndex": 17,
    "before": "今天你们拼命来也得赢她们，宁肯累得 倒下也不能落后！” /Jiàoliàn duì duìyuán shuō:“Jīntiān nǐmen pīnmìng lái yě dé yíng tāmen, nìngkěn lèi dé dào xià yě bùnéng luòhòu!”/",
    "fix": "今天你们拼出命来也得赢她们，宁肯累得倒下也不能落后！” /Jiàoliàn duì duìyuán shuō:“Jīntiān nǐmen pīn chū mìng lái yě děi yíng tāmen, nìngkěn lèi de dǎoxià yě bùnéng luòhòu!”/",
    "severity": "major",
    "category": "typo_zh",
    "issue": "Missing 出 in 拼出命来 (section `(2)` requires `出……来`), plus three pinyin tone errors: `yě dé` -> `yě děi`, `lèi dé` -> `lèi de`, and `dào xià` -> `dǎoxià` (fall down)."
  },
  {
    "id": "099cbb7f7bc342c6ac9746981eea6db4",
    "lineIndex": 20,
    "before": "nǐ dé zìjǐ juédìng,",
    "fix": "nǐ děi zìjǐ juédìng,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 meaning \"must\" is `děi`, not `dé`."
  },
  {
    "id": "8df4305e1484478ea588c2aa27d19f2a",
    "lineIndex": 8,
    "before": "Sân khấu sẽ bắt đầu vào đúng 7 giờ 15 phút tối.",
    "fix": "Sân khấu đã mở màn đúng lúc 7 giờ 15 phút tối.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "开了幕 is completed/past tense (\"đã mở màn\"), not future \"sẽ bắt đầu\"."
  },
  {
    "id": "91684ff0009e452389802c1b7389ab6c",
    "lineIndex": 4,
    "before": "xīn qǐcǎoliǎo yī fèn",
    "fix": "xīn qǐcǎole yī fèn",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Aspect particle 了 in 起草了 is `le`, not `liǎo`."
  },
  {
    "id": "904d637af97c433c931c314bd037a101",
    "lineIndex": 32,
    "before": "李芳已经坏了九个月的孕了，很快就要生孩子了。 /Lǐfāng yǐjīng huàile jiǔ gè yuè de yùnle,",
    "fix": "李芳已经怀了九个月的孕了，很快就要生孩子了。 /Lǐfāng yǐjīng huáile jiǔ gè yuè de yùnle,",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 坏 (`huài`, \"broken\") instead of 怀 (`huái`, \"pregnant\")."
  },
  {
    "id": "913465300b264c368221104d7b9d13b4",
    "lineIndex": 13,
    "before": "- 他称心如意地实现了自己的计划。 /Tā chènxīn rúyì de shíxiànle zìjǐ de jìhuà./ Anh ấy đã hoàn thành kế hoạch của mình một cách mãn nguyện.",
    "fix": "- 他觉得很不称心。 /Tā juéde hěn bù chènxīn./ Anh ấy cảm thấy rất không vừa lòng.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Section `(4) Làm tân ngữ:` repeats the exact example from `(1) Làm trạng ngữ:` where 称心 is an adverbial (称心如意地), not an object."
  },
  {
    "id": "913465300b264c368221104d7b9d13b4",
    "lineIndex": 20,
    "before": "tā kě chēngle xīnle.",
    "fix": "tā kě chènle xīnle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "称 meaning \"suit/satisfy\" in 称心 is 4th tone `chèn`, not 1st tone `chēng`."
  },
  {
    "id": "913465300b264c368221104d7b9d13b4",
    "lineIndex": 23,
    "before": "kěyǐ chēng tā de xīnle.",
    "fix": "kěyǐ chèn tā de xīnle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "称 meaning \"suit/satisfy\" is 4th tone `chèn`, not 1st tone `chēng`."
  },
  {
    "id": "913465300b264c368221104d7b9d13b4",
    "lineIndex": 24,
    "before": "cái chēngle qīzi de xīn.",
    "fix": "cái chènle qīzi de xīn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "称 meaning \"suit/satisfy\" is 4th tone `chèn`, not 1st tone `chēng`."
  },
  {
    "id": "98b0ecf742ca4571a9bd400ceed6bab7",
    "lineIndex": 21,
    "before": "我们的后背会接好我们的班的。",
    "fix": "我们的后辈会接好我们的班的。",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 后背 (\"back of the body\") instead of 后辈 (\"younger generation / descendants\")."
  },
  {
    "id": "9c3a71b5d969471ba6a7d98e6974559f",
    "lineIndex": 14,
    "before": "Trường ngữ âm tiếng Trung năm ngoái mở lớp nhưng hiệu quả không tốt nên năm nay không mở nữa.",
    "fix": "Môn ngữ âm học tiếng Trung nhà trường đã mở lớp năm ngoái nhưng hiệu quả không tốt nên năm nay không mở nữa.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "汉语语音学 is the course (\"Ngữ âm học tiếng Trung\"), not \"Trường ngữ âm tiếng Trung\" (学校 is \"the school\")."
  },
  {
    "id": "9c3a71b5d969471ba6a7d98e6974559f",
    "lineIndex": 36,
    "before": "(9) Trợ từ động thái + Định ngữ xác định + Định ngữ mang tính sửa đổi: 的 +",
    "fix": "(9) Trợ từ kết cấu + Định ngữ xác định + Định ngữ mang tính sửa đổi: 的 +",
    "severity": "major",
    "category": "grammar_rule",
    "issue": "的 is a structural particle (\"Trợ từ kết cấu\"), not an aspect particle (\"Trợ từ động thái\")."
  },
  {
    "id": "7729db3491ab465f8dd56a5e999c13ed",
    "lineIndex": 20,
    "before": "bèi jīnglǐ fǎ xiàn le,",
    "fix": "bèi jīnglǐ fāxiànle,",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 in 发现 is 1st tone `fā`, not 3rd tone `fǎ`."
  },
  {
    "id": "7729db3491ab465f8dd56a5e999c13ed",
    "lineIndex": 23,
    "before": "cậu không thể đẻ người khác biết, cậu không thể để mình mất thể diện được.",
    "fix": "cậu không thể để người khác biết, tôi không thể để mất thể diện được.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "Wrong pronoun (`我可丢不起人` = \"tôi không thể để mất thể diện\", not \"cậu\") plus Vietnamese typo `đẻ` -> `để`."
  },
  {
    "id": "7729db3491ab465f8dd56a5e999c13ed",
    "lineIndex": 26,
    "before": "zhīdào zījǐ de shuǐpíng",
    "fix": "zhīdào zìjǐ de shuǐpíng",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "自己 is `zìjǐ` (4th + 3rd tone), not `zījǐ`."
  },
  {
    "id": "7729db3491ab465f8dd56a5e999c13ed",
    "lineIndex": 35,
    "before": "wǒ dū méiliǎn jiàn rénle.",
    "fix": "wǒ dōu méiliǎn jiàn rénle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "都 (\"even/all\") is `dōu`, not `dū`."
  },
  {
    "id": "7729db3491ab465f8dd56a5e999c13ed",
    "lineIndex": 38,
    "before": "diū jǐnle rén.",
    "fix": "diū jìnle rén.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "尽 meaning \"exhaust/completely\" in 丢尽了人 is 4th tone `jìn`, not 3rd tone `jǐn`."
  },
  {
    "id": "79cdf8f2c65c4ce49326f2e3c135c530",
    "lineIndex": 7,
    "before": "nǐ dé xiàng tā dàoqiàn.",
    "fix": "nǐ děi xiàng tā dàoqiàn.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "得 meaning \"must/should\" is `děi`, not `dé`."
  },
  {
    "id": "79cdf8f2c65c4ce49326f2e3c135c530",
    "lineIndex": 20,
    "before": "(2) Đoản ngữ số lượng/ Lượng :",
    "fix": "(2) Đoản ngữ số lượng/ Lượng từ:",
    "severity": "minor",
    "category": "missing_field",
    "issue": "Missing word `từ` in \"Lượng từ\"."
  },
  {
    "id": "79f1f1d7bbd84fc6a0eacccef0ae5aed",
    "lineIndex": 5,
    "before": "Yīcháng zhèngzhìyīnmóu bīdé tā xiàtái le.",
    "fix": "Yī chǎng zhèngzhì yīnmóu bī de tā xiàtái le.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "场 (measure word for plot/storm) is 3rd tone `chǎng`, not 2nd tone `cháng`; and complement particle 得 in 逼得 is neutral `de`, not `dé`."
  },
  {
    "id": "79f1f1d7bbd84fc6a0eacccef0ae5aed",
    "lineIndex": 15,
    "before": "dòuzhēng zhòng xiàle tái.",
    "fix": "dòuzhēng zhōng xiàle tái.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "中 meaning \"in/during\" is 1st tone `zhōng`, not 4th tone `zhòng`."
  },
  {
    "id": "7d8dbb4036214d3b95bc5f4d2e74024a",
    "lineIndex": 7,
    "before": "他昨天到学校去报道了。",
    "fix": "他昨天到学校去报到了。",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong word 报道 (\"news report\") instead of target verb 报到 (\"report in / check in\")."
  },
  {
    "id": "7d8dbb4036214d3b95bc5f4d2e74024a",
    "lineIndex": 17,
    "before": "tíqián lái fù gè dào.",
    "fix": "tíqián lái bào gè dào.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Wrong pinyin `fù` for 报 (should be `bào`)."
  },
  {
    "id": "8284f23924c34e4eac40ca051ed93649",
    "lineIndex": 9,
    "before": "zhíyí shēng zhòng xiàle kè.",
    "fix": "zhíyí shēng zhōng xiàle kè.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "中 meaning \"amid/in\" is 1st tone `zhōng`, not 4th tone `zhòng`."
  },
  {
    "id": "8284f23924c34e4eac40ca051ed93649",
    "lineIndex": 12,
    "before": "huấn luận viên",
    "fix": "huấn luyện viên",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo `huấn luận viên` for `huấn luyện viên`."
  },
  {
    "id": "85557279d3f04f53bb1da4f6cadfd24a",
    "lineIndex": 7,
    "before": "开模式具体的剪彩时间",
    "fix": "开幕式具体的剪彩时间",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 模式 (\"mode\") instead of 幕式 in 开幕式 (\"opening ceremony\"), with matching wrong pinyin `kāi móshì` -> `kāimùshì`."
  },
  {
    "id": "85f296563c2b4f90b95aa764981b4c6d",
    "lineIndex": 9,
    "before": "shǐ rén fà pàng.",
    "fix": "shǐ rén fāpàng.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "发 in 发胖 (\"gain weight\") is 1st tone `fā`, not 4th tone `fà`."
  },
  {
    "id": "87cbd3c8e4d54816a47611eac4df4aff",
    "lineIndex": 13,
    "before": "juédìng dū bìxū",
    "fix": "juédìng dōu bìxū",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "都 (\"all\") is `dōu`, not `dū`."
  },
  {
    "id": "87cbd3c8e4d54816a47611eac4df4aff",
    "lineIndex": 32,
    "before": "- 这次选举中，投票的人不到五个。 /Zhè cì xuǎnjǔ zhōng, tóupiào de rén bù dào wǔ gè./ Trong cuộc bầu cử này, chưa đến năm người đã bỏ phiếu.",
    "fix": "- 这次选举中，投他票的人不到五个。 /Zhè cì xuǎnjǔ zhōng, tóu tā piào de rén bù dào wǔ gè./ Trong cuộc bầu cử này, chưa đến năm người bỏ phiếu cho anh ấy.",
    "severity": "major",
    "category": "example_mismatch",
    "issue": "Section `(6) Tân ngữ chỉ người: 你、我、他……` requires inserting a person pronoun between 投 and 票, but example uses unsplit 投票的人."
  },
  {
    "id": "87cbd3c8e4d54816a47611eac4df4aff",
    "lineIndex": 41,
    "before": "wéi dàjiā fúwù de.",
    "fix": "wèi dàjiā fúwù de.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Preposition 为 (\"for\") is 4th tone `wèi`, not 2nd tone `wéi`."
  },
  {
    "id": "b5d32e9c11034f9f84771fdbe6fa3e6b",
    "lineIndex": 25,
    "before": "Định ngữ màn tính sửa đổi:",
    "fix": "Định ngữ mang tính sửa đổi:",
    "severity": "minor",
    "category": "wrong_vi",
    "issue": "Obvious Vietnamese typo `màn tính` for `mang tính`."
  },
  {
    "id": "bb1eb2d683b140e290bffd5c81602571",
    "lineIndex": 23,
    "before": "他们公司从来向银行贷过一次款。 /Tāmen gōngsī cónglái xiàng yínháng dàiguò yīcì kuǎn./",
    "fix": "他们公司从来没向银行贷过一次款。 /Tāmen gōngsī cónglái méi xiàng yínháng dàiguò yīcì kuǎn./",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Missing negation 没: sentence literally affirms borrowing once while Vietnamese states \"chưa từng vay tiền ngân hàng một lần nào\"."
  },
  {
    "id": "bb1eb2d683b140e290bffd5c81602571",
    "lineIndex": 26,
    "before": "为了租到那栋写字数，他向银行贷了十年款。 /Wèile zū dào nà dòng xiě zìshù,",
    "fix": "为了租到那栋写字楼，他向银行贷了十年款。 /Wèile zū dào nà dòng xiězìlóu,",
    "severity": "critical",
    "category": "typo_zh",
    "issue": "Wrong character 写字数 (\"word count\") instead of 写字楼 (\"office building\"), with matching wrong pinyin `xiě zìshù`."
  },
  {
    "id": "bc615c17dd4941f28c884539f90e06c2",
    "lineIndex": 10,
    "before": "Míngtiān dì nà chǎng bǐsài hěn zhòngyào, dàjiā yì dìng dé jìnlì.",
    "fix": "Míngtiān de nà chǎng bǐsài hěn zhòngyào, dàjiā yīdìng děi jìnlì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "Structural particle 的 is `de` (not `dì`), and 得 meaning \"must\" is `děi` (not `dé`)."
  },
  {
    "id": "bc615c17dd4941f28c884539f90e06c2",
    "lineIndex": 14,
    "before": "jǐnle lìle.",
    "fix": "jìnle lìle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "尽 meaning \"do one's utmost\" in 尽力 is 4th tone `jìn`, not 3rd tone `jǐn`."
  },
  {
    "id": "bc615c17dd4941f28c884539f90e06c2",
    "lineIndex": 15,
    "before": "jǐnguò lìle.",
    "fix": "jìnguò lìle.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "尽 meaning \"do one's utmost\" is 4th tone `jìn`, not 3rd tone `jǐn`."
  },
  {
    "id": "bc615c17dd4941f28c884539f90e06c2",
    "lineIndex": 18,
    "before": "jǐn (yī) fèn lì.",
    "fix": "jìn (yī) fèn lì.",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "尽 meaning \"do one's utmost\" is 4th tone `jìn`, not 3rd tone `jǐn`."
  },
  {
    "id": "bc615c17dd4941f28c884539f90e06c2",
    "lineIndex": 24,
    "before": "jǐn wǒ de lì",
    "fix": "jìn wǒ de lì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "尽 meaning \"do one's utmost\" is 4th tone `jìn`, not 3rd tone `jǐn`."
  },
  {
    "id": "bc615c17dd4941f28c884539f90e06c2",
    "lineIndex": 27,
    "before": "jǐn wǒ de quánlì",
    "fix": "jìn wǒ de quánlì",
    "severity": "major",
    "category": "pinyin_tone",
    "issue": "尽 meaning \"do one's utmost\" is 4th tone `jìn`, not 3rd tone `jǐn`."
  },
  {
    "id": "bd16105fa7f4420b9f47e453f9cea6bd",
    "lineIndex": 20,
    "before": "lúc thi hành phát luật thì luôn muốn được khoan hồng.",
    "fix": "lúc thi hành pháp luật thì luôn nương tay.",
    "severity": "major",
    "category": "wrong_vi",
    "issue": "手下留情 means \"nương tay / nhẹ tay\" (show leniency to others), not \"muốn được khoan hồng\" (want leniency); plus typo `phát luật` for `pháp luật`."
  },
  {
    "id": "d3ef368581d84ff299e07e5957d8404c",
    "lineIndex": 4,
    "severity": "critical",
    "category": "typo_zh",
    "before": "最有经验的老医生从北京赶来的专家，一起对这起罕见的病例进行了会诊。 /Zhè jiā yīyuàn lǐ zuì yǒu jīngyàn de lǎo yīshēng cóng běijīng gǎn lái de zhuānjiā,",
    "fix": "最有经验的老医生连同从北京赶来的专家，一起对这起罕见的病例进行了会诊。 /Zhè jiā yīyuàn lǐ zuì yǒu jīngyàn de lǎo yīshēng liántóng cóng Běijīng gǎn lái de zhuānjiā,",
    "issue": "Câu ví dụ và pinyin bị mất từ mục tiêu 连同 (liántóng)."
  },
  {
    "id": "4a7265e38d5a42f4839b2fad57d22518",
    "lineIndex": 4,
    "severity": "critical",
    "category": "typo_zh",
    "before": "不必下脆，鞠躬就可以了。 /Xiànzài wǎnbèi gěi zhǎngbèi bàinián, bùbì xià cuì,",
    "fix": "不必下跪，鞠躬就可以了。 /Xiànzài wǎnbèi gěi zhǎngbèi bàinián, bùbì xiàguì,",
    "issue": "Sai chữ 脆 (giòn) thay vì 跪 (quỳ) trong 下跪."
  },
  {
    "id": "1128fecbf5c5430080e49249a3c93b5f",
    "lineIndex": 4,
    "severity": "major",
    "category": "typo_zh",
    "before": "办公室时间，不许看电影。 /Xiànzài shì bàngōngshì shíjiān,",
    "fix": "办公时间，不许看电影。 /Xiànzài shì bàngōng shíjiān,",
    "issue": "Dư chữ 室: 办公时间 (giờ làm việc), không phải 办公室时间."
  },
  {
    "id": "e35986d4d2664befb86525b7ee456e57",
    "lineIndex": 22,
    "severity": "major",
    "category": "pinyin_tone",
    "before": "Zhè jiā qì yè",
    "fix": "Zhè jiā qǐyè",
    "issue": "Sai thanh điệu 企业: qǐyè (thanh 3), không phải qì yè."
  },
  {
    "id": "3fba420113024767b87899d3da8fbe4f",
    "lineIndex": 4,
    "severity": "major",
    "category": "pinyin_tone",
    "before": "dànshì nǔlì gēng zhòngyào.",
    "fix": "dànshì nǔlì gèng zhòngyào.",
    "issue": "Sai thanh điệu 更 (hơn): gèng (thanh 4), không phải gēng."
  },
  {
    "id": "3fba420113024767b87899d3da8fbe4f",
    "lineIndex": 5,
    "severity": "major",
    "category": "typo_zh",
    "before": "给我们带来了顺利，可是也给我们带来了麻烦。 /Wǎngluò gùrán gěi wǒmen dài láile shùnlì,",
    "fix": "给我们带来了便利，可是也给我们带来了麻烦。 /Wǎngluò gùrán gěi wǒmen dàiláile biànlì,",
    "issue": "Sai từ 顺利 (thuận lợi/suôn sẻ) thay vì 便利 (tiện lợi) khớp bản dịch."
  },
  {
    "id": "03848f908b0f457e820ebf945c348c1a",
    "lineIndex": 3,
    "severity": "major",
    "category": "pinyin_tone",
    "before": "kuāngjià nèi",
    "fix": "kuàngjià nèi",
    "issue": "Sai thanh điệu 框 trong 框架: kuàngjià (thanh 4), không phải kuāngjià."
  },
  {
    "id": "0aab0edada9e4e97985e39a62c567ea4",
    "lineIndex": 2,
    "severity": "major",
    "category": "wrong_vi",
    "before": "Phát súng của Tiểu Triệu",
    "fix": "Cú sút của Tiểu Triệu",
    "issue": "射门 trong bóng đá là cú sút, không phải phát súng."
  },
  {
    "id": "0aab0edada9e4e97985e39a62c567ea4",
    "lineIndex": 5,
    "severity": "minor",
    "category": "typo_zh",
    "before": "飞快的擦了过去",
    "fix": "飞快地擦了过去",
    "issue": "Trợ từ trạng ngữ trước động từ phải dùng 地 thay vì 的."
  },
  {
    "id": "1110b5091adf45db942c9be352d5bf9d",
    "lineIndex": 4,
    "severity": "major",
    "category": "typo_zh",
    "before": "走了学校的门口。 /Dàjiā shuō zhe xiào zhe zǒu le xuéxiào de ménkǒu./",
    "fix": "走到了学校门口。 /Dàjiā shuōzhe xiàozhe zǒu dàole xuéxiào ménkǒu./",
    "issue": "Thiếu bổ ngữ 到 trong 走到."
  },
  {
    "id": "6ade6b28c1d746bd97cd1897fa404fb9",
    "lineIndex": 2,
    "severity": "minor",
    "category": "pinyin_tone",
    "before": "Dāyìng wàijiāobùzhǎng",
    "fix": "Dāying wàijiāobùzhǎng",
    "issue": "应 trong 答应 đọc thanh nhẹ (dāying)."
  },
  {
    "id": "5ed314f8f77e4cb89229e4ce2a4127be",
    "lineIndex": 6,
    "severity": "major",
    "category": "pinyin_tone",
    "before": "xìng zhí",
    "fix": "xìngzhì",
    "issue": "Sai thanh điệu 性质: xìngzhì (thanh 4), không phải xìng zhí."
  },
  {
    "id": "5ed314f8f77e4cb89229e4ce2a4127be",
    "lineIndex": 10,
    "severity": "major",
    "category": "pinyin_tone",
    "before": "fàng zháo",
    "fix": "fàngzhe",
    "issue": "Trợ từ động thái 着 đọc thanh nhẹ zhe, không phải zháo."
  },
  {
    "id": "de09de0df97b4d9480686837faa4a418",
    "lineIndex": 8,
    "severity": "major",
    "category": "wrong_vi",
    "before": "Trộm tới đây không phải chỉ có mình cậu chứ?",
    "fix": "Lén tới đây không chỉ có mình cậu chứ?",
    "issue": "偷偷 là \"lén lút\", không phải \"trộm\"."
  },
  {
    "id": "53173e05615844aea24c2ab182848d3f",
    "lineIndex": 4,
    "severity": "major",
    "category": "pinyin_tone",
    "before": "hěn yǒu lǐmào dì gēn tā dàoxiè",
    "fix": "hěn yǒu lǐmào de gēn tā dàoxiè",
    "issue": "Trợ từ kết cấu 地 trước động từ đọc thanh nhẹ de, không phải dì."
  }
];
