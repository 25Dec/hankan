// Build script for Udemy "Online Japanese N2 Course (All 10 lessons)" dataset.
// Reads structured lesson JSONs extracted from official course PDFs in data/raw/udemy/n2/extracted/
// and outputs public/data/n2-vocab-course.json with Vietnamese glosses, dialogues, grammar examples, and HSK cross-links.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const UDEMY_N2_COURSE_URL = 'https://www.udemy.com/course/japanese-n2-course/';

function shortenMaziiMean(mean: string): string {
  const parts = mean
    .split(/[;；]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.slice(0, 3).join('; ');
}

interface ExtractedN2Lesson {
  lesson: number;
  titleJa: string;
  titleEn: string;
  vocab: Array<{ n: number; w: string; r: string; pos: string; mEn: string }>;
  dialogue: Array<{ speaker: string; ja: string; vi: string }>;
  grammar: Array<{
    n: number;
    t: string;
    mEn: string;
    m: string;
    examples: Array<{ ja: string; en: string; vi: string }>;
  }>;
}

async function main() {
  const [curated1, curated2, maziiJlpt, hankan] = await Promise.all([
    readFile(resolve('data/raw/udemy/n2/curated-vi-1.json'), 'utf8').then(
      (s) => JSON.parse(s) as Record<string, string>,
    ),
    readFile(resolve('data/raw/udemy/n2/curated-vi-2.json'), 'utf8').then(
      (s) => JSON.parse(s) as Record<string, string>,
    ),
    readFile(resolve('data/raw/mazii-jlpt.json'), 'utf8').then(
      (s) => JSON.parse(s) as Array<{ word: string; mean: string }>,
    ),
    readFile(resolve('public/data/hankan.json'), 'utf8').then(
      (s) =>
        JSON.parse(s) as {
          hsk: Array<{ id: string; w: string; trad?: string; level: string }>;
          jlpt: Array<{ w: string; m: string }>;
        },
    ),
  ]);

  const curatedVi: Record<string, string> = { ...curated1, ...curated2 };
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

  let totalVocab = 0;
  let totalGrammar = 0;
  let totalDialogueLines = 0;
  let totalExamples = 0;
  let hskLinkedVocab = 0;

  const lessons = [];
  for (let i = 1; i <= 10; i++) {
    const pad = String(i).padStart(2, '0');
    const raw = JSON.parse(
      await readFile(resolve(`data/raw/udemy/n2/extracted/lesson-${pad}.json`), 'utf8'),
    ) as ExtractedN2Lesson;

    const vocab = raw.vocab.map((v) => {
      const w = v.w.trim();
      const r = v.r.trim();
      const vi =
        curatedVi[w] ??
        jaByWord.get(w) ??
        (maziiByWord.has(w) ? shortenMaziiMean(maziiByWord.get(w)!) : undefined) ??
        (maziiByWord.has(r) ? shortenMaziiMean(maziiByWord.get(r)!) : undefined);
      assert.ok(vi && vi.trim().length > 0, `Missing Vietnamese gloss for N2 L${i} #${v.n} ${w} (${r})`);

      const hskHit = hskByForm.get(w);
      if (hskHit) hskLinkedVocab++;
      totalVocab++;
      return {
        n: v.n,
        w,
        r,
        pos: v.pos.trim(),
        m: vi.trim(),
        mEn: v.mEn.trim(),
        ...(hskHit ? { hskId: hskHit.id } : {}),
      };
    });

    const dialogue = raw.dialogue.map((d) => {
      totalDialogueLines++;
      return {
        speaker: d.speaker.trim(),
        ja: d.ja.trim(),
        vi: d.vi.trim(),
      };
    });

    const grammar = raw.grammar.map((g) => {
      totalGrammar++;
      const examples = (g.examples ?? []).map((e) => {
        totalExamples++;
        return { ja: e.ja.trim(), en: e.en.trim(), vi: e.vi.trim() };
      });
      return {
        n: g.n,
        t: g.t.trim(),
        mEn: g.mEn.trim(),
        m: g.m.trim(),
        ...(examples.length > 0 ? { examples } : {}),
      };
    });

    lessons.push({
      lesson: raw.lesson,
      titleJa: raw.titleJa.trim(),
      titleEn: raw.titleEn.trim(),
      vocab,
      dialogue,
      grammar,
    });
  }

  assert.equal(lessons.length, 10, `Expected 10 N2 lessons, got ${lessons.length}`);
  assert.equal(totalVocab, 720, `Expected 720 N2 vocab items, got ${totalVocab}`);
  assert.equal(totalGrammar, 114, `Expected 114 N2 grammar items, got ${totalGrammar}`);

  const out = {
    generatedAt: new Date().toISOString(),
    source: {
      courseTitle: 'Online Japanese N2 Course (All 10 lessons)',
      provider: 'Udemy · Attain Corporation',
      courseUrl: UDEMY_N2_COURSE_URL,
      rawFiles: [
        'data/raw/udemy/n2/N2_Course_Vocabulary_List.pdf',
        'data/raw/udemy/n2/N2_Course_Grammar_List.pdf',
        'data/raw/udemy/n2/textbooks/N2-1.pdf..N2-10.pdf',
      ],
    },
    totalLessons: lessons.length,
    totalVocab,
    totalGrammar,
    totalDialogueLines,
    totalExamples,
    hskLinkedVocab,
    lessons,
  };

  await writeFile(resolve('public/data/n2-vocab-course.json'), JSON.stringify(out, null, 2));
  console.log('=== UDEMY N2 COURSE DATASET BUILT ===');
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
