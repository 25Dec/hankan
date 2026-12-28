import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import {
  COURSERA_CDP_LAUNCH_CMD,
  closePageTarget,
  connectCdp,
  findOrCreatePageTarget,
  getCdpVersion,
} from './cdp-client.ts';

export type CourseraCourseSlug =
  | 'hsk-1'
  | 'hsk-2'
  | 'hsk-3'
  | 'hsk-3-part2'
  | 'hsk-4'
  | 'chinese-for-hsk5'
  | 'chinese-for-hsk-6';

export type CourseraHskLevel = 'HSK 1' | 'HSK 2' | 'HSK 3' | 'HSK 4' | 'HSK 5' | 'HSK 6';

export interface CourseraSourceRef {
  courseSlug: CourseraCourseSlug;
  courseName: string;
  hskLevel: CourseraHskLevel;
  moduleIndex: number;
  moduleTitle: string;
  lessonIndex: number;
  lessonTitle: string;
  itemId: string;
  itemUrl: string;
  extractionMethod: 'transcript' | 'reading' | 'syllabus';
}

export interface RawCourseraItem {
  lessonIndex: number;
  lessonTitle: string;
  itemId: string;
  itemSlug: string;
  itemTitle: string;
  typeName: string;
  itemUrl: string;
  zhText?: string;
  enText?: string;
  viText?: string;
  html?: string;
  rawText?: string;
}

export interface RawCourseraModule {
  moduleIndex: number;
  moduleId: string;
  moduleTitle: string;
  items: RawCourseraItem[];
}

export interface RawCourseraCourse {
  courseSlug: CourseraCourseSlug;
  courseId: string;
  courseName: string;
  hskLevel: CourseraHskLevel;
  moduleCount: number;
  itemCount: number;
  extractedAt: string;
  modules: RawCourseraModule[];
}

export interface ExtractedCourseraVocab {
  tempId: string;
  w: string;
  trad?: string;
  p: string;
  hv?: string;
  m: string;
  mEn?: string;
  pos?: string;
  example?: string;
  source: CourseraSourceRef;
}

export interface ExtractedCourseraGrammar {
  tempId: string;
  t: string;
  structure?: string;
  use: string;
  examples: string[];
  notes?: string;
  source: CourseraSourceRef;
}

export interface CourseraExtractedDataset {
  extractedAt: string;
  courses: Array<{
    courseSlug: CourseraCourseSlug;
    courseName: string;
    hskLevel: CourseraHskLevel;
    moduleCount: number;
    itemCount: number;
  }>;
  vocab: ExtractedCourseraVocab[];
  grammar: ExtractedCourseraGrammar[];
}

interface RawDictEntry {
  w: string;
  p?: string;
  m?: string;
  m_en?: string;
}

interface GrammarDef {
  t: string;
  structure?: string;
  use: string;
  notes?: string;
}

const CDP_BASE_URL = 'http://127.0.0.1:9222';
const RAW_DIR = resolve('data/raw');
const RAW_COURSERA_DIR = join(RAW_DIR, 'coursera');
const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/;

const TARGET_COURSES: Array<{ slug: CourseraCourseSlug; hskLevel: CourseraHskLevel; defaultName: string }> = [
  { slug: 'hsk-1', hskLevel: 'HSK 1', defaultName: 'Chinese for HSK 1' },
  { slug: 'hsk-2', hskLevel: 'HSK 2', defaultName: 'Chinese for HSK 2' },
  { slug: 'hsk-3', hskLevel: 'HSK 3', defaultName: 'Chinese for HSK 3' },
  { slug: 'hsk-3-part2', hskLevel: 'HSK 3', defaultName: 'Chinese for HSK 3 Part 2' },
  { slug: 'hsk-4', hskLevel: 'HSK 4', defaultName: 'Chinese for HSK 4' },
  { slug: 'chinese-for-hsk5', hskLevel: 'HSK 5', defaultName: 'Chinese for HSK 5' },
  { slug: 'chinese-for-hsk-6', hskLevel: 'HSK 6', defaultName: 'Chinese for HSK 6' },
];

const META_STOP = new Set([
  '比如', '例如', '意思是', '可以', '这个', '那个', '今天', '我们', '大家', '来看', '复习', '词语',
  '词汇', '语法', '第一', '第二', '第三', '第四', '第五', '第六', '第七', '第八', '第九', '第十',
  '什么', '怎么', '没有', '一个', '一些', '一样', '还有', '或者', '以及', '包括', '以上', '下边',
  '下面', '刚才', '主要', '这里', '那里', '现在', '然后', '所以', '因为', '但是', '不过', '如果',
  '虽然', '练习', '视频', '课文', '问题', '答案', '注意', '再见', '谢谢', '在口语中', '我们常常说',
  '这个字还可以读', '可以说', '也可以说', '请跟我读', '好的', '行是', '比较大的', '比较小的', '小的',
  '你怎么办', '谁会借给你', '说说你的情况', '或玩儿', '个是', '说明', '新增词汇', '需要学习的词',
  '要学习的词', '要学的词', '好不好', '怎么样', '为什么', '干什么', '多少钱', '几岁', '多大',
  '先做什么', '你逛街时', '我吃饱了', '读三遍', '乘坐飞机', '坐飞机', '一座桥', '一座山',
  '一篇材料', '一台电脑', '个子不高', '意',
]);

const COLLOC_RE = /^[一两三四五六七八九十百千万几这那每]+(?:个|张|米|元|块|毛|分|瓶|双|件|碗|座|台|篇|次|遍|把|条|只|本|口|位|家|套|门|间|种|点儿)/;

// ---------------------------------------------------------------------------
// 1. Live CDP Verification + Raw Fetcher
// ---------------------------------------------------------------------------

async function verifyCdpAndAuth() {
  try {
    await getCdpVersion(CDP_BASE_URL);
  } catch (err) {
    console.error(`CDP endpoint unreachable at ${CDP_BASE_URL}: ${(err as Error).message}`);
    console.error('Launch Chrome with remote debugging and log in to Coursera Plus manually:');
    console.error(COURSERA_CDP_LAUNCH_CMD);
    process.exit(1);
  }

  const { target, created } = await findOrCreatePageTarget(CDP_BASE_URL, 'coursera.org');
  if (!target.webSocketDebuggerUrl) {
    console.error('No debuggable Coursera page target found.');
    process.exit(1);
  }
  const cdp = await connectCdp(target.webSocketDebuggerUrl);
  if (!target.url.includes('coursera.org')) {
    await cdp.navigate('https://www.coursera.org/', 2000);
  }

  const auth = await cdp.evaluate<{ status: number; userId?: string }>(`(async () => {
    const res = await fetch('/api/adminUserPermissions.v1?q=my', { credentials: 'include' });
    if (!res.ok) return { status: res.status };
    const data = await res.json().catch(() => null);
    const userId = data?.elements?.[0]?.id;
    return { status: res.status, userId };
  })()`);

  if (auth.status === 401 || auth.status === 403 || !auth.userId) {
    cdp.close();
    if (created) await closePageTarget(CDP_BASE_URL, target.id);
    console.error(`Coursera session is unauthenticated (status=${auth.status}). Please log in manually in Chrome and re-run.`);
    process.exit(1);
  }

  return { cdp, target, created, userId: auth.userId };
}

async function fetchCourseRawFromBrowser(
  cdp: Awaited<ReturnType<typeof connectCdp>>,
  slug: CourseraCourseSlug,
  hskLevel: CourseraHskLevel,
  defaultName: string,
): Promise<RawCourseraCourse> {
  const raw = await cdp.evaluate<{
    error?: string;
    enrollmentRequired?: boolean;
    course?: RawCourseraCourse;
  }>(`(async () => {
    const slug = ${JSON.stringify(slug)};
    const hskLevel = ${JSON.stringify(hskLevel)};
    const defaultName = ${JSON.stringify(defaultName)};

    const [courseRes, matRes] = await Promise.all([
      fetch('/api/onDemandCourses.v1?q=slug&slug=' + slug + '&fields=name,slug', { credentials: 'include' }),
      fetch('/api/onDemandCourseMaterials.v2/?q=slug&slug=' + slug + '&includes=modules,lessons,items&fields=moduleIds,onDemandCourseMaterialModules.v1(name,slug,lessonIds),onDemandCourseMaterialLessons.v1(name,slug,elementIds),onDemandCourseMaterialItems.v2(name,slug,contentSummary,isLocked,itemLockedReasonCode)', { credentials: 'include' }),
    ]);

    if (matRes.status === 401) return { error: 'UNAUTHENTICATED' };
    if (matRes.status === 403) return { error: 'FORBIDDEN_ENROLLMENT', enrollmentRequired: true };
    if (!matRes.ok) return { error: 'HTTP_' + matRes.status };

    const courseJson = await courseRes.json().catch(() => null);
    const courseName = courseJson?.elements?.[0]?.name || defaultName;
    const mat = await matRes.json();
    const courseId = mat?.elements?.[0]?.id;
    const moduleIds = mat?.elements?.[0]?.moduleIds || [];
    const modMap = new Map((mat?.linked?.['onDemandCourseMaterialModules.v1'] || []).map(m => [m.id, m]));
    const lesMap = new Map((mat?.linked?.['onDemandCourseMaterialLessons.v1'] || []).map(l => [l.id, l]));
    const allItems = mat?.linked?.['onDemandCourseMaterialItems.v2'] || [];

    if (!courseId || allItems.length === 0) return { error: 'EMPTY_MATERIALS', enrollmentRequired: true };
    const unlockedPlayable = allItems.filter(i => !i.isLocked && (i.contentSummary?.typeName === 'lecture' || i.contentSummary?.typeName === 'supplement'));
    if (unlockedPlayable.length === 0) return { error: 'ALL_ITEMS_LOCKED', enrollmentRequired: true };

    const itemsByLesson = new Map();
    for (const it of allItems) {
      if (!itemsByLesson.has(it.lessonId)) itemsByLesson.set(it.lessonId, []);
      itemsByLesson.get(it.lessonId).push(it);
    }

    async function fetchText(url) {
      if (!url) return '';
      const r = await fetch(url);
      return r.ok ? await r.text() : '';
    }

    const flatTasks = [];
    const modules = [];

    moduleIds.forEach((mid, mIdx) => {
      const m = modMap.get(mid);
      if (!m) return;
      const modObj = {
        moduleIndex: mIdx + 1,
        moduleId: m.id,
        moduleTitle: m.name || ('Module ' + (mIdx + 1)),
        items: [],
      };
      let itemCounter = 0;
      for (const lid of (m.lessonIds || [])) {
        const l = lesMap.get(lid);
        const lItems = itemsByLesson.get(lid) || [];
        for (const it of lItems) {
          itemCounter++;
          const typeName = it.contentSummary?.typeName || 'unknown';
          if (typeName !== 'lecture' && typeName !== 'supplement') continue;
          const kindPath = typeName === 'lecture' ? 'lecture' : 'supplement';
          const itemObj = {
            lessonIndex: itemCounter,
            lessonTitle: l?.name || it.name,
            itemId: it.id,
            itemSlug: it.slug || it.id,
            itemTitle: it.name,
            typeName,
            itemUrl: 'https://www.coursera.org/learn/' + slug + '/' + kindPath + '/' + it.id + '/' + (it.slug || it.id),
          };
          modObj.items.push(itemObj);
          flatTasks.push(async () => {
            if (typeName === 'lecture') {
              const vr = await fetch('/api/onDemandLectureVideos.v1/' + courseId + '~' + it.id + '?includes=video&fields=onDemandVideos.v1(subtitles,subtitlesTxt)', { credentials: 'include' });
              if (!vr.ok) return;
              const vj = await vr.json().catch(() => null);
              const v = vj?.linked?.['onDemandVideos.v1']?.[0];
              if (!v) return;
              const [zhText, enText, viText] = await Promise.all([
                fetchText(v.subtitlesTxt?.['zh-CN'] || v.subtitles?.['zh-CN']),
                fetchText(v.subtitlesTxt?.['en'] || v.subtitles?.['en']),
                fetchText(v.subtitlesTxt?.['vi'] || v.subtitles?.['vi']),
              ]);
              if (zhText) itemObj.zhText = zhText;
              if (enText) itemObj.enText = enText;
              if (viText) itemObj.viText = viText;
            } else if (typeName === 'supplement') {
              const sr = await fetch('/api/onDemandSupplements.v1/' + courseId + '~' + it.id + '?includes=asset&fields=openCourseAssets.v1(typeName,definition)', { credentials: 'include' });
              if (!sr.ok) return;
              const sj = await sr.json().catch(() => null);
              const def = sj?.linked?.['openCourseAssets.v1']?.[0]?.definition;
              if (def?.renderableHtmlWithMetadata?.renderableHtml) itemObj.html = def.renderableHtmlWithMetadata.renderableHtml;
              if (def?.value) itemObj.rawText = def.value;
            }
          });
        }
      }
      modules.push(modObj);
    });

    let cursor = 0;
    async function worker() {
      while (cursor < flatTasks.length) {
        const idx = cursor++;
        await flatTasks[idx]();
      }
    }
    await Promise.all(Array.from({ length: Math.min(8, flatTasks.length) }, () => worker()));

    return {
      course: {
        courseSlug: slug,
        courseId,
        courseName,
        hskLevel,
        moduleCount: modules.length,
        itemCount: allItems.length,
        extractedAt: new Date().toISOString(),
        modules,
      }
    };
  })()`);

  if (raw.error) {
    if (raw.enrollmentRequired) {
      throw new Error(
        `Course "${slug}" is authenticated but requires Coursera Plus enrollment or is locked (${raw.error}). Open https://www.coursera.org/learn/${slug} in Chrome and click Enroll.`,
      );
    }
    throw new Error(`Failed to fetch course "${slug}": ${raw.error}`);
  }
  assert.ok(raw.course, `Missing course payload for ${slug}`);
  return raw.course;
}

// ---------------------------------------------------------------------------
// 2. Lexical & Vietnamese Normalization Helpers
// ---------------------------------------------------------------------------

function stripDiacritics(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ɡ/g, 'g')
    .toLowerCase();
}

function firstVal(v: string | string[] | undefined): string | undefined {
  if (!v) return undefined;
  return Array.isArray(v) ? v[0] : v;
}

function cleanVietnameseMeaning(raw: string): string {
  return raw
    .replace(/\r?\n+/g, '; ')
    .replace(/\s+/g, ' ')
    .replace(/\s*;\s*/g, '; ')
    .trim();
}

async function loadLexiconHelpers() {
  const [hanziJson, s2tw, tw2s, hanziiHsk, hanziiTocfl, viGlosses, grammarVi] = await Promise.all([
    readFile(join(RAW_DIR, 'hanzi.json'), 'utf8').then((s) => JSON.parse(s) as Record<string, string | Record<string, string>>),
    readFile(join(RAW_DIR, 'opencc-s2tw.json'), 'utf8').then((s) => JSON.parse(s) as { dicts: Record<string, Record<string, string | string[]>> }),
    readFile(join(RAW_DIR, 'opencc-tw2s.json'), 'utf8').then((s) => JSON.parse(s) as { dicts: Record<string, Record<string, string | string[]>> }),
    readFile(join(RAW_DIR, 'hanzii-hsk.json'), 'utf8').then((s) => JSON.parse(s) as RawDictEntry[]),
    readFile(join(RAW_DIR, 'hanzii-tocfl.json'), 'utf8').then((s) => JSON.parse(s) as RawDictEntry[]),
    readFile(join(RAW_COURSERA_DIR, 'vi-glosses.json'), 'utf8').then((s) => JSON.parse(s) as { vocab: Record<string, { p: string; m: string }> }),
    readFile(join(RAW_COURSERA_DIR, 'grammar-vi.json'), 'utf8').then((s) => JSON.parse(s) as Record<string, Record<string, GrammarDef>>),
  ]);

  const stPhrases = s2tw.dicts.STPhrases ?? {};
  const stChars = s2tw.dicts.STCharacters ?? {};
  const twVars = s2tw.dicts.TWVariants ?? {};
  const tsChars = tw2s.dicts.TSCharacters ?? {};

  const toTrad = (text: string): string | undefined => {
    const phraseHit = firstVal(stPhrases[text]);
    let out = phraseHit ?? [...text].map((ch) => firstVal(stChars[ch]) ?? ch).join('');
    out = [...out].map((ch) => firstVal(twVars[ch]) ?? ch).join('');
    return out !== text ? out : undefined;
  };
  const toSimp = (text: string): string => [...text].map((ch) => firstVal(tsChars[ch]) ?? ch).join('');

  const dict = new Map<string, RawDictEntry[]>();
  const pushDict = (w: string, entry: RawDictEntry) => {
    if (!w || !entry.m) return;
    let list = dict.get(w);
    if (!list) {
      list = [];
      dict.set(w, list);
    }
    list.push(entry);
  };
  for (const e of hanziiHsk) pushDict(e.w, e);
  for (const e of hanziiTocfl) pushDict(toSimp(e.w), e);

  const premDir = join(RAW_DIR, 'hanzii-premium');
  if (existsSync(premDir)) {
    for (const file of await readdir(premDir)) {
      if (!file.endsWith('.json')) continue;
      const arr = JSON.parse(await readFile(join(premDir, file), 'utf8')) as unknown;
      if (Array.isArray(arr)) {
        for (const e of arr as RawDictEntry[]) pushDict(e.w, e);
      }
    }
  }

  const computeHv = (word: string, pinyin: string): string => {
    const syls = pinyin.trim().split(/[\s',]+/).filter(Boolean);
    const chars = [...word].filter((c) => CJK_RE.test(c));
    const out: string[] = [];
    for (let i = 0; i < chars.length; i++) {
      const entry = hanziJson[chars[i]];
      if (!entry) continue;
      if (typeof entry === 'string') {
        out.push(entry.split(/[.,;/]/)[0].trim());
      } else {
        const syl = syls[i];
        const exact = syl ? entry[syl] : undefined;
        const loose =
          exact ??
          (syl ? Object.entries(entry).find(([k]) => stripDiacritics(k) === stripDiacritics(syl))?.[1] : undefined);
        const val = loose ?? Object.values(entry)[0];
        if (val) out.push(val.split(/[.,;/]/)[0].trim());
      }
    }
    return out.join(' ');
  };

  const resolveVocabMeta = (w: string, pHint?: string, mEnHint?: string): { p: string; m: string; mEn?: string; hv?: string; trad?: string } | null => {
    const candidates = dict.get(w) ?? [];
    let hit: RawDictEntry | undefined;
    if (candidates.length > 0) {
      if (pHint) {
        const normHint = stripDiacritics(pHint).replace(/[\s']/g, '');
        hit = candidates.find((c) => c.p && stripDiacritics(c.p).replace(/[\s']/g, '') === normHint);
      }
      hit ??= candidates[0];
    }
    const fallback = viGlosses.vocab[w];
    const p = (pHint?.trim() || hit?.p?.trim() || fallback?.p?.trim() || '').replace(/ɡ/g, 'g');
    const rawM = fallback?.m && !hit ? fallback.m : (hit?.m ?? fallback?.m ?? '');
    const m = cleanVietnameseMeaning(rawM);
    if (!m || !p) return null;
    const mEn = mEnHint?.trim() || hit?.m_en?.trim();
    const hv = computeHv(w, p);
    const trad = toTrad(w);
    return {
      p,
      m,
      ...(mEn ? { mEn } : {}),
      ...(hv ? { hv } : {}),
      ...(trad ? { trad } : {}),
    };
  };

  return { resolveVocabMeta, grammarVi };
}

// ---------------------------------------------------------------------------
// 3. Extraction Helpers (Transcripts & Readings)
// ---------------------------------------------------------------------------

function makeSource(
  course: RawCourseraCourse,
  mod: RawCourseraModule,
  item: RawCourseraItem,
  extractionMethod: CourseraSourceRef['extractionMethod'],
): CourseraSourceRef {
  return {
    courseSlug: course.courseSlug,
    courseName: course.courseName,
    hskLevel: course.hskLevel,
    moduleIndex: mod.moduleIndex,
    moduleTitle: mod.moduleTitle,
    lessonIndex: item.lessonIndex,
    lessonTitle: item.lessonTitle,
    itemId: item.itemId,
    itemUrl: item.itemUrl,
    extractionMethod,
  };
}

function extractTokensFromVocabList(chunk: string): string[] {
  const normalized = chunk
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\r?\n/g, ' ')
    .replace(/[A-Za-z0-9āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜɡ'’"“”()（）:：;；.。!！?？]+/g, ' | ');
  const parts = normalized.split(/[|，,、]+/).map((s) => s.trim()).filter(Boolean);
  const out: string[] = [];
  for (const part of parts) {
    for (const sub of part.split(/\s+/)) {
      const w = sub.trim();
      if (!/^[\u4e00-\u9fff]{1,6}$/.test(w)) continue;
      if (META_STOP.has(w)) continue;
      if (COLLOC_RE.test(w)) continue;
      out.push(w);
    }
  }
  return out;
}

function extractChineseExamples(segment: string, keywordRegex?: RegExp, max = 3): string[] {
  const cleaned = segment
    .replace(/\r?\n/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/>>|——/g, '\n')
    .replace(/(?:比如|例如|我们可以说|还可以说|也可以说|可以说|比如图片上的[^，,]*)[，,：:\s]*/g, '\n')
    .replace(/[A-Za-z][A-Za-z0-9\s,'".:;?!-]{2,}/g, '\n');
  const rawSentences = cleaned
    .split(/[\n。！？?!；;、]+/)
    .map((s) => s.replace(/\s+/g, '').trim())
    .filter((s) => {
      if (s.length < 3 || s.length > 48) return false;
      const cjkCount = (s.match(/[\u4e00-\u9fff]/g) || []).length;
      if (cjkCount < 3) return false;
      if (/^(?:各位同学|大家好|欢迎来到|我是|今天我们|我们来看|我们一起|来看|比如|例如|意思是|语法点|语言点|语法词汇部分|在汉语知识|请大家|完成课后|下次课|再见|谢谢|第一[个句]?|第二[个句]?|第三[个句]?|第四[个句]?|第五[个句]?|总结一下|好了|那么|其实|也就是说|在这里|在这个句子|刚才我们|今天这节课|上次课|这节课)/.test(s)) return false;
      return true;
    });

  const unique = [...new Set(rawSentences)];
  if (keywordRegex) {
    const matching = unique.filter((s) => keywordRegex.test(s));
    if (matching.length > 0) return matching.slice(0, max);
  }
  return unique.slice(0, max);
}

function findSentenceWithWord(text: string, word: string): string | undefined {
  if (!text || !word) return undefined;
  const ex = extractChineseExamples(text, new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), 3);
  return ex.find((s) => !s.includes('、') && s.length > word.length + 1);
}

// ---------------------------------------------------------------------------
// 4. Course-Specific Extractors (All 7 Courses)
// ---------------------------------------------------------------------------

async function extractAllCourses(rawCourses: RawCourseraCourse[]): Promise<CourseraExtractedDataset> {
  const { resolveVocabMeta, grammarVi } = await loadLexiconHelpers();

  const vocabOut: ExtractedCourseraVocab[] = [];
  const grammarOut: ExtractedCourseraGrammar[] = [];
  let vSeq = 1;
  let gSeq = 1;

  const pushVocab = (
    courseSlug: CourseraCourseSlug,
    seenInCourse: Map<string, ExtractedCourseraVocab>,
    w: string,
    source: CourseraSourceRef,
    opts?: { pHint?: string; mEnHint?: string; pos?: string; example?: string },
  ) => {
    if (seenInCourse.has(w)) {
      const existing = seenInCourse.get(w)!;
      if (!existing.pos && opts?.pos) existing.pos = opts.pos;
      if (!existing.example && opts?.example) existing.example = opts.example;
      return;
    }
    const meta = resolveVocabMeta(w, opts?.pHint, opts?.mEnHint);
    if (!meta) return;
    const item: ExtractedCourseraVocab = {
      tempId: `cv:${courseSlug}:${vSeq++}`,
      w,
      ...(meta.trad ? { trad: meta.trad } : {}),
      p: meta.p,
      ...(meta.hv ? { hv: meta.hv } : {}),
      m: meta.m,
      ...(meta.mEn ? { mEn: meta.mEn } : {}),
      ...(opts?.pos ? { pos: opts.pos } : {}),
      ...(opts?.example ? { example: opts.example } : {}),
      source,
    };
    seenInCourse.set(w, item);
    vocabOut.push(item);
  };

  const pushGrammar = (
    courseSlug: CourseraCourseSlug,
    seenGramInCourse: Set<string>,
    def: GrammarDef,
    examples: string[],
    source: CourseraSourceRef,
  ) => {
    const dedupKey = `${courseSlug}:${def.t}`;
    if (seenGramInCourse.has(dedupKey)) return;
    seenGramInCourse.add(dedupKey);
    grammarOut.push({
      tempId: `cg:${courseSlug}:${gSeq++}`,
      t: def.t,
      ...(def.structure ? { structure: def.structure } : {}),
      use: def.use,
      examples: examples.length > 0 ? examples : [def.t],
      ...(def.notes ? { notes: def.notes } : {}),
      source,
    });
  };

  for (const course of rawCourses) {
    const seenVocab = new Map<string, ExtractedCourseraVocab>();
    const seenGram = new Set<string>();

    if (course.courseSlug === 'hsk-1') {
      // 1A. Vocab from 生词 HTML tables
      for (const mod of course.modules) {
        for (const item of mod.items) {
          if (item.typeName === 'supplement' && /生词|New words/i.test(item.itemTitle) && item.html) {
            const src = makeSource(course, mod, item, 'reading');
            const rows = item.html.match(/<tr>[\s\S]*?<\/tr>/g) ?? [];
            for (const row of rows) {
              const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((x) =>
                x[1].replace(/<[^>]+>/g, '').trim(),
              );
              if (cells.length >= 4 && CJK_RE.test(cells[1])) {
                const rawW = cells[1].replace(/^\*+/, '').replace(/[《》]/g, '').trim();
                const pParts = cells[2].split('/').map((s) => s.trim());
                const wParts = rawW.split('/');
                wParts.forEach((part, idx) => {
                  const w = part.replace(/\s+/g, '').replace(/[（(][^）)]*[）)]/g, '').trim();
                  if (/^[\u4e00-\u9fff]{1,6}$/.test(w)) {
                    pushVocab('hsk-1', seenVocab, w, src, {
                      pHint: pParts[idx] ?? pParts[0],
                      mEnHint: cells[3],
                    });
                  }
                });
              }
            }
          }
        }
      }
      // Numbers explicitly taught in M1 Lesson 3 Lecture
      const numLec = course.modules[0]?.items.find((it) => it.typeName === 'lecture' && /Lesson 3 你多大了/.test(it.lessonTitle));
      if (numLec && course.modules[0]) {
        const src = makeSource(course, course.modules[0], numLec, 'transcript');
        for (const numW of ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']) {
          pushVocab('hsk-1', seenVocab, numW, src, { pos: 'Numeral' });
        }
      }
      // Enrich examples from 课文 Text supplements
      for (const mod of course.modules) {
        for (const item of mod.items) {
          if (item.typeName === 'supplement' && /课文|Text/i.test(item.itemTitle) && item.html) {
            const plain = item.html.replace(/<[^>]+>/g, '\n');
            for (const v of seenVocab.values()) {
              if (!v.example && plain.includes(v.w)) {
                const ex = findSentenceWithWord(plain, v.w);
                if (ex) v.example = ex;
              }
            }
          }
        }
      }

      // 1B. Grammar from the 30 Lecture transcripts
      const HSK1_LESSON_GRAMMAR: Array<{ match: RegExp; key: string; kw: RegExp }> = [
        { match: /Lesson 1 你好/, key: '变调与「什么」', kw: /你好|什么/ },
        { match: /Lesson 2 你是哪国人/, key: '是与哪国人', kw: /哪国人|我是/ },
        { match: /Lesson 3 你多大了/, key: '多大与了', kw: /多大|岁/ },
        { match: /Lesson 4 我的电话号码是/, key: '的与号码', kw: /电话号码|我的/ },
        { match: /Lesson 5 谢谢/, key: '礼貌用语', kw: /谢谢|不客气|对不起|没关系/ },
        { match: /Lesson 1 她是谁/, key: '谁', kw: /是谁|谁/ },
        { match: /Lesson 2 我有一只大狗/, key: '有与量词', kw: /有|口人|只/ },
        { match: /Lesson 3 我的汉语老师/, key: '的作定语', kw: /的/ },
        { match: /Lesson 4 会说汉语很酷/, key: '会', kw: /会/ },
        { match: /Lesson 5 他是你的同学吗/, key: '吗与想', kw: /吗|想/ },
        { match: /Lesson 1 现在几点/, key: '时间表达', kw: /点|半|分/ },
        { match: /Lesson 2 今天星期几/, key: '日期星期', kw: /星期|月|号/ },
        { match: /Lesson 3 下雨了/, key: '句尾了天气', kw: /下雨|了/ },
        { match: /Lesson 4 我在上海/, key: '在位置', kw: /在/ },
        { match: /Lesson 5 我去西安了/, key: '了完成', kw: /去了|了/ },
        { match: /Lesson 1 我妈妈是中学老师/, key: '是职业', kw: /老师|医生|学生/ },
        { match: /Lesson 2 我姐姐在医院工作/, key: '在地点动词', kw: /在.*工作|在/ },
        { match: /Lesson 3 我喜欢看书/, key: '喜欢', kw: /喜欢/ },
        { match: /Lesson 4 我爱看电影/, key: '爱也都', kw: /爱|也|都/ },
        { match: /Lesson 5 你认识他吗/, key: '请与认识', kw: /请|认识/ },
        { match: /Lesson 1 去商店/, key: '去地点做什么', kw: /去/ },
        { match: /Lesson 2 多少钱/, key: '多少钱', kw: /多少钱|块|毛/ },
        { match: /Lesson 3 在网上买东西/, key: '可以与在网上', kw: /可以|买/ },
        { match: /Lesson 4 我会做中国菜/, key: '会与很', kw: /会|很/ },
        { match: /Lesson 5 你喝点儿什么/, key: '点儿', kw: /点儿|杯/ },
        { match: /Lesson 1 你怎么去/, key: '怎么与交通', kw: /怎么|坐|打车/ },
        { match: /Lesson 2 我走路回家/, key: '方式趋向', kw: /走路|回家|去/ },
        { match: /Lesson 3 他们是坐飞机来的/, key: '是的', kw: /是.*的/ },
        { match: /Lesson 4 我的小猫呢/, key: '方位词与呢', kw: /呢|上面|下面|里面/ },
        { match: /Lesson 5 太美了/, key: '太了', kw: /太.*了/ },
      ];
      // Add HSK-1 grammar definitions inline from transcript cues
      const HSK1_DEFS: Record<string, GrammarDef> = {
        '变调与「什么」': { t: '变调与「什么」疑问句', structure: 'Chủ ngữ + 叫 + 什么 + (Danh từ)?', use: 'Hỏi tên hoặc thông tin bằng「什么」(đặt sau động từ). Hai thanh 3 đi liền như「你好」đọc biến điệu thành ní hǎo.', notes: 'Ví dụ: 你叫什么名字？' },
        是与哪国人: { t: '「是」与「哪国人」', structure: 'Chủ ngữ + 是 + 哪国人？ / Quốc gia + 人', use: 'Dùng động từ「是」(là) hỏi và trả lời quốc tịch với「哪国人」.', notes: 'Phủ định: 不是.' },
        多大与了: { t: '数字与「多大 + 了」问年龄', structure: 'Chủ ngữ + 多大 + 了？ / Số + 岁', use: 'Hỏi tuổi bằng「多大」và dùng「了」cuối câu biểu thị sự thay đổi trạng thái (đã bao nhiêu tuổi).', notes: 'Trả lời tuổi dùng「Số + 岁」.' },
        的与号码: { t: '结构助词「的」与号码读法', structure: 'Sở hữu + 的 + Danh từ', use: '「的」biểu thị sở hữu ("của"). Khi đọc số điện thoại, số「一」đọc là yāo để tránh nhầm với「七」.', notes: 'Ví dụ: 我的电话号码是…' },
        礼貌用语: { t: '日常礼貌用语（谢谢/对不起/没关系）', structure: '谢谢 ↔ 不客气 / 对不起 ↔ 没关系', use: 'Các cặp giao tiếp lịch sự cơ bản: cảm ơn, xin lỗi, đáp lại và chào hỏi thầy cô/bạn học.' },
        谁: { t: '疑问代词「谁」', structure: 'Chủ ngữ + 是 + 谁？ / 谁 + Động từ？', use: 'Hỏi về người bằng「谁」(shéi/shuí), giữ nguyên trật tự câu trần thuật.' },
        有与量词: { t: '「有 / 没有」与常用量词（只/口/个）', structure: 'Chủ ngữ + 有 / 没有 + Số + Lượng từ + Danh từ', use: '「有」chỉ sở hữu, phủ định luôn dùng「没有」(không dùng 不有). Danh từ đếm kèm lượng từ: 只 (con vật), 口 (người nhà), 个.' },
        的作定语: { t: '「的」作定语修饰名词', structure: 'Định ngữ + 的 + Danh từ', use: 'Dùng「的」nối thành phần bổ nghĩa phía trước danh từ trung tâm.' },
        会: { t: '能愿动词「会」', structure: 'Chủ ngữ + 会 / 不会 + Động từ', use: 'Biểu thị kỹ năng biết làm gì qua học tập hoặc rèn luyện.' },
        吗与想: { t: '「吗」一般疑问句与「想」', structure: 'Câu trần thuật + 吗？ / 想 + Động từ', use: 'Thêm「吗」cuối câu để tạo câu hỏi Có/Không;「想」biểu thị mong muốn, dự định.' },
        时间表达: { t: '时间表达「点・分・半・几」', structure: 'Số + 点 (+ Số + 分 / 半)', use: 'Nói giờ với 点 (giờ), 分 (phút), 半 (rưỡi); hỏi giờ dùng「几点」.', notes: '2 giờ đọc là 两点.' },
        日期星期: { t: '日期与星期表达「星期几 / 几月几号」', structure: '星期一~六 / 星期日 / 月 + 号', use: 'Cách nói thứ trong tuần và ngày tháng theo trật tự từ lớn đến nhỏ.' },
        句尾了天气: { t: '句尾「了」表新情况与天气表达', structure: 'Động từ / Tính từ + 了', use: '「了」cuối câu biểu thị sự thay đổi trạng thái hoặc tình huống mới vừa xuất hiện (như 下雨了).' },
        在位置: { t: '动词「在」表位置', structure: 'Chủ ngữ + 在 + Địa điểm', use: 'Dùng「在」để nêu vị trí tồn tại của người hoặc vật ("ở tại").' },
        了完成: { t: '「了」表动作完成', structure: 'Chủ ngữ + Động từ + (Tân ngữ) + 了', use: 'Biểu thị hành động đã xảy ra hoặc hoàn thành trong quá khứ (phủ định dùng 没/没有 + V).' },
        是职业: { t: '「是」介绍职业', structure: 'Chủ ngữ + 是 + Nghề nghiệp', use: 'Giới thiệu nghề nghiệp hoặc vai trò bằng động từ「是」.' },
        在地点动词: { t: '「在 + 地点 + 动词」语序', structure: 'Chủ ngữ + 在 + Địa điểm + Động từ', use: 'Cụm chỉ nơi chốn「在 + địa điểm」đứng TRƯỚC động từ thực hiện hành động.' },
        喜欢: { t: '「喜欢 + 动词/名词」', structure: 'Chủ ngữ + 喜欢 / 不喜欢 + Động từ / Danh từ', use: 'Diễn tả sở thích đối với sự vật hoặc hoạt động.' },
        爱也都: { t: '「爱」与副词「也・都」', structure: 'Chủ ngữ + (也/都) + 爱 / Động từ', use: '「爱」diễn tả mức độ thích cao; phó từ「也」(cũng) và「都」(đều) đứng trước động từ.' },
        请与认识: { t: '「请 + 动词」与「认识」', structure: '请 + Động từ / 认识 + Người', use: 'Dùng「请」mời lịch sự; dùng「认识」để nói quen biết ai đó.' },
        去地点做什么: { t: '「去 + 地点 + 做什么」连动句', structure: 'Chủ ngữ + 去 + Địa điểm + Động từ + Tân ngữ', use: 'Câu liên động chỉ mục đích đi đến nơi nào đó để làm gì.' },
        多少钱: { t: '「多少钱」与货币单位（块/元・毛・分）', structure: 'Danh từ + 多少钱？ / Số + 块 + Số + 毛', use: 'Hỏi giá tiền bằng「多少钱」và dùng đơn vị tiền tệ Trung Quốc (块/元, 毛/角, 分).' },
        可以与在网上: { t: '「可以」表许可与「在网上买」', structure: '可以 + Động từ…? / 在网上 + Động từ', use: '「可以」biểu thị sự cho phép; cụm「在网上」đặt trước động từ.' },
        会与很: { t: '「会」与程度副词「很」', structure: '很 + Tính từ / 会 + Động từ', use: 'Tính từ làm vị ngữ trong tiếng Trung thường đi kèm「很」để câu cân đối.' },
        点儿: { t: '「一点儿 / 点儿」表少量', structure: 'Động từ + (一)点儿 + Danh từ', use: 'Chỉ số lượng ít và làm câu mời/đề nghị nhẹ nhàng hơn.' },
        怎么与交通: { t: '「怎么 + 动词」问方式与交通表达', structure: '怎么 + Động từ？ / 坐(打) + Phương tiện + 去', use: 'Hỏi cách thức di chuyển bằng「怎么」và trả lời bằng「坐 + phương tiện」đặt trước động từ đi lại.' },
        方式趋向: { t: '方式 + 趋向动词连动句', structure: '走路 / 坐车 + 回 / 去 + Địa điểm', use: 'Đặt hành động chỉ phương thức di chuyển trước động từ xu hướng (như 走路回家).' },
        是的: { t: '「是……的」强调过去方式/时间/地点', structure: 'Chủ ngữ + 是 + Phương thức/Thời gian/Địa điểm + Động từ + 的', use: 'Nhấn mạnh cách thức, thời gian hoặc địa điểm của hành động đã xảy ra.' },
        方位词与呢: { t: '方位词（上/下/里/外）与「……呢？」', structure: 'Danh từ + 在 + Nơi + Phương vị từ / Danh từ + 呢？', use: 'Dùng phương vị từ để mô tả vị trí và câu hỏi tỉnh lược「……呢？」để hỏi ở đâu.' },
        太了: { t: '感叹句「太 + 形容词 + 了！」', structure: '太 + Tính từ + 了！', use: 'Câu cảm thán nhấn mạnh mức độ cao ("…quá!").' },
      };

      for (const mod of course.modules) {
        for (const item of mod.items) {
          if (item.typeName === 'lecture' && /^Lecture/i.test(item.itemTitle)) {
            const rule = HSK1_LESSON_GRAMMAR.find((r) => r.match.test(item.lessonTitle));
            if (rule && HSK1_DEFS[rule.key]) {
              const ex = extractChineseExamples(item.zhText ?? '', rule.kw, 3);
              pushGrammar('hsk-1', seenGram, HSK1_DEFS[rule.key], ex, makeSource(course, mod, item, 'transcript'));
            }
          }
        }
      }
    } else if (course.courseSlug === 'hsk-2') {
      // 2A. Pass 1: L1-L23 transcripts for earliest lesson provenance
      const l24Item = course.modules.flatMap((m) => m.items).find((i) => i.itemTitle.includes('第24课'));
      for (const mod of course.modules) {
        for (const item of mod.items) {
          if (item.typeName !== 'lecture' || !item.zhText || item.itemTitle.includes('第24课')) continue;
          const src = makeSource(course, mod, item, 'transcript');
          const matches = [
            ...item.zhText.matchAll(/(?:new words for today|review the key words|复习重点词汇)[.,:：\s]*([\s\S]{10,450}?)(?:I will explain|Let's|The grammar|grammar|Now[,\s]+the|语法|$)/gi),
          ];
          for (const m of matches) {
            for (const w of extractTokensFromVocabList(m[1])) {
              pushVocab('hsk-2', seenVocab, w, src, { example: findSentenceWithWord(item.zhText, w) });
            }
          }
        }
      }
      // 2B. Pass 2: L24 complete POS-grouped HSK 2 vocabulary list
      if (l24Item?.zhText) {
        const l24Mod = course.modules.find((m) => m.items.includes(l24Item))!;
        const l24Src = makeSource(course, l24Mod, l24Item, 'transcript');
        const vStart = l24Item.zhText.search(/Now,?\s+the vocabularys\./i);
        const gStart = l24Item.zhText.search(/Now,?\s+the grammers\./i);
        if (vStart >= 0 && gStart > vStart) {
          const vocabBlock = l24Item.zhText.slice(vStart, gStart);
          const posMarkers: Array<{ re: RegExp; pos: string }> = [
            { re: /Noun\./i, pos: 'Danh từ' },
            { re: /Now,?\s*the Verbs\./i, pos: 'Động từ' },
            { re: /The Optative Verb\./i, pos: 'Động từ năng nguyện' },
            { re: /Adjective/i, pos: 'Tính từ' },
            { re: /Adverb/i, pos: 'Phó từ' },
            { re: /Particle/i, pos: 'Trợ từ' },
            { re: /Preposition/i, pos: 'Giới từ' },
            { re: /Pronoun/i, pos: 'Đại từ' },
            { re: /Conjunction/i, pos: 'Liên từ' },
            { re: /Numeral/i, pos: 'Số từ' },
            { re: /Measureword/i, pos: 'Lượng từ' },
            { re: /Quantifier/i, pos: 'Lượng từ' },
            { re: /Others\.\s*Phrases\./i, pos: 'Cụm từ' },
          ];
          const hits = posMarkers
            .map((pm) => {
              const m = vocabBlock.match(pm.re);
              return m && m.index !== undefined ? { pos: pm.pos, idx: m.index, len: m[0].length } : null;
            })
            .filter((x): x is { pos: string; idx: number; len: number } => x !== null)
            .sort((a, b) => a.idx - b.idx);

          const gramExamplesText = l24Item.zhText.slice(gStart);
          for (let i = 0; i < hits.length; i++) {
            const start = hits[i].idx + hits[i].len;
            const end = i + 1 < hits.length ? hits[i + 1].idx : vocabBlock.length;
            const seg = vocabBlock.slice(start, end);
            for (const w of extractTokensFromVocabList(seg)) {
              pushVocab('hsk-2', seenVocab, w, l24Src, {
                pos: hits[i].pos,
                example: findSentenceWithWord(gramExamplesText, w),
              });
            }
          }
        }
      }

      // 2C. Grammar from L1-L24
      const h2Gram = grammarVi.hsk2;
      const H2_PATTERNS: Array<{ key: string; cue: RegExp; kw: RegExp }> = [
        { key: '是不是', cue: /是不是/, kw: /是不是/ },
        { key: '也', cue: /second[，,:\s]+也|The second[，,:\s]+也/i, kw: /也/ },
        { key: '过', cue: /verb plus 过|过\s*verb|我看过这本书/, kw: /过/ },
        { key: '真', cue: /second[，,:\s]+真|天气真好/, kw: /真/ },
        { key: '最', cue: /third[，,:\s]+最|今天我最累/, kw: /最/ },
        { key: '着', cue: /first one[，,:\s]+着|走着去上班/, kw: /着/ },
        { key: '就', cue: /second\s*就|First one[，,:\s]+就/, kw: /就/ },
        { key: '次', cue: /first one\s*次|看过三次/, kw: /次/ },
        { key: '时量补语', cue: /Complement of Duration/i, kw: /小时|了一天/ },
        { key: '好吗', cue: /好吗/, kw: /好吗/ },
        { key: '可以吗', cue: /可以……吗/, kw: /可以.*吗/ },
        { key: '吧', cue: /吧\s*你|吧\s*今天/, kw: /吧/ },
        { key: '再', cue: /first one\.\s*再|再说一次/, kw: /再/ },
        { key: '要', cue: /second\.\s*要|first one\.\s*要/, kw: /要/ },
        { key: '都……了', cue: /都……了/, kw: /都.*了/ },
        { key: '还', cue: /we have three：还/, kw: /还/ },
        { key: '结果补语', cue: /resultant complement/i, kw: /对了|听懂|买到|准备好|看完/ },
        { key: '一下', cue: /first one\.\s*一下|Verb plus 一下/i, kw: /一下/ },
        { key: '单音节动词重叠', cue: /Reduplication of Monosyllabic Verbs/i, kw: /看看|看一看|说说|想想/ },
        { key: '离', cue: /离\s*我家离学校/, kw: /离/ },
        { key: '往', cue: /往\s*往前走/, kw: /往/ },
        { key: '会', cue: /会\s*明天会下雪/, kw: /会/ },
        { key: '多+动词', cue: /多[，,]\s*多休息/, kw: /多休息|多听|多买|多穿|多喝/ },
        { key: '简单趋向补语', cue: /Directional Complement/i, kw: /上来|下来|回来|回去/ },
        { key: '别', cue: /first one[，,]\s*别/, kw: /别/ },
        { key: '双音节动词重叠', cue: /Reduplication of Double/i, kw: /运动运动|学习学习/ },
        { key: '在/正在……呢', cue: /在\s*或者正在|正在.*呢/, kw: /正在|在.*呢/ },
        { key: '动量补语', cue: /Complement of Frequency/i, kw: /两次|一次|三次/ },
        { key: '是……的', cue: /structure\s*是……的/i, kw: /是.*的/ },
        { key: '的字短语', cue: /"的"\s*phrase/i, kw: /男的|红的|黑的/ },
        { key: '比字句具体差别', cue: /A 比 B plus adjective/i, kw: /比/ },
        { key: '动词结构作定语', cue: /Verb Structure as Attribute/i, kw: /新买的|唱歌的人/ },
        { key: '程度补语得', cue: /程度补语/, kw: /得/ },
        { key: '形容词重叠', cue: /形容词的重叠/, kw: /长长的|白白的|红红的/ },
        { key: '因为……所以……', cue: /因为……所以……/, kw: /因为|所以/ },
        { key: '虽然……但是……', cue: /虽然……但是……/, kw: /虽然|但是/ },
      ];
      for (const mod of course.modules) {
        for (const item of mod.items) {
          if (item.typeName !== 'lecture' || !item.zhText) continue;
          const txt = item.zhText.replace(/\n/g, ' ');
          const gm = txt.match(/(?:Now[,\s]+(?:the|its)\s+gramm[ae]r|Let's\s+(?:study|see)\s+the\s+gramm[ae]r|gramm[ae]r\s+for\s+today|语法[。.\s]+有?[两三四一]?个?知识点?|Now,?\s+the grammers\.)([\s\S]{10,4000}?)(?:Let's watch|让我们再|Now[,\s]+let's do|练习|That's all|时间真快|$)/i);
          if (!gm) continue;
          const gramSeg = gm[1];
          const src = makeSource(course, mod, item, 'transcript');
          for (const pat of H2_PATTERNS) {
            if (pat.cue.test(gramSeg) && h2Gram[pat.key]) {
              const ex = extractChineseExamples(gramSeg, pat.kw, 3);
              pushGrammar('hsk-2', seenGram, h2Gram[pat.key], ex, src);
            }
          }
        }
      }
    } else if (course.courseSlug === 'hsk-3') {
      // 3A. Vocab from all 30 lectures + supplement examples
      const supTexts = course.modules
        .flatMap((m) => m.items)
        .filter((i) => i.typeName === 'supplement' && i.html)
        .map((i) => i.html!.replace(/<[^>]+>/g, '\n'))
        .join('\n');

      const h3Gram = grammarVi.hsk3;
      const H3_PATTERNS: Array<{ key: string; cue: RegExp; kw: RegExp }> = [
        { key: '一边……一边……', cue: /一边[…\.]+一边/, kw: /一边/ },
        { key: '跟……一样', cue: /跟\s*B\s*[（(]?不?[）)]?一样/, kw: /一样/ },
        { key: '是……的', cue: /是[…\.]+的/, kw: /是.*的/ },
        { key: '着', cue: /verb plus 着/i, kw: /着/ },
        { key: '什么_任指', cue: /什么\s*Here 什么 means any/i, kw: /没什么|什么/ },
        { key: '如果……就……', cue: /如果[…\.]+就/, kw: /如果.*就/ },
        { key: '又……又……', cue: /又[…\.]+又/, kw: /又.*又/ },
        { key: '越……越……', cue: /越[…\.]+越/, kw: /越.*越/ },
        { key: '一直', cue: /一直/, kw: /一直/ },
        { key: '向', cue: /向[…\.，,\s]+/, kw: /向/ },
        { key: '下来', cue: /下来/, kw: /下来/ },
        { key: '又_重复', cue: /又\s*means again/i, kw: /又/ },
        { key: '根据', cue: /根据/, kw: /根据/ },
        { key: '起来', cue: /verb plus 起来/i, kw: /起来/ },
        { key: '应该', cue: /应该/, kw: /应该/ },
        { key: '一会儿', cue: /一会儿/, kw: /一会儿/ },
        { key: '离合词', cue: /离合词/, kw: /请.*假|帮.*忙|睡.*觉|游.*泳/ },
        { key: '就是_转折', cue: /就是\s*here means but|就是[…\.]+、/i, kw: /就是/ },
        { key: '只有……才……', cue: /只有[…\.]+才/, kw: /只有.*才/ },
        { key: '或者', cue: /A 或者 B/, kw: /或者/ },
        { key: '先……然后……', cue: /先[…\.，,]+然后/, kw: /先.*然后/ },
        { key: '更', cue: /更\s*means more/i, kw: /更/ },
        { key: '突然', cue: /突然/, kw: /突然/ },
        { key: '只', cue: /只\s*only/i, kw: /只/ },
        { key: '才', cue: /才\s*means only/i, kw: /才/ },
        { key: '为了', cue: /为了/, kw: /为了/ },
        { key: '地', cue: /为了[、，,]\s*地/, kw: /地/ },
        { key: '关于', cue: /关于/, kw: /关于/ },
        { key: '像……一样', cue: /A 像 B 一样/, kw: /像.*一样/ },
        { key: '在……下', cue: /在\s*something\s*下/i, kw: /在.*下/ },
        { key: '越来越……', cue: /越来越/, kw: /越来越/ },
        { key: '多么……啊', cue: /多么[…\.]+啊/, kw: /多么|多.*啊/ },
        { key: '刚才', cue: /刚才/, kw: /刚才/ },
        { key: '是A还是B', cue: /是\s*A\s*还是\s*B/, kw: /还是/ },
        { key: '对……来说', cue: /对\s*someone\s*来说|拿我来说/i, kw: /来说/ },
        { key: '除了……以外', cue: /除了/, kw: /除了/ },
        { key: '把字句', cue: /把/, kw: /把/ },
        { key: '不但……而且……', cue: /不但[…\.]+而且/, kw: /不但.*而且/ },
        { key: '只能', cue: /只\s*add\s*能/i, kw: /只能/ },
        { key: '什么都', cue: /什么都/, kw: /什么都|都可以/ },
        { key: '马上', cue: /马上/, kw: /马上/ },
        { key: '不是……就是……', cue: /不是[…\.]+就是/, kw: /不是.*就是/ },
        { key: '被字句', cue: /"被"\s*sentence/i, kw: /被/ },
        { key: '动词形容词重叠', cue: /reduplication form|聊聊天儿/i, kw: /聊聊天|安安静静|舒舒服服|高高的|大大的/ },
        { key: '一……就……', cue: /一\s*add\s*verb\s*add\s*就/i, kw: /一.*就/ },
      ];

      for (const mod of course.modules) {
        for (const item of mod.items) {
          if (item.typeName !== 'lecture' || !item.zhText) continue;
          const src = makeSource(course, mod, item, 'transcript');
          const m1 = item.zhText.match(/(?:来看我们要学习的词语|vocabulary)[，,。.\s]*([\s\S]{10,450}?)(?:Let's|好[，,\s]|视频|Now)/i);
          if (m1) {
            for (const w of extractTokensFromVocabList(m1[1])) {
              pushVocab('hsk-3', seenVocab, w, src, {
                example: findSentenceWithWord(item.zhText, w) ?? findSentenceWithWord(supTexts, w),
              });
            }
          }
          const m2 = item.zhText.match(/一起复习一下[，,。\s]*([\s\S]{10,450}?)(?:我们来看|今天|Did you|再见)/i);
          if (m2) {
            for (const w of extractTokensFromVocabList(m2[1])) {
              pushVocab('hsk-3', seenVocab, w, src, {
                example: findSentenceWithWord(item.zhText, w) ?? findSentenceWithWord(supTexts, w),
              });
            }
          }

          const txt = item.zhText.replace(/\n/g, ' ');
          const gm = txt.match(/(?:今天要学习的语法|今天我们要学习.*?语法点?|学习今天的语法|一起复习一下)([\s\S]{10,1200}?)(?:今天的词语和语法|我们来看今天的练习|Did you|再见|$)/i);
          if (gm) {
            for (const pat of H3_PATTERNS) {
              if (pat.cue.test(gm[1]) && h3Gram[pat.key]) {
                const ex = extractChineseExamples(gm[1], pat.kw, 3);
                pushGrammar('hsk-3', seenGram, h3Gram[pat.key], ex, src);
              }
            }
          }
        }
      }
    } else if (course.courseSlug === 'hsk-3-part2') {
      const h3p2VocabTargets = [
        '刻', '双', '角', '字典', '菜单', '终于', '举行', '干净', '明白', '办法', '甜', '被',
        '差点儿', '普通话', '年级', '祝贺', '关心', '护照', '着急', '简单', '花', '渴', '画',
        '差', '必须', '解决', '斤', '上下班', '坏了', '奇怪', '安静', '习惯', '熊猫', '环境',
        '把', '其实', '地', '比较', '提高', '礼物', '锻炼', '照顾', '作用', '花鸟画', '司机',
        '空调', '太阳镜', '打车', '裤子', '绿', '健康', '变化', '影响', '水平', '一直', '久等',
        '帽子', '新鲜', '邻居', '刚才', '经过',
      ];
      const h3p2Gram = grammarVi.hsk3p2;
      const H3P2_PATTERNS: Array<{ key: string; cue: RegExp; kw: RegExp }> = [
        { key: '被字句', cue: /被那只黄猫吃了|钱快被我花完了/, kw: /被/ },
        { key: '把字句', cue: /Here is 把 sentence|把菜单给我|把手机关了吧/, kw: /把/ },
        { key: '终于……了', cue: /终于 means finally|终于看完/, kw: /终于/ },
        { key: '在+动词', cue: /在 adverb in Chinese means be doing|正在开会/, kw: /正在|在复习/ },
        { key: '是……的', cue: /是\s*的\s*is\s*infetic|用汉语写的/, kw: /是用汉语写的/ },
        { key: '时间顺序', cue: /sequence for expressing dates/i, kw: /2010年冬天|冬天举行/ },
        { key: '量词刻双角', cue: /刻 and 双 is a measure word|角 is a measure word/, kw: /一刻|双鞋|两角/ },
        { key: '虽然……但是……', cue: /虽然……但/, kw: /虽然/ },
        { key: '除了……还……', cue: /除了\s*还/, kw: /除了/ },
        { key: '越来越……', cue: /变得越来越好|越来越黑/, kw: /越来越/ },
        { key: '得程度补语', cue: /Here is 得/, kw: /写得很漂亮|用得真好/ },
        { key: '一边……一边……', cue: /一边吃西瓜|一边听音乐/, kw: /一边/ },
        { key: '越……越……', cue: /越高的地方越冷/, kw: /越.*越/ },
        { key: '差点儿', cue: /差点儿 almost/, kw: /差点儿/ },
      ];

      for (const mod of course.modules) {
        for (const item of mod.items) {
          if (item.typeName !== 'lecture' || !item.zhText) continue;
          const src = makeSource(course, mod, item, 'transcript');
          for (const w of h3p2VocabTargets) {
            if (item.zhText.includes(w)) {
              pushVocab('hsk-3-part2', seenVocab, w, src, { example: findSentenceWithWord(item.zhText, w) });
            }
          }
          const txt = item.zhText.replace(/\n/g, ' ');
          for (const pat of H3P2_PATTERNS) {
            if (pat.cue.test(txt) && h3p2Gram[pat.key]) {
              const ex = extractChineseExamples(txt, pat.kw, 3);
              pushGrammar('hsk-3-part2', seenGram, h3p2Gram[pat.key], ex, src);
            }
          }
        }
      }
    } else if (course.courseSlug === 'hsk-4') {
      const h4Gram = grammarVi.hsk4;
      const H4_PATTERNS: Array<{ key: string; cue: RegExp; kw: RegExp }> = [
        { key: '甚至', cue: /甚至：|比乘坐飞机更节约/, kw: /甚至/ },
        { key: '各', cue: /各 means each/i, kw: /各/ },
        { key: '无论……还是……都……', cue: /无论\s*A\s*还是\s*B/, kw: /无论/ },
        { key: '随着', cue: /随着[，,]\s*along with/i, kw: /随着/ },
        { key: '原来', cue: /原来[，,]\s*original/i, kw: /原来/ },
        { key: '一切', cue: /一切[。.]\s*一切都在/, kw: /一切/ },
        { key: '符合', cue: /符合：/, kw: /符合/ },
        { key: '吸引被动', cue: /Be attracted by/i, kw: /吸引/ },
        { key: '实在', cue: /实在[。.]\s*大家都说/, kw: /实在/ },
        { key: '刚与实际上', cue: /实际上\s*in fact/i, kw: /刚刚|实际上/ },
        { key: '当……的时候', cue: /当…的时候/, kw: /当.*的时候/ },
        { key: '关键', cue: /关键：/, kw: /关键/ },
        { key: '却', cue: /却 is an adverb/i, kw: /却/ },
        { key: '对……有好处', cue: /对什么有好处/, kw: /有好处|没有好处/ },
        { key: '否则', cue: /否则\s*otherwise/i, kw: /否则/ },
        { key: '尤其', cue: /尤其\s*especially/i, kw: /尤其/ },
        { key: '最好', cue: /最好\s*生病的时候/, kw: /最好/ },
        { key: '无+名词', cue: /无[，,]\s*意思是没有/, kw: /无声/ },
        { key: '正在进行', cue: /正在进行/, kw: /正在进行/ },
        { key: '千万', cue: /千万\s*means make sure/i, kw: /千万/ },
        { key: '不仅……而且……', cue: /不仅.*而且/, kw: /不仅.*而且/ },
        { key: '既然……就……', cue: /既然\s*normally we add/i, kw: /既然/ },
        { key: '也许', cue: /"也许"/, kw: /也许/ },
        { key: '对于……来说', cue: /对于什么什么来说/, kw: /对于.*来说/ },
        { key: '是否', cue: /是否\s*whether or not/i, kw: /是否/ },
        { key: '由于……不得不……', cue: /"由于"和"不得不"/, kw: /由于.*不得不/ },
        { key: '首先……其次……', cue: /Try to use 首先 and 其次/, kw: /首先|其次/ },
        { key: '为……担心', cue: /为他担心/, kw: /为.*担心/ },
        { key: '不过', cue: /"不过"|\b不过\b.*可惜的是/, kw: /不过/ },
        { key: '因此', cue: /"因此"|因此比"所以"/, kw: /因此/ },
        { key: '本来', cue: /"本来"[，,]\s*originally/i, kw: /本来/ },
      ];

      for (let mi = 0; mi < 6; mi++) {
        const mod = course.modules[mi];
        if (!mod) continue;
        for (const item of mod.items) {
          if (item.typeName !== 'lecture' || !item.zhText) continue;
          const src = makeSource(course, mod, item, 'transcript');
          const m1 = item.zhText.match(/(?:要学习的词语|要学习的词|要学的词|需要学习的词)[，,：:。.\s]*([\s\S]{10,550}?)(?:Okay|好[，,\s]|先来|Let's|我们先)/i);
          if (m1) {
            for (const w of extractTokensFromVocabList(m1[1])) {
              pushVocab('hsk-4', seenVocab, w, src, { example: findSentenceWithWord(item.zhText, w) });
            }
          }
          const m2 = item.zhText.match(/一起复习一下[，,。\s]*([\s\S]{10,550}?)(?:今天我们|再见|Try to)/i);
          if (m2) {
            for (const w of extractTokensFromVocabList(m2[1])) {
              pushVocab('hsk-4', seenVocab, w, src, { example: findSentenceWithWord(item.zhText, w) });
            }
          }

          const txt = item.zhText.replace(/\n/g, ' ');
          for (const pat of H4_PATTERNS) {
            if (pat.cue.test(txt) && h4Gram[pat.key]) {
              const ex = extractChineseExamples(txt, pat.kw, 3);
              pushGrammar('hsk-4', seenGram, h4Gram[pat.key], ex, src);
            }
          }
        }
      }
    } else if (course.courseSlug === 'chinese-for-hsk5') {
      // 5A. Vocab from HSK五级新增词汇 supplement
      for (const mod of course.modules) {
        for (const item of mod.items) {
          if (item.typeName === 'supplement' && /新增词汇/.test(item.itemTitle) && item.html) {
            const src = makeSource(course, mod, item, 'reading');
            const plain = item.html
              .replace(/<h2[^>]*>[\s\S]*?<\/h2>/gi, ' ')
              .replace(/<[^>]+>/g, ' ')
              .replace(/阵振动/g, '阵 振动')
              .replace(/系领带/g, '系 领带')
              .replace(/\s+/g, ' ')
              .trim();
            // Do not apply META_STOP to the official HSK5 新增词汇 appendix list (it dropped 包括, 词汇, 以及)
            for (const tok of plain.split(/\s+/)) {
              const w = tok.replace(/[（(][^）)]*[）)]/g, '').trim();
              if (/^[\u4e00-\u9fff]{1,6}$/.test(w)) {
                pushVocab('chinese-for-hsk5', seenVocab, w, src);
              }
            }
          }
        }
      }
      // Enrich examples from M2 & M6 lectures
      const lecTexts = [course.modules[1], course.modules[5]].flatMap((m) => m?.items ?? []).map((i) => i.zhText ?? '').join('\n');
      for (const v of seenVocab.values()) {
        if (!v.example && lecTexts.includes(v.w)) {
          const ex = findSentenceWithWord(lecTexts, v.w);
          if (ex) v.example = ex;
        }
      }

      // 5B. Grammar from M2, M4, M6 lectures
      const h5Gram = grammarVi.hsk5;
      const H5_PATTERNS: Array<{ lecTitle: RegExp; items: Array<{ key: string; kw: RegExp }> }> = [
        { lecTitle: /第6课/, items: [{ key: '以来', kw: /以来/ }, { key: '多亏', kw: /多亏/ }, { key: '靠', kw: /靠/ }, { key: '难免', kw: /难免/ }, { key: '根本', kw: /根本/ }, { key: '便', kw: /便/ }] },
        { lecTitle: /第7课/, items: [{ key: '果然', kw: /果然/ }, { key: '忽然', kw: /忽然/ }, { key: '简直', kw: /简直/ }, { key: '连忙', kw: /连忙/ }, { key: '难怪', kw: /难怪/ }, { key: '始终', kw: /始终/ }, { key: '勿', kw: /勿/ }] },
        { lecTitle: /第8课/, items: [{ key: '朝', kw: /朝/ }, { key: '趁', kw: /趁/ }, { key: '于', kw: /于/ }, { key: '至于', kw: /至于/ }] },
        { lecTitle: /第9课/, items: [{ key: '以及', kw: /以及/ }, { key: '似的', kw: /似的/ }, { key: '所', kw: /所见|所知道/ }, { key: '令', kw: /令/ }, { key: '派', kw: /派/ }, { key: '不如', kw: /不如/ }, { key: '为……所……', kw: /为.*所/ }] },
        { lecTitle: /第10课/, items: [{ key: '不但不……反而……', kw: /不但.*反而/ }, { key: '宁可……也不……', kw: /宁可/ }, { key: '与其……不如……', kw: /与其.*不如/ }, { key: '假如……就……', kw: /假如/ }, { key: '万一……就……', kw: /万一/ }, { key: '幸亏……不然……', kw: /幸亏|不然/ }, { key: '除非……不然……', kw: /除非/ }, { key: '哪怕……也……', kw: /哪怕/ }] },
        { lecTitle: /第16课/, items: [{ key: '实词分类', kw: /电脑|学习|美丽/ }] },
        { lecTitle: /第17课/, items: [{ key: '虚词功能', kw: /虚词|的/ }] },
        { lecTitle: /第26课/, items: [{ key: '定语位置与顺序', kw: /愿望|衣服|建筑|员工/ }, { key: '状语位置', kw: /右边|静静|图书馆|关于这件事/ }] },
        { lecTitle: /第27课/, items: [{ key: '介词结构位置', kw: /朝我|凭什么|趁天还没黑|出生于|来自日本/ }] },
        { lecTitle: /第28课/, items: [{ key: '结果与程度数量补语', kw: /打碎|把握住|周到|批评了一顿|下了一阵/ }] },
        { lecTitle: /第29课/, items: [{ key: '趋向与可能补语', kw: /回家去|跑上楼去|抽起烟来|听得懂|开得进来/ }] },
        { lecTitle: /第30课/, items: [{ key: '汉语主要句式', kw: /随时跟我联系|推荐小王|修改一下|取消了|海边有|不如我坦率/ }] },
      ];
      for (const mod of [course.modules[1], course.modules[3], course.modules[5]]) {
        if (!mod) continue;
        for (const item of mod.items) {
          if (item.typeName !== 'lecture' || !item.zhText) continue;
          const src = makeSource(course, mod, item, 'transcript');
          const txt = item.zhText.replace(/\n/g, ' ');
          for (const grp of H5_PATTERNS) {
            if (!grp.lecTitle.test(item.itemTitle)) continue;
            for (const p of grp.items) {
              if (h5Gram[p.key] && p.kw.test(txt)) {
                const ex = extractChineseExamples(txt, p.kw, 3);
                pushGrammar('chinese-for-hsk5', seenGram, h5Gram[p.key], ex, src);
              }
            }
          }
        }
      }
    } else if (course.courseSlug === 'chinese-for-hsk-6') {
      // 6A. Vocab from HSK6级新增词汇 supplement
      for (const mod of course.modules) {
        for (const item of mod.items) {
          if (item.typeName === 'supplement' && /新增词汇/.test(item.itemTitle) && item.html) {
            const src = makeSource(course, mod, item, 'reading');
            const plain = item.html
              .replace(/<h2[^>]*>[\s\S]*?<\/h2>/gi, ' ')
              .replace(/<[^>]+>/g, ' ')
              .replace(/\s+/g, ' ')
              .trim();
            // Do not apply META_STOP to the official HSK6 新增词汇 appendix list (it dropped 视频, 喂（动词）)
            for (const tok of plain.split(/\s+/)) {
              const w = tok.replace(/[（(][^）)]*[）)]/g, '').trim();
              if (/^[\u4e00-\u9fff]{1,6}$/.test(w)) {
                pushVocab('chinese-for-hsk-6', seenVocab, w, src);
              }
            }
          }
        }
      }
      const lecTexts = [course.modules[1], course.modules[5]].flatMap((m) => m?.items ?? []).map((i) => i.zhText ?? '').join('\n');
      for (const v of seenVocab.values()) {
        if (!v.example && lecTexts.includes(v.w)) {
          const ex = findSentenceWithWord(lecTexts, v.w);
          if (ex) v.example = ex;
        }
      }

      // 6B. Grammar from M2 & M6 lectures
      const h6Gram = grammarVi.hsk6;
      const H6_PATTERNS: Array<{ lecTitle: RegExp; items: Array<{ key: string; kw: RegExp }> }> = [
        { lecTitle: /第6课/, items: [{ key: 'HSK6名量词', kw: /一串|一束|一卷|一栋|一粒|一艘|一丛|一枝|一株|一枚|一副/ }, { key: '番', kw: /一番/ }] },
        { lecTitle: /第7课/, items: [{ key: '鉴于', kw: /鉴于/ }, { key: '依据', kw: /依据/ }, { key: '诸位', kw: /诸位/ }, { key: '人家', kw: /人家/ }, { key: '若干', kw: /若干/ }, { key: '咋啥', kw: /咋|啥/ }] },
        { lecTitle: /第8课/, items: [{ key: '以免免得', kw: /以免|免得/ }, { key: '以便', kw: /以便/ }, { key: '以至', kw: /以至/ }, { key: '以致', kw: /以致/ }, { key: '尚且……何况……', kw: /尚且/ }, { key: '况且', kw: /况且/ }] },
        { lecTitle: /第9课/, items: [{ key: '固然', kw: /固然/ }, { key: '反之', kw: /反之/ }, { key: '不料', kw: /不料/ }, { key: '凡是……都……', kw: /凡是/ }, { key: '倘若……就……', kw: /倘若/ }, { key: '连同', kw: /连同/ }, { key: '而已', kw: /而已/ }] },
        { lecTitle: /第10课/, items: [{ key: '程度副词', kw: /颇|愈|万分|异常|过于|将近/ }, { key: '处所否定副词', kw: /就近|当场|当面|迎面|甭/ }] },
        { lecTitle: /第26课/, items: [{ key: '范围副词', kw: /唯独|统统|大体|不止|众人皆知|人云亦云/ }, { key: '频率副词', kw: /时而|时常|不时|屡次/ }] },
        { lecTitle: /第27课/, items: [{ key: '情态副词1', kw: /专程|特意|任意|照样|私自|擅自|接连|默默|胡乱/ }] },
        { lecTitle: /第28课/, items: [{ key: '情态副词2', kw: /大肆|公然|成心|毅然|不禁|不由得/ }, { key: '语气副词1', kw: /务必|势必|纯粹|恰巧|宁愿|宁肯|明明|分明/ }] },
        { lecTitle: /第29课/, items: [{ key: '语气副词2', kw: /无非|索性|偏偏|姑且|终究|未免|不免|不愧|不妨|大致|大不了/ }] },
        { lecTitle: /第30课/, items: [{ key: '时间副词', kw: /逐年|暂且|预先|随即|日益|历来|及早|顿时|成天|一度|一向|向来/ }] },
      ];
      for (const mod of [course.modules[1], course.modules[5]]) {
        if (!mod) continue;
        for (const item of mod.items) {
          if (item.typeName !== 'lecture' || !item.zhText) continue;
          const src = makeSource(course, mod, item, 'transcript');
          const txt = item.zhText.replace(/\n/g, ' ');
          for (const grp of H6_PATTERNS) {
            if (!grp.lecTitle.test(item.itemTitle)) continue;
            for (const p of grp.items) {
              if (h6Gram[p.key] && p.kw.test(txt)) {
                const ex = extractChineseExamples(txt, p.kw, 3);
                pushGrammar('chinese-for-hsk-6', seenGram, h6Gram[p.key], ex, src);
              }
            }
          }
        }
      }
    }
  }

  return {
    extractedAt: new Date().toISOString(),
    courses: rawCourses.map((c) => ({
      courseSlug: c.courseSlug,
      courseName: c.courseName,
      hskLevel: c.hskLevel,
      moduleCount: c.moduleCount,
      itemCount: c.itemCount,
    })),
    vocab: vocabOut,
    grammar: grammarOut,
  };
}

// ---------------------------------------------------------------------------
// 5. Entrypoint & Integrity Assertions
// ---------------------------------------------------------------------------

async function main() {
  const refresh = process.argv.includes('--refresh');
  await mkdir(RAW_COURSERA_DIR, { recursive: true });

  console.log('Verifying Chrome CDP 9222 and Coursera session...');
  const { cdp, target, created, userId } = await verifyCdpAndAuth();
  console.log(`Authenticated Coursera session confirmed (userId=${userId}).`);

  const rawCourses: RawCourseraCourse[] = [];
  try {
    for (const cfg of TARGET_COURSES) {
      const cachePath = join(RAW_COURSERA_DIR, `${cfg.slug}.json`);
      if (!refresh && existsSync(cachePath)) {
        const cached = JSON.parse(await readFile(cachePath, 'utf8')) as RawCourseraCourse;
        console.log(`[cache] ${cfg.slug}: ${cached.moduleCount} modules, ${cached.itemCount} items`);
        rawCourses.push(cached);
      } else {
        console.log(`[fetch] ${cfg.slug}...`);
        const course = await fetchCourseRawFromBrowser(cdp, cfg.slug, cfg.hskLevel, cfg.defaultName);
        await writeFile(cachePath, JSON.stringify(course, null, 2), 'utf8');
        console.log(`[saved] ${cfg.slug}: ${course.moduleCount} modules, ${course.itemCount} items`);
        rawCourses.push(course);
      }
    }
  } finally {
    cdp.close();
    if (created) await closePageTarget(CDP_BASE_URL, target.id);
  }

  await writeFile(
    join(RAW_COURSERA_DIR, 'courses.json'),
    JSON.stringify(
      {
        extractedAt: new Date().toISOString(),
        courses: rawCourses.map((c) => ({
          courseSlug: c.courseSlug,
          courseName: c.courseName,
          hskLevel: c.hskLevel,
          moduleCount: c.moduleCount,
          itemCount: c.itemCount,
        })),
      },
      null,
      2,
    ),
    'utf8',
  );

  const extracted = await extractAllCourses(rawCourses);

  // Verify all 7 courseSlugs have non-empty vocab + grammar and valid CourseraSourceRef
  assert.equal(extracted.courses.length, 7, 'Expected all 7 Coursera courses');
  for (const cfg of TARGET_COURSES) {
    const vc = extracted.vocab.filter((v) => v.source.courseSlug === cfg.slug);
    const gc = extracted.grammar.filter((g) => g.source.courseSlug === cfg.slug);
    assert.ok(vc.length > 0, `Course ${cfg.slug} has 0 vocab entries`);
    assert.ok(gc.length > 0, `Course ${cfg.slug} has 0 grammar entries`);
    console.log(`  -> ${cfg.slug} (${cfg.hskLevel}): ${vc.length} vocab, ${gc.length} grammar`);
  }

  for (const v of extracted.vocab) {
    assert.ok(v.w && v.p && v.m, `Invalid vocab entry: ${JSON.stringify(v)}`);
    assert.ok(v.source.moduleIndex >= 1 && v.source.lessonIndex >= 1 && v.source.itemUrl.startsWith('https://www.coursera.org/learn/'), `Invalid source on ${v.w}`);
  }
  for (const g of extracted.grammar) {
    assert.ok(g.t && g.use && g.examples.length > 0, `Invalid grammar entry: ${JSON.stringify(g)}`);
    assert.ok(g.source.moduleIndex >= 1 && g.source.lessonIndex >= 1 && g.source.itemUrl.startsWith('https://www.coursera.org/learn/'), `Invalid source on ${g.t}`);
  }

  const outPath = join(RAW_COURSERA_DIR, 'hsk-extracted.json');
  await writeFile(outPath, JSON.stringify(extracted, null, 2), 'utf8');
  console.log(`\nWrote ${outPath}: ${extracted.vocab.length} vocab, ${extracted.grammar.length} grammar.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
