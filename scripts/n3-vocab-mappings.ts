// Curated HSK 1-6 <-> JLPT N3 (Udemy) Hanzi/Shinjitai mapping overrides
// and 10 linear-path vocabulary anchors placed across HSK 4-5 before matching N3 grammar nodes.

export interface N3VocabAnchorPlan {
  id: string;
  lesson: number;
  afterHskLessonId: string;
}

// 10 Udemy N3 vocab lessons interleaved across HSK 4 (L1-5) and HSK 5 (L6-10),
// placed on or right before the matching N3 grammar clusters so learners always study vocab before grammar.
export const N3_VOCAB_ANCHOR_PLANS: N3VocabAnchorPlan[] = [
  { id: 'jlpt:n3:vocab:1', lesson: 1, afterHskLessonId: 'hsk4-hsk-4-m01-l01' },
  { id: 'jlpt:n3:vocab:2', lesson: 2, afterHskLessonId: 'hsk4-hsk-4-m02-l01' },
  { id: 'jlpt:n3:vocab:3', lesson: 3, afterHskLessonId: 'hsk4-hsk-4-m04-l16' },
  { id: 'jlpt:n3:vocab:4', lesson: 4, afterHskLessonId: 'hsk4-hsk-4-m05-l18' },
  { id: 'jlpt:n3:vocab:5', lesson: 5, afterHskLessonId: 'hsk4-hsk-4-m08-l04' },
  { id: 'jlpt:n3:vocab:6', lesson: 6, afterHskLessonId: 'hsk5-chinese-for-hsk5-m02-l05' },
  { id: 'jlpt:n3:vocab:7', lesson: 7, afterHskLessonId: 'hsk5-chinese-for-hsk5-m04-l01' },
  { id: 'jlpt:n3:vocab:8', lesson: 8, afterHskLessonId: 'hsk5-chinese-for-hsk5-m06-l03' },
  { id: 'jlpt:n3:vocab:9', lesson: 9, afterHskLessonId: 'hsk5-chinese-for-hsk5-m08-l03' },
  { id: 'jlpt:n3:vocab:10', lesson: 10, afterHskLessonId: 'hsk5-chinese-for-hsk5-m12-l04' },
];

// Audited HSK <-> N3 false friends (same Hanzi/Shinjitai, clearly divergent primary meanings)
export const N3_FALSE_FRIEND_NOTES: Record<string, string> = {
  '迷惑|迷惑': 'Bẫy chữ: TQ 迷惑 (míhuò) là bối rối, mê hoặc; Nhật 迷惑 (めいわく) là sự phiền hà, quấy rầy.',
  '检讨|検討': 'Bẫy chữ: TQ 检讨 (jiǎntǎo) là kiểm điểm, tự phê bình lỗi sai; Nhật 検討 (けんとう) là xem xét, cân nhắc phương án.',
  '深刻|深刻': 'Bẫy chữ: TQ 深刻 (shēnkè) là sâu sắc (ấn tượng, tư tưởng); Nhật 深刻 (しんこく) là nghiêm trọng, trầm trọng (vấn đề).',
  '别人|別人': 'Bẫy chữ: TQ 别人 (biérén) là người khác, người ta; Nhật 別人 (べつじん) là người khác hẳn (như biến thành người khác).',
  '贩卖|販売': 'Bẫy chữ: TQ 贩卖 (fànmài) thường mang nghĩa buôn bán trái phép/buôn lậu; Nhật 販売 (はんばい) là bán hàng thương mại bình thường.',
};

// Audited HSK <-> N3 cognates whose Vietnamese glosses differ in wording but share the same core meaning
export const N3_COGNATE_VI_SYNONYMS = new Set<string>([
  '可能|可能',
  '发行|発行',
  '状况|状況',
  '开发|開発',
  '信赖|信頼',
  '满足|満足',
  '资格|資格',
  '议论|議論',
  '观光|観光',
  '代理|代理',
  '透明|透明',
  '损失|損失',
  '挑战|挑戦',
  '就职|就職',
  '对应|対応',
  '恶化|悪化',
  '输入|輸入',
  '关心|関心',
  '请求|請求',
  '案件|案件',
  '数|数',
  '秘书|秘書',
  '态度|態度',
  '流行|流行',
  '再|再…',
  '各|各…',
  '突然|突然',
  '爱情|愛情',
  '减少|減少',
  '不足|不足',
  '时期|時期',
  '土地|土地',
  '文字|文字',
  '意外|意外',
  '住宅|住宅',
]);

// Helpful usage nuance notes on N3 cognates where register or scope differs between CN and JP
export const N3_COGNATE_NUANCE_NOTES: Record<string, string> = {
  '输入|輸入': 'TQ 输入 (shūrù) là nhập liệu/đưa vào (nhập khẩu dùng 进口); Nhật 輸入 (ゆにゅう) chuyên dùng nghĩa nhập khẩu hàng hóa.',
  '关心|関心': 'TQ 关心 (guānxīn) là quan tâm, chăm sóc (thường cho người); Nhật 関心 (かんしん) là mối quan tâm/hứng thú với một vấn đề.',
  '请求|請求': 'TQ 请求 (qǐngqiú) là thỉnh cầu, nhờ vả; Nhật 請求 (せいきゅう) thường là yêu cầu thanh toán hóa đơn hoặc quyền lợi.',
  '案件|案件': 'TQ 案件 (ànjiàn) thường là vụ án/hồ sơ pháp lý; Nhật 案件 (あんけん) dùng rộng rãi cho dự án, hạng mục công việc.',
  '数|数': 'TQ 数 (shǔ) ở HSK 5 là động từ "đếm"; Nhật 数 (かず) ở N3 là danh từ "số lượng, con số".',
};
