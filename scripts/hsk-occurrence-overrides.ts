// Auto-consolidated multi-occurrence HSK word/sense fixes and restored Coursera drops
// Applied during `pnpm data:build` without mutating raw Coursera captures.
import type { HskWordFix } from './audit-overrides.ts';

export interface RestoredCourseraOccurrence {
  w: string;
  targetLessonId: string;
  hskLevel: 'HSK 1' | 'HSK 2' | 'HSK 3' | 'HSK 4' | 'HSK 5' | 'HSK 6';
  courseSlug: 'hsk-1' | 'hsk-2' | 'hsk-3' | 'hsk-3-part2' | 'hsk-4' | 'chinese-for-hsk5' | 'chinese-for-hsk-6';
  courseName: string;
  moduleIndex: number;
  moduleTitle: string;
  lessonIndex: number;
  lessonTitle: string;
  itemId: string;
  itemUrl: string;
  rawSourcePath: string;
  rawSnippet: string;
  p: string;
  m: string;
  mEn: string;
  reason: string;
}

export const COURSERA_RESTORED_OCCURRENCES: RestoredCourseraOccurrence[] = [
  {
    "w": "包括",
    "targetLessonId": "hsk5-chinese-for-hsk5-m14-l01-p44",
    "hskLevel": "HSK 5",
    "courseSlug": "chinese-for-hsk5",
    "courseName": "Chinese for HSK 5",
    "moduleIndex": 14,
    "moduleTitle": "HSK五级新增词汇",
    "lessonIndex": 1,
    "lessonTitle": "HSK（五级）新增词汇（1300个）",
    "itemId": "vfHUz",
    "itemUrl": "https://www.coursera.org/learn/chinese-for-hsk5/supplement/vfHUz/hsk-wu-ji-xin-zeng-ci-hui",
    "rawSourcePath": "data/raw/coursera/chinese-for-hsk5.json",
    "rawSnippet": "包裹 包含 包括 薄 宝贝",
    "p": "bāokuò",
    "m": "bao gồm",
    "mEn": "to include, consist of",
    "reason": "Khôi phục từ phụ lục HSK 5 (vfHUz) bị META_STOP trong extract-coursera.ts lọc nhầm."
  },
  {
    "w": "词汇",
    "targetLessonId": "hsk5-chinese-for-hsk5-m14-l01-p44",
    "hskLevel": "HSK 5",
    "courseSlug": "chinese-for-hsk5",
    "courseName": "Chinese for HSK 5",
    "moduleIndex": 14,
    "moduleTitle": "HSK五级新增词汇",
    "lessonIndex": 1,
    "lessonTitle": "HSK（五级）新增词汇（1300个）",
    "itemId": "vfHUz",
    "itemUrl": "https://www.coursera.org/learn/chinese-for-hsk5/supplement/vfHUz/hsk-wu-ji-xin-zeng-ci-hui",
    "rawSourcePath": "data/raw/coursera/chinese-for-hsk5.json",
    "rawSnippet": "闯 创造 吹 词汇 辞职 此外",
    "p": "cíhuì",
    "m": "từ vựng",
    "mEn": "vocabulary",
    "reason": "Khôi phục từ phụ lục HSK 5 (vfHUz @1163) bị META_STOP lọc nhầm."
  },
  {
    "w": "以及",
    "targetLessonId": "hsk5-chinese-for-hsk5-m14-l01-p44",
    "hskLevel": "HSK 5",
    "courseSlug": "chinese-for-hsk5",
    "courseName": "Chinese for HSK 5",
    "moduleIndex": 14,
    "moduleTitle": "HSK五级新增词汇",
    "lessonIndex": 1,
    "lessonTitle": "HSK（五级）新增词汇（1300个）",
    "itemId": "vfHUz",
    "itemUrl": "https://www.coursera.org/learn/chinese-for-hsk5/supplement/vfHUz/hsk-wu-ji-xin-zeng-ci-hui",
    "rawSourcePath": "data/raw/coursera/chinese-for-hsk5.json",
    "rawSnippet": "疑问 乙 以及 以来 亿",
    "p": "yǐjí",
    "m": "cũng như, và (văn viết)",
    "mEn": "as well as, along with",
    "reason": "Khôi phục lượt xuất hiện phụ lục HSK 5 (vfHUz @7045) bị META_STOP lọc nhầm (đã có trong M2L4)."
  },
  {
    "w": "视频",
    "targetLessonId": "hsk6-chinese-for-hsk-6-m14-l01-p84",
    "hskLevel": "HSK 6",
    "courseSlug": "chinese-for-hsk-6",
    "courseName": "Chinese for HSK 6",
    "moduleIndex": 14,
    "moduleTitle": "HSK6级新增词汇",
    "lessonIndex": 1,
    "lessonTitle": "HSK（六级）新增词汇（2500个）",
    "itemId": "hsXZU",
    "itemUrl": "https://www.coursera.org/learn/chinese-for-hsk-6/supplement/hsXZU/hsk6ji-xin-zeng-ci-hui",
    "rawSourcePath": "data/raw/coursera/chinese-for-hsk-6.json",
    "rawSnippet": "试图 试验 视力 视频 视线 视野",
    "p": "shìpín",
    "m": "video, đoạn phim",
    "mEn": "video",
    "reason": "Khôi phục từ phụ lục HSK 6 (hsXZU @17137) bị META_STOP lọc nhầm."
  },
  {
    "w": "喂",
    "targetLessonId": "hsk6-chinese-for-hsk-6-m14-l01-p84",
    "hskLevel": "HSK 6",
    "courseSlug": "chinese-for-hsk-6",
    "courseName": "Chinese for HSK 6",
    "moduleIndex": 14,
    "moduleTitle": "HSK6级新增词汇",
    "lessonIndex": 1,
    "lessonTitle": "HSK（六级）新增词汇（2500个）",
    "itemId": "hsXZU",
    "itemUrl": "https://www.coursera.org/learn/chinese-for-hsk-6/supplement/hsXZU/hsk6ji-xin-zeng-ci-hui",
    "rawSourcePath": "data/raw/coursera/chinese-for-hsk-6.json",
    "rawSnippet": "卫星 未免 畏惧 喂（动词） 蔚蓝",
    "p": "wèi",
    "m": "cho ăn, đút ăn, nuôi (động từ)",
    "mEn": "to feed (verb)",
    "reason": "Khôi phục lượt xuất hiện phụ lục HSK 6 (hsXZU @19399, \"喂（动词）\") bị loại do ngoặc chú thích."
  },
  {
    "w": "呀",
    "targetLessonId": "hsk1-hsk-1-m05-l25",
    "hskLevel": "HSK 1",
    "courseSlug": "hsk-1",
    "courseName": "Chinese for HSK 1",
    "moduleIndex": 5,
    "moduleTitle": "Daily life",
    "lessonIndex": 27,
    "lessonTitle": "Lesson 4 我会做中国菜 Wǒ huì zuò Zhōngguó cài I can cook Chinese food",
    "itemId": "s4idR",
    "itemUrl": "https://www.coursera.org/learn/hsk-1/supplement/s4idR/sheng-ci-shengci-new-words",
    "rawSourcePath": "data/raw/coursera/hsk-1.json",
    "rawSnippet": "<td><text>7</text></td><td><text>*呀</text></td><td><text>ya</text></td><td><text>\"softening\" particle used in questions",
    "p": "ya",
    "m": "à, nha, nhé (trợ từ làm dịu giọng trong câu hỏi)",
    "mEn": "\"softening\" particle used in questions",
    "reason": "Khôi phục lượt xuất hiện *呀 trong bảng 生词 HSK 1 M5L4 (s4idR)."
  }
];

export const HSK_MULTI_OCC_WORD_FIXES: Record<string, HskWordFix> = {
  "叫": {
    "m": "Gọi, gọi là (tên); bảo, rủ (ai làm gì); kêu"
  },
  "给": {
    "m": "(động từ) cho, đưa cho, tặng cho; (giới từ) cho, gửi cho, làm giúp"
  },
  "在": {
    "mEn": "to be at/in/on (location); (adv) currently, in the process of"
  },
  "工作": {
    "m": "Làm việc; công việc"
  },
  "会": {
    "mEn": "can (learned skill); will (likelihood)"
  },
  "呀": {
    "m": "à, nha, nhé, ấy (trợ từ ngữ khí); ô, á, chà (thán từ)",
    "mEn": "modal particle (after a, e, i, u); ah, oh"
  },
  "几": {
    "mEn": "how many; several, a few"
  },
  "分": {
    "m": "(Lượng) phút; xu (1/100 tệ); (Danh) điểm",
    "mEn": "minute; fen (1/100 yuan); point, score"
  },
  "嗯": {
    "p": "ńg / ňg / ǹg",
    "m": "(ńg) hả, hử, sao; (ňg) ồ, à; (ǹg) ừ, ừm, vâng"
  },
  "要": {
    "mEn": "want; need, take (time); must; will"
  },
  "回家": {
    "m": "Về nhà, quay về nhà"
  },
  "打车": {
    "m": "Bắt taxi, gọi xe"
  },
  "着": {
    "m": "Trợ từ chỉ trạng thái duy trì, cách thức kèm theo hoặc hành động đang diễn ra"
  },
  "已经": {
    "m": "đã, đã rồi"
  },
  "锻炼": {
    "m": "tập luyện, rèn luyện"
  },
  "包": {
    "m": "(danh từ) bao, cái túi; (động từ) gói, bọc"
  },
  "认真": {
    "m": "Nghiêm túc, chăm chỉ"
  },
  "关": {
    "m": "Đóng; tắt (đèn, thiết bị)"
  },
  "一直": {
    "m": "đi thẳng; luôn luôn, suốt, liên tục"
  },
  "才": {
    "m": "(đến lúc đó) mới; mới chỉ (số lượng ít, mức độ thấp)"
  },
  "成绩": {
    "m": "thành tích, điểm số, kết quả học tập",
    "mEn": "achievement; grade, score"
  },
  "节目": {
    "m": "chương trình, tiết mục"
  },
  "羊肉": {
    "m": "Thịt cừu, thịt dê",
    "mEn": "Mutton, lamb; goat meat"
  },
  "行李箱": {
    "p": "xínglixiāng"
  },
  "一会儿": {
    "p": "yíhuìr"
  },
  "差": {
    "mEn": "(adj) poor, not up to standard; (v) lack, be short of (time)"
  },
  "画": {
    "m": "vẽ; bức tranh"
  },
  "习惯": {
    "m": "thói quen; quen với",
    "mEn": "(n) habit, custom; (v) be used to"
  },
  "经过": {
    "m": "(động từ) đi qua, đi ngang qua; trải qua; (danh từ) quá trình"
  },
  "搬": {
    "mEn": "move; carry; relocate"
  },
  "借": {
    "m": "mượn; cho mượn, cho vay",
    "mEn": "to borrow; to lend"
  },
  "马上": {
    "m": "Lập tức, ngay; sắp, sắp sửa"
  },
  "着急": {
    "m": "lo lắng, sốt ruột"
  },
  "提前": {
    "m": "làm trước, sớm hơn dự định; đẩy sớm lên"
  },
  "材料": {
    "m": "nguyên vật liệu, vật liệu; tài liệu"
  },
  "稍微": {
    "m": "hơi, một chút"
  },
  "大概": {
    "m": "có lẽ, đại khái, sơ lược; khoảng, ước chừng"
  },
  "场": {
    "p": "chǎng / cháng",
    "m": "(chǎng) sân, bãi; (lượng từ) buổi, trận, suất (phim, thi đấu, biểu diễn); (cháng) (lượng từ) cơn, trận (mưa, tuyết, bệnh...)"
  },
  "正": {
    "m": "đang; đúng, vừa, ngay; chính, ngay thẳng",
    "mEn": "in the process of; just, right; straight, upright; main, positive"
  },
  "陪": {
    "m": "đi cùng, ở cùng, bầu bạn, tiếp"
  },
  "乱": {
    "m": "loạn, hỗn loạn; bừa bãi, lung tung",
    "mEn": "messy, disorderly; chaos; carelessly, indiscriminately"
  },
  "收": {
    "mEn": "receive, accept; collect; put away"
  },
  "留": {
    "mEn": "stay, remain; leave (behind); keep"
  },
  "放弃": {
    "mEn": "give up, abandon"
  },
  "代表": {
    "mEn": "n. representative; v. represent, on behalf of"
  },
  "吵": {
    "m": "ồn ào; cãi nhau, làm ầm ĩ, quấy",
    "mEn": "adj. noisy; v. quarrel, make a fuss"
  },
  "断": {
    "m": "đứt, gãy; cắt đứt"
  },
  "口味": {
    "m": "khẩu vị; hương vị, mùi vị"
  },
  "晕": {
    "p": "yūn / yùn",
    "m": "(yūn) chóng mặt, choáng; hôn mê, bất tỉnh; (yùn) say (xe, tàu, máy bay)",
    "mEn": "(yūn) dizzy; faint; (yùn) motion-sick (carsick, seasick, etc.)"
  },
  "根本": {
    "m": "căn bản; (phó từ) hoàn toàn (không), tuyệt nhiên"
  },
  "以来": {
    "m": "từ ... đến nay, trở lại đây"
  },
  "便": {
    "m": "liền, bèn, tức thì; chính là (văn viết của 就)"
  },
  "趁": {
    "m": "nhân lúc, tranh thủ (lúc/thời cơ)"
  },
  "与其": {
    "mEn": "rather than",
    "m": "thay vì, thà... (còn hơn)"
  },
  "除非": {
    "m": "trừ khi, trừ phi, chỉ khi"
  },
  "业余": {
    "m": "nghiệp dư, ngoài giờ; rảnh rỗi"
  },
  "追求": {
    "m": "theo đuổi, chạy theo"
  },
  "财富": {
    "m": "của cải, tài sản"
  },
  "痛快": {
    "m": "sảng khoái, thỏa thích; dứt khoát, thẳng thắn; vui vẻ, thoải mái"
  },
  "甩": {
    "m": "vung, vẫy; bỏ rơi, cắt đuôi, hất bỏ"
  },
  "开发": {
    "m": "khai phá, phát triển, khai thác"
  },
  "创造": {
    "mEn": "(n) creation; (v) create"
  },
  "辞职": {
    "m": "từ chức, nghỉ việc"
  },
  "综合": {
    "mEn": "comprehensive; synthesize"
  },
  "突出": {
    "m": "nổi bật, vượt trội; làm nổi bật"
  },
  "恐怖": {
    "mEn": "terrifying; horrific; terror"
  },
  "移动": {
    "m": "di chuyển, chuyển dời; di động"
  },
  "程序": {
    "m": "trình tự; chương trình (máy tính)"
  },
  "下载": {
    "p": "xiàzài"
  },
  "干脆": {
    "m": "dứt khoát, thẳng thắn; thôi thì cứ"
  },
  "阵": {
    "m": "trận, cơn (lượng từ cho gió, mưa, tuyết...)"
  },
  "支": {
    "m": "cây, chiếc (vật thon dài); đội; bản (nhạc); mã (cổ phiếu) (lượng từ)"
  },
  "出口": {
    "p": "chūkǒu"
  },
  "凭": {
    "mEn": "(v) rely on, depend on; (prep) with, by means of, according to",
    "m": "dựa vào, căn cứ vào, nhờ vào"
  },
  "把握": {
    "m": "nắm vững, nắm chắc; sự nắm chắc, sự tự tin"
  },
  "招待": {
    "mEn": "receive, entertain (guests); serve (customers)"
  },
  "主持": {
    "m": "chủ trì; dẫn chương trình"
  },
  "修改": {
    "m": "chỉnh sửa, sửa đổi"
  },
  "设想": {
    "m": "tưởng tượng, giả tưởng; ý tưởng, dự định"
  },
  "保存": {
    "m": "bảo quản, lưu giữ, bảo tồn"
  },
  "祖先": {
    "mEn": "ancestry, ancestors; progenitor"
  },
  "议论": {
    "mEn": "discussion; argumentation"
  },
  "比喻": {
    "m": "ví von, ẩn dụ; phép ẩn dụ, ví như",
    "mEn": "metaphor; compare, liken"
  },
  "笔试": {
    "m": "thi viết",
    "mEn": "n. written examination"
  },
  "独特": {
    "m": "độc đáo, riêng biệt"
  },
  "询问": {
    "m": "hỏi, hỏi thăm, dò hỏi"
  },
  "打听": {
    "p": "dǎting"
  },
  "何必": {
    "m": "hà tất, cần gì"
  },
  "享受": {
    "mEn": "(v) enjoy; (n) enjoyment, pleasure"
  },
  "促使": {
    "m": "thúc đẩy, thôi thúc, khiến cho"
  },
  "不得了": {
    "p": "bùdéliǎo"
  },
  "不见得": {
    "p": "bújiànde"
  },
  "舍不得": {
    "p": "shěbude"
  },
  "忍不住": {
    "m": "không nhịn được, không kìm được"
  },
  "说不定": {
    "mEn": "(adv) maybe, perhaps; cannot say for sure"
  },
  "无所谓": {
    "mEn": "be indifferent; not matter"
  },
  "加工": {
    "m": "gia công, chế biến"
  },
  "苦恼": {
    "mEn": "adj. distressed; vexed"
  },
  "发表": {
    "m": "đăng tải, công bố; phát biểu"
  },
  "鉴定": {
    "mEn": "v. to appraise; to evaluate; n. appraisal"
  },
  "人家": {
    "p": "rénjia / rénjiā",
    "m": "(rénjia) người ta, anh/chị ấy, mình; (rénjiā) hộ gia đình, nhà dân"
  },
  "大方": {
    "m": "tự nhiên, đàng hoàng, chừng mực; phóng khoáng, xởi lởi"
  },
  "晒": {
    "m": "phơi nắng, phơi; (mạng/khẩu ngữ) khoe, đăng chia sẻ lên mạng",
    "mEn": "bask, dry in the sun; (colloq./online) share, show off"
  },
  "副": {
    "mEn": "deputy; subsidiary; m.w. pair, set, expression"
  },
  "卷": {
    "mEn": "v. roll up; whirl away; m.w. roll, spool",
    "m": "cuộn, gói, xoắn; (lượng từ) cuộn (báo, phim, giấy)"
  },
  "枝": {
    "mEn": "n. branch; m.w. stem, branch (for flowers/pens)",
    "m": "cành, nhánh, que; (lượng từ) cành, bông (hoa có cuống)"
  },
  "以至": {
    "m": "cho đến; đến mức mà, tới nỗi",
    "mEn": "up to, until; conj. to such an extent that, so... that"
  },
  "固然": {
    "m": "tuy rằng, cố nhiên là (dùng với 但是/可是)",
    "mEn": "conj. admittedly; it is true that (paired with 但是/可是)"
  },
  "采访": {
    "mEn": "(n) interview; (v) cover a news story, interview"
  },
  "承担": {
    "mEn": "bear, undertake"
  },
  "佩服": {
    "p": "pèifu"
  },
  "否定": {
    "mEn": "v. to negate, reject, veto; adj. negative"
  },
  "持续": {
    "mEn": "v. to continue, sustain, last"
  },
  "充实": {
    "m": "adj. phong phú, đầy đủ; v. làm phong phú thêm"
  },
  "联合": {
    "mEn": "v. to unite, join forces; n. union, alliance"
  },
  "去世": {
    "mEn": "v. to pass away, die"
  },
  "加剧": {
    "m": "trở nên gay gắt hơn, trầm trọng hơn"
  },
  "爆炸": {
    "mEn": "v./n. to explode; explosion"
  },
  "开支": {
    "m": "n. chi tiêu, khoản chi; v. chi trả"
  },
  "番": {
    "mEn": "m.w. kind/sort; turn, time, effort; -fold (翻一番)"
  },
  "以致": {
    "m": "đến nỗi, dẫn đến (thường chỉ hậu quả xấu)"
  },
  "岩石": {
    "m": "đá, đá tảng, đá gốc"
  },
  "灵感": {
    "m": "cảm hứng, nguồn cảm hứng (sáng tạo)"
  },
  "拧": {
    "p": "níng / nǐng",
    "m": "vắt, xoắn; véo, nhéo (níng) / vặn, xoay (nǐng)",
    "mEn": "twist, wring, pinch (níng); turn, screw (a knob/valve/cap) (nǐng)"
  },
  "灾难": {
    "m": "tai họa, thảm họa"
  },
  "当面": {
    "m": "trước mặt, trực tiếp mặt đối mặt"
  },
  "皆": {
    "m": "đều, thảy đều (văn viết = 都)"
  },
  "不止": {
    "m": "không chỉ, không dừng ở, hơn (một số lượng/mức độ)"
  },
  "异常": {
    "m": "dị thường, khác thường; (phó từ) cực kỳ, hết sức",
    "mEn": "abnormal; adv. unusually, extraordinarily"
  },
  "哭泣": {
    "m": "khóc lóc, khóc thút thít, nức nở"
  },
  "衔接": {
    "m": "liên kết, nối tiếp, kết nối"
  },
  "创作": {
    "mEn": "(n) creation; (v) create"
  },
  "过渡": {
    "mEn": "n./v. transition; to transition"
  },
  "制约": {
    "m": "hạn chế, ràng buộc, chi phối"
  },
  "势必": {
    "m": "tất yếu sẽ, chắc chắn sẽ"
  },
  "迎面": {
    "m": "đối diện, trực diện, phả thẳng vào mặt"
  },
  "怠慢": {
    "m": "lơ là, tiếp đãi sơ sài, lạnh nhạt, chậm trễ"
  },
  "界限": {
    "m": "ranh giới, đường ranh giới; giới hạn"
  },
  "扛": {
    "m": "vác (trên vai)"
  },
  "媒介": {
    "m": "phương tiện truyền thông, vật trung gian"
  },
  "专程": {
    "m": "chuyên chuyến, đích thân đi riêng (vì việc gì đó)"
  },
  "胡乱": {
    "m": "qua loa; bừa bãi, lung tung, tùy tiện"
  },
  "时而": {
    "m": "thỉnh thoảng; lúc thì… lúc thì…"
  },
  "心得": {
    "m": "kinh nghiệm đúc kết, bài học rút ra, tâm đắc"
  },
  "精心": {
    "mEn": "meticulously, painstakingly; elaborate"
  },
  "迹象": {
    "m": "dấu hiệu, triệu chứng"
  },
  "遗传": {
    "m": "di truyền"
  },
  "挑剔": {
    "p": "tiāoti"
  },
  "纯粹": {
    "m": "thuần túy, hoàn toàn chỉ là; thuần khiết, tinh khiết",
    "mEn": "adv. purely; sheer; downright; adj. pure"
  },
  "忽略": {
    "m": "bỏ sót, vô tình bỏ qua, lơ là không để ý tới"
  },
  "灵敏": {
    "m": "nhạy bén, nhanh nhạy, linh hoạt"
  },
  "开阔": {
    "m": "rộng rãi, rộng lớn; mở mang, mở rộng (tầm mắt, tư duy)",
    "mEn": "adj. wide, open; tolerant, liberal; v. broaden, widen (horizons)"
  },
  "释放": {
    "m": "thả ra, phóng thích; giải phóng, giải tỏa, xả (áp lực, cảm xúc, năng lượng)"
  },
  "不由得": {
    "mEn": "adv. can't help (doing); involuntarily; v. leave sb. no choice"
  },
  "未免": {
    "mEn": "rather too; really a bit (mild disapproval)"
  },
  "压抑": {
    "m": "dồn nén, kìm nén, ức chế"
  },
  "偏偏": {
    "m": "lại, cứ cố tình ngược lại; oái oăm thay, trớ trêu thay"
  },
  "转移": {
    "m": "chuyển dời, đổi vị trí; chuyển hướng (sự chú ý, tài sản)"
  },
  "预期": {
    "m": "dự kiến, dự đoán, kỳ vọng; mức dự báo"
  },
  "一度": {
    "m": "một thời, một dạo, từng có lúc"
  },
  "频繁": {
    "m": "thường xuyên, dày đặc, liên tục"
  },
  "通俗": {
    "m": "bình dân, dễ hiểu, phổ thông"
  },
  "寂静": {
    "m": "tĩnh lặng, yên ắng, yên lặng"
  },
  "线索": {
    "m": "đầu mối, manh mối; mạch truyện, đường dây (tác phẩm)"
  },
  "肖像": {
    "m": "chân dung, diện mạo"
  },
  "务必": {
    "m": "nhất định phải, nhớ kỹ phải"
  },
  "挫折": {
    "mEn": "n. setback, frustration; v. frustrate, discourage"
  },
  "慌张": {
    "p": "huāngzhāng"
  },
  "孝顺": {
    "p": "xiàoshùn"
  },
  "巴不得": {
    "p": "bābude"
  },
  "报复": {
    "p": "bàofu"
  },
  "粗鲁": {
    "p": "cūlǔ"
  },
  "惦记": {
    "p": "diànjì"
  },
  "吩咐": {
    "p": "fēnfu"
  },
  "分量": {
    "p": "fènliàng"
  },
  "喉咙": {
    "p": "hóulong"
  },
  "忌讳": {
    "p": "jìhui"
  },
  "娇气": {
    "p": "jiāoqì"
  },
  "口气": {
    "p": "kǒuqì"
  },
  "埋伏": {
    "p": "máifu"
  },
  "迷惑": {
    "p": "míhuò"
  },
  "棉花": {
    "p": "miánhua"
  },
  "摸索": {
    "p": "mōsuǒ"
  },
  "拳头": {
    "p": "quántou"
  },
  "神气": {
    "p": "shénqì"
  },
  "神仙": {
    "p": "shénxiān"
  },
  "首饰": {
    "p": "shǒushi"
  },
  "妥当": {
    "p": "tuǒdang"
  },
  "折磨": {
    "p": "zhémó"
  },
  "指望": {
    "p": "zhǐwang"
  },
  "志气": {
    "p": "zhìqì"
  },
  "领带": {
    "m": "cà vạt"
  },
  "喂": {
    "p": "wèi",
    "m": "alo (khi nghe điện thoại); (động từ) cho ăn, đút ăn",
    "mEn": "hello (on the phone); (v.) to feed"
  },
  "酷": {
    "m": "ngầu, chất",
    "mEn": "cool"
  },
  "多": {
    "m": "nhiều (tính từ); bao nhiêu (phó từ nghi vấn trước tính từ)",
    "mEn": "many, a lot; how (before adj.)"
  },
  "呢": {
    "m": "còn ... thì sao? (hỏi ngược); đâu, thế, nhỉ (trợ từ ngữ khí)"
  },
  "个": {
    "m": "cái, người (lượng từ thông dụng cho người và vật)"
  },
  "没": {
    "m": "chưa, không (phủ định hành động/trạng thái)"
  },
  "站": {
    "m": "bến, trạm (danh từ); đứng (động từ)",
    "mEn": "(n) station, stop; (v) to stand"
  },
  "借给": {
    "p": "jiègěi",
    "mEn": "to lend to"
  },
  "肯定": {
    "m": "chắc chắn, nhất định; khẳng định",
    "mEn": "adj./adv. sure, definitely; (v) affirm"
  },
  "导游": {
    "m": "hướng dẫn viên du lịch"
  },
  "擦": {
    "m": "cọ xước, quệt; lau, chùi, chà",
    "mEn": "v. to scratch, rub against; wipe, polish"
  },
  "生意": {
    "p": "shēngyi"
  },
  "底": {
    "m": "đáy, đế; cuối (thời gian: 年底)"
  },
  "父亲": {
    "p": "fùqin"
  },
  "实在": {
    "p": "shízai"
  },
  "响": {
    "mEn": "v. to ring, make a sound; (adj) loud"
  },
  "好处": {
    "p": "hǎochu",
    "m": "lợi ích, điểm tốt"
  },
  "千万": {
    "p": "qiānwàn",
    "m": "nhất định phải, tuyệt đối (đừng)",
    "mEn": "adv. make sure to; by all means; must"
  },
  "经历": {
    "m": "trải nghiệm, kinh nghiệm (danh từ); từng trải, trải qua (động từ)",
    "mEn": "(n) experience; (v) go through"
  },
  "辣": {
    "m": "cay",
    "mEn": "adj. spicy, hot (taste)"
  },
  "无": {
    "m": "không có, vô-",
    "mEn": "v. not have; without"
  },
  "打扮": {
    "m": "ăn diện, chải chuốt, trang điểm",
    "mEn": "v. to dress up, deck out"
  },
  "超过": {
    "mEn": "v. to exceed; surpass; outstrip"
  },
  "空": {
    "p": "kōng / kòng",
    "m": "(kōng) trống rỗng, rỗng; (kòng) rảnh rỗi, thời gian trống, chỗ trống",
    "mEn": "(kōng) adj. empty, vacant; (kòng) n. free time, spare time; blank space"
  },
  "主意": {
    "p": "zhǔyi",
    "m": "ý tưởng, chủ ý, sáng kiến"
  },
  "优秀": {
    "mEn": "adj. excellent, outstanding"
  },
  "可惜": {
    "mEn": "adj. pitiful; what a pity"
  },
  "性格": {
    "mEn": "n. character, personality, disposition"
  },
  "除了": {
    "m": "trừ ... ra, ngoài ... ra (giới từ)"
  },
  "当": {
    "p": "dāng / dàng",
    "m": "(dāng) khi, lúc; làm, đảm nhiệm; (dàng) coi như, xem như"
  }
};

export const LESSON_SENSE_OVERRIDES: Record<string, { p?: string; m?: string; mEn?: string }> = {
  "hsk1-hsk-1-m06-l34|zh:叫": {
    "p": "jiào",
    "m": "gọi, bảo, rủ (ai làm gì)",
    "mEn": "to ask / call someone to do"
  },
  "hsk1-hsk-1-m01-l38|zh:给": {
    "p": "gěi",
    "m": "cho, gửi cho (giới từ)",
    "mEn": "to, for (preposition)"
  },
  "hsk1-hsk-1-m02-l21|zh:在": {
    "p": "zài",
    "m": "ở, ở tại (chỉ vị trí)",
    "mEn": "at, in (location)"
  },
  "hsk1-hsk-1-m03-l19|zh:在": {
    "p": "zài",
    "m": "ở, ở tại (vị trí)",
    "mEn": "to be at/in (location)"
  },
  "hsk3-hsk-3-m05-l25|zh:和": {
    "p": "hé",
    "m": "cùng với (giới từ: 和…聊天儿); và (liên từ: 面包和蛋糕)",
    "mEn": "prep. with (和…聊天儿); conj. and (面包和蛋糕)"
  },
  "hsk4-hsk-4-m01-l06|zh:和": {
    "p": "huo",
    "m": "thanh nhẹ trong 暖和 (nuǎnhuo, ấm áp)",
    "mEn": "neutral tone in 暖和 (nuǎnhuo, warm)"
  },
  "hsk1-hsk-1-m02-l28|zh:会": {
    "p": "huì",
    "m": "biết (kỹ năng qua học tập)",
    "mEn": "can (learned skill)"
  },
  "hsk1-hsk-1-m06-l09|zh:会": {
    "p": "huì",
    "m": "sẽ (dự đoán khả năng xảy ra)",
    "mEn": "will (likelihood/prediction)"
  },
  "hsk1-hsk-1-m02-l28|zh:对": {
    "p": "duì",
    "m": "đúng",
    "mEn": "right, correct"
  },
  "hsk2-hsk-2-m01-l01|zh:对": {
    "p": "duì",
    "m": "đúng, phải",
    "mEn": "right, correct"
  },
  "hsk1-hsk-1-m04-l25|zh:呀": {
    "p": "ya",
    "m": "à, hả, ấy (trợ từ ngữ khí nhấn chủ đề / phản hồi: 电视呀？)",
    "mEn": "modal particle (topic pause / echoing question: 电视呀？)"
  },
  "hsk1-hsk-1-m03-l02|zh:几": {
    "p": "jǐ",
    "m": "mấy (hỏi số lượng nhỏ, giờ)",
    "mEn": "how many"
  },
  "hsk2-hsk-2-m04-l11|zh:几": {
    "p": "jǐ",
    "m": "vài (số lượng ít không xác định)",
    "mEn": "several, a few"
  },
  "hsk1-hsk-1-m03-l02|zh:分": {
    "p": "fēn",
    "m": "phút (đơn vị thời gian)",
    "mEn": "minute"
  },
  "hsk3-hsk-3-m02-l01|zh:分": {
    "p": "fēn",
    "m": "xu (đơn vị tiền tệ: 1元 = 10角 = 100分)",
    "mEn": "fen / cent (1/100 yuan)"
  },
  "hsk1-hsk-1-m03-l02|zh:吧": {
    "p": "ba",
    "m": "nhé, đi (trợ từ đề nghị)",
    "mEn": "modal particle (suggestion)"
  },
  "hsk1-hsk-1-m04-l34|zh:吧": {
    "p": "ba",
    "m": "nhỉ, chứ, đúng không (hỏi xác nhận)",
    "mEn": "modal particle (seeking confirmation)"
  },
  "hsk2-hsk-2-m02-l01|zh:吧": {
    "p": "ba",
    "m": "nhé, đi, thôi (đề nghị, quyết định)",
    "mEn": "modal particle (suggestion, decision)"
  },
  "hsk4-hsk-4-m04-l01|zh:吧": {
    "p": "ba",
    "m": "đi thôi, nào (đề nghị, thúc giục)",
    "mEn": "modal particle (suggestion, urging)"
  },
  "hsk1-hsk-1-m04-l09|zh:嗯": {
    "p": "ńg / ňg / ǹg",
    "m": "hả (ńg), à/ồ (ňg), ừ/ừm (ǹg) — thán từ theo thanh điệu",
    "mEn": "huh (ńg); well/hmm (ňg); yeah/uh-huh (ǹg)"
  },
  "hsk1-hsk-1-m05-l17|zh:可以": {
    "p": "kěyǐ",
    "m": "có thể, được (xin phép / cho phép)",
    "mEn": "may, can (permission)"
  },
  "hsk2-hsk-2-m02-l01|zh:可以": {
    "p": "kěyǐ",
    "m": "có thể, được (xin phép / cho phép)",
    "mEn": "may, can (permission)"
  },
  "hsk1-hsk-1-m05-l34|zh:要": {
    "p": "yào",
    "m": "muốn, lấy, gọi món",
    "mEn": "want, order"
  },
  "hsk1-hsk-1-m06-l09|zh:要": {
    "p": "yào",
    "m": "cần, mất (thời gian)",
    "mEn": "need, take (time)"
  },
  "hsk2-hsk-2-m02-l06|zh:要": {
    "p": "yào",
    "m": "phải, cần phải",
    "mEn": "must, need to"
  },
  "hsk2-hsk-2-m01-l12|zh:着": {
    "p": "zhe",
    "m": "trợ từ chỉ cách thức/trạng thái kèm theo (V着 + V)",
    "mEn": "aspect particle (manner / accompanying state)"
  },
  "hsk2-hsk-2-m01-l12|zh:就": {
    "p": "jiù",
    "m": "đã, liền (nhấn mạnh thời gian ngắn, sớm)",
    "mEn": "already, soon (short/early time)"
  },
  "hsk2-hsk-2-m04-l11|zh:等": {
    "p": "děng",
    "m": "đợi, chờ",
    "mEn": "to wait"
  },
  "hsk3-hsk-3-m02-l25|zh:长": {
    "p": "cháng",
    "m": "dài",
    "mEn": "long"
  },
  "hsk2-hsk-2-m06-l18|zh:得": {
    "p": "de",
    "m": "trợ từ kết cấu (nối bổ ngữ trình độ)",
    "mEn": "structural particle (degree complement)"
  },
  "hsk3-hsk-3-part2-m01-l13|zh:关": {
    "m": "tắt (đèn, thiết bị)",
    "mEn": "to turn off (lights, appliances)"
  },
  "hsk3-hsk-3-m02-l01|zh:角": {
    "m": "hào (1/10 nhân dân tệ)",
    "mEn": "jiao (0.1 yuan)"
  },
  "hsk3-hsk-3-part2-m01-l10|zh:角": {
    "m": "hào (1/10 nhân dân tệ)",
    "mEn": "jiao (0.1 yuan)"
  },
  "hsk3-hsk-3-part2-m04-l04|zh:一般": {
    "m": "bình thường, tạm được",
    "mEn": "so-so; average; nothing special"
  },
  "hsk3-hsk-3-m02-l25|zh:才": {
    "m": "mới (chỉ khi… mới…)",
    "mEn": "only then (in 只有……才)"
  },
  "hsk3-hsk-3-m03-l01|zh:才": {
    "m": "mới (muộn hơn hoặc khó hơn dự kiến)",
    "mEn": "not until; only then (later than expected)"
  },
  "hsk3-hsk-3-m04-l01|zh:才": {
    "m": "mới chỉ (số lượng ít, mức độ thấp)",
    "mEn": "only (small quantity or low degree)"
  },
  "hsk3-hsk-3-part2-m04-l04|zh:才": {
    "m": "mới chỉ (số lượng ít, giá rẻ)",
    "mEn": "only (small amount or price)"
  },
  "hsk3-hsk-3-part2-m04-l10|zh:才": {
    "m": "mới (chỉ khi đó mới có thể)",
    "mEn": "only then (in 这样才能…)"
  },
  "hsk3-hsk-3-part2-m01-l07|zh:差": {
    "p": "chà",
    "m": "thiếu, kém (giờ: 差10分12点 = 11:50)",
    "mEn": "to be short of (time: ten minutes to twelve)"
  },
  "hsk3-hsk-3-part2-m01-l01|zh:地": {
    "p": "dì",
    "m": "đất (xuất hiện trong từ ghép 地图 = bản đồ)",
    "mEn": "earth; ground (in compound 地图, map)"
  },
  "hsk3-hsk-3-m04-l19|zh:花": {
    "p": "huā",
    "m": "hoa, bông hoa",
    "mEn": "flower"
  },
  "hsk3-hsk-3-part2-m01-l04|zh:花": {
    "p": "huā",
    "m": "tốn (thời gian), tiêu (tiền)",
    "mEn": "to spend (time, money)"
  },
  "hsk3-hsk-3-m04-l25|zh:习惯": {
    "p": "xíguàn",
    "m": "quen với (động từ)",
    "mEn": "to be used to (v.)"
  },
  "hsk3-hsk-3-part2-m01-l04|zh:习惯": {
    "p": "xíguàn",
    "m": "quen với (động từ)",
    "mEn": "to be used to (v.)"
  },
  "hsk3-hsk-3-m05-l13|zh:还是": {
    "p": "háishì",
    "m": "hay là (trong câu hỏi lựa chọn)",
    "mEn": "or (in alternative questions)"
  },
  "hsk3-hsk-3-m06-l13|zh:借": {
    "p": "jiè",
    "m": "cho mượn (借给)",
    "mEn": "to lend (借给)"
  },
  "hsk4-hsk-4-m07-l02|zh:借": {
    "p": "jiè",
    "m": "cho mượn, cho vay",
    "mEn": "to lend"
  },
  "hsk3-hsk-3-m06-l13|zh:马上": {
    "p": "mǎshàng",
    "m": "sắp, sắp sửa (马上没电了 = sắp hết pin)",
    "mEn": "soon; about to"
  },
  "hsk3-hsk-3-part2-m01-l01|zh:着急": {
    "p": "zháojí",
    "m": "lo lắng, sốt ruột (别着急 = đừng lo)",
    "mEn": "to worry; to feel anxious"
  },
  "hsk5-chinese-for-hsk5-m05-l04|zh:场": {
    "p": "cháng",
    "m": "trận, cơn (mưa, tuyết, bệnh...)",
    "mEn": "m.w. (for rain, snow, wind, illness, war)"
  },
  "hsk4-hsk-4-m02-l01|zh:正": {
    "p": "zhèng",
    "m": "đúng, vừa (trong 正好: đúng lúc, vừa hay)",
    "mEn": "just, right (extracted from 正好 zhènghǎo)"
  },
  "hsk4-hsk-4-m08-l02|zh:收": {
    "p": "shōu",
    "m": "đón xem (trong 收看); nhận, thu",
    "mEn": "to tune in / watch (in 收看); to receive"
  },
  "hsk4-hsk-4-m07-l01|zh:吵": {
    "p": "chǎo",
    "m": "làm ầm ĩ, quấy, nằng nặc đòi",
    "mEn": "v. to make a fuss, clamor (吵着说)"
  },
  "hsk5-chinese-for-hsk5-m01-l03|zh:晕": {
    "p": "yūn / yùn",
    "m": "chóng mặt (yūn: 头晕); say tàu/xe (yùn: 晕船、晕车)",
    "mEn": "dizzy (yūn: 头晕); motion-sick (yùn: 晕船、晕车)"
  },
  "hsk5-chinese-for-hsk5-m02-l01|zh:根本": {
    "p": "gēnběn",
    "m": "hoàn toàn (không), căn bản (không)",
    "mEn": "adv. at all; simply (used with negation)"
  },
  "hsk6-chinese-for-hsk-6-m05-l03|zh:根本": {
    "p": "gēnběn",
    "m": "hoàn toàn, căn bản",
    "mEn": "adv. utterly; fundamentally; at all"
  },
  "hsk5-chinese-for-hsk5-m02-l01|zh:便": {
    "p": "biàn",
    "m": "liền, bèn; chính là (văn viết của 就)",
    "mEn": "adv. then; right away; precisely (formal 就)"
  },
  "hsk5-chinese-for-hsk5-m02-l03|zh:朝": {
    "p": "cháo",
    "m": "hướng về, về phía (giới từ)",
    "mEn": "prep. towards; facing"
  },
  "hsk5-chinese-for-hsk5-m02-l03|zh:至于": {
    "p": "zhìyú",
    "m": "còn về, về phần (giới từ)",
    "mEn": "prep. as for; as to"
  },
  "hsk5-chinese-for-hsk5-m03-l05|zh:突出": {
    "p": "tūchū",
    "m": "làm nổi bật (ưu thế)",
    "mEn": "v. to highlight; to emphasize"
  },
  "hsk6-chinese-for-hsk-6-m10-l01|zh:搭配": {
    "p": "dāpèi",
    "m": "kết hợp từ (collocation)",
    "mEn": "n./v. collocation (of words)"
  },
  "hsk5-chinese-for-hsk5-m05-l03|zh:移动": {
    "p": "yídòng",
    "m": "di động (ổ cứng di động)",
    "mEn": "portable; mobile"
  },
  "hsk5-chinese-for-hsk5-m05-l03|zh:空间": {
    "p": "kōngjiān",
    "m": "dung lượng, không gian lưu trữ",
    "mEn": "storage space; capacity"
  },
  "hsk5-chinese-for-hsk5-m05-l04|zh:干脆": {
    "p": "gāncuì",
    "m": "thôi thì cứ, dứt khoát cứ",
    "mEn": "simply; just; might as well"
  },
  "hsk5-chinese-for-hsk5-m10-l02|zh:干脆": {
    "p": "gāncuì",
    "m": "thẳng thắn, dứt khoát",
    "mEn": "straightforward; frank; blunt"
  },
  "hsk5-chinese-for-hsk5-m05-l05|zh:出口": {
    "p": "chūkǒu",
    "m": "xuất khẩu",
    "mEn": "to export"
  },
  "hsk5-chinese-for-hsk5-m06-l01|zh:满足": {
    "p": "mǎnzú",
    "m": "đáp ứng, thỏa mãn",
    "mEn": "to satisfy; to meet (wishes/needs)"
  },
  "hsk5-chinese-for-hsk5-m10-l04|zh:把握": {
    "p": "bǎwò",
    "m": "sự nắm chắc, sự tự tin (n.)",
    "mEn": "assurance; certainty"
  },
  "hsk5-chinese-for-hsk5-m06-l03|zh:主持": {
    "p": "zhǔchí",
    "m": "dẫn chương trình",
    "mEn": "to host (a show/program)"
  },
  "hsk5-chinese-for-hsk5-m06-l03|zh:顿": {
    "p": "dùn",
    "m": "trận (phê bình, mắng)",
    "mEn": "m.w. for reprimands/scoldings"
  },
  "hsk5-chinese-for-hsk5-m07-l03|zh:保存": {
    "p": "bǎocún",
    "m": "bảo quản",
    "mEn": "to keep fresh; to preserve"
  },
  "hsk5-chinese-for-hsk5-m09-l02|zh:地道": {
    "p": "dìdao",
    "m": "chính gốc, chuẩn vị",
    "mEn": "authentic; genuine"
  },
  "hsk6-chinese-for-hsk-6-m05-l01|zh:充实": {
    "m": "làm phong phú thêm",
    "mEn": "v. to enrich (one's life)"
  },
  "hsk6-chinese-for-hsk-6-m01-l03|zh:大方": {
    "m": "tự nhiên, đàng hoàng, chừng mực",
    "mEn": "adj. natural and poised; in good taste"
  },
  "hsk6-chinese-for-hsk-6-m01-l02|zh:加剧": {
    "m": "trở nên gay gắt hơn, tăng mạnh",
    "mEn": "v. to intensify; to become fiercer"
  },
  "hsk6-chinese-for-hsk-6-m01-l02|zh:爆炸": {
    "m": "bùng nổ (nghĩa bóng)",
    "mEn": "n./v. explosion (figurative, e.g. information explosion)"
  },
  "hsk6-chinese-for-hsk-6-m01-l02|zh:激发": {
    "m": "khơi dậy (cảm xúc, suy nghĩ)",
    "mEn": "v. to arouse; to inspire (insight/thought)"
  },
  "hsk6-chinese-for-hsk-6-m02-l01|zh:卷": {
    "p": "juǎn",
    "m": "cuộn (lượng từ: báo, phim, giấy)",
    "mEn": "m.w. roll; spool (一卷报纸)"
  },
  "hsk6-chinese-for-hsk-6-m02-l01|zh:枝": {
    "p": "zhī",
    "m": "cành, bông (lượng từ cho hoa có cuống)",
    "mEn": "m.w. stem; branch (一枝玫瑰)"
  },
  "hsk6-chinese-for-hsk-6-m02-l02|zh:人家": {
    "p": "rénjia",
    "m": "người ta; anh/chị ấy; mình (đại từ)",
    "mEn": "pron. others; he/she/they; I (colloquial)"
  },
  "hsk6-chinese-for-hsk-6-m05-l01|zh:拧": {
    "p": "nǐng",
    "m": "vặn, xoay (拧开开关/阀门)",
    "mEn": "v. to screw; to twist; to turn (a knob/valve)"
  },
  "hsk6-chinese-for-hsk-6-m11-l04|zh:定位": {
    "p": "dìngwèi",
    "m": "xác định vị trí (đoạn/câu chứa đáp án)",
    "mEn": "v. to locate; to pinpoint (the target paragraph or line in a passage)"
  },
  "hsk6-chinese-for-hsk-6-m05-l05|zh:侵犯": {
    "p": "qīnfàn",
    "m": "tấn công, xâm hại",
    "mEn": "v./n. to attack; to harm (physically)"
  },
  "hsk6-chinese-for-hsk-6-m06-l03|zh:纯粹": {
    "m": "thuần túy, hoàn toàn chỉ là (phó từ)",
    "mEn": "adv. purely; sheer; downright"
  },
  "hsk6-chinese-for-hsk-6-m07-l01|zh:释放": {
    "m": "giải phóng, xả (áp lực, cảm xúc)",
    "mEn": "v. to release (pressure/emotions)"
  },
  "hsk6-chinese-for-hsk-6-m07-l01|zh:转移": {
    "m": "chuyển hướng, chuyển dời (tài sản, sự chú ý)",
    "mEn": "v. to transfer (assets); to shift (attention)"
  },
  "hsk6-chinese-for-hsk-6-m07-l02|zh:灵敏": {
    "m": "nhạy bén, linh hoạt (phản ứng, động tác)",
    "mEn": "adj. sharp; keen; responsive"
  },
  "hsk6-chinese-for-hsk-6-m08-l01|zh:线索": {
    "m": "mạch truyện, đường dây liên kết (bài văn)",
    "mEn": "n. narrative thread; storyline"
  },
  "hsk6-chinese-for-hsk-6-m08-l03|zh:肖像": {
    "m": "diện mạo, chân dung nhân vật (văn học)",
    "mEn": "n. physical appearance / character portrait (in writing)"
  },
  "hsk6-chinese-for-hsk-6-m09-l05|zh:压抑": {
    "m": "dồn nén, ức chế (tâm lý)",
    "mEn": "v./n. to suppress; psychological repression"
  },
  "hsk6-chinese-for-hsk-6-m10-l01|zh:开阔": {
    "m": "mở mang, mở rộng (tầm mắt)",
    "mEn": "v. to broaden (one's horizons)"
  },
  "hsk6-chinese-for-hsk-6-m10-l02|zh:预期": {
    "m": "dự kiến, kỳ vọng, mức dự báo (danh từ)",
    "mEn": "n. expectation; forecast"
  },
  "hsk6-chinese-for-hsk-6-m10-l04|zh:忽略": {
    "m": "bỏ sót, vô tình bỏ qua",
    "mEn": "v. to overlook unintentionally"
  },
  "hsk6-chinese-for-hsk-6-m11-l04|zh:挑剔": {
    "p": "tiāoti",
    "m": "kén chọn, khắt khe, xoi mói",
    "mEn": "adj./v. picky; finicky (about conditions)"
  },
  "hsk1-hsk-1-m05-l25|zh:呀": {
    "p": "ya",
    "m": "à, nha, nhé (trợ từ làm dịu giọng trong câu hỏi)",
    "mEn": "\"softening\" particle used in questions"
  },
  "hsk1-hsk-1-m05-l25|zh:喂": {
    "p": "wèi",
    "m": "alo (chào khi nghe điện thoại)",
    "mEn": "hello (on the phone)"
  },
  "hsk6-chinese-for-hsk-6-m14-l01-p84|zh:喂": {
    "p": "wèi",
    "m": "cho ăn, đút ăn, nuôi (động từ)",
    "mEn": "to feed (verb)"
  },
  "hsk1-hsk-1-m01-l06|zh:叫": {
    "p": "jiào",
    "m": "gọi là, tên là",
    "mEn": "to be called (name)"
  },
  "hsk1-hsk-1-m02-l36|zh:呀": {
    "p": "ya",
    "m": "à, nha, nhé (trợ từ ngữ khí cuối câu: 想看呀！)",
    "mEn": "sentence-final modal particle (softening/exclamatory)"
  },
  "hsk1-hsk-1-m03-l02|zh:点": {
    "p": "diǎn",
    "m": "giờ (chỉ thời gian: 三点 = 3 giờ)",
    "mEn": "o'clock"
  },
  "hsk1-hsk-1-m05-l09|zh:件": {
    "p": "jiàn",
    "m": "chiếc, cái (lượng từ cho quần áo: 那件衣服)",
    "mEn": "measure word for clothes"
  },
  "hsk3-hsk-3-m01-l01|zh:好": {
    "p": "hǎo",
    "m": "tốt, đẹp (đối chiếu thanh 3 hǎo với thanh 4 hào trong 爱好)",
    "mEn": "good (contrasted in lesson with 4th-tone hào in 爱好)"
  },
  "hsk3-hsk-3-m01-l07|zh:张": {
    "p": "zhāng",
    "m": "tấm, tờ, chiếc (lượng từ cho ảnh, giấy, vé: 一张照片)",
    "mEn": "measure word for flat objects (photos, paper, tickets)"
  },
  "hsk3-hsk-3-m01-l19|zh:一般": {
    "p": "yìbān",
    "m": "thường, thông thường (phó từ: 你一般喜欢去哪儿旅游？)",
    "mEn": "adv. usually; generally"
  },
  "hsk3-hsk-3-m02-l13|zh:应该": {
    "p": "yīnggāi",
    "m": "chắc là, có lẽ là (suy đoán: 我应该是感冒了)",
    "mEn": "probably; must be (epistemic inference)"
  },
  "hsk3-hsk-3-m04-l01|zh:拿": {
    "p": "ná",
    "m": "lấy, cầm (trong cấu trúc 拿…来说 = lấy… làm ví dụ / đối với… mà nói)",
    "mEn": "to take, hold (used in pattern 拿…来说, 'take … for example')"
  },
  "hsk3-hsk-3-m04-l07|zh:差": {
    "p": "chà",
    "m": "kém, tệ (tính từ: 我的数学比你更差)",
    "mEn": "adj. poor, bad, not up to standard"
  },
  "hsk4-hsk-4-m01-l06|zh:材料": {
    "p": "cáiliào",
    "m": "tài liệu (一篇材料 = một bản tài liệu)",
    "mEn": "n. written material; document"
  },
  "hsk4-hsk-4-m04-l01|zh:害": {
    "p": "hai",
    "m": "(tách từ 厉害 lìhai: lợi hại, giỏi; bài này không dạy 害 hài độc lập)",
    "mEn": "neutral-tone syllable extracted from 厉害 (lìhai, awesome); standalone 害 (hài, harm) not taught here"
  },
  "hsk4-hsk-4-m04-l11|zh:收": {
    "p": "shōu",
    "m": "nhận, nhận lấy (động từ: 收红包 / 收信)",
    "mEn": "v. to receive"
  },
  "hsk3-hsk-3-part2-m02-l07|zh:节日": {
    "p": "jiérì",
    "m": "ngày lễ (Hankan bổ sung từ phần giảng '节 / 教师节 = a kind of festival'; bài gốc không xuất hiện nguyên văn 节日)",
    "mEn": "festival (Hankan editorial expansion from lesson's '节 / 教师节 = a kind of festival')"
  },
  "hsk3-hsk-3-part2-m03-l10|zh:爬山": {
    "p": "páshān",
    "m": "leo núi (Hankan quy về dạng từ điển từ câu bài đọc '我去年秋天爬过这个山')",
    "mEn": "to climb a mountain (normalized to dictionary form from reading passage '爬过这个山')"
  },
  "hsk4-hsk-4-m08-l04|zh:仍然": {
    "p": "réngrán",
    "m": "vẫn còn (Hankan bổ sung từ đồng nghĩa để đối chiếu với 还是 trong bài; bài gốc không xuất hiện 仍然)",
    "mEn": "still (Hankan editorial synonym note for lesson's 还是; not verbatim in source)"
  },
  "hsk6-chinese-for-hsk-6-m11-l03|zh:超纲": {
    "p": "chāogāng",
    "m": "vượt ngoài đề cương (Hankan rút gọn từ cụm gốc trên slide '超过6级大纲词汇')",
    "mEn": "beyond the syllabus (Hankan abbreviation of slide phrase '超过6级大纲词汇')"
  },
  "hsk4-hsk-4-m03-l01|zh:当": {
    "p": "dāng",
    "m": "khi, lúc (giới từ chỉ thời điểm/nơi chốn)",
    "mEn": "prep. just at (a time or place); when"
  }
};
