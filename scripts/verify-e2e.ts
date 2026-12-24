import assert from 'node:assert/strict';
import { createServer, type Server } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { connectCdp, findOrCreatePageTarget, launchIsolatedChrome, type CdpSession } from './cdp-client.ts';

const OUT_DIR = resolve('out');
const E2E_CDP_PORT = 9224;

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

async function startStaticServer(rootDir: string): Promise<{ server: Server; baseUrl: string }> {
  const server = createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url ?? '/', 'http://127.0.0.1');
      let relPath = decodeURIComponent(reqUrl.pathname);
      if (relPath === '/') relPath = '/index.html';

      const candidates = [relPath];
      if (!extname(relPath)) {
        candidates.push(`${relPath}.html`, `${relPath.replace(/\/$/, '')}/index.html`);
      }

      let filePath: string | null = null;
      for (const cand of candidates) {
        const resolved = resolve(rootDir, `.${cand}`);
        if (resolved !== rootDir && !resolved.startsWith(rootDir + sep)) continue;
        try {
          const st = await stat(resolved);
          if (st.isFile()) {
            filePath = resolved;
            break;
          }
        } catch {
          // try next candidate
        }
      }

      if (!filePath) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      const body = await readFile(filePath);
      const mime = MIME_TYPES[extname(filePath).toLowerCase()] ?? 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': mime });
      res.end(body);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(String(err));
    }
  });

  await new Promise<void>((resolveReady, rejectReady) => {
    server.once('error', rejectReady);
    server.listen(0, '127.0.0.1', () => resolveReady());
  });

  const addr = server.address();
  assert.ok(addr && typeof addr === 'object', 'Failed to bind static server');
  return { server, baseUrl: `http://127.0.0.1:${addr.port}` };
}

async function waitFor<T>(
  session: CdpSession,
  expression: string,
  description: string,
  timeoutMs = 20000,
): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  let lastVal: unknown = undefined;
  while (Date.now() < deadline) {
    try {
      lastVal = await session.evaluate<T>(expression);
      if (lastVal) return lastVal as T;
    } catch {
      // retry while page transitions/renders
    }
    await new Promise((r) => setTimeout(r, 120));
  }
  throw new Error(`Timed out after ${timeoutMs}ms waiting for: ${description} (last=${JSON.stringify(lastVal)})`);
}

async function clickElement(session: CdpSession, selector: string, textIncludes?: string): Promise<string> {
  const target = await session.evaluate<{ x: number; y: number; text: string } | null>(`(() => {
    const els = Array.from(document.querySelectorAll(${JSON.stringify(selector)}));
    const el = els.find((node) => {
      if (node.disabled) return false;
      if (!${JSON.stringify(textIncludes ?? '')}) return true;
      return (node.textContent || '').includes(${JSON.stringify(textIncludes ?? '')});
    });
    if (!el) return null;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const rect = el.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      text: (el.textContent || '').trim(),
    };
  })()`);
  assert.ok(target !== null, `Could not find clickable "${selector}" matching "${textIncludes ?? ''}"`);
  await session.send('Input.dispatchMouseEvent', {
    type: 'mouseMoved',
    x: target.x,
    y: target.y,
  });
  await session.send('Input.dispatchMouseEvent', {
    type: 'mousePressed',
    x: target.x,
    y: target.y,
    button: 'left',
    clickCount: 1,
  });
  await session.send('Input.dispatchMouseEvent', {
    type: 'mouseReleased',
    x: target.x,
    y: target.y,
    button: 'left',
    clickCount: 1,
  });
  return target.text;
}

async function selectOption(session: CdpSession, selector: string, value: string): Promise<void> {
  const ok = await session.evaluate<boolean>(`(() => {
    const sel = document.querySelector(${JSON.stringify(selector)});
    if (!(sel instanceof HTMLSelectElement)) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
    if (setter) setter.call(sel, ${JSON.stringify(value)});
    else sel.value = ${JSON.stringify(value)};
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return sel.value === ${JSON.stringify(value)};
  })()`);
  assert.ok(ok, `Failed to select "${value}" on "${selector}"`);
}

async function main() {
  await stat(join(OUT_DIR, 'index.html'));
  const { server, baseUrl } = await startStaticServer(OUT_DIR);
  const chrome = await launchIsolatedChrome(E2E_CDP_PORT, 'about:blank', true);
  let session: CdpSession | null = null;

  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const httpErrors: string[] = [];

  try {
    const { target } = await findOrCreatePageTarget(chrome.baseUrl);
    assert.ok(target.webSocketDebuggerUrl, 'Missing page WebSocket debugger URL');
    session = await connectCdp(target.webSocketDebuggerUrl);

    await session.send('Runtime.enable');
    await session.send('Log.enable');
    await session.send('Network.enable');

    session.on('Runtime.consoleAPICalled', (params) => {
      if (params.type === 'error') {
        const args = Array.isArray(params.args)
          ? params.args.map((a: any) => a.value ?? a.description ?? a.type).join(' ')
          : '';
        consoleErrors.push(`console.error: ${args}`);
      }
    });

    session.on('Runtime.exceptionThrown', (params) => {
      const det = params.exceptionDetails as any;
      const msg = det?.exception?.description || det?.text || 'Unknown uncaught exception';
      pageErrors.push(`pageerror: ${msg}`);
    });

    session.on('Log.entryAdded', (params) => {
      const entry = params.entry as any;
      if (entry?.level === 'error') {
        consoleErrors.push(`Log.error [${entry.source ?? 'browser'}]: ${entry.text ?? ''}`);
      }
    });

    session.on('Network.responseReceived', (params) => {
      const resp = params.response as any;
      if (resp && typeof resp.status === 'number' && resp.status >= 400) {
        httpErrors.push(`HTTP ${resp.status} ${resp.url}`);
      }
    });

    console.log(`Serving out/ at ${baseUrl} (CDP port ${E2E_CDP_PORT})`);
    await session.navigate(`${baseUrl}/`, 800);

    // -------------------------------------------------------------------------
    // A. Curriculum View: 6 HSK stages, Coursera provenance, lesson filter
    // -------------------------------------------------------------------------
    await waitFor(
      session,
      `document.body.innerText.includes('Lộ trình Coursera HSK 1–6 ↔ JLPT N5–N4')`,
      'Curriculum heading',
    );

    const stageTabs = await session.evaluate<string[]>(`(() => {
      return Array.from(document.querySelectorAll('[role="tablist"][aria-label="Chọn cấp độ HSK"] [role="tab"]'))
        .map((el) => (el.textContent || '').trim());
    })()`);
    assert.equal(stageTabs.length, 6, `Expected 6 HSK stage tabs, got ${stageTabs.length}`);
    for (let i = 1; i <= 6; i++) {
      assert.ok(
        stageTabs.some((t) => t.includes(`HSK ${i}`)),
        `Missing stage tab HSK ${i}: ${JSON.stringify(stageTabs)}`,
      );
    }

    const hsk1Meta = await session.evaluate<string>(`document.body.innerText`);
    assert.ok(hsk1Meta.includes('Chinese for HSK 1'), 'Missing Coursera course name for HSK 1');
    assert.ok(hsk1Meta.includes('hsk-1'), 'Missing Coursera slug provenance for HSK 1');

    // Switch to HSK 2 (has both mapped and pure-unmapped lessons) to verify lesson filter
    await clickElement(session, '[role="tablist"][aria-label="Chọn cấp độ HSK"] [role="tab"]', 'HSK 2');
    await waitFor(session, `document.body.innerText.includes('HSK 2:')`, 'HSK 2 stage selected');

    await clickElement(session, 'button', 'Chưa map');
    const unmappedOnlyCheck = await waitFor<{ count: number; allUnmapped: boolean }>(
      session,
      `(() => {
        const cards = Array.from(document.querySelectorAll('section button.group'));
        if (cards.length === 0) return null;
        return {
          count: cards.length,
          allUnmapped: cards.every((c) => (c.textContent || '').includes('Chưa map JLPT')),
        };
      })()`,
      'Chưa map filter in HSK 2',
    );
    assert.ok(unmappedOnlyCheck.count > 0 && unmappedOnlyCheck.allUnmapped, 'Expected pure unmapped lessons in HSK 2');

    await clickElement(session, 'button', 'Có mapping JLPT');
    const mappedOnlyCheck = await waitFor<{ count: number; allMapped: boolean }>(
      session,
      `(() => {
        const cards = Array.from(document.querySelectorAll('section button.group'));
        if (cards.length === 0) return null;
        return {
          count: cards.length,
          allMapped: cards.every((c) => (c.textContent || '').includes('map JLPT') && !(c.textContent || '').includes('Chưa map JLPT')),
        };
      })()`,
      'Có mapping JLPT filter in HSK 2',
    );
    assert.ok(mappedOnlyCheck.count > 0 && mappedOnlyCheck.allMapped, 'Expected mapped lessons in HSK 2');

    await clickElement(session, 'button', 'Tất cả');
    await clickElement(session, '[role="tablist"][aria-label="Chọn cấp độ HSK"] [role="tab"]', 'HSK 1');
    await waitFor(session, `document.body.innerText.includes('HSK 1:')`, 'Return to HSK 1');
    console.log(`A. Curriculum PASSED: 6 stages (${stageTabs.length}), HSK 2 filter (mapped=${mappedOnlyCheck.count}, unmapped=${unmappedOnlyCheck.count})`);

    // -------------------------------------------------------------------------
    // B. Lesson Preview/Study: Coursera provenance, mapped & unmapped items,
    //    YouTube links, Grammar mapping, interactive StrokeOrderViewer
    // -------------------------------------------------------------------------
    await clickElement(session, 'section button.group', 'Lesson 1 你好');
    await waitFor(
      session,
      `document.body.innerText.includes('Từ vựng Coursera HSK 1') && !document.body.innerText.includes('Đang nạp ngữ pháp')`,
      'Lesson 1 study view & grammar bundle loaded',
    );

    const lessonSummary = await session.evaluate<{
      hasCourseraLink: boolean;
      courseraHref: string;
      hasYoutubeLink: boolean;
      youtubeCount: number;
      hasMappedBadge: boolean;
      hasUnmappedBadge: boolean;
      hasGrammarHeading: boolean;
      hasGrammarMapping: boolean;
    }>(`(() => {
      const text = document.body.innerText;
      const courseraLink = document.querySelector('a[href*="coursera.org"]');
      const ytLinks = Array.from(document.querySelectorAll('a[href*="youtube.com"]'));
      return {
        hasCourseraLink: Boolean(courseraLink),
        courseraHref: courseraLink ? courseraLink.getAttribute('href') || '' : '',
        hasYoutubeLink: ytLinks.length > 0,
        youtubeCount: ytLinks.length,
        hasMappedBadge: text.includes('JLPT N5') || text.includes('JLPT N4'),
        hasUnmappedBadge: text.includes('Chưa map JLPT (ngoài phạm vi N5–N4)'),
        hasGrammarHeading: text.includes('Ngữ pháp bài học (1 mẫu)'),
        hasGrammarMapping: text.includes('Tương đương') || text.includes('Tương đồng') || text.includes('Đối chiếu'),
      };
    })()`);

    assert.ok(lessonSummary.hasCourseraLink, 'Missing Coursera provenance link in LessonView');
    assert.ok(lessonSummary.hasYoutubeLink, 'Missing YouTube video reference link in LessonView');
    assert.ok(lessonSummary.hasMappedBadge, 'Missing mapped JLPT N5/N4 item in Lesson 1');
    assert.ok(lessonSummary.hasUnmappedBadge, 'Missing explicit unmapped badge in Lesson 1');
    assert.ok(lessonSummary.hasGrammarHeading && lessonSummary.hasGrammarMapping, 'Missing mapped grammar in Lesson 1');

    // Interactive StrokeOrderViewer check on multi-char word "你好"
    const initialStroke = await waitFor<{
      char: string;
      tabs: string[];
      pathCount: number;
      counterText: string;
    }>(
      session,
      `(() => {
        const viewer = document.querySelector('[data-stroke-viewer]');
        if (!viewer) return null;
        const svg = viewer.querySelector('svg[role="img"]');
        if (!svg) return null;
        const paths = svg.querySelectorAll('path');
        if (paths.length === 0) return null;
        const tabs = Array.from(viewer.querySelectorAll('[role="tab"]')).map((t) => (t.textContent || '').trim());
        const counter = Array.from(viewer.querySelectorAll('span')).find((s) => /\\d+\\s*\\/\\s*\\d+\\s*nét/.test(s.textContent || ''));
        return {
          char: viewer.getAttribute('data-stroke-viewer') || '',
          tabs,
          pathCount: paths.length,
          counterText: counter ? (counter.textContent || '').trim() : '',
        };
      })()`,
      'StrokeOrderViewer SVG render on first vocab word',
    );
    assert.ok(initialStroke.tabs.length >= 2, `Expected multi-char stroke tabs, got ${JSON.stringify(initialStroke.tabs)}`);
    assert.ok(initialStroke.pathCount > 0, 'StrokeOrderViewer SVG must render <path> elements');
    assert.ok(/^1\s*\/\s*\d+\s*nét$/.test(initialStroke.counterText), `Unexpected initial stroke counter: ${initialStroke.counterText}`);

    // Switch character tab to second character ('好')
    const secondChar = initialStroke.tabs[1];
    await clickElement(session, '[data-stroke-viewer] [role="tab"]', secondChar);
    const switchedStroke = await waitFor<{ char: string; pathCount: number; counterText: string }>(
      session,
      `(() => {
        const viewer = document.querySelector('[data-stroke-viewer]');
        if (!viewer || viewer.getAttribute('data-stroke-viewer') !== ${JSON.stringify(secondChar)}) return null;
        const svg = viewer.querySelector('svg[role="img"]');
        if (!svg) return null;
        const counter = Array.from(viewer.querySelectorAll('span')).find((s) => /\\d+\\s*\\/\\s*\\d+\\s*nét/.test(s.textContent || ''));
        return {
          char: viewer.getAttribute('data-stroke-viewer') || '',
          pathCount: svg.querySelectorAll('path').length,
          counterText: counter ? (counter.textContent || '').trim() : '',
        };
      })()`,
      `Switch StrokeOrderViewer tab to ${secondChar}`,
    );
    assert.equal(switchedStroke.char, secondChar);
    assert.ok(switchedStroke.pathCount > 0);

    // Click "Nét tiếp" button and verify stroke counter updates to 2 / N nét
    await clickElement(session, '[data-stroke-viewer] button[aria-label="Nét tiếp"]');
    const steppedStroke = await waitFor<string>(
      session,
      `(() => {
        const viewer = document.querySelector('[data-stroke-viewer]');
        const counter = viewer && Array.from(viewer.querySelectorAll('span')).find((s) => /^2\\s*\\/\\s*\\d+\\s*nét$/.test((s.textContent || '').trim()));
        return counter ? (counter.textContent || '').trim() : null;
      })()`,
      'Stroke counter advance to 2 / N nét',
    );

    // Click "Phát" and confirm it enters playing state ("Tạm dừng"), then pause cleanly
    await clickElement(session, '[data-stroke-viewer] button', 'Phát');
    await waitFor(
      session,
      `Boolean(Array.from(document.querySelectorAll('[data-stroke-viewer] button')).find((b) => (b.textContent || '').includes('Tạm dừng')))`,
      'StrokeOrderViewer play toggle',
    );
    await clickElement(session, '[data-stroke-viewer] button', 'Tạm dừng');

    console.log(
      `B. LessonView PASSED: Coursera=${lessonSummary.courseraHref}, YT links=${lessonSummary.youtubeCount}, Stroke=${initialStroke.tabs.join('/')} -> ${secondChar} (${steppedStroke})`,
    );

    // -------------------------------------------------------------------------
    // C. Lesson Completion -> SRS Enrollment (mapped + unmapped cards in IDB)
    // -------------------------------------------------------------------------
    await clickElement(session, 'button', 'Bỏ qua kiểm tra');
    await waitFor(session, `document.body.innerText.includes('Chốt bài & Nạp vào kho SRS')`, 'Step 3 completion screen');

    await clickElement(session, 'button', 'Hoàn thành & Nạp');
    await waitFor(
      session,
      `document.body.innerText.includes('Đã hoàn thành bài học!')`,
      'Lesson completion persisted',
    );

    const srsBadgeCount = await waitFor<number>(
      session,
      `(() => {
        const btn = Array.from(document.querySelectorAll('header nav button')).find((b) => (b.textContent || '').includes('Ôn tập SRS'));
        if (!btn) return null;
        const m = (btn.textContent || '').match(/(\\d+)/);
        return m ? Number(m[1]) : 0;
      })()`,
      'Header SRS due badge increment',
    );
    assert.ok(srsBadgeCount >= 8, `Expected >= 8 SRS cards enrolled, got badge ${srsBadgeCount}`);

    const idbCheck = await session.evaluate<{ total: number; mapped: number; unmapped: number }>(`(async () => {
      const db = await new Promise((resolve, reject) => {
        const req = indexedDB.open('hankan-v1');
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      const tx = db.transaction('srsCards', 'readonly');
      const cards = await new Promise((resolve, reject) => {
        const req = tx.objectStore('srsCards').getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      db.close();
      return {
        total: cards.length,
        mapped: cards.filter((c) => c.mappingId.startsWith('m:') && c.jlptId !== '').length,
        unmapped: cards.filter((c) => c.mappingId.startsWith('u:') && c.jlptId === '').length,
      };
    })()`);
    assert.ok(idbCheck.mapped >= 3 && idbCheck.unmapped >= 5, `Unexpected IDB srsCards: ${JSON.stringify(idbCheck)}`);
    console.log(`C. Lesson Completion -> SRS PASSED: badge=${srsBadgeCount}, IDB=${JSON.stringify(idbCheck)}`);

    // -------------------------------------------------------------------------
    // D. SRS Review (mapped + unmapped + manage), Lookup & Library Tabs
    // -------------------------------------------------------------------------
    await clickElement(session, 'header nav button', 'Ôn tập SRS');
    await waitFor(
      session,
      `document.body.innerText.includes('Ôn tập (') && document.body.innerText.includes('đến hạn)')`,
      'SrsView loaded with due count',
    );

    // 1) Test unmapped SRS card review + reveal + StrokeOrderViewer + grading
    await selectOption(session, 'select[aria-label="Lọc SRS theo loại"]', 'unmapped');
    await waitFor(
      session,
      `document.body.innerText.includes('Chưa map JLPT (chỉ HSK)')`,
      'Unmapped SRS card front rendered',
    );

    await clickElement(session, 'button', 'Hiện đáp án');
    await waitFor(
      session,
      `document.body.innerText.includes('Chưa map JLPT (ngoài phạm vi N5–N4)') && Boolean(document.querySelector('[data-stroke-viewer] svg[role="img"] path'))`,
      'Unmapped SRS reveal + StrokeOrderViewer SVG',
    );
    await clickElement(session, 'button', '3. Tốt');

    // 2) Test mapped SRS card review + reveal + StrokeOrderViewer
    await selectOption(session, 'select[aria-label="Lọc SRS theo loại"]', 'mapped');
    await waitFor(
      session,
      `document.body.innerText.includes('JLPT N5') && Boolean(Array.from(document.querySelectorAll('button')).find((b) => (b.textContent || '').includes('Hiện đáp án')))`,
      'Mapped SRS card front rendered',
    );
    await clickElement(session, 'button', 'Hiện đáp án');
    await waitFor(
      session,
      `Boolean(document.querySelector('a[href*="youtube.com"]')) && Boolean(document.querySelector('[data-stroke-viewer] svg[role="img"] path'))`,
      'Mapped SRS reveal + YouTube link + StrokeOrderViewer SVG',
    );

    // 3) Reset filter & inspect manage tab ("Danh sách thẻ")
    await selectOption(session, 'select[aria-label="Lọc SRS theo loại"]', 'all');
    await clickElement(session, '[role="tab"]', 'Danh sách thẻ');
    const manageSummary = await waitFor<{ rows: number; hasMappedRow: boolean; hasUnmappedRow: boolean }>(
      session,
      `(() => {
        const rows = Array.from(document.querySelectorAll('table tbody tr'));
        if (rows.length === 0) return null;
        const text = rows.map((r) => r.textContent || '').join('\\n');
        return {
          rows: rows.length,
          hasMappedRow: text.includes('JLPT N5') || text.includes('JLPT N4'),
          hasUnmappedRow: text.includes('Chưa map JLPT') && text.includes('Chỉ HSK'),
        };
      })()`,
      'SRS Danh sách thẻ table with mapped and unmapped rows',
    );
    assert.ok(manageSummary.rows >= 8 && manageSummary.hasMappedRow && manageSummary.hasUnmappedRow);

    // 4) Lookup tab check
    await clickElement(session, 'header nav button', 'Tra cứu');
    await waitFor(
      session,
      `document.querySelectorAll('article').length > 0 && document.body.innerText.includes('kết quả')`,
      'LookupView loaded',
    );
    await clickElement(session, 'article button', 'Nét chữ');
    await waitFor(
      session,
      `Boolean(document.querySelector('[data-stroke-viewer] svg[role="img"] path'))`,
      'LookupView StrokeOrderViewer SVG',
    );

    // 5) Library tab check (Kanji, JLPT Grammar, HSK Grammar, Kana, Extras)
    await clickElement(session, 'header nav button', 'Thư viện');
    await waitFor(session, `document.body.innerText.includes('Hán tự JLPT')`, 'LibraryView loaded');

    await clickElement(session, '[role="tab"]', 'Ngữ pháp JLPT');
    await waitFor(
      session,
      `Boolean(document.querySelector('a[href*="youtube.com"]')) && document.body.innerText.includes('mẫu')`,
      'LibraryView JLPT grammar tab loaded',
    );

    await clickElement(session, '[role="tab"]', 'Ngữ pháp HSK');
    await waitFor(
      session,
      `Boolean(document.querySelector('a[href*="coursera.org"]')) && document.body.innerText.includes('mẫu')`,
      'LibraryView HSK grammar tab loaded',
    );

    await clickElement(session, '[role="tab"]', 'Bảng chữ cái');
    await waitFor(session, `document.body.innerText.includes('Gojuuon')`, 'LibraryView Kana tab');

    await clickElement(session, '[role="tab"]', 'Chuyên ngành Nhật');
    await waitFor(session, `document.body.textContent.includes('Nhóm chuyên ngành')`, 'LibraryView Specialized tab');

    await clickElement(session, '[role="tab"]', 'Trái nghĩa');
    await waitFor(session, `document.body.innerText.includes('Cặp từ trái nghĩa')`, 'LibraryView Extras tab');

    console.log(`D. SRS, Lookup & Library PASSED: manageRows=${manageSummary.rows}`);

    assert.equal(httpErrors.length, 0, `HTTP >= 400 responses detected:\n${httpErrors.join('\n')}`);
    assert.equal(consoleErrors.length, 0, `Console errors detected:\n${consoleErrors.join('\n')}`);
    assert.equal(pageErrors.length, 0, `Page errors detected:\n${pageErrors.join('\n')}`);
    console.log('=== E2E VERIFICATION PASSED (0 console.error, 0 pageerror, 0 HTTP >= 400) ===');
  } finally {
    if (session) session.close();
    await chrome.close();
    await new Promise<void>((resolveClose) => server.close(() => resolveClose()));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
