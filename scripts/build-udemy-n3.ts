// Build script for Udemy "Online Japanese N3 Course (All 10 lessons)" dataset.
// Reads lossless raw lists extracted from official course PDFs in data/raw/udemy/n3/
// and outputs public/data/n3-vocab-course.json with Vietnamese glosses and HSK cross-links.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const UDEMY_COURSE_URL = 'https://www.udemy.com/course/japanese-n3-course/';

const CURATED_VI: Record<string, string> = {
  返却: 'trả lại (sách, đồ mượn)',
  再発行: 'cấp lại, phát hành lại',
  可笑しい: 'kỳ lạ, buồn cười, vô lý',
  開館: 'mở cửa (thư viện, bảo tàng)',
  閉館: 'đóng cửa (thư viện, bảo tàng)',
  休館: 'đóng cửa nghỉ (thư viện, bảo tàng)',
  休館日: 'ngày nghỉ đóng cửa (thư viện, bảo tàng)',
  年末年始: 'dịp cuối năm và đầu năm mới',
  翌日: 'ngày hôm sau',
  前日: 'ngày hôm trước',
  なお: 'hơn nữa, ngoài ra; vẫn còn',
  ただし: 'tuy nhiên, nhưng mà (điều kiện ngoại lệ)',
  ただ: 'miễn phí; bình thường; chỉ; nhưng',
  連絡先: 'thông tin liên lạc',
  や: 'và, hay là (liệt kê không đầy đủ)',
  変換: 'chuyển đổi, biến đổi',
  身分証明書: 'giấy tờ tùy thân (CCCD/hộ chiếu)',
  報告書: 'bản báo cáo (văn bản)',
  来店: 'đến cửa hàng / nhà hàng',
  届け物: 'đồ gửi đến, bưu phẩm giao tới',
  通信販売: 'bán hàng qua mạng / đặt hàng từ xa',
  ハイヒール: 'giày cao gót',
  スニーカー: 'giày thể thao (sneaker)',
  気付く: 'nhận ra, phát hiện ra',
  気になる: 'lo lắng, để tâm, bận lòng',
  気にする: 'để ý, bận tâm, lo lắng',
  返品: 'trả hàng, hoàn trả sản phẩm',
  ニューヨーク: 'New York',
  自由の女神: 'Tượng Nữ thần Tự do',
  箱根: 'Hakone (thị trấn suối nước nóng ở Nhật)',
  食材: 'nguyên liệu nấu ăn, thực phẩm',
  まるで: 'hệt như, cứ như thể; hoàn toàn',
  たとえ: 'ví dụ, phép so sánh; cho dù',
  真夏: 'giữa mùa hè, chính hạ',
  真冬: 'giữa mùa đông, chính đông',
  兔: 'con thỏ',
  鼠: 'con chuột',
  について: 'về, liên quan đến',
  タグ: 'nhãn mác, thẻ gắn (tag)',
  納品: 'giao hàng, nhập hàng',
  納品書: 'phiếu giao hàng',
  あるいは: 'hoặc là, có lẽ',
  高画質: 'độ phân giải cao, chất lượng hình ảnh cao',
  履歴書: 'sơ yếu lý lịch (CV)',
  正社員: 'nhân viên chính thức',
  インターンシップ: 'thực tập (internship)',
  時給: 'lương theo giờ',
  勤務地: 'địa điểm làm việc',
  経験者: 'người có kinh nghiệm',
  初心者: 'người mới bắt đầu',
  おかげ: 'nhờ có, ơn huệ',
  せい: 'tại vì, nguyên nhân (tiêu cực)',
  マイカー: 'xe ô tô riêng',
  観光客: 'khách du lịch',
  まだまだ: 'vẫn còn chưa, còn lâu mới',
  不健康: 'không khỏe mạnh, thiếu lành mạnh',
  地球環境: 'môi trường toàn cầu',
  オーストラリア: 'nước Úc (Australia)',
  高層ビル: 'tòa nhà cao tầng, nhà chọc trời',
  大雨: 'mưa lớn, mưa to',
  大雪: 'tuyết rơi dày, tuyết lớn',
  飲酒: 'uống rượu bia',
  売上: 'doanh thu, doanh số bán hàng',
  未成年: 'vị thành niên (chưa đủ tuổi trưởng thành)',
  機材: 'máy móc thiết bị, khí tài',
  すべて: 'tất cả, toàn bộ',
  快復: 'hồi phục sức khỏe, bình phục',
  敷金: 'tiền đặt cọc (thuê nhà ở Nhật)',
  礼金: 'tiền lễ cảm ơn chủ nhà (thuê nhà ở Nhật)',
  管理費: 'phí quản lý chung cư',
  間取り: 'bố cục phòng ốc, sơ đồ căn hộ',
  'リビング（ルーム）': 'phòng khách',
  ベランダ: 'ban công',
  築: 'tuổi nhà / xây dựng được (bao nhiêu năm)',
  物件: 'bất động sản, căn hộ cho thuê/bán',
  痒い: 'ngứa',
  ホームページ: 'trang chủ (homepage)',
  ウェブサイト: 'trang web (website)',
  溜まる: 'tích tụ, chất đống, đọng lại',
  腹が立つ: 'tức giận, nổi cáu',
  芸能人: 'nghệ sĩ, người nổi tiếng giới giải trí',
  どうしても: 'bằng mọi giá, kiểu gì cũng; dù sao cũng không',
  祭り: 'lễ hội',
  花木: 'hoa cỏ cây cối',
  乗り入れ: 'lái xe đi thẳng vào (khu vực/tuyến khác)',
  注意事項: 'những điều cần lưu ý, hạng mục chú ý',
  早め: 'sớm hơn một chút',
  遅め: 'muộn hơn một chút',
  色々: 'nhiều loại, đa dạng, đủ thứ',
  問題点: 'vấn đề tồn tại, điểm mấu chốt cần giải quyết',
  飼い主: 'chủ nuôi thú cưng',
  空き缶: 'lon rỗng, vỏ lon',
  空き瓶: 'chai rỗng, vỏ chai',
  放し飼い: 'thả rông (thú cưng, vật nuôi)',
  ローラースケート: 'trượt patin (roller skates)',
  キックボード: 'xe trượt scooter (kickboard)',
  スケートボード: 'ván trượt (skateboard)',
  もったいない: 'lãng phí, uổng phí',
  輸出入: 'xuất nhập khẩu',
  手持ち: 'có sẵn trong tay (tiền, hàng)',
  わが: 'của tôi, của chúng ta (văn viết)',
  特製: 'đặc chế, sản xuất đặc biệt',
  円高: 'đồng yên tăng giá',
  円安: 'đồng yên mất giá',
  総額: 'tổng số tiền, tổng giá trị',
  明治: 'thời Minh Trị (Meiji)',
  大正: 'thời Đại Chính (Taisho)',
  昭和: 'thời Chiêu Hòa (Showa)',
  平成: 'thời Bình Thành (Heisei)',
  新規: 'mới, hạng mục mới',
  パートナー: 'đối tác, bạn đồng hành',
  主流: 'xu hướng chính, dòng chủ lưu',
  '各…': 'mỗi..., từng... (tiền tố)',
  一気に: 'một mạch, ngay lập tức, liền một lúc',
  一時的: 'tạm thời, nhất thời',
  徐々に: 'dần dần, từng chút một',
  ますます: 'ngày càng, càng ngày càng',
  日米: 'Nhật - Mỹ',
  体重: 'cân nặng, trọng lượng cơ thể',
  消費税: 'thuế tiêu dùng',
  業界: 'giới ngành nghề, lĩnh vực kinh doanh',
  グラウンド: 'sân vận động, sân tập thể thao',
  幹事: 'người phụ trách tổ chức (tiệc, sự kiện)',
  いきなり: 'đột ngột, bất thình lình',
  会費: 'hội phí, phí thành viên',
  学費: 'học phí',
  アトリエ: 'xưởng vẽ, phòng sáng tác (atelier)',
  目まぐるしい: 'chóng mặt, quay cuồng, bận rộn dồn dập',
  新学期: 'học kỳ mới',
  勤しむ: 'chăm chỉ, nỗ lực hết mình',
  夏バテ: 'mệt mỏi suy nhược vì nắng nóng mùa hè',
  初夏: 'đầu mùa hè',
  新春: 'đầu xuân, năm mới',
  せめて: 'ít nhất thì, chí ít',
  夜ふかし: 'thức khuya',
  随分: 'khá là, rất nhiều, đáng kể',
  わざわざ: 'cất công, cố tình, đặc biệt làm gì',
  御社: 'quý công ty (kính ngữ dùng khi nói chuyện)',
  案件: 'vụ việc, dự án, hạng mục công việc',
  発送: 'gửi hàng đi, phát hàng',
  発注: 'đặt hàng (từ phía công ty)',
  ただでさえ: 'vốn dĩ bình thường đã... (huống chi)',
  '再…': 'tái..., lại lần nữa (tiền tố)',
  取引先: 'khách hàng đối tác, công ty giao dịch',
  大型: 'cỡ lớn, loại lớn',
  小型: 'cỡ nhỏ, loại nhỏ',
  専門家: 'chuyên gia',
  個人情報: 'thông tin cá nhân',
  例年: 'hàng năm, mọi năm',
  九州: 'đảo Kyushu (miền Tây Nam Nhật Bản)',
  弱気: 'nhút nhát, yếu thế, thiếu tự tin',
  勝手: 'tự tiện, ích kỷ, theo ý mình',
  埃: 'bụi bẩn',
  産む: 'sinh con, đẻ',
  少子化: 'già hóa / giảm tỷ lệ sinh con',
  運動神経: 'năng khiếu thể thao, thần kinh vận động',
  体調: 'tình trạng sức khỏe, thể trạng',
  およそ: 'khoảng chừng, xấp xỉ',
  景観: 'cảnh quan, phong cảnh',
  両岸: 'hai bên bờ (sông)',
  岩山: 'núi đá',
  実家: 'nhà bố mẹ đẻ, nhà ở quê',
  数量: 'số lượng',
  人数: 'số người',
  ごろごろ: 'lăn lông lốc; nằm ườn; sấm ầm ầm',
  別人: 'người khác hẳn',
  取得: 'đạt được, lấy được (bằng cấp, chứng chỉ)',
  完売: 'bán hết sạch',
  放課後: 'sau giờ tan học',
  部活: 'hoạt động câu lạc bộ ở trường',
  委員会: 'ủy ban, hội đồng',
  聞き上手: 'người biết lắng nghe',
  つい: 'lỡ, vô tình; vừa mới đây',
  ついに: 'cuối cùng thì, rốt cuộc cũng',
  羨ましい: 'ghen tị, ngưỡng mộ',
  ファッション: 'thời trang (fashion)',
  いらいら: 'bực bội, sốt ruột, cáu kỉnh',
  いよいよ: 'cuối cùng cũng sắp; ngày càng',
  当然: 'đương nhiên, tất nhiên',
  人身事故: 'tai nạn thương vong (thường do tàu hỏa/giao thông)',
  わがまま: 'ích kỷ, bướng bỉnh, đòi hỏi theo ý mình',
  叱る: 'mắng, la rầy, khiển trách',
  さすが: 'quả nhiên, đúng là (khen ngợi)',
  どうか: 'xin hãy, làm ơn',
  喋る: 'nói chuyện, tán gẫu, nói nhiều',
  人件費: 'chi phí nhân công',
  東南アジア: 'Đông Nam Á',
  東アジア: 'Đông Á',
  検索: 'tìm kiếm, tra cứu',
  動画: 'video, đoạn phim',
  けん玉: 'trò chơi kiếm cầu truyền thống Nhật (Kendama)',
  近年: 'những năm gần đây',
  盛り上がり: 'cao trào, sự sôi nổi hào hứng',
  若者: 'giới trẻ, thanh niên',
  秘書: 'thư ký',
  態度: 'thái độ',
  流行: 'thịnh hành, hợp mốt; lan truyền',
  突然: 'đột nhiên, bất ngờ',
  減少: 'giảm bớt, suy giảm',
  時期: 'thời kỳ, giai đoạn',
  不足: 'thiếu hụt, không đủ',
};

function shortenMaziiMean(mean: string): string {
  const parts = mean
    .split(/[;；]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.slice(0, 3).join('; ');
}

async function main() {
  const [vocabRaw, grammarRaw, maziiJlpt, hankan] = await Promise.all([
    readFile(resolve('data/raw/udemy/n3/udemy-n3-vocab-raw.txt'), 'utf8'),
    readFile(resolve('data/raw/udemy/n3/udemy-n3-grammar-raw.txt'), 'utf8'),
    readFile(resolve('data/raw/mazii-jlpt.json'), 'utf8').then((s) => JSON.parse(s) as Array<{ word: string; mean: string }>),
    readFile(resolve('public/data/hankan.json'), 'utf8').then((s) => JSON.parse(s) as { hsk: Array<{ id: string; w: string; trad?: string; level: string }>; jlpt: Array<{ w: string; m: string }> }),
  ]);

  const maziiByWord = new Map<string, string>();
  for (const x of maziiJlpt) {
    if (!maziiByWord.has(x.word)) maziiByWord.set(x.word, x.mean);
  }
  const jaByWord = new Map<string, string>();
  for (const j of hankan.jlpt) {
    if (!jaByWord.has(j.w)) jaByWord.set(j.w, j.m);
  }
  const hskByForm = new Map<string, { id: string; w: string; level: string }>();
  for (const h of hankan.hsk) {
    if (!hskByForm.has(h.w)) hskByForm.set(h.w, { id: h.id, w: h.w, level: h.level });
    if (h.trad && !hskByForm.has(h.trad)) hskByForm.set(h.trad, { id: h.id, w: h.w, level: h.level });
  }

  interface ExtractedLesson {
    lesson: number;
    dialogue?: Array<{ speaker: string; ja: string; vi: string }>;
    grammar?: Array<{
      n: number;
      examples?: Array<{ ja: string; en: string; vi: string }>;
    }>;
  }

  interface UdemyLesson {
    lesson: number;
    titleJa: string;
    titleEn: string;
    vocab: Array<{
      n: number;
      w: string;
      r: string;
      pos: string;
      m: string;
      mEn: string;
      hskId?: string;
    }>;
    dialogue?: Array<{ speaker: string; ja: string; vi: string }>;
    grammar: Array<{
      n: number;
      t: string;
      mEn: string;
      m: string;
      examples?: Array<{ ja: string; en: string; vi: string }>;
    }>;
  }

  const lessonsByNum = new Map<number, UdemyLesson>();
  let current: UdemyLesson | null = null;
  let totalVocab = 0;
  let hskLinked = 0;

  for (const rawLine of vocabRaw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const hdr = line.match(/^===\s*L(\d+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*===$/);
    if (hdr) {
      const lesson = Number(hdr[1]);
      current = { lesson, titleJa: hdr[2], titleEn: hdr[3], vocab: [], grammar: [] };
      lessonsByNum.set(lesson, current);
      continue;
    }
    assert.ok(current, `Vocab line before lesson header: ${line}`);
    const [nStr, r, w, pos, mEn] = line.split('|');
    const vi =
      CURATED_VI[w] ??
      jaByWord.get(w) ??
      (maziiByWord.has(w) ? shortenMaziiMean(maziiByWord.get(w)!) : undefined) ??
      (maziiByWord.has(r) ? shortenMaziiMean(maziiByWord.get(r)!) : undefined);
    assert.ok(vi && vi.trim().length > 0, `Missing Vietnamese gloss for L${current.lesson} #${nStr} ${w} (${r})`);

    const hskHit = hskByForm.get(w);
    if (hskHit) hskLinked++;
    current.vocab.push({
      n: Number(nStr),
      w,
      r,
      pos,
      m: vi,
      mEn,
      ...(hskHit ? { hskId: hskHit.id } : {}),
    });
    totalVocab++;
  }

  let totalGrammar = 0;
  let curGramLesson: UdemyLesson | null = null;
  for (const rawLine of grammarRaw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const hdr = line.match(/^===\s*L(\d+)\s*\|/);
    if (hdr) {
      curGramLesson = lessonsByNum.get(Number(hdr[1])) ?? null;
      assert.ok(curGramLesson, `Grammar lesson L${hdr[1]} missing`);
      continue;
    }
    assert.ok(curGramLesson, `Grammar line before header: ${line}`);
    const [nStr, t, mEn, m] = line.split('|');
    curGramLesson.grammar.push({ n: Number(nStr), t, mEn, m });
    totalGrammar++;
  }

  const lessons = [...lessonsByNum.values()].sort((a, b) => a.lesson - b.lesson);
  assert.equal(lessons.length, 10, `Expected 10 lessons, got ${lessons.length}`);
  assert.equal(totalVocab, 648, `Expected 648 vocab items, got ${totalVocab}`);
  assert.equal(totalGrammar, 94, `Expected 94 grammar items, got ${totalGrammar}`);

  let totalDialogueLines = 0;
  let totalExamples = 0;
  for (const lesson of lessons) {
    const pad = String(lesson.lesson).padStart(2, '0');
    const extracted = JSON.parse(
      await readFile(resolve(`data/raw/udemy/n3/extracted/lesson-${pad}.json`), 'utf8'),
    ) as ExtractedLesson;
    if (Array.isArray(extracted.dialogue) && extracted.dialogue.length > 0) {
      lesson.dialogue = extracted.dialogue.map((d) => ({
        speaker: d.speaker.trim(),
        ja: d.ja.trim(),
        vi: d.vi.trim(),
      }));
      totalDialogueLines += lesson.dialogue.length;
    }
    const exByNum = new Map<number, Array<{ ja: string; en: string; vi: string }>>();
    for (const g of extracted.grammar ?? []) {
      if (Array.isArray(g.examples) && g.examples.length > 0) {
        exByNum.set(
          g.n,
          g.examples.map((e) => ({ ja: e.ja.trim(), en: e.en.trim(), vi: e.vi.trim() })),
        );
      }
    }
    for (const g of lesson.grammar) {
      const ex = exByNum.get(g.n);
      if (ex && ex.length > 0) {
        g.examples = ex;
        totalExamples += ex.length;
      }
    }
  }
  assert.ok(totalDialogueLines >= 100, `Expected >=100 dialogue lines, got ${totalDialogueLines}`);
  assert.ok(totalExamples >= 250, `Expected >=250 grammar examples, got ${totalExamples}`);

  const out = {
    generatedAt: new Date().toISOString(),
    source: {
      courseTitle: 'Online Japanese N3 Course (All 10 lessons)',
      provider: 'Udemy · Attain Corporation',
      courseUrl: UDEMY_COURSE_URL,
      rawFiles: [
        'data/raw/udemy/n3/N3_Course_Vocabulary_List.pdf',
        'data/raw/udemy/n3/N3_Course_Grammar_List.pdf',
        'data/raw/udemy/n3/textbooks/N3-1.pdf..N3-10.pdf',
      ],
    },
    totalLessons: lessons.length,
    totalVocab,
    totalGrammar,
    totalDialogueLines,
    totalExamples,
    hskLinkedVocab: hskLinked,
    lessons,
  };

  await writeFile(resolve('public/data/n3-vocab-course.json'), JSON.stringify(out, null, 2));
  console.log('=== UDEMY N3 COURSE DATASET BUILT ===');
  console.log({
    lessons: out.totalLessons,
    totalVocab: out.totalVocab,
    totalGrammar: out.totalGrammar,
    totalDialogueLines: out.totalDialogueLines,
    totalExamples: out.totalExamples,
    hskLinkedVocab: out.hskLinkedVocab,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
